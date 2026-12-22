(function () {
  const D = DATA, L = LOGIC, KEY = 'fener-nobeti-v1';
  const $ = (id) => document.getElementById(id);
  const screen = $('screen');
  let S = L.newState();
  try { const raw = localStorage.getItem(KEY); if (raw) S = Object.assign(S, JSON.parse(raw)); } catch (e) { /* kayıt yoksa sıfırdan */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* gizli mod */ } };
  const today = () => new Date().toLocaleDateString('sv-SE');
  const month = () => today().slice(0, 7);
  const tl = (n) => n.toFixed(2).replace('.', ',') + ' TL';

  const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  let toastTimer;
  function toast(msg) {
    const t = $('toast');
    t.textContent = msg; t.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('on'), 2200);
  }

  const game = GAME.createGame($('c'), {
    hud(secs, stars, level, hp, progress) {
      $('h-time').textContent = clock(secs);
      $('h-hp').textContent = '♥'.repeat(Math.max(0, Math.min(6, hp)));
      $('h-stars').textContent = '★ ' + stars;
      $('h-level').textContent = 'Sv ' + level;
      $('h-bar').style.width = Math.min(100, progress * 100) + '%';
    },
    levelUp(choices) {
      show(`<h2>Işık güçlendi</h2>${choices.map((u) => `<div class="row"><button data-a="pick" data-v="${u.id}">${u.ad} · ${u.not}</button></div>`).join('')}`,
        { pick(id) { screen.innerHTML = ''; game.choose(id); } });
    },
    message: toast,
    over: showOver,
  });

  // Tek şablon yardımcı: butonlar data-a niteliğiyle bağlanır
  let actions = {};
  function show(html, acts, full) {
    screen.innerHTML = `<div class="panel${full ? ' full' : ''}">${html}</div>`;
    actions = acts || {};
  }
  screen.addEventListener('click', (e) => {
    const b = e.target.closest('[data-a]');
    if (b && !b.disabled && actions[b.dataset.a]) actions[b.dataset.a](b.dataset.v);
  });

  const wallet = () => `<div class="wallet"><span>★ ${S.stars} yıldız</span><span>💎 ${S.gems} elmas</span><span>✨ ${S.dust} toz</span></div>`;
  const page = (title, body, acts) => show(
    `<h2>${title}</h2>${wallet()}<div class="body">${body}</div><div class="row"><button data-a="home">Geri</button></div>`,
    Object.assign({ home }, acts), true);

  function icons() {
    screen.querySelectorAll('canvas[data-c]').forEach((cv) => {
      cv.width = cv.height = 88;
      GAME.drawChar(cv.getContext('2d'), 44, 50, 26, L.byId[cv.dataset.c], 0);
    });
  }
  const charCard = (c, sub, extra = '') =>
    `<div class="card ${c.rarity}"><canvas data-c="${c.id}"></canvas><div class="grow"><b>${c.ad}</b><small>${D.RARITY[c.rarity].ad} · ${sub}</small></div>${extra}</div>`;

  function ageGate() {
    show(`<h2>Hoş geldin</h2><p>Sana uygun ayarları açabilmemiz için yaş grubunu seç. Yalnızca grup bilgisi bu cihazda saklanır; doğum tarihi istemiyoruz.</p>
      <div class="row"><button data-a="age" data-v="child">13 altı</button><button data-a="age" data-v="teen">13–17</button><button data-a="age" data-v="adult">18+</button></div>`,
    { age(v) { S.ageBand = v; save(); home(); } });
  }

  function home() {
    game.stop(); $('hud').hidden = true;
    if (!S.ageBand) return ageGate();
    L.rollDay(S, today());
    const c = L.byId[S.equipped];
    show(`<h1>Fener Nöbeti</h1><p>En iyi: ${clock(S.best)} · Fenerin: ${c.ad}</p>${wallet()}
      <button class="main" data-a="play">Nöbete başla</button>
      <div class="row"><button data-a="gacha">Kapsül</button><button data-a="vitrin">Vitrin</button><button data-a="coll">Fenerler</button></div>
      <div class="row"><button data-a="tasks">Görev</button><button data-a="pass">Sezon</button><button data-a="shop">Mağaza</button></div>
      <div class="row"><button data-a="info">Oranlar ve haklar</button></div>`,
    { play, gacha, vitrin, coll, tasks, pass, shop, info });
  }

  function play() {
    screen.innerHTML = ''; $('hud').hidden = false; banked = false;
    game.start(L.byId[S.equipped]);
  }

  $('pause').addEventListener('click', () => {
    if (!game.run || game.run.over) return;
    game.pause(true);
    show('<h2>Duraklatıldı</h2><button class="main" data-a="go">Devam</button><div class="row"><button data-a="quit">Turu bitir</button></div>',
      { go() { screen.innerHTML = ''; game.pause(false); }, quit() { end(game.result()); home(); } });
  });

  let banked = false;
  function end(r) {
    if (banked) return;
    banked = true;
    L.finishRun(S, r.seconds, r.stars, today()); save();
  }

  function showOver(r) {
    banked = false;
    const canAd = r.canRevive && S.ageBand !== 'child';
    show(`<h2>${clock(r.seconds)} dayandın</h2><p>★ ${r.stars} yıldız topladın.</p>
      ${canAd ? '<button class="main" data-a="ad">Reklam izle, devam et</button>' : ''}
      <div class="row"><button data-a="again">Tekrar</button><button data-a="menu">Menü</button></div>`,
    {
      ad() {
        show('<div class="test">TEST: burada ödüllü reklam oynayacak (SDK henüz bağlı değil).</div><button class="main" data-a="done">Reklamı bitir</button>',
          { done() { screen.innerHTML = ''; game.revive(); } });
      },
      again() { end(r); play(); },
      menu() { end(r); home(); },
    });
  }

  function reveal(res, back) {
    const c = L.byId[res.id];
    page(res.dup ? 'Zaten vardı' : 'Yeni fener!', charCard(c, res.dup ? `+${res.dust} toz oldu` : c.not) +
      '<div class="row"><button class="main" data-a="back">Tamam</button></div>', { back });
    icons();
  }

  function gacha() {
    page('Yıldız Kapsülü', `<p>Yalnızca <b>oynayarak kazanılan yıldızla</b> açılır. Yıldız parayla veya elmasla alınamaz.</p>
      <p>${Object.values(D.RARITY).map((r) => `${r.ad} %${r.odds}`).join(' · ')}<br>
      Garanti: en geç ${L.PITY_EPIC - S.pity.epic} açılışta Destansı+, ${L.PITY_LEGEND - S.pity.legend} açılışta Efsane.</p>
      <button class="main" data-a="open" ${S.stars < D.CAPSULE_PRICE ? 'disabled' : ''}>Aç · ★ ${D.CAPSULE_PRICE}</button>`,
    { open() { const r = L.openCapsule(S); if (r) { save(); reveal(r, gacha); } } });
  }

  function vitrin() {
    L.fillVitrin(S); save();
    const [next, ...rest] = S.vitrin;
    const c = L.byId[next];
    const state = (id) => (S.owned[id] ? `sende var → ${D.RARITY[L.byId[id].rarity].dust} toz` : L.byId[id].not);
    const queue = rest.map((id, i) => charCard(L.byId[id], `${i + 2}. sırada · ${state(id)}`)).join('');
    page(`Açık Vitrin #${S.vitrinNo}`, `<p>Şans yok: <b>kutunun tamamını ve sırasını ödemeden önce görürsün.</b></p>
      <h3>Sıradaki</h3>${charCard(c, state(next))}
      <button class="main" data-a="buy" ${S.gems < D.VITRIN_PRICE ? 'disabled' : ''}>${c.ad} al · 💎 ${D.VITRIN_PRICE}</button>
      <h3>Sonra gelecekler (${rest.length}), bu sırayla</h3>${queue || '<p>Bu son parça.</p>'}`,
    { buy() { const r = L.buyVitrin(S); if (r) { save(); reveal(r, vitrin); } } });
    icons();
  }

  function coll() {
    page('Fenerler', D.CHARS.map((c) => {
      const cost = D.RARITY[c.rarity].craft;
      const btn = S.equipped === c.id ? '<button disabled>Seçili</button>'
        : S.owned[c.id] ? `<button data-a="eq" data-v="${c.id}">Seç</button>`
        : `<button data-a="craft" data-v="${c.id}" ${S.dust < cost ? 'disabled' : ''}>✨ ${cost}</button>`;
      return charCard(c, c.not, btn);
    }).join(''), {
      eq(id) { S.equipped = id; save(); coll(); },
      craft(id) { if (L.craft(S, id)) { save(); coll(); } },
    });
    icons();
  }

  function tasks() {
    L.rollDay(S, today());
    page('Günlük görevler', L.MISSIONS.map((m) => {
      const have = Math.min(m.goal, S.daily[m.id] || 0), done = S.daily.claimed[m.id];
      return `<div class="card"><div class="grow"><b>${m.ad}</b><small>${have}/${m.goal} · 💎 ${m.gems}</small></div>
        <button data-a="claim" data-v="${m.id}" ${done || have < m.goal ? 'disabled' : ''}>${done ? 'Alındı' : 'Al'}</button></div>`;
    }).join(''), { claim(id) { if (L.claimMission(S, id)) { save(); tasks(); } } });
  }

  const reward = (r) => (r.gems ? `💎 ${r.gems}` : r.dust ? `✨ ${r.dust}` : L.byId[r.char].ad);
  function pass() {
    const lv = L.passLevel(S);
    const btn = (row, track) => {
      const done = S.claimed[track + row.level];
      const locked = row.level > lv || (track === 'premium' && !S.premium);
      return `<button data-a="claim" data-v="${track}:${row.level}" ${done || locked ? 'disabled' : ''}>${done ? '✓' : reward(row[track])}</button>`;
    };
    page(`Sezon Yolu · seviye ${lv}`, `<p>Tüm ödüller önceden görünür. Soldaki ücretsiz, sağdaki premium.</p>
      ${S.premium ? '' : `<button class="main" data-a="buy">Premium yolu aç · ${tl(D.PASS_PRICE)}</button>`}
      ${D.PASS.map((row) => `<div class="card"><div class="grow"><b>Seviye ${row.level}</b></div>${btn(row, 'free')}${btn(row, 'premium')}</div>`).join('')}`,
    {
      claim(v) { const [t, n] = v.split(':'); if (L.claimPass(S, +n, t)) { save(); pass(); } },
      buy() { purchase(D.PASS_PRICE, 'Sezon Yolu Premium', () => { S.premium = true; }, pass); },
    });
  }

  function shop() {
    page('Mağaza', `<div class="test">TEST SÜRÜMÜ: hiçbir gerçek ödeme alınmaz.</div>
      ${D.GEM_PACKS.map((p) => `<div class="card"><div class="grow"><b>💎 ${p.gems} elmas</b><small>Açık Vitrin ve süs için</small></div><button data-a="buy" data-v="${p.id}">${tl(p.tl)}</button></div>`).join('')}
      <h3>Harcama kontrolü</h3><p>Bu ay: ${tl(S.spend.month === month() ? S.spend.total : 0)} / sınır ${S.spend.limit} TL</p>
      <div class="row">${[0, 250, 500, 1000].map((n) => `<button data-a="limit" data-v="${n}" ${S.spend.limit === n ? 'disabled' : ''}>${n}</button>`).join('')}</div>
      <h3>Satın alma geçmişi</h3>${S.spend.log.map((x) => `<p>${x.date} · ${x.what} · ${tl(x.tl)}</p>`).join('') || '<p>Henüz yok.</p>'}`,
    {
      buy(id) { const p = D.GEM_PACKS.find((x) => x.id === id); purchase(p.tl, `${p.gems} elmas`, () => { S.gems += p.gems; }, shop); },
      limit(n) {
        if (S.ageBand !== 'adult' && +n > S.spend.limit) return toast('Sınırı yükseltmek için veli gerekir.');
        S.spend.limit = +n; save(); shop();
      },
    });
  }

  function purchase(price, what, give, back) {
    const chk = L.checkPurchase(S, price, month());
    if (!chk.ok) return toast(chk.reason);
    page('Satın alma onayı', `<div class="test">TEST: ödeme simülasyonu, para çekilmez.</div>
      <p><b>${what}</b> · ${tl(price)} (KDV dahil)</p>
      <p>Dijital içerik hemen teslim edilir; teslimden sonra cayma hakkı kullanılamaz. Onaylayarak bunu kabul edersin.</p>
      ${chk.needsParent ? '<p><b>18 yaş altı:</b> bu alışveriş için veli onayı gerekir.</p>' : ''}
      <button class="main" data-a="ok">${chk.needsParent ? 'Velim onaylıyor (test)' : 'Onaylıyorum'}</button>`,
    { ok() { give(); L.recordPurchase(S, price, what, month(), today()); save(); toast('Teslim edildi'); back(); } });
  }

  function info() {
    page('Oranlar ve haklar', `<h3>Yıldız Kapsülü oranları</h3>
      ${Object.entries(D.RARITY).map(([k, r]) => {
        const pool = D.CHARS.filter((c) => c.rarity === k && c.id !== 'kivil');
        return `<p><b>${r.ad} %${r.odds}</b>: ${pool.map((c) => `${c.ad} %${(r.odds / pool.length).toFixed(2)}`).join(', ')}</p>`;
      }).join('')}
      <p>Oranlar garanti (pity) devreye girmeden önceki taban oranlardır.</p>
      <h3>İlkelerimiz</h3><p>Parayla şans satılmaz. Eşya paraya çevrilemez, takas edilemez, devredilemez. Parayla alınan her fener oynayarak da kazanılabilir.</p>
      <h3>Verilerin</h3><p>Test sürümü veriyi yalnızca bu cihazda tutar, hiçbir yere göndermez.</p>
      <div class="row"><button data-a="reset">Kaydı sil</button></div>`,
    { reset() { S = L.newState(); save(); home(); } });
  }

  window.__test = { game, get state() { return S; } };
  home();
})();
