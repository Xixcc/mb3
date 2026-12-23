// Oyunun kuralları. Ekrandan bağımsız; Node ile test edilir.
(function (root) {
  const ITEMS = {
    odun: { ad: 'Odun', icon: '🪵', price: 3 },
    tas:  { ad: 'Taş', icon: '🪨', price: 5 },
    et:   { ad: 'Et', icon: '🍖', price: 8 },
    deri: { ad: 'Deri', icon: '🟫', price: 14 },
  };
  const MAX = 5;
  const MIN_LOAD = 6;
  // cost[seviye] = sıradaki seviyenin bedeli
  const BUILDINGS = {
    ev: { ad: 'Ev', icon: '🏠', not: 'Can artar, yeni bölgeler açılır', cost: [
      { odun: 6 }, { odun: 15, altin: 30 }, { odun: 25, tas: 8, altin: 80 },
      { odun: 40, tas: 25, deri: 4, altin: 200 }, { odun: 60, tas: 50, deri: 12, altin: 500 }] },
    tezgah:  { ad: 'Pazar tezgâhı', icon: '⚖️', not: 'Satış fiyatı +%10', base: { odun: 10, altin: 40 } },
    oduncu:  { ad: 'Oduncu kulübesi', icon: '🪓', not: 'Her seferden sonra odun getirir', base: { odun: 14, altin: 50 } },
    demirci: { ad: 'Demirci', icon: '⚒️', not: 'Aletlerin üst seviyesini açar', base: { odun: 12, tas: 6, altin: 60 } },
    avci:    { ad: 'Avcı kulübesi', icon: '🏹', not: 'Her seferden sonra et ve deri getirir', base: { odun: 18, deri: 2, altin: 80 } },
    sur:     { ad: 'Sur ve kule', icon: '🏰', not: 'Can artar', base: { odun: 10, tas: 15, altin: 90 } },
  };
  const TOOLS = {
    balta:  { ad: 'Balta', icon: '🪓', not: 'Daha hızlı kes ve kır', base: { odun: 5, altin: 25 } },
    mizrak: { ad: 'Mızrak', icon: '🔱', not: 'Daha güçlü avlan', base: { odun: 6, altin: 35 } },
    canta:  { ad: 'Sırt çantası', icon: '🎒', not: 'Daha çok taşı', base: { odun: 4, altin: 30 } },
  };
  const AREAS = [
    { ad: 'Koru', need: {}, trees: 22, rocks: 4, animals: { tavsan: 5 } },
    { ad: 'Derin Orman', need: { ev: 2 }, trees: 30, rocks: 5, animals: { geyik: 4, domuz: 3 } },
    { ad: 'Dağ Eteği', need: { ev: 3, demirci: 1 }, trees: 12, rocks: 18, animals: { kurt: 4, ayi: 2 } },
  ];
  const TITLES = [[0, 'Kamp'], [1, 'Yurt'], [6, 'Köy'], [14, 'Kasaba'], [22, 'Şehir']];

  const newState = () => ({ altin: 0, depo: {}, b: { ev: 0, tezgah: 0, oduncu: 0, demirci: 0, avci: 0, sur: 0 },
    t: { balta: 0, mizrak: 0, canta: 0 }, area: 0, market: {}, trips: 0 });

  const stats = (s) => ({
    hp: 60 + 25 * s.b.ev + 20 * s.b.sur,
    chop: 1 + 0.6 * s.t.balta,
    dmg: 6 + 5 * s.t.mizrak,
    cap: 12 + 7 * s.t.canta,
  });
  const cityLevel = (s) => Object.values(s.b).reduce((a, n) => a + n, 0);
  const title = (s) => TITLES.filter((t) => cityLevel(s) >= t[0]).pop()[1];
  const population = (s) => 1 + cityLevel(s) * 3;

  const scale = (base, lv) => Object.fromEntries(Object.entries(base).map(([k, v]) => [k, Math.round(v * (1 + lv * 0.9 + lv * lv * 0.35))]));

  function buildCost(s, key) {
    const lv = s.b[key], d = BUILDINGS[key];
    if (lv >= MAX) return null;
    return d.cost ? d.cost[lv] : scale(d.base, lv);
  }
  const toolCap = (s) => Math.min(MAX, s.b.demirci + 1);
  function toolCost(s, key) {
    const lv = s.t[key];
    return lv >= MAX ? null : scale(TOOLS[key].base, lv);
  }
  // Neden yapılamadığını döndürür; yapılabiliyorsa boş metin.
  function blocked(s, kind, key) {
    const cost = kind === 'b' ? buildCost(s, key) : toolCost(s, key);
    if (!cost) return 'En üst seviye';
    if (kind === 'b' && key !== 'ev' && s.b.ev < 1) return 'Önce evini kur';
    if (kind === 't' && s.t[key] >= toolCap(s)) return 'Demirci gerekli';
    const short = Object.entries(cost).some(([k, v]) => (k === 'altin' ? s.altin : s.depo[k] || 0) < v);
    return short ? 'Malzeme eksik' : '';
  }
  function make(s, kind, key) {
    if (blocked(s, kind, key)) return false;
    const cost = kind === 'b' ? buildCost(s, key) : toolCost(s, key);
    for (const [k, v] of Object.entries(cost)) {
      if (k === 'altin') s.altin -= v;
      else s.depo[k] -= v;
    }
    s[kind][key]++;
    return true;
  }

  const areaOpen = (s, i) => Object.entries(AREAS[i].need).every(([k, v]) => s.b[k] >= v);

  const price = (s, id) => Math.max(1, Math.round(ITEMS[id].price * (1 + 0.1 * s.b.tezgah) * (s.market[id] || 1)));
  function sell(s, id, n) {
    n = Math.min(n, s.depo[id] || 0);
    if (n <= 0) return 0;
    const earned = n * price(s, id);
    s.altin += earned;
    s.depo[id] -= n;
    s.market[id] = Math.max(0.6, (s.market[id] || 1) - 0.01 * n);
    return earned;
  }

  // Seferden dönüş: çanta depoya boşalır, fiyatlar değişir, binalar üretir.
  function returnHome(s, bag, seconds, rnd = Math.random) {
    for (const [k, v] of Object.entries(bag)) s.depo[k] = (s.depo[k] || 0) + v;
    const carried = Object.values(bag).reduce((a, n) => a + n, 0);
    const made = {};
    // Boş çantayla bekleyip bedava üretim almak sefer sayılmaz
    if (seconds >= 15 && carried >= MIN_LOAD) {
      s.trips++;
      if (s.b.oduncu) made.odun = 3 * s.b.oduncu;
      if (s.b.avci) { made.et = s.b.avci; if (s.b.avci > 1) made.deri = Math.floor(s.b.avci / 2); }
      for (const [k, v] of Object.entries(made)) s.depo[k] = (s.depo[k] || 0) + v;
      for (const id of Object.keys(ITEMS)) {
        const m = s.market[id] || 1;
        s.market[id] = Math.min(1.5, Math.max(0.6, m + (1 - m) * 0.4 + (rnd() - 0.5) * 0.3));
      }
    }
    return made;
  }

  const api = { ITEMS, BUILDINGS, TOOLS, AREAS, MAX, newState, stats, cityLevel, title, population,
    buildCost, toolCost, toolCap, blocked, make, areaOpen, price, sell, returnHome };
  if (typeof module !== 'undefined') module.exports = api; else root.LOGIC = api;
})(this);
