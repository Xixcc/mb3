(function (root) {
  const RARITY = {
    common: { ad: 'Yaygın', odds: 70, dust: 10, craft: 80 },
    rare:   { ad: 'Nadir', odds: 22, dust: 25, craft: 200 },
    epic:   { ad: 'Destansı', odds: 7, dust: 60, craft: 500 },
    legend: { ad: 'Efsane', odds: 1, dust: 200, craft: 1500 },
  };
  // perk: air = havada ek hamle, aim = uzun nişan çizgisi, magnet = yıldız çeker,
  // fog = sis yavaşlar, star = yıldız bonusu, shield = bir düşüşten kurtarır
  const C = (id, ad, rarity, color, perk, value, not) => ({ id, ad, rarity, color, perk, value, not });
  const CHARS = [
    C('kivil', 'Kıvıl', 'common', '#ffd76a', null, 0, 'Başlangıç feneri'),
    C('yosun', 'Yosun', 'common', '#8be08b', 'magnet', 30, 'Yıldızları hafif çeker'),
    C('tugla', 'Tuğla', 'common', '#ff9a76', 'star', 0.1, '+%10 yıldız'),
    C('damla', 'Damla', 'common', '#7fd4ff', 'fog', 0.9, 'Sis %10 yavaş'),
    C('pamuk', 'Pamuk', 'common', '#f4f1ff', 'aim', 1.25, 'Nişan çizgisi uzun'),
    C('simit', 'Simit', 'common', '#e8a54b', 'star', 0.1, '+%10 yıldız'),
    C('poyraz', 'Poyraz', 'rare', '#6ff0e0', 'fog', 0.8, 'Sis %20 yavaş'),
    C('nar', 'Nar', 'rare', '#ff5d73', 'star', 0.2, '+%20 yıldız'),
    C('mirket', 'Mırnav', 'rare', '#c9a7ff', 'magnet', 55, 'Güçlü mıknatıs'),
    C('cini', 'Çini', 'rare', '#4aa8ff', 'aim', 1.5, 'Çok uzun nişan'),
    C('lodos', 'Lodos', 'epic', '#ff8ad8', 'air', 2, 'Havada 2 hamle'),
    C('kehribar', 'Kehribar', 'epic', '#ffb02e', 'shield', 1, 'Bir düşüşten kurtarır'),
    C('zumrut', 'Zümrüt', 'epic', '#35d68a', 'star', 0.35, '+%35 yıldız'),
    C('anka', 'Anka', 'legend', '#ff6a2b', 'shield', 2, 'İki düşüşten kurtarır'),
    C('ay', 'Ay Dede', 'legend', '#fff2b8', 'air', 2, 'Havada 2 hamle'),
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
