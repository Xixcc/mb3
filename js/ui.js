(function () {
  const L = LOGIC, I = ICON.html, KEY = 'yurtkur-v1'; // eski ad; değiştirilirse kayıtlar kaybolur
  const $ = (id) => document.getElementById(id);
  const app = $('app'), main = $('main'), nav = $('nav'), top_ = $('top');
  let S = L.newState();
  try { const raw = localStorage.getItem(KEY); if (raw) S = Object.assign(S, JSON.parse(raw)); } catch (e) { /* kayıt yok */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* gizli mod */ } };

  let world = null, raf = 0, toastTimer;
  function toast(msg) {
    $('toast').innerHTML = msg; $('toast').classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $('toast').classList.remove('on'), 2400);
  }
  // Uygulama sefer ortasında kapanırsa çanta kaybolmasın
  if (S.pend) { for (const [k, v] of Object.entries(S.pend)) S.depo[k] = (S.depo[k] || 0) + v; delete S.pend; save(); }
  const stash = () => { if (world) { S.pend = { ...world.bag }; save(); } };
  addEventListener('pagehide', stash);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stash(); });

  // Dil: seçim kayıtlıysa o, değilse telefonun dili
  const setLang = (l) => {
    document.documentElement.lang = I18N.setLang(l);
    document.title = l === 'en' ? 'Kindlestead' : 'Ocakbaşı'; // yurt dışı adı
  };
  setLang(S.dil || ((navigator.language || 'tr').toLowerCase().startsWith('tr') ? 'tr' : 'en'));

  SFX.muted = !!S.sessiz;
  const soundButton = (cls) => `<button class="sound ${cls}" data-a="sound" aria-label="${T(S.sessiz ? 'Sesi aç' : 'Sesi kapat')}">${I(S.sessiz ? 'sessiz' : 'ses')}</button>`;
  const list = (o) => Object.entries(o).filter(([, n]) => n).map(([id, n]) => `<span>${I(id)}${n}</span>`).join('');

  const NEXT_TITLE = [1, 6, 14, 22];
  function header() {
    const lv = L.cityLevel(S), next = NEXT_TITLE.find((n) => n > lv);
    const prev = [0, ...NEXT_TITLE].filter((n) => n <= lv).pop();
    const fill = next ? ((lv - prev) / (next - prev)) * 100 : 100;
    top_.innerHTML = `<div class="row"><div class="plaque"><b>${T(L.title(S))}</b><div class="bar" title="${T('Sıradaki unvana')}"><i style="width:${Math.max(6, fill)}%"></i></div></div>
        <span class="pill">${I('nufus')}${L.population(S)}</span><span class="pill gold">${I('altin')}${S.altin}</span>${soundButton('')}<button class="lang" data-a="lang" aria-label="${T('Dili değiştir')}">${I18N.lang === 'tr' ? 'EN' : 'TR'}</button></div>
      <div class="row stock">${Object.keys(L.ITEMS).map((id) => `<span class="pill" title="${T(L.ITEMS[id].ad)}">${I(id)}${S.depo[id] || 0}</span>`).join('')}</div>`;
  }
  const TABS = [['koy', 'Köy'], ['pazar', 'Pazar'], ['insa', 'İnşa']];
  const canBuild = () => Object.keys(L.BUILDINGS).filter((k) => !L.blocked(S, 'b', k));
  function stop() {
    if (world) { world.stop(); world = null; }
    cancelAnimationFrame(raf);
  }
  function page(tab, html) {
    stop(); app.classList.remove('trip'); app.dataset.tab = tab; header();
    const n = canBuild().length + Object.keys(L.TOOLS).filter((k) => !L.blocked(S, 't', k)).length;
    nav.innerHTML = TABS.map(([id, ad]) => `<button data-a="go" data-v="${id}" class="${id === tab ? 'on' : ''}">${I(id)}<span>${T(ad)}</span>${id === 'insa' && n ? `<em>${n}</em>` : ''}</button>`).join('');
    main.innerHTML = html;
  }

  const actions = { go: (v) => pages[v]() };
  app.addEventListener('click', (e) => {
    const b = e.target.closest('[data-a]');
    if (b && !b.disabled && actions[b.dataset.a]) actions[b.dataset.a](b.dataset.v);
  });
  addEventListener('keydown', (e) => { if (e.code === 'Space' && world) { e.preventDefault(); world.dash(); } });

  function paintVillage() {
    const cv = $('village'), c = cv.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = cv.clientWidth * dpr; cv.height = cv.clientHeight * dpr;
    const k = cv.width / 360, off = cv.height - 300 * k;
    const ready = canBuild();
    raf = requestAnimationFrame(function frame(now) {
      c.setTransform(k, 0, 0, k, 0, off);
      ART.village(c, 360, 300, S, now / 1000, ready);
      raf = requestAnimationFrame(frame);
    });
    // Binaya dokununca inşa listesinde o satır açılır
    cv.addEventListener('click', (e) => {
      const r = cv.getBoundingClientRect();
      const x = (e.clientX - r.left) * dpr / k, y = ((e.clientY - r.top) * dpr - off) / k;
      const hit = Object.entries(ART.SPOTS).map(([key, [sx, sy]]) => [Math.hypot(sx - x, sy - 22 - y), key])
        .filter((p) => p[0] < 46).sort((a, b) => a[0] - b[0])[0];
      if (hit) insa(hit[1]);
    });
  }

  // Sıradaki hedef: önce ev, ev bitince en ucuz bina
  function goalCard() {
    const open = Object.keys(L.BUILDINGS).filter((k) => L.buildCost(S, k));
    if (!open.length) return `<div class="quest"><div class="grow"><b>${T('Şehrin tamam!')}</b><small>${T('Bütün binalar en üst seviyede.')}</small></div></div>`;
    const ready = canBuild();
    const sum = (k) => Object.values(L.buildCost(S, k)).reduce((a, n) => a + n, 0);
    const key = ready.includes('ev') || S.b.ev === 0 ? 'ev' : ready[0] || (open.includes('ev') ? 'ev' : open.sort((a, b) => sum(a) - sum(b))[0]);
    const d = L.BUILDINGS[key];
    const parts = Object.entries(L.buildCost(S, key)).map(([id, need]) => {
      const have = id === 'altin' ? S.altin : S.depo[id] || 0;
      return `<span class="need ${have >= need ? 'ok' : ''}">${I(id)}${Math.min(have, need)}/${need}<i style="width:${Math.min(100, (have / need) * 100)}%"></i></span>`;
    }).join('');
    const name = key === 'ev' && S.b.ev === 0 ? T('Kulübeni kur') : T(S.b[key] ? '{0}: büyüt' : '{0}: kur', T(d.ad));
    return `<div class="quest"><div class="grow"><b>${name}</b><div class="needs">${parts}</div></div>
      ${ready.includes(key) ? `<button class="gold" data-a="open" data-v="${key}">${T('İnşa et')}</button>` : ''}</div>`;
  }

  function koy() {
    page('koy', `<canvas id="village" aria-label="${T('Köyün. Bir binaya dokunursan inşa listesi açılır.')}"></canvas>
      <section class="sheet">${goalCard()}
      <div class="areas">${L.AREAS.map((a, i) => {
        const open = L.areaOpen(S, i);
        const need = Object.entries(a.need).map(([k, v]) => `${T(L.BUILDINGS[k].ad)} ${v}`).join(', ');
        return `<button data-a="area" data-v="${i}" class="area ${i === S.area ? 'on' : ''}" ${open ? '' : 'disabled'}><canvas data-area="${i}"></canvas>${open ? '' : `<span class="lock">${I('kilit')}</span>`}<b>${T(a.ad)}</b>${open ? '' : `<small>${need}</small>`}</button>`;
      }).join('')}</div>
      <button class="main" data-a="trip">${I('balta')}${T('Yola çık')}</button></section>`);
    main.querySelectorAll('canvas[data-area]').forEach((cv) => ART.areaThumb(cv, +cv.dataset.area));
    paintVillage();
  }
  actions.area = (v) => { S.area = +v; save(); koy(); };
  actions.open = (v) => insa(v);

  actions.trip = () => {
    stop(); app.classList.add('trip'); app.dataset.tab = 'trip'; nav.innerHTML = ''; $('toast').classList.remove('on');
    main.innerHTML = `<canvas id="world" aria-label="${T('Orman')}"></canvas>
      <div class="hud">
        <div class="meter hp">${I('can')}<div class="bar"><i id="hpbar"></i></div><b id="hptext"></b></div>
        <div class="meter load">${I('canta')}<div class="bar"><i id="bagbar"></i></div><b id="bagtext"></b></div>
        <div id="loot"></div>
      </div>
      <span class="where">${T(L.AREAS[S.area].ad)}</span>${soundButton('onmap')}
      <button class="round home" data-a="home">${I('koy')}<span>${T('Köye dön')}</span></button>
      <button class="round dash" id="dash" data-a="dash">${I('atil')}<span>${T('Atıl')}</span></button>`;
    let shown = '';
    const el = { hpbar: $('hpbar'), hptext: $('hptext'), bagbar: $('bagbar'), bagtext: $('bagtext'), loot: $('loot'), dash: $('dash') };
    world = createWorld($('world'), S, {
      hud({ hp, max, n, cap, bag, cd }) {
        el.hpbar.style.width = `${(hp / max) * 100}%`; el.hptext.textContent = `${Math.ceil(hp)}`;
        el.bagbar.style.width = `${(n / cap) * 100}%`; el.bagtext.textContent = `${n}/${cap}`;
        el.dash.style.setProperty('--cd', cd);
        el.dash.classList.toggle('wait', cd > 0);
        app.classList.toggle('full', n >= cap);
        const now = JSON.stringify(bag);
        if (now !== shown) { shown = now; el.loot.innerHTML = list(bag); }
      },
      message: toast,
      done({ bag, seconds, dead }) {
        const made = L.returnHome(S, bag, seconds);
        app.classList.remove('full');
        delete S.pend; save(); koy();
        const got = list(bag);
        toast(dead ? T('Yaralandın! Yükün yarısı kaldı {0}', got) : `${got ? T('Depoya {0}', got) : T('Çanta boş döndün')}${list(made) ? ` · ${T('köyden {0}', list(made))}` : ''}`);
      },
    });
    // Atıl düğmesi basar basmaz çalışsın (diğer parmak kumandadayken de)
    el.dash.addEventListener('pointerdown', () => world && world.dash());
    window.__test.world = world;
  };
  actions.sound = () => {
    S.sessiz = !S.sessiz; SFX.muted = S.sessiz; save();
    document.querySelectorAll('.sound').forEach((b) => { b.innerHTML = I(S.sessiz ? 'sessiz' : 'ses'); b.setAttribute('aria-label', T(S.sessiz ? 'Sesi aç' : 'Sesi kapat')); });
  };
  actions.lang = () => {
    S.dil = I18N.lang === 'tr' ? 'en' : 'tr'; setLang(S.dil); save();
    if (app.dataset.tab === 'koy') koy(); else pages[app.dataset.tab]();
  };
  actions.dash = () => world && world.dash();
  actions.home = () => world && world.leave();

  function pazar() {
    page('pazar', `<div class="scroll"><h2>${T('Pazar')}</h2><p class="lead">${T('Bir maldan çok satarsan ucuzlar. Fiyatlar her seferden sonra değişir.')}</p>
      ${Object.entries(L.ITEMS).map(([id, it]) => {
        const n = S.depo[id] || 0, m = S.market[id] || 1;
        const trend = m > 1.08 ? ['up', 'pahalı'] : m < 0.92 ? ['down', 'ucuz'] : ['', 'normal'];
        return `<div class="card"><span class="badge">${I(id)}</span><div class="grow"><b>${T(it.ad)} <small>${T('elinde {0}', n)}</small></b>
            <div class="price">${I('altin')}${L.price(S, id)} <span class="tag ${trend[0]}">${T(trend[1])}</span></div></div>
          <button data-a="sell" data-v="${id}:5" ${n ? '' : 'disabled'}>${T('5 sat')}</button><button class="gold" data-a="sell" data-v="${id}:999" ${n ? '' : 'disabled'}>${T('Hepsi')}</button></div>`;
      }).join('')}</div>`);
  }
  actions.sell = (v) => {
    const [id, n] = v.split(':');
    const got = L.sell(S, id, +n);
    save(); pazar(); SFX.play('para'); toast(`${T('Satıldı')} ${I('altin')}+${got}`);
  };

  function row(kind, key, def) {
    const have = kind === 'b' ? S.b[key] : S.t[key];
    const cost = kind === 'b' ? L.buildCost(S, key) : L.toolCost(S, key);
    const why = L.blocked(S, kind, key);
    const price = cost ? Object.entries(cost).map(([k, v]) => {
      const mine = k === 'altin' ? S.altin : S.depo[k] || 0;
      return `<span class="chip ${mine >= v ? 'ok' : 'no'}">${I(k)}${v}</span>`;
    }).join('') : '';
    const pips = Array.from({ length: L.MAX }, (_, i) => `<i class="${i < have ? 'on' : ''}"></i>`).join('');
    const label = T(!cost ? 'Tamam' : why && why !== 'Malzeme eksik' ? why : have ? 'Büyüt' : 'Kur');
    return `<div class="card build ${why ? '' : 'ready'}" data-row="${key}"><canvas class="thumb" data-kind="${kind}" data-key="${key}" data-lv="${have}"></canvas>
      <div class="grow"><b>${T(def.ad)}</b><span class="pips" aria-label="${T('Seviye {0} / {1}', have, L.MAX)}">${pips}</span><small>${T(def.not)}</small></div>
      <div class="foot"><div class="chips">${price}</div><button class="${why ? '' : 'gold'}" data-a="make" data-v="${kind}:${key}" ${why ? 'disabled' : ''}>${label}</button></div></div>`;
  }
  function insa(focus) {
    const old = main.querySelector('.build') ? main.querySelector('.scroll').scrollTop : 0;
    page('insa', `<div class="scroll"><h2>${T('Binalar')}</h2>${Object.entries(L.BUILDINGS).map(([k, d]) => row('b', k, d)).join('')}
      <h2>${T('Aletler')}</h2>${Object.entries(L.TOOLS).map(([k, d]) => row('t', k, d)).join('')}</div>`);
    main.querySelectorAll('canvas.thumb').forEach((cv) => ART.icon(cv, cv.dataset.kind, cv.dataset.key, +cv.dataset.lv));
    const box = main.querySelector('.scroll');
    box.scrollTop = old;
    if (typeof focus === 'string' && L.BUILDINGS[focus]) {
      const card = box.querySelector(`[data-row="${focus}"]`);
      card.scrollIntoView({ block: 'center' }); card.classList.add('focus');
    }
  }
  actions.make = (v) => {
    const [kind, key] = v.split(':');
    const before = L.title(S);
    if (!L.make(S, kind, key)) return;
    save(); insa(); SFX.play('insa');
    main.querySelector(`[data-row="${key}"]`).classList.add('built');
    toast(L.title(S) !== before ? T('Artık bir {0}!', T(L.title(S)).toLocaleLowerCase(I18N.lang)) : T('Hazır!'));
  };

  const pages = { koy, pazar, insa: () => insa() };
  window.__test = { get state() { return S; }, set state(v) { S = v; save(); koy(); } };
  addEventListener('resize', () => { if (app.dataset.tab === 'koy') koy(); });
  koy();
})();
