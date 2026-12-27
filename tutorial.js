// Tino Airport · il tutorial animato e i disegni delle schede (27/12)
// Nove schede, ognuna con una scena disegnata che si muove da sola: perché si gioca, dove si tocca e perché, le tappe a terra,
// la pazienza, prenotare in anticipo, le monete, il negozio, il secondo aeroporto (l'Isola), i trucchi.
// Si apre da sola la prima volta che si gioca e si ritrova nel «?». Le scene sono SVG con animazioni CSS: i tempi di ogni scena
// sono scritti qui in secondi (t) e diventano percentuali dei fotogrammi chiave.

let EN = false, ICONE = {}, MONETA = '', chiudiCb = null, primaVolta = false, qui = 0, montato = false;
const tr = (it, en) => EN ? en : it;
const $ = id => document.getElementById(id);

/* ---------------- lo stile: schede, scene, disegni delle finestre ---------------- */
const STILE = `
#tutorial{position:fixed;inset:0;z-index:30;background:rgba(43,42,40,.45);display:grid;place-items:center;padding:max(14px,env(safe-area-inset-top)) max(14px,env(safe-area-inset-right)) max(14px,env(safe-area-inset-bottom)) max(14px,env(safe-area-inset-left))}
#tutorial[hidden]{display:none}
#tutorial .carta{max-width:580px}
#tutorial .t-corpo{display:flex;flex-direction:column;gap:12px}
#tutorial .scena{width:100%;aspect-ratio:320/190;border-radius:18px;overflow:hidden;background:#bfe2a3;box-shadow:inset 0 0 0 2px rgba(0,0,0,.05);flex:none}
#tutorial .scena svg{display:block;width:100%;height:100%}
#tutorial .scena{touch-action:pan-y}
#tutorial svg text{font-family:var(--ui);font-weight:700}
#tutorial .t-testo p{margin:0 0 8px;font-size:16px;line-height:1.45}
#tutorial .t-testo ul{margin:0 0 6px;padding-left:20px}
#tutorial .t-testo li{margin:0 0 6px;font-size:15.5px;line-height:1.4}
#tutorial .chips{display:flex;flex-wrap:wrap;gap:6px;margin:2px 0 6px}
#tutorial .chips span{display:inline-flex;align-items:center;gap:5px;background:#fff;border-radius:99px;padding:5px 11px 5px 6px;font-size:13.5px;font-weight:600;box-shadow:0 1px 3px rgba(0,0,0,.1)}
#tutorial .chips svg{width:19px;height:19px;flex:none}
#tutorial .puntini{display:flex;justify-content:center;gap:7px;margin:4px 0 2px}
#tutorial .puntini button{width:10px;height:10px;padding:0;border-radius:99px;background:#e2dacb;transition:width .25s,background .25s}
#tutorial .puntini button.si{background:#f2b632;width:24px}
#tutorial .t-bottoni{display:flex;gap:10px;justify-content:space-between;margin-top:8px}
#tutorial #t-avanti{margin-left:auto}
#tutorial .passo{flex:none;font:700 13px/1 var(--ui);color:#a8740c;background:#fff3cc;border-radius:99px;padding:6px 10px}
#tutorial button#t-avanti.ultimo{background:#f2b632;color:#2b2a28;animation:t-invita 1s ease-in-out infinite alternate}
@keyframes t-invita{from{box-shadow:0 0 0 0 rgba(242,182,50,0)}to{box-shadow:0 0 0 6px rgba(242,182,50,.35)}}
@media (max-height:520px) and (orientation:landscape){
  #tutorial{padding:max(8px,env(safe-area-inset-top)) max(8px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(8px,env(safe-area-inset-left))}
  #tutorial .carta{max-width:860px}
  #tutorial .t-corpo{display:grid;grid-template-columns:minmax(0,1.08fr) minmax(0,1fr);gap:14px;align-items:start}
  #tutorial .t-testo p,#tutorial .t-testo li{font-size:14px;line-height:1.38}
}
/* le scene: tutto quello che si muove gira all'infinito */
#tutorial .scena *{animation-iteration-count:infinite}
#tutorial .fb{transform-box:fill-box;transform-origin:center}
#tutorial .salta{animation:t-salta .8s ease-in-out infinite alternate}
@keyframes t-salta{from{transform:translateY(0)}to{transform:translateY(-4px)}}
#tutorial .dondola{animation:t-dondola 2.2s ease-in-out infinite}
@keyframes t-dondola{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
#tutorial .nuvola{animation:t-nuvola 14s linear infinite}
@keyframes t-nuvola{from{transform:translateX(-40px)}to{transform:translateX(40px)}}
#tutorial .pulsa{animation:t-pulsa .9s ease-in-out infinite alternate}
@keyframes t-pulsa{from{transform:scale(1)}to{transform:scale(1.13)}}
#tutorial .gira{animation:t-gira 6s linear infinite}
@keyframes t-gira{to{transform:rotate(360deg)}}
#tutorial .formiche{animation:t-formiche 1s linear infinite}
@keyframes t-formiche{to{stroke-dashoffset:-18}}
/* i disegni in testa alle finestre */
.disegno{flex:none;width:58px;height:58px;display:block}
.disegno svg{width:100%;height:100%;display:block;overflow:visible}
.disegno .fb{transform-box:fill-box;transform-origin:center}
.disegno .bob{animation:d-bob 2.4s ease-in-out infinite}
@keyframes d-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-2.5px)}}
.disegno .ruota{animation:t-gira 7s linear infinite}
.disegno .zeta{animation:d-zeta 2.4s ease-in-out infinite;opacity:0}
.disegno .zeta.z2{animation-delay:1.2s}
@keyframes d-zeta{0%{transform:translate(0,0) scale(.6);opacity:0}30%{opacity:1}100%{transform:translate(7px,-12px) scale(1.1);opacity:0}}
.disegno .stella{animation:d-stella 2.4s ease-in-out infinite}
.disegno .stella.s2{animation-delay:.25s}.disegno .stella.s3{animation-delay:.5s}
@keyframes d-stella{0%,100%{transform:scale(1)}20%{transform:scale(1.35)}40%{transform:scale(1)}}
.disegno .moneta-s{animation:d-moneta 1.6s ease-in-out infinite}
.disegno .moneta-s.m2{animation-delay:.5s}
@keyframes d-moneta{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
.disegno .saluta{animation:d-saluta 1.4s ease-in-out infinite}
@keyframes d-saluta{0%,100%{transform:rotate(0)}50%{transform:rotate(-9deg)}}
.disegno .sole{animation:t-gira 12s linear infinite}
@media (max-height:500px){.disegno{width:42px;height:42px}}
`;
const stile = document.createElement('style'); stile.textContent = STILE; document.head.appendChild(stile);

/* ---------------- i pezzi da disegnare ---------------- */
// l'aeroplanino visto di fronte, con la testa al centro (0,0): la faccia cambia con l'umore
function faccia(u) {
  const occhi = u === 'felice' || u === 'dorme'
    ? `<path d="M-6.8 -1.6q2.4-3 4.8 0M2 -1.6q2.4-3 4.8 0" stroke="#2b2a28" stroke-width="1.6" fill="none" stroke-linecap="round" transform="${u === 'dorme' ? 'scale(1,-1) translate(0,2.6)' : ''}"/>`
    : `<ellipse cx="-4.2" cy="-2" rx="3.1" ry="3.7" fill="#fff"/><ellipse cx="4.2" cy="-2" rx="3.1" ry="3.7" fill="#fff"/>
       <circle cx="-3.8" cy="${u === 'arrabbiato' ? -1.2 : -1.6}" r="1.8" fill="#2b2a28"/><circle cx="4.6" cy="${u === 'arrabbiato' ? -1.2 : -1.6}" r="1.8" fill="#2b2a28"/>
       <circle cx="-3.2" cy="-2.3" r=".62" fill="#fff"/><circle cx="5.2" cy="-2.3" r=".62" fill="#fff"/>`;
  const palpebre = u === 'arrabbiato' ? '<path d="M-7.6 -6.2 L-1 -3.6 L-1 -6.4 Z M7.6 -6.2 L1 -3.6 L1 -6.4 Z" fill="currentColor"/>' : '';
  const ciglia = u === 'arrabbiato' ? '<path d="M-7.8 -7.4l6 2.4M7.8 -7.4l-6 2.4" stroke="#2b2a28" stroke-width="1.7" stroke-linecap="round"/>'
    : u === 'impaziente' ? '<path d="M-7.2 -6.2l5-1.6M7.2 -6.2l-5-1.6" stroke="#2b2a28" stroke-width="1.4" stroke-linecap="round"/>'
    : '<path d="M-6.6 -7.4q2.2-1.3 4.4 0M2.2 -7.4q2.2-1.3 4.4 0" stroke="#2b2a28" stroke-width="1.25" fill="none" stroke-linecap="round"/>';
  const bocca = {
    contento: '<path d="M-3.6 3.8q3.6 3.6 7.2 0" stroke="#2b2a28" stroke-width="1.6" fill="none" stroke-linecap="round"/>',
    felice: '<path d="M-4.2 3.2h8.4a4.2 4.2 0 0 1-8.4 0z" fill="#5b2b2e"/><path d="M-2.4 6.4a2.6 1.6 0 0 1 4.8 0a3.8 3.8 0 0 1-4.8 0z" fill="#ef8b95"/>',
    dorme: '<ellipse cx="0" cy="5" rx="1.6" ry="1.2" fill="#5b2b2e"/>',
    aspetta: '<path d="M-2.8 5h5.6" stroke="#2b2a28" stroke-width="1.6" stroke-linecap="round"/>',
    impaziente: '<path d="M-3.4 5.6q1.7-1.4 3.4 0t3.4 0" stroke="#2b2a28" stroke-width="1.5" fill="none" stroke-linecap="round"/>',
    arrabbiato: '<path d="M-3.8 7q3.8-3.6 7.6 0" stroke="#2b2a28" stroke-width="1.7" fill="none" stroke-linecap="round"/>'
  }[u] || '';
  const rosse = u === 'arrabbiato' ? '.95' : '.7';
  return `${occhi}${palpebre}${ciglia}<circle cx="-7.8" cy="2.6" r="2" fill="#f08f8f" opacity="${rosse}"/><circle cx="7.8" cy="2.6" r="2" fill="#f08f8f" opacity="${rosse}"/>${bocca}`;
}
function aereo(c = '#f2c94c', u = 'contento', { facce = null, barre = '' } = {}) {
  return `<path d="M-2.8 -9.5L-1.7 -21h3.4l1.1 11.5z" fill="#efe9dd" stroke="#d6ccbb" stroke-width=".8"/><path d="M-1.6 -20.6h3.2l.5 4.2h-4.2z" fill="${c}"/>
    <rect x="-25" y="-1.6" width="50" height="7.6" rx="3.8" fill="#efe9dd" stroke="#d6ccbb" stroke-width=".8"/>${barre}
    <circle cx="-6" cy="12.6" r="2.3" fill="#2b2a28"/><circle cx="6" cy="12.6" r="2.3" fill="#2b2a28"/>
    <circle r="11.6" fill="${c}" color="${c}"/><ellipse cy="9" rx="7" ry="2" fill="#000" opacity=".07"/>
    <g color="${c}">${facce || faccia(u)}</g>`;
}
// la manina che tocca: la punta del dito è in (0,0)
const FORME_MANO = '<rect x="-3.6" y="0" width="7.2" height="20" rx="3.6"/><rect x="2.6" y="9" width="6.6" height="13" rx="3.3"/><rect x="8.6" y="11" width="6.2" height="11.5" rx="3.1"/><rect x="14" y="13.5" width="5.4" height="9.5" rx="2.7"/><rect x="-3.6" y="15.5" width="23" height="16.5" rx="7"/><rect x="-11.5" y="17" width="6.5" height="12.5" rx="3.25" transform="rotate(-38 -8 23)"/>';
export const MANO = `<g transform="rotate(-16) scale(.95)"><g fill="#2b2a28" stroke="#2b2a28" stroke-width="3.2" stroke-linejoin="round">${FORME_MANO}</g><g fill="#fff">${FORME_MANO}</g><path d="M2.9 21.5v-5.2M8.9 22v-4.6M14.4 22.5v-3.6" stroke="#d8cfbf" stroke-width="1.1" stroke-linecap="round"/></g>`;
// un'icona del gioco (24×24) dentro la scena, centrata in (x,y)
const ico = (k, x, y, s = 15) => (ICONE[k] || '').replace('<svg ', `<svg x="${x - s / 2}" y="${y - s / 2}" width="${s}" height="${s}" `);
const segnalino = (cls = '') => `<g class="salta"><path d="M-4.5 -9.5h9l-4.5 7.5z" fill="#fff"/><circle cy="-19" r="10" fill="#f2b632" stroke="#fff" stroke-width="2.2"/><path d="M0 -24.4v9M-3.6 -19l3.6 3.8 3.6-3.8" stroke="#fff" stroke-width="2.3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
const spunta = cls => `<g class="${cls} fb"><circle r="9.5" fill="#fff" stroke="#e5dccb"/><path d="M-4.4 .2l2.9 2.9 5.6-5.8" stroke="#3a9c74" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
const omino = (c = '#5d6b78') => `<circle cy="-5.6" r="2.3" fill="${c}"/><rect x="-2.3" y="-3" width="4.6" height="6.4" rx="2.1" fill="${c}"/>`;
const moneta = (r = 6) => `<circle r="${r}" fill="#f2b632" stroke="#c98a12" stroke-width="${r / 5}"/><path d="M${-r * .43} ${-r * .45}h${r * .86}M0 ${-r * .45}v${r * .97}M${-r * .28} ${-r * .07}h${r * .56}M${-r * .28} ${r * .2}h${r * .56}" stroke="#9a6608" stroke-width="${r * .18}" fill="none" stroke-linecap="round"/>`;   // il TinEuro: una T con le due lineette
const stella = (r = 9, c = '#f2b632') => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; d += (i ? 'L' : 'M') + (q * Math.cos(a)).toFixed(2) + ' ' + (q * Math.sin(a)).toFixed(2); } return `<path d="${d}Z" fill="${c}" stroke="#d99a1c" stroke-width="1" stroke-linejoin="round"/>`; };
const terminal = (x, y, w, h, piani = 1) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#ece5d6" stroke="#d3c8b5"/><rect x="${x}" y="${y}" width="${w}" height="5" rx="2" fill="#d9cbb3"/>` +
  Array.from({ length: Math.floor((w - 8) / 12) }, (_, i) => `<rect x="${x + 6 + i * 12}" y="${y + 10}" width="8" height="${Math.max(5, h - 17)}" rx="1.5" fill="#9fc8de"/>`).join('');
const piazzola = (x, y, w = 56, h = 42) => `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="6" fill="#d7d4cc"/>`;
const anello = (x, y, r = 14, c = '#f2b632') => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .62}" fill="none" stroke="${c}" stroke-width="2.4"/>`;
const via = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#a3a6ab"/>`;
const pista = (x, y, w, h = 18, n = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#8d9096"/>` +
  Array.from({ length: Math.floor((w - 30) / 18) }, (_, i) => `<rect x="${x + 18 + i * 18}" y="${y + h / 2 - 1}" width="9" height="2" fill="#fff" opacity=".9"/>`).join('') +
  `<path d="M${x + 4} ${y + 3}v${h - 6}M${x + 7} ${y + 3}v${h - 6}M${x + w - 4} ${y + 3}v${h - 6}M${x + w - 7} ${y + 3}v${h - 6}" stroke="#fff" stroke-width="1.6"/>` +
  (n ? `<g transform="translate(${x + 14} ${y - 8})"><rect x="-6" y="-6" width="12" height="11" rx="2" fill="#2b2a28"/><text y="3" font-size="9" text-anchor="middle" fill="#f2c94c">${n}</text></g>` : '');
const pompa = (x, y) => `<g transform="translate(${x} ${y})"><rect x="-6" y="-14" width="12" height="18" rx="2.5" fill="#e0606f"/><rect x="-4" y="-11" width="8" height="5" rx="1" fill="#fff"/><path d="M6 -8q6 1 5 10" stroke="#2b2a28" stroke-width="1.4" fill="none"/></g>`;
const fumetto = (icone, y = -33) => { const w = icone.length * 17 + 7; return `<g transform="translate(0 ${y})"><rect x="${-w / 2}" y="-10" width="${w}" height="20" rx="10" fill="#fff" stroke="#e5ddd0" stroke-width=".8"/><path d="M-4 9.4l4 5 4-5z" fill="#fff"/>${icone.map(([k, cls], i) => `<g class="${cls || ''} fb">${ico(k, (i - (icone.length - 1) / 2) * 17, 0, 14)}</g>`).join('')}</g>`; };
const alone = cls => `<ellipse class="${cls}" cx="0" cy="2" rx="27" ry="17" fill="none" stroke="#f2b632" stroke-width="2.6" opacity="0"/>`;
const cielo = (h = 100) => `<defs><linearGradient id="t-cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe0ef"/><stop offset="1" stop-color="#e6f4f9"/></linearGradient></defs><rect width="320" height="${h}" fill="url(#t-cielo)"/><rect y="${h}" width="320" height="${190 - h}" fill="#bfe2a3"/>`;
const nuvola = (x, y, s = 1) => `<g class="nuvola"><g transform="translate(${x} ${y}) scale(${s})" fill="#fff" opacity=".95"><circle r="8"/><circle cx="9" cy="2" r="6.5"/><circle cx="-9" cy="2.5" r="6"/><rect x="-15" y="2" width="30" height="7" rx="3.5"/></g></g>`;

/* ---------------- i tempi: da secondi a fotogrammi chiave ---------------- */
// passi: [[t, ...valori], ...] in secondi, in ordine; f(...valori) dà le proprietà CSS
const kf = (nome, dur, passi, f) => `@keyframes ${nome}{` + passi.map(([t, ...v]) => `${Math.min(100, Math.max(0, 100 * t / dur)).toFixed(2)}%{${f(...v)}}`).join('') + '}';
const muovi = (nome, dur, passi) => kf(nome, dur, passi, (x, y, s = 1) => `transform:translate(${x}px,${y}px) scale(${s})`);
const vedi = (nome, dur, passi) => kf(nome, dur, passi, o => `opacity:${o}`);
const scala = (nome, dur, passi) => kf(nome, dur, passi, (s, o = 1) => `transform:scale(${s});opacity:${o}`);
const usa = (sel, nome, dur, ritmo = 'ease-in-out') => `#tutorial ${sel}{animation:${nome} ${dur}s ${ritmo} infinite}`;
// acceso solo fra da e a (con un attimo per accendersi e spegnersi)
const finestra = (dur, ...tratti) => { const p = [[0, 0]]; for (const [da, a] of tratti) p.push([da - .01, 0], [da + .08, 1], [a - .08, 1], [a + .01, 0]); p.push([dur, 0]); return p; };
// il «pop» di una cosa che compare a t e (se c'è «via») sparisce
const pop = (dur, t, viaT = null) => { const p = [[0, 0, 0], [t - .01, 0, 0], [t + .12, 1.25, 1], [t + .26, 1, 1]]; if (viaT) p.push([viaT, 1, 1], [viaT + .2, .4, 0]); p.push([dur, viaT ? .4 : 1, viaT ? 0 : 1]); return p; };
// la manina: percorso della punta del dito, «premi» ai tocchi, e l'onda gialla
function manina(S, dur, passi, tocchi) {
  const premi = [[0, 1]]; for (const t of tocchi) premi.push([t - .12, 1], [t, .8], [t + .16, 1]); premi.push([dur, 1]);
  const onda = [[0, .3, 0]]; for (const t of tocchi) onda.push([t - .01, .3, 0], [t + .02, .5, 1], [t + .5, 2.6, 0]); onda.push([dur, .3, 0]);
  return {
    svg: `<g class="dito"><circle class="onda fb" r="6" fill="none" stroke="#f2b632" stroke-width="2.6" opacity="0"/><g class="premi">${MANO}</g></g>`,
    css: muovi(S + '-dito', dur, passi) + usa(`.${S} .dito`, S + '-dito', dur) +
      kf(S + '-premi', dur, premi, s => `transform:scale(${s})`) + usa(`.${S} .premi`, S + '-premi', dur) +
      scala(S + '-onda', dur, onda) + usa(`.${S} .onda`, S + '-onda', dur, 'ease-out')
  };
}
const FUORI = [345, 215];   // la manina fuori dalla scena, in basso a destra

/* ---------------- le nove scene ---------------- */
const SCENE = [
  // 1 · perché si gioca: aeroplanini contenti, timbri
  () => {
    const S = 's1', D = 6;
    const aerei = [['#f2c94c', 168, 74, 1.05, 0], ['#b79ce0', 236, 46, .85, .7], ['#ee8a4e', 292, 86, .9, 1.4]];
    let svg = cielo(122) + nuvola(70, 30, 1.1) + nuvola(250, 16, .8) +
      `<g fill="#86b86a">${Array.from({ length: 18 }, (_, i) => `<circle cx="${i * 19 + 4}" cy="122" r="${7 + (i % 3) * 2}"/>`).join('')}</g>` +
      `<rect x="22" y="78" width="10" height="46" rx="3" fill="#ece5d6" stroke="#d3c8b5"/><rect x="16" y="70" width="22" height="11" rx="4" fill="#9fc8de" stroke="#d3c8b5"/>` +
      terminal(40, 98, 86, 26) + pista(140, 150, 170, 16);
    let css = '';
    aerei.forEach(([c, x, y, s, ritardo], i) => {
      svg += `<g transform="translate(${x} ${y}) scale(${s})"><g class="dondola" style="animation-delay:-${ritardo}s">${aereo(c, 'felice')}</g>` +
        `<text class="nota n${i}" x="14" y="-12" font-size="13" fill="#2b2a28" opacity="0">♪</text></g>`;
      css += kf(`${S}-nota${i}`, D, [[0, 0, 0], [.6 + i * .8, 0, 0], [.9 + i * .8, 1, -3], [2.2 + i * .8, 0, -16], [D, 0, -16]], (o, dy) => `opacity:${o};transform:translateY(${dy}px)`) + usa(`.${S} .n${i}`, `${S}-nota${i}`, D);
    });
    [[124, 26], [160, 18], [196, 26]].forEach(([x, y], i) => {
      svg += `<g transform="translate(${x} ${y})"><g class="st${i} fb">${stella(11)}</g></g>`;
      css += scala(`${S}-st${i}`, D, pop(D, .8 + i * .45, 5.5)) + usa(`.${S} .st${i}`, `${S}-st${i}`, D);
    });
    return { S, svg, css };
  },
  // 2 · tocca l'aereo, poi il segnalino sulla pista
  () => {
    const S = 's2', D = 7.2, m = manina(S, D, [[0, ...FUORI], [1.0, ...FUORI], [1.55, 214, 57], [2.3, 214, 57], [2.9, 200, 133], [3.5, 200, 133], [4.2, ...FUORI], [D, ...FUORI]], [1.7, 3.05]);
    const svg = cielo(100) + nuvola(60, 26) + nuvola(250, 18, .8) + pista(40, 142, 250, 18, '1') +
      `<g transform="translate(200 151)"><g class="segno">${segnalino()}</g></g>` +
      `<g class="aereo"><g class="vis">${alone('alone')}${aereo('#f4c542', 'contento')}<g class="fum">${fumetto([['pista']])}</g></g></g>` +
      `<g transform="translate(200 140)">${spunta('ok')}</g>` + m.svg;
    const css = muovi(`${S}-aereo`, D, [[0, 70, 52, .85], [.9, 150, 36, .85], [1.6, 210, 50, .9], [3.3, 210, 50, .9], [4.1, 125, 92, .95], [4.6, 64, 138, 1], [4.9, 74, 146, 1], [6.2, 238, 146, 1], [D, 238, 146, 1]]) +
      usa(`.${S} .aereo`, `${S}-aereo`, D) +
      vedi(`${S}-vis`, D, [[0, 0], [.25, 1], [6.8, 1], [7.0, 0], [D, 0]]) + usa(`.${S} .vis`, `${S}-vis`, D, 'linear') +
      vedi(`${S}-alone`, D, finestra(D, [1.78, 3.4])) + usa(`.${S} .alone`, `${S}-alone`, D, 'linear') +
      vedi(`${S}-fum`, D, [[0, 1], [4.8, 1], [5.0, 0], [D, 0]]) + usa(`.${S} .fum`, `${S}-fum`, D, 'linear') +
      vedi(`${S}-segno`, D, finestra(D, [2.05, 3.2])) + usa(`.${S} .segno`, `${S}-segno`, D, 'linear') +
      scala(`${S}-ok`, D, pop(D, 3.12, 4.0)) + usa(`.${S} .ok`, `${S}-ok`, D) + m.css;
    return { S, svg, css };
  },
  // 3 · a terra, le tappe in fila: gate, pompa, di nuovo il gate, poi decolla da solo
  () => {
    const S = 's3', D = 14, G = [80, 68], P = [230, 68];
    const m = manina(S, D, [[0, ...FUORI], [.4, ...FUORI], [.85, 274, 157], [1.2, 274, 157], [1.6, 80, 49], [2.0, 80, 49], [2.45, 230, 49], [2.9, 230, 49], [3.35, 80, 49], [3.75, 80, 49], [4.3, ...FUORI], [D, ...FUORI]], [1.0, 1.75, 2.65, 3.55]);
    let svg = `<rect width="320" height="190" fill="#bfe2a3"/>` + terminal(22, 8, 120, 30) +
      `<g transform="translate(80 3)"><rect x="-6" y="-2" width="12" height="9" rx="2" fill="#2b2a28"/><text y="5.6" font-size="7.5" text-anchor="middle" fill="#f2c94c">1</text></g>` +
      via(75, 80, 10, 24) + via(225, 80, 10, 24) + via(20, 98, 280, 12) + via(35, 104, 10, 50) + via(265, 104, 10, 50) +
      piazzola(...G) + piazzola(...P) + anello(...G) + anello(...P) + pompa(230, 40) + pista(28, 150, 264, 18, '1') +
      `<path d="M20 104h280" stroke="#f2c94c" stroke-width="1" stroke-dasharray="6 5"/>`;
    // i segnalini sulla prossima tappa, uno dopo l'altro
    svg += `<g transform="translate(${G[0]} ${G[1]})"><g class="sg1">${segnalino()}</g></g><g transform="translate(${P[0]} ${P[1]})"><g class="sp">${segnalino()}</g></g><g transform="translate(${G[0]} ${G[1]})"><g class="sg2">${segnalino()}</g></g>`;
    svg += `<g class="aereo"><g class="vis">${alone('alone')}${aereo('#f4c542', 'contento')}<g class="fum">${fumetto([['scendi', 'i1'], ['pieno', 'i2'], ['sali', 'i3']])}</g></g></g>`;
    svg += [0, 1, 2].map(i => `<g class="giu${i}">${omino('#4d6a8a')}</g>`).join('') + [0, 1, 2].map(i => `<g class="su${i}">${omino('#7a5a8c')}</g>`).join('');
    svg += [0, 1, 2].map(i => `<g transform="translate(${239 + i * 4} 45)"><path class="goccia g${i}" d="M0 -3c2 2.6 3 4 3 5.2a3 3 0 0 1-6 0c0-1.2 1-2.6 3-5.2z" fill="#e0483c" opacity="0"/></g>`).join('');
    svg += [[G, 'k1'], [P, 'k2'], [G, 'k3']].map(([p, c]) => `<g transform="translate(${p[0]} ${p[1] - 12})">${spunta(c)}</g>`).join('') + m.svg;
    let css = muovi(`${S}-aereo`, D, [[0, 270, 152], [4.0, 270, 152], [4.5, 270, 98], [5.4, 80, 98], [5.8, 80, 64], [7.0, 80, 64], [7.3, 80, 98], [7.9, 230, 98], [8.2, 230, 64], [9.3, 230, 64], [9.6, 230, 98], [10.2, 80, 98], [10.5, 80, 64], [11.6, 80, 64], [11.9, 80, 98], [12.3, 40, 98], [12.7, 40, 152], [13.3, 228, 152], [13.75, 335, 118, .7], [D, 335, 118, .7]]) + usa(`.${S} .aereo`, `${S}-aereo`, D) +
      vedi(`${S}-vis`, D, [[0, 0], [.3, 1], [13.6, 1], [13.75, 0], [D, 0]]) + usa(`.${S} .vis`, `${S}-vis`, D, 'linear') +
      vedi(`${S}-alone`, D, finestra(D, [1.08, 3.9])) + usa(`.${S} .alone`, `${S}-alone`, D, 'linear') +
      vedi(`${S}-fum`, D, [[0, 1], [11.5, 1], [11.7, 0], [D, 0]]) + usa(`.${S} .fum`, `${S}-fum`, D, 'linear');
    [['i1', 6.7], ['i2', 9.0], ['i3', 11.3]].forEach(([c, t]) => { css += scala(`${S}-${c}`, D, [[0, 1, 1], [t, 1, 1], [t + .12, 1.3, 1], [t + .3, 0, 0], [D - .3, 0, 0], [D, 1, 1]]) + usa(`.${S} .${c}`, `${S}-${c}`, D); });
    [['sg1', 1.12, 1.8], ['sp', 1.88, 2.7], ['sg2', 2.78, 3.62]].forEach(([c, da, a]) => { css += vedi(`${S}-${c}`, D, finestra(D, [da, a])) + usa(`.${S} .${c}`, `${S}-${c}`, D, 'linear'); });
    [['k1', 1.82], ['k2', 2.72], ['k3', 3.62]].forEach(([c, t]) => { css += scala(`${S}-${c}`, D, pop(D, t, t + .9)) + usa(`.${S} .${c}`, `${S}-${c}`, D); });
    for (let i = 0; i < 3; i++) {
      const a = 5.9 + i * .28, b = 10.6 + i * .28;
      css += muovi(`${S}-giu${i}`, D, [[0, 52, 72], [a, 52, 72], [a + .7, 32 + i * 7, 35], [D, 32 + i * 7, 35]]) + `#tutorial .${S} .giu${i}{animation:${S}-giu${i} ${D}s ease-in-out infinite,${S}-vgiu${i} ${D}s linear infinite}` + vedi(`${S}-vgiu${i}`, D, finestra(D, [a, a + .75]));
      css += muovi(`${S}-su${i}`, D, [[0, 32 + i * 7, 35], [b, 32 + i * 7, 35], [b + .7, 52, 72], [D, 52, 72]]) + `#tutorial .${S} .su${i}{animation:${S}-su${i} ${D}s ease-in-out infinite,${S}-vsu${i} ${D}s linear infinite}` + vedi(`${S}-vsu${i}`, D, finestra(D, [b, b + .75]));
      const g = 8.35 + i * .22;
      css += kf(`${S}-g${i}`, D, [[0, 0, 0], [g, 0, 0], [g + .05, 1, 0], [g + .55, 0, 12], [g + .6, 0, 0], [g + .7, 1, 0], [g + 1.2, 0, 12], [D, 0, 12]], (o, dy) => `opacity:${o};transform:translate(0,${dy}px)`) + `#tutorial .${S} .g${i}{animation:${S}-g${i} ${D}s linear infinite}`;
    }
    return { S, svg, css: css + m.css };
  },
  // 4 · la pazienza: la barretta sull'ala si accorcia; arrivare a un posto ne ridà un bel pezzo
  () => {
    const S = 's4', D = 8.4;
    const barra = (lato) => `<g transform="translate(${lato * 18} 2.2)"><rect x="-6.2" y="-2.4" width="12.4" height="4.8" rx="1" fill="#fff"/><rect x="-5.6" y="-1.8" width="11.2" height="3.6" fill="#34322f"/><rect class="pz ${lato < 0 ? 'sx' : 'dx'}" x="-5.6" y="-1.8" width="11.2" height="3.6"/></g>`;
    const facce = ['contento', 'aspetta', 'impaziente', 'arrabbiato', 'aspetta'].map((u, i) => `<g class="f${i}">${faccia(u)}</g>`).join('');
    const svg = `<rect width="320" height="190" fill="#bfe2a3"/>` +
      `<g class="anello">${piazzola(0, 0, 120, 44)}${anello(0, 0, 40)}</g>` +
      `<g transform="translate(160 92) scale(3)"><g class="corpo">${aereo('#f4c542', 'contento', { facce, barre: barra(-1) + barra(1) })}` +
      `<path class="sudore" d="M12.6 -6.5c1.4 1.9 2.1 3 2.1 3.9a2.1 2.1 0 0 1-4.2 0c0-.9.7-2 2.1-3.9z" fill="#8fd3f4" opacity="0"/></g></g>` +
      `<text class="piu" x="246" y="70" font-size="17" fill="#3a9c74" opacity="0">+20%</text>` +
      [[214, 86], [236, 78], [226, 100]].map(([x, y], i) => `<g transform="translate(${x} ${y})"><g class="sc${i} fb">${stella(4.5, '#ffe27a')}</g></g>`).join('') +
      `<g transform="translate(28 160)"><rect x="-12" y="-12" width="24" height="24" rx="6" fill="#4f8fd0"/><path d="M-3.4 7V-7h4.6a4.2 4.2 0 0 1 0 8.4h-4.6" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><text x="18" y="5" font-size="11" fill="#2b2a28">${tr('più piano', 'slower')}</text></g>`;
    const larg = [[0, 1, '#43b96a'], [1.5, .72, '#8fcd45'], [2.6, .5, '#f2c22e'], [3.6, .3, '#f08a3a'], [4.45, .12, '#e5484d'], [4.6, .12, '#e5484d'], [4.85, .32, '#f08a3a'], [7.4, .27, '#f08a3a'], [D, .27, '#f08a3a']];
    let css = kf(`${S}-pz`, D, larg, (k, c) => `transform:scaleX(${k});fill:${c}`) +
      `#tutorial .${S} .pz{transform-box:fill-box;animation:${S}-pz ${D}s ease-in-out infinite}#tutorial .${S} .pz.sx{transform-origin:right center}#tutorial .${S} .pz.dx{transform-origin:left center}` +
      usa(`.${S} .corpo`, `${S}-vis`, D, 'linear') + vedi(`${S}-vis`, D, [[0, 0], [.3, 1], [7.7, 1], [8.0, 0], [D, 0]]);
    [[0, 0, 1.8], [1, 1.8, 3.0], [2, 3.0, 3.9], [3, 3.9, 4.7], [4, 4.7, D]].forEach(([i, a, b]) => {
      const p = i === 0 ? [[0, 1], [b - .01, 1], [b, 0], [D, 0]] : [[0, 0], [a - .01, 0], [a, 1], [b - .01, 1], [b, b >= D ? 1 : 0], [D, b >= D ? 1 : 0]];
      css += vedi(`${S}-f${i}`, D, p) + usa(`.${S} .f${i}`, `${S}-f${i}`, D, 'linear');
    });
    css += vedi(`${S}-sud`, D, finestra(D, [3.0, 4.7])) + usa(`.${S} .sudore`, `${S}-sud`, D, 'linear') +
      kf(`${S}-anello`, D, [[0, -80, 0], [3.9, -80, 0], [4.55, 160, 1], [7.7, 160, 1], [8.0, 160, 0], [D, -80, 0]], (x, o) => `transform:translate(${x}px,128px);opacity:${o}`) + usa(`.${S} .anello`, `${S}-anello`, D) +
      kf(`${S}-piu`, D, [[0, 0, 0], [4.6, 0, 0], [4.75, 1, 0], [5.9, 1, -10], [6.4, 0, -14], [D, 0, -14]], (o, dy) => `opacity:${o};transform:translateY(${dy}px)`) + usa(`.${S} .piu`, `${S}-piu`, D);
    for (let i = 0; i < 3; i++) css += scala(`${S}-sc${i}`, D, pop(D, 4.65 + i * .1, 5.6)) + usa(`.${S} .sc${i}`, `${S}-sc${i}`, D);
    return { S, svg, css };
  },
  // 5 · prenotare un posto occupato: il tuo aspetta il suo turno (nella piazzola), poi ci va
  () => {
    const S = 's5', D = 9.6, G = [160, 68];
    const m = manina(S, D, [[0, ...FUORI], [.5, ...FUORI], [.95, 272, 150], [1.5, 272, 150], [2.05, 160, 49], [2.5, 160, 49], [3.0, ...FUORI], [D, ...FUORI]], [1.1, 2.2]);
    const svg = `<rect width="320" height="190" fill="#bfe2a3"/>` + terminal(90, 8, 140, 30) + via(155, 80, 10, 24) + via(0, 98, 320, 12) + via(263, 104, 10, 26) +
      piazzola(...G) + anello(...G) + `<rect x="238" y="128" width="60" height="38" rx="6" fill="#d7d4cc"/>` + anello(268, 147, 15, '#4f8fd0') +
      `<g transform="translate(296 132)"><rect x="-7" y="-7" width="14" height="14" rx="3.5" fill="#4f8fd0"/><path d="M-2 4V-4h2.7a2.4 2.4 0 0 1 0 4.8H-2" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>` +
      `<g class="a"><g class="va">${aereo('#b79ce0', 'contento')}</g></g>` +
      `<g transform="translate(${G[0]} ${G[1]})"><g class="segno">${segnalino()}</g></g>` +
      `<g class="b"><g class="vb">${alone('alone')}${aereo('#f4c542', 'aspetta')}<g class="fum">${fumetto([['scendi']])}</g>` +
      `<g class="clessidra" transform="translate(22 -33)"><circle r="8.5" fill="#fff" stroke="#e5ddd0"/><path d="M-3.4 -4.6h6.8M-3.4 4.6h6.8M-2.6 -4.6c0 3 5.2 3 5.2 4.6s-5.2 1.6-5.2 4.6M2.6 -4.6c0 3-5.2 3-5.2 4.6" stroke="#2b2a28" stroke-width="1.2" fill="none" stroke-linecap="round"/></g></g></g>` +
      `<g class="turno"><rect x="-58" y="-11" width="116" height="20" rx="10" fill="#2b2a28" opacity=".85"/><text y="3.5" font-size="10.5" text-anchor="middle" fill="#fff">${tr('aspetta il suo turno', 'waits for its turn')}</text></g>` +
      `<g transform="translate(${G[0]} ${G[1] - 19})">${spunta('ok')}</g>` +
      [0, 1, 2].map(i => `<g class="giu${i}">${omino('#4d6a8a')}</g>`).join('') + m.svg;
    let css = muovi(`${S}-a`, D, [[0, 160, 63], [4.0, 160, 63], [4.4, 160, 98], [5.3, -40, 98], [D, -40, 98]]) + usa(`.${S} .a`, `${S}-a`, D) +
      vedi(`${S}-va`, D, [[0, 0], [.3, 1], [5.2, 1], [5.3, 0], [D, 0]]) + usa(`.${S} .va`, `${S}-va`, D, 'linear') +
      muovi(`${S}-b`, D, [[0, 268, 143], [5.3, 268, 143], [5.7, 268, 98], [6.3, 160, 98], [6.7, 160, 63], [D, 160, 63]]) + usa(`.${S} .b`, `${S}-b`, D) +
      vedi(`${S}-vb`, D, [[0, 0], [.3, 1], [9.2, 1], [9.5, 0], [D, 0]]) + usa(`.${S} .vb`, `${S}-vb`, D, 'linear') +
      vedi(`${S}-alone`, D, finestra(D, [1.18, 2.4])) + usa(`.${S} .alone`, `${S}-alone`, D, 'linear') +
      vedi(`${S}-segno`, D, finestra(D, [1.25, 2.3])) + usa(`.${S} .segno`, `${S}-segno`, D, 'linear') +
      scala(`${S}-ok`, D, pop(D, 2.27, 3.2)) + usa(`.${S} .ok`, `${S}-ok`, D) +
      vedi(`${S}-cl`, D, finestra(D, [2.4, 5.4])) + usa(`.${S} .clessidra`, `${S}-cl`, D, 'linear') +
      kf(`${S}-turno`, D, [[0, 0], [2.4, 0], [2.55, 1], [5.2, 1], [5.35, 0], [D, 0]], o => `opacity:${o};transform:translate(232px,180px)`) + usa(`.${S} .turno`, `${S}-turno`, D, 'linear') +
      vedi(`${S}-fum`, D, [[0, 1], [7.6, 1], [7.8, 0], [D - .3, 0], [D, 1]]) + usa(`.${S} .fum`, `${S}-fum`, D, 'linear');
    for (let i = 0; i < 3; i++) {
      const a = 6.9 + i * .28;
      css += muovi(`${S}-giu${i}`, D, [[0, 131, 72], [a, 131, 72], [a + .7, 108 + i * 7, 35], [D, 108 + i * 7, 35]]) + `#tutorial .${S} .giu${i}{animation:${S}-giu${i} ${D}s ease-in-out infinite,${S}-vg${i} ${D}s linear infinite}` + vedi(`${S}-vg${i}`, D, finestra(D, [a, a + .75]));
    }
    return { S, svg, css: css + m.css };
  },
  // 6 · le monete: una per passeggero, poi i timbri e il premio
  () => {
    const S = 's6', D = 8.6;
    let svg = `<rect width="320" height="190" fill="#bfe2a3"/>` + terminal(188, 34, 116, 40) + via(0, 150, 320, 12) + piazzola(118, 112, 70, 50) + anello(118, 112, 18) +
      `<g transform="translate(118 106)">${aereo('#ee8a4e', 'felice')}</g>` +
      `<g transform="translate(12 10)"><rect width="84" height="26" rx="13" fill="#fff" stroke="#e5ddd0"/><g transform="translate(14 13)">${moneta(7.5)}</g>` +
      ['0', '1', '2', '3', '4', '5', '130'].map((n, i) => `<text class="c${i}" x="28" y="18" font-size="14" fill="#2b2a28" opacity="0">${n}</text>`).join('') + '</g>';
    const arrivi = [0, 1, 2, 3, 4].map(i => .5 + i * .42);
    svg += arrivi.map((_, i) => `<g class="p${i}">${omino(['#4d6a8a', '#7a5a8c', '#3a8a6a', '#a0663a', '#5d6b78'][i])}</g>`).join('');
    svg += arrivi.map((_, i) => `<g class="m${i}">${moneta(6)}</g>`).join('');
    svg += `<g class="cartellino"><rect x="-78" y="-40" width="156" height="80" rx="14" fill="#fff" stroke="#e5ddd0"/>` +
      [-34, 0, 34].map((x, i) => `<g transform="translate(${x} -14)"><g class="st${i} fb">${stella(13)}</g></g>`).join('') +
      `<text class="tre" y="14" font-size="13" text-anchor="middle" fill="#a8740c" opacity="0">${tr('3 timbri: +75', '3 stamps: +75')}</text>` +
      `<g class="premio" opacity="0"><rect x="-72" y="20" width="144" height="16" rx="8" fill="#fff3cc"/><text y="31.8" font-size="10" text-anchor="middle" fill="#a8740c">${tr('premio della giornata +50', 'day bonus +50')}</text></g></g>` +
      `<g class="mv">${moneta(6)}</g>`;
    let css = '';
    arrivi.forEach((a, i) => {
      css += muovi(`${S}-p${i}`, D, [[0, 126, 100], [a, 126, 100], [a + .9, 206, 74], [D, 206, 74]]) + `#tutorial .${S} .p${i}{animation:${S}-p${i} ${D}s ease-in-out infinite,${S}-vp${i} ${D}s linear infinite}` + vedi(`${S}-vp${i}`, D, finestra(D, [a, a + .95]));
      const t = a + .9;
      css += muovi(`${S}-m${i}`, D, [[0, 206, 66, 0], [t, 206, 66, 0], [t + .1, 206, 62, 1.2], [t + .65, 26, 23, .8], [D, 26, 23, .8]]) + `#tutorial .${S} .m${i}{animation:${S}-m${i} ${D}s ease-in-out infinite,${S}-vm${i} ${D}s linear infinite}` + vedi(`${S}-vm${i}`, D, finestra(D, [t, t + .66]));
    });
    const cambi = [0, ...arrivi.map(a => a + 1.55), 6.6, D];
    for (let i = 0; i < 7; i++) css += vedi(`${S}-c${i}`, D, i === 0 ? [[0, 1], [cambi[1] - .01, 1], [cambi[1], 0], [D, 0]] : i === 6 ? [[0, 0], [6.59, 0], [6.6, 1], [8.2, 1], [8.4, 0], [D, 0]] : [[0, 0], [cambi[i] - .01, 0], [cambi[i], 1], [cambi[i + 1] - .01, 1], [cambi[i + 1], 0], [D, 0]]) + usa(`.${S} .c${i}`, `${S}-c${i}`, D, 'linear');
    css += kf(`${S}-cart`, D, [[0, .5, 0], [4.0, .5, 0], [4.2, 1.05, 1], [4.35, 1, 1], [7.9, 1, 1], [8.2, .8, 0], [D, .5, 0]], (s, o) => `transform:translate(160px,96px) scale(${s});opacity:${o}`) + usa(`.${S} .cartellino`, `${S}-cart`, D);
    for (let i = 0; i < 3; i++) css += scala(`${S}-st${i}`, D, pop(D, 4.45 + i * .35)) + usa(`.${S} .st${i}`, `${S}-st${i}`, D);
    css += vedi(`${S}-tre`, D, finestra(D, [5.5, 8.0])) + usa(`.${S} .tre`, `${S}-tre`, D, 'linear') + vedi(`${S}-pr`, D, finestra(D, [5.9, 8.0])) + usa(`.${S} .premio`, `${S}-pr`, D, 'linear') +
      muovi(`${S}-mv`, D, [[0, 160, 120, 0], [6.0, 160, 120, 0], [6.1, 160, 120, 1.3], [6.6, 26, 23, .8], [D, 26, 23, .8]]) + `#tutorial .${S} .mv{animation:${S}-mv ${D}s ease-in-out infinite,${S}-vmv ${D}s linear infinite}` + vedi(`${S}-vmv`, D, finestra(D, [6.0, 6.62]));
    return { S, svg, css };
  },
  // 7 · il negozio: un gate in più, una pompa in più, gli abbellimenti, il terminal che cresce
  () => {
    const S = 's7', D = 10.4;
    const m = manina(S, D, [[0, ...FUORI], [.6, ...FUORI], [1.25, 295, 27], [1.8, 295, 27], [2.5, 214, 86], [2.95, 214, 86], [3.5, ...FUORI], [D, ...FUORI]], [1.42, 2.65]);
    let svg = `<rect width="320" height="190" fill="#bfe2a3"/>` + via(0, 100, 320, 12) + pista(20, 150, 280, 16) + via(59, 82, 10, 20) +
      `<g class="piano2">${terminal(24, 6, 126, 14)}</g>` + terminal(24, 18, 80, 30) + `<g class="ala">${terminal(104, 18, 46, 30)}</g>` +
      piazzola(64, 72, 44, 30) + anello(64, 72, 12) + `<g class="g2">${via(122, 82, 10, 20)}${piazzola(127, 72, 44, 30)}${anello(127, 72, 12)}</g>` +
      piazzola(222, 72, 70, 30) + pompa(212, 66) + `<g class="p2">${pompa(234, 66)}</g>` +
      `<g class="fiori">${[[16, 92], [170, 88], [186, 92], [300, 120]].map(([x, y]) => `<g transform="translate(${x} ${y})"><circle r="4" fill="#f29ab8"/><circle cx="5" cy="2" r="3.4" fill="#f6d34a"/><circle cx="-4" cy="3" r="3" fill="#ef6f7a"/></g>`).join('')}</g>` +
      `<g class="bandiere">${[268, 282].map(x => `<g transform="translate(${x} 92)"><path d="M0 0V-22" stroke="#77716a" stroke-width="1.4"/><path d="M0 -22h11l-3 4 3 4H0z" fill="${x === 268 ? '#e0606f' : '#4f8fd0'}"/></g>`).join('')}</g>` +
      `<g transform="translate(200 10)"><rect width="72" height="24" rx="12" fill="#fff" stroke="#e5ddd0"/><g transform="translate(13 12)">${moneta(7)}</g><text class="c0" x="25" y="17" font-size="13" fill="#2b2a28">250</text><text class="c1" x="25" y="17" font-size="13" fill="#2b2a28" opacity="0">50</text></g>` +
      `<g transform="translate(294 22)"><g class="pulsa fb"><circle r="14" fill="#f2b632"/><path d="M-6.4 -3.4h12.8l-1 10.4a1.5 1.5 0 0 1-1.5 1.3h-7.8a1.5 1.5 0 0 1-1.5-1.3z" fill="#2b2a28"/><path d="M-3.4 -1.6v-3.2a3.4 3.4 0 0 1 6.8 0v3.2" stroke="#2b2a28" stroke-width="1.8" fill="none" stroke-linecap="round"/></g></g>` +
      `<g class="negozio"><rect x="-84" y="-50" width="168" height="100" rx="14" fill="#fbf8f2" stroke="#e2dacb"/><text x="-70" y="-30" font-size="13" fill="#2b2a28">${tr('Negozio', 'Shop')}</text>` +
      `<g transform="translate(-62 -6)"><circle r="10" fill="#fff" stroke="#e5ddd0"/>${ico('scendi', 0, 0, 13)}</g><text x="-46" y="-2" font-size="11" fill="#2b2a28">Gate</text>` +
      `<g transform="translate(-46 4)">${[0, 1, 2].map(i => `<rect x="${i * 10}" y="0" width="7" height="7" rx="2" fill="${i === 0 ? '#2b2a28' : 'none'}" stroke="#2b2a28" stroke-width="1.2"/>`).join('')}<rect class="q2" x="10" y="0" width="7" height="7" rx="2" fill="#2b2a28" opacity="0"/></g>` +
      `<g transform="translate(54 -6)"><rect class="compra" x="-26" y="-11" width="52" height="22" rx="11" fill="#2b2a28"/><g transform="translate(-12 0)">${moneta(5.5)}</g><text x="-3" y="4" font-size="10.5" fill="#fff">200</text></g>` +
      `<g transform="translate(-62 26)"><circle r="10" fill="#fff" stroke="#e5ddd0"/>${ico('pieno', 0, 0, 13)}</g><text x="-46" y="30" font-size="11" fill="#2b2a28">${tr('Pompa', 'Fuel pump')}</text>` +
      `<g transform="translate(54 26)"><rect x="-26" y="-11" width="52" height="22" rx="11" fill="#e9e3d7"/><g transform="translate(-12 0)">${moneta(5.5)}</g><text x="-3" y="4" font-size="10.5" fill="#77716a">150</text></g></g>` +
      [[127, 60, 'b0'], [234, 50, 'b1'], [100, 90, 'b2'], [87, 8, 'b3']].map(([x, y, c]) => `<g transform="translate(${x} ${y})"><g class="${c} fb">${stella(6, '#ffe27a')}</g></g>`).join('') + m.svg;
    let css = kf(`${S}-neg`, D, [[0, .6, 0], [1.6, .6, 0], [1.78, 1.04, 1], [1.9, 1, 1], [3.2, 1, 1], [3.4, .7, 0], [D, .6, 0]], (s, o) => `transform:translate(160px,92px) scale(${s});opacity:${o}`) + usa(`.${S} .negozio`, `${S}-neg`, D) +
      vedi(`${S}-q2`, D, [[0, 0], [2.72, 0], [2.75, 1], [D, 1]]) + usa(`.${S} .q2`, `${S}-q2`, D, 'linear') +
      kf(`${S}-compra`, D, [[0, '#2b2a28'], [2.66, '#2b2a28'], [2.7, '#3a9c74'], [3.1, '#3a9c74'], [3.2, '#2b2a28'], [D, '#2b2a28']], c => `fill:${c}`) + usa(`.${S} .compra`, `${S}-compra`, D, 'linear') +
      vedi(`${S}-c0`, D, [[0, 1], [2.7, 1], [2.71, 0], [D - .1, 0], [D, 1]]) + usa(`.${S} .c0`, `${S}-c0`, D, 'linear') +
      vedi(`${S}-c1`, D, [[0, 0], [2.7, 0], [2.71, 1], [D - .1, 1], [D, 0]]) + usa(`.${S} .c1`, `${S}-c1`, D, 'linear');
    const cresce = (c, t, o = 'center') => scala(`${S}-${c}`, D, [[0, 0, 0], [t - .01, 0, 0], [t + .16, 1.12, 1], [t + .3, 1, 1], [D - .4, 1, 1], [D - .1, 1, 0], [D, 0, 0]]) + `#tutorial .${S} .${c}{transform-box:fill-box;transform-origin:${o};animation:${S}-${c} ${D}s ease-out infinite}`;
    css += cresce('ala', 3.7, 'left center') + cresce('g2', 3.8) + cresce('p2', 4.8) + cresce('fiori', 5.8) + cresce('bandiere', 6.1) + cresce('piano2', 6.9, 'center bottom');
    [['b0', 3.85], ['b1', 4.85], ['b2', 5.85], ['b3', 6.95]].forEach(([c, t]) => { css += scala(`${S}-${c}`, D, pop(D, t, t + .5)) + usa(`.${S} .${c}`, `${S}-${c}`, D); });
    return { S, svg, css: css + m.css };
  },
  // 8 · poi un secondo aeroporto, in un posto nuovo (l'Isola, che si compra con le monete)
  () => {
    const S = 's8', D = 9;
    const arco = [[1.4, 95, 48], [2.0, 132.5, 28.9], [2.6, 170, 29.5], [3.2, 207.5, 49.9], [3.8, 244, 84]];
    let svg = `<rect width="320" height="190" fill="#cfe8f2"/><path d="M0 150q80-14 160 0t160 0V190H0z" fill="#9fd0e6"/>` +
      `<rect x="8" y="40" width="148" height="138" rx="22" fill="#bfe2a3" stroke="#a9d48c" stroke-width="2"/>` + terminal(20, 50, 124, 12) + terminal(20, 60, 124, 22) +
      [42, 82, 122].map(x => piazzola(x, 98, 34, 24) + anello(x, 98, 9)).join('') + pista(20, 146, 124, 14) +
      `${[[14, 120], [150, 120]].map(([x, y]) => `<g transform="translate(${x} ${y})"><circle r="3.6" fill="#f29ab8"/><circle cx="4" cy="2" r="3" fill="#f6d34a"/></g>`).join('')}` +
      `<g transform="translate(140 84)"><path d="M0 0V-18" stroke="#77716a" stroke-width="1.2"/><path d="M0 -18h9l-2.4 3.2L9 -11.6H0z" fill="#e0606f"/></g>` +
      `<g transform="translate(82 26)"><g class="badge fb"><rect x="-50" y="-11" width="100" height="22" rx="11" fill="#f2b632"/><g transform="translate(-36 0)">${stella(7, '#fff')}</g><text x="7" y="4.5" font-size="11" text-anchor="middle" fill="#2b2a28">${tr('3000 TinEuro', '3000 TinEuro')}</text></g></g>` +
      `<rect x="170" y="64" width="148" height="120" rx="30" fill="#97dde2"/><rect x="176" y="70" width="136" height="108" rx="24" fill="#f3e2b3" stroke="#dcc791" stroke-width="2"/><rect x="187" y="81" width="114" height="86" rx="14" fill="#cfe6a8"/>` +
      [[184, 104], [304, 92], [303, 140]].map(([x, y]) => `<g transform="translate(${x} ${y})"><path d="M0 12Q1 5 0 0" stroke="#a8794d" stroke-width="2" fill="none"/><path d="M0 0q-6-4-9 2M0 0q-3-6-8-5M0 0q6-4 9 2M0 0q3-6 8-5" stroke="#4fa85c" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>`).join('') +
      `<path class="formiche" d="M95 48Q170 -10 245 90" stroke="#2b2a28" stroke-width="1.6" fill="none" stroke-dasharray="5 4" opacity=".45"/>` +
      `<g transform="translate(244 118)"><g class="domanda fb"><circle r="15" fill="#fff" stroke="#e5ddd0"/><text y="6.5" font-size="19" text-anchor="middle" fill="#a8740c">?</text></g></g>` +
      `<g class="nuovo">${terminal(214, 96, 60, 20)}${piazzola(244, 132, 40, 22)}${anello(244, 132, 9)}</g><g class="np">${pista(196, 156, 100, 12)}</g>` +
      `<g class="aereo"><g class="vis">${aereo('#f4c542', 'felice')}</g></g>` +
      `<g transform="translate(246 80) rotate(-6)"><g class="nastro fb"><rect x="-48" y="-12" width="96" height="24" rx="5" fill="#e0606f"/><text y="4.5" font-size="12" text-anchor="middle" fill="#fff">${tr("l'Isola!", 'the Island!')}</text></g></g>`;
    let css = muovi(`${S}-aereo`, D, [[0, 95, 48, .7], ...arco.map(([t, x, y]) => [t, x, y, .7]), [4.3, 244, 84, .7], [D, 244, 84, .7]]) + usa(`.${S} .aereo`, `${S}-aereo`, D, 'linear') +
      vedi(`${S}-vis`, D, [[0, 0], [1.3, 0], [1.5, 1], [4.1, 1], [4.4, 0], [D, 0]]) + usa(`.${S} .vis`, `${S}-vis`, D, 'linear') +
      scala(`${S}-badge`, D, pop(D, .7, 8.5)) + usa(`.${S} .badge`, `${S}-badge`, D) +
      scala(`${S}-dom`, D, [[0, 1, 1], [3.9, 1, 1], [4.1, 1.2, 1], [4.3, 0, 0], [D - .3, 0, 0], [D, 1, 1]]) + usa(`.${S} .domanda`, `${S}-dom`, D) +
      scala(`${S}-nastro`, D, pop(D, 5.6, 8.5)) + usa(`.${S} .nastro`, `${S}-nastro`, D);
    css += scala(`${S}-nuovo`, D, [[0, 0, 0], [4.3, 0, 0], [4.5, 1.1, 1], [4.65, 1, 1], [8.5, 1, 1], [8.8, 1, 0], [D, 0, 0]]) + `#tutorial .${S} .nuovo{transform-box:fill-box;transform-origin:center bottom;animation:${S}-nuovo ${D}s ease-out infinite}` +
      kf(`${S}-np`, D, [[0, 0, 0], [4.9, 0, 0], [5.3, 1, 1], [8.5, 1, 1], [8.8, 1, 0], [D, 0, 0]], (s, o) => `transform:scaleX(${s});opacity:${o}`) + `#tutorial .${S} .np{transform-box:fill-box;transform-origin:left center;animation:${S}-np ${D}s ease-out infinite}`;
    return { S, svg, css };
  },
  // 9 · i trucchi: zoom, pausa, impostazioni, la partita che si salva da sola
  () => {
    const S = 's9', D = 6;
    const tessera = (x, y, testo) => `<rect x="${x}" y="${y}" width="145" height="80" rx="14" fill="#fff8e8" stroke="#eadfca"/><text x="${x + 72.5}" y="${y + 72}" font-size="11" text-anchor="middle" fill="#2b2a28">${testo}</text>`;
    const svg = `<rect width="320" height="190" fill="#bfe2a3"/>` +
      tessera(10, 10, tr('Zoom con due dita', 'Two-finger zoom')) + tessera(165, 10, tr('Pausa (P o Esc)', 'Pause (P or Esc)')) +
      tessera(10, 100, tr('Lingua e suoni', 'Language and sound')) + tessera(165, 100, tr('Si salva da sola', 'Saves by itself')) +
      `<g transform="translate(82 40)"><g class="zoom fb">${anello(0, 6, 12)}<g transform="scale(.55)">${aereo('#f4c542', 'contento')}</g></g></g>` +
      `<circle class="d1" r="5" fill="#fff" stroke="#2b2a28" stroke-width="1.4"/><circle class="d2" r="5" fill="#fff" stroke="#2b2a28" stroke-width="1.4"/>` +
      `<g transform="translate(237 40)"><g class="pulsa fb"><circle r="17" fill="#2b2a28"/><rect x="-7" y="-8" width="4.6" height="16" rx="1.6" fill="#fff"/><rect x="2.4" y="-8" width="4.6" height="16" rx="1.6" fill="#fff"/></g></g>` +
      `<g transform="translate(82 132)"><g class="gira"><g fill="#2b2a28">${Array.from({ length: 8 }, (_, i) => `<rect x="-3" y="-19" width="6" height="8" rx="1.5" transform="rotate(${i * 45})"/>`).join('')}<circle r="13"/></g><circle r="5" fill="#fff8e8"/></g></g>` +
      `<g transform="translate(237 130)"><g class="gira"><path d="M12 0a12 12 0 1 1-3.5-8.5" stroke="#3a9c74" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M5 -13l4 4.6-6 1.4" fill="#3a9c74"/></g><g class="ok fb"><circle r="7" fill="#3a9c74"/><path d="M-3.2 0l2.2 2.2 4.2-4.4" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g></g>`;
    const css = scala(`${S}-zoom`, D, [[0, 1], [1.5, 1.7], [3, 1.7], [4.5, 1], [D, 1]]) + usa(`.${S} .zoom`, `${S}-zoom`, D) +
      muovi(`${S}-d1`, D, [[0, 70, 52], [1.5, 50, 64], [3, 50, 64], [4.5, 70, 52], [D, 70, 52]]) + usa(`.${S} .d1`, `${S}-d1`, D) +
      muovi(`${S}-d2`, D, [[0, 96, 30], [1.5, 116, 18], [3, 116, 18], [4.5, 96, 30], [D, 96, 30]]) + usa(`.${S} .d2`, `${S}-d2`, D) +
      scala(`${S}-ok`, D, [[0, 0, 0], [2.4, 0, 0], [2.6, 1.2, 1], [2.75, 1, 1], [5.4, 1, 1], [5.6, 0, 0], [D, 0, 0]]) + usa(`.${S} .ok`, `${S}-ok`, D);
    return { S, svg, css };
  }
];

/* ---------------- i testi delle schede ---------------- */
const CHIP = {
  stelle: `<svg viewBox="-12 -12 24 24">${stella(10)}</svg>`,
  monete: `<svg viewBox="-12 -12 24 24">${moneta(10)}</svg>`,
  cresce: '<svg viewBox="0 0 24 24"><rect x="3" y="9" width="18" height="11" rx="2" fill="#ece5d6" stroke="#b9ab92"/><rect x="3" y="9" width="18" height="3" rx="1" fill="#d9cbb3"/><path d="M12 7V2M9.5 4.5 12 2l2.5 2.5" stroke="#3a9c74" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  cappello: '<svg viewBox="0 0 24 24"><rect x="7" y="4" width="10" height="11" rx="2" fill="#2b2a28"/><rect x="7" y="11" width="10" height="2.4" fill="#e0606f"/><rect x="3" y="15" width="18" height="3.4" rx="1.7" fill="#2b2a28"/></svg>',
  aeroporto: '<svg viewBox="0 0 24 24"><path d="M2.5 13.5 21 7.5c1-.3 1.6.9.8 1.5L15 14l-1.5 6.5-2.2.8.2-5.5-4.5 1.6-1.4 2.6-1.8.4.6-3.8-3-1.2z" fill="#2b2a28"/></svg>'
};
const TESTI = () => [
  [tr('Benvenuto a Tino Airport!', 'Welcome to Tino Airport!'),
    tr("<p>Sei il capo di un piccolo aeroporto di campagna. <b>Lo scopo del gioco</b>: far ripartire <b>contenti</b> tutti gli aeroplanini. Arrivano uno dopo l'altro: tu li fai atterrare, scendere i passeggeri, fare il pieno, e li rimandi in volo.</p><p>E poi, giornata dopo giornata:</p>",
      '<p>You run a small country airport. <b>The aim of the game</b>: send every little plane off <b>happy</b>. They arrive one after another: you land them, let the passengers off, refuel them and send them back into the sky.</p><p>And then, day after day:</p>') +
    `<div class="chips"><span>${CHIP.stelle}${tr('3 timbri ogni giornata', '3 stamps every day')}</span><span>${CHIP.monete}${tr('TinEuro da spendere', 'TinEuro to spend')}</span><span>${CHIP.cresce}${tr("un aeroporto che cresce", 'an airport that grows')}</span><span>${CHIP.cappello}${tr('travestimenti da collezione', 'costumes to collect')}</span><span>${CHIP.aeroporto}${tr('un nuovo aeroporto', 'a new airport')}</span></div>`],
  [tr("Tocca l'aereo, poi la pista", 'Tap the plane, then the runway'),
    tr("<p><b>1.</b> Tocca l'aeroplanino in cielo, o il suo fumetto: intorno si accende un <b>cerchio giallo</b>, vuol dire che è scelto.</p><p><b>2.</b> Sulla pista compare un <b>segnalino giallo che saltella</b>: toccalo, ed ecco il <b>✓</b>. L'aereo atterra.</p><p>Con <b>due tocchi veloci</b> sull'aereo sceglie da solo una pista libera.</p>",
      '<p><b>1.</b> Tap the little plane in the sky, or its bubble: a <b>yellow ring</b> lights up around it, which means it is selected.</p><p><b>2.</b> A <b>bouncing yellow marker</b> appears on the runway: tap it, and there is the <b>✓</b>. The plane lands.</p><p>With <b>two quick taps</b> on the plane it picks a free runway by itself.</p>')],
  [tr('A terra: le tappe in fila', 'On the ground: stops in a row'),
    tr("<p>Il <b>fumetto</b> mostra le tappe in ordine: prima il <b>gate</b> (scendono i passeggeri), poi la <b>pompa</b>, l'<b>officina</b> o il <b>lavaggio</b> se li chiede, per ultimo di nuovo il <b>gate</b> (salgono i nuovi).</p><p>Il segnalino giallo è sempre sulla <b>prossima tappa</b>: toccali <b>uno dopo l'altro</b>, l'aereo resta scelto finché non hai prenotato tutto. A fumetto vuoto va da solo a decollare.</p>",
      '<p>The <b>bubble</b> shows the stops in order: first the <b>gate</b> (passengers get off), then the <b>fuel pump</b>, the <b>workshop</b> or the <b>wash</b> if it asks for them, and last the <b>gate</b> again (new passengers board).</p><p>The yellow marker is always on the <b>next stop</b>: tap them <b>one after another</b>, and the plane stays selected until everything is booked. When the bubble is empty it goes off to take off by itself.</p>')],
  [tr('La pazienza', 'Patience'),
    tr("<p>La <b>barretta sull'ala</b> è la pazienza: si accorcia, passa dal verde al rosso, e la faccina si arrabbia.</p><p>Ogni lavoro fatto gliene ridà un po'. E quando arriva a un posto (gate, pompa, officina, lavaggio o piazzola) mentre è spazientito, ne riprende <b>un bel pezzo: +20%</b>. Nella <b>piazzola di sosta «P»</b> cala più piano. Se finisce, se ne va arrabbiato.</p>",
      '<p>The <b>bar on the wing</b> is its patience: it gets shorter, turns from green to red, and the little face gets cross.</p><p>Every job done gives a little back. And when it reaches a place (gate, pump, workshop, wash or parking spot) while impatient, it gets back <b>a good chunk: +20%</b>. In the <b>«P» parking spot</b> it drops more slowly. If it runs out, the plane leaves angry.</p>')],
  [tr('Prenota in anticipo', 'Book ahead'),
    tr("<p>Puoi prenotare un posto <b>anche se è occupato</b>: tocca il segnalino, o il posto, e il tuo aereo <b>aspetta il suo turno</b> (meglio se nella piazzola «P»), poi ci va.</p><p>Il posto che scegli tu <b>non cambia mai da solo</b>. Per scegliere un altro aereo tocca <b>proprio lui</b>, o il suo fumetto. Hai cambiato idea? Tocca di nuovo l'aereo, poi un altro posto dello stesso tipo.</p>",
      '<p>You can book a place <b>even if it is busy</b>: tap the marker, or the place, and your plane <b>waits for its turn</b> (best in the «P» parking spot), then goes.</p><p>The place you choose <b>never changes by itself</b>. To choose another plane, tap <b>right on it</b>, or on its bubble. Changed your mind? Tap the plane again, then another place of the same kind.</p>')],
  [tr('Guadagna TinEuro', 'Earn TinEuro'),
    tr('<p>Ogni <b>passeggero</b> e ogni <b>pacco</b> vale un TinEuro.</p><p>A fine giornata, più aerei contenti vuol dire più <b>timbri</b> (fino a 3): ogni timbro vale 25 TinEuro. E se superi la giornata arriva il <b>premio</b>: 50 TinEuro per il numero della giornata, con la cassa e l\'applauso.</p>',
      '<p>Every <b>passenger</b> and every <b>parcel</b> is worth a TinEuro.</p><p>At the end of the day, more happy planes means more <b>stamps</b> (up to 3): each stamp is worth 25 TinEuro. And if you pass the day, here comes the <b>bonus</b>: 50 TinEuro times the day number, with the till and the applause.</p>')],
  [tr("Fai crescere l'aeroporto", 'Grow your airport'),
    tr("<p>Con i TinEuro, nel <b>negozio</b> (il sacchetto giallo in alto) compri un gate, una pompa, un'officina, un lavaggio o una piazzola in più, <b>fino a 3</b> per tipo. Poi ogni acquisto li <b>ingrandisce</b> e li rende più veloci.</p><p>Quando c'è tutto, i TinEuro servono per <b>abbellimenti</b> e <b>travestimenti</b>. Il sacchetto <b>pulsa</b> quando puoi comprare qualcosa di utile.</p>",
      '<p>With your TinEuro, in the <b>shop</b> (the yellow bag at the top) you buy one more gate, fuel pump, workshop, wash or parking spot, <b>up to 3</b> of each. Then every purchase makes them <b>bigger</b> and faster.</p><p>Once you have everything, TinEuro go on <b>decorations</b> and <b>costumes</b>. The bag <b>pulses</b> when you can buy something useful.</p>')],
  [tr('E poi, un altro aeroporto!', 'And then, another airport!'),
    tr("<p>Con <b>3000 TinEuro</b>, nel negozio, compri <b>l'Isola</b>: un secondo aeroporto in mezzo al mare, da far crescere dal primo gate. Le giornate sono più difficili, e arriva <b>Ondina</b>, l'idrovolante. Dopo ne vengono altri due: <b>la Montagna</b>, sulla neve, e <b>la Città</b>, fra i grattacieli.</p><p>Vai e torni quando vuoi: ogni aeroporto resta come l'hai lasciato, e <b>i TinEuro sono in comune</b>.</p>",
      '<p>For <b>3000 TinEuro</b>, in the shop, you buy <b>the Island</b>: a second airport in the middle of the sea, to grow from the first gate. The days are harder, and <b>Ondina</b> the seaplane arrives. After that come two more: <b>the Mountains</b>, up in the snow, and <b>the City</b>, among the skyscrapers.</p><p>Go back and forth whenever you like: each airport stays as you left it, and <b>TinEuro are shared</b>.</p>')],
  [tr('Trucchi utili', 'Handy tips'),
    tr("<ul><li><b>Zoom</b>: allarga due dita, o due tocchi sul prato, o la lente in basso a destra (sul computer la rotellina). Se le stringi vedi il <b>panorama</b>.</li><li><b>Pausa</b> col tasto in alto (dalla tastiera: P o Esc).</li><li>Nelle <b>impostazioni</b> (la rotella): lingua, effetti e voci, musica, ricominciare.</li><li>La partita <b>si salva da sola</b>: chiudi quando vuoi e la ritrovi com'era.</li><li>Il <b>?</b> in alto riapre questo tutorial e tutte le regole.</li></ul>",
      '<ul><li><b>Zoom</b>: spread two fingers, or tap the grass twice, or use the magnifier at the bottom right (on a computer, the mouse wheel). Pinch them to see the <b>view</b>.</li><li><b>Pause</b> with the button at the top (on a keyboard: P or Esc).</li><li>In the <b>settings</b> (the cog): language, effects and voices, music, starting over.</li><li>The game <b>saves itself</b>: close it whenever you like and find it as it was.</li><li>The <b>?</b> at the top opens this tutorial and all the rules again.</li></ul>')]
];

/* ---------------- la finestra del tutorial ---------------- */
function monta() {
  if (montato) return; montato = true;
  const d = document.createElement('div'); d.id = 'tutorial'; d.hidden = true;
  d.innerHTML = `<div class="carta tut" role="dialog" aria-modal="true"><div class="testa"><span class="passo" id="t-passo"></span><h2 id="t-titolo"></h2><button class="su" id="t-salta"></button></div>
    <div class="scorre"><div class="t-corpo"><div class="scena" id="t-scena"></div><div class="t-lato"><div class="t-testo" id="t-testo"></div>
    <div class="puntini" id="t-puntini"></div><div class="t-bottoni"><button class="secondario" id="t-indietro"></button><button id="t-avanti"></button></div></div></div></div></div>
    <style id="t-css"></style>`;
  document.body.appendChild(d);
  $('t-salta').addEventListener('click', () => chiudi(false));
  $('t-indietro').addEventListener('click', () => vai(qui - 1));
  $('t-avanti').addEventListener('click', () => qui < SCENE.length - 1 ? vai(qui + 1) : chiudi(true));
  // col dito: una strisciata a destra o a sinistra cambia scheda
  let x0 = null;
  d.addEventListener('pointerdown', e => { x0 = e.clientX; });
  d.addEventListener('pointerup', e => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 60) vai(qui + (dx < 0 ? 1 : -1)); });
  window.addEventListener('keydown', e => {
    if (d.hidden) return;
    if (e.key === 'ArrowRight' || e.key === 'Enter') { e.preventDefault(); $('t-avanti').click(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); vai(qui - 1); }
    else if (e.key === 'Escape') { e.preventDefault(); chiudi(false); }
    else return;
    e.stopImmediatePropagation();
  }, true);
}
function vai(n) { if (n < 0 || n >= SCENE.length || n === qui) return; qui = n; mostra(); }
function mostra() {
  const testi = TESTI(), [titolo, testo] = testi[qui], s = SCENE[qui]();
  $('t-passo').textContent = `${qui + 1}/${SCENE.length}`;
  $('t-titolo').textContent = titolo;
  $('t-scena').innerHTML = `<svg class="${s.S}" viewBox="0 0 320 190" aria-hidden="true">${s.svg}</svg>`;
  $('t-css').textContent = s.css;
  $('t-testo').innerHTML = testo;
  $('t-puntini').innerHTML = SCENE.map((_, i) => `<button class="${i === qui ? 'si' : ''}" aria-label="${i + 1}"></button>`).join('');
  [...$('t-puntini').children].forEach((b, i) => b.addEventListener('click', () => vai(i)));
  const ultimo = qui === SCENE.length - 1;
  $('t-indietro').hidden = qui === 0;
  $('t-indietro').textContent = tr('← Indietro', '← Back');
  $('t-avanti').textContent = ultimo ? (primaVolta ? tr('Inizia a giocare!', 'Start playing!') : tr('Torna a giocare', 'Back to the game')) : tr('Avanti →', 'Next →');
  $('t-avanti').classList.toggle('ultimo', ultimo);
  $('t-salta').textContent = ultimo ? '✕' : tr('Salta ✕', 'Skip ✕');
  $('t-salta').setAttribute('aria-label', tr('Chiudi il tutorial', 'Close the tutorial'));
  const sc = document.querySelector('#tutorial .scorre'); if (sc) sc.scrollTop = 0;
}
function chiudi(finito) {
  $('tutorial').hidden = true;
  $('t-scena').innerHTML = ''; $('t-css').textContent = '';   // le animazioni si fermano
  if (chiudiCb) chiudiCb(finito);
}
export function apriTutorial(o) {
  EN = !!o.EN; ICONE = o.ICONE || {}; MONETA = o.MONETA || ''; primaVolta = !!o.primaVolta; chiudiCb = o.chiudi || null;
  monta(); qui = Math.max(0, Math.min(SCENE.length - 1, o.da || 0)); mostra(); $('tutorial').hidden = false;
}
export const tutorialAperto = () => montato && !$('tutorial').hidden;

/* ---------------- i disegni in testa alle finestre ---------------- */
export function disegnoCarta(tipo, en) {
  EN = !!en;
  const sfondo = { negozio: '#fff1c9', fine: '#fff1c9', impostazioni: '#e9e3d7', pausa: '#dfe6f3' }[tipo] || '#d7eef7';
  const umore = { pausa: 'dorme', fine: 'felice', negozio: 'felice', bentornato: 'felice' }[tipo] || 'contento';
  let dietro = '', davanti = '', corpo = 'bob';
  if (tipo === 'giorno') dietro = `<g transform="translate(17 -17)"><g class="sole">${Array.from({ length: 8 }, (_, i) => `<rect x="-1.2" y="-12" width="2.4" height="5" rx="1.2" fill="#f2b632" transform="rotate(${i * 45})"/>`).join('')}<circle r="6" fill="#f6c945"/></g></g>`;
  if (tipo === 'fine') davanti = [[-15, -20, 's1'], [0, -25, 's2'], [15, -20, 's3']].map(([x, y, c]) => `<g transform="translate(${x} ${y})"><g class="stella ${c} fb">${stella(6)}</g></g>`).join('');
  if (tipo === 'negozio') davanti = `<g transform="translate(11 14)"><path d="M-8 -5h16l-1.3 12.5a2 2 0 0 1-2 1.7h-9.4a2 2 0 0 1-2-1.7z" fill="#2b2a28"/><path d="M-4 -3v-3.4a4 4 0 0 1 8 0V-3" stroke="#2b2a28" stroke-width="2" fill="none" stroke-linecap="round"/></g><g transform="translate(-16 -16)"><g class="moneta-s">${moneta(5)}</g></g><g transform="translate(17 -18)"><g class="moneta-s m2">${moneta(4.4)}</g></g>`;
  if (tipo === 'impostazioni') dietro = `<g transform="translate(15 -14)"><g class="ruota"><g fill="#77716a">${Array.from({ length: 8 }, (_, i) => `<rect x="-2" y="-12" width="4" height="5" rx="1" transform="rotate(${i * 45})"/>`).join('')}<circle r="8.4"/></g><circle r="3.4" fill="${sfondo}"/></g></g>`;
  if (tipo === 'pausa') davanti = `<text class="zeta fb" x="10" y="-12" font-size="10" font-weight="700" fill="#4f6fa8">z</text><text class="zeta z2 fb" x="15" y="-17" font-size="8" font-weight="700" fill="#4f6fa8">z</text>`;
  if (tipo === 'aiuto') davanti = `<g transform="translate(15 -17)"><circle r="8.5" fill="#fff" stroke="#e5ddd0"/><text y="4.2" font-size="12" font-weight="800" text-anchor="middle" fill="#a8740c">?</text></g>`;
  if (tipo === 'bentornato') { corpo = 'bob'; davanti = `<g transform="translate(16 -17)"><path d="M0 4.5C-6-0.5-6.5-4.6-3.6-5.6c1.6-.6 3 .3 3.6 1.6.6-1.3 2-2.2 3.6-1.6C6.5-4.6 6-.5 0 4.5z" fill="#ef6f7a"/></g>`; }
  return `<svg viewBox="-32 -32 64 64" aria-hidden="true"><circle r="31" fill="${sfondo}"/>${dietro}<g transform="translate(0 7) scale(.95)"><g class="${corpo}${tipo === 'bentornato' ? ' saluta fb' : ''}">${aereo('#f4c542', umore)}</g></g>${davanti}</svg>`;
}
