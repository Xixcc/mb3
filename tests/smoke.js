// Tarayıcı duman testi: node tests/smoke.js  (Playwright gerekir)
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
  await page.click('[data-v="adult"]');
  await page.screenshot({ path: `${out}/menu.png` });
  await page.click('[data-a="play"]');

  // Gerçek parmak hareketiyle yürü
  const at = () => page.evaluate(() => ({ x: __test.game.run.p.x, y: __test.game.run.p.y }));
  const from = await at();
  await page.mouse.move(195, 600); await page.mouse.down();
  await page.mouse.move(260, 600, { steps: 4 });
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${out}/move.png` });
  await page.mouse.up();
  assert.ok((await at()).x > from.x + 20, 'hareket etmedi');

  // Hızlı ileri sarma: yerinde durup gelişim seçerek 70 saniye
  await page.evaluate(() => { __test.game.run.p.hp = 999; });
  for (let i = 0; i < 80; i++) {
    const t = await page.evaluate(() => {
      const r = __test.game.run;
      r.drops.forEach((d) => { d.x = r.p.x; d.y = r.p.y; }); // toplamayı taklit et
      __test.game.tick(5); return r.t;
    });
    if (await page.$('[data-a="pick"]')) await page.click('[data-a="pick"] >> nth=0');
    if (t > 70) break;
  }
  await page.waitForTimeout(150);
  if (await page.$('[data-a="pick"]')) await page.click('[data-a="pick"] >> nth=0');
  const stats = await page.evaluate(() => ({ t: Math.floor(__test.game.run.t), lv: __test.game.run.level, stars: __test.game.run.got }));
  await page.screenshot({ path: `${out}/play.png` });
  assert.ok(stats.t >= 70 && stats.lv > 1, JSON.stringify(stats));

  // Yenil, reklamla devam et, tekrar yenil
  const die = () => page.evaluate(() => { const r = __test.game.run; r.p.hp = 0; __test.game.tick(0.02); });
  await die();
  await page.click('[data-a="ad"]'); await page.click('[data-a="done"]');
  await die();
  await page.click('[data-a="menu"]');

  await page.click('[data-a="gacha"]'); await page.click('[data-a="open"]'); await page.click('[data-a="back"]'); await page.click('[data-a="home"]');
  await page.click('[data-a="vitrin"]');
  await page.screenshot({ path: `${out}/vitrin.png` });
  const shown = await page.$$eval('.panel canvas[data-c]', (list) => list.map((c) => c.dataset.c));
  assert.deepStrictEqual(shown, await page.evaluate(() => __test.state.vitrin), 'gösterilen sıra kutuyla aynı değil');
  await page.click('[data-a="buy"]'); await page.click('[data-a="back"]'); await page.click('[data-a="home"]');
  for (const a of ['coll', 'tasks', 'pass', 'info']) { await page.click(`[data-a="${a}"]`); await page.click('[data-a="home"]'); }
  await page.click('[data-a="shop"]');
  const before = await page.evaluate(() => __test.state.gems);
  await page.click('[data-v="p1"]'); await page.click('[data-a="ok"]');
  assert.strictEqual(await page.evaluate(() => __test.state.gems), before + 120);

  assert.deepStrictEqual(errors, []);
  console.log(`Tamam: ${JSON.stringify(stats)}, tüm ekranlar açıldı, hata yok.`);
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
