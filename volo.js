/* Tino Airport — il video introduttivo: «il giro in elicottero» (27/12/2026).
   Non è un filmato: è il gioco vero, visto da un elicottero che ci vola dentro. Gli aeroplanini sono messi in scena apposta, ognuno
   fermo al suo posto finché non arriva la camera (attori, «tieni» e «via»), e fanno davvero quello che fanno nel gioco: atterrano,
   scaricano i passeggeri, bevono alla pompa… Chi racconta è Elio, l'elicottero.
   Si apre con ?volo (gioco.js, FILM): non legge e non tocca le partite salvate.
   Una SCENA: d = quanto dura · cam(t) = da dove si guarda e dove · testi = [quando, italiano, inglese, icona] · fatti = [quando, cosa]
   Per provarlo: ?volo&via (parte da solo) · &vel=4 (più svelto) · &posa=x,y,z,mx,my,mz (camera ferma, per le cartoline) */
const STILE = `
body.film #barra,body.film #consiglio,body.film #b-zoom,body.film #manina,body.film #spia,body.film #giorno{display:none!important}
body.film #tela{cursor:default}
#volo{position:fixed;inset:0;z-index:20;font-family:var(--ui);color:var(--ink);--sx:max(14px,env(safe-area-inset-left));--dx:max(14px,env(safe-area-inset-right));--giu:max(14px,env(safe-area-inset-bottom));--su:max(12px,env(safe-area-inset-top))}
#volo button{font:700 17px/1 var(--ui);border:0;border-radius:99px;padding:15px 26px;background:var(--ink);color:#fff;cursor:pointer;-webkit-tap-highlight-color:transparent}
#volo button:active{transform:scale(.96)}
#v-cartolina{position:absolute;inset:0;overflow:hidden;opacity:0;visibility:hidden}
#v-cartolina.si{opacity:1;visibility:visible}
#v-cartolina img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0}
#v-cartolina img.si{opacity:1;animation:vCarrello 7s linear both}
@keyframes vCarrello{from{transform:scale(1.02) translateX(1%)}to{transform:scale(1.18) translateX(-2.5%)}}
#v-nuvola{position:absolute;inset:-12%;opacity:0;pointer-events:none;background:radial-gradient(circle at 30% 40%,#fff 0 40%,rgba(255,255,255,.93) 75%),#fff}
#v-nuvola.si{animation:vNuvola 1.3s ease-in-out both}
@keyframes vNuvola{0%{opacity:0;transform:scale(1.25)}42%,60%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(1.3)}}
#v-monete{position:absolute;inset:0;overflow:hidden;pointer-events:none}
#v-monete i{position:absolute;left:0;top:0;width:26px;height:26px;margin:-13px;animation:vMoneta 1.25s ease-out both}
#v-monete svg{width:26px;height:26px;filter:drop-shadow(0 2px 3px rgba(0,0,0,.25))}
@keyframes vMoneta{0%{transform:translate(var(--x),var(--y)) scale(.2);opacity:0}18%{opacity:1;transform:translate(var(--x),calc(var(--y) - 18px)) scale(1.15)}75%{opacity:1}100%{transform:translate(calc(var(--x) + var(--g)),calc(var(--y) - 105px)) scale(.9);opacity:0}}
#v-mano{position:absolute;left:0;top:0;pointer-events:none;opacity:0;transition:opacity .25s}
#v-mano.si{opacity:1}
#v-mano svg{position:absolute;left:-19px;top:-5px;width:60px;height:60px;transform-origin:19px 5px;transform:translate(12px,16px);transition:transform .22s;filter:drop-shadow(0 3px 4px rgba(0,0,0,.35))}
#v-mano.tocca svg{transform:translate(0,0) scale(.86)}
#v-mano span{position:absolute;left:-24px;top:-24px;width:48px;height:48px;border-radius:50%;border:4px solid #f2b632;opacity:0}
#v-mano.tocca span{animation:vOnda .7s ease-out both}
@keyframes vOnda{0%{transform:scale(.3);opacity:1}100%{transform:scale(1.8);opacity:0}}
#v-segno{position:absolute;left:0;top:0;opacity:0;transition:opacity .2s;pointer-events:none}
#v-segno.si{opacity:1}
#v-segno b{position:absolute;left:-19px;top:-48px;width:38px;height:38px;border-radius:50%;display:grid;place-items:center;background:#f2b632;color:#fff;font:800 21px/1 var(--ui);box-shadow:0 0 0 3px #fff,0 3px 10px rgba(0,0,0,.35);animation:vSalta .5s ease-in-out infinite alternate}
@keyframes vSalta{to{transform:translateY(-8px)}}
#v-dice{position:absolute;left:50%;bottom:calc(var(--giu) + 10px);transform:translateX(-50%);width:min(680px,calc(100% - var(--sx) - var(--dx)));display:flex;align-items:center;gap:14px;
  background:#fff;border-radius:26px;padding:11px 20px 12px 104px;min-height:74px;box-shadow:0 8px 30px rgba(30,50,40,.24);transition:opacity .3s,transform .35s cubic-bezier(.2,1.4,.5,1)}
#v-dice.via{opacity:0;transform:translateX(-50%) translateY(26px) scale(.96);pointer-events:none}
#v-dice .elio{position:absolute;left:4px;bottom:0;width:98px;height:98px;animation:vVola 1.6s ease-in-out infinite alternate}
@keyframes vVola{from{transform:translateY(1px) rotate(-3deg)}to{transform:translateY(-6px) rotate(3deg)}}
#v-dice .elio .pala{animation:vPala .16s linear infinite alternate;transform-origin:50px 14px}
@keyframes vPala{from{transform:scaleX(1)}to{transform:scaleX(.35)}}
#v-dice p{margin:0;flex:1;font-size:18.5px;line-height:1.32;font-weight:600;text-wrap:balance}
#v-dice p.nuovo{animation:vParla .4s cubic-bezier(.2,1.5,.5,1) both}
@keyframes vParla{from{opacity:0;transform:translateY(9px)}to{opacity:1;transform:none}}
#v-dice p b{color:#b9750a}
#v-dice .che{flex:none;width:44px;height:44px;border-radius:14px;display:grid;place-items:center;background:#f3efe7;animation:vParla .5s cubic-bezier(.2,1.7,.5,1) both}
#v-dice .che svg{width:32px;height:32px}
#v-dice .che:empty{display:none}
#v-tasti{position:absolute;top:var(--su);right:var(--dx);display:flex;gap:8px;transition:opacity .3s}
#volo #v-tasti button{background:rgba(43,42,40,.72);padding:0 16px;height:38px;font-size:15px}
#volo #v-tasti button.t{width:38px;padding:0;display:grid;place-items:center}
#v-tasti svg{width:18px;height:18px}
#v-strada{position:absolute;left:0;right:0;bottom:0;height:4px;background:rgba(255,255,255,.4)}
#v-strada i{display:block;height:100%;width:100%;transform-origin:left;transform:scaleX(0);background:#f2b632}
#volo .cartello{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;text-align:center;gap:10px;padding:var(--su) var(--dx) calc(var(--giu) + 3.5vh) var(--sx);
  background:linear-gradient(180deg,rgba(255,255,255,0) 35%,rgba(255,255,255,.88) 78%);transition:opacity .45s}
#volo .cartello.via{opacity:0;pointer-events:none}
#volo .cartello h1{margin:0;font-size:clamp(34px,8.4vmin,64px);line-height:1;letter-spacing:-.03em;font-weight:800}
#volo .cartello p{margin:0 0 6px;font-size:clamp(15.5px,2.7vmin,21px);font-weight:600;color:#55504a;max-width:34em;text-wrap:balance}
#volo .cartello div{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}
#volo .cartello .oro{background:#f2b632;color:var(--ink);font-size:20px;padding:17px 34px;box-shadow:0 5px 18px rgba(200,140,20,.4);animation:vOro 1s ease-in-out infinite alternate}
@keyframes vOro{to{box-shadow:0 5px 18px rgba(200,140,20,.4),0 0 0 8px rgba(242,182,50,.28)}}
#volo .cartello .chiaro{background:rgba(255,255,255,.92);color:var(--ink)}
#v-cartolina img[data-c=citta]{object-position:50% 35%}#v-cartolina img[data-c=oasi]{object-position:18% 22%}#v-cartolina img[data-c=luna]{object-position:28% 30%}#v-cartolina img[data-c=cameretta]{object-position:53% 100%}
@media (max-aspect-ratio:1/1){#v-cartolina img[data-c=isola]{object-position:17% 50%}#v-cartolina img[data-c=montagna]{object-position:88% 50%}#v-cartolina img[data-c=citta]{object-position:73% 50%}}
#v-fine{transition-delay:.35s}
@media (max-width:560px){#v-dice{padding:12px 15px 13px 82px;gap:10px;border-radius:22px;min-height:84px}#v-dice .elio{width:80px;height:80px}#v-dice p{font-size:16.5px}#v-dice .che{width:36px;height:36px;border-radius:11px}#v-dice .che svg{width:26px;height:26px}}
@media (max-height:500px){#v-dice{min-height:52px;padding:8px 16px 8px 78px;border-radius:20px;bottom:calc(max(6px,env(safe-area-inset-bottom) - 10px) + 4px)}#v-dice .elio{width:74px;height:74px}#v-dice p{font-size:15.5px;line-height:1.25}#v-dice .che{width:34px;height:34px;border-radius:10px}#v-dice .che svg{width:25px;height:25px}
  #volo .cartello{gap:7px;padding-bottom:calc(var(--giu) + 4px)}#volo button{padding:12px 20px;font-size:15px}#volo .cartello .oro{font-size:17px;padding:13px 26px}}
@media (prefers-reduced-motion:reduce){#v-dice .elio,#volo .cartello .oro,#v-segno b{animation:none}}
`;
// Elio di faccia, per il fumetto (lo stesso del 3D: rosa, con la cuffia da aviatore)
const ELIO = `<svg class="elio" viewBox="0 0 100 100" aria-hidden="true"><g class="pala"><rect x="4" y="11" width="92" height="6" rx="3" fill="#8a857c"/></g><rect x="47" y="14" width="6" height="16" fill="#55524d"/>
<path d="M22 88h56M30 76l-4 12M70 76l4 12" stroke="#55524d" stroke-width="5" stroke-linecap="round" fill="none"/><circle cx="50" cy="56" r="29" fill="#ee6f9e" stroke="#d4527f" stroke-width="2.5"/>
<path d="M21 53a29 29 0 0 1 58 0c-9-7-49-7-58 0z" fill="#8a5a3c"/><path d="M27 47h46" stroke="#5e3b26" stroke-width="5" stroke-linecap="round"/><circle cx="38" cy="43" r="8.500" fill="#cfe8f2" stroke="#5e3b26" stroke-width="3"/><circle cx="62" cy="43" r="8.500" fill="#cfe8f2" stroke="#5e3b26" stroke-width="3"/>
<ellipse cx="39" cy="60" rx="5.600" ry="7" fill="#fff"/><ellipse cx="61" cy="60" rx="5.600" ry="7" fill="#fff"/><circle cx="40" cy="61" r="3.600" fill="#2b2a28"/><circle cx="60" cy="61" r="3.600" fill="#2b2a28"/><circle cx="41.300" cy="59.500" r="1.200" fill="#fff"/><circle cx="61.300" cy="59.500" r="1.200" fill="#fff"/>
<path d="M41 71q9 9 18 0z" fill="#6e2a33"/><ellipse cx="29" cy="69" rx="4.500" ry="3" fill="#f7a8bf"/><ellipse cx="71" cy="69" rx="4.500" ry="3" fill="#f7a8bf"/></svg>`;
const PAUSA = '<svg viewBox="0 0 24 24"><rect x="6" y="4.500" width="4.200" height="15" rx="1.500" fill="#fff"/><rect x="13.800" y="4.500" width="4.200" height="15" rx="1.500" fill="#fff"/></svg>', RIPRENDI = '<svg viewBox="0 0 24 24"><path d="M7 4.500v15l12-7.500z" fill="#fff"/></svg>';
const suono = si => `<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="#fff"/>${si ? '<path d="M15.500 9.200a4 4 0 0 1 0 5.600M18 6.800a7.500 7.500 0 0 1 0 10.400"/>' : '<path d="M16 9.500l5 5M21 9.500l-5 5"/>'}</svg>`;

export function creaVolo(X) {
  const { THREE, V, clamp, tr, Q, G, NEG, STAZ, RUNWAY, OCC, CENTRO, AERO, scena, camera, tela, mesh, FUORI, SUONI, IMPR, Aereo, TIPI, TRAVESTIMENTI, creaAereo, vesti, mettiUmore, ICONE, ICONE_IMP, MONETA, MANO, costruisci, adatta } = X;
  const $ = id => document.getElementById(id), PRIMA = Q.has('prima');
  const liscio = u => { u = clamp(u, 0, 1); return u * u * u * (u * (u * 6 - 15) + 10); }, mescola = (a, b, u) => a + (b - a) * u;

  /* ---------------- il cielo, l'orizzonte e le colline: dall'elicottero si vede lontano ---------------- */
  const NEBBIA = X.LUOGO === 'monti' ? '#e6f0f7' : X.LUOGO === 'deserto' ? '#f8e8cb' : '#d9edf4';
  scena.fog = new THREE.Fog(NEBBIA, 85, 330); scena.background = new THREE.Color(NEBBIA);
  { const g = new THREE.SphereGeometry(700, 32, 20), p = g.attributes.position, c = new Float32Array(p.count * 3), a = new THREE.Color(NEBBIA), b = new THREE.Color('#7cc0e6'), q = new THREE.Color();
    for (let i = 0; i < p.count; i++) { q.copy(a).lerp(b, liscio(p.getY(i) / 330)); c.set([q.r, q.g, q.b], i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); scena.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })));
    const mare = X.LUOGO === 'mare', monti = X.LUOGO === 'monti', colori = mare ? ['#8fc48a', '#a3cf98'] : X.LUOGO === 'deserto' ? ['#ebc493', '#e0b07c', '#f0d2a2', '#d9a27c'] : ['#a4d08a', '#93c582', '#b2d896', '#86bb7f'];
    for (let i = 0; i < (mare ? 7 : monti ? 0 : 30); i++) { const an = -Math.PI * (0.04 + 0.92 * (i + 0.5) / (mare ? 7 : 30)) + Math.sin(i * 7.3) * 0.05, d = (mare ? 200 : 120) + 70 * Math.abs(Math.sin(i * 3.7)), r = 16 + 18 * Math.abs(Math.sin(i * 5.1));
      const m = mesh(new THREE.IcosahedronGeometry(1, 3), new THREE.MeshLambertMaterial({ color: colori[i % colori.length] }), { x: Math.cos(an) * d * 1.3, y: -2, z: Math.sin(an) * d, ombra: false, riceve: false }); m.scale.set(r * 1.9, r * 0.55, r); } }

  /* ---------------- quello che sta sopra il 3D: fumetto di Elio, tasti, cartelli ---------------- */
  document.body.classList.add('film');
  { const s = document.createElement('style'); s.textContent = STILE; document.head.appendChild(s); }
  const D = document.createElement('div'); D.id = 'volo';
  D.innerHTML = `<div id="v-cartolina"><img data-c="isola" alt=""><img data-c="montagna" alt=""><img data-c="citta" alt=""><img data-c="oasi" alt=""><img data-c="luna" alt=""><img data-c="cameretta" alt=""></div><div id="v-monete"></div>
    <div id="v-segno"><b>1</b></div><div id="v-mano"><span></span><svg viewBox="-14 -4 44 44">${MANO}</svg></div><div id="v-nuvola"></div>
    <div id="v-dice" class="via" role="status">${ELIO}<p></p><span class="che"></span></div>
    <div id="v-tasti" style="opacity:0;pointer-events:none"><button class="t" id="v-suono"></button><button class="t" id="v-pausa"></button><button id="v-salta">${tr('Salta', 'Skip')} ✕</button></div><div id="v-strada"><i></i></div>
    <div class="cartello" id="v-inizio"><h1>Tino Airport</h1><p>${tr("Sali a bordo con Elio: in due minuti ti fa vedere tutto l'aeroporto dall'alto.", 'Hop on board with Elio: in two minutes he shows you the whole airport from above.')}</p>
      <div><button class="oro" id="v-via">${tr('Si parte!', "Let's fly!")}</button><button class="chiaro" id="v-no">${PRIMA ? tr('Salta', 'Skip') : tr('Torna al gioco', 'Back to the game')}</button></div></div>
    <div class="cartello via" id="v-fine"><h1>${tr('Ora tocca a te!', 'Now it is your turn!')}</h1><p>${tr("La torre di controllo sei tu. Buon volo!", 'You are the control tower. Have a good flight!')}</p>
      <div><button class="oro" id="v-gioca">${tr('Gioca', 'Play')}</button><button class="chiaro" id="v-rivedi">${tr('Rivedi il giro', 'Watch again')}</button></div></div>`;
  document.body.appendChild(D);
  for (const i of D.querySelectorAll('#v-cartolina img')) i.src = `cartoline/${i.dataset.c}.jpg`;
  const dice = $('v-dice'), frase = dice.querySelector('p'), che = dice.querySelector('.che');
  function parla(testo, icona) {
    dice.classList.toggle('via', !testo); if (!testo) return;
    frase.innerHTML = testo; frase.classList.remove('nuovo'); void frase.offsetWidth; frase.classList.add('nuovo');
    che.outerHTML; che.innerHTML = icona || ''; che.style.animation = 'none'; void che.offsetWidth; che.style.animation = '';
  }
  const P1 = V(0, 0, 0), schermo = p => { P1.copy(p).project(camera); return [(P1.x + 1) / 2 * tela.clientWidth, (1 - P1.y) / 2 * tela.clientHeight]; };
  // la mano che mostra dove si tocca: segue un punto del mondo (o niente)
  let manoSu = null, segnoSu = null;
  const mano = p => { manoSu = p; $('v-mano').classList.toggle('si', !!p); }, segno = (p, t) => { segnoSu = p; if (t) $('v-segno').firstChild.innerHTML = t; $('v-segno').classList.toggle('si', !!p); };
  const tocco = () => { const m = $('v-mano'); m.classList.add('tocca'); setTimeout(() => m.classList.remove('tocca'), 420); };
  const nuvola = () => { const n = $('v-nuvola'); n.classList.remove('si'); void n.offsetWidth; n.classList.add('si'); };
  function monete(a, n) { const [x, y] = schermo(a.m.position.clone().setY(3.2)); for (let i = 0; i < n; i++) { const e = document.createElement('i'); e.innerHTML = MONETA; e.style.cssText = `--x:${(x + (Math.random() - 0.5) * 60).toFixed(0)}px;--y:${y.toFixed(0)}px;--g:${((Math.random() - 0.5) * 50).toFixed(0)}px;animation-delay:${i * 0.09}s`; $('v-monete').appendChild(e); setTimeout(() => e.remove(), 1500 + i * 90); } }

  /* ---------------- Elio in persona, e la sua ombra che corre sul prato quando la camera vola ---------------- */
  const elio = creaAereo({ id: 'elio', colore: '#ee6f9e' }), eu = elio.userData, ev = vesti(eu.faccia, TRAVESTIMENTI[1]); mettiUmore(eu.faccia, ev, 'contento'); elio.scale.setScalar(1.35); scena.add(elio);
  for (const b of [...eu.pazienza.binari, ...eu.pazienza.barre]) b.visible = false;
  elio.traverse(o => { if (o.isMesh) o.castShadow = false; });
  const eLoc = V(0, 0, -9), eMeta = V(0, 0, -9), ASSE = V(0, 1, 0);
  const NERO = new THREE.MeshBasicMaterial({ color: '#1f3324', transparent: true, opacity: 0.2, depthWrite: false }), ombra = new THREE.Group(), pale = new THREE.Group(); ombra.add(pale); scena.add(ombra);
  { const c = new THREE.Mesh(new THREE.CircleGeometry(1, 24), NERO); c.scale.set(0.62, 1.15, 1); ombra.add(c); const t = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 2.2), NERO); t.position.y = -1.9; ombra.add(t);
    for (let i = 0; i < 2; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 4.6), NERO); p.rotation.z = i * Math.PI / 2; pale.add(p); } ombra.rotation.x = -Math.PI / 2; }

  /* ---------------- gli attori ---------------- */
  let A = {}, fermi = new Set(), visti = new Set();
  const TUTTI = { scendi: false, pieno: false, officina: false, lavaggio: false, sali: false };
  const DI_QUI = { mare: 'ondina', monti: 'fiocco', citta: 'saetta', deserto: 'cammilla', luna: 'cosmo', cameretta: 'foglietto' }[X.LUOGO];   // (nelle cartoline: al posto di Pippo il personaggio di quell'aeroporto)
  function attore(nome, tipo, trav, dove, { b = {}, pass = 10, paz = 0.95, tieni = true, ...altro } = {}) {
    if (DI_QUI && tipo === 'pippo') tipo = DI_QUI;
    const a = A[nome] = new Aereo(TIPI[tipo], { tipo, trav, b: { ...TUTTI, ...b }, pass, paz, coda: [], dove, ...altro }); a.pazFilm = paz; G.aerei.push(a);
    if (tieni) { fermi.add(a); if (a.serv) a.serv.suono = Infinity; } return a;
  }
  const via = (nome, dura) => { const a = A[nome]; fermi.delete(a); if (a.serv) { a.serv.t = 0; a.serv.suono = 0; if (dura) a.serv.dur = dura; } };
  function sgombra() { for (const a of [...G.aerei]) a.sparisci(true); A = {}; fermi.clear(); visti.clear(); G.sel = null; }
  function negozio(n, liv, belli) { for (const k in NEG.extra) NEG.extra[k] = typeof n === 'number' ? n : n[k] || 0; for (const k of ['gate', 'pompa', 'officina', 'lavaggio']) NEG.livelli[k] = liv; NEG.belli = belli ? { aiuole: true, bandiere: true, gelateria: true, fontana: true, lucine: true } : {}; }
  let rimbalzo = 0;
  function cresci(n, liv, belli) { negozio(n, liv, belli); costruisci(G.giorno); adatta(); rimbalzo = 1; if (belli !== null) SUONI.suona('moneta', { vol: 0.55, rate: 0.9 + 0.1 * liv }); }
  function metti() {   // l'aeroporto al completo, ognuno al suo posto
    IMPR.pulisci(); sgombra(); negozio(2, 3, true); costruisci(G.giorno); adatta(); G.fine = false; G.inizio = G.t - 60;
    attore('tino', 'pippo', 8, { k: 'cielo', ang: 2.6 }, { b: { scendi: true, pieno: true, sali: true }, tieni: false });
    attore('gira', 'lilla', 10, { k: 'cielo', ang: 2.6 + Math.PI }, { b: { scendi: true, officina: true, sali: true }, pass: 16, tieni: false });
    attore('gate', 'gigia', 6, { k: 'servizio', st: 'gate3', sk: 'scendi', t: 0 }, { b: { scendi: true, pieno: true, sali: true }, pass: 30 });
    attore('sale', 'lilla', 5, { k: 'servizio', st: 'gate1', sk: 'sali', t: 0 }, { b: { sali: true }, pass: 14 });
    attore('pompa', 'bruno', 3, { k: 'servizio', st: 'pompa2', sk: 'pieno', t: 0 }, { b: { pieno: true, sali: true }, pass: 20 });
    attore('officina', 'lilla', 2, { k: 'servizio', st: 'officina2', sk: 'officina', t: 0 }, { b: { officina: true, sali: true }, pass: 14 });
    attore('sporco', 'pippo', 13, { k: 'servizio', st: 'lavaggio2', sk: 'lavaggio', t: 0 }, { b: { lavaggio: true, sali: true }, paz: 0.8 });
    attore('stufo', 'bruno', 7, { k: 'fermo', nodo: 'sosta2' }, { b: { pieno: true, sali: true }, paz: 0.62, pass: 18 });
    attore('parte', 'gigia', 0, { k: 'pista' }, { finito: true, pass: 30 }); A.parte.inAttesaPista = false;
  }

  /* ---------------- la camera ---------------- */
  let KV = 1;   // in verticale si sta un po' più lontani
  function adattaCamera() {
    const w = innerWidth, h = innerHeight, asp = w / h, or = clamp(56 - (1.5 - asp) * 16, 37, 58);   // l'angolo orizzontale: stretto in piedi, largo sdraiato
    camera.aspect = asp; camera.fov = clamp(2 * Math.atan(Math.tan(or * Math.PI / 360) / asp) * 180 / Math.PI, 30, 68); KV = asp < 0.8 ? 1.3 : asp < 1.2 ? 1.15 : 1;
    camera.setViewOffset(w, h, 0, Math.round(h * (asp < 0.8 ? 0.05 : 0.075)), w, h);   // (il fumetto di Elio sta in basso: la scena un po' più in su)
  }
  const da = (m, dx, dy, dz, k = KV) => ({ p: V(m.x + dx * k, Math.max(1.6, m.y + dy * k), m.z + dz * k), m: m.clone() });
  const fra = (a, b, u) => { u = liscio(u); return { p: a.p.lerp(b.p, u), m: a.m.lerp(b.m, u) }; };
  // un punto che segue un aereo con un po' di ritardo: la camera non prende gli scatti
  const SEGUE = new Map(), segui = (a, su = 1.4) => { if (!a) return V(0, 2, 5); let s = SEGUE.get(a); if (!s) SEGUE.set(a, s = a.m.position.clone()); return s.clone().setY(s.y + su); };
  const posto = (st, dx = 0, y = 1.3, dz = 0) => V(STAZ[st] ? STAZ[st].x + dx : dx, y, (STAZ[st] ? STAZ[st].z : 0) + dz);

  /* ---------------- il copione ---------------- */
  const ELIO_VIA = V(9, 8, -9), S = [
    { d: 7, cam: t => { const g = -0.5 + t * 0.035; return { p: V(Math.sin(g) * 52, 21 - t * 0.2, 14 + Math.cos(g) * 46), m: V(-4, 2, 6) }; },
      testi: [[0.5, 'Ciao! Io sono <b>Elio</b>, l’elicottero.', 'Hi! I am <b>Elio</b>, the helicopter.'], [3.3, 'Allaccia la cintura: ti porto a vedere l’aeroporto <b>dall’alto</b>!', 'Buckle up: I will show you the airport <b>from above</b>!']],
      fatti: [[0, () => { eMeta.set(-2.6, 0.75, -11.5); mettiUmore(eu.faccia, ev, 'felice'); }], [2.6, () => mettiUmore(eu.faccia, ev, 'contento')], [5.2, () => eMeta.copy(ELIO_VIA)]] },
    { d: 8, cam: t => { const g = -0.42 + t * 0.085; return { p: V(Math.sin(g) * 40 * KV, 24 * KV, 9 + Math.cos(g) * 33 * KV), m: V(0, 0, 7) }; },
      testi: [[0.6, 'Eccolo! La <b>torre di controllo</b> sei tu…', 'Here it is! <b>You</b> are the control tower…'], [3.6, '…e gli aeroplanini vanno solo <b>dove dici tu</b>. Vieni, scendiamo!', '…and the little planes only go <b>where you tell them</b>. Come on, let us go down!']] },
    { d: 9, cam: t => { const a = segui(A.tino, 1.2), P = RUNWAY.pista1; return fra(da(a, -5, 0.8, 9), { p: V(-4 * KV, 17 * KV, 14 + 26 * KV), m: V(-4, 3.2, 4) }, (t - 2.8) / 2.4); },
      vede: () => [A.tino], testi: [[0.3, 'Senti come canta? Vuole <b>atterrare</b>!', 'Hear him singing? He wants to <b>land</b>!', 'pista'], [3.6, '<b>Tocca l’aeroplanino</b>, poi <b>tocca la pista</b>.', '<b>Tap the plane</b>, then <b>tap the runway</b>.', 'pista']],
      fatti: [[0.2, () => A.tino.parla('canticchia', { subito: true, vol: 0.9 })], [4.2, () => mano(() => A.tino.m.position.clone().setY(A.tino.m.position.y + 1.6))], [5.1, () => { tocco(); A.tino.fum.classList.add('scelto'); segno(() => V(-6, 0.1, RUNWAY.pista1.z), '1'); }],
        [5.7, () => mano(() => V(-6, 0.4, RUNWAY.pista1.z))], [6.7, () => { tocco(); A.tino.prenota('pista1'); A.tino.parla('evviva', { subito: true }); }], [7.4, () => { mano(null); segno(null); A.tino.fum.classList.remove('scelto'); }]] },
    { d: 10.5, cam: t => { const a = segui(A.tino, 1); return fra(da(a, 3, 3.4, 12), da(a, 6.5, 2.4, 8.5), (t - 1) / 4); },
      testi: [[0.6, 'Pista libera… carrello giù…', 'Runway clear… wheels down…', 'pista'], [6.2, '<b>Boing!</b> Un saltello ci sta sempre.', '<b>Boing!</b> A little bounce never hurts.', 'pista']] },
    { d: 10, cam: t => { const g = 0.62 - t * 0.075; return da(posto('gate3', 0.2, 2.2), Math.sin(g) * 13, (KV > 1 ? 6.6 : 4.6) - t * 0.1, Math.cos(g) * 13); }, vede: () => [A.gate],
      testi: [[1.2, 'Prima tappa, il <b>gate</b>: scendono i passeggeri con le valigie.', 'First stop, the <b>gate</b>: the passengers get off with their suitcases.', 'scendi'], [5.8, 'Ognuno vale un <b>TinEuro</b>. Din din din!', 'Each one is worth a <b>TinEuro</b>. Ding ding ding!', 'moneta']],
      fatti: [[1.2, () => via('gate', 5.6)], ...[5.9, 6.5, 7.1].map((q, i) => [q, () => { monete(A.gate, 5); SUONI.suona('moneta', { vol: 0.5, rate: 0.94 + i * 0.09 }); }])] },
    { d: 7, cam: t => { const g = -0.42 + t * 0.07; return da(posto('pompa2', 0.9, 1.7), Math.sin(g) * 11.2, 3.8, Math.cos(g) * 11.2); }, vede: () => [A.pompa],
      testi: [[0.8, 'Bruno è il cargo: beve come un cammello. <b>Pompa!</b> Glu glu glu…', 'Bruno is the cargo plane: he drinks like a camel. <b>Fuel pump!</b> Glug glug glug…', 'pieno']], fatti: [[1.6, () => via('pompa', 5)]] },
    { d: 7, cam: t => { const g = 0.35 - t * 0.075; return da(posto('officina2', 0, 1.5), Math.sin(g) * 10.5, 3.6, Math.cos(g) * 10.5); }, vede: () => [A.officina],
      testi: [[0.8, 'Una vite che balla? Ci pensa l’<b>officina</b>. Solletico garantito!', 'A loose screw? The <b>workshop</b> will fix it. It tickles, though!', 'officina']], fatti: [[1.6, () => via('officina', 5)]] },
    { d: 8.5, cam: t => { const g = 0.2 + t * 0.04; return da(posto('lavaggio2', 0, 1.9), Math.sin(g) * 11.5, 3.9, Math.cos(g) * 11.5); }, vede: () => [A.sporco],
      testi: [[0.8, 'E questo pirata pieno di fango? Tutti al <b>lavaggio</b>!', 'And this muddy pirate? Off to the <b>wash</b>!', 'lavaggio'], [6.2, 'Splende come nuovo!', 'Good as new!', 'lavaggio']], fatti: [[1.7, () => via('sporco', 5)]] },
    { d: 8.5, cam: t => fra(da(posto('sosta2', 0, 1.7), -2.5, 3.6, 8.6), da(posto('sosta2', 0, 1.8), 1.4, 3.1, 7), t / 7), vede: () => [A.stufo],
      testi: [[0.5, 'Occhio alla <b>barretta sulle ali</b>: è la pazienza.', 'Watch the <b>bar on the wings</b>: that is patience.', 'pazienza'], [4, 'Verde, tutto bene. Rossa… <b>sbrigati</b>, o se ne va!', 'Green, all good. Red… <b>hurry up</b>, or off he goes!', 'pazienza']],
      fatti: [[1.2, () => { A.stufo.cala = true; }], [5.6, () => A.stufo.parla('sbuffo-1', { subito: true })], [5.3, () => A.parte.inAttesaPista = true]] },
    { d: 10, cam: t => { const a = segui(A.parte, 1.3); return fra(fra(da(a, 7.5, 2.6, 8.5), da(a, 9, 1.8, 7), t / 5), { p: V(-4, 9, 33), m: a }, (t - 5) / 3.4); }, vede: () => [A.parte],
      testi: [[0.6, 'Tutti a bordo? Quando ha finito, <b>decolla da solo</b>, tutto contento.', 'All aboard? When everything is done, it <b>takes off by itself</b>, as happy as can be.', 'decollo'], [6.3, 'Uiiiii! Ciao Gigia!', 'Wheee! Bye Gigia!', 'decollo']],
      fatti: [[7.8, () => { for (const p of ['pista1', 'pista3']) if (!OCC[p]) OCC[p] = FINTO; IMPR.I.quiete = 0; IMPR.I.piano.push({ tipo: 'ghiaccio', k: 0 }); }]] },
    { d: 11.5, cam: t => fra({ p: V(-9 * KV, 12.5 * KV, 18.5 + 19 * KV), m: V(KV > 1 ? -8 : -3, 0.5, 16.5) }, { p: V(KV > 1 ? -4 : 1, 11 * KV, 18.5 + 17.5 * KV), m: V(KV > 1 ? -4.5 : -2.5, 0.6, 16.8) }, t / 10),
      testi: [[0.6, 'Ops, <b>un imprevisto</b>! Stanotte si è gelata la pista.', 'Oops, <b>a surprise</b>! The runway froze last night.', 'ghiaccio'], [4, '<b>Tocca il segnalino</b> e arriva lo spazzaneve!', '<b>Tap the marker</b> and the snowplough comes!', 'spazzaneve'], [8, 'E ci sono i gabbiani, la nebbia, i temporali… non ci si annoia mai.', 'And there are seagulls, fog, thunderstorms… never a dull day.', 'gabbiani']],
      fatti: [[2.6, () => { for (const p of ['pista1', 'pista3']) if (OCC[p] === FINTO) OCC[p] = null; }], [3.8, () => mano(() => V(RUNWAY.pista2.x0 + (RUNWAY.pista2.x1 - RUNWAY.pista2.x0) * 0.25, 1.3, RUNWAY.pista2.z))], [5, () => { tocco(); IMPR.tocca(null, true); }], [5.8, () => mano(null)]] },
    { d: 12.5, cam: t => { const g = 0.5 - t * 0.075, l = KV * (0.72 + 0.62 * liscio(t / 10.5)); return { p: V(Math.sin(g) * 36 * l - 3 - (KV > 1 ? 11 * liscio(t / 10) : 0), 20 * l, 8 + Math.cos(g) * 32 * l), m: V(mescola(0, KV > 1 ? -15 : -2.5, liscio(t / 10)), 0, 5.5) }; },
      testi: [[1, 'All’inizio è piccolino: <b>una pista e un gate</b>.', 'At first it is tiny: <b>one runway and one gate</b>.', 'moneta'], [4.2, 'Con i TinEuro, al <b>negozio</b>, compri piste, gate, pompe, officine…', 'With your TinEuro, at the <b>shop</b>, you buy runways, gates, pumps, workshops…', 'moneta'], [8.8, '…e perfino la fontana e la <b>gelateria</b>!', '…and even a fountain and an <b>ice-cream kiosk</b>!', 'moneta']],
      prima: nuvola, fatti: [[0.02, () => { IMPR.pulisci(); sgombra(); cresci(0, 1, null); rimbalzo = 0; }], [3.6, () => cresci({ pista: 1 }, 1)], [4.6, () => cresci({ pista: 1, gate: 1, pompa: 1 }, 1)], [5.6, () => cresci(1, 1)], [6.6, () => cresci(1, 2)], [7.6, () => cresci(2, 2)], [8.6, () => cresci(2, 3)], [9.6, () => { cresci(2, 3, true); SUONI.suona('cassa', { vol: 0.5 }); }]] },
    { d: 32.9, cam: () => ({ p: V(-12, 24, 44), m: V(0, 0, 6) }), prima: nuvola,
      testi: [[0.5, 'E con tanti TinEuro si vola lontano: all’<b>Isola</b>, con Ondina l’idrovolante…', 'And with lots of TinEuro you fly far away: to the <b>Island</b>, with Ondina the seaplane…', 'isola'], [5.9, '…in <b>Montagna</b>, con Fiocco e i suoi sci. Brrr!', '…to the <b>Mountains</b>, with Fiocco and his skis. Brrr!', 'montagna'], [11.3, '…e in <b>Città</b>, fra i grattacieli, con Saetta che ha sempre fretta!', '…and to the <b>City</b>, among the skyscrapers, with Saetta who is always in a hurry!', 'citta'], [16.8, '…e nel deserto, all’<b>Oasi</b>, con Cammilla, i cammelli e i miraggi!', '…and to the <b>Oasis</b>, in the desert, with Cammilla, the camels and the mirages!', 'oasi'], [22.3, '…e perfino sulla <b>Luna</b>, con Cosmo e i marzianini. Boing!', '…and even to the <b>Moon</b>, with Cosmo and the little Martians. Boing!', 'luna'], [27.8, '…e poi c’è la <b>Cameretta</b>, col gattone che dorme in pista. Shhh!', '…and then there is the <b>Bedroom</b>, with a big cat asleep on the runway. Shhh!', 'cameretta']],
      fatti: [[0, () => cartolina('isola')], [4.85, nuvola], [5.45, () => cartolina('montagna')], [0.6, () => SUONI.suona('gabbiani', { vol: 0.4 })], [6, () => SUONI.suona('vento', { vol: 0.35, lungo: true })], [10.3, nuvola], [10.9, () => cartolina('citta')], [11.4, () => SUONI.suona('decollo', { vol: 0.3 })], [15.75, nuvola], [16.35, () => cartolina('oasi')], [16.9, () => SUONI.suona('v:brontolio', { rate: 0.62, vol: 0.4 })], [21.25, nuvola], [21.85, () => cartolina('luna')], [22.4, () => SUONI.suona('v:allegra-2', { rate: 1.85, vol: 0.4 })], [26.75, nuvola], [27.35, () => cartolina('cameretta')], [28, () => SUONI.suona('v:brontolio', { rate: 0.5, vol: 0.4 })], [32.25, nuvola]] },
    { d: 7, cam: t => { const g = 0.5 - t * 0.05; return { p: V(Math.sin(g) * 34 * KV, 13 * KV, 8 + Math.cos(g) * 32 * KV), m: V(-1, 3, 3) }; },
      testi: [[0.6, 'Il mio giro finisce qui. <b>Adesso tocca a te!</b>', 'My tour ends here. <b>Now it is your turn!</b>'], [4, 'Ci vediamo in cielo!', 'See you up in the sky!']],
      fatti: [[0, () => { cartolina(null); saluto(); eLoc.set(8, 6, -9); eMeta.set(-2.7, 0.9, -11.5); mettiUmore(eu.faccia, ev, 'felice'); }], [0.8, () => SUONI.suona('applauso', { vol: 0.4 })], [1.4, () => A.a.parla('evviva', { subito: true })], [2.3, () => A.b.parla('allegra-2', { subito: true })]] }
  ];
  const FINTO = { nodo: null, m: { position: V(0, 0, 999) } };
  const ICO = { ...ICONE, ...ICONE_IMP, moneta: MONETA, isola: '<svg viewBox="0 0 24 24"><path d="M2 18q3-2 5 0t5 0 5 0 5 0v4H2z" fill="#5fbcd8"/><path d="M5 18q7-5 14 0z" fill="#efd9a0"/><path d="M12 16q1-6 0-9" stroke="#a8784f" stroke-width="1.800" fill="none"/><path d="M12 7q-5-3-7 1 4-1 7-1zm0 0q5-3 7 1-4-1-7-1zm0 0q-3-5-6-4 4 1 6 4zm0 0q3-5 6-4-4 1-6 4z" fill="#4fae62"/></svg>',
    montagna: '<svg viewBox="0 0 24 24"><path d="M1.500 21 9 6l4.500 8L16 10l6.500 11z" fill="#8fa6b8"/><path d="M9 6l3.200 5.700-2 1.300-1.600-1.500-2.200 1.200zM16 10l2.700 4.600-1.700.9-1.300-1.200-1.300.4z" fill="#fff"/></svg>',
    citta: '<svg viewBox="0 0 24 24"><rect x="1.500" y="10.500" width="6" height="11" rx=".6" fill="#eab9a0"/><rect x="8" y="3" width="7" height="18.500" rx=".6" fill="#7fa9cc"/><rect x="15.600" y="8" width="6.900" height="13.500" rx=".6" fill="#f2c94c"/><path d="M9.500 6h4M9.500 9h4M9.500 12h4M9.500 15h4M9.500 18h4" stroke="#e9f4fa" stroke-width="1.300"/><path d="M3 13.500h1.200M5 13.500h1.200M3 16.500h1.200M5 16.500h1.200M17.200 11h1.400M19.600 11h1.400M17.200 14h1.400M19.600 14h1.400M17.200 17h1.400M19.600 17h1.400" stroke="#5f7f95" stroke-width="1.500"/></svg>',
    oasi: '<svg viewBox="0 0 24 24"><circle cx="17.800" cy="5.300" r="3" fill="#f2a33c"/><path d="M.800 16q6-6.500 12-2.500t10.400-1.500v9.500H.800z" fill="#edc584"/><path d="M.800 18.500q7-4 13-1t9.400-1v5.500H.800z" fill="#dda765"/><path d="M7.800 19.500q-.300-5 1-9" stroke="#a8784f" stroke-width="1.700" fill="none"/><path d="M8.800 10.500q-4-2.300-6 1M8.800 10.500q-2-3.800-5.300-3.300M8.800 10.500q3.500-2.800 6 .800M8.800 10.500q1.300-3.700 4.300-4" stroke="#4fa85c" stroke-width="1.900" fill="none" stroke-linecap="round"/></svg>',
    cameretta: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11.300" fill="#b9deee"/><circle cx="6.300" cy="6.800" r="3" fill="#b9834f"/><circle cx="17.700" cy="6.800" r="3" fill="#b9834f"/><ellipse cx="12" cy="12" rx="7.600" ry="6.900" fill="#b9834f"/><ellipse cx="12" cy="14.600" rx="3.700" ry="2.900" fill="#e8c698"/><circle cx="8.900" cy="10.800" r="1.100" fill="#2b2a28"/><circle cx="15.100" cy="10.800" r="1.100" fill="#2b2a28"/><ellipse cx="12" cy="13.200" rx="1.300" ry=".900" fill="#4a3524"/><path d="M12 19.700l-4.200-2v4zM12 19.700l4.200-2v4z" fill="#e8534a"/></svg>',
    luna: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11.300" fill="#2b2d55"/><path d="M1.700 16.500q10-5.500 20.600 0A11.300 11.300 0 0 1 1.700 16.500z" fill="#cfccdf"/><path d="M12 2.500q3.300 3 3.300 7.500v4.500H8.700V10q0-4.500 3.300-7.500z" fill="#fff"/><path d="M12 2.500q1.900 1.700 2.700 4H9.300q.8-2.300 2.700-4zM8.700 11.500L6 15.500h2.700zM15.300 11.500l2.700 4h-2.700z" fill="#e8483e"/><circle cx="12" cy="9.500" r="1.500" fill="#7f8ff0"/><path d="M10 14.500h4l-2 3.500z" fill="#f2a33c"/></svg>',
    pazienza: '<svg viewBox="0 0 24 24"><rect x="1.500" y="8" width="21" height="8" rx="2.500" fill="#34322f"/><rect x="3.200" y="9.800" width="6" height="4.400" rx="1" fill="#e5484d"/><rect x="9.200" y="9.800" width="5" height="4.400" fill="#f2c22e"/><rect x="14.200" y="9.800" width="6.600" height="4.400" rx="1" fill="#43b96a"/></svg>' };
  function cartolina(c) { $('v-cartolina').classList.toggle('si', !!c); for (const i of D.querySelectorAll('#v-cartolina img')) i.classList.toggle('si', i.dataset.c === c); }
  function saluto() {   // il finale: tutti contenti, e tre in cielo
    sgombra(); negozio(2, 3, true); if (Object.keys(STAZ).length < 15) { costruisci(G.giorno); adatta(); }
    ['pippo', 'lilla', 'bruno'].forEach((t, i) => attore('abc'[i], t, [8, 10, 3][i], { k: 'cielo', ang: 0.5 + i * 2.1 }, { b: { scendi: true, sali: true }, tieni: false }));
    ['gate1', 'gate3', 'officina2', 'lavaggio1', 'pompa1', 'sosta2'].forEach((st, i) => attore('f' + i, ['gigia', 'pippo', 'lilla', 'pippo', 'bruno', 'gigia'][i], [6, 5, 2, 13, 7, 0][i], { k: 'fermo', nodo: st }, { finito: true, paz: 1 }));
  }

  /* ---------------- il tempo ---------------- */
  const TOT = S.reduce((s, x) => s + x.d, 0); let stato = 'attesa', T = 0, n = -1, t = 0, fatti = 0, detti = 0, prec = null, tPrec = 0, ronzio = null, finito = false;
  const attesa = q => { const g = -0.62 + Math.sin(q * 0.09) * 0.07; return { p: V(Math.sin(g) * 50, 19.5, 14 + Math.cos(g) * 44), m: V(-4, 2.5, 5) }; };
  function entra(k) {
    const s = S[k]; prec = n < 0 ? attesa : S[n].cam; tPrec = n < 0 ? T0 : t; n = k; t = 0; detti = 0; s.coda = (s.fatti || []).slice().sort((a, b) => a[0] - b[0]);
    if (s.prima) { s.prima(); s.taglio = 0.6; prec = null; }   // attraverso la nuvola: lo stacco non si vede
    for (const a of G.aerei) a.fum.classList.remove('scelto');
  }
  let T0 = 0, STACCO = 2.6;
  function parti() {
    if (stato === 'vola') return; SUONI.sblocca(); SUONI.riprendi();
    if (n >= 0) metti(); cartolina(null); $('v-inizio').classList.add('via'); $('v-fine').classList.add('via'); $('v-tasti').style.cssText = '';
    stato = 'vola'; n = -1; T = 0; A.tino.ang = 0.15 - 3.3 / 8.6 * 15; A.gira.ang = A.tino.ang + Math.PI;   // (così al suo momento Tino ci viene incontro)
    G.pausa = false; entra(0); eLoc.copy(eMeta);
    if (ronzio) ronzio.vol(0.3); else SUONI.ciclo('elicottero', { vol: 0.3 }).then(r => { ronzio = r; });
  }
  function fine() {
    stato = 'fine'; finito = true; parla(''); $('v-fine').classList.remove('via'); $('v-tasti').style.cssText = 'opacity:0;pointer-events:none'; if (ronzio) ronzio.vol(0.12, 1.5);
  }
  function gioca() {   // si va a giocare: chi ha visto tutto il giro non ha bisogno anche del tutorial (resta nel «?»)
    try { localStorage.setItem(X.VISTO, '1'); if (finito) localStorage.setItem(X.TUTORIAL, '1'); } catch (e) { }
    location.href = location.pathname + '?dopo' + (Q.has('lang') ? '&lang=' + Q.get('lang') : '');
  }
  function pausa(si = !G.pausa) { if (stato !== 'vola') return; G.pausa = si; D.classList.toggle('fermo', si); $('v-pausa').innerHTML = si ? RIPRENDI : PAUSA; if (si) SUONI.ferma(); else SUONI.riprendi(); }
  $('v-via').addEventListener('click', parti); $('v-rivedi').addEventListener('click', parti);
  for (const b of ['v-no', 'v-salta', 'v-gioca']) $(b).addEventListener('click', gioca);
  $('v-pausa').innerHTML = PAUSA; $('v-pausa').setAttribute('aria-label', tr('Pausa', 'Pause')); $('v-pausa').addEventListener('click', () => pausa());
  const altoparlante = () => { $('v-suono').innerHTML = suono(!SUONI.muto); }; altoparlante(); $('v-suono').setAttribute('aria-label', tr('Suono', 'Sound'));
  $('v-suono').addEventListener('click', () => { SUONI.muto = !SUONI.muto; altoparlante(); if (ronzio) ronzio.rifai(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (stato === 'vola') pausa(true); else SUONI.ferma(); } else if (stato !== 'vola') SUONI.riprendi(); });
  window.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'p') { e.preventDefault(); if (stato === 'vola') pausa(); else parti(); } else if (e.key === 'Escape') gioca(); e.stopImmediatePropagation(); }, true);

  /* ---------------- a ogni fotogramma ---------------- */
  const cp = V(0, 20, 60), cm = V(0, 0, 0), vecchia = V(0, 20, 60), POSA = Q.has('posa') ? Q.get('posa').split(',').map(Number) : null; let rollio = 0, orologio = 0;
  function aggiorna(dt, dtReale) {
    orologio += dt; if (stato === 'attesa' || stato === 'fine') T0 += dt;
    if (stato === 'vola' && dt > 0) {
      T += dt; t += dt;
      const s = S[n];
      while (s.coda.length && t >= s.coda[0][0] + (s.taglio || 0)) s.coda.shift()[1]();
      while (s.testi[detti] && t >= s.testi[detti][0]) { const [, it, en, ico] = s.testi[detti++]; parla(tr(it, en), ICO[ico] || ''); }
      if (t >= s.d) { mano(null); segno(null); if (n + 1 < S.length) entra(n + 1); else fine(); }
      $('v-strada').firstChild.style.transform = `scaleX(${clamp(T / TOT, 0, 1).toFixed(4)})`;
    }
    // gli attori: chi aspetta la camera sta fermo, la pazienza è quella del copione
    for (const a of G.aerei) { const e = SEGUE.get(a); if (e) e.lerp(a.m.position, 1 - Math.exp(-dt * 5)); if (a.cala) a.pazFilm = Math.max(0.06, a.pazFilm - dt * 0.105); a.paz = a.pazFilm; if (fermi.has(a) && a.serv) a.serv.t = 0; if (a !== A.tino) a.zitto = Math.max(a.zitto, G.t + 0.5); }
    for (const a of SEGUE.keys()) if (!G.aerei.includes(a)) SEGUE.delete(a);
    visti = new Set(stato === 'vola' && S[n].vede ? S[n].vede() : []);
    // la camera: dalla scena di prima a questa in un volo solo, con un po' di quota in mezzo
    let c;
    if (POSA) c = { p: V(...POSA.slice(0, 3)), m: V(...POSA.slice(3)) };
    else if (stato === 'attesa') c = attesa(T0);
    else {
      const tc = stato === 'fine' ? t + (T0 - 0) * 0 + (finePiu += dt) : t; c = S[n].cam(tc);
      if (stato !== 'fine') finePiu = 0;
      if (prec && t < STACCO) { const u = liscio(t / STACCO), q = prec(tPrec + t), lung = q.p.distanceTo(c.p); c = { p: q.p.lerp(c.p, u), m: q.m.lerp(c.m, u) }; c.p.y += Math.sin(u * Math.PI) * Math.min(5, lung * 0.13); }
      if (S[n].taglio && t < S[n].taglio) c = { p: cp.clone(), m: cm.clone() };
    }
    cp.copy(c.p); cm.copy(c.m);
    if (!POSA) { cp.y += Math.sin(orologio * 1.7) * 0.09; cp.x += Math.sin(orologio * 1.1) * 0.08; }
    camera.position.copy(cp); camera.up.set(0, 1, 0); camera.lookAt(cm); camera.updateMatrixWorld();
    if (dt > 0) { P1.copy(cp).sub(vecchia).divideScalar(dt).applyQuaternion(camera.quaternion.clone().invert()); rollio += (clamp(-P1.x * 0.008, -0.11, 0.11) - rollio) * Math.min(1, dt * 2.2); vecchia.copy(cp); }
    if (!POSA) camera.rotateZ(rollio); camera.updateMatrixWorld(); cp.copy(c.p);
    // Elio vola davanti alla camera (solo all'inizio e alla fine)
    eLoc.lerp(stato === 'attesa' ? P1.set(0, innerWidth < innerHeight ? 0.6 : 1.15, -12) : eMeta, 1 - Math.exp(-dt * 1.6));
    elio.visible = !POSA && eLoc.x < 8.4; if (elio.visible) {
      P1.copy(eLoc); if (innerWidth < innerHeight) { P1.x *= 0.4; P1.y += 0.7; P1.z *= 1.15; } P1.y += Math.sin(orologio * 2.1) * 0.12; camera.localToWorld(P1); elio.position.copy(P1); elio.position.y -= 1.3;
      elio.rotation.set(0, Math.atan2(camera.position.x - P1.x, camera.position.z - P1.z) + 0.28 + Math.sin(orologio * 0.9) * 0.12, Math.sin(orologio * 1.6) * 0.07);
      eu.rotore.rotation.y += dt * 24; eu.rotorino.rotation.x += dt * 30; for (const f of ev.anime) f(dt, orologio, true); for (const o of eu.occhi) o.scale.y = orologio % 3.4 < 0.13 ? 0.15 : 1;
    }
    { const h = camera.position.y; ombra.visible = !POSA && stato === 'vola'; ombra.position.set(camera.position.x + h * 0.42, 0.13, camera.position.z - h * 0.98); ombra.scale.setScalar(clamp(h * 0.085, 0.35, 1.6)); ombra.rotation.z = -Math.atan2(cm.x - camera.position.x, -(cm.z - camera.position.z)); pale.rotation.z += dt * 19; }
    // l'aeroporto che cresce fa un saltello
    if (rimbalzo > 0) { rimbalzo = Math.max(0, rimbalzo - dt * 1.7); AERO.scale.y = 1 - Math.cos(rimbalzo * 11) * rimbalzo * rimbalzo * 0.42; } else AERO.scale.y = 1;
    for (const [el, f] of [[$('v-mano'), manoSu], [$('v-segno'), segnoSu]]) if (f) { const [x, y] = schermo(f()); el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; }
  }
  let finePiu = 0;
  metti(); adattaCamera(); if (Q.has('via')) setTimeout(parti, 300);
  return { aggiorna, adatta: adattaCamera, vede: a => visti.has(a), parti, pausa, S, TOT, stato: () => ({ stato, n, t: +t.toFixed(2), T: +T.toFixed(2) }), attori: () => A, elio };
}

/* ---------------- il mondo lontano ----------------
   Il cielo, la terra che sfuma verso l'orizzonte, le colline o le isole lontane, e la camera che va dalla vista di gioco (k = 1) al
   panorama (k = 0). Lo usano il volo d'arrivo e, dal 27/12 pomeriggio, lo zoom con due dita (gioco.js, PAN). */
const liscio = (u, clamp) => { u = clamp(u, 0, 1); return u * u * u * (u * (u * 6 - 15) + 10); }, mescola = (a, b, u) => a + (b - a) * u;
export function creaLontano({ THREE, V, clamp, scena, camera, terra, mesh, FUORI, LUOGO, MIRA, DIR_CAM }) {
  const LUNA = LUOGO === 'luna', STANZA = LUOGO === 'cameretta', NEBBIA = STANZA ? '#b9deee' : LUOGO === 'monti' ? '#e6f0f7' : LUOGO === 'deserto' ? '#f8e8cb' : LUNA ? '#8b88a8' : '#d9edf4', MIO = new THREE.Group(); MIO.visible = false; scena.add(MIO);
  // il cielo, la terra che sfuma verso l'orizzonte, le colline o le isole lontane
  const colora = (g, f) => { const p = g.attributes.position, c = new Float32Array(p.count * 3), q = new THREE.Color(); for (let i = 0; i < p.count; i++) { f(q, p, i); c.set([q.r, q.g, q.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; };
  const lontano = new THREE.Color(NEBBIA), alto = new THREE.Color(LUNA ? '#0f1029' : STANZA ? '#fffaf0' : '#7cc0e6'), basso = LUNA ? new THREE.Color('#2f2f60') : lontano, vicino = new THREE.Color(FUORI);
  const cielo = new THREE.Mesh(colora(new THREE.SphereGeometry(700, 32, 20), (q, p, i) => q.copy(basso).lerp(alto, liscio(p.getY(i) / (LUNA ? 180 : 330), clamp))), new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, depthWrite: false })); MIO.add(cielo);
  { const g = new THREE.RingGeometry(0.01, 690, 48, 40); g.rotateX(-Math.PI / 2); colora(g, (q, p, i) => q.copy(vicino).lerp(lontano, liscio((Math.hypot(p.getX(i), p.getZ(i)) - 110) / 330, clamp)));
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true })); m.receiveShadow = true; if (STANZA) m.position.y = -0.31; MIO.add(m); }   // (nella Cameretta sotto il parquet)
  if (LUNA) stelleETerra();
  if (LUOGO !== 'monti' && !STANZA) { const mare = LUOGO === 'mare', duna = LUOGO === 'deserto', n = mare ? 7 : 26, colori = (LUNA ? ['#a5a1bd', '#b4b0cb', '#9793b0'] : mare ? ['#8fc48a', '#a3cf98'] : duna ? ['#e3b06e', '#d99f5f', '#ecc286', '#c97f55'] : ['#a4d08a', '#93c582', '#b2d896', '#86bb7f']).map(c => '#' + new THREE.Color(c).lerp(lontano, 0.4).getHexString());
    for (let i = 0; i < n; i++) { const an = -Math.PI * (0.04 + 0.92 * (i + 0.5) / n) + Math.sin(i * 7.3) * 0.05, d = (mare ? 210 : 150) + 70 * Math.abs(Math.sin(i * 3.7)), r = 16 + 18 * Math.abs(Math.sin(i * 5.1));
      const m = mesh(new THREE.IcosahedronGeometry(1, LUNA ? 1 : 3), new THREE.MeshLambertMaterial({ color: colori[i % colori.length], flatShading: LUNA }), { x: Math.cos(an) * d * 1.3, y: -2, z: Math.sin(an) * d, ombra: false, riceve: false, padre: MIO }); m.scale.set(r * 1.9, r * 0.55, r); } }
  // (31/12) la Luna: il cielo nero pieno di stelle, e la Terra con la faccina che guarda quello che combini
  function stelleETerra() {
    const p = [], c = []; let s = 77; const r = () => (s = s * 16807 % 2147483647) / 2147483647, g = new THREE.BufferGeometry();
    for (let i = 0; i < 1100; i++) { const az = r() * 6.283, el = Math.asin(r()) * 0.95 + 0.01, q = 0.5 + r() * 0.5; p.push(Math.cos(az) * Math.cos(el) * 640, Math.sin(el) * 640, Math.sin(az) * Math.cos(el) * 640); c.push(q, q, q * (0.82 + r() * 0.18)); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    const t = document.createElement('canvas'); t.width = t.height = 32; const x = t.getContext('2d'); x.fillStyle = '#fff'; x.beginPath(); x.arc(16, 16, 13, 0, 7); x.fill();
    MIO.add(new THREE.Points(g, new THREE.PointsMaterial({ size: 2.6 * Math.min(2, window.devicePixelRatio || 1), map: new THREE.CanvasTexture(t), transparent: true, sizeAttenuation: false, vertexColors: true, depthWrite: false })));
    const T = new THREE.Group(), palla = (q, col, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = new THREE.Mesh(new THREE.SphereGeometry(q, 40, 30), new THREE.MeshLambertMaterial({ color: col, emissive: col, emissiveIntensity: 0.3 })); m.position.set(x, y, z); m.scale.set(sx, sy, sz); T.add(m); return m; };
    palla(10, '#3f9fe0', 0, 0, 0);
    for (const [az, el, q, sx, sy] of [[-0.95, 0.5, 4.2, 1, 0.8], [-0.55, 0.75, 2.6, 1, 0.7], [0.75, 0.55, 4.4, 1.1, 0.8], [1.15, -0.1, 3.4, 0.8, 1.2], [-1.05, -0.45, 3.2, 0.8, 1.1], [0.35, -0.95, 3, 1.3, 0.5]]) palla(q, '#6cc46f', Math.sin(az) * Math.cos(el) * 8.4, Math.sin(el) * 8.4, Math.cos(az) * Math.cos(el) * 8.4, sx, sy, 0.75).lookAt(0, 0, 0);
    for (const s of [-1, 1]) { palla(1.25, '#ffffff', s * 2.5, 1.3, 9.4, 1, 1.2, 0.6); palla(0.66, '#2b2a28', s * 2.4, 1.3, 10.2, 1, 1.2, 0.6); palla(0.2, '#ffffff', s * 2.4 + 0.25, 1.8, 10.6); palla(1.1, '#f29bae', s * 5, -1.6, 8.5, 1, 0.65, 0.4); }
    const b = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.26, 10, 30, Math.PI), new THREE.MeshBasicMaterial({ color: '#2b2a28' })); b.position.set(0, -0.8, 9.9); b.rotation.z = Math.PI; T.add(b);
    T.position.set(-20, 46, -540); T.scale.setScalar(3.9); T.lookAt(0, 20, 60); MIO.add(T);
  }
  const cam = new THREE.PerspectiveCamera(45, 1, 1, 1500), P = V(0, 0, 0), M = V(0, 0, 0), DX = V(0, 0, 0), SU = V(0, 0, 0);
  return { MIO, cam, cielo,
    accendi(si) { if (MIO.visible === si) return; MIO.visible = si; terra.visible = !si; },
    // k: quanto si è vicini alla vista di gioco; az, el, vede (l'altezza che si vede, in unità), fov, mira: il panorama
    punta(k, { az, el, vede, fov, mira }) {
      // la vista di gioco: il centro dell'inquadratura riportato a terra, la direzione, l'altezza che si vede
      const H = camera.top - camera.bottom; DX.setFromMatrixColumn(camera.matrixWorld, 0); SU.setFromMatrixColumn(camera.matrixWorld, 1);
      P.copy(MIRA).addScaledVector(DX, (camera.left + camera.right) / 2).addScaledVector(SU, (camera.top + camera.bottom) / 2);
      M.copy(mira).lerp(P, k); az = mescola(az, Math.atan2(DIR_CAM.x, DIR_CAM.z), k); el = mescola(el, Math.asin(DIR_CAM.y), k);
      vede = Math.exp(mescola(Math.log(vede), Math.log(H), k)); fov = Math.exp(mescola(Math.log(fov), Math.log(6), k));
      const d = vede / 2 / Math.tan(fov * Math.PI / 360), c = Math.cos(el);
      cam.aspect = innerWidth / innerHeight; cam.fov = fov; cam.near = Math.max(0.5, d * 0.05); cam.updateProjectionMatrix();
      cam.position.set(M.x + Math.sin(az) * c * d, M.y + Math.sin(el) * d, M.z + Math.cos(az) * c * d); cam.up.set(0, 1, 0); cam.lookAt(M); cam.updateMatrixWorld();
    } };
}
/* ---------------- il volo d'arrivo (27/12 pomeriggio) ----------------
   Richiesta: «un veloce volo d'arrivo in elicottero per ogni nuovo aeroporto… con la visione di insieme». La prima volta che si entra in un
   aeroporto nuovo: si arriva da lontano, col panorama intero, si gira attorno e si finisce proprio sulla vista di gioco, senza stacchi
   (la prospettiva si stringe fino a sembrare quella del gioco). Il gioco intanto è in pausa, la scheda di benvenuto aspetta la fine.
   Non ricarica la pagina e non tocca la partita. Per provarlo: ?test&mano&vel=1&luogo=mare&arrivo */
const ARRIVI = {
  mare: ["Eccoci <b>all'Isola</b>, il tuo nuovo aeroporto!", 'Here we are at <b>the Island</b>, your new airport!', 'Tutt\'intorno spiaggia, palme e mare. <b>Si scende!</b>', 'Beach, palm trees and sea all around. <b>Down we go!</b>'],
  monti: ['Eccoci in <b>Montagna</b>, il tuo nuovo aeroporto!', 'Here we are in <b>the Mountains</b>, your new airport!', 'Cime, abeti e tanta neve. Brrr! <b>Si scende!</b>', 'Peaks, fir trees and lots of snow. Brrr! <b>Down we go!</b>'],
  citta: ['Eccoci in <b>Città</b>, il tuo nuovo aeroporto!', 'Here we are in <b>the City</b>, your new airport!', 'Grattacieli, strade e tram tutt\'intorno. <b>Si scende!</b>', 'Skyscrapers, streets and trams all around. <b>Down we go!</b>'],
  deserto: ["Eccoci <b>all'Oasi</b>, il tuo nuovo aeroporto!", 'Here we are at <b>the Oasis</b>, your new airport!', 'Dune, palme e cammelli tutt\'intorno. <b>Si scende!</b>', 'Dunes, palm trees and camels all around. <b>Down we go!</b>'],
  cameretta: ['Eccoci <b>nella Cameretta</b>, il tuo nuovo aeroporto!', 'Here we are in <b>the Bedroom</b>, your new airport!', 'È tutto sul tappeto! E quei disegni sul muro… <b>Si scende!</b>', 'It is all on the carpet! And those drawings on the wall… <b>Down we go!</b>'],
  luna: ['Eccoci <b>sulla Luna</b>, il tuo nuovo aeroporto!', 'Here we are on <b>the Moon</b>, your new airport!', 'Crateri, razzi e la Terra che ci guarda. <b>Si scende!</b>', 'Craters, rockets and the Earth watching us. <b>Down we go!</b>'],
  campagna: ['Eccoci in <b>Campagna</b>!', 'Here we are in <b>the Countryside</b>!', 'Campi, filari e cascine tutt\'intorno. <b>Si scende!</b>', 'Fields, trees and farms all around. <b>Down we go!</b>']
};
export function creaArrivo(X) {
  const { THREE, V, clamp, tr, G, scena, camera, terra, tela, mesh, FUORI, LUOGO, MIRA, DIR_CAM, SUONI, TRAVESTIMENTI, creaAereo, vesti, mettiUmore, adatta, icona, fine } = X;
  const LON = creaLontano(X), { MIO, cam } = LON, sfondo = scena.background, eraFermo = G.pausa; LON.accendi(true);
  // Elio, che ci fa strada
  const elio = creaAereo({ id: 'elio', colore: '#ee6f9e' }), eu = elio.userData, ev = vesti(eu.faccia, TRAVESTIMENTI[1]); mettiUmore(eu.faccia, ev, 'contento'); elio.scale.setScalar(1.35); MIO.add(elio);
  for (const b of [...eu.pazienza.binari, ...eu.pazienza.barre]) b.visible = false; elio.traverse(o => { if (o.isMesh) o.castShadow = false; });

  document.body.classList.add('film', 'arrivo');
  const stile = document.createElement('style'); stile.textContent = STILE + 'body.arrivo #strato{visibility:hidden}'; document.head.appendChild(stile);
  const D = document.createElement('div'); D.id = 'volo'; D.innerHTML = `<div id="v-dice" class="via" role="status">${ELIO}<p></p><span class="che">${icona}</span></div><div id="v-tasti"><button id="v-salta">${tr('Salta', 'Skip')} ✕</button></div>`; document.body.appendChild(D);
  const dice = D.querySelector('#v-dice'), frase = dice.querySelector('p'), detto = ARRIVI[LUOGO];
  const parla = t => { dice.classList.toggle('via', !t); if (t) { frase.innerHTML = t; frase.classList.remove('nuovo'); void frase.offsetWidth; frase.classList.add('nuovo'); } };
  D.querySelector('#v-salta').addEventListener('click', () => chiudi());
  const tasto = e => { if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopImmediatePropagation(); chiudi(); } }; window.addEventListener('keydown', tasto, true);
  let ronzio = null, chiuso = false, T = 0, quadri = 0, orologio = 0, d1 = 0, eX = -7;
  SUONI.ciclo('elicottero', { vol: 0.3 }).then(r => { if (chiuso) { if (r) r.stop(); } else ronzio = r; }).catch(() => { });

  const TOT = 9, GIU = 6.2;   // secondi: tutto il volo; da quando si scende sulla vista di gioco
  const P = V(0, 0, 0), M = V(0, 0, 0), liscia = u => liscio(u, clamp);
  function inquadra() {   // da lontano e bassi, girando attorno all'aeroporto; poi giù sulla vista di gioco
    const piedi = innerWidth / innerHeight < 0.8, k = liscia((T - GIU) / (TOT - GIU)), q = 1 - Math.pow(1 - Math.min(1, T / (GIU + 1.4)), 2);
    M.set(0, 0, piedi ? -5 : -3);   // (la scena un po' in su: in basso c'è il fumetto)
    LON.punta(k, { az: mescola(-0.85, 0.42, q), el: mescola(0.2, 0.36, q), vede: mescola(piedi ? 92 : 62, piedi ? 66 : 42, q), fov: piedi ? 58 : 44, mira: M });
    return k;
  }
  function chiudi() {
    if (chiuso) return; chiuso = true; if (ronzio) ronzio.stop(); window.removeEventListener('keydown', tasto, true);
    D.remove(); stile.remove(); document.body.classList.remove('film', 'arrivo'); LON.accendi(false); scena.background = sfondo; scena.remove(MIO);
    MIO.traverse(o => { if (o.isMesh && !o.parent.userData.faccia) { o.geometry.dispose(); } });
    G.pausa = eraFermo; adatta(); fine();
  }
  G.pausa = true; inquadra();
  return { cam, chiudi, TOT, stato: () => +T.toFixed(2),
    aggiorna(dt) {
      if (chiuso) return; if (++quadri < 4) dt = 0;   // (i primi quadri servono a preparare la grafica)
      T += dt; orologio += dt;
      if (d1 < 1 && T > 0.5) { d1 = 1; parla(tr(detto[0], detto[1])); } if (d1 < 2 && T > 3.9) { d1 = 2; parla(tr(detto[2], detto[3])); } if (d1 < 3 && T > 8.1) { d1 = 3; parla(''); if (ronzio) ronzio.vol(0.05, 0.4); }
      const k = inquadra(), piedi = innerWidth < innerHeight;
      eX += ((T < 0.2 ? -7 : T < GIU - 0.4 ? (piedi ? -1.3 : -3.6) : 16) - eX) * (1 - Math.exp(-dt * (T < GIU - 0.4 ? 1.8 : 1.1)));
      elio.visible = k < 0.12; if (elio.visible) { P.set(eX, (piedi ? 2.6 : 1.5) + Math.sin(orologio * 2.1) * 0.12 + Math.max(0, eX) * 0.3, piedi ? -14 : -12); cam.localToWorld(P); elio.position.copy(P); elio.position.y -= 1.3;
        elio.rotation.set(0, Math.atan2(cam.position.x - P.x, cam.position.z - P.z) + 0.4 + Math.sin(orologio * 0.9) * 0.12, Math.sin(orologio * 1.6) * 0.07); eu.rotore.rotation.y += dt * 24; eu.rotorino.rotation.x += dt * 30; for (const f of ev.anime) f(dt, orologio, true); for (const o of eu.occhi) o.scale.y = orologio % 3.4 < 0.13 ? 0.15 : 1; }
      if (T >= TOT) chiudi();
    } };
}
