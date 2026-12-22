const test = require('node:test');
const assert = require('node:assert');
const D = require('../js/data.js');
const L = require('../js/logic.js');

const seeded = (n) => () => ((n = (n * 16807) % 2147483647) - 1) / 2147483646;

test('oranların toplamı 100', () => {
  assert.strictEqual(Object.values(D.RARITY).reduce((a, r) => a + r.odds, 0), 100);
});

test('garanti: en kötü şansta bile 10 açılışta destansı, 40 açılışta efsane', () => {
  const s = L.newState();
  s.stars = 100 * D.CAPSULE_PRICE;
  const got = Array.from({ length: 100 }, () => L.byId[L.openCapsule(s, () => 0).id].rarity);
  let e = 0, l = 0;
  for (const r of got) {
    e = r === 'epic' || r === 'legend' ? 0 : e + 1;
    l = r === 'legend' ? 0 : l + 1;
    assert.ok(e < L.PITY_EPIC && l < L.PITY_LEGEND);
  }
});

test('gözlenen oranlar ilan edilenin altında değil', () => {
  const rnd = seeded(7), s = L.newState(), n = 100000, count = {};
  s.stars = n * D.CAPSULE_PRICE;
  for (let i = 0; i < n; i++) { const r = L.byId[L.openCapsule(s, rnd).id].rarity; count[r] = (count[r] || 0) + 1; }
  assert.ok(count.legend / n >= 0.01);
  assert.ok((count.epic + count.legend) / n >= 0.08);
});

test('vitrin: satın alınan, gösterilenin aynısı; 10 parçada tam 1 efsane', () => {
  const s = L.newState();
  s.gems = 10 * D.VITRIN_PRICE;
  L.fillVitrin(s, seeded(3));
  assert.strictEqual(s.vitrin.length, 10);
  assert.strictEqual(s.vitrin.filter((id) => L.byId[id].rarity === 'legend').length, 1);
  while (s.vitrin.length) {
    const shown = s.vitrin[0];
    assert.strictEqual(L.buyVitrin(s).id, shown);
  }
  assert.strictEqual(s.gems, 0);
});

test('parayla alınan hiçbir şey rastgele kapsül parası (yıldız) vermez', () => {
  for (const row of D.PASS) for (const r of [row.free, row.premium]) assert.strictEqual(r.stars, undefined);
  for (const p of D.GEM_PACKS) assert.strictEqual(p.stars, undefined);
});

test('harcama sınırı, çocuk engeli ve veli onayı', () => {
  const s = L.newState();
  s.ageBand = 'child';
  assert.strictEqual(L.checkPurchase(s, 10, '2026-12').ok, false);
  s.ageBand = 'teen';
  assert.strictEqual(L.checkPurchase(s, 10, '2026-12').needsParent, true);
  L.recordPurchase(s, 495, 'x', '2026-12', '2026-12-22');
  assert.strictEqual(L.checkPurchase(s, 39.99, '2026-12').ok, false);
  assert.strictEqual(L.checkPurchase(s, 39.99, '2027-01').ok, true);
});

test('sezon ve görev ödülü iki kez alınamaz', () => {
  const s = L.newState();
  L.finishRun(s, 400, 50, 'gun');
  assert.ok(L.claimPass(s, 1, 'free'));
  assert.strictEqual(L.claimPass(s, 1, 'free'), null);
  assert.strictEqual(L.claimPass(s, 1, 'premium'), null);
  assert.strictEqual(L.claimMission(s, 'stars'), true);
  assert.strictEqual(L.claimMission(s, 'stars'), false);
});
