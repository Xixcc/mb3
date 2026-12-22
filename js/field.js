// Toplama sahası: parmağını sürükle, yürü; yakındaki hurda çantaya girer.
(function (root) {
  const W = 360, TRIP = 25;

  function createField(canvas, s, hooks) {
    const L = LOGIC, ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = canvas.clientWidth * dpr; canvas.height = canvas.clientHeight * dpr;
    const scale = canvas.width / W, H = canvas.height / scale;
    const me = { x: W / 2, y: H / 2 };
    const drop = () => ({ x: 20 + Math.random() * (W - 40), y: 20 + Math.random() * (H - 40), id: L.rollItem(s.zone) });
    const items = Array.from({ length: 16 }, drop);
    let stick = null, left = TRIP, regrow = 0, last = null, over = false;

    const pos = (e) => {
      const r = canvas.getBoundingClientRect();
      return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
    };
    canvas.addEventListener('pointerdown', (e) => {
      canvas.setPointerCapture(e.pointerId);
      const q = pos(e);
      stick = { sx: q.x, sy: q.y, x: q.x, y: q.y };
    });
    canvas.addEventListener('pointermove', (e) => { if (stick) Object.assign(stick, pos(e)); });
    canvas.addEventListener('pointerup', () => { stick = null; });
    canvas.addEventListener('pointercancel', () => { stick = null; });

    function step(dt) {
      if (over) return;
      const st = L.stats(s);
      left -= dt; regrow -= dt;
      if (stick) {
        const dx = stick.x - stick.sx, dy = stick.y - stick.sy, len = Math.hypot(dx, dy);
        if (len > 4) {
          const v = st.speed * Math.min(1, len / 40) * dt;
          me.x = Math.max(14, Math.min(W - 14, me.x + (dx / len) * v));
          me.y = Math.max(14, Math.min(H - 14, me.y + (dy / len) * v));
          if (len > 40) { stick.sx = stick.x - (dx / len) * 40; stick.sy = stick.y - (dy / len) * 40; }
        }
      }
      for (let i = items.length - 1; i >= 0; i--) {
        if (Math.hypot(items[i].x - me.x, items[i].y - me.y) < st.magnet && L.collect(s, items[i].id)) items.splice(i, 1);
      }
      if (regrow <= 0 && items.length < 16) { regrow = 0.8; items.push(drop()); }
      const full = L.count(s) >= st.cap;
      hooks.hud(Math.max(0, Math.ceil(left)), L.count(s), st.cap);
      if (left <= 0 || full) { over = true; hooks.done(full); }
    }

    function draw() {
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.clearRect(0, 0, W, H);
      for (const it of items) {
        ctx.fillStyle = L.ITEMS[it.id].color;
        ctx.fillRect(it.x - 8, it.y - 8, 16, 16);
      }
      ctx.strokeStyle = 'rgba(255,255,255,.15)';
      ctx.beginPath(); ctx.arc(me.x, me.y, L.stats(s).magnet, 0, 7); ctx.stroke();
      ctx.fillStyle = '#e8a13a';
      ctx.beginPath(); ctx.roundRect(me.x - 12, me.y - 12, 24, 24, 8); ctx.fill();
      ctx.fillStyle = '#231a10';
      ctx.fillRect(me.x - 7, me.y - 5, 5, 6); ctx.fillRect(me.x + 2, me.y - 5, 5, 6);
      if (stick) {
        ctx.fillStyle = 'rgba(255,255,255,.3)';
        ctx.beginPath(); ctx.arc(stick.x, stick.y, 14, 0, 7); ctx.fill();
      }
    }

    let raf = requestAnimationFrame(function frame(now) {
      const dt = last === null ? 0 : Math.min((now - last) / 1000, 0.05);
      last = now;
      step(dt); draw();
      if (!over) raf = requestAnimationFrame(frame);
    });

    return { stop() { over = true; cancelAnimationFrame(raf); }, items, me };
  }

  root.createField = createField;
})(this);
