const test = require('node:test');
const assert = require('node:assert');
const L = require('../js/logic.js');

// Sabit beceride oyuncu: her fırsatta vurur; perfect ise imin ortasını bekler, block ise savunur.
function play(s, zone, { perfect = false, block = false } = {}) {
  const f = L.createFight(s, zone);
  for (let i = 0; i < 60 * 300 && !f.done; i++) {
    if (!perfect || Math.abs(L.aim(f.t) - 0.5) < 0.05) L.strike(f);
    if (block && f.next - f.t < 0.3) L.guard(f);
    L.tick(f, 1 / 60);
  }
  return f;
}
const maxed = () => { const s = L.newState(); for (const k in s.up) s.up[k] = L.MAX_LEVEL; return s; };

test('çanta sınırı aşılamaz', () => {
  const s = L.newState();
  for (let i = 0; i < 50; i++) L.collect(s, 'teneke');
  assert.strictEqual(L.count(s), L.stats(s).cap);
});

test('satış para verir, fiyatı düşürür, boş satış bir şey yapmaz', () => {
  const s = L.newState();
  s.bag.teneke = 10;
  assert.strictEqual(L.sell(s, 'teneke'), 30);
  assert.strictEqual(s.coins, 30);
  assert.ok(L.price(s, 'teneke') < 3);
  assert.strictEqual(L.sell(s, 'teneke'), 0);
});

test('geliştirme para ve parça ister', () => {
  const s = L.newState();
  s.coins = 1000;
  assert.ok(L.upgrade(s, 'weapon'));
  assert.ok(!L.upgrade(s, 'weapon'), 'parçasız geliştirme olmamalı');
  s.bag.disli = 2;
  assert.ok(L.upgrade(s, 'weapon'));
  assert.strictEqual(s.bag.disli, undefined);
});

test('her seviyenin parçası o ana kadar açılan bölgelerde bulunur (kilitlenme yok)', () => {
  const where = (id) => L.ZONES.findIndex((z) => z.drops.some((d) => d[0] === id));
  const s = L.newState();
  const zones = [0, 0, 1, 2, 3];
  for (let lv = 0; lv < L.MAX_LEVEL; lv++) {
    s.up.weapon = lv;
    const c = L.upgradeCost(s, 'weapon');
    if (c.part) assert.ok(where(c.part) <= zones[lv], c.part);
  }
});

test('ilk bekçi gelişmemiş ve savunmasız oyuncuyu yener, savunan yenilmez', () => {
  assert.strictEqual(play(L.newState(), 0).done, 'lose');
  assert.strictEqual(play(L.newState(), 0, { block: true }).done, 'win');
});

test('tam gelişmiş oyuncu savunarak her bekçiyi yener; son bekçi yeni başlayana kapalı', () => {
  for (let z = 0; z < L.ZONES.length; z++) assert.strictEqual(play(maxed(), z, { block: true }).done, 'win', `bölge ${z}`);
  assert.strictEqual(play(L.newState(), 3, { perfect: true, block: true }).done, 'lose');
});

test('zafer ödülü bir kez alınır ve sıradaki bölgeyi açar', () => {
  const s = L.newState();
  const f = play(s, 0, { block: true });
  assert.strictEqual(L.claimWin(s, f), 80);
  assert.strictEqual(L.claimWin(s, f), 0);
  assert.strictEqual(s.unlocked, 1);
});
