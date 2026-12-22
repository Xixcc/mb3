(function () {
  const L = LOGIC, KEY = 'yurtkur-v1';
  const $ = (id) => document.getElementById(id);
  const main = $('main'), nav = $('nav'), top_ = $('top');
  let S = L.newState();
  try { const raw = localStorage.getItem(KEY); if (raw) S = Object.assign(S, JSON.parse(raw)); } catch (e) { /* kayıt yok */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* gizli mod */ } };

  let world = null, raf = 0, toastTimer;
  function toast(msg) {
    $('toast').textContent = msg; $('toast').classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $('toast').classList.remove('on'), 2200);
  }

  const header = () => {
    top_.innerHTML = `<span>${L.title(S)} · 👥 ${L.population(S)}</span><span>🪙 ${S.altin}</span>` +
      Object.entries(L.ITEMS).map(([id, it]) => `<span>${it.icon}${S.depo[id] || 0}</span>`).join('');
  };
  const TABS = [['koy', '🏘 Köy'], ['pazar', '🪙 Sat'], ['insa', '🔨 İnşa']];
  function stop() {
    if (world) { world.stop(); world = null; }
    cancelAnimationFrame(raf);
  }
  function page(tab, html) {
    stop(); header();
    nav.innerHTML = TABS.map(([id, ad]) => `<button data-a="go" data-v="${id}" class="${id === tab ? 'on' : ''}">${ad}</button>`).join('');
    main.innerHTML = html;
  }

  const actions = { go: (v) => pages[v]() };
  $('app').addEventListener('click', (e) => {
    const b = e.target.closest('[data-a]');
    if (b && !b.disabled && actions[b.dataset.a]) actions[b.dataset.a](b.dataset.v);
  });

  function paintVillage() {
    const cv = $('village'), c = cv.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = cv.clientWidth * dpr; cv.height = cv.clientHeight * dpr;
    const k = cv.width / 360;
    raf = requestAnimationFrame(function frame(now) {
      c.setTransform(k, 0, 0, k, 0, 0);
      ART.village(c, 360, 300, S, now / 1000);
      raf = requestAnimationFrame(frame);
    });
  }

  // Sıradaki adımı oyuncuya söyler
  function hint() {
    if (S.b.ev === 0) return (S.depo.odun || 0) >= 6 ? 'Odunun yeter: İnşa’ya git ve kulübeni kur.' : 'Ormana git, ağaç kes. Kulübe için 6 odun gerekli.';
    if (L.title(S) === 'Şehir') return 'Tebrikler, bir şehir kurdun! Geliştirmeye devam edebilirsin.';
    if (!L.areaOpen(S, 1)) return 'Evini büyüt: Derin Orman’da daha değerli avlar var.';
    return 'Odun ve av sat, binalar kur, şehrini büyüt.';
  }

  function koy() {
    page('koy', `<canvas id="village" aria-label="Köyün"></canvas><p><b>${L.title(S)}</b> · ${hint()}</p>
      <div class="areas">${L.AREAS.map((a, i) => {
        const open = L.areaOpen(S, i);
        const need = Object.entries(a.need).map(([k, v]) => `${L.BUILDINGS[k].ad} ${v}`).join(', ');
        return `<button data-a="area" data-v="${i}" class="${i === S.area ? 'on' : ''}" ${open ? '' : 'disabled'}>${a.ad}<br><small>${open ? '' : '🔒 ' + need}</small></button>`;
      }).join('')}</div>
      <div class="spacer"></div><button class="main" data-a="trip">🪓 Yola çık</button>`);
    paintVillage();
  }
  actions.area = (v) => { S.area = +v; save(); koy(); };

  actions.trip = () => {
    stop(); nav.innerHTML = ''; $('toast').classList.remove('on');
    main.innerHTML = '<b id="trip"></b><canvas id="world" aria-label="Orman"></canvas><button class="main" data-a="home">🏠 Köye dön</button>';
    world = createWorld($('world'), S, {
      hud(hp, max, n, cap) { $('trip').textContent = `❤ ${Math.ceil(hp)}/${max} · 🎒 ${n}/${cap} · ${L.AREAS[S.area].ad}`; },
      message: toast,
      done({ bag, seconds, dead }) {
        const made = L.returnHome(S, bag, seconds);
        save(); koy();
        const list = (o) => Object.entries(o).filter(([, n]) => n).map(([id, n]) => `${n} ${L.ITEMS[id].icon}`).join(' ');
        toast(dead ? `Yaralandın! Yükün yarısı kaldı: ${list(bag) || 'hiç'}` : `Depoya: ${list(bag) || 'boş'}${list(made) ? ` · Köyden: ${list(made)}` : ''}`);
      },
    });
    window.__test.world = world;
  };
  actions.home = () => world && world.leave();

  function pazar() {
    page('pazar', `<h2>Pazar</h2><p>Fiyatlar seferden sefere değişir. Bir maldan çok satarsan ucuzlar. İnşaat için malzeme ayırmayı unutma.</p>
      ${Object.entries(L.ITEMS).map(([id, it]) => {
        const n = S.depo[id] || 0, m = S.market[id] || 1;
        return `<div class="card"><span class="ico">${it.icon}</span><div class="grow"><b>${it.ad} × ${n}</b><small>${L.price(S, id)} 🪙 · ${m > 1.08 ? '▲ pahalı' : m < 0.92 ? '▼ ucuz' : '• normal'}</small></div>
          <button data-a="sell" data-v="${id}:5" ${n ? '' : 'disabled'}>5 sat</button><button data-a="sell" data-v="${id}:999" ${n ? '' : 'disabled'}>Hepsi</button></div>`;
      }).join('')}`);
  }
  actions.sell = (v) => { const [id, n] = v.split(':'); toast(`+${L.sell(S, id, +n)} 🪙`); save(); pazar(); };

  function row(kind, key, def) {
    const have = kind === 'b' ? S.b[key] : S.t[key];
    const cost = kind === 'b' ? L.buildCost(S, key) : L.toolCost(S, key);
    const why = L.blocked(S, kind, key);
    const price = cost ? Object.entries(cost).map(([k, v]) => {
      const mine = k === 'altin' ? S.altin : S.depo[k] || 0;
      return `<b style="color:${mine >= v ? '#4d7a22' : '#b0432f'}">${v} ${k === 'altin' ? '🪙' : L.ITEMS[k].icon}</b>`;
    }).join(' ') : '';
    return `<div class="card"><canvas class="thumb" data-kind="${kind}" data-key="${key}" data-lv="${have}"></canvas><div class="grow"><b>${def.ad} · ${have}/${L.MAX}</b><small>${def.not}</small><small>${price}</small></div>
      <button data-a="make" data-v="${kind}:${key}" ${why ? 'disabled' : ''}>${why && why !== 'Malzeme eksik' ? why : have ? 'Büyüt' : 'Kur'}</button></div>`;
  }
  function insa() {
    const scroll = main.querySelector('.card') ? main.scrollTop : 0;
    page('insa', `<h2>Binalar</h2>${Object.entries(L.BUILDINGS).map(([k, d]) => row('b', k, d)).join('')}
      <h2>Aletler</h2>${Object.entries(L.TOOLS).map(([k, d]) => row('t', k, d)).join('')}`);
    main.querySelectorAll('canvas.thumb').forEach((cv) => ART.icon(cv, cv.dataset.kind, cv.dataset.key, +cv.dataset.lv));
    main.scrollTop = scroll;
  }
  actions.make = (v) => {
    const [kind, key] = v.split(':');
    const before = L.title(S);
    if (!L.make(S, kind, key)) return;
    save(); insa();
    toast(L.title(S) !== before ? `Artık bir ${L.title(S).toLocaleLowerCase('tr')}!` : 'Hazır!');
  };

  const pages = { koy, pazar, insa };
  window.__test = { get state() { return S; }, set state(v) { S = v; save(); koy(); } };
  koy();
})();
