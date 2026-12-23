// Tarayıcı testi: döngüyü oynar. NODE_PATH=$(npm root -g) node tests/smoke.js /tmp
const { chromium } = require('playwright');
const path = require('path');
const assert = require('assert');

(async () => {
  const out = process.argv[2] || '.';
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2, locale: 'tr-TR' });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto('file://' + path.resolve(__dirname, '../index.html'));
  const st = () => page.evaluate(() => __test.state);
  await page.screenshot({ path: `${out}/kamp.png` });

  // Gerçek sürükleme ile yürü
  await page.click('[data-a="trip"]');
  const at = () => page.evaluate(() => __test.world.me.x);
  const x0 = await at();
  await page.mouse.move(150, 550); await page.mouse.down(); await page.mouse.move(230, 550, { steps: 4 });
  await page.waitForTimeout(400); await page.mouse.up();
  assert.ok((await at()) > x0 + 20, 'yürümedi');

  // Ağaçların yanına gidip kes (ileri sarılmış)
  const visit = (kind, seconds) => page.evaluate(([kind, seconds]) => {
    const w = __test.world;
    const t = w.nodes.find((n) => n.kind === kind && !(n.back > 0));
    w.me.x = t.x - 20; w.me.y = t.y; w.tick(seconds);
    return w.bag;
  }, [kind, seconds]);
  for (let i = 0; i < 3; i++) await visit('tree', 3);
  await page.waitForTimeout(100);
  await page.screenshot({ path: `${out}/orman.png` });
  // Atılma: ileri fırlar, sonra bekleme süresi var
  const x1 = await at();
  await page.click('[data-a="dash"]');
  await page.waitForTimeout(250);
  assert.ok(Math.abs((await at()) - x1) > 30, 'atılmadı');
  assert.strictEqual(await page.evaluate(() => __test.world.dash()), false, 'bekleme süresi yok');
  // Dokun-yürü
  const goal = await page.evaluate(() => { const w = __test.world; return { x: w.me.x + (w.me.x > 360 ? -90 : 90), y: w.me.y }; });
  const p = await page.evaluate((g) => __test.world.screen(g.x, g.y), goal);
  await page.mouse.click(p.x, p.y);
  await page.waitForTimeout(900);
  assert.ok(Math.abs((await at()) - goal.x) < 45, 'dokunulan yere yürümedi');
  // Avlan
  await page.evaluate(() => {
    __test.world.bag.odun = 6; // çantada ete yer aç
    const w = __test.world, a = w.beasts[0];
    for (let i = 0; i < 200 && !(a.back > 0); i++) { w.me.x = a.x - 20; w.me.y = a.y; w.tick(0.1); }
  });
  await page.waitForTimeout(1100);
  await page.click('[data-a="home"]');
  const depo = (await st()).depo;
  assert.ok(depo.odun >= 6 && depo.et >= 1, JSON.stringify(depo));

  // İnşa et, sat
  await page.click('#nav [data-v="insa"]');
  await page.click('[data-v="b:ev"]');
  assert.strictEqual((await st()).b.ev, 1);
  await page.screenshot({ path: `${out}/insa.png` });
  await page.click('#nav [data-v="pazar"]');
  await page.click('[data-v="et:999"]');
  assert.ok((await st()).altin > 0);

  // Büyümüş şehir görünümü ve tehlikeli bölge
  await page.evaluate(() => {
    const s = LOGIC.newState();
    Object.assign(s.b, { ev: 4, tezgah: 3, oduncu: 3, demirci: 3, avci: 3, sur: 3 });
    s.area = 2; __test.state = s;
  });
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${out}/sehir.png` });
  await page.click('[data-a="trip"]');
  await page.evaluate(() => { const w = __test.world, a = w.beasts[0]; w.me.x = a.x - 40; w.me.y = a.y; });
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${out}/dag.png` });
  await page.evaluate(() => { __test.world.me.hp = 0; __test.world.tick(0.1); });
  assert.ok(await page.$('#village'), 'yaralanınca köye dönmedi');

  await page.reload();
  assert.strictEqual((await st()).b.ev, 4, 'kayıt korunmadı');
  assert.deepStrictEqual(errors, []);
  // Sefer ortasında uygulama kapanırsa çanta korunur
  const before = (await st()).depo.odun || 0;
  await page.click('[data-a="trip"]');
  await page.evaluate(() => { __test.world.bag.odun = 5; });
  await page.reload();
  assert.strictEqual((await st()).depo.odun, before + 5, 'çanta kayboldu');
  // Ses düğmesi kalıcı
  await page.click('#top .sound');
  await page.reload();
  assert.strictEqual((await st()).sessiz, true, 'ses ayarı korunmadı');
  // Küçük telefonda ana düğme ekranda kalmalı
  await page.setViewportSize({ width: 360, height: 640 });
  await page.evaluate(() => { __test.state = __test.state; });
  await page.waitForTimeout(200);
  const b = await page.locator('[data-a="trip"]').boundingBox();
  assert.ok(b.y + b.height <= 640, 'küçük ekranda düğme taşıyor');
  await page.screenshot({ path: `${out}/kucuk.png` });
  // İngilizce: düğmeyle geçiş kalıcı; ekranlarda Türkçe metin kalmıyor
  await page.setViewportSize({ width: 360, height: 640 });
  await page.click('#top .lang');
  const turkish = /[çğışöüÇĞİŞÖÜ]|Odun|Pazar|Kur\b/;
  for (const tab of ['koy', 'pazar', 'insa']) {
    await page.click(`#nav [data-v="${tab}"]`);
    const text = await page.evaluate(() => document.getElementById('app').innerText);
    assert.ok(!turkish.test(text), `${tab}: ${text.match(turkish)}`);
    await page.screenshot({ path: `${out}/en-${tab}.png` });
  }
  await page.reload();
  assert.strictEqual(await page.evaluate(() => document.documentElement.lang), 'en', 'dil korunmadı');
  assert.strictEqual(await page.title(), 'Kindlestead');
  const us = await browser.newPage({ locale: 'en-US' });
  await us.goto('file://' + path.resolve(__dirname, '../index.html'));
  assert.strictEqual(await us.evaluate(() => document.documentElement.lang), 'en', 'telefon dili izlenmiyor');
  console.log('Tamam: yürüdü, kesti, avlandı, kurdu, sattı, hata yok.');
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
