// Arayüz simgeleri: hepsi elle çizilmiş SVG, emoji kullanılmaz.
(function (root) {
  const S = 'stroke="#33200f" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
  const PATHS = {
    odun: `<path d="M7 11h15v11H7z" fill="#a9713d" ${S}/><ellipse cx="22" cy="16.5" rx="5" ry="5.5" fill="#e8bd80" ${S}/><ellipse cx="22" cy="16.5" rx="2" ry="2.3" fill="none" stroke="#a9713d" stroke-width="1.6"/><ellipse cx="7" cy="16.5" rx="3.5" ry="5.5" fill="#8a5a2e" ${S}/><path d="M11 15h5M12 19h4" stroke="#7a4a24" stroke-width="1.6"/>`,
    tas: `<path d="M4 24l3-10 8-6 8 3 5 9-3 5H8z" fill="#9aa4ad" ${S}/><path d="M7 14l8-6 3 8-8 3z" fill="#c9d2da"/><path d="M18 16l5-5 5 9-6 2z" fill="#7d8790"/>`,
    et: `<path d="M13 8c6-5 17 0 14 8-2 7-10 8-14 5s-6-8 0-13z" fill="#d9634a" ${S}/><ellipse cx="20" cy="14" rx="4" ry="3.5" fill="#f6b9a0"/><path d="M12 20l-5 5" stroke="#33200f" stroke-width="6" stroke-linecap="round"/><path d="M12 20l-5 5" stroke="#fff4dc" stroke-width="3" stroke-linecap="round"/><circle cx="6" cy="23" r="2.6" fill="#fff4dc" ${S}/><circle cx="9" cy="27" r="2.6" fill="#fff4dc" ${S}/>`,
    deri: `<path d="M9 5l4 4h6l4-4 4 6-4 3v7l4 5-6 2-5-4-5 4-6-2 4-5v-7L5 11z" fill="#c98a4c" ${S}/><path d="M13 13h6M12 18h8" stroke="#8a5a2e" stroke-width="1.8" stroke-linecap="round"/>`,
    altin: `<circle cx="16" cy="16" r="12" fill="#ffbe2e" ${S}/><circle cx="16" cy="16" r="7.5" fill="#ffd96b" stroke="#c4830c" stroke-width="1.8"/><path d="M16 11l1.6 3.4 3.4 1.6-3.4 1.6L16 21l-1.6-3.4L11 16l3.4-1.6z" fill="#c4830c"/>`,
    can: `<path d="M16 27C4 19 3 12 7 8c3-3 7-2 9 2 2-4 6-5 9-2 4 4 3 11-9 19z" fill="#e5533c" ${S}/><path d="M9 11c1-2 3-2 4-1" stroke="#ffb3a4" stroke-width="2" fill="none" stroke-linecap="round"/>`,
    canta: `<path d="M11 10c0-7 10-7 10 0" fill="none" ${S}/><rect x="6" y="9" width="20" height="19" rx="6" fill="#a9713d" ${S}/><path d="M6 15c5 4 15 4 20 0" fill="none" ${S}/><rect x="12" y="19" width="8" height="6" rx="2" fill="#e8bd80" ${S}/>`,
    nufus: `<circle cx="12" cy="11" r="5" fill="#efc195" ${S}/><path d="M3 27c0-12 18-12 18 0z" fill="#e5533c" ${S}/><circle cx="23" cy="13" r="4" fill="#efc195" ${S}/><path d="M19 27c1-10 11-10 11 0z" fill="#4a78b8" ${S}/>`,
    koy: `<path d="M5 15L16 5l11 10v12H5z" fill="#f0c98a" ${S}/><path d="M2 16L16 3l14 13" fill="none" stroke="#33200f" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M2 16L16 3l14 13" fill="none" stroke="#e5533c" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M13 27v-8h6v8z" fill="#8a5a2e" ${S}/>`,
    pazar: `<circle cx="12" cy="20" r="8" fill="#ffd96b" ${S}/><circle cx="20" cy="13" r="9" fill="#ffbe2e" ${S}/><circle cx="20" cy="13" r="4" fill="none" stroke="#c4830c" stroke-width="2"/>`,
    insa: `<path d="M7 27l12-13" stroke="#33200f" stroke-width="7" stroke-linecap="round"/><path d="M7 27l12-13" stroke="#c8905a" stroke-width="3.4" stroke-linecap="round"/><path d="M13 8l6-5 11 11-5 5-4-3-3 2-4-5 2-2z" fill="#c9d2da" ${S}/>`,
    balta: `<path d="M7 28L21 9" stroke="#33200f" stroke-width="7" stroke-linecap="round"/><path d="M7 28L21 9" stroke="#c8905a" stroke-width="3.4" stroke-linecap="round"/><path d="M15 6l8-3c6 3 8 9 6 14l-7-3z" fill="#dfe6ec" ${S}/>`,
    ses: `<path d="M5 12h6l8-7v22l-8-7H5z" fill="#ffd96b" ${S}/><path d="M23 11c3 3 3 7 0 10M26 7c5 5 5 13 0 18" fill="none" ${S}/>`,
    sessiz: `<path d="M5 12h6l8-7v22l-8-7H5z" fill="#cbbd9c" ${S}/><path d="M22 12l8 8M30 12l-8 8" stroke="#e5533c" stroke-width="3" stroke-linecap="round"/>`,
    atil: `<path d="M17 3L6 18h8l-2 11 13-17h-8z" fill="#ffd96b" ${S}/>`,
    kilit: `<path d="M10 15V11c0-8 12-8 12 0v4" fill="none" stroke="#33200f" stroke-width="5"/><path d="M10 15V11c0-8 12-8 12 0v4" fill="none" stroke="#c9d2da" stroke-width="2"/><rect x="6" y="14" width="20" height="15" rx="4" fill="#ffbe2e" ${S}/><circle cx="16" cy="21" r="2.5" fill="#33200f"/>`,
  };
  const svg = (name) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="64" height="64">${PATHS[name]}</svg>`;
  const cache = {};
  root.ICON = {
    html: (name) => `<img class="i" alt="" src="data:image/svg+xml,${encodeURIComponent(svg(name))}">`,
    img(name) {
      if (!cache[name]) { cache[name] = new Image(); cache[name].src = `data:image/svg+xml,${encodeURIComponent(svg(name))}`; }
      return cache[name];
    },
  };
})(this);
