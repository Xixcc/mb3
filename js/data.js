(function (root) {
  const RARITY = {
    common: { ad: 'Yaygın', odds: 70, dust: 10, craft: 80 },
    rare:   { ad: 'Nadir', odds: 22, dust: 25, craft: 200 },
    epic:   { ad: 'Destansı', odds: 7, dust: 60, craft: 500 },
    legend: { ad: 'Efsane', odds: 1, dust: 200, craft: 1500 },
  };
  // perk: multi = ek kıvılcım, range = menzil, magnet = toplama alanı,
  // slow = gölgeler yavaşlar, star = yıldız bonusu, shield = ek can
  const C = (id, ad, rarity, color, perk, value, not) => ({ id, ad, rarity, color, perk, value, not });
  const CHARS = [
    C('kivil', 'Kıvıl', 'common', '#ffd76a', null, 0, 'Başlangıç feneri'),
    C('yosun', 'Yosun', 'common', '#8be08b', 'magnet', 30, 'Uzaktan toplar'),
    C('tugla', 'Tuğla', 'common', '#ff9a76', 'star', 0.1, '+%10 yıldız'),
    C('damla', 'Damla', 'common', '#7fd4ff', 'slow', 0.93, 'Gölgeler %7 yavaş'),
    C('pamuk', 'Pamuk', 'common', '#f4f1ff', 'range', 1.15, 'Menzil +%15'),
    C('simit', 'Simit', 'common', '#e8a54b', 'star', 0.1, '+%10 yıldız'),
    C('poyraz', 'Poyraz', 'rare', '#6ff0e0', 'slow', 0.87, 'Gölgeler %13 yavaş'),
    C('nar', 'Nar', 'rare', '#ff5d73', 'star', 0.2, '+%20 yıldız'),
    C('mirket', 'Mırnav', 'rare', '#c9a7ff', 'magnet', 60, 'Güçlü çekim'),
    C('cini', 'Çini', 'rare', '#4aa8ff', 'range', 1.3, 'Menzil +%30'),
    C('lodos', 'Lodos', 'epic', '#ff8ad8', 'multi', 1, '+1 kıvılcım'),
    C('kehribar', 'Kehribar', 'epic', '#ffb02e', 'shield', 1, '+1 can'),
    C('zumrut', 'Zümrüt', 'epic', '#35d68a', 'star', 0.35, '+%35 yıldız'),
    C('anka', 'Anka', 'legend', '#ff6a2b', 'shield', 2, '+2 can'),
    C('ay', 'Ay Dede', 'legend', '#fff2b8', 'multi', 1, '+1 kıvılcım'),
  ];
  const GEM_PACKS = [
    { id: 'p1', gems: 120, tl: 39.99 },
    { id: 'p2', gems: 650, tl: 179.99 },
    { id: 'p3', gems: 1400, tl: 349.99 },
  ];
  const PASS_PRICE = 129.99;
  // Sezon Yolu: tüm ödüller sabit ve önceden görünür
  const PASS = Array.from({ length: 10 }, (_, i) => ({
    level: i + 1,
    free: { dust: 20 + i * 5 },
    premium: i === 9 ? { char: 'ay' } : i === 4 ? { char: 'lodos' } : { gems: 40 + i * 5 },
  }));
  const VITRIN_PRICE = 60;
  const CAPSULE_PRICE = 100;
  const data = { RARITY, CHARS, GEM_PACKS, PASS, PASS_PRICE, VITRIN_PRICE, CAPSULE_PRICE, XP_PER_LEVEL: 300 };
  if (typeof module !== 'undefined') module.exports = data; else root.DATA = data;
})(this);
