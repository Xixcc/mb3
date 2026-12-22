(function () {
  const L = LOGIC, KEY = 'hurdaci-v1';
  const $ = (id) => document.getElementById(id);
  const main = $('main'), nav = $('nav'), top_ = $('top');
  let S = L.newState();
  try { const raw = localStorage.getItem(KEY); if (raw) S = Object.assign(S, JSON.parse(raw)); } catch (e) { /* kayıt yok */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* gizli mod */ } };

  let field = null, raf = 0, toastTimer;
  function toast(msg) {
    $('toast').textContent = msg; $('toast').classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $('toast').classList.remove('on'), 1600);
  }

  const TABS = [['topla', 'Topla'], ['pazar', 'Sat'], ['atolye', 'Geliştir'], ['savas', 'Savaş']];
  function header() {
    top_.innerHTML = `<span>🪙 ${S.coins}</span><span>🎒 ${L.count(S)}/${L.stats(S).cap}</span><span>${L.ZONES[S.zone].ad}</span>`;
  }
  function page(tab, html) {
    stop();
    header();
    nav.innerHTML = TABS.map(([id, ad]) => `<button data-a="go" data-v="${id}" class="${id === tab ? 'on' : ''}">${ad}</button>`).join('');
    main.innerHTML = html;
  }
  function stop() {
    if (field) { field.stop(); field = null; }
    cancelAnimationFrame(raf);
  }

  const actions = { go: (v) => pages[v]() };
  $('app').addEventListener('click', (e) => {
    const b = e.target.closest('[data-a]');
    if (b && !b.disabled && actions[b.dataset.a]) actions[b.dataset.a](b.dataset.v);
  });

  // ---- Topla ----
  function topla() {
    const full = L.count(S) >= L.stats(S).cap;
    page('topla', `<h2>Topla</h2><p>25 saniyelik sefer. Parmağını sürükle; hurdanın üstünden geçmen yeter.</p>
      ${L.ZONES.map((z, i) => `<div class="card"><div class="grow"><b>${z.ad}</b><small>${z.drops.map((d) => L.ITEMS[d[0]].ad).join(', ')}</small></div>
        <button data-a="zone" data-v="${i}" ${i > S.unlocked ? 'disabled' : ''} class="${i === S.zone ? 'on' : ''}">${i > S.unlocked ? 'Kilitli' : i === S.zone ? 'Seçili' : 'Seç'}</button></div>`).join('')}
      <div class="spacer"></div>
      <button class="main" data-a="trip" ${full ? 'disabled' : ''}>${full ? 'Çanta dolu: önce sat' : 'Sefere çık'}</button>`);
  }
  actions.zone = (v) => { S.zone = +v; save(); topla(); };
  actions.trip = () => {
    stop(); nav.innerHTML = '';
    main.innerHTML = '<b id="trip"></b><canvas id="c" aria-label="Toplama sahası"></canvas><button data-a="back">Geri dön</button>';
    field = createField($('c'), S, {
      hud(sec, n, cap) { $('trip').textContent = `⏱ ${sec} sn · 🎒 ${n}/${cap}`; header(); },
      done(full) { toast(full ? 'Çanta doldu!' : 'Sefer bitti'); finishTrip(); },
    });
    window.__test.field = field;
  };
  function finishTrip() { L.endTrip(S); save(); pazar(); }
  actions.back = finishTrip;

  // ---- Sat ----
  function pazar() {
    const ids = Object.keys(L.ITEMS).filter((id) => S.bag[id]);
    const trend = (id) => ((S.market[id] || 1) > 1.08 ? '▲ pahalı' : (S.market[id] || 1) < 0.92 ? '▼ ucuz' : '• normal');
    page('pazar', `<h2>Pazar</h2><p>Fiyatlar her seferde değişir. Çok sattığın mal ucuzlar. Geliştirme için parça saklamayı unutma.</p>
      ${ids.map((id) => `<div class="card"><span class="dot" style="background:${L.ITEMS[id].color}"></span><div class="grow"><b>${L.ITEMS[id].ad} × ${S.bag[id]}</b><small>${L.price(S, id)} 🪙 · ${trend(id)}</small></div>
        <button data-a="sell" data-v="${id}">Sat +${L.price(S, id) * S.bag[id]}</button></div>`).join('') || '<p>Çantan boş. Sefere çık.</p>'}
      <div class="spacer"></div>
      <button class="main" data-a="go" data-v="atolye">Atölyeye git</button>`);
  }
  actions.sell = (id) => { toast(`+${L.sell(S, id)} 🪙`); save(); pazar(); };

  // ---- Geliştir ----
  function atolye() {
    page('atolye', `<h2>Atölye</h2>${Object.entries(L.UPGRADES).map(([k, u]) => {
      const c = L.upgradeCost(S, k);
      const need = c && c.part ? ` + ${c.qty} ${L.ITEMS[c.part].ad} (${S.bag[c.part] || 0}/${c.qty})` : '';
      return `<div class="card"><div class="grow"><b>${u.ad} · Sv ${S.up[k]}</b><small>${u.not}${c ? ` · ${c.coins} 🪙${need}` : ''}</small></div>
        <button data-a="up" data-v="${k}" ${L.canUpgrade(S, k) ? '' : 'disabled'}>${c ? 'Geliştir' : 'En üst'}</button></div>`;
    }).join('')}<div class="spacer"></div><button class="main" data-a="go" data-v="savas">Savaşa git</button>`);
  }
  actions.up = (k) => { if (L.upgrade(S, k)) { save(); toast('Geliştirildi'); atolye(); } };

  // ---- Savaş ----
  let fight = null;
  function savas() {
    const z = L.ZONES[S.zone], st = L.stats(S);
    page('savas', `<h2>${z.foe.ad}</h2><div class="fighters">${z.foe.icon}</div>
      <p>Bekçi: ${z.foe.hp} can, ${z.foe.atk} hasar. Sen: ${st.hp} can, ${st.dmg} güç.</p>
      <p>İm ortadayken <b>Vur</b>. Turuncu çubuk dolmak üzereyken <b>Savun</b>. Kaybedersen hiçbir şey eksilmez.</p>
      <button class="main" data-a="fight">Dövüş</button>`);
  }
  actions.fight = () => {
    stop(); nav.innerHTML = '';
    $('toast').classList.remove('on');
    fight = L.createFight(S, S.zone);
    const foe = L.ZONES[S.zone].foe;
    main.innerHTML = `<b>${foe.ad}</b><div class="bar"><i id="fhp"></i></div><div class="bar charge"><i id="chg"></i></div>
      <div class="fighters"><span>${foe.icon}</span><small id="log">Hazır ol!</small><span>🤖</span></div>
      <div class="bar me"><i id="mhp"></i></div><div class="bar" id="aim"><b class="good"></b><b class="perfect"></b><u id="mark"></u></div>
      <div class="duo"><button id="guard">🛡 Savun</button><button id="strike" class="on">🔧 Vur</button></div>`;
    $('strike').addEventListener('pointerdown', () => {
      const r = L.strike(fight);
      if (r) $('log').textContent = `${{ tam: 'TAM İSABET', iyi: 'İyi vuruş', zayif: 'Sıyırdı' }[r.kind]}: ${r.hit}`;
    });
    $('guard').addEventListener('pointerdown', () => L.guard(fight));
    let last = null;
    raf = requestAnimationFrame(function frame(now) {
      const dt = last === null ? 0 : Math.min((now - last) / 1000, 0.05);
      last = now;
      const r = L.tick(fight, dt);
      if (r) $('log').textContent = r.blocked ? `Savundun! -${r.hit}` : `Vuruldun! -${r.hit}`;
      drawFight();
      if (fight.done) return result();
      raf = requestAnimationFrame(frame);
    });
  };
  function drawFight() {
    $('fhp').style.width = (fight.foe / fight.foeMax) * 100 + '%';
    $('mhp').style.width = (fight.me / fight.meMax) * 100 + '%';
    $('chg').style.width = (1 - (fight.next - fight.t) / L.FOE_EVERY) * 100 + '%';
    $('mark').style.left = `calc(${L.aim(fight.t) * 100}% - 2px)`;
    $('strike').style.opacity = fight.t < fight.strikeAt ? 0.5 : 1;
    $('guard').style.opacity = fight.t < fight.guardAt ? 0.5 : 1;
  }
  function result() {
    const before = S.unlocked;
    const coins = L.claimWin(S, fight);
    save();
    const win = fight.done === 'win';
    page('savas', `<h2>${win ? 'Kazandın!' : 'Yenildin'}</h2>
      <p>${win ? `+${coins} 🪙${S.unlocked > before ? ` · Yeni bölge açıldı: ${L.ZONES[S.unlocked].ad}` : ''}` : 'Atölyede güçlen ve tekrar dene.'}</p>
      <div class="spacer"></div>
      <button class="main" data-a="go" data-v="${win ? 'topla' : 'atolye'}">${win ? 'Tekrar topla' : 'Atölyeye git'}</button>`);
  }

  const pages = { topla, pazar, atolye, savas };
  window.__test = { get state() { return S; }, get fight() { return fight; } };
  topla();
})();
