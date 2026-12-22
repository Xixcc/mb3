// Tarayıcı testi: döngüyü baştan sona oynar. NODE_PATH=$(npm root -g) node tests/smoke.js /tmp
const { chromium } = require('playwright');
const path = require('path');
const assert = require('assert');

(async () => {
  const out = process.argv[2] || '.';
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto('file://' + path.resolve(__dirname, '../index.html'));
  const st = () => page.evaluate(() => __test.state);

  // Topla: gerçek sürükleme, sonra en yakın hurdaya doğru yürü
  await page.click('[data-a="trip"]');
  const box = await (await page.$('#c')).boundingBox();
  const cx = box.x + box.width / 2, cy = box.y + box.height * 0.8;
  await page.mouse.move(cx, cy); await page.mouse.down();
  for (let i = 0; i < 60 && (await page.$('#c')); i++) {
    const d = await page.evaluate(() => {
      const { items, me } = __test.field;
      const t = [...items].sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y))[0];
      const len = Math.hypot(t.x - me.x, t.y - me.y) || 1;
      return { x: ((t.x - me.x) / len) * 45, y: ((t.y - me.y) / len) * 45 };
    });
    await page.mouse.move(cx, cy); await page.mouse.up();
    await page.mouse.down(); await page.mouse.move(cx + d.x, cy + d.y);
    await page.waitForTimeout(150);
    if (i === 8) await page.screenshot({ path: `${out}/topla.png` });
  }
  await page.mouse.up();
  if (await page.$('[data-a="back"]')) await page.click('[data-a="back"]');
  const gathered = Object.values((await st()).bag).reduce((a, n) => a + n, 0);
  assert.ok(gathered >= 3, `az toplandı: ${gathered}`);
  await page.screenshot({ path: `${out}/sat.png` });

  // Sat
  while (await page.$('[data-a="sell"]')) await page.click('[data-a="sell"] >> nth=0');
  const earned = (await st()).coins;
  assert.ok(earned > 0);

  // Geliştir
  await page.click('#nav [data-v="atolye"]');
  await page.click('[data-a="up"]:not([disabled]) >> nth=0');
  assert.ok(Object.values((await st()).up).some((v) => v === 1));
  await page.screenshot({ path: `${out}/gelistir.png` });

  // Savaş: düğmelere gerçekten basarak; zamanında savun
  await page.click('#nav [data-v="savas"]');
  await page.click('[data-a="fight"]');
  await page.screenshot({ path: `${out}/savas.png` });
  for (let i = 0; i < 1200 && (await page.$('#strike')); i++) {
    const soon = await page.evaluate(() => __test.fight.next - __test.fight.t < 0.35);
    try {
      await page.dispatchEvent(soon ? '#guard' : '#strike', 'pointerdown', {}, { timeout: 500 });
    } catch (e) { break; }
    await page.waitForTimeout(60);
  }
  assert.strictEqual(await page.evaluate(() => __test.fight.done), 'win');
  assert.strictEqual((await st()).unlocked, 1);

  // Döngü kapanır: yeni bölgede tekrar topla
  await page.click('[data-a="go"][data-v="topla"] >> nth=0');
  assert.strictEqual((await st()).zone, 1);
  await page.reload();
  assert.strictEqual((await st()).unlocked, 1, 'kayıt korunmadı');
  assert.deepStrictEqual(errors, []);
  console.log(`Tamam: ${gathered} parça toplandı, ${earned} para, ilk bekçi yenildi, döngü tamam.`);
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
