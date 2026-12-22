// Tüm çizimler kodla yapılır; dışarıdan görsel yüklenmez.
(function (root) {
  const INK = '#3a2616';
  const box = (c, x, y, w, h, color) => { c.fillStyle = color; c.fillRect(x, y, w, h); };
  const dot = (c, x, y, r, color) => { c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  const oval = (c, x, y, rx, ry, color, rot = 0) => { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 7); c.fill(); };
  const poly = (c, pts, color, edge) => {
    c.fillStyle = color; c.beginPath(); c.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
    c.closePath(); c.fill();
    if (edge) { c.strokeStyle = edge; c.lineWidth = 1.5; c.lineJoin = 'round'; c.stroke(); }
  };
  const round = (c, x, y, w, h, r, color, edge) => {
    c.fillStyle = color; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill();
    if (edge) { c.strokeStyle = edge; c.lineWidth = 1.5; c.stroke(); }
  };
  const shadow = (c, x, y, rx) => oval(c, x + rx * 0.2, y, rx, rx * 0.33, 'rgba(30,25,10,.22)');
  function line(c, x1, y1, x2, y2, color, w) {
    c.strokeStyle = color; c.lineWidth = w; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
  }
  const limb = (c, x1, y1, x2, y2, color, w) => { line(c, x1, y1, x2, y2, INK, w + 2); line(c, x1, y1, x2, y2, color, w); };
  // Her seferinde aynı sonucu veren sözde rastgele
  const rng = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  // (x, y) ayak noktasıdır
  function human(c, x, y, { walk = 0, face = 1, tool = null, swing = 0, shirt = '#b8503a', size = 1, load = 0, t = 0 } = {}) {
    c.save(); c.translate(x, y); c.scale(size * face, size);
    shadow(c, 0, 0, 12);
    const step = Math.sin(walk) * 6, bob = walk ? Math.abs(Math.cos(walk)) * 1.5 : Math.sin(t * 3) * 0.6;
    limb(c, -3, -14, -3 + step, -2, '#5b4a37', 4.5);
    limb(c, 3, -14, 3 - step, -2, '#6b5842', 4.5);
    oval(c, -2 + step, -1, 4.5, 2.6, INK); oval(c, 4 - step, -1, 4.5, 2.6, INK);
    c.translate(0, -bob);
    if (load > 0) round(c, -14 - load * 4, -31, 8 + load * 5, 11 + load * 6, 4, '#8a5a2b', INK);
    limb(c, -4, -26, -8 - step * 0.5, -17, '#d9a375', 3.5);
    round(c, -8, -29, 16, 17, 6, shirt, INK);
    box(c, 1, -27, 5, 13, 'rgba(255,255,255,.16)');
    box(c, -8, -16, 16, 3.5, INK); box(c, 1, -16, 4, 3.5, '#e8b43a');
    dot(c, 0, -37, 10, INK); dot(c, 0, -37, 8.8, '#efc195');
    c.fillStyle = '#6b4222'; c.beginPath(); c.arc(-0.5, -39, 9.4, Math.PI * 0.85, Math.PI * 2.02); c.fill();
    oval(c, -6, -36, 3.5, 6, '#6b4222');
    dot(c, 3.5, -37, 1.6, '#22160c'); dot(c, 4, -37.5, 0.6, '#fff');
    dot(c, 5, -33, 1.8, 'rgba(220,90,70,.35)');
    line(c, 3, -32, 6.5, -32.5, '#8a4a36', 1.2);
    const a = tool ? -1.2 + Math.sin(swing * Math.PI) * 2.1 : 0.9 + Math.sin(walk) * 0.5;
    const hx = 3 + Math.cos(a) * 12, hy = -24 + Math.sin(a) * 12;
    if (tool === 'balta') {
      const ex = hx + Math.cos(a - 0.5) * 14, ey = hy + Math.sin(a - 0.5) * 14;
      limb(c, hx, hy, ex, ey, '#a06c36', 2.5);
      c.save(); c.translate(ex, ey); c.rotate(a - 0.5);
      poly(c, [-3, -2, 4, -3, 7, 7, -1, 9], '#c5ced6', INK); c.restore();
    }
    if (tool === 'mizrak') {
      const p = Math.sin(swing * Math.PI) * 14;
      limb(c, -9 + p, -21, 23 + p, -23, '#a06c36', 2.5);
      poly(c, [22 + p, -28, 35 + p, -23.5, 22 + p, -19], '#d6dde3', INK);
    }
    limb(c, 3, -25, hx, hy, shirt, 4);
    dot(c, hx, hy, 2.8, '#efc195');
    c.restore();
  }

  function tree(c, x, y, { pine = false, shake = 0, size = 1, t = 0, tone = 0, fall = 0 } = {}) {
    c.save(); c.translate(x, y); c.scale(size, size);
    shadow(c, 0, 0, 23);
    if (fall) { c.rotate(fall * 1.45); c.globalAlpha = Math.min(1, (1 - fall) * 4); }
    const sway = Math.sin(t * 1.3 + x * 0.05) * 1.6 + Math.sin(shake * 45) * shake * 14;
    poly(c, [-7, 0, -3.5, -22, 3.5, -22, 7, 0], '#7d5230', INK);
    line(c, 1, -3, 1.5, -18, 'rgba(0,0,0,.25)', 1.5);
    c.translate(sway, 0);
    if (pine) {
      const greens = tone ? ['#2f5d45', '#39714f', '#44855a'] : ['#2f6331', '#3b7a38', '#4a9142'];
      for (let i = 0; i < 3; i++) {
        const w = 26 - i * 5, by = -13 - i * 15, ty = -42 - i * 15;
        poly(c, [-w, by, -w * 0.45, by - 8, 0, ty, w * 0.45, by - 8, w, by, w * 0.4, by + 3, -w * 0.3, by + 2], greens[i], INK);
        poly(c, [0, ty + 4, -w * 0.62, by - 4, -w * 0.15, by - 6], 'rgba(255,255,255,.12)');
      }
    } else {
      const g = tone ? ['#6c8a2c', '#86a838', '#a6c552'] : ['#3f7d32', '#57993c', '#78b74c'];
      for (const [dx, dy, r] of [[-13, -29, 15], [13, -29, 15], [0, -44, 19], [0, -28, 16]]) dot(c, dx, dy, r + 1.5, INK);
      for (const [dx, dy, r] of [[-13, -29, 15], [13, -29, 15], [0, -28, 16], [0, -44, 19]]) dot(c, dx, dy, r, g[0]);
      for (const [dx, dy, r] of [[-12, -33, 10], [9, -34, 10], [-3, -48, 13]]) dot(c, dx, dy, r, g[1]);
      for (const [dx, dy, r] of [[-8, -52, 5], [-16, -36, 3.5], [6, -40, 3]]) dot(c, dx, dy, r, g[2]);
    }
    c.restore();
  }
  function stump(c, x, y) {
    shadow(c, x, y, 11);
    poly(c, [x - 9, y, x - 6.5, y - 9, x + 6.5, y - 9, x + 9, y], '#7d5230', INK);
    oval(c, x, y - 9, 7.5, 3.8, INK); oval(c, x, y - 9, 6.5, 3, '#dcb176'); oval(c, x, y - 9, 3, 1.3, '#b98a50');
  }
  function rock(c, x, y, shake = 0) {
    x += Math.sin(shake * 45) * shake * 9;
    shadow(c, x, y, 21);
    poly(c, [x - 19, y - 2, x - 15, y - 17, x - 5, y - 24, x + 6, y - 19, x + 8, y - 3], '#8f969e', INK);
    poly(c, [x - 15, y - 17, x - 5, y - 24, x + 1, y - 15, x - 9, y - 11], '#b9c1c9');
    poly(c, [x + 2, y, x + 7, y - 13, x + 15, y - 14, x + 20, y - 3, x + 15, y + 1], '#787f88', INK);
    line(c, x - 4, y - 12, x + 1, y - 5, 'rgba(0,0,0,.3)', 1.2);
  }

  const BEAST = {
    tavsan: { body: '#e4ddcf', dark: '#bdb4a4', belly: '#fbf8f0', w: 10, h: 7.5, leg: 4 },
    geyik:  { body: '#bd8249', dark: '#8f5f33', belly: '#ecd2a6', w: 17, h: 10, leg: 16 },
    domuz:  { body: '#715649', dark: '#4e3a31', belly: '#93766a', w: 18, h: 13, leg: 8 },
    kurt:   { body: '#8e949c', dark: '#5f656e', belly: '#cbd0d6', w: 18, h: 9.5, leg: 12 },
    ayi:    { body: '#66442e', dark: '#452c1c', belly: '#8a664a', w: 27, h: 19, leg: 12 },
  };
  function animal(c, x, y, type, { face = 1, walk = 0, flash = false, t = 0 } = {}) {
    const b = BEAST[type];
    const body = flash ? '#fff' : b.body, dark = flash ? '#fff' : b.dark;
    c.save(); c.translate(x, y); c.scale(face, 1);
    shadow(c, 0, 0, b.w);
    const step = Math.sin(walk) * 3.5, lw = Math.max(2.5, b.w / 5.5);
    const hop = type === 'tavsan' ? -Math.abs(Math.sin(walk)) * 4 : 0;
    c.translate(0, hop);
    for (const [lx, s] of [[-0.55, -step], [0.62, step]]) limb(c, lx * b.w, -b.leg - 2, lx * b.w + s, -1, dark, lw);
    const cy = -b.leg - b.h * 0.7 + Math.sin(t * 2.5 + x) * 0.5;
    if (type === 'kurt') { limb(c, -b.w, cy - 2, -b.w - 13, cy - 9 + Math.sin(t * 5) * 2, body, 5); }
    if (type === 'tavsan' || type === 'geyik') dot(c, -b.w, cy - 2, type === 'tavsan' ? 3.5 : 3, '#fff');
    if (type === 'domuz') line(c, -b.w, cy - 3, -b.w - 6, cy - 7 + Math.sin(t * 8), dark, 2);
    oval(c, 0, cy, b.w + 1.5, b.h + 1.5, INK); oval(c, 0, cy, b.w, b.h, body);
    oval(c, 0, cy + b.h * 0.45, b.w * 0.7, b.h * 0.42, flash ? '#fff' : b.belly);
    for (const [lx, s] of [[-0.25, step], [0.34, -step]]) limb(c, lx * b.w, -b.leg - 2, lx * b.w + s, -1, body, lw);
    if (type === 'domuz') for (let i = -3; i <= 2; i++) line(c, i * 4, cy - b.h + 1, i * 4 - 2, cy - b.h - 4, dark, 2);
    const hx = b.w * 0.95, hy = cy - b.h * 0.55, hr = b.h * 0.72;
    if (type === 'geyik') limb(c, b.w * 0.6, cy - 2, hx, hy + 2, body, 7);
    if (type === 'geyik') for (const d of [-4, 4]) {
      line(c, hx + d * 0.5, hy - 5, hx + d * 1.7, hy - 19, '#e6d3ae', 2.4);
      line(c, hx + d * 1.2, hy - 12, hx + d * 2.9, hy - 14, '#e6d3ae', 2);
    }
    if (type === 'tavsan') for (const [dx, r] of [[-3, -0.35], [2.5, 0.12]]) {
      oval(c, hx + dx, hy - 11, 3.4, 8.6, INK, r); oval(c, hx + dx, hy - 11, 2.3, 7.5, body, r); oval(c, hx + dx, hy - 11, 1, 5, '#e9a9a0', r);
    }
    if (type === 'kurt') for (const d of [-0.55, 0.35]) poly(c, [hx + hr * d - 3, hy - hr * 0.6, hx + hr * d, hy - hr * 1.8, hx + hr * d + 5, hy - hr * 0.8], body, INK);
    if (type === 'ayi') for (const d of [-0.6, 0.45]) { dot(c, hx + hr * d, hy - hr * 0.85, hr * 0.36, INK); dot(c, hx + hr * d, hy - hr * 0.85, hr * 0.28, body); dot(c, hx + hr * d, hy - hr * 0.85, hr * 0.13, b.belly); }
    dot(c, hx, hy, hr + 1.4, INK); dot(c, hx, hy, hr, body);
    if (type === 'domuz') {
      oval(c, hx + hr, hy + 2, 5.5, 4.6, INK); oval(c, hx + hr, hy + 2, 4.5, 3.6, '#b98476');
      dot(c, hx + hr + 1, hy + 1, 0.9, INK); poly(c, [hx + 5, hy + 6, hx + 11, hy - 1, hx + 9, hy + 8], '#fff', INK);
    }
    if (type === 'kurt' || type === 'ayi' || type === 'geyik') {
      oval(c, hx + hr * 0.85, hy + hr * 0.3, hr * 0.62, hr * 0.42, flash ? '#fff' : b.belly);
      dot(c, hx + hr * 1.38, hy + hr * 0.18, Math.max(1.8, hr * 0.14), '#1d140c');
    }
    const blink = (t + x * 0.01) % 3.5 < 0.12;
    if (blink) line(c, hx + 0.5, hy - 2, hx + 4.5, hy - 2, INK, 1.4);
    else {
      dot(c, hx + 2.5, hy - 2.2, 2, type === 'kurt' ? '#ffcf3a' : '#1d140c');
      dot(c, hx + 3, hy - 2.8, 0.7, '#fff');
    }
    c.restore();
  }

  function glow(c, x, y, r, rgb, a) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
    dot(c, x, y, r, g);
  }
  function windowPane(c, x, y, w, h, night) {
    if (night > 0.15) glow(c, x + w / 2, y + h / 2, w * 2.2, '255,200,90', night * 0.55);
    round(c, x, y, w, h, 2, night > 0.15 ? '#ffd978' : '#9fd0e0', INK);
    line(c, x + w / 2, y + 1, x + w / 2, y + h - 1, INK, 1); line(c, x + 1, y + h / 2, x + w - 1, y + h / 2, INK, 1);
  }
  function roof(c, x, top, w, rise, color) {
    poly(c, [x - w / 2 - 7, top + 1, x, top - rise, x + w / 2 + 7, top + 1], color, INK);
    poly(c, [x, top - rise, x + w / 2 + 7, top + 1, x, top + 1], 'rgba(0,0,0,.16)');
    for (let i = 1; i < 4; i++) {
      const half = ((w / 2 + 7) * i) / 4;
      line(c, x - half + 2, top - rise + (rise * i) / 4, x + half - 2, top - rise + (rise * i) / 4, 'rgba(0,0,0,.2)', 1.2);
    }
  }
  function walls(c, x, y, w, h, stone) {
    box(c, x - w / 2, y - h, w, h, stone ? '#c9c1b1' : '#c29259');
    box(c, x, y - h, w / 2, h, 'rgba(0,0,0,.1)');
    const r = rng(7);
    if (stone) for (let row = 0; row * 7 < h - 4; row++) for (let i = 0; i * 14 < w - 8; i++)
      round(c, x - w / 2 + 2 + i * 14 + (row % 2) * 5, y - h + 2 + row * 7, 11, 5, 2, `rgba(90,80,65,${0.12 + r() * 0.2})`);
    else for (let i = 6; i < h; i += 7) { line(c, x - w / 2 + 2, y - i, x + w / 2 - 2, y - i, 'rgba(60,35,10,.35)', 1.2); dot(c, x - w / 2, y - i + 3, 2.8, '#8a5a2b'); dot(c, x + w / 2, y - i + 3, 2.8, '#8a5a2b'); }
    c.strokeStyle = INK; c.lineWidth = 1.5; c.strokeRect(x - w / 2, y - h, w, h);
  }
  function door(c, x, y, w, h) {
    round(c, x - w / 2, y - h, w, h, [w / 2, w / 2, 0, 0], '#6b4222', INK);
    dot(c, x + w / 4, y - h / 2.4, 1.3, '#e8b43a');
  }
  function smoke(c, x, y, t) {
    for (let i = 0; i < 4; i++) {
      const k = (t / 2.2 + i / 4) % 1;
      dot(c, x + k * 14 + Math.sin(t + i) * 2, y - k * 34, 3 + k * 7, `rgba(245,245,245,${0.65 * (1 - k)})`);
    }
  }
  function fire(c, x, y, t, night) {
    glow(c, x, y - 4, 34, '255,150,50', 0.25 + night * 0.4);
    line(c, x - 8, y, x + 8, y - 3, '#6e4a26', 3.5); line(c, x - 8, y - 3, x + 8, y, '#8a5a2b', 3.5);
    const f = Math.sin(t * 13) * 2;
    poly(c, [x - 6, y - 2, x - 2 + f, y - 18, x + 6, y - 2], '#ff7a2a');
    poly(c, [x - 3, y - 2, x + 1 - f, y - 11, x + 4, y - 2], '#ffd23a');
  }

  // Ev: 0 çadır, 1 kulübe, 2 ahşap ev, 3 taş temelli ev, 4 taş ev, 5 konak
  function house(c, x, y, lv, t = 0, night = 0) {
    if (lv === 0) {
      shadow(c, x, y, 28);
      poly(c, [x - 28, y, x, y - 40, x + 28, y], '#d6b074', INK);
      poly(c, [x, y - 40, x + 28, y, x + 8, y], '#b8905a');
      poly(c, [x - 9, y, x, y - 26, x + 9, y], '#4a361e', INK);
      line(c, x - 4, y - 46, x, y - 40, INK, 2); line(c, x + 4, y - 46, x, y - 40, INK, 2);
      return;
    }
    const w = 36 + lv * 9, h = 23 + lv * 6, rise = 19 + lv * 3;
    shadow(c, x, y, w * 0.72);
    if (lv === 5) {
      walls(c, x + w / 2 + 8, y, 24, h * 0.8, true);
      roof(c, x + w / 2 + 8, y - h * 0.8, 24, 24, '#b4462f');
      windowPane(c, x + w / 2 + 6, y - h * 0.6, 10, 11, night);
    }
    if (lv >= 2) { round(c, x + w / 4 - 1, y - h - rise * 0.85, 9, rise * 0.7, 1, '#8d8477', INK); smoke(c, x + w / 4 + 3, y - h - rise * 0.9, t); }
    walls(c, x, y, w, h, lv >= 4);
    if (lv === 3) { box(c, x - w / 2, y - 9, w, 9, '#9d968a'); for (let i = 0; i < w - 8; i += 12) round(c, x - w / 2 + 2 + i, y - 7, 10, 5, 2, '#857e72'); }
    roof(c, x, y - h, w, rise, lv >= 3 ? '#b4462f' : '#9a6c38');
    door(c, x, y, 13, 19);
    box(c, x - 9, y - 1, 18, 3, '#9d968a');
    if (lv >= 2) for (const d of [-1, 1]) {
      windowPane(c, x + d * (w / 2 - 12) - 6, y - h + 7, 12, 11, night);
      if (lv >= 3) { box(c, x + d * (w / 2 - 12) - 8, y - h + 19, 16, 4, '#8a5a2b'); for (let i = 0; i < 3; i++) dot(c, x + d * (w / 2 - 12) - 4 + i * 4, y - h + 18, 2, ['#e8556a', '#ffd23a', '#fff'][i]); }
    }
    if (lv >= 4) windowPane(c, x - 5, y - h - rise * 0.5, 10, 9, night);
    if (lv === 5) { line(c, x, y - h - rise, x, y - h - rise - 18, INK, 2); const f = Math.sin(t * 4) * 2; poly(c, [x, y - h - rise - 18, x + 17, y - h - rise - 14 + f, x, y - h - rise - 9], '#e8b43a', INK); }
  }

  function hut(c, x, y, kind, lv, t = 0, night = 0) {
    const w = 32 + lv * 4, h = 19 + lv * 3;
    shadow(c, x, y, w * 0.7);
    if (kind === 'tezgah') {
      for (const d of [-1, 1]) limb(c, x + d * w / 2, y, x + d * w / 2, y - h - 14, '#a06c36', 2.5);
      round(c, x - w / 2 - 2, y - 13, w + 4, 13, 2, '#a06c36', INK);
      for (let i = 1; i < 4; i++) line(c, x - w / 2 + (i * w) / 4, y - 11, x - w / 2 + (i * w) / 4, y - 2, 'rgba(0,0,0,.25)', 1);
      for (let i = 0; i < 3 + lv; i++) dot(c, x - w / 2 + 6 + (i * (w - 12)) / (2 + lv), y - 16, 3.6, ['#e8913a', '#d0493a', '#86b84a'][i % 3]);
      const n = 6, sw = (w + 10) / n;
      for (let i = 0; i < n; i++) {
        const sx = x - w / 2 - 5 + i * sw, col = i % 2 ? '#fff3d6' : '#cc4a3a';
        box(c, sx, y - h - 20, sw + 0.5, 9, col); dot(c, sx + sw / 2, y - h - 11, sw / 2, col);
      }
      line(c, x - w / 2 - 5, y - h - 20, x + w / 2 + 5, y - h - 20, INK, 1.5);
      return;
    }
    if (kind === 'sur') {
      const tall = h + 16;
      for (const d of [-1, 1]) {
        const tx = x + d * 22;
        walls(c, tx, y, 19, tall, true);
        for (let i = -1; i <= 1; i++) round(c, tx + i * 7 - 2.8, y - tall - 7, 5.6, 8, 1, '#c9c1b1', INK);
        box(c, tx - 2, y - tall + 8, 4, 8, INK);
        if (lv >= 3) { line(c, tx, y - tall - 6, tx, y - tall - 22, INK, 1.8); const f = Math.sin(t * 4 + d) * 2; poly(c, [tx, y - tall - 22, tx + 13, y - tall - 19 + f, tx, y - tall - 15], '#cc4a3a', INK); }
      }
      walls(c, x, y, 25, h, true); door(c, x, y, 13, 17);
      return;
    }
    const roofColor = { oduncu: '#668a3c', demirci: '#535863', avci: '#985a34' }[kind];
    if (kind === 'demirci') { round(c, x + w / 4, y - h - 16, 8, 15, 1, '#6f6a62', INK); smoke(c, x + w / 4 + 4, y - h - 18, t * 1.6); }
    walls(c, x, y, w, h, kind === 'demirci');
    roof(c, x, y - h, w, 16 + lv, roofColor);
    door(c, x - w / 8, y, 11, 16);
    if (lv >= 2) windowPane(c, x + w / 5, y - h + 6, 9, 9, night);
    const sx = x + w / 2 + 4;
    if (kind === 'oduncu') {
      for (const [dx, dy] of [[5, -4], [13, -4], [21, -4], [9, -11], [17, -11], [13, -18]].slice(0, 2 + lv)) { dot(c, sx + dx, y + dy, 4.6, INK); dot(c, sx + dx, y + dy, 3.6, '#dcb176'); dot(c, sx + dx, y + dy, 1.4, '#b98a50'); }
    }
    if (kind === 'demirci') {
      poly(c, [sx, y - 10, sx + 18, y - 10, sx + 13, y - 6, sx + 13, y - 3, sx + 16, y, sx + 4, y, sx + 7, y - 3, sx + 7, y - 6], '#4a5058', INK);
      glow(c, x - w / 8, y - 8, 20, '255,120,30', 0.3 + night * 0.4);
      if (Math.sin(t * 6) > 0.6) for (let i = 0; i < 4; i++) dot(c, sx + 9 + Math.cos(i * 2 + t) * 9, y - 14 - i * 2, 1.4, '#ffd23a');
    }
    if (kind === 'avci') {
      for (const d of [0, 18]) limb(c, sx + d + 2, y, sx + d + 2, y - 25, '#a06c36', 2);
      line(c, sx, y - 23, sx + 22, y - 23, '#a06c36', 2.5);
      poly(c, [sx + 5, y - 21, sx + 17, y - 21, sx + 19, y - 8, sx + 14, y - 11, sx + 11, y - 6, sx + 8, y - 11, sx + 3, y - 8], '#c08a52', INK);
    }
  }

  // Köy ekranı: 360 x 300 birim
  const SPOTS = { sur: [180, 100], demirci: [66, 150], tezgah: [292, 150], ev: [180, 180], oduncu: [62, 236], avci: [282, 236] };
  const DAY = 90; // saniyelik gün döngüsü
  function village(c, W, H, s, t, ready = []) {
    const night = Math.max(0, Math.min(1, -Math.cos((t / DAY) * Math.PI * 2) * 1.8 - 0.6));
    const sky = c.createLinearGradient(0, 0, 0, 80);
    sky.addColorStop(0, night > 0.3 ? '#27386a' : '#7cc4ee'); sky.addColorStop(1, night > 0.3 ? '#6a6a9a' : '#d5f0f6');
    box(c, 0, -600, W, 601, night > 0.3 ? '#27386a' : '#7cc4ee');
    box(c, 0, 0, W, 80, sky);
    if (night > 0.3) { for (let i = 0; i < 30; i++) dot(c, (i * 97) % W, (i * 37) % 46, i % 5 ? 0.8 : 1.5, '#fff'); dot(c, 318, 24, 11, '#f4f1d8'); dot(c, 323, 21, 10, '#27386a'); }
    else { glow(c, 318, 26, 40, '255,230,120', 0.6); dot(c, 318, 26, 13, '#ffe36e'); }
    for (let i = 0; i < 3; i++) {
      const x = ((t * (4 + i * 2) + i * 150) % (W + 100)) - 50, y = 20 + i * 11;
      for (const [dx, dy, r] of [[-14, 2, 8], [0, -3, 12], [14, 2, 9]]) dot(c, x + dx, y + dy, r, 'rgba(255,255,255,.85)');
    }
    for (const [px, py, w, col] of [[50, 20, 120, '#7f9fb0'], [215, 30, 130, '#90afba'], [330, 24, 100, '#7f9fb0']]) {
      poly(c, [px - w, 80, px, py, px + w, 80], col);
      poly(c, [px - 16, py + 9, px, py, px + 16, py + 9, px + 7, py + 7, px + 1, py + 13, px - 7, py + 7], '#fff');
    }
    for (let i = 0; i < 22; i++) tree(c, i * 17 + 2, 80 + (i % 3) * 3, { pine: true, size: 0.34, t, tone: i % 2 });
    const grass = c.createLinearGradient(0, 80, 0, H);
    grass.addColorStop(0, '#8cbc55'); grass.addColorStop(1, '#a5cf66');
    box(c, 0, 84, W, H - 84, grass);
    const r = rng(11);
    for (let i = 0; i < 26; i++) oval(c, r() * W, 90 + r() * (H - 90), 12 + r() * 22, 5 + r() * 8, r() < 0.5 ? 'rgba(255,255,200,.1)' : 'rgba(30,90,20,.1)');
    for (let i = 0; i < 90; i++) { const x = r() * W, y = 92 + r() * (H - 96); line(c, x, y, x - 2, y - 4, '#6f9f40', 1); line(c, x, y, x + 2, y - 5, '#6f9f40', 1); }
    for (let i = 0; i < 26; i++) { const x = r() * W, y = 94 + r() * (H - 100); dot(c, x, y, 2, ['#fff', '#ffd23a', '#e8799a', '#b98ae0'][i % 4]); }
    // yollar
    for (const [col, extra] of [['#b89a62', 4], ['#dcc28c', 0]]) {
      c.strokeStyle = col; c.lineCap = 'round';
      c.lineWidth = 24 + extra; c.beginPath(); c.moveTo(180, H + 10); c.quadraticCurveTo(166, 230, 180, 184); c.stroke();
      c.lineWidth = 12 + extra; c.beginPath(); c.moveTo(66, 158); c.quadraticCurveTo(130, 204, 180, 188); c.quadraticCurveTo(240, 204, 292, 158); c.stroke();
      c.beginPath(); c.moveTo(62, 244); c.quadraticCurveTo(170, 216, 282, 244); c.stroke();
    }
    // nehir ve köprü
    for (const [col, wd] of [['#d8c58a', 30], ['#5fb0d8', 22]]) {
      c.strokeStyle = col; c.lineWidth = wd; c.beginPath(); c.moveTo(-10, 262); c.bezierCurveTo(90, 250, 130, 300, 370, 274); c.stroke();
    }
    for (let i = 0; i < 9; i++) { const x = (i * 46 + t * 14) % 370, y = 268 + Math.sin(x / 55) * 8; line(c, x, y, x + 9, y, 'rgba(255,255,255,.7)', 1.5); }
    for (let i = 0; i < 6; i++) round(c, 160 + i * 0.3, 258 + i * 6, 38, 5, 2, i % 2 ? '#a06c36' : '#b47e44', INK);
    for (const x of [159, 199]) line(c, x, 256, x + 2, 294, '#6e4a26', 3);
    // çit
    const level = LOGIC.cityLevel(s);
    if (s.b.ev >= 1) for (const [from, to] of [[116, 144], [216, 244]]) {
      for (let x = from; x <= to; x += 9) round(c, x - 2, 178, 4, 13, 1.5, '#c29259', INK);
      line(c, from, 183, to, 183, '#8a5a2b', 2);
    }
    const things = Object.entries(SPOTS).map(([key, [x, y]]) => [y, () => {
      if (key === 'ev') house(c, x, y, s.b.ev, t, night);
      else if (s.b[key]) hut(c, x, y, key, s.b[key], t, night);
      else {
        c.setLineDash([4, 4]); c.strokeStyle = 'rgba(58,38,22,.4)'; c.lineWidth = 1.5; c.strokeRect(x - 20, y - 20, 40, 20); c.setLineDash([]);
        for (const d of [-20, 20]) line(c, x + d, y, x + d, y - 26, '#a06c36', 2.5);
      }
    }]);
    for (const [x, y, pine] of [[20, 112, 0], [342, 108, 1], [16, 196, 1], [346, 200, 0], [118, 112, 1], [244, 110, 0]])
      things.push([y, () => tree(c, x, y, { pine: !!pine, size: 0.62, t })]);
    const walker = (x, y, opts) => things.push([y, () => human(c, x, y, opts)]);
    for (let i = 0; i < Math.min(14, level); i++) {
      const k = t * (0.2 + (i % 3) * 0.07) + i * 1.7;
      walker(180 + Math.sin(k) * (55 + (i % 5) * 24), 196 + (i % 4) * 16 + Math.sin(k * 2) * 4, { walk: k * 16, face: Math.cos(k) > 0 ? 1 : -1, size: 0.52, shirt: ['#4a78b8', '#8a5aa8', '#d18a2e', '#3f8a6a'][i % 4] });
    }
    walker(206 + Math.sin(t * 0.4) * 18, 208, { size: 0.85, face: Math.cos(t * 0.4) > 0 ? 1 : -1, walk: t * 5 });
    for (let i = 0; i < Math.min(5, Math.floor(level / 3)); i++) {
      const x = 96 + i * 17 + Math.sin(t * 0.7 + i * 2) * 9, y = 220 + (i % 2) * 9, peck = Math.sin(t * 5 + i * 3) > 0.6 ? 3 : 0;
      things.push([y, () => { shadow(c, x, y, 5); oval(c, x, y - 4, 5, 4, '#fff'); dot(c, x + 4, y - 8 + peck, 2.6, '#fff'); dot(c, x + 4, y - 11 + peck, 1.2, '#d0493a'); poly(c, [x + 6, y - 8 + peck, x + 10, y - 7 + peck, x + 6, y - 6 + peck], '#e8a13a'); }]);
    }
    if (s.b.ev === 0) things.push([192, () => fire(c, 130, 192, t, night)]);
    things.sort((a, b) => a[0] - b[0]).forEach(([, paint]) => paint());
    for (const key of ready) bubble(c, key, t);
    if (night > 0) {
      box(c, 0, -600, W, H + 600, `rgba(20,30,80,${night * 0.34})`);
      for (let i = 0; i < 10; i++) glow(c, (i * 83 + Math.sin(t + i) * 20 + W) % W, 130 + (i * 47) % 140 + Math.cos(t * 1.3 + i) * 8, 5, '230,255,120', night * (0.6 + 0.4 * Math.sin(t * 3 + i)));
    } else {
      for (let i = 0; i < 2; i++) { const x = (t * 22 + i * 190) % (W + 60) - 30, y = 40 + i * 14 + Math.sin(t * 2 + i) * 4, f = Math.sin(t * 9 + i) * 3; line(c, x - 5, y - f, x, y, INK, 1.4); line(c, x, y, x + 5, y - f, INK, 1.4); }
    }
  }

  // İnşa edilebilen yerin üstünde zıplayan balon
  function bubble(c, key, t) {
    const [x, y] = SPOTS[key], by = y - (key === 'ev' ? 92 : 62) + Math.sin(t * 4 + x) * 3;
    poly(c, [x - 6, by + 9, x, by + 19, x + 6, by + 9], '#ffbe2e', INK);
    dot(c, x, by, 13.5, INK); dot(c, x, by, 12, '#ffbe2e'); dot(c, x, by - 3, 8, 'rgba(255,255,255,.28)');
    limb(c, x - 5, by + 6, x + 2, by - 2, '#8a5a2b', 2.4);
    poly(c, [x - 2, by - 6, x + 2, by - 9, x + 8, by - 2, x + 5, by + 1], '#e8eef3', INK);
  }

  // Bölge kartlarındaki küçük manzara
  function areaThumb(cv, i) {
    const c = cv.getContext('2d');
    cv.width = 220; cv.height = 112; c.scale(2, 2);
    box(c, 0, 0, 110, 56, ['#93c258', '#4f8240', '#a9a678'][i]);
    if (i === 2) for (const [px, py] of [[28, 6], [82, 0]]) { poly(c, [px - 36, 40, px, py, px + 36, 40], '#8199a8'); poly(c, [px - 10, py + 11, px, py, px + 10, py + 11, px, py + 9], '#fff'); }
    oval(c, 55, 56, 70, 16, ['#a9d36c', '#6a9c50', '#c0be90'][i]);
    if (i === 0) { tree(c, 24, 46, { size: 0.62 }); tree(c, 94, 40, { size: 0.45, pine: true }); animal(c, 64, 48, 'tavsan', { face: -1 }); }
    if (i === 1) { for (const [x, k] of [[12, 0.6], [34, 0.5], [96, 0.66]]) tree(c, x, 42, { pine: true, size: k }); animal(c, 64, 50, 'geyik', { face: -1 }); }
    if (i === 2) { rock(c, 20, 50); tree(c, 98, 48, { pine: true, size: 0.45, tone: 1 }); animal(c, 62, 50, 'kurt', { face: -1 }); }
  }

  // Sefer zemini bir kez çizilir
  function ground(W, H, area) {
    const cv = document.createElement('canvas');
    cv.width = W * 1.5; cv.height = H * 1.5;
    const c = cv.getContext('2d'), r = rng(area * 97 + 5);
    c.scale(1.5, 1.5);
    const look = [['#93c258', '#7fae47', '#a9d36c'], ['#5c9148', '#487a39', '#70a456'], ['#aaa877', '#939064', '#c0be90']][area];
    box(c, 0, 0, W, H, look[0]);
    for (let i = 0; i < 220; i++) oval(c, r() * W, r() * H, 14 + r() * 46, 8 + r() * 24, look[1 + (i % 2)] + '44', r() * 3);
    c.strokeStyle = area === 2 ? 'rgba(130,105,75,.45)' : 'rgba(190,150,95,.45)'; c.lineCap = 'round'; c.lineWidth = 34;
    c.beginPath(); c.moveTo(W / 2, H); c.bezierCurveTo(W * 0.2, H * 0.75, W * 0.85, H * 0.45, W * 0.4, 0); c.stroke();
    for (let i = 0; i < 700; i++) { const x = r() * W, y = r() * H; for (const d of [-3, 0, 3]) line(c, x, y, x + d, y - 4 - r() * 4, look[1], 1.2); }
    for (let i = 0; i < 260; i++) {
      const x = r() * W, y = r() * H, k = r();
      if (k < 0.45 && area !== 2) { const col = ['#fff', '#ffd23a', '#e8799a', '#c79af0'][i % 4]; for (let p = 0; p < 4; p++) dot(c, x + Math.cos(p * 1.57) * 2.4, y + Math.sin(p * 1.57) * 2.4, 1.7, col); dot(c, x, y, 1.3, '#d08a1e'); }
      else if (k < 0.7) oval(c, x, y, 2 + r() * 4, 1.5 + r() * 2.5, area === 2 ? '#8d8b86' : '#a9a58c');
      else if (k < 0.82 && area === 1) { dot(c, x, y - 4, 4, '#c8453a'); dot(c, x - 1.5, y - 5, 1, '#fff'); box(c, x - 1, y - 3, 2.5, 4, '#f1e6cf'); }
      else if (k >= 0.82 && k < 0.838) { limb(c, x - 14, y, x + 13, y - 3, '#8a5a2b', 7); oval(c, x + 13, y - 3, 3, 4.2, '#dcb176'); }
      else if (k < 0.9) { const tuft = [[-6, 0, 6], [5, 0, 6], [0, -5, 7]]; for (const [dx, dy, rr] of tuft) dot(c, x + dx, y + dy, rr + 1.3, '#3a4a22'); for (const [dx, dy, rr] of tuft) dot(c, x + dx, y + dy, rr, area === 2 ? '#7f8a5a' : '#4f8a3a'); dot(c, x - 1, y - 8, 2.5, 'rgba(255,255,200,.35)'); }
    }
    // Dünyanın kenarı: sık ağaç duvarı
    const pine = (x, y) => tree(c, x, y, { pine: area > 0 || r() < 0.55, size: 0.75 + r() * 0.35, tone: r() < 0.5 ? 1 : 0, t: 0 });
    for (let x = 0; x <= W; x += 30) pine(x + r() * 12, 26 + r() * 14);
    for (let y = 70; y <= H; y += 34) { pine(-2 + r() * 10, y); pine(W + 2 - r() * 10, y + 12); }
    for (let x = 0; x <= W; x += 32) if (Math.abs(x - W / 2) > 40) pine(x, H + 24);
    // güneş huzmeleri
    for (let i = 0; i < 9; i++) { const x = r() * W, y = r() * H; glow(c, x, y, 60 + r() * 60, '255,245,170', area === 1 ? 0.16 : 0.12); }
    return cv;
  }

  // İnşa listesindeki küçük resimler
  function icon(cv, kind, key, lv) {
    const c = cv.getContext('2d');
    cv.width = cv.height = 128;
    c.scale(2, 2);
    round(c, 0, 0, 64, 64, 14, '#bfe3f2');
    oval(c, 32, 62, 46, 18, '#8cbc55');
    const l = Math.max(1, lv);
    c.save();
    if (kind === 'b') {
      c.translate(32, 54);
      const k = key === 'ev' ? [1, 0.82, 0.72, 0.62, 0.55, 0.46][lv] : key === 'sur' || key === 'tezgah' ? 0.72 : 0.7;
      c.scale(k, k);
      if (key === 'ev') house(c, lv === 5 ? -8 : 0, 0, lv);
      else hut(c, ['sur', 'tezgah'].includes(key) ? 0 : -8, 0, key, l);
    } else if (key === 'balta') {
      limb(c, 18, 52, 40, 16, '#a06c36', 5);
      poly(c, [34, 10, 46, 9, 56, 26, 50, 33, 38, 24], '#c5ced6', INK);
    } else if (key === 'mizrak') {
      limb(c, 14, 52, 42, 22, '#a06c36', 4);
      poly(c, [38, 18, 54, 8, 48, 27], '#d6dde3', INK);
      line(c, 38, 22, 44, 28, '#cc4a3a', 3);
    } else {
      round(c, 16, 18, 32, 36, 10, '#a06c36', INK);
      round(c, 16, 18, 32, 15, [10, 10, 4, 4], '#8a5a2b', INK);
      round(c, 24, 36, 16, 12, 3, '#c29259', INK); dot(c, 32, 33, 3, '#e8b43a');
    }
    c.restore();
  }

  root.ART = { human, tree, stump, rock, animal, village, ground, icon, box, dot, oval, line, bubble, areaThumb, SPOTS };
})(this);
