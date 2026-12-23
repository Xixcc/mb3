// Sefer: sürükle ya da dokun, yürü. Yaklaşınca kesme ve avlanma kendiliğinden olur.
(function (root) {
  const VW = 330, W = 720, H = 1000, SPEED = 140, DASH = 460, DASH_CD = 2.2;
  const BEASTS = {
    tavsan: { hp: 6,   speed: 78,  atk: 0,  loot: { et: 1 } },
    geyik:  { hp: 22,  speed: 105, atk: 0,  loot: { et: 3, deri: 1 } },
    domuz:  { hp: 45,  speed: 72,  atk: 10, loot: { et: 4, deri: 2 } },
    kurt:   { hp: 40,  speed: 96,  atk: 9,  loot: { et: 2, deri: 2 } },
    ayi:    { hp: 150, speed: 74,  atk: 24, loot: { et: 8, deri: 5 } },
  };

  function createWorld(canvas, s, hooks) {
    const L = LOGIC, A = ART, c = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = canvas.clientWidth * dpr; canvas.height = canvas.clientHeight * dpr;
    const k = canvas.width / VW, VH = canvas.height / k;
    const st = L.stats(s), area = L.AREAS[s.area];
    const me = { x: W / 2, y: H / 2, hp: st.hp, walk: 0, face: 1, swing: 0, tool: null, cd: 0, safe: 0 };
    const bag = {};
    const rand = (n) => 30 + Math.random() * (n - 60);
    const away = () => { let p; do p = { x: rand(W), y: rand(H) }; while (Math.hypot(p.x - me.x, p.y - me.y) < 140); return p; };
    const nodes = [];
    for (let i = 0; i < area.trees; i++) nodes.push({ kind: 'tree', ...away(), hp: 3, shake: 0, back: 0, pine: s.area === 2 || i % 3 === 0 });
    for (let i = 0; i < area.rocks; i++) nodes.push({ kind: 'rock', ...away(), hp: 5, shake: 0, back: 0 });
    const beast = (type) => ({ type, ...away(), hp: BEASTS[type].hp, face: 1, walk: 0, flash: 0, cd: 0, dir: Math.random() * 7, angry: false, back: 0 });
    const beasts = Object.entries(area.animals).flatMap(([type, n]) => Array.from({ length: n }, () => beast(type)));
    const floats = [], bits = [];
    const soil = A.ground(W, H, s.area);
    const flies = Array.from({ length: 7 }, (_, i) => ({ x: rand(W), y: rand(H), c: ['#fff', '#ffd23a', '#e8799a', '#8fd0ff'][i % 4] }));
    let dust = 0;
    // Küçük parçacıklar: talaş, taş kırığı, yaprak, toz
    const burst = (x, y, color, n, size = 3) => {
      for (let i = 0; i < n; i++) bits.push({ x, y, vx: (Math.random() - 0.5) * 110, vy: -40 - Math.random() * 90, color, size: size * (0.6 + Math.random()), life: 0.45 + Math.random() * 0.3 });
    };
    const flying = []; // çantaya uçan ganimet
    let stick = null, goal = null, t = 0, over = false, last = null, warned = 0;
    let vx = 0, vy = 0, dash = 0, dashCd = 0, aimX = 1, aimY = 0, shake = 0, cam = null, mark = null;
    const buzz = (ms) => { try { if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(ms); } catch (e) { /* titreşim yok */ } };
    const view = () => ({ x: Math.max(0, Math.min(W - VW, me.x - VW / 2)), y: Math.max(0, Math.min(H - VH, me.y - VH * 0.52)) });

    const pos = (e) => {
      const r = canvas.getBoundingClientRect();
      return { x: ((e.clientX - r.left) / r.width) * VW, y: ((e.clientY - r.top) / r.height) * VH };
    };
    // Sürüklersen kumanda kolu, kısa dokunursan oraya (ya da o hedefe) yürür
    function tap(q) {
      const o = cam || view(), x = q.x + o.x, y = q.y + o.y;
      const hit = (list, lift) => list.filter((n) => !(n.back > 0))
        .map((n) => [Math.hypot(n.x - x, n.y - lift - y), n]).filter((p) => p[0] < 34).sort((a, b) => a[0] - b[0])[0]?.[1];
      const obj = hit(beasts, 14) || hit(nodes, 22);
      goal = obj ? { obj } : { x, y };
      mark = { x, y, life: 0.5 };
      buzz(8);
    }
    canvas.addEventListener('pointerdown', (e) => {
      if (stick) return;
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* yakalanamadı */ }
      const q = pos(e);
      stick = { id: e.pointerId, sx: q.x, sy: q.y, x: q.x, y: q.y, at: performance.now(), drag: false };
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!stick || e.pointerId !== stick.id) return;
      Object.assign(stick, pos(e));
      if (!stick.drag && Math.hypot(stick.x - stick.sx, stick.y - stick.sy) > 9) { stick.drag = true; goal = null; }
    });
    const lift = (e) => {
      if (!stick || e.pointerId !== stick.id) return;
      if (e.type === 'pointerup' && !stick.drag && performance.now() - stick.at < 350) tap(pos(e));
      stick = null;
    };
    canvas.addEventListener('pointerup', lift);
    canvas.addEventListener('pointercancel', lift);

    function doDash() {
      if (over || dashCd > 0) return false;
      dash = 0.17; dashCd = DASH_CD; me.safe = Math.max(me.safe, 0.35);
      buzz(20); SFX.play('atil');
      return true;
    }

    const total = () => Object.values(bag).reduce((a, n) => a + n, 0);
    function loot(items, x, y) {
      const got = [];
      for (const [id, n] of Object.entries(items)) {
        const take = Math.min(n, st.cap - total());
        if (take > 0) {
          bag[id] = (bag[id] || 0) + take; got.push(id);
          for (let i = 0; i < take; i++) flying.push({ id, x: x + (Math.random() - 0.5) * 36, y: y - 14 - Math.random() * 20, k: -i * 0.12 });
          floats.push({ x, y: y - 34 - (got.length - 1) * 18, text: `+${take}`, icon: id, life: 1.1 });
        }
      }
      if (!got.length) floats.push({ x, y: y - 34, text: T('Çanta dolu'), life: 1.1 });
      buzz(25);
      if (got.length) SFX.play('topla');
    }

    function end(dead) {
      if (over) return;
      over = true;
      if (dead) for (const id of Object.keys(bag)) bag[id] = Math.floor(bag[id] / 2);
      hooks.done({ bag, seconds: t, dead });
    }

    function step(dt) {
      t += dt; me.cd -= dt; me.safe -= dt; dashCd -= dt; dash -= dt; shake = Math.max(0, shake - dt * 3);
      let wx = 0, wy = 0;
      if (stick && stick.drag) {
        const dx = stick.x - stick.sx, dy = stick.y - stick.sy, len = Math.hypot(dx, dy);
        if (len > 4) {
          const p = Math.min(1, len / 38);
          wx = (dx / len) * p; wy = (dy / len) * p;
          if (len > 46) { stick.sx = stick.x - (dx / len) * 46; stick.sy = stick.y - (dy / len) * 46; }
        }
      } else if (goal) {
        const o = goal.obj || goal, dx = o.x - me.x, dy = o.y - me.y, len = Math.hypot(dx, dy);
        if (goal.obj && goal.obj.back > 0) goal = null;
        else if (len > (goal.obj ? 28 : 6)) { wx = dx / len; wy = dy / len; }
        else if (!goal.obj) goal = null;
      }
      const ease = 1 - Math.exp(-dt * 18);
      vx += (wx * SPEED - vx) * ease; vy += (wy * SPEED - vy) * ease;
      const moving = Math.hypot(wx, wy) > 0.05;
      if (moving) { const n = Math.hypot(wx, wy); aimX = wx / n; aimY = wy / n; if (Math.abs(wx) > 0.1) me.face = wx > 0 ? 1 : -1; }
      const mx = dash > 0 ? aimX * DASH : vx, my = dash > 0 ? aimY * DASH : vy;
      me.x = Math.max(16, Math.min(W - 16, me.x + mx * dt));
      me.y = Math.max(40, Math.min(H - 8, me.y + my * dt));
      if (!moving && dash <= 0) me.walk = 0;
      else {
        me.walk += dt * 14;
        if ((dust -= dt) <= 0 || dash > 0) { dust = 0.14; bits.push({ x: me.x - aimX * 8, y: me.y - 2, vx: -aimX * 10, vy: -8, color: 'rgba(235,218,175,.75)', size: dash > 0 ? 8 : 4, life: 0.35, float: true }); }
      }
      for (const f of bits) { f.life -= dt; f.x += f.vx * dt; f.y += f.vy * dt; if (!f.float) f.vy += 320 * dt; }
      for (let i = bits.length - 1; i >= 0; i--) if (bits[i].life <= 0) bits.splice(i, 1);

      for (const a of beasts) {
        if (a.back > 0) { a.back -= dt; if (a.back <= 0) Object.assign(a, beast(a.type)); continue; }
        const d = BEASTS[a.type], dist = Math.hypot(me.x - a.x, me.y - a.y) || 1;
        a.flash -= dt; a.cd -= dt;
        let dir = null, speed = d.speed;
        const hunts = d.atk && (a.angry || dist < (a.type === 'kurt' ? 150 : 90));
        if (hunts && dist < 260) {
          if (dist > 24) dir = Math.atan2(me.y - a.y, me.x - a.x);
          else if (a.cd <= 0 && me.safe <= 0) { me.hp -= d.atk; me.safe = 0.5; a.cd = 1.3; shake = 1; buzz(60); SFX.play('yara'); floats.push({ x: me.x, y: me.y - 40, text: `-${d.atk} ❤`, life: 1 }); burst(me.x, me.y - 22, '#d0493a', 7); }
        } else if (!d.atk && (dist < 70 || a.angry) && dist < 200) {
          dir = Math.atan2(a.y - me.y, a.x - me.x);
          speed *= a.angry ? 1 : 0.8;
        } else { a.dir += (Math.random() - 0.5) * dt * 3; dir = a.dir; speed *= 0.2; a.angry = false; }
        if (dir !== null) {
          const nx = a.x + Math.cos(dir) * speed * dt, ny = a.y + Math.sin(dir) * speed * dt;
          if (nx < 20 || nx > W - 20) a.dir = Math.PI - a.dir;
          if (ny < 40 || ny > H - 10) a.dir = -a.dir;
          a.x = Math.max(20, Math.min(W - 20, nx)); a.y = Math.max(40, Math.min(H - 10, ny));
          a.face = Math.cos(dir) >= 0 ? 1 : -1; a.walk += dt * speed * 0.15;
        }
      }

      for (const n of nodes) {
        n.shake = Math.max(0, n.shake - dt);
        n.fallen = Math.max(0, (n.fallen || 0) - dt);
        if (n.back > 0) { n.back -= dt; if (n.back <= 0) n.hp = n.kind === 'tree' ? 3 : 5; }
      }

      // Hedef seç: önce yakındaki hayvan, sonra ağaç ya da taş
      const near = (list, reach) => list.filter((o) => !(o.back > 0))
        .map((o) => [Math.hypot(o.x - me.x, o.y - me.y), o]).filter((p) => p[0] < reach).sort((a, b) => a[0] - b[0])[0]?.[1];
      const prey = near(beasts, 42);
      const node = !prey && !moving && total() < st.cap ? near(nodes, 36) : null;
      const target = prey || node;
      me.tool = prey ? 'mizrak' : node ? 'balta' : null;
      me.swing = target ? Math.max(0, me.swing - dt * 4) : 0;
      if (target) {
        me.face = target.x >= me.x ? 1 : -1;
        if (me.cd <= 0) {
          me.swing = 1;
          if (prey) {
            shake = Math.max(shake, 0.25); buzz(12); SFX.play('vur');
            me.cd = 0.65; prey.hp -= st.dmg; prey.flash = 0.12; prey.angry = true;
            floats.push({ x: prey.x, y: prey.y - 30, text: `${st.dmg}`, life: 0.6 });
            burst(prey.x, prey.y - 18, '#fff', 5, 2.5);
            if (prey.hp <= 0) { loot(BEASTS[prey.type].loot, prey.x, prey.y); prey.back = 14; }
          } else {
            me.cd = 0.55; node.hp -= st.chop; node.shake = 0.25; buzz(10); SFX.play(node.kind === 'tree' ? 'odun' : 'tas');
            if (node.kind === 'tree') { burst(node.x - me.face * 6, node.y - 14, '#e2b878', 6); burst(node.x, node.y - 45, '#6fae45', 4, 3.5); }
            else burst(node.x, node.y - 14, '#c3cad1', 7);
            if (node.hp <= 0) { loot(node.kind === 'tree' ? { odun: 3 } : { tas: 2 }, node.x, node.y); node.back = 18; node.fallen = 0.7; shake = Math.max(shake, 0.55); buzz(35); SFX.play('devril'); node.side = me.face; burst(node.x, node.y - 6, 'rgba(225,205,160,.8)', 10, 5); }
          }
        }
      }
      me.target = target || null;
      if (mark && (mark.life -= dt) <= 0) mark = null;
      for (const f of flying) f.k += dt * 1.7;
      while (flying.length && flying[0].k >= 1) flying.shift();
      const want = view();
      if (!cam || Math.hypot(want.x - cam.x, want.y - cam.y) > 90) cam = want;
      else { const e = 1 - Math.exp(-dt * 9); cam.x += (want.x - cam.x) * e; cam.y += (want.y - cam.y) * e; }
      if (total() >= st.cap && t - warned > 6) { warned = t; hooks.message(T('Çanta dolu: köye dön')); }
      for (const f of floats) { f.life -= dt; f.y -= 24 * dt; }
      while (floats.length && floats[0].life <= 0) floats.shift();
      hooks.hud({ hp: Math.max(0, me.hp), max: st.hp, n: total(), cap: st.cap, bag, cd: Math.max(0, dashCd) / DASH_CD });
      if (me.hp <= 0) end(true);
    }

    function draw() {
      const o = cam || view();
      const sx = shake ? Math.sin(t * 90) * shake * 4 : 0, sy = shake ? Math.cos(t * 77) * shake * 3 : 0;
      const cx = o.x + sx, cy = o.y + sy;
      c.fillStyle = '#2f5d45'; c.fillRect(0, 0, canvas.width, canvas.height);
      c.setTransform(k, 0, 0, k, -cx * k, -cy * k);
      c.drawImage(soil, 0, 0, W, H);
      const things = [
        ...nodes.map((n) => [n.y, () => {
          if (n.back > 0) {
            if (n.kind !== 'tree') return;
            A.stump(c, n.x, n.y);
            if (n.fallen > 0) { c.save(); c.translate(n.x, n.y); c.scale(n.side || 1, 1); A.tree(c, 0, 0, { pine: n.pine, fall: 1 - n.fallen / 0.7 }); c.restore(); }
            return;
          }
          if (n.kind === 'tree') A.tree(c, n.x, n.y, { pine: n.pine, shake: n.shake, t, tone: n.x % 2 > 1 ? 1 : 0 }); else A.rock(c, n.x, n.y, n.shake);
        }]),
        ...beasts.filter((a) => !(a.back > 0)).map((a) => [a.y, () => {
          A.animal(c, a.x, a.y, a.type, { face: a.face, walk: a.walk, flash: a.flash > 0, t });
          if (a.hp < BEASTS[a.type].hp) { A.box(c, a.x - 16, a.y - 56, 32, 4, '#3b2a18'); A.box(c, a.x - 16, a.y - 56, (32 * Math.max(0, a.hp)) / BEASTS[a.type].hp, 4, '#e0533a'); }
        }]),
        [me.y, () => A.human(c, me.x, me.y, { walk: me.walk, face: me.face, tool: me.tool, swing: me.swing, load: total() / st.cap, t })],
      ].sort((a, b) => a[0] - b[0]);
      // hedef halkası ve dokunma işareti
      const ring = (x, y, r, color, w) => { c.strokeStyle = color; c.lineWidth = w; c.beginPath(); c.ellipse(x, y, r, r * 0.45, 0, 0, 7); c.stroke(); };
      const aim = me.target || goal?.obj;
      if (aim && !(aim.back > 0)) {
        c.setLineDash([9, 6]); c.lineDashOffset = -t * 30;
        ring(aim.x, aim.y, 25, '#33200f', 5); ring(aim.x, aim.y, 25, aim.type ? '#ff7a5c' : '#ffd96b', 2.5);
        c.setLineDash([]);
      }
      if (goal && !goal.obj) ring(goal.x, goal.y, 9 + Math.sin(t * 8) * 2, '#fff', 2.5);
      if (mark) ring(mark.x, mark.y, 34 * (1 - mark.life * 1.6), `rgba(255,255,255,${mark.life * 2})`, 3);
      for (const [, paint] of things) paint();
      if (me.swing > 0.05 && me.target) {
        c.strokeStyle = `rgba(255,255,255,${me.swing * 0.8})`; c.lineWidth = 5; c.lineCap = 'round';
        c.beginPath(); c.arc(me.x + me.face * 8, me.y - 22, 22, me.face > 0 ? -1.3 : Math.PI - 0.9, me.face > 0 ? 0.9 : Math.PI + 1.3); c.stroke();
      }
      const tg = me.target;
      if (tg && !tg.type && !(tg.back > 0)) {
        const full = tg.kind === 'tree' ? 3 : 5, y = tg.y - (tg.kind === 'tree' ? 76 : 40);
        c.fillStyle = '#33200f'; c.beginPath(); c.roundRect(tg.x - 22, y - 2, 44, 10, 5); c.fill();
        c.fillStyle = '#ffbe2e'; c.beginPath(); c.roundRect(tg.x - 20, y, 40 * Math.max(0.05, tg.hp / full), 6, 3); c.fill();
      }
      for (const f of bits) A.dot(c, f.x, f.y, f.size / 2, f.color);
      for (const [i, f] of flies.entries()) {
        const x = f.x + Math.sin(t * 0.7 + i) * 40, y = f.y + Math.cos(t * 0.9 + i * 2) * 30, wing = Math.abs(Math.sin(t * 12 + i)) * 4;
        A.oval(c, x - 2, y, wing / 2 + 0.5, 3, f.c, -0.5); A.oval(c, x + 2, y, wing / 2 + 0.5, 3, f.c, 0.5);
      }
      for (let i = 0; i < 4; i++) A.oval(c, (i * 260 + t * 12) % (W + 300) - 150, 120 + i * 240, 110, 55, 'rgba(20,40,30,.08)');
      c.textAlign = 'center'; c.font = '800 18px "Baloo 2", system-ui'; c.lineJoin = 'round';
      const label = (text, x, y) => { c.lineWidth = 4; c.strokeStyle = '#33200f'; c.strokeText(text, x, y); c.fillStyle = '#fff'; c.fillText(text, x, y); };
      for (const f of floats) {
        label(f.text, f.x - (f.icon ? 9 : 0), f.y);
        if (f.icon) c.drawImage(ICON.img(f.icon), f.x + 2, f.y - 15, 18, 18);
      }
      c.setTransform(k, 0, 0, k, 0, 0);
      const edge = c.createRadialGradient(VW / 2, VH / 2, VH * 0.3, VW / 2, VH / 2, VH * 0.75);
      edge.addColorStop(0, 'rgba(20,30,10,0)'); edge.addColorStop(1, s.area === 1 ? 'rgba(10,25,15,.45)' : 'rgba(20,30,10,.22)');
      A.box(c, 0, 0, VW, VH, edge);
      if (me.hp < st.hp * 0.3) A.box(c, 0, 0, VW, VH, `rgba(190,30,20,${0.12 + 0.08 * Math.sin(t * 8)})`);
      // uçan ganimet: olduğu yerden sol üstteki çantaya
      for (const f of flying) {
        if (f.k < 0) continue;
        const e = f.k * f.k, x = (f.x - cx) * (1 - e) + 46 * e, y = (f.y - cy) * (1 - e) + 46 * e - Math.sin(f.k * Math.PI) * 30;
        c.drawImage(ICON.img(f.id), x - 11, y - 11, 22, 22);
      }
      // kumanda kolu: dokunmuyorsan altta silik durur
      const on = stick && stick.drag;
      const bx = on ? stick.sx : VW / 2, by = on ? stick.sy : VH - 74;
      const kx = on ? stick.x : bx, ky = on ? stick.y : by;
      c.globalAlpha = on ? 1 : 0.55;
      A.dot(c, bx, by, 46, 'rgba(30,20,10,.28)');
      c.strokeStyle = 'rgba(255,240,205,.85)'; c.lineWidth = 3; c.beginPath(); c.arc(bx, by, 46, 0, 7); c.stroke();
      c.fillStyle = 'rgba(255,240,205,.9)';
      for (let i = 0; i < 4; i++) {
        c.save(); c.translate(bx, by); c.rotate((i * Math.PI) / 2);
        c.beginPath(); c.moveTo(-6, -33); c.lineTo(0, -41); c.lineTo(6, -33); c.fill(); c.restore();
      }
      A.dot(c, kx, ky + 3, 23, 'rgba(30,20,10,.45)'); A.dot(c, kx, ky, 23, '#7a4a26'); A.dot(c, kx, ky, 19, '#c8905a'); A.dot(c, kx, ky - 5, 11, 'rgba(255,240,205,.45)');
      c.globalAlpha = 1;
      if (t < 7) { c.font = '800 15px "Baloo 2", system-ui'; label(T('Sürükle ya da hedefe dokun'), VW / 2, VH - 140); }
    }

    let raf = requestAnimationFrame(function frame(now) {
      const dt = last === null ? 0 : Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!over) step(dt);
      if (!over) { draw(); raf = requestAnimationFrame(frame); }
    });

    return {
      me, nodes, beasts, bag,
      leave: () => end(false),
      dash: doDash,
      // dünya noktasının ekrandaki yeri (testler için)
      screen(x, y) { const r = canvas.getBoundingClientRect(), o = cam || view(), f = r.width / VW; return { x: r.left + (x - o.x) * f, y: r.top + (y - o.y) * f }; },
      stop() { over = true; cancelAnimationFrame(raf); },
      tick(seconds) { for (let i = 0; i < seconds * 30 && !over; i++) step(1 / 30); },
    };
  }

  root.createWorld = createWorld;
})(this);
