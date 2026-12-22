// Döngünün tüm kuralları. Ekrandan bağımsız; Node ile test edilir.
(function (root) {
  const ITEMS = {
    teneke:   { ad: 'Teneke', price: 3, color: '#b9c0c7' },
    bakir:    { ad: 'Bakır tel', price: 7, color: '#d9844a' },
    disli:    { ad: 'Dişli', price: 12, color: '#8fa3b8' },
    devre:    { ad: 'Devre kartı', price: 22, color: '#4fbf7a' },
    motor:    { ad: 'Motor', price: 40, color: '#c96ad0' },
    cekirdek: { ad: 'Enerji çekirdeği', price: 70, color: '#5ad1ff' },
  };
  // drops: [eşya, ağırlık]
  const ZONES = [
    { ad: 'Mahalle Hurdalığı', drops: [['teneke', 6], ['bakir', 3], ['disli', 1]], foe: { ad: 'Çöp Bekçisi', icon: '🗑️', hp: 130, atk: 10, coins: 80 } },
    { ad: 'Eski Fabrika', drops: [['bakir', 5], ['disli', 3], ['devre', 2]], foe: { ad: 'Pres Kolu', icon: '🦾', hp: 320, atk: 18, coins: 200 } },
    { ad: 'Gemi Mezarlığı', drops: [['disli', 4], ['devre', 4], ['motor', 2]], foe: { ad: 'Paslı Kaptan', icon: '⚓', hp: 650, atk: 30, coins: 450 } },
    { ad: 'Uydu Çölü', drops: [['devre', 4], ['motor', 4], ['cekirdek', 2]], foe: { ad: 'Düşen Uydu', icon: '🛰️', hp: 1200, atk: 45, coins: 1000 } },
  ];
  const UPGRADES = {
    weapon: { ad: 'İngiliz anahtarı', not: 'Vuruş gücü', base: 50 },
    armor:  { ad: 'Sac zırh', not: 'Can', base: 45 },
    bag:    { ad: 'Çanta', not: 'Taşıma yeri', base: 30 },
    speed:  { ad: 'Botlar', not: 'Yürüme hızı', base: 25 },
    magnet: { ad: 'Mıknatıs', not: 'Toplama alanı', base: 35 },
  };
  const MAX_LEVEL = 5;
  const PARTS = [null, 'disli', 'devre', 'motor', 'cekirdek'];

  const newState = () => ({ coins: 0, bag: {}, up: { weapon: 0, armor: 0, bag: 0, speed: 0, magnet: 0 }, zone: 0, unlocked: 0, market: {}, trips: 0, wins: 0 });

  const stats = (s) => ({
    hp: 50 + 30 * s.up.armor,
    dmg: 7 + 5 * s.up.weapon,
    cap: 12 + 5 * s.up.bag,
    speed: 120 + 22 * s.up.speed,
    magnet: 24 + 10 * s.up.magnet,
  });

  const count = (s) => Object.values(s.bag).reduce((a, n) => a + n, 0);

  function collect(s, id) {
    if (count(s) >= stats(s).cap) return false;
    s.bag[id] = (s.bag[id] || 0) + 1;
    return true;
  }

  function rollItem(zone, rnd = Math.random) {
    const drops = ZONES[zone].drops;
    let r = rnd() * drops.reduce((a, d) => a + d[1], 0);
    return drops.find((d) => (r -= d[1]) < 0)[0];
  }

  const price = (s, id) => Math.max(1, Math.round(ITEMS[id].price * (s.market[id] || 1)));

  // Çok satılan malın fiyatı düşer; seferlerle toparlanır.
  function sell(s, id) {
    const n = s.bag[id] || 0;
    if (!n) return 0;
    const earned = n * price(s, id);
    s.coins += earned;
    delete s.bag[id];
    s.market[id] = Math.max(0.6, (s.market[id] || 1) - 0.025 * n);
    return earned;
  }

  function endTrip(s, rnd = Math.random) {
    s.trips++;
    for (const id of Object.keys(ITEMS)) {
      const m = s.market[id] || 1;
      s.market[id] = Math.min(1.5, Math.max(0.6, m + (1 - m) * 0.35 + (rnd() - 0.5) * 0.4));
    }
  }

  function upgradeCost(s, key) {
    const lv = s.up[key];
    if (lv >= MAX_LEVEL) return null;
    return { coins: Math.round(UPGRADES[key].base * Math.pow(2, lv)), part: PARTS[lv], qty: PARTS[lv] ? 2 : 0 };
  }

  function canUpgrade(s, key) {
    const c = upgradeCost(s, key);
    return !!c && s.coins >= c.coins && (!c.part || (s.bag[c.part] || 0) >= c.qty);
  }

  function upgrade(s, key) {
    if (!canUpgrade(s, key)) return false;
    const c = upgradeCost(s, key);
    s.coins -= c.coins;
    if (c.part && !(s.bag[c.part] -= c.qty)) delete s.bag[c.part];
    s.up[key]++;
    return true;
  }

  // ---- Savaş ----
  const STRIKE_CD = 0.9, GUARD_TIME = 0.6, GUARD_CD = 1.3, FOE_EVERY = 2.6, AIM_PERIOD = 1.6;

  function createFight(s, zone) {
    const me = stats(s), foe = ZONES[zone].foe;
    return { zone, t: 0, me: me.hp, meMax: me.hp, dmg: me.dmg, foe: foe.hp, foeMax: foe.hp, atk: foe.atk,
      next: FOE_EVERY, strikeAt: 0, guardAt: 0, guardUntil: 0, done: null };
  }

  // Nişan imi 0..1 arasında gidip gelir; ortada vurmak daha güçlüdür.
  const aim = (t) => 1 - Math.abs(((t / AIM_PERIOD) * 2) % 2 - 1);

  function strike(f) {
    if (f.done || f.t < f.strikeAt) return null;
    f.strikeAt = f.t + STRIKE_CD;
    const off = Math.abs(aim(f.t) - 0.5);
    const kind = off <= 0.075 ? 'tam' : off <= 0.25 ? 'iyi' : 'zayif';
    const hit = Math.round(f.dmg * { tam: 2, iyi: 1.3, zayif: 0.7 }[kind]);
    f.foe = Math.max(0, f.foe - hit);
    if (!f.foe) f.done = 'win';
    return { kind, hit };
  }

  function guard(f) {
    if (f.done || f.t < f.guardAt) return false;
    f.guardAt = f.t + GUARD_CD;
    f.guardUntil = f.t + GUARD_TIME;
    return true;
  }

  function tick(f, dt) {
    if (f.done) return null;
    f.t += dt;
    if (f.t < f.next) return null;
    f.next += FOE_EVERY;
    const blocked = f.t <= f.guardUntil;
    const hit = Math.round(f.atk * (blocked ? 0.2 : 1));
    f.me = Math.max(0, f.me - hit);
    if (!f.me) f.done = 'lose';
    return { hit, blocked };
  }

  function claimWin(s, f) {
    if (f.done !== 'win' || f.claimed) return 0;
    f.claimed = true;
    const coins = ZONES[f.zone].foe.coins;
    s.coins += coins;
    s.wins++;
    if (f.zone === s.unlocked && s.unlocked < ZONES.length - 1) { s.unlocked++; s.zone = s.unlocked; }
    return coins;
  }

  const api = { ITEMS, ZONES, UPGRADES, MAX_LEVEL, FOE_EVERY, newState, stats, count, collect, rollItem,
    price, sell, endTrip, upgradeCost, canUpgrade, upgrade, createFight, aim, strike, guard, tick, claimWin };
  if (typeof module !== 'undefined') module.exports = api; else root.LOGIC = api;
})(this);
