// Tüm çizimler kodla yapılır; dışarıdan görsel yüklenmez.
(function (root) {
  const fill = (c, color) => { c.fillStyle = color; };
  const box = (c, x, y, w, h, color) => { fill(c, color); c.fillRect(x, y, w, h); };
  const dot = (c, x, y, r, color) => { fill(c, color); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  const oval = (c, x, y, rx, ry, color) => { fill(c, color); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); };
  const tri = (c, pts, color) => { fill(c, color); c.beginPath(); c.moveTo(pts[0], pts[1]); c.lineTo(pts[2], pts[3]); c.lineTo(pts[4], pts[5]); c.fill(); };
  const shadow = (c, x, y, rx) => oval(c, x, y, rx, rx * 0.35, 'rgba(0,0,0,.18)');
  function line(c, x1, y1, x2, y2, color, w) {
    c.strokeStyle = color; c.lineWidth = w; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
  }

  // (x, y) ayak noktasıdır
  function human(c, x, y, { walk = 0, face = 1, tool = null, swing = 0, shirt = '#b8503a', size = 1 } = {}) {
    c.save(); c.translate(x, y); c.scale(size * face, size);
    shadow(c, 0, 0, 11);
    const step = Math.sin(walk) * 5;
    line(c, -3, -13, -3 + step, -1, '#4a3b2a', 5);
    line(c, 3, -13, 3 - step, -1, '#4a3b2a', 5);
    box(c, -7, -28, 14, 17, shirt);
    box(c, -7, -15, 14, 3, '#3b2a18');
    dot(c, 0, -35, 8, '#e8b88a');
    fill(c, '#5a3a1e'); c.beginPath(); c.arc(0, -37, 8.4, Math.PI, 0); c.fill();
    dot(c, 3, -35, 1.3, '#2b1d10');
    const a = tool ? -1.1 + Math.sin(swing * Math.PI) * 1.9 : 0.9 + Math.sin(walk) * 0.4;
    const hx = 3 + Math.cos(a) * 11, hy = -23 + Math.sin(a) * 11;
    line(c, 3, -23, hx, hy, '#e8b88a', 4);
    if (tool === 'balta') {
      const ex = hx + Math.cos(a - 0.5) * 13, ey = hy + Math.sin(a - 0.5) * 13;
      line(c, hx, hy, ex, ey, '#8a5a2b', 3);
      dot(c, ex, ey, 4.5, '#aab4bd');
    } else if (tool === 'mizrak') {
      const t = Math.sin(swing * Math.PI) * 12;
      line(c, -6 + t, -20, 22 + t, -22, '#8a5a2b', 3);
      tri(c, [21 + t, -26, 31 + t, -22.5, 21 + t, -18], '#aab4bd');
    }
    c.restore();
  }

  function tree(c, x, y, { pine = false, shake = 0, size = 1 } = {}) {
    c.save(); c.translate(x + Math.sin(shake * 40) * shake * 8, y); c.scale(size, size);
    shadow(c, 0, 0, 20);
    box(c, -4, -20, 8, 20, '#7a5230');
    if (pine) {
      for (let i = 0; i < 3; i++) tri(c, [-22 + i * 4, -14 - i * 14, 0, -40 - i * 14, 22 - i * 4, -14 - i * 14], i % 2 ? '#3f7a3a' : '#356b34');
    } else {
      dot(c, -11, -28, 14, '#4f8f37'); dot(c, 11, -28, 14, '#4f8f37'); dot(c, 0, -40, 17, '#62a843');
    }
    c.restore();
  }
  function stump(c, x, y) { shadow(c, x, y, 9); box(c, x - 6, y - 7, 12, 7, '#7a5230'); oval(c, x, y - 7, 6, 3, '#d3a86a'); }
  function rock(c, x, y, shake = 0) {
    x += Math.sin(shake * 40) * shake * 8;
    shadow(c, x, y, 18);
    oval(c, x - 5, y - 9, 13, 11, '#8d9298'); oval(c, x + 8, y - 6, 10, 8, '#777d84'); oval(c, x - 8, y - 13, 6, 4, '#aab0b6');
  }

  const BEAST = {
    tavsan: { body: '#d9d2c5', w: 9, h: 7, leg: 4 },
    geyik:  { body: '#b9804a', w: 17, h: 10, leg: 15 },
    domuz:  { body: '#6b5348', w: 17, h: 12, leg: 8 },
    kurt:   { body: '#8a8f96', w: 17, h: 9, leg: 11 },
    ayi:    { body: '#5a3d2b', w: 26, h: 18, leg: 12 },
  };
  function animal(c, x, y, type, { face = 1, walk = 0, flash = false } = {}) {
    const b = BEAST[type];
    const body = flash ? '#fff' : b.body;
    c.save(); c.translate(x, y); c.scale(face, 1);
    shadow(c, 0, 0, b.w);
    const step = Math.sin(walk) * 3;
    for (const [lx, s] of [[-0.6, step], [-0.25, -step], [0.3, -step], [0.65, step]])
      line(c, lx * b.w, -b.leg - 2, lx * b.w + s, -1, body, Math.max(2.5, b.w / 6));
    const cy = -b.leg - b.h * 0.7;
    oval(c, 0, cy, b.w, b.h, body);
    const hx = b.w * 0.95, hy = cy - b.h * 0.5, hr = b.h * 0.7;
    dot(c, hx, hy, hr, body);
    if (type === 'tavsan') { oval(c, hx - 2, hy - 10, 2.2, 7, body); oval(c, hx + 3, hy - 9, 2.2, 7, body); }
    if (type === 'geyik') for (const d of [-3, 4]) { line(c, hx + d, hy - 5, hx + d * 1.6, hy - 17, '#6e4a26', 2); line(c, hx + d * 1.3, hy - 12, hx + d * 2.8, hy - 14, '#6e4a26', 2); }
    if (type === 'domuz') { oval(c, hx + hr, hy + 2, 5, 4, '#a5796a'); tri(c, [hx + 5, hy + 5, hx + 10, hy, hx + 8, hy + 7], '#fff'); }
    if (type === 'kurt' || type === 'ayi') {
      tri(c, [hx - hr * 0.8, hy - hr * 0.4, hx - hr * 0.5, hy - hr * 1.5, hx - hr * 0.1, hy - hr * 0.8], body);
      tri(c, [hx + hr * 0.1, hy - hr * 0.8, hx + hr * 0.5, hy - hr * 1.5, hx + hr * 0.8, hy - hr * 0.4], body);
      oval(c, hx + hr * 0.9, hy + hr * 0.25, hr * 0.55, hr * 0.38, body);
      dot(c, hx + hr * 1.35, hy + hr * 0.2, 2, '#1d140c');
    }
    dot(c, hx + 2, hy - 2, 1.6, type === 'kurt' ? '#ffcf3a' : '#1d140c');
    c.restore();
  }

  // Ev: 0 çadır, 1 kulübe, 2 ahşap ev, 3 taş temelli ev, 4 taş ev, 5 konak
  function house(c, x, y, lv, t) {
    if (lv === 0) {
      shadow(c, x, y, 26);
      tri(c, [x - 26, y, x, y - 36, x + 26, y], '#c9a46a');
      tri(c, [x - 8, y, x, y - 24, x + 8, y], '#5a4326');
      return;
    }
    const w = 34 + lv * 9, h = 22 + lv * 6;
    shadow(c, x, y, w * 0.7);
    const wall = lv >= 4 ? '#c3bcae' : '#b98a55';
    box(c, x - w / 2, y - h, w, h, wall);
    for (let i = 6; i < h; i += 7) box(c, x - w / 2, y - i, w, 1, 'rgba(0,0,0,.14)');
    if (lv === 3) box(c, x - w / 2, y - 9, w, 9, '#9a948a');
    tri(c, [x - w / 2 - 6, y - h, x, y - h - 18 - lv * 3, x + w / 2 + 6, y - h], lv >= 3 ? '#a8402f' : '#8a6434');
    box(c, x - 6, y - 17, 12, 17, '#5a3a1e');
    if (lv >= 2) { box(c, x - w / 2 + 6, y - h + 7, 11, 10, '#ffe08a'); box(c, x + w / 2 - 17, y - h + 7, 11, 10, '#ffe08a'); }
    if (lv >= 2) {
      box(c, x + w / 4, y - h - 22 - lv, 7, 16, '#7d776d');
      for (let i = 0; i < 3; i++) {
        const k = (t / 1.6 + i / 3) % 1;
        dot(c, x + w / 4 + 3 + k * 10, y - h - 24 - lv - k * 26, 3 + k * 5, `rgba(240,240,240,${0.7 * (1 - k)})`);
      }
    }
    if (lv === 5) { box(c, x + w / 2, y - h * 0.75, 20, h * 0.75, wall); tri(c, [x + w / 2 - 3, y - h * 0.75, x + w / 2 + 10, y - h - 12, x + w / 2 + 23, y - h * 0.75], '#a8402f'); box(c, x + w / 2 + 5, y - h * 0.5, 9, 9, '#ffe08a'); }
  }

  function hut(c, x, y, kind, lv) {
    const w = 30 + lv * 4, h = 18 + lv * 3;
    shadow(c, x, y, w * 0.65);
    if (kind === 'tezgah') {
      box(c, x - w / 2, y - 12, w, 12, '#8a5a2b');
      line(c, x - w / 2, y - 12, x - w / 2, y - h - 14, '#8a5a2b', 3);
      line(c, x + w / 2, y - 12, x + w / 2, y - h - 14, '#8a5a2b', 3);
      for (let i = 0; i < 5; i++) box(c, x - w / 2 - 3 + (i * (w + 6)) / 5, y - h - 18, (w + 6) / 5, 9, i % 2 ? '#fff3d6' : '#c8493a');
      for (let i = 0; i < 3; i++) dot(c, x - 8 + i * 8, y - 15, 3.5, ['#e0913a', '#c8493a', '#7fb54a'][i]);
      return;
    }
    if (kind === 'sur') {
      for (const d of [-1, 1]) {
        box(c, x + d * 18 - 9, y - h - 16, 18, h + 16, '#a9a398');
        for (let i = -1; i <= 1; i++) box(c, x + d * 18 + i * 7 - 2.5, y - h - 22, 5, 7, '#a9a398');
      }
      box(c, x - 9, y - h, 18, h, '#948e83'); box(c, x - 5, y - 13, 10, 13, '#3b2a18');
      return;
    }
    box(c, x - w / 2, y - h, w, h, kind === 'demirci' ? '#8f887d' : '#a9784a');
    tri(c, [x - w / 2 - 5, y - h, x, y - h - 15, x + w / 2 + 5, y - h], { oduncu: '#5f7d3a', demirci: '#4b4f57', avci: '#8a5130' }[kind]);
    box(c, x - 5, y - 13, 10, 13, '#3b2a18');
    if (kind === 'oduncu') for (let i = 0; i < 5; i++) dot(c, x + w / 2 + 6 + (i % 3) * 7 - (i > 2 ? -3 : 0), y - 4 - (i > 2 ? 6 : 0), 3.8, '#d3a86a');
    if (kind === 'demirci') { box(c, x + w / 2 + 3, y - 8, 14, 4, '#3a3f45'); box(c, x + w / 2 + 7, y - 4, 6, 4, '#3a3f45'); dot(c, x, y - h + 7, 4, '#ff8a2a'); }
    if (kind === 'avci') { line(c, x + w / 2 + 6, y, x + w / 2 + 6, y - 22, '#6e4a26', 2); line(c, x + w / 2 + 20, y, x + w / 2 + 20, y - 22, '#6e4a26', 2); box(c, x + w / 2 + 6, y - 20, 14, 12, '#b9804a'); }
  }

  // Köy ekranı: 360 x 300 birim; binalar ve halk seviyeye göre görünür
  const SPOTS = { sur: [180, 92], demirci: [68, 150], tezgah: [292, 150], ev: [180, 176], oduncu: [70, 232], avci: [284, 232] };
  function village(c, W, H, s, t) {
    box(c, 0, 0, W, H, '#8fc25a');
    box(c, 0, 0, W, 66, '#a8d8ee');
    dot(c, 322, 28, 15, '#ffe36e');
    for (let i = 0; i < 3; i++) { const x = ((t * 6 + i * 140) % (W + 80)) - 40; for (const d of [-13, 0, 13]) dot(c, x + d, 24 + i * 9 - (d ? 0 : 5), 10, '#fff'); }
    tri(c, [-30, 66, 70, 14, 170, 66], '#7b9a86'); tri(c, [120, 66, 230, 26, 340, 66], '#8aa994');
    for (let i = 0; i < 15; i++) tree(c, i * 26 + 4, 72 + (i % 2) * 5, { pine: true, size: 0.42 });
    line(c, 180, H, 180, 180, '#d8bd85', 26);
    line(c, 68, 172, 292, 172, '#d8bd85', 14);
    const people = Math.min(14, LOGIC.cityLevel(s));
    for (const [key, [x, y]] of Object.entries(SPOTS).sort((a, b) => a[1][1] - b[1][1])) {
      if (key === 'ev') house(c, x, y, s.b.ev, t);
      else if (s.b[key]) hut(c, x, y, key, s.b[key]);
      else { c.setLineDash([4, 4]); c.strokeStyle = 'rgba(59,42,24,.35)'; c.lineWidth = 2; c.strokeRect(x - 20, y - 24, 40, 24); c.setLineDash([]); }
    }
    for (let i = 0; i < people; i++) {
      const k = t * (0.25 + (i % 3) * 0.08) + i * 1.7;
      human(c, 180 + Math.sin(k) * (60 + (i % 5) * 22), 190 + (i % 4) * 27, { walk: k * 14, face: Math.cos(k) > 0 ? 1 : -1, size: 0.55, shirt: ['#4a78b8', '#8a5aa8', '#d18a2e', '#3f8a6a'][i % 4] });
    }
    human(c, 200 + Math.sin(t * 0.5) * 16, 204, { size: 0.9, face: Math.cos(t * 0.5) > 0 ? 1 : -1, walk: t * 5 });
    if (s.b.ev === 0) { dot(c, 140, 186, 5, '#ff8a2a'); dot(c, 140, 183, 3, '#ffd23a'); line(c, 133, 190, 147, 190, '#6e4a26', 3); }
  }

  root.ART = { human, tree, stump, rock, animal, village, box, dot, oval };
})(this);
