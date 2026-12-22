// Gece nöbeti: parmağını sürükle, gölgelerden kaç; fener kendiliğinden ateş eder.
(function (root) {
  const W = 360, R = 13, STICK = 40;
  const ZONES = [
    { at: 0, top: '#101542', bot: '#2a2060' },
    { at: 60, top: '#0f3a4a', bot: '#14203f' },
    { at: 150, top: '#2b1530', bot: '#120a20' },
    { at: 300, top: '#05030f', bot: '#300d24' },
  ];
  const UPGRADES = [
    { id: 'rate', ad: 'Hızlı alev', not: 'Daha sık ateş', max: 5 },
    { id: 'multi', ad: 'Çatal kıvılcım', not: '+1 kıvılcım', max: 4 },
    { id: 'dmg', ad: 'Kor ateş', not: '+1 hasar', max: 4 },
    { id: 'range', ad: 'Uzak ışık', not: 'Menzil artar', max: 3 },
    { id: 'speed', ad: 'Hafif adım', not: 'Daha hızlı hareket', max: 3 },
    { id: 'magnet', ad: 'Çekim', not: 'Uzaktan toplar', max: 3 },
    { id: 'orbit', ad: 'Dönen köz', not: 'Çevrende koruyucu köz', max: 3 },
    { id: 'heal', ad: 'Yağ kandili', not: '+1 can', max: 99 },
  ];
  const TYPES = {
    shade: { r: 11, hp: 1, speed: 46, color: '#6d4bb5' },
    swift: { r: 8, hp: 1, speed: 84, color: '#d0508f' },
    brute: { r: 19, hp: 6, speed: 30, color: '#3f6f86' },
    boss:  { r: 32, hp: 40, speed: 34, color: '#a5303f' },
  };

  function createGame(canvas, hooks) {
    const ctx = canvas.getContext('2d');
    let H = 640, scale = 1, run = null, last = 0, stick = null;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth, h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      scale = (w * dpr) / W;
      H = h / (w / W);
    }
    window.addEventListener('resize', resize);
    resize();

    function start(char) {
      const perk = (name, base) => (char.perk === name ? char.value : base);
      run = {
        char, t: 0, got: 0, level: 1, xp: 0, need: 5, up: {},
        p: { x: W / 2, y: H / 2, hp: 3 + perk('shield', 0), safe: 0 },
        foes: [], shots: [], drops: [], spawn: 0, fire: 0, nextBoss: 60,
        over: false, paused: false, choosing: false, revived: false,
      };
      stick = null;
      report();
    }

    const up = (id) => run.up[id] || 0;
    const range = () => (150 + up('range') * 35) * (run.char.perk === 'range' ? run.char.value : 1);
    const report = () => hooks.hud(Math.floor(run.t), run.got, run.level, run.p.hp, run.xp / run.need);

    const pos = (e) => {
      const r = canvas.getBoundingClientRect();
      return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
    };
    canvas.addEventListener('pointerdown', (e) => {
      if (!run || run.over || run.paused || run.choosing || stick) return;
      canvas.setPointerCapture(e.pointerId);
      const q = pos(e);
      stick = { id: e.pointerId, sx: q.x, sy: q.y, x: q.x, y: q.y };
    });
    canvas.addEventListener('pointermove', (e) => {
      if (stick && e.pointerId === stick.id) Object.assign(stick, pos(e));
    });
    const release = (e) => { if (stick && e.pointerId === stick.id) stick = null; };
    canvas.addEventListener('pointerup', release);
    canvas.addEventListener('pointercancel', release);

    function spawn(type) {
      const side = Math.floor(Math.random() * 4), k = Math.random();
      const x = side === 0 ? -30 : side === 1 ? W + 30 : k * W;
      const y = side === 2 ? -30 : side === 3 ? H + 30 : k * H;
      const d = TYPES[type];
      const hp = type === 'boss' ? d.hp + run.t / 3 : d.hp + Math.floor(run.t / 90);
      run.foes.push({ type, x, y, r: d.r, hp, speed: d.speed * (1 + Math.min(0.5, run.t / 400)), color: d.color, hit: 0 });
    }

    function damage(f, n) {
      if (f.hp <= 0) return;
      f.hp -= n; f.hit = 0.1;
      if (f.hp > 0) return;
      run.drops.push({ x: f.x, y: f.y, kind: 'xp' });
      const stars = f.type === 'boss' ? 10 : Math.random() < (f.type === 'brute' ? 0.9 : 0.4) ? 1 : 0;
      for (let i = 0; i < stars; i++) run.drops.push({ x: f.x + Math.random() * 30 - 15, y: f.y + Math.random() * 30 - 15, kind: 'star' });
    }

    function levelUp() {
      run.xp -= run.need; run.level++; run.need = Math.round(run.need * 1.25) + 2;
      const pool = UPGRADES.filter((u) => up(u.id) < u.max);
      const choices = [];
      while (choices.length < 3 && pool.length) choices.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
      run.choosing = true; stick = null;
      hooks.levelUp(choices);
    }

    function choose(id) {
      if (!run || !run.choosing) return;
      run.up[id] = up(id) + 1;
      if (id === 'heal') run.p.hp++;
      run.choosing = false;
      report();
    }

    function step(dt) {
      const p = run.p, c = run.char;
      run.t += dt; p.safe -= dt;
      if (stick) {
        const dx = stick.x - stick.sx, dy = stick.y - stick.sy, len = Math.hypot(dx, dy);
        if (len > 3) {
          const v = (125 + up('speed') * 22) * Math.min(1, len / STICK) * dt;
          p.x = Math.max(R, Math.min(W - R, p.x + (dx / len) * v));
          p.y = Math.max(R + 60, Math.min(H - R, p.y + (dy / len) * v));
          // Merkez parmağı takip eder; yön değiştirmek için uzağa gitmek gerekmez
          if (len > STICK) { stick.sx = stick.x - (dx / len) * STICK; stick.sy = stick.y - (dy / len) * STICK; }
        }
      }

      run.spawn -= dt;
      if (run.spawn <= 0 && run.foes.length < 90) {
        run.spawn = Math.max(0.22, 1.1 - run.t / 150);
        const r = Math.random();
        spawn(run.t > 60 && r < 0.12 ? 'brute' : run.t > 30 && r < 0.35 ? 'swift' : 'shade');
      }
      if (run.t >= run.nextBoss) { run.nextBoss += 60; spawn('boss'); hooks.message('Büyük gölge geliyor!'); }

      const slow = c.perk === 'slow' ? c.value : 1;
      for (const f of run.foes) {
        const d = Math.hypot(p.x - f.x, p.y - f.y) || 1;
        f.x += ((p.x - f.x) / d) * f.speed * slow * dt;
        f.y += ((p.y - f.y) / d) * f.speed * slow * dt;
        f.hit -= dt;
        if (d < f.r + R - 3 && p.safe <= 0 && f.hp > 0) { p.hp--; p.safe = 1.2; }
      }

      run.fire -= dt;
      const near = run.foes
        .filter((f) => Math.hypot(f.x - p.x, f.y - p.y) < range())
        .sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
      if (run.fire <= 0 && near) {
        run.fire = 0.6 * Math.pow(0.84, up('rate'));
        const n = 1 + up('multi') + (c.perk === 'multi' ? c.value : 0);
        const a = Math.atan2(near.y - p.y, near.x - p.x);
        for (let i = 0; i < n; i++) {
          const b = a + (i - (n - 1) / 2) * 0.22;
          run.shots.push({ x: p.x, y: p.y, vx: Math.cos(b) * 420, vy: Math.sin(b) * 420, life: range() / 420 + 0.08 });
        }
      }
      for (const s of run.shots) {
        s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt;
        const f = run.foes.find((q) => q.hp > 0 && Math.hypot(q.x - s.x, q.y - s.y) < q.r + 4);
        if (f) { damage(f, 1 + up('dmg')); s.life = 0; }
      }
      for (let i = 0; i < up('orbit'); i++) {
        const o = orbit(i);
        for (const f of run.foes) if (f.hit <= 0 && Math.hypot(f.x - o.x, f.y - o.y) < f.r + 7) damage(f, 1 + up('dmg'));
      }
      run.shots = run.shots.filter((s) => s.life > 0);
      run.foes = run.foes.filter((f) => f.hp > 0);

      const pull = 70 + up('magnet') * 35 + (c.perk === 'magnet' ? c.value : 0);
      run.drops = run.drops.filter((d) => {
        const dist = Math.hypot(p.x - d.x, p.y - d.y);
        if (dist < R + 6) { if (d.kind === 'star') run.got++; else run.xp++; return false; }
        if (dist < pull) { d.x += ((p.x - d.x) / dist) * 260 * dt; d.y += ((p.y - d.y) / dist) * 260 * dt; }
        return true;
      });
      if (run.drops.length > 200) run.drops.splice(0, run.drops.length - 200);

      report();
      if (p.hp <= 0) { run.over = true; stick = null; hooks.over(result()); }
      else if (run.xp >= run.need) levelUp();
    }

    const orbit = (i) => {
      const a = run.t * 3 + (i * Math.PI * 2) / up('orbit');
      return { x: run.p.x + Math.cos(a) * 42, y: run.p.y + Math.sin(a) * 42 };
    };

    const result = () => ({
      seconds: Math.floor(run.t),
      stars: Math.round(run.got * (1 + (run.char.perk === 'star' ? run.char.value : 0))),
      canRevive: !run.revived,
    });

    function dot(x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }

    function draw(now) {
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      const t = run ? run.t : 0;
      const z = ZONES.filter((q) => t >= q.at).pop();
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, z.top); g.addColorStop(1, z.bot);
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(255,255,255,.3)';
      for (let i = 0; i < 40; i++) ctx.fillRect((i * 97) % W, (i * 137 + now / 90) % H, 2, 2);
      if (!run) return;
      const p = run.p;
      const light = ctx.createRadialGradient(p.x, p.y, 10, p.x, p.y, range());
      light.addColorStop(0, 'rgba(255,215,120,.22)'); light.addColorStop(1, 'rgba(255,215,120,0)');
      ctx.fillStyle = light; dot(p.x, p.y, range());
      for (const d of run.drops) {
        ctx.fillStyle = d.kind === 'star' ? '#ffd76a' : '#7ef0c8';
        if (d.kind === 'star') star(ctx, d.x, d.y, 7); else dot(d.x, d.y, 3);
      }
      for (const f of run.foes) {
        ctx.fillStyle = f.hit > 0 ? '#fff' : f.color;
        dot(f.x, f.y, f.r);
        for (let i = -1; i <= 1; i++) dot(f.x + i * f.r * 0.55, f.y + f.r * 0.75, f.r * 0.32);
        ctx.fillStyle = '#ffe9a0';
        dot(f.x - f.r * 0.32, f.y - f.r * 0.15, f.r * 0.13); dot(f.x + f.r * 0.32, f.y - f.r * 0.15, f.r * 0.13);
      }
      ctx.fillStyle = '#fff1b8';
      for (const s of run.shots) dot(s.x, s.y, 3.5);
      ctx.fillStyle = '#ff9a3c';
      for (let i = 0; i < up('orbit'); i++) { const o = orbit(i); dot(o.x, o.y, 7); }
      if (p.safe <= 0 || Math.floor(now / 90) % 2) drawChar(ctx, p.x, p.y, R, run.char, 0);
      if (stick) {
        ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(stick.sx, stick.sy, STICK, 0, 7); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.35)'; dot(stick.x, stick.y, 14);
      }
      if (run.t < 6) {
        ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = 'bold 14px system-ui';
        ctx.fillText('Parmağını sürükle: gölgelerden kaç', W / 2, H - 56);
        ctx.fillText('Fener kendiliğinden ateş eder', W / 2, H - 36);
        ctx.textAlign = 'left';
      }
    }

    const active = () => run && !run.over && !run.paused && !run.choosing;
    function frame(now) {
      const dt = Math.min((now - last) / 1000, 0.033);
      last = now;
      if (active()) step(dt);
      draw(now);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame((t) => { last = t; requestAnimationFrame(frame); });

    return {
      start, choose, result,
      stop() { run = null; stick = null; },
      pause(v) { if (run) run.paused = v; stick = null; },
      revive() {
        run.revived = true; run.over = false;
        run.p.hp = 3; run.p.safe = 2.5;
        run.foes = run.foes.filter((f) => Math.hypot(f.x - run.p.x, f.y - run.p.y) > 160);
        report();
      },
      tick(seconds) { for (let i = 0; i < seconds * 60 && active(); i++) step(1 / 60); },
      get run() { return run; },
    };
  }

  function star(ctx, x, y, r) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 - Math.PI / 2, k = i % 2 ? r * 0.45 : r;
      ctx.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k);
    }
    ctx.fill();
  }

  function drawChar(ctx, x, y, r, c, vy) {
    const squash = Math.max(-0.15, Math.min(0.2, (vy || 0) / 3000));
    ctx.save(); ctx.translate(x, y); ctx.scale(1 - squash, 1 + squash);
    ctx.shadowColor = c.color; ctx.shadowBlur = r;
    ctx.fillStyle = c.color;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillRect(-r * 0.35, -r * 1.35, r * 0.7, r * 0.4);
    if (c.rarity === 'epic' || c.rarity === 'legend') { ctx.fillStyle = '#fff'; star(ctx, 0, -r * 1.55, r * 0.35); }
    ctx.fillStyle = '#1b1330';
    ctx.beginPath(); ctx.arc(-r * 0.33, -r * 0.1, r * 0.14, 0, 7); ctx.arc(r * 0.33, -r * 0.1, r * 0.14, 0, 7); ctx.fill();
    ctx.lineWidth = r * 0.1; ctx.strokeStyle = '#1b1330';
    ctx.beginPath(); ctx.arc(0, r * 0.2, r * 0.28, 0.2, 2.9); ctx.stroke();
    ctx.restore();
  }

  root.GAME = { createGame, drawChar };
})(this);
