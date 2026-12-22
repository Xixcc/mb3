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

  // Gerçek parmak hareketiyle zıpla
  const drag = async (dx, dy) => {
    await page.mouse.move(195, 500); await page.mouse.down();
    await page.mouse.move(195 + dx, 500 + dy, { steps: 4 });
  };
  await drag(20, 100);
  await page.screenshot({ path: `${out}/aim.png` });
  await page.mouse.up();
  await page.waitForTimeout(150);
  assert.strictEqual(await page.evaluate(() => __test.game.run.p.on), null, 'zıplamadı');

  // Basit bot: üstteki platforma nişan alıp tırmanır
  for (let i = 0; i < 25; i++) {
    await page.waitForFunction(() => !__test.game.run || __test.game.run.over || __test.game.run.p.on, null, { timeout: 8000 });
    const aim = await page.evaluate(() => {
      const r = __test.game.run;
      if (r.over) return null;
      const p = r.p, G = 1400;
      const t = r.plats.filter((q) => !q.gone && q.y < p.y - 30 && q.y > p.y - 210).sort((a, b) => b.y - a.y)[0];
      if (!t) return null;
      const h = p.y + 13 - t.y, vy = -Math.sqrt(2 * G * (h + 45));
      const time = (-vy + Math.sqrt(vy * vy - 2 * G * h)) / G;
      const vx = (t.x + t.vx * time - p.x) / time;
      const k = document.getElementById('c').getBoundingClientRect().width / 360;
      return { dx: (-vx / (7.8 * 0.7)) * k, dy: (-vy / 7.8) * k };
    });
    if (!aim) break;
    await drag(aim.dx, aim.dy); await page.mouse.up();
    await page.waitForTimeout(80);
  }
  const meters = await page.evaluate(() => __test.game.run.meters);
  await page.screenshot({ path: `${out}/play.png` });
  assert.ok(meters > 10, `bot yalnızca ${meters} m çıktı`);

  // Düşür, reklamla devam et, bitir
  const fall = () => page.evaluate(() => { const r = __test.game.run; r.shields = 0; r.p.on = null; r.p.y = r.cam + 5000; });
  if (!(await page.evaluate(() => __test.game.run.over))) await fall();
  await page.click('[data-a="ad"]'); await page.click('[data-a="done"]');
  await fall();
  await page.click('[data-a="menu"]');

  await page.click('[data-a="gacha"]'); await page.click('[data-a="open"]'); await page.click('[data-a="back"]'); await page.click('[data-a="home"]');
  await page.click('[data-a="vitrin"]');
  await page.screenshot({ path: `${out}/vitrin.png` });
  await page.click('[data-a="buy"]'); await page.click('[data-a="back"]'); await page.click('[data-a="home"]');
  for (const a of ['coll', 'tasks', 'pass', 'info']) { await page.click(`[data-a="${a}"]`); await page.click('[data-a="home"]'); }
  await page.click('[data-a="shop"]');
  const before = await page.evaluate(() => __test.state.gems);
  await page.click('[data-v="p1"]'); await page.click('[data-a="ok"]');
  assert.strictEqual(await page.evaluate(() => __test.state.gems), before + 120);

  assert.deepStrictEqual(errors, []);
  console.log(`Tamam: bot ${meters} m tırmandı, tüm ekranlar açıldı, hata yok.`);
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
