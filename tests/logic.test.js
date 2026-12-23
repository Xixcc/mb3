const test = require('node:test');
const assert = require('node:assert');
const L = require('../js/logic.js');

test('ilk kulübe yalnızca odunla kurulur; diğer binalar evden sonra', () => {
  const s = L.newState();
  s.altin = 9999; s.depo = { odun: 99, tas: 99, deri: 99 };
  assert.strictEqual(L.blocked(s, 'b', 'tezgah'), 'Önce evini kur');
  s.depo = { odun: 6 }; s.altin = 0;
  assert.ok(L.make(s, 'b', 'ev'));
  assert.strictEqual(s.depo.odun, 0);
});

test('alet seviyesi demirciye bağlı', () => {
  const s = L.newState();
  s.altin = 9999; s.depo = { odun: 999 };
  assert.ok(L.make(s, 't', 'balta'));
  assert.strictEqual(L.blocked(s, 't', 'balta'), 'Demirci gerekli');
});

test('satış depodan düşer, para verir, fiyatı indirir', () => {
  const s = L.newState();
  s.depo.odun = 8;
  assert.strictEqual(L.sell(s, 'odun', 999), 24);
  assert.strictEqual(s.depo.odun, 0);
  assert.ok(s.market.odun < 1);
  assert.strictEqual(L.sell(s, 'odun', 5), 0);
});

test('binalar yalnızca gerçek bir seferden sonra üretir', () => {
  const s = L.newState();
  s.b.oduncu = 2;
  assert.deepStrictEqual(L.returnHome(s, {}, 3), {});
  assert.deepStrictEqual(L.returnHome(s, { tas: 6 }, 30), { odun: 6 });
  assert.strictEqual(s.depo.tas, 6);
});

test('kilitlenme yok: kamptan her binanın en üst seviyesine ulaşılabilir', () => {
  const s = L.newState();
  const sources = (i) => {
    const a = L.AREAS[i], set = new Set(['odun']);
    if (a.rocks) set.add('tas');
    for (const k of Object.keys(a.animals)) { set.add('et'); if (k !== 'tavsan') set.add('deri'); }
    return set;
  };
  for (let guard = 0; guard < 100; guard++) {
    const reach = new Set(L.AREAS.flatMap((_, i) => (L.areaOpen(s, i) ? [...sources(i)] : [])));
    let done = false;
    for (const kind of ['b', 't']) for (const key of Object.keys(s[kind])) {
      const cost = kind === 'b' ? L.buildCost(s, key) : L.toolCost(s, key);
      if (!cost || !Object.keys(cost).every((k) => k === 'altin' || reach.has(k))) continue;
      s.altin = 1e9; s.depo = { odun: 1e9, tas: reach.has('tas') ? 1e9 : 0, deri: reach.has('deri') ? 1e9 : 0 };
      if (L.make(s, kind, key)) done = true;
    }
    if (!done) break;
  }
  assert.deepStrictEqual([...Object.values(s.b), ...Object.values(s.t)], Array(9).fill(L.MAX));
  assert.strictEqual(L.title(s), 'Şehir');
});

test('boş çantayla beklemek üretim vermez', () => {
  const s = L.newState();
  s.b.oduncu = 3;
  L.returnHome(s, {}, 60);
  assert.strictEqual(s.depo.odun || 0, 0);
  L.returnHome(s, { odun: 6 }, 60);
  assert.strictEqual(s.depo.odun, 15);
});

test('her oyun metninin İngilizcesi var', () => {
  const { EN } = require('../js/i18n.js');
  const names = [...Object.values(L.ITEMS), ...Object.values(L.BUILDINGS), ...Object.values(L.TOOLS), ...L.AREAS]
    .flatMap((d) => [d.ad, d.not].filter(Boolean));
  const s = L.newState();
  for (let lv = 0; lv <= 30; lv++) { s.b.ev = lv; names.push(L.title(s)); }
  const fs = require('fs'), path = require('path');
  for (const f of ['ui.js', 'world.js']) {
    const src = fs.readFileSync(path.join(__dirname, '../js', f), 'utf8');
    names.push(...[...src.matchAll(/\bT\('([^']+)'/g)].map((m) => m[1]));
  }
  assert.deepStrictEqual(names.filter((n) => EN[n] === undefined), []);
});
