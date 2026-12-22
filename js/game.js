// Zıplama oyunu: başparmakla çek-bırak (sapan) kontrolü.
(function (root) {
  const W = 360, G = 1400, R = 13, MAX_DRAG = 110, POWER = 7.8, PX_PER_M = 20;
  const BIOMES = [
    { at: 0, ad: 'Liman Gecesi', top: '#101542', bot: '#3b2a6b', plat: '#8d7bd8' },
    { at: 60, ad: 'Bulut Bahçesi', top: '#1d5c8f', bot: '#8ec9d8', plat: '#f4f7ff' },
    { at: 140, ad: 'Fırtına Kuşağı', top: '#1a1d2e', bot: '#4b5570', plat: '#9fb4c7' },
    { at: 240, ad: 'Yıldız Denizi', top: '#05030f', bot: '#2a1248', plat: '#ffc978' },
  ];

  function createGame(canvas, hooks) {
    const ctx = canvas.getContext('2d');
    let H = 640, scale = 1, run = null, last = 0, drag = null;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth, h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      scale = (w * dpr) / W;
      H = h / (w / W);
    }
    window.addEventListener('resize', resize);
    resize();

    const biomeAt = (m) => BIOMES.filter((b) => m >= b.at).pop();

    function addPlatform() {
      const prev = run.plats[run.plats.length - 1];
      const m = (run.startY - prev.y) / PX_PER_M;
      const hard = Math.min(1, m / 250);
      const y = prev.y - (80 + Math.random() * 45 + hard * 35);
      const w = 96 - hard * 40 + Math.random() * 14;
      const x = Math.max(w / 2 + 6, Math.min(W - w / 2 - 6, prev.x + (Math.random() - 0.5) * 260));
      const r = Math.random();
      let type = 'normal';
      if (m > 15 && r < 0.12 + hard * 0.15) type = 'move';
      else if (m > 40 && r < 0.3 + hard * 0.15) type = 'crumble';
      else if (r > 0.93) type = 'spring';
      else if (m > 100 && r > 0.83) type = 'ice';
      const p = { x, y, w, type, vx: type === 'move' ? 45 + hard * 60 : 0, broken: 0 };
      run.plats.push(p);
      if (Math.random() < 0.65) run.stars.push({ x: x + (Math.random() - 0.5) * 90, y: y - 34 - Math.random() * 40 });
    }

    function start(char) {
      const startY = H - 110;
      const base = { x: W / 2, y: startY, w: W, type: 'normal', vx: 0, broken: 0 };
      run = {
        char, startY, cam: 0, plats: [base], stars: [], fog: startY + 260, t: 0,
        p: { x: W / 2, y: startY - R, vx: 0, vy: 0, on: base },
        air: 0, combo: 0, got: 0, meters: 0, over: false, paused: false, revived: false,
        shields: char.perk === 'shield' ? char.value : 0,
      };
      while (run.plats[run.plats.length - 1].y > -H) addPlatform();
      drag = null;
      report();
    }

    const maxAir = () => (run.char.perk === 'air' ? run.char.value : 1);
    const report = () => hooks.hud(run.meters, run.got, run.combo);

    function launch(vx, vy) {
      const p = run.p;
      p.vx = vx; p.vy = vy; p.on = null; run.air = maxAir();
    }

    function velocityFrom(d) {
      let dx = d.sx - d.x, dy = d.sy - d.y; // parmağın tersine fırlar
      const len = Math.hypot(dx, dy);
      if (len < 14) return null;
      const k = Math.min(len, MAX_DRAG) / len;
      return { vx: dx * k * POWER * 0.7, vy: Math.min(dy * k * POWER, -120) };
    }

    const pos = (e) => {
      const r = canvas.getBoundingClientRect();
      return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
    };
    canvas.addEventListener('pointerdown', (e) => {
      if (!run || run.over || run.paused) return;
      canvas.setPointerCapture(e.pointerId);
      if (run.p.on) { const q = pos(e); drag = { sx: q.x, sy: q.y, x: q.x, y: q.y }; }
      else if (run.air > 0) {
        // Havada dokun: dokunduğun tarafa küçük bir hamle
        run.air--;
        run.p.vx = pos(e).x < W / 2 ? -190 : 190;
        run.p.vy = Math.min(run.p.vy, -360);
      }
    });
    canvas.addEventListener('pointermove', (e) => { if (drag) Object.assign(drag, pos(e)); });
    canvas.addEventListener('pointerup', () => {
      if (drag && run && run.p.on) { const v = velocityFrom(drag); if (v) launch(v.vx, v.vy); }
      drag = null;
    });
    canvas.addEventListener('pointercancel', () => { drag = null; });

    function land(plat) {
      const p = run.p;
      p.y = plat.y - R; run.air = maxAir();
      const perfect = plat.w < W && Math.abs(p.x - plat.x) < plat.w * 0.14;
      if (!plat.visited && plat.w < W) {
        plat.visited = true;
        run.combo = perfect ? run.combo + 1 : 0;
        if (perfect) run.got += Math.min(run.combo, 5);
      }
      if (plat.type === 'spring') { launch(p.vx * 0.6, -1050); return; }
      p.on = plat; p.vy = 0;
      if (plat.type !== 'ice') p.vx = 0;
      if (plat.type === 'crumble' && !plat.broken) plat.broken = 0.9;
    }

    function rescue() {
      const target = run.plats.find((q) => !q.gone && q.y < run.cam + H * 0.75 && q.y > run.cam + H * 0.3);
      const plat = target || { x: W / 2, y: run.cam + H * 0.6, w: 120, type: 'normal', vx: 0 };
      if (!target) run.plats.push(plat);
      Object.assign(plat, { type: 'normal', vx: 0, broken: 0 });
      Object.assign(run.p, { x: plat.x, y: plat.y - R, vx: 0, vy: 0, on: plat });
      run.fog = run.cam + H + 160;
      run.air = maxAir();
      drag = null;
    }

    function step(dt) {
      const p = run.p, c = run.char;
      run.t += dt;
      for (const q of run.plats) {
        if (q.vx) {
          const dx = q.vx * dt;
          q.x += dx;
          if (p.on === q) p.x += dx;
          if (q.x < q.w / 2 || q.x > W - q.w / 2) { q.vx *= -1; q.x = Math.max(q.w / 2, Math.min(W - q.w / 2, q.x)); }
        }
        if (q.broken > 0) {
          q.broken -= dt;
          if (q.broken <= 0) { q.gone = true; if (p.on === q) { p.on = null; drag = null; } }
        }
      }
      if (p.on) {
        if (p.on.type === 'ice') {
          p.x += p.vx * dt; p.vx *= Math.pow(0.25, dt);
          if (Math.abs(p.x - p.on.x) > p.on.w / 2 + 4) { p.on = null; drag = null; }
        }
      } else {
        const prevBottom = p.y + R;
        p.vy += G * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.x < R) { p.x = R; p.vx = Math.abs(p.vx); }
        if (p.x > W - R) { p.x = W - R; p.vx = -Math.abs(p.vx); }
        if (p.vy > 0) {
          const hit = run.plats.find((q) => !q.gone && prevBottom <= q.y + 1 && p.y + R >= q.y && Math.abs(p.x - q.x) < q.w / 2 + R * 0.6);
          if (hit) land(hit);
        }
      }
      const reach = R + 12 + (c.perk === 'magnet' ? c.value : 0);
      run.stars = run.stars.filter((s) => {
        const d = Math.hypot(s.x - p.x, s.y - p.y);
        if (d < reach) { run.got++; return false; }
        return s.y < run.cam + H + 40;
      });
      run.cam = Math.min(run.cam, p.y - H * 0.52);
      run.meters = Math.max(run.meters, Math.floor((run.startY - p.y - R) / PX_PER_M));
      if (run.meters > 8) {
        const speed = Math.min(52, 14 + run.meters * 0.12) * (c.perk === 'fog' ? c.value : 1);
        run.fog = Math.min(run.fog - speed * dt, run.cam + H + 200);
      }
      while (run.plats[run.plats.length - 1].y > run.cam - 200) addPlatform();
      run.plats = run.plats.filter((q) => !q.gone && q.y < run.cam + H + 60);
      if (p.y - R > run.cam + H || p.y > run.fog) {
        if (run.shields > 0) { run.shields--; rescue(); hooks.message('Kalkan seni kurtardı!'); }
        else { run.over = true; drag = null; hooks.over(result()); }
      }
      report();
    }

    const result = () => ({
      meters: run.meters,
      stars: Math.round(run.got * (1 + (run.char.perk === 'star' ? run.char.value : 0))),
      canRevive: !run.revived,
    });

    function draw(now) {
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      const b = biomeAt(run ? run.meters : 0);
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, b.top); g.addColorStop(1, b.bot);
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      const cam = run ? run.cam : -now / 60;
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      for (let i = 0; i < 45; i++) {
        const y = (((i * 137 - cam * 0.25) % H) + H) % H;
        ctx.fillRect((i * 97) % W, y, i % 7 ? 1.5 : 3, i % 7 ? 1.5 : 3);
      }
      if (!run) return;
      ctx.save(); ctx.translate(0, -cam);
      for (const q of run.plats) {
        ctx.fillStyle = q.type === 'spring' ? '#ff6f91' : q.type === 'ice' ? '#aef3ff' : q.type === 'crumble' ? '#c58a5a' : b.plat;
        const shake = q.broken > 0 ? Math.sin(q.broken * 80) * 2 : 0;
        ctx.beginPath(); ctx.roundRect(q.x - q.w / 2 + shake, q.y, q.w, 13, 6); ctx.fill();
        if (q.type === 'move') { ctx.fillStyle = '#14162e'; ctx.fillText('‹  ›', q.x - 8, q.y + 10); }
        if (q.w < W) { ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillRect(q.x - q.w * 0.14, q.y, q.w * 0.28, 3); }
      }
      ctx.fillStyle = '#ffd76a';
      for (const s of run.stars) star(ctx, s.x, s.y, 7);
      const v = drag && velocityFrom(drag);
      if (v) {
        const n = Math.round(9 * (run.char.perk === 'aim' ? run.char.value : 1));
        ctx.fillStyle = '#fff';
        for (let i = 1; i <= n; i++) {
          const t = i * 0.055;
          let x = run.p.x + v.vx * t;
          if (x < R) x = 2 * R - x;
          if (x > W - R) x = 2 * (W - R) - x;
          ctx.globalAlpha = 1 - i / (n + 2);
          ctx.beginPath(); ctx.arc(x, run.p.y + v.vy * t + (G * t * t) / 2, 3, 0, 7); ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      drawChar(ctx, run.p.x, run.p.y, R, run.char, run.p.vy);
      const fg = ctx.createLinearGradient(0, run.fog - 30, 0, run.fog + 60);
      fg.addColorStop(0, 'rgba(190,120,255,0)'); fg.addColorStop(1, 'rgba(90,40,140,.95)');
      ctx.fillStyle = fg; ctx.fillRect(0, run.fog - 30, W, H);
      ctx.restore();
      if (run.t < 7) {
        ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = 'bold 14px system-ui';
        ctx.fillText('Parmağını aşağı çek, bırak: zıpla', W / 2, H - 56);
        ctx.fillText('Havadayken dokun: yana hamle', W / 2, H - 36);
        ctx.textAlign = 'left'; ctx.font = '10px sans-serif';
      }
    }

    function frame(now) {
      const dt = Math.min((now - last) / 1000, 0.033);
      last = now;
      if (run && !run.over && !run.paused) step(dt);
      draw(now);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame((t) => { last = t; requestAnimationFrame(frame); });

    return {
      start,
      stop() { run = null; drag = null; },
      pause(v) { if (run) run.paused = v; drag = null; },
      revive() { run.revived = true; run.over = false; rescue(); },
      result,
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
