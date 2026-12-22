// Ekonomi ve gacha kuralları. Ekrandan bağımsız; Node ile test edilir.
(function (root) {
  const D = typeof module !== 'undefined' ? require('./data.js') : root.DATA;
  const byId = Object.fromEntries(D.CHARS.map((c) => [c.id, c]));
  const PITY_EPIC = 10;
  const PITY_LEGEND = 40;

  function newState() {
    return {
      v: 1, ageBand: null, stars: 150, gems: 120, dust: 0,
      owned: { kivil: true }, equipped: 'kivil',
      pity: { epic: 0, legend: 0 }, vitrin: [], vitrinNo: 0,
      xp: 0, premium: false, claimed: {}, best: 0,
      daily: { day: '', runs: 0, meters: 0, stars: 0, claimed: {} },
      spend: { month: '', total: 0, limit: 500, log: [] },
    };
  }

  const pick = (list, rnd) => list[Math.floor(rnd() * list.length)];
  const poolOf = (rarity) => D.CHARS.filter((c) => c.rarity === rarity && c.id !== 'kivil');

  function grant(s, id) {
    const c = byId[id];
    if (s.owned[id]) {
      const dust = D.RARITY[c.rarity].dust;
      s.dust += dust;
      return { id, dup: true, dust };
    }
    s.owned[id] = true;
    return { id, dup: false, dust: 0 };
  }

  // ÜCRETSİZ kapsül: yalnızca oynayarak kazanılan yıldızla açılır.
  function openCapsule(s, rnd = Math.random) {
    if (s.stars < D.CAPSULE_PRICE) return null;
    s.stars -= D.CAPSULE_PRICE;
    s.pity.epic++;
    s.pity.legend++;
    let rarity;
    if (s.pity.legend >= PITY_LEGEND) rarity = 'legend';
    else {
      let r = rnd() * 100;
      rarity = Object.keys(D.RARITY).find((k) => (r -= D.RARITY[k].odds) < 0) || 'common';
      if (s.pity.epic >= PITY_EPIC && (rarity === 'common' || rarity === 'rare')) rarity = 'epic';
    }
    if (rarity === 'epic' || rarity === 'legend') s.pity.epic = 0;
    if (rarity === 'legend') s.pity.legend = 0;
    return grant(s, pick(poolOf(rarity), rnd).id);
  }

  // AÇIK VİTRİN: 10 parçalık kutu önceden dizilir, sıradaki parça ödemeden önce görünür.
  function fillVitrin(s, rnd = Math.random) {
    if (s.vitrin.length) return;
    const ids = [];
    for (const [rarity, n] of [['common', 5], ['rare', 3], ['epic', 1], ['legend', 1]]) {
      const pool = poolOf(rarity);
      for (let i = 0; i < n; i++) {
        const left = pool.filter((c) => !ids.includes(c.id));
        ids.push(pick(left.length ? left : pool, rnd).id);
      }
    }
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    s.vitrin = ids;
    s.vitrinNo++;
  }

  function buyVitrin(s) {
    if (!s.vitrin.length || s.gems < D.VITRIN_PRICE) return null;
    s.gems -= D.VITRIN_PRICE;
    return grant(s, s.vitrin.shift());
  }

  function craft(s, id) {
    const cost = D.RARITY[byId[id].rarity].craft;
    if (s.owned[id] || s.dust < cost) return false;
    s.dust -= cost;
    s.owned[id] = true;
    return true;
  }

  // Gerçek para: yaş grubu ve aylık harcama sınırı burada denetlenir.
  function checkPurchase(s, tl, month) {
    if (s.ageBand === 'child') return { ok: false, reason: '13 yaş altında satın alma kapalıdır.' };
    if (s.spend.month !== month) { s.spend.month = month; s.spend.total = 0; }
    if (s.spend.total + tl > s.spend.limit + 1e-9)
      return { ok: false, reason: `Aylık harcama sınırın (${s.spend.limit} TL) aşılıyor.` };
    return { ok: true, needsParent: s.ageBand === 'teen' };
  }

  function recordPurchase(s, tl, what, month, date) {
    s.spend.month = month;
    s.spend.total = Math.round((s.spend.total + tl) * 100) / 100;
    s.spend.log.unshift({ date, what, tl });
    s.spend.log.length = Math.min(s.spend.log.length, 50);
  }

  const MISSIONS = [
    { id: 'runs', ad: '3 tur oyna', goal: 3, gems: 10 },
    { id: 'meters', ad: 'Toplam 150 m tırman', goal: 150, gems: 15 },
    { id: 'stars', ad: '40 yıldız topla', goal: 40, gems: 15 },
  ];

  function rollDay(s, day) {
    if (s.daily.day !== day) s.daily = { day, runs: 0, meters: 0, stars: 0, claimed: {} };
  }

  function finishRun(s, meters, stars, day) {
    rollDay(s, day);
    s.stars += stars;
    s.best = Math.max(s.best, meters);
    s.xp += meters + stars;
    s.daily.runs++;
    s.daily.meters += meters;
    s.daily.stars += stars;
  }

  function claimMission(s, id) {
    const m = MISSIONS.find((x) => x.id === id);
    if (!m || s.daily.claimed[id] || s.daily[id] < m.goal) return false;
    s.daily.claimed[id] = true;
    s.gems += m.gems;
    return true;
  }

  const passLevel = (s) => Math.min(D.PASS.length, Math.floor(s.xp / D.XP_PER_LEVEL));

  function claimPass(s, level, track) {
    const key = `${track}${level}`;
    const row = D.PASS[level - 1];
    if (!row || s.claimed[key] || passLevel(s) < level || (track === 'premium' && !s.premium)) return null;
    s.claimed[key] = true;
    const r = row[track];
    if (r.gems) s.gems += r.gems;
    if (r.dust) s.dust += r.dust;
    if (r.char) grant(s, r.char);
    return r;
  }

  const api = { newState, openCapsule, fillVitrin, buyVitrin, craft, checkPurchase, recordPurchase,
    finishRun, rollDay, claimMission, claimPass, passLevel, grant, byId, MISSIONS, PITY_EPIC, PITY_LEGEND };
  if (typeof module !== 'undefined') module.exports = api; else root.LOGIC = api;
})(this);
