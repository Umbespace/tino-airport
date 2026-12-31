/* Tino Airport · Tappa 2
   Un aeroporto visto in 3D di sbieco come un plastico, che cresce giornata dopo giornata:
   prima più piste, poi più gate, poi più pompe, per ultime più officine (scelta del 24/12).
   Gli aerei arrivano sempre più numerosi e sono di quattro tipi (Pippo, Lilla, Bruno, Gigia),
   ognuno travestito a modo suo. Prima scendono i passeggeri, poi pieno e/o officina, per ultimi
   salgono i nuovi. Le tappe si possono prenotare; chi non ha dove andare aspetta in una piazzola
   di sosta. Un timer nel fumetto dice quanta pazienza gli resta. A terra non si scontrano mai:
   chi è dietro si ferma e aspetta.
   Dal 27/12 sera c'è un secondo aeroporto, l'Isola, che si compra con i TinEuro (vedi LUOGO, GIORNATE, paesaggioMare).
   Suoni veri e voci registrate apposta (suoni.js). */
import * as THREE from './vendor/three.module.js';
import { TRAVESTIMENTI, scegliTravestimento, vesti, mettiUmore } from './travestimenti.js';
import { apriTutorial, tutorialAperto, disegnoCarta, MANO } from './tutorial.js';
import { creaImprevisti, ICONE_IMP } from './imprevisti.js';
import { creaVolo, creaArrivo, creaLontano } from './volo.js';
import { creaMondi } from './mondi.js';

const Q = new URLSearchParams(location.search);
// (27/12) il video introduttivo: ?volo. È il gioco vero, con gli attori messi in scena e la camera che vola come un elicottero
// (volo.js). Parte come una prova «a mano», così non legge e non tocca mai le partite salvate; l'aeroporto è quello con tutto comprato
const FILM = Q.has('volo');
if (FILM) for (const [k, v] of Object.entries({ test: '', mano: '', imp: 'no', giorno: 16, disp: 0, livello: 3, belli: 'tutti', extra: 'pista:2,gate:2,pompa:2,officina:2,lavaggio:2,sosta:2' })) Q.set(k, v);
// la prima volta in assoluto si comincia dal volo (si può saltare); «dopo» vuol dire che si torna da lì
const VOLO_VISTO = 'aeroportino.volo'; let versoVolo = false;   // (versoVolo: si sta già andando via, questa pagina non deve salvare niente)
if (!location.search) try { if (!localStorage.getItem(VOLO_VISTO) && !localStorage.getItem('aeroportino.tutorial') && !localStorage.getItem('aeroportino.giornata') && !localStorage.getItem('aeroportino.partita')) { versoVolo = true; location.replace('?volo&prima'); } } catch (e) { }
if (Q.has('dopo')) history.replaceState(null, '', location.pathname);
const TEST = Q.has('test');                       // prova automatica: gioca da solo e scrive «TEST OK» nel titolo
// (27/12) tutto il gioco va il 15% più svelto: aerei, servizi, pazienza, arrivi (richiesta: «aumenta del 15% la velocità del gioco»)
const VEL = FILM ? Number(Q.get('vel') || 1) : (TEST ? Number(Q.get('vel') || 8) : 1) * 1.15; // nella prova il tempo corre ancora più veloce
const VETRINA = Q.has('vetrina');                 // la vetrina dei travestimenti e dei tipi (vedi in fondo)
// la lingua (25/12 pomeriggio): italiano o inglese. La sceglie index.html prima di partire (impostazioni, se no la lingua del telefono;
// per provare: ?lang=en). Le scritte stanno a coppie: tr('italiano', 'english')
const EN = document.documentElement.lang === 'en';
const tr = (it, en) => EN ? en : it;
// (27/12 sera) DOVE SI GIOCA: 'campagna' (il primo aeroporto), 'mare' (l'Isola), 'monti' (la Montagna), 'citta' (la Città), 'deserto' (l'Oasi, dal 28/12) 'luna' o 'cameretta' (dal 31/12, vedi mondi.js): gli altri
// si comprano nel negozio, uno dopo l'altro. Ogni aeroporto ha la sua giornata, la sua partita salvata e i suoi edifici; le monete e i
// travestimenti sono in comune. Si cambia posto salvando e ricaricando la pagina (cambiaLuogo). Nella prova: ?luogo=mare, ?luogo=monti o ?luogo=citta
// Per aggiungerne un altro: una voce qui (in ORDINE_LUOGHI l'ordine in cui si comprano), i colori, le GIORNATE, il paesaggio e l'icona.
// caro: quanto costano gli acquisti rispetto alla Campagna · pazienza: quella di tutti gli aerei · chi: il personaggio nuovo
const LUOGHI = {
  campagna: { nome: tr('Campagna', 'Countryside'), in: tr('in Campagna', 'to the Countryside'), prezzo: 0, caro: 1, pazienza: 1, imprevisti: { pompa: 3, ospite: 4, bruma: 5, ghiaccio: 6, temporale: 7, nebbia: 8 },
    detto: tr('il tuo primo aeroporto, fra i campi', 'your first airport, among the fields') },
  mare: { nome: tr("L'Isola", 'The Island'), in: tr("all'Isola", 'to the Island'), prezzo: 3000, caro: 1.5, pazienza: 0.92, chi: 'ondina', imprevisti: { gabbiani: 1, ospite: 2, pompa: 3, vento: 4, temporale: 5, bruma: 6 },
    la: tr("l'Isola", 'the Island'), uno: tr("l'Isola, il tuo secondo aeroporto", 'the Island, your second airport'), tua: tr("L'Isola è tua!", 'The Island is yours!'),
    breve: tr('il tuo secondo aeroporto, in mezzo al mare', 'your second airport, in the middle of the sea'), detto: tr('spiaggia, palme e mare: aerei più fitti e meno pazienti', 'beach, palm trees and sea: more planes, less patient'),
    lungo: tr("un secondo aeroporto in mezzo al mare, da far crescere dalla prima pista: giornate più difficili e un personaggio nuovo, l'idrovolante Ondina", 'a second airport in the middle of the sea, to grow from the first runway: harder days and a new character, Ondina the seaplane'),
    benvenuto: tr("<b>Benvenuto all'Isola!</b> Il tuo secondo aeroporto, in mezzo al mare: si riparte da una pista e un gate, ma qui c'è subito il lavaggio, gli aerei sono di più e hanno meno pazienza.", '<b>Welcome to the Island!</b> Your second airport, in the middle of the sea: you start again from one runway and one gate, but the wash is there straight away, and there are more planes, with less patience.') },
  monti: { nome: tr('Montagna', 'Mountains'), in: tr('in Montagna', 'to the Mountains'), prezzo: 6000, caro: 2, pazienza: 0.9, chi: 'fiocco', imprevisti: { ghiaccio: 1, bufera: 2, ospite: 3, nebbia: 4, pompa: 5, vento: 6, bruma: 7 }, tipico: 'ghiaccio',
    la: tr('la Montagna', 'the Mountains'), uno: tr('la Montagna, il tuo terzo aeroporto', 'the Mountains, your third airport'), tua: tr('La Montagna è tua!', 'The Mountains are yours!'),
    breve: tr('il tuo terzo aeroporto, in mezzo alla neve', 'your third airport, up in the snow'), detto: tr('neve, abeti e baite: piste che gelano e bufere', 'snow, fir trees and chalets: icy runways and blizzards'),
    lungo: tr("un terzo aeroporto in mezzo alla neve, ancora più difficile: piste che gelano, bufere e un personaggio nuovo, Fiocco, l'aereo con gli sci", 'a third airport up in the snow, harder still: icy runways, blizzards and a new character, Fiocco, the plane on skis'),
    benvenuto: tr("<b>Benvenuto in Montagna!</b> Il tuo terzo aeroporto, in mezzo alla neve: si riparte da una pista e un gate, col lavaggio già pronto. Qui le piste <b>gelano</b> spesso: tocca lo spazzaneve, e appena puoi compra i <b>riscaldatori</b>.", '<b>Welcome to the Mountains!</b> Your third airport, up in the snow: you start again from one runway and one gate, with the wash ready. Runways often <b>freeze</b> here: tap the snowplough, and buy the <b>heaters</b> as soon as you can.') },
  citta: { nome: tr('Città', 'City'), in: tr('in Città', 'to the City'), prezzo: 10000, caro: 2.5, pazienza: 0.88, chi: 'saetta', imprevisti: { palloncini: 1, ospite: 2, pompa: 3, temporale: 4, bruma: 5, vento: 6, nebbia: 7 }, tipico: 'palloncini',
    la: tr('la Città', 'the City'), uno: tr('la Città, il tuo quarto aeroporto', 'the City, your fourth airport'), tua: tr('La Città è tua!', 'The City is yours!'),
    breve: tr('il tuo quarto aeroporto, fra i grattacieli', 'your fourth airport, among the skyscrapers'), detto: tr('grattacieli, tram e luna park: tanti aerei, tutti di fretta', 'skyscrapers, trams and a funfair: lots of planes, all in a hurry'),
    lungo: tr('un quarto aeroporto fra i grattacieli, il più affollato: palloncini scappati dal luna park e un personaggio nuovo, Saetta, il jet che ha sempre fretta ma lascia la mancia', 'a fourth airport among the skyscrapers, the busiest: balloons on the loose from the funfair and a new character, Saetta, the jet who is always in a hurry but leaves a tip'),
    benvenuto: tr('<b>Benvenuto in Città!</b> Il tuo quarto aeroporto, fra i grattacieli: si riparte da una pista e un gate, col lavaggio già pronto. Qui hanno tutti fretta, e ogni tanto dal luna park scappano i <b>palloncini</b>: se finiscono sulla pista, toccali.', '<b>Welcome to the City!</b> Your fourth airport, among the skyscrapers: you start again from one runway and one gate, with the wash ready. Everybody is in a hurry here, and now and then some <b>balloons</b> escape from the funfair: if they end up on the runway, tap them.') },
  deserto: { nome: tr("L'Oasi", 'The Oasis'), in: tr("all'Oasi", 'to the Oasis'), prezzo: 16000, caro: 3, pazienza: 0.85, chi: 'cammilla', imprevisti: { cammelli: 1, sabbia: 2, ospite: 3, pompa: 4 }, tipico: 'cammelli',
    la: tr("l'Oasi", 'the Oasis'), uno: tr("l'Oasi, il tuo quinto aeroporto", 'the Oasis, your fifth airport'), tua: tr("L'Oasi è tua!", 'The Oasis is yours!'),
    breve: tr('il tuo quinto aeroporto, in mezzo al deserto', 'your fifth airport, in the middle of the desert'), detto: tr('dune, palme e cammelli: tanti aerei, tempeste di sabbia e miraggi', 'dunes, palm trees and camels: lots of planes, sandstorms and mirages'),
    lungo: tr("un quinto aeroporto in mezzo al deserto, difficile davvero: cammelli in pista, tempeste di sabbia, miraggi e un personaggio nuovo, Cammilla, l'aereo con le gobbe", 'a fifth airport in the middle of the desert, really hard: camels on the runway, sandstorms, mirages and a new character, Cammilla, the plane with humps'),
    benvenuto: tr("<b>Benvenuto all'Oasi!</b> Il tuo quinto aeroporto, in mezzo al deserto: si riparte da una pista e un gate, col lavaggio già pronto. Se i <b>cammelli</b> si fermano sulla pista, toccali; quando arriva la <b>tempesta di sabbia</b> chi è in cielo si sporca tutto. E se vedi un aereo che trema… sarà vero?", '<b>Welcome to the Oasis!</b> Your fifth airport, in the middle of the desert: you start again from one runway and one gate, with the wash ready. If the <b>camels</b> stop on the runway, tap them; when a <b>sandstorm</b> comes, the planes in the sky get all dirty. And if you see a plane shimmering… is it really there?') },
  luna: { nome: tr('La Luna', 'The Moon'), in: tr('sulla Luna', 'to the Moon'), prezzo: 21000, caro: 3.5, pazienza: 0.84, chi: 'cosmo', imprevisti: { disco: 1, stelle: 2, ospite: 3, pompa: 4 }, tipico: 'disco',
    la: tr('la Luna', 'the Moon'), uno: tr('la Luna, il tuo sesto aeroporto', 'the Moon, your sixth airport'), tua: tr('La Luna è tua!', 'The Moon is yours!'),
    breve: tr('il tuo sesto aeroporto, fra i crateri', 'your sixth airport, among the craters'), detto: tr('crateri, razzi e marzianini: si atterra a saltelli', 'craters, rockets and little Martians: planes bounce as they land'),
    lungo: tr('un sesto aeroporto, sulla Luna: la gravità è leggera e si atterra a saltelli, i marzianini fanno il picnic in pista, piovono stelle cadenti e c’è un personaggio nuovo, Cosmo, la navetta distratta', 'a sixth airport, on the Moon: gravity is light and planes bounce as they land, little Martians have picnics on the runway, shooting stars rain down and there is a new character, Cosmo, the absent-minded shuttle'),
    benvenuto: tr('<b>Benvenuto sulla Luna!</b> Il tuo sesto aeroporto, fra i crateri: si riparte da una pista e un gate, col lavaggio già pronto. Qui la gravità è leggera, e gli aerei <b>atterrano a saltelli</b>: nel negozio c’è la <b>calamita</b>, che li tiene giù. Se i <b>marzianini</b> fanno il picnic in pista, toccali. E occhio a <b>Cosmo</b>: ogni tanto si ricorda all’ultimo di una cosa.', '<b>Welcome to the Moon!</b> Your sixth airport, among the craters: you start again from one runway and one gate, with the wash ready. Gravity is light here, and planes <b>bounce as they land</b>: the shop has a <b>magnet</b> that holds them down. If the <b>little Martians</b> have a picnic on the runway, tap them. And watch out for <b>Cosmo</b>: now and then he remembers something at the last minute.') },
  cameretta: { nome: tr('La Cameretta', 'The Bedroom'), in: tr('nella Cameretta', 'to the Bedroom'), prezzo: 27000, caro: 4, pazienza: 0.82, chi: 'foglietto', imprevisti: { gatto: 1, robot: 2, ospite: 3, buio: 4, pompa: 5 }, tipico: 'gatto',
    la: tr('la Cameretta', 'the Bedroom'), uno: tr('la Cameretta, il tuo settimo aeroporto', 'the Bedroom, your seventh airport'), tua: tr('La Cameretta è tua!', 'The Bedroom is yours!'),
    breve: tr('il tuo settimo aeroporto, sul tappeto', 'your seventh airport, on the carpet'), detto: tr('un aeroporto giocattolo sul tappeto, col gattone che dorme in pista', 'a toy airport on the carpet, with a big cat asleep on the runway'),
    lungo: tr("l'ultimo aeroporto, sul tappeto della stanza di un bambino: il gattone si addormenta in pista, passa il robot aspirapolvere, la mamma spegne la luce e c'è un personaggio nuovo, Foglietto, l'aereo di carta", "the last airport, on the carpet of a child's bedroom: a big cat falls asleep on the runway, the robot vacuum cleaner comes by, mum turns off the light and there is a new character, Foglietto, the paper plane"),
    benvenuto: tr("<b>Benvenuto nella Cameretta!</b> L'ultimo aeroporto, sul tappeto della stanza di un bambino: si riparte da una pista e un gate, col lavaggio già pronto. Se il <b>gattone</b> si addormenta in pista, toccalo. Quando passa il <b>robot aspirapolvere</b> a terra ci si ferma, ma poi sono tutti puliti. E <b>Foglietto</b> è di carta: niente benzina e niente acqua, solo un po' di scotch in officina. Guarda bene i disegni sul muro…", "<b>Welcome to the Bedroom!</b> The last airport, on the carpet of a child's room: you start again from one runway and one gate, with the wash ready. If the <b>big cat</b> falls asleep on the runway, tap it. When the <b>robot vacuum cleaner</b> comes by, everybody on the ground stops, but then they are all clean. And <b>Foglietto</b> is made of paper: no fuel and no water, just a bit of sticky tape in the workshop. Have a good look at the drawings on the wall…") }
};
const ORDINE_LUOGHI = ['campagna', 'mare', 'monti', 'citta', 'deserto', 'luna', 'cameretta'];
const LUOGO = (() => {
  if (TEST || VETRINA) return LUOGHI[Q.get('luogo')] ? Q.get('luogo') : 'campagna';
  try { const l = localStorage.getItem('aeroportino.luogo'); return LUOGHI[l] && (JSON.parse(localStorage.getItem('aeroportino.negozio')) || {})[l + 'Mio'] ? l : 'campagna'; } catch (e) { return 'campagna'; }
})();
const MARE = LUOGO === 'mare', MONTI = LUOGO === 'monti', CITTA = LUOGO === 'citta', DESERTO = LUOGO === 'deserto', LUNA = LUOGO === 'luna', CAMERETTA = LUOGO === 'cameretta', FANTASIA = LUNA || CAMERETTA, PRIMO = LUOGO === 'campagna', QUI = LUOGHI[LUOGO];
const CHIAVE = PRIMO ? 'aeroportino.' : `aeroportino.${LUOGO}.`;   // le memorie di questo aeroporto

/* ---------------- colori ---------------- */
const C = {
  cielo: '#cfe8f2', erba: '#bfe2a3', erba2: '#b3db97', pista: '#8e9299', bianco: '#ffffff', taxi: '#aab0b6',
  piazzale: '#c9cdd2', giallo: '#f2c94c', terminal: '#f7f2e8', vetro: '#9fd2ea', tetto: '#e4dccb',
  pompa: '#5ea7d8', serbatoio: '#f3f6f8', officina: '#b9a5e2', officinaScuro: '#7c65b3', pavimento: '#bdb8b0',
  foglia: '#6dbb72', foglia2: '#5aa864', foglia3: '#86c97a', tronco: '#a8784f', nuvola: '#ffffff', sosta: '#4f8fd0',
  pippo: '#f4c542', lilla: '#b79ce0', bruno: '#ee8a4e', gigia: '#6fb3e0',
  bianco_aereo: '#f6f3ec', ali: '#e7e2d8', motore: '#d9d3c7', finestrino: '#7fb2cf',
  occhio: '#2b2a28', guancia: '#f29bae', bocca: '#2b2a28', ruota: '#3d3b38', elica: '#8a857c',
  manica: '#f08a4b', palo: '#d9d4cc', oro: '#f2b632', scuro: '#55524d',
  lavaggio: '#8fd0e6', lavaggioScuro: '#4f9fbf', spazzola: '#3f7fd6', spazzola2: '#8cc0f2', fango: '#6b5338', fango2: '#8a7556', sporco: '#bca67f', sporcoAli: '#a58e66', cemento: '#a8a39b', rotaia: '#dfe2e6',
  asfalto: '#a3a6aa', strisce: '#f4f4ef', roggia: '#9fd0e0', argine: '#a6cc8a', sterrato: '#dccfb1', recinto: '#c4c9ce',
  muro: '#f0e5d2', coppi: '#d98a69', fienile: '#c98f6d', fieno: '#e9cf7c', silo: '#e5e1d9', finestra: '#6f7f8c',
  pioppo: '#6fa86a', pioppo2: '#7fb974', pioppo3: '#5f9a61', siepe: '#7cb46c', siepe2: '#8cc27a', vetroAuto: '#d2e4ec',
  luce: '#fffbe2', luceVerde: '#7fe08c', luceRossa: '#ff7b6c', goccia: '#a9def5', sala: '#4f6f82', vialetto: '#d9d3c4'
};

// l'Isola: mare, sabbia, case bianche coi tetti di coppi
// (27/12 pomeriggio: «non si capisce la differenza tra un gioco e l'altro») il terreno dentro la recinzione è diverso in ogni aeroporto:
// il prato in Campagna, la sabbia all'Isola, la neve in Montagna, il piazzale a lastre con le aiuole in Città
if (MARE) Object.assign(C, { erba: '#f2e2b6', erba2: '#e8d5a0', terminal: '#ffffff', tetto: '#ee9a76', recinto: '#f4f1e8', vialetto: '#efe2bf' });
// la Montagna: prato gelato con le chiazze di neve, il terminal di legno coi tetti bianchi, lo steccato
if (MONTI) Object.assign(C, { erba: '#eaf1f6', erba2: '#d9e6ef', terminal: '#dcae80', tetto: '#fbfdff', recinto: '#a98262', vialetto: '#e3ddd2', nuvola: '#f4f8fb' });
// la Città: il prato curato, il terminal di vetro e cemento chiaro, la cancellata
if (CITTA) Object.assign(C, { erba: '#e3dfd5', erba2: '#b5d692', terminal: '#f3f5f7', tetto: '#8fb3cc', recinto: '#8e9aa5', vialetto: '#e6e2d8' });
// l'Oasi: terra rossa battuta dentro la recinzione, sabbia fuori; il terminal di terra chiara coi tetti di coccio
if (DESERTO) Object.assign(C, { erba: '#e2a67c', erba2: '#d99769', terminal: '#fbeed6', tetto: '#cf7a52', recinto: '#9a6a45', vialetto: '#f1dfba', nuvola: '#fffaf0' });
// la Luna: polvere grigio lilla, il terminal bianco coi tetti viola
if (LUNA) Object.assign(C, { erba: '#bcb9cf', erba2: '#aeabc4', terminal: '#fbfaff', tetto: '#8f86c9', recinto: '#8b87a6', vialetto: '#e3e1ee', asfalto: '#8d8aa3', pista: '#77758c', taxi: '#94929f', nuvola: '#ffffff' });
// la Cameretta: il tappeto verde chiaro, il terminal crema col tetto rosso, come un gioco di legno
if (CAMERETTA) Object.assign(C, { erba: '#cfe6c0', erba2: '#bfdcae', terminal: '#fff3d9', tetto: '#e8534a', recinto: '#c98f56', vialetto: '#f3e4c8', asfalto: '#8f959e', pista: '#7f858f', nuvola: '#ffffff' });
C.ondina = '#35b9a6'; C.fiocco = '#e4574d'; C.saetta = '#86c440'; C.cammilla = '#cf9a5e'; C.cosmo = '#7f8ff0'; C.foglietto = '#fbeccb';
const FUORI = MARE ? '#5fbcd8' : MONTI ? '#f6fafd' : CITTA ? '#dedbd2' : DESERTO ? '#efd09a' : LUNA ? '#c3c0d4' : CAMERETTA ? '#d9a66e' : C.erba;   // quello che c'è tutt'attorno: il mare, la neve, i marciapiedi, i campi
// (27/12 sera: «evidenzia meglio i gates, la pulizia, le aree di sosta») ogni tipo di posto ha il suo colore: la zona a terra, l'insegna,
// l'icona nel fumetto. Così si vede a colpo d'occhio dove deve andare l'aereo
const ZONE = { gate: '#eda91c', officina: '#7a5cc4', lavaggio: '#18a9d6', pompa: '#e0483c', sosta: '#3b6fd4' };

/* ---------------- utilità ---------------- */
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const angolo = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
function semeCasuale(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const caso = TEST ? semeCasuale(Number(Q.get('seme')) || 7) : Math.random;   // nella prova: ?seme=N per un'altra sequenza
const unoDi = l => l[Math.floor(caso() * l.length)];

/* ---------------- motore 3D ---------------- */
const tela = document.getElementById('tela');
const renderer = new THREE.WebGLRenderer({ canvas: tela, antialias: true, preserveDrawingBuffer: (TEST && !FILM) || Q.has('foto') });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
const scena = new THREE.Scene();
scena.background = new THREE.Color(FUORI);

const camera = FILM ? new THREE.PerspectiveCamera(40, 1, 0.4, 1200) : new THREE.OrthographicCamera(-10, 10, 10, -10, 0.1, 400);
const MIRA = V(0, 0, -3);
const SBIECO = 0.05, ELEV = [0.56, 0.6, 0.64, 0.68, 0.72, 0.76, 0.8];   // (27/12 sera) di quanto è di sbieco; le inclinazioni fra cui sceglie (adatta): seno dell'angolo dall'orizzonte
const DIR_CAM = V(VETRINA ? 0.22 : SBIECO, 1, 1).normalize();   // di sbieco dall'alto, come guardare un plastico
const VERSO_DI_NOI = Math.atan2(DIR_CAM.x, DIR_CAM.z);   // la direzione in cui un aereo ci guarda in faccia

const emisfero = new THREE.HemisphereLight(0xffffff, MONTI ? 0xb4c3d2 : CITTA ? 0xb3b8b4 : DESERTO ? 0xd9b88a : LUNA ? 0x8f8bb0 : CAMERETTA ? 0xcfa77c : 0x9fbf86, 1.25); scena.add(emisfero);
const sole = new THREE.DirectionalLight(MONTI ? 0xf6f8ff : 0xfff3df, 2.0);
sole.position.set(-14, 30, 16); sole.target.position.set(0, 0, -3);
sole.castShadow = true; sole.shadow.mapSize.set(2048, 2048);
Object.assign(sole.shadow.camera, { left: -36, right: 36, top: 30, bottom: -30, near: 1, far: 90 });
sole.shadow.bias = -0.0004; sole.shadow.normalBias = 0.03; sole.shadow.radius = 2.5;
scena.add(sole, sole.target);

const MAT = {};
const mat = col => MAT[col] || (MAT[col] = new THREE.MeshLambertMaterial({ color: col }));
function mesh(geo, col, { x = 0, y = 0, z = 0, ombra = true, riceve = true, padre = scena } = {}) {
  const m = new THREE.Mesh(geo, typeof col === 'string' ? mat(col) : col);
  m.position.set(x, y, z); m.castShadow = ombra; m.receiveShadow = riceve; padre.add(m); return m;
}
const PICK = [];   // cose che si possono toccare

// il prato e le nuvole restano sempre; l'aeroporto (AERO) si ricostruisce a ogni giornata
const TERRA = mesh(new THREE.PlaneGeometry(FILM ? 1600 : 320, FILM ? 1600 : 320), FUORI, { ombra: false }); TERRA.rotation.x = -Math.PI / 2;
const nuvole = [];
{ const r = semeCasuale(5), matN = new THREE.MeshLambertMaterial({ color: C.nuvola, transparent: true, opacity: 0.92 });
  for (let i = 0; i < 6; i++) {
    const g = new THREE.Group();
    for (let k = 0; k < 4; k++) { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(0.9 + r() * 0.7, 1), matN); s.position.set(k * 1.1 - 1.6, r() * 0.4, (r() - .5) * 0.8); s.scale.y = 0.7; g.add(s); }
    g.position.set(-40 + i * 15 + r() * 4, 12 + r() * 2, -26 + r() * 22);
    g.visible = !FANTASIA; scena.add(g); nuvole.push(g);   // (sulla Luna e nella Cameretta niente nuvole)
  } }

/* ---------------- le giornate: gli aerei aumentano piano piano, l'aeroporto cresce ----------------
   piste, gate, pompe, officine, lavaggi, soste: quanti ce ne sono · tipi: chi può arrivare
   (dal 25/12 sera gate, pompe, officine e piazzole di sosta restano uno: quelli in più si comprano e basta, per non confondere;
   da solo arriva ancora, con la giornata 5, il primo lavaggio, che è un servizio nuovo. Dal 27/12, a tarda sera, si comprano anche le
   piste: «si parte da una sola pista e poi si acquistano»)
   aerei: quanti ne arrivano in tutto · insieme: quanti al massimo nello stesso momento · ogni: secondi fra un arrivo e l'altro */
const GIORNATE = [null,
  { piste: 1, gate: 1, pompe: 1, officine: 1, lavaggi: 0, soste: 1, tipi: ['pippo'], aerei: 5, insieme: 2, ogni: 22 },
  { piste: 1, gate: 1, pompe: 1, officine: 1, lavaggi: 0, soste: 1, tipi: ['pippo', 'lilla'], aerei: 6, insieme: 2, ogni: 19 },
  { piste: 1, gate: 1, pompe: 1, officine: 1, lavaggi: 0, soste: 1, tipi: ['pippo', 'lilla', 'bruno'], aerei: 7, insieme: 3, ogni: 18 },
  { piste: 1, gate: 1, pompe: 1, officine: 1, lavaggi: 0, soste: 1, tipi: ['pippo', 'lilla', 'bruno', 'gigia'], aerei: 8, insieme: 3, ogni: 17 },
  { piste: 1, gate: 1, pompe: 1, officine: 1, lavaggi: 1, soste: 1, tipi: ['pippo', 'lilla', 'bruno', 'gigia'], aerei: 9, insieme: 4, ogni: 16 },
  { piste: 1, gate: 1, pompe: 1, officine: 1, lavaggi: 1, soste: 1, tipi: ['pippo', 'lilla', 'bruno', 'gigia'], aerei: 10, insieme: 4, ogni: 15 },
  { piste: 1, gate: 1, pompe: 1, officine: 1, lavaggi: 1, soste: 1, tipi: ['pippo', 'lilla', 'bruno', 'gigia'], aerei: 11, insieme: 5, ogni: 14 },
];
// l'Isola è per chi ha già imparato: il lavaggio dal primo giorno, più aerei e più fitti, meno pazienza (PAZIENTI)
// la Montagna è più difficile: ancora un aereo in più, ancora meno pazienza, e le piste che gelano; la Città è la più affollata
if (!PRIMO) GIORNATE.splice(1, GIORNATE.length - 1, ...(MARE ? [[8, 3, 18, 'pippo lilla ondina'], [9, 3, 17, 'pippo lilla ondina bruno'], [10, 4, 16.5], [11, 4, 15.5], [12, 5, 14.5], [13, 5, 13.5], [14, 6, 12.5]]
  : CITTA ? [[9, 3, 20, 'pippo lilla saetta'], [10, 3, 18.5, 'pippo saetta bruno lilla'], [11, 4, 16.5], [13, 4, 15], [14, 5, 13.5], [15, 5, 12.5], [16, 6, 11.5]]
  : DESERTO ? [[9, 3, 19.5, 'pippo lilla cammilla'], [11, 4, 18, 'pippo cammilla bruno lilla'], [12, 4, 16], [14, 5, 14.5], [15, 5, 13], [16, 6, 12], [18, 7, 11]]
  : LUNA ? [[10, 3, 19, 'pippo lilla cosmo'], [11, 4, 17.5, 'pippo cosmo bruno lilla'], [13, 4, 15.5], [14, 5, 14], [15, 5, 12.5], [17, 6, 11.5], [18, 7, 10.8]]
  : CAMERETTA ? [[10, 3, 18.5, 'pippo lilla foglietto'], [12, 4, 17, 'pippo foglietto bruno lilla'], [14, 4, 15], [15, 5, 13.5], [16, 6, 12.3], [18, 7, 11.3], [19, 7, 10.6]]
  : [[8, 3, 21, 'pippo pippo fiocco'], [9, 3, 19.5, 'pippo bruno fiocco lilla'], [10, 4, 17], [12, 4, 15.5], [13, 5, 14], [14, 5, 13], [15, 6, 12]])
  .map(([aerei, insieme, ogni, tipi]) => ({ piste: 1, gate: 1, pompe: 1, officine: 1, lavaggi: 1, soste: 1, tipi: (tipi || `pippo lilla ${QUI.chi} bruno gigia`).split(' '), aerei, insieme, ogni })));
const PAZIENTI = QUI.pazienza;
function giornata(n) {
  if (n < GIORNATE.length) return GIORNATE[n];
  const u = GIORNATE[GIORNATE.length - 1], k = n - GIORNATE.length + 1;   // dopo l'ultima: solo più aerei, più fitti
  return { ...u, aerei: u.aerei + k, ogni: Math.max(9, u.ogni - 0.6 * k) };
}

/* ---------------- le monete e i miglioramenti comprati (restano fra una giornata e l'altra) ---------------- */
const NEGOZIO = 'aeroportino.negozio';
// (27/12, a tarda sera) prima le piste arrivavano da sole: chi le aveva già se le ritrova come comprate, e non sparisce niente
function pisteDiPrima() {
  let d = 1; try { d = Math.max(Number(localStorage.getItem(CHIAVE + 'giornata')) || 1, (JSON.parse(localStorage.getItem(CHIAVE + 'partita')) || {}).giorno || 1); } catch (e) { }
  return MARE ? (d >= 5 ? 2 : 1) : MONTI || CITTA || DESERTO || FANTASIA ? 0 : d >= 6 ? 2 : d >= 3 ? 1 : 0;
}
const NEG = (() => {
  const base = { miei: {}, altri: {}, monete: 0, livelli: { gate: 1, pompa: 1, officina: 1, lavaggio: 1, sala: 0, riscaldo: 0, pozzo: 0, calamita: 0, pile: 0 }, extra: { pista: 0, gate: 0, pompa: 0, officina: 0, lavaggio: 0, sosta: 0 }, belli: {}, trav: [] };
  // (27/12 sera) monete e travestimenti sono di tutti gli aeroporti; livelli, extra e belli di quello dove si gioca; quelli degli altri
  // restano in «altri» e si riscrivono uguali (salvaNegozio). In memoria la Campagna sta dov'è sempre stata, l'Isola in «mare» e la
  // Montagna in «monti»; miei: gli aeroporti comprati (in memoria mareMio, montiMio, cittaMio, desertoMio)
  try {
    const n = !TEST && JSON.parse(localStorage.getItem(NEGOZIO));
    if (n && n.livelli) {
      const di = l => l === 'campagna' ? { livelli: n.livelli, extra: n.extra, belli: n.belli } : n[l], mio = di(LUOGO) || {}, miei = {}, altri = {};
      for (const l of ORDINE_LUOGHI) { if (l !== 'campagna') miei[l] = !!n[l + 'Mio']; if (l !== LUOGO) altri[l] = di(l); }
      if (mio.extra && !('pista' in mio.extra)) mio.extra.pista = pisteDiPrima();
      return { v: n.v | 0, monete: Math.max(0, n.monete | 0), livelli: { ...base.livelli, ...mio.livelli }, extra: { ...base.extra, ...(mio.extra || {}) }, belli: { ...(mio.belli || {}) },
        trav: Array.isArray(n.trav) ? n.trav.filter(x => typeof x === 'string') : [], miei, altri };
    }
  } catch (e) { }
  return base;
})();
// nella prova: ?extra=gate:1,officina:1 (posti comprati) e ?livello=3 (tutti gli edifici a quel livello)
if (TEST && Q.has('extra')) for (const p of Q.get('extra').split(',')) { const [k, n] = p.split(':'); if (k in NEG.extra) NEG.extra[k] = Number(n) || 1; }
if (TEST && Q.has('livello')) for (const k of ['gate', 'pompa', 'officina', 'lavaggio']) NEG.livelli[k] = clamp(Number(Q.get('livello')) || 1, 1, 3);
if (TEST && Q.has('riscaldo')) NEG.livelli.riscaldo = clamp(Number(Q.get('riscaldo')) || 1, 1, 2);   // ?riscaldo=1 o 2: i riscaldatori della pista
if (TEST && Q.has('pozzo')) NEG.livelli.pozzo = clamp(Number(Q.get('pozzo')) || 1, 1, 2);   // ?pozzo=1 o 2: il pozzo dell'Oasi
if (TEST && Q.has('calamita')) NEG.livelli.calamita = clamp(Number(Q.get('calamita')) || 1, 1, 2);   // ?calamita=1 o 2: la calamita della Luna
if (TEST && Q.has('pile')) NEG.livelli.pile = clamp(Number(Q.get('pile')) || 1, 1, 2);   // ?pile=1 o 2: le pile della Cameretta
if (TEST) for (const l of ORDINE_LUOGHI.slice(1, ORDINE_LUOGHI.indexOf(LUOGO) + 1)) NEG.miei[l] = true;
function salvaNegozio() {
  if (TEST) return;
  const di = l => l === LUOGO ? { livelli: NEG.livelli, extra: NEG.extra, belli: NEG.belli } : NEG.altri[l], tutto = { v: NEG.v, monete: NEG.monete, trav: NEG.trav, ...di('campagna') };
  for (const l of ORDINE_LUOGHI.slice(1)) { tutto[l + 'Mio'] = !!NEG.miei[l]; tutto[l] = di(l); }
  try { localStorage.setItem(NEGOZIO, JSON.stringify(tutto)); } catch (e) { }
}
// gli aeroporti: quelli che hai, il prossimo da comprare (uno alla volta, in ordine) e se le monete bastano già
const luoghiMiei = () => ORDINE_LUOGHI.filter(l => l === 'campagna' || NEG.miei[l]);
const prossimoLuogo = () => ORDINE_LUOGHI.find(l => l !== 'campagna' && !NEG.miei[l]) || null;
const luogoPronto = () => { const l = prossimoLuogo(); return l && NEG.monete >= LUOGHI[l].prezzo ? l : null; };
// si va in un altro aeroporto: qui resta tutto com'è, e si ritrova tornando
function cambiaLuogo(l) { if (l === LUOGO || !luoghiMiei().includes(l)) return; salvaNegozio(); salvaPartita(); try { localStorage.setItem('aeroportino.luogo', l); } catch (e) { } location.reload(); }
// cosa si compra (regola del 25/12 pomeriggio): per gate, pompe, officine e lavaggi prima il NUMERO, uno in più alla volta, fino al
// massimo (MAX_POSTI); arrivati al massimo, ogni acquisto ingrandisce gli edifici di quel tipo e li rende più veloci (livelli 2 e 3:
// VELOCITA ×1,5 e ×2; vedi costruisci). La sala d'attesa con la musica si compra una volta. Il negozio si apre in ogni momento.
// (25/12 sera: fino a 3 anche officine, lavaggi e piazzole di sosta; più posti, più largo l'aeroporto: e sul telefono più piccolo)
const MAX_POSTI = { pista: 3, gate: 3, pompa: 3, officina: 3, lavaggio: 3, sosta: 3 };
const CFG_DI = { pista: 'piste', gate: 'gate', pompa: 'pompe', officina: 'officine', lavaggio: 'lavaggi', sosta: 'soste' };
const MERCE = [
  { k: 'pista', nome: tr('Pista', 'Runway'), piu: [180, 300], prezzi: [0, 0], max: 1, uno: tr('una pista in più', 'one more runway'),
    cosa: tr('si atterra e si decolla senza fare la fila', 'planes land and take off without queueing') },
  // (richiesta del 27/12 notte: «dei riscaldatori che asciugano la pista ghiacciata per accelerare e risolvere il problema») valgono per
  // tutte le piste; si vendono solo dove gela (vedi gelaQui), dal giorno in cui può gelare
  { k: 'riscaldo', nome: tr('Riscaldatori della pista', 'Runway heaters'), prezzi: [0, 200, 400], max: 2, uno: tr('i riscaldatori della pista', 'the runway heaters'),
    fino: ['', tr('accanto alle piste: quando gela, sciolgono il ghiaccio da soli in pochi secondi', 'beside the runways: when it freezes, they melt the ice by themselves in a few seconds'), tr("sotto l'asfalto: il ghiaccio si scioglie appena si forma", 'under the tarmac: the ice melts as soon as it forms')] },
  // (28/12) all'Oasi, dove si sporcano tutti, al posto dei riscaldatori c'è il pozzo: ogni lavaggio finisce prima (VEL_POZZO)
  { k: 'pozzo', nome: tr("Pozzo dell'Oasi", 'Oasis well'), prezzi: [0, 250, 450], max: 2, uno: tr('il pozzo per il lavaggio', 'the well for the wash'),
    fino: ['', tr('accanto a ogni lavaggio: con più acqua si lava un terzo più in fretta', 'beside every wash: with more water, planes are washed a third faster'), tr("la ruota che tira su l'acqua: si lava quasi il doppio più in fretta", 'a wheel that draws up the water: planes are washed almost twice as fast')] },
  // (31/12) sulla Luna gli aerei atterrano a saltelli e ci mettono di più a fermarsi: la calamita li tiene giù (vedi atterra)
  { k: 'calamita', nome: tr('Calamita', 'Magnet'), prezzi: [0, 230, 420], max: 2, uno: tr('la calamita per gli atterraggi', 'the landing magnet'),
    fino: ['', tr('in fondo a ogni pista: gli aerei atterrano senza saltelli e liberano prima la pista', 'at the end of every runway: planes land without bouncing and clear the runway sooner'), tr('più grande e più forte: la pista si libera in un attimo', 'bigger and stronger: the runway is clear in no time')] },
  // (31/12) nella Cameretta l'aeroporto è un giocattolo, e va a pile: con quelle nuove a terra si gira più svelti (vedi V_TAXI)
  { k: 'pile', nome: tr('Pile nuove', 'New batteries'), prezzi: [0, 260, 480], max: 2, uno: tr('le pile nuove', 'the new batteries'),
    fino: ['', tr('accanto al parcheggio: a terra gli aerei si muovono più in fretta', 'next to the car park: planes move faster on the ground'), tr('due pile giganti: a terra si fila via come il vento', 'two giant batteries: planes whizz about on the ground')] },
  { k: 'gate', nome: 'Gate', piu: [200, 300], prezzi: [0, 0, 150, 400], max: 3, uno: tr('un gate in più: il terminal si allunga', 'one more gate: the terminal gets longer'),
    cosa: tr('i passeggeri scendono e salgono più in fretta, e il terminal cresce di un piano', 'passengers get off and on faster, and the terminal grows a floor') },
  { k: 'pompa', nome: tr('Pompa', 'Fuel pump'), piu: [150, 250], prezzi: [0, 0, 120, 320], max: 3, uno: tr('una pompa in più', 'one more fuel pump'),
    cosa: tr('riempie il serbatoio più in fretta: distributore doppio col serbatoio, poi la pensilina', 'fills the tank faster: a double pump with a tank, then a canopy') },
  { k: 'officina', nome: tr('Officina', 'Workshop'), piu: [180, 280], prezzi: [0, 0, 120, 320], max: 3, uno: tr("un'officina in più", 'one more workshop'),
    cosa: tr("ripara più in fretta: l'hangar si ingrandisce, poi arrivano la gru e i fari", 'repairs faster: the hangar gets bigger, then a crane and floodlights arrive') },
  { k: 'lavaggio', nome: tr('Lavaggio', 'Wash'), piu: [220, 320], prezzi: [0, 0, 120, 320], max: 3, uno: tr('un lavaggio in più', 'one more wash'),
    cosa: tr("lava più in fretta: l'hangar si alza, coi serbatoi dell'acqua", 'washes faster: the hangar gets taller, with water tanks') },
  { k: 'sosta', nome: tr('Piazzola di sosta', 'Parking spot'), piu: [100, 180], prezzi: [0, 0], max: 1, uno: tr('una piazzola di sosta in più', 'one more parking spot'),
    cosa: tr('chi aspetta il suo turno ha un posto dove fermarsi', 'planes waiting for their turn have somewhere to stop') },
  { k: 'sala', nome: tr("Sala d'attesa con la musica", 'Waiting room with music'), cosa: tr('chi aspetta perde la pazienza più piano', 'waiting planes lose patience more slowly'), prezzi: [0, 250], max: 1 },
];
// (25/12, a tarda sera; richiesta: «partiamo dal 2», cioè cosa fare con le monete quando si è comprato tutto) gli ABBELLIMENTI:
// si comprano una volta, non cambiano il gioco, fanno più bello l'aeroporto (vedi abbellimenti); e i TRAVESTIMENTI DA COLLEZIONE
// (travestimenti.js, quelli col prezzo): arrivano solo dopo averli comprati, e il primo aereo dopo l'acquisto arriva vestito così
const BELLI = [
  { k: 'aiuole', prezzo: 150, plur: true, nome: tr('Aiuole fiorite', 'Flower beds'), cosa: tr("fiori di tutti i colori sul prato dell'aeroporto", 'flowers of every colour on the airport lawn'), uno: tr('le aiuole fiorite', 'the flower beds'), fatto: tr('Già comprate', 'Bought') },
  { k: 'bandiere', prezzo: 200, plur: true, nome: tr('Bandiere', 'Flags'), cosa: tr('bandiere che sventolano, coi colori degli aeroplanini', 'flags waving in the colours of the little planes'), uno: tr('le bandiere', 'the flags'), fatto: tr('Già comprate', 'Bought') },
  { k: 'gelateria', prezzo: 250, nome: tr('Gelateria', 'Ice-cream kiosk'), cosa: tr('un chiosco col cono gigante sul tetto, e chi si gusta il gelato', 'a kiosk with a giant cone on the roof, and people enjoying an ice cream'), uno: tr('la gelateria', 'an ice-cream kiosk'), fatto: tr('Già comprata', 'Bought') },
  { k: 'fontana', prezzo: 300, nome: tr('Fontana', 'Fountain'), cosa: tr("una fontana con gli zampilli d'acqua", 'a fountain with jets of water'), uno: tr('la fontana', 'a fountain'), fatto: tr('Già comprata', 'Bought') },
  { k: 'lucine', prezzo: 350, plur: true, nome: tr('Lucine', 'Fairy lights'), cosa: tr('lucine colorate sul terminal e sulla torre, che si accendono a turno', 'coloured lights on the terminal and the tower, lighting up in turn'), uno: tr('le lucine', 'the fairy lights'), fatto: tr('Già comprate', 'Bought') },
];
// all'Isola tutto costa una volta e mezza, in Montagna il doppio, in Città due volte e mezza, all'Oasi il triplo, sulla Luna tre volte e mezza, nella Cameretta quattro (i travestimenti no: valgono dappertutto)
if (!PRIMO) { const caro = p => Math.round(p * QUI.caro / 10) * 10; for (const m of MERCE) { if (m.piu) m.piu = m.piu.map(caro); m.prezzi = m.prezzi.map(caro); } for (const b of BELLI) b.prezzo = caro(b.prezzo); }
const TRAV_NUOVI = TRAVESTIMENTI.filter(t => t.prezzo);
let TRAV_NUOVO = null;   // il travestimento appena comprato: lo porta il prossimo aereo che arriva
function nuovoTravestimento() {   // (con tutti e soli i 12 soliti il caso pesca come prima: le prove restano uguali)
  const t = TRAV_NUOVO && TRAVESTIMENTI.find(x => x.id === TRAV_NUOVO); TRAV_NUOVO = null;
  return t || scegliTravestimento(caso, x => !x.prezzo || NEG.trav.includes(x.id));
}
// nella prova: ?belli=tutti (o aiuole,fontana…) e ?trav=tutti (o pirata,mago…)
if (TEST && Q.has('belli')) for (const k of Q.get('belli') === 'tutti' ? BELLI.map(b => b.k) : Q.get('belli').split(',')) NEG.belli[k] = true;
if (TEST && Q.has('trav')) NEG.trav = Q.get('trav') === 'tutti' ? TRAV_NUOVI.map(t => t.id) : Q.get('trav').split(',');
// quanti posti di un tipo ci sono in una giornata: uno più quelli comprati, fino al massimo (il lavaggio arriva con la giornata 5)
function quanti(k, n = G.giorno) { const base = giornata(n)[CFG_DI[k]] || 0; return base ? Math.min(MAX_POSTI[k], base + (NEG.extra[k] || 0)) : 0; }
// 25/12 sera: chi aveva già un aeroporto cresciuto da solo (prima gate, pompe, officine e la seconda piazzola arrivavano con le
// giornate) se li ritrova come comprati, così non sparisce niente; si fa una volta sola (NEG.v: 2 gate, pompe e officine; 3 piazzole)
if (PRIMO && (NEG.v | 0) < 3) {
  let d = 1;
  try { d = Math.max(Number(localStorage.getItem('aeroportino.giornata')) || 1, (JSON.parse(localStorage.getItem('aeroportino.partita')) || {}).giorno || 1); } catch (e) { }
  if (!TEST) {
    if (!NEG.v) {
      const primaDaSoli = { gate: d >= 7 ? 3 : d >= 4 ? 2 : 1, pompa: d >= 5 ? 2 : 1, officina: d >= 6 ? 2 : 1 }, vecchioMax = { gate: 3, pompa: 3, officina: 2 };
      for (const k in primaDaSoli) NEG.extra[k] = Math.min(vecchioMax[k], primaDaSoli[k] + (NEG.extra[k] || 0)) - 1;
    }
    if (d >= 2) NEG.extra.sosta = Math.max(NEG.extra.sosta || 0, 1);
  }
  NEG.v = 3; salvaNegozio();
}
const gelaQui = () => !!QUI.imprevisti.ghiaccio && G.giorno >= QUI.imprevisti.ghiaccio;   // le piste possono già gelare?
function conAcquisti(n) { const c = { ...giornata(n) }; for (const k in CFG_DI) c[CFG_DI[k]] = quanti(k, n); return c; }
const PREMIO_TIMBRO = 25;   // TinEuro in più per ogni timbro a fine giornata (le altre: una per passeggero o pacco)
const PREMIO_GIORNATA = 50;   // il premio per aver superato una giornata: 50 TinEuro per il numero della giornata (la 1: 50, la 5: 250…)

/* ---------------- l'aeroporto, costruito per la giornata ---------------- */
const AERO = new THREE.Group(); scena.add(AERO);
const am = (geo, col, o = {}) => mesh(geo, col, { padre: AERO, ...o });
const box = (w, h, d, col, o) => am(new THREE.BoxGeometry(w, h, d), col, o);
const cil = (rt, rb, h, seg, col, o) => am(new THREE.CylinderGeometry(rt, rb, h, seg), col, o);
const INVISIBILE = new THREE.MeshBasicMaterial({ visible: false });
// (27/12 sera) larghezza di una piazzola per tipo (le ali più larghe sono 5,4) · spazio fra una zona e l'altra · fra il centro della
// piazzola e la sua via · la z della prima fila di piazzole e della prima via (gli edifici del terminal stanno a -9…-6)
const LATO = { gate: 5.8, officina: 5.8, lavaggio: 6.6, pompa: 6.4, sosta: 5.8 }, STACCO = 0.6, SCARTO = 5.5, ZS = -2.3, ZT = ZS + SCARTO;
// fra una via e l'altra: se fra le due c'è una riga di piazzole a sud della prima, o niente · dall'ultima via alla prima pista ·
// fra una pista e l'altra · larghezza delle piste · mezza lunghezza minima (dal centro al raccordo)
const DZ_PIENA = 22, DZ_VUOTA = 17, PZ = 10.7, DPZ = 4.6, LP = 2.9, MEZZA_PISTA = 10.5;
const BISOGNI = { gate: ['scendi', 'sali'], pompa: ['pieno'], officina: ['officina'], lavaggio: ['lavaggio'], sosta: [] };
const SPAZZOLE = {};   // le spazzole di ogni lavaggio, che girano mentre lava
// dove si va (riempiti da costruisci): i punti a terra e le strade, i posti, chi li occupa
// VIE: le vie di rullaggio dell'aeroporto di adesso (la z di ognuna; vedi DISPOSIZIONI)
let VIE = [ZT];
const NODI = {}, ARCHI = [], STAZ = {}, OCC = {}, BERSAGLI = {}, RUNWAY = {}, PISTE = [], PASSERELLE = [];
const PUNTI_TERRA = [], PUNTI_CIELO = [], ALTI = [];   // ALTI: le cime degli edifici, che devono restare sotto la barra
const CENTRO = V(0, 5.0, -6); let W_CERCHIO = 0.42;
let RAGGIO = 6.2, RAGGIO_Z = 4.6;   // il giro dove aspettano in cielo: un ovale, più largo che profondo
const nelCerchio = (a, y = CENTRO.y) => V(CENTRO.x + RAGGIO * Math.cos(a), y, CENTRO.z + RAGGIO_Z * Math.sin(a));
const lungoCerchio = a => V(-RAGGIO * Math.sin(a), 0, RAGGIO_Z * Math.cos(a));   // la direzione in cui si vola nel giro (lunga quanto la velocità per W_CERCHIO = 1)

function taxi(x1, z1, x2, z2) {   // via di rullaggio con la riga gialla
  const lx = Math.abs(x2 - x1), lz = Math.abs(z2 - z1), cx = (x1 + x2) / 2, cz = (z1 + z2) / 2;
  box(lx + 1.5, 0.04, lz + 1.5, C.taxi, { x: cx, y: 0.02, z: cz, ombra: false });
  box(lx ? lx : 0.08, 0.012, lz ? lz : 0.08, C.giallo, { x: cx, y: 0.047, z: cz, ombra: false });
}
/* ---------------- il paesaggio attorno: la pianura coi campi, i filari di pioppi, la roggia, la strada col parcheggio, la cascina ----------------
   tutto in pochi pezzi (un tappeto unico per i campi, copie in serie per alberi, paletti, luci e automobili): va liscio anche sul telefono */
function tappeto(quads) {   // tanti rettangoli piatti, ognuno col suo colore, in un pezzo solo
  const pos = [], col = [], c = new THREE.Color();
  for (const [x0, z0, x1, z1, y, colore] of quads) {
    c.set(colore);
    pos.push(x0, y, z0, x0, y, z1, x1, y, z1, x0, y, z0, x1, y, z1, x1, y, z0);
    for (let k = 0; k < 6; k++) col.push(c.r, c.g, c.b);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true }));
  m.receiveShadow = true; AERO.add(m); return m;
}
function inSerie(geo, pezzi, { ombra = true, luce = false } = {}) {   // tante copie dello stesso pezzo, ognuna al suo posto e col suo colore
  if (!pezzi.length) return null;
  const m = new THREE.InstancedMesh(geo, luce ? new THREE.MeshBasicMaterial() : new THREE.MeshLambertMaterial(), pezzi.length);
  const o = new THREE.Object3D(), c = new THREE.Color();
  pezzi.forEach((p, i) => {
    o.position.set(p.x, p.y || 0, p.z); o.rotation.set(0, p.ry || 0, 0); o.scale.set(p.sx || 1, p.sy || p.sx || 1, p.sz || p.sx || 1);
    o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set(p.col));
  });
  m.castShadow = ombra; m.receiveShadow = true; m.frustumCulled = false; AERO.add(m); return m;
}
function tetto(x, y0, z, lungo, mezzoFondo, alto, col, ry = 0) {   // tetto a due falde (un prisma), con la gronda all'altezza y0
  const g = new THREE.CylinderGeometry(1, 1, 1, 3); g.rotateX(-Math.PI / 2); g.rotateY(Math.PI / 2);
  const m = am(g, new THREE.MeshLambertMaterial({ color: col, flatShading: true }), { x, y: y0 + 0.5 * alto / 1.5, z });
  m.scale.set(lungo, alto / 1.5, mezzoFondo / 0.866); m.rotation.y = ry; return m;
}
// (27/12 sera) colori vicini a quello del prato e solchi appena accennati: la campagna sta sullo sfondo, in risalto c'è l'aeroporto
const CAMPI = ['#e3d08f', '#d8c47e', '#bfd889', '#aacf7e', '#9dc474', '#cbae89', '#dccda3', '#b8d592'].map(c => '#' + new THREE.Color(c).lerp(new THREE.Color(C.erba), 0.5).getHexString());   // grano maturo, grano, grano verde, erba medica, mais, arato, stoppie, prato
let TRAFFICO = null;   // le automobili che passano sulla strada
function paesaggio({ X0, X1, zS, t0, t1, piste }) {
  const r = semeCasuale(21), Q = [], PIOPPI = [], TONDI = [], SIEPI = [];
  const fx0 = X0 - 1.2, fx1 = X1 + 1.2, fz0 = -10.6, fz1 = zS + 2.8;   // la recinzione dell'aeroporto
  const LX0 = X0 - 30, LX1 = X1 + 30, LZ0 = -36, LZ1 = fz1 + 20;    // fin dove arriva il paesaggio (più in là non si vede)
  const zR = -14.6, zC = -16.6, zT = fz1 + 1.0, zC2 = fz1 + 2.35;   // la strada e la roggia a nord, il viottolo e la seconda roggia a sud
  const xc = Math.min(t1 + 6.5, X1 - 3), zc = -20.2;                // la cascina
  const scuro = (col, k) => '#' + new THREE.Color(col).multiplyScalar(k).getHexString();
  const nellAia = (x, z, m = 0) => x > xc - 3.8 - m && x < xc + 4.8 + m && z > zc - 2.6 - m && z < zc + 2.2 + m;
  const libero = (x, z) => !(x > fx0 - 0.7 && x < fx1 + 0.7 && z > fz0 - 0.7 && z < fz1 + 0.7) && Math.abs(z - zR) > 1.1 && Math.abs(z - zC) > 0.55
    && Math.abs(z - zT) > 0.6 && Math.abs(z - zC2) > 0.55 && !nellAia(x, z, 0.3);

  // un campo: il colore della coltura e, per quasi tutte, i solchi
  const campo = (x0, z0, x1, z1) => {
    if (x1 - x0 < 1.5 || z1 - z0 < 1.5) return;
    const col = CAMPI[Math.floor(r() * CAMPI.length)];
    Q.push([x0, z0, x1, z1, 0.006, col]);
    if (col === CAMPI[7]) return;   // il prato: niente solchi
    const sc = scuro(col, 0.95), lungoX = (x1 - x0 > z1 - z0) ? r() < 0.75 : r() < 0.25, passo = 0.5;
    if (lungoX) for (let z = z0 + 0.22; z < z1 - 0.18; z += passo) Q.push([x0 + 0.1, z, x1 - 0.1, z + 0.15, 0.008, sc]);
    else for (let x = x0 + 0.22; x < x1 - 0.18; x += passo) Q.push([x, z0 + 0.1, x + 0.15, z1 - 0.1, 0.008, sc]);
  };
  // un filare lungo una riga: pioppi alti e stretti, o una siepe di cespugli
  const filare = (x0, x1, z, tipo, buchi = 0.18) => {
    const passo = tipo === 'pioppo' ? 1.25 : 0.6;
    for (let x = x0 + r() * passo; x < x1; x += passo * (0.85 + r() * 0.3)) {
      if (r() < buchi) continue;
      if (tipo === 'pioppo') PIOPPI.push({ x, z: z + (r() - 0.5) * 0.15, s: 0.85 + r() * 0.35 });
      else SIEPI.push({ x, z: z + (r() - 0.5) * 0.12, s: 0.8 + r() * 0.5 });
    }
  };
  // riempie un rettangolo di campi, a file; fra una fila e l'altra a volte un filare o una siepe
  const campi = (x0, z0, x1, z1) => {
    for (let z = z0; z < z1 - 1.5;) {
      const d = Math.min(z1 - z, 4.5 + r() * 4.5);
      for (let x = x0; x < x1 - 1.5;) { const w = Math.min(x1 - x, 6 + r() * 8); campo(x + 0.22, z + 0.22, x + w - 0.22, z + d - 0.22); x += w; }
      const q = r(); if (z + d < z1 - 1.5) { if (q < 0.2) filare(x0, x1, z + d, 'pioppo', 0.55); else if (q < 0.45) filare(x0, x1, z + d, 'siepe', 0.25); }
      z += d;
    }
  };

  // a nord, dietro la recinzione: il parcheggio del terminal, la strada, i pioppi, la roggia e poi i campi
  const p0 = t0 - 0.6, p1 = t1 + 1.6, ex = t1 + 0.55;   // ex: il vialetto dalla porta di lato del terminal al parcheggio
  Q.push([p0, -13.8, p1, -11.0, 0.011, C.asfalto]);
  Q.push([p1 - 0.05, -14.0, p1 + 1.25, -11.0, 0.0112, C.asfalto]);   // il passo carraio dalla strada
  Q.push([ex - 0.26, -11.0, ex + 0.26, -7.0, 0.0125, C.vialetto]);
  for (let x = p0 + 0.1; x <= p1 - 0.05; x += 0.72) Q.push([x, -12.02, x + 0.05, -11.05, 0.013, C.strisce], [x, -13.75, x + 0.05, -12.78, 0.013, C.strisce]);
  Q.push([LX0, zR - 0.7, LX1, zR + 0.7, 0.012, C.asfalto]);
  Q.push([LX0, zC - 0.52, LX1, zC + 0.52, 0.009, C.argine], [LX0, zC - 0.33, LX1, zC + 0.33, 0.011, C.roggia]);
  filare(LX0, LX1, zR - 1.15, 'pioppo', 0.55);
  campi(LX0, LZ0, LX1, zC - 0.6);
  // la cascina nella sua aia: la casa col tetto di coppi, il fienile aperto col fieno, il silo e i grandi alberi
  Q.push([xc - 3.6, zc - 2.4, xc + 4.6, zc + 2.0, 0.012, C.sterrato]);
  { const hx = xc - 1.4, hz = zc - 0.5;
    box(3.2, 1.35, 1.5, C.muro, { x: hx, y: 0.675, z: hz });
    tetto(hx, 1.35, hz, 3.5, 0.95, 0.72, C.coppi);
    box(0.24, 0.5, 0.24, C.muro, { x: hx + 0.9, y: 2.0, z: hz - 0.2 });   // il comignolo
    for (const dx of [-1.05, -0.35, 0.35, 1.05]) box(0.24, 0.3, 0.03, C.finestra, { x: hx + dx, y: 0.95, z: hz + 0.76, ombra: false });
    box(0.32, 0.55, 0.03, C.fienile, { x: hx, y: 0.28, z: hz + 0.76, ombra: false });   // la porta
    const fx = xc + 2.3, fz = zc - 0.7;   // il fienile: pilastri, tetto, le balle di fieno
    for (const dx of [-1.1, 0, 1.1]) for (const dz of [-0.75, 0.75]) box(0.2, 1.45, 0.2, C.fienile, { x: fx + dx, y: 0.725, z: fz + dz });
    box(2.4, 1.45, 0.12, C.fienile, { x: fx, y: 0.725, z: fz - 0.8 });
    tetto(fx, 1.45, fz, 2.7, 1.05, 0.62, C.coppi);
    for (const [dx, dy] of [[-0.6, 0.25], [0, 0.25], [0.6, 0.25], [-0.3, 0.72], [0.3, 0.72]]) { const b = cil(0.24, 0.24, 0.5, 12, C.fieno, { x: fx + dx, y: dy, z: fz - 0.1 }); b.rotation.x = Math.PI / 2; }
    cil(0.42, 0.42, 2.3, 16, C.silo, { x: xc + 4.0, y: 1.15, z: zc + 1.0 });
    am(new THREE.SphereGeometry(0.42, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), C.silo, { x: xc + 4.0, y: 2.3, z: zc + 1.0 });
    for (const [dx, dz, k] of [[-3.3, -1.9, 1.35], [-3.0, 1.6, 1.2], [1.0, 1.7, 1.1]]) TONDI.push({ x: xc + dx, z: zc + dz, s: k });
  }
  // a sud: il viottolo di campagna, la seconda roggia, una fila di pioppi e i campi
  Q.push([LX0, zT - 0.4, LX1, zT + 0.4, 0.01, C.sterrato]);
  Q.push([LX0, zC2 - 0.5, LX1, zC2 + 0.5, 0.009, C.argine], [LX0, zC2 - 0.31, LX1, zC2 + 0.31, 0.011, C.roggia]);
  filare(LX0, LX1, zC2 + 0.95, 'pioppo', 0.7);
  campi(LX0, zC2 + 1.5, LX1, LZ1);
  // ai lati dell'aeroporto, fra la strada e il viottolo
  campi(LX0, zR + 1.1, fx0 - 0.9, zT - 0.5);
  campi(fx1 + 0.9, zR + 1.1, LX1, zT - 0.5);
  // un boschetto a sud-ovest e qualche grande albero isolato ai bordi dei campi
  { const bx = X0 + 7, bz = zC2 + 6.5;
    for (let i = 0; i < 16; i++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 3.6; TONDI.push({ x: bx + Math.cos(a) * d * 1.5, z: bz + Math.sin(a) * d, s: 0.9 + r() * 0.5 }); } }
  for (let i = 0; i < 14; i++) TONDI.push({ x: LX0 + r() * (LX1 - LX0), z: LZ0 + r() * (LZ1 - LZ0), s: 1 + r() * 0.5 });
  // il prato dentro la recinzione, a chiazze appena più scure
  const chiazze = [];
  for (let i = 0; i < 26; i++) chiazze.push({ x: fx0 + 2 + r() * (fx1 - fx0 - 4), z: fz0 + 2 + r() * (fz1 - fz0 - 4), sx: 1.4 + r() * 2.4, sy: 1, sz: 1.2 + r() * 1.6, ry: r() * Math.PI, col: C.erba2 });

  // tutto il piatto in un tappeto solo
  tappeto(Q);
  { const g = new THREE.CircleGeometry(1, 20); g.rotateX(-Math.PI / 2); g.translate(0, 0.004, 0); inSerie(g, chiazze, { ombra: false }); }
  // gli alberi, in serie
  const pioppi = PIOPPI.filter(p => libero(p.x, p.z)), tondi = TONDI.filter(p => libero(p.x, p.z) || nellAia(p.x, p.z, 1.5)), siepi = SIEPI.filter(p => libero(p.x, p.z));
  const verdiP = [C.pioppo, C.pioppo2, C.pioppo3], verdiT = [C.foglia, C.foglia2, C.foglia3], verdiS = [C.siepe, C.siepe2];
  inSerie(new THREE.IcosahedronGeometry(1, 1), pioppi.map(p => ({ x: p.x, z: p.z, y: 1.85 * p.s, sx: 0.36 * p.s, sy: 1.3 * p.s, sz: 0.36 * p.s, col: verdiP[Math.floor(r() * 3)] })));
  inSerie(new THREE.CylinderGeometry(0.05, 0.07, 1, 5), pioppi.map(p => ({ x: p.x, z: p.z, y: 0.3 * p.s, sx: p.s, sy: 0.6 * p.s, sz: p.s, col: C.tronco })));
  inSerie(new THREE.IcosahedronGeometry(1, 1), tondi.map(p => ({ x: p.x, z: p.z, y: 1.15 * p.s, sx: 0.74 * p.s, col: verdiT[Math.floor(r() * 3)] })));
  inSerie(new THREE.CylinderGeometry(0.09, 0.12, 0.6, 6), tondi.map(p => ({ x: p.x, z: p.z, y: 0.3 * p.s, sx: p.s, col: C.tronco })));
  inSerie(new THREE.IcosahedronGeometry(1, 0), siepi.map(p => ({ x: p.x, z: p.z, y: 0.2 * p.s, sx: 0.42 * p.s, sy: 0.34 * p.s, sz: 0.42 * p.s, ry: r() * 3, col: verdiS[Math.floor(r() * 2)] })));

  dentroRecinto({ r, fx0, fx1, fz0, fz1, ex, piste, p0, p1, zR, LX0, LX1 });
}
// quello che c'è in ogni aeroporto: la recinzione, le luci delle piste, le automobili nel parcheggio e sulla strada
function dentroRecinto({ r, fx0, fx1, fz0, fz1, ex, piste, p0, p1, zR, LX0, LX1, rete = true }) {   // (rete: falso dove la recinzione è un'altra cosa, vedi mondi.js)
  // la recinzione dell'aeroporto: paletti e due fili
  const paletti = [{ x: ex - 0.36, z: fz0, y: 0.27, col: C.recinto }], lati = [[fx0, fz0, ex - 0.36, fz0], [ex + 0.36, fz0, fx1, fz0], [fx1, fz0, fx1, fz1], [fx1, fz1, fx0, fz1], [fx0, fz1, fx0, fz0]];   // (il varco per il vialetto)
  if (rete) for (const [ax, az, bx, bz] of lati) {
    const L = Math.hypot(bx - ax, bz - az), n = Math.ceil(L / 1.4);
    for (let k = 0; k < n; k++) paletti.push({ x: ax + (bx - ax) * k / n, z: az + (bz - az) * k / n, y: 0.27, col: C.recinto });
    for (const y of [0.22, 0.46]) box(Math.abs(bx - ax) + 0.03, 0.022, Math.abs(bz - az) + 0.03, C.recinto, { x: (ax + bx) / 2, y, z: (az + bz) / 2, ombra: false });
  }
  if (rete) inSerie(new THREE.BoxGeometry(0.06, 0.54, 0.06), paletti);
  // le luci delle piste: bianche ai bordi, verdi all'inizio, rosse in fondo
  const luci = [];
  for (const p of piste) {
    for (let x = p.x0 + 0.5; x <= p.x1 - 0.4; x += 2.5) for (const dz of [-(LP / 2 + 0.02), LP / 2 + 0.02]) luci.push({ x, z: p.z + dz, y: 0.06, col: C.luce });
    for (let k = -3; k <= 3; k++) { luci.push({ x: p.x0 + 0.16, z: p.z + k * 0.39, y: 0.06, col: C.luceVerde }); luci.push({ x: p.x1 - 0.16, z: p.z + k * 0.39, y: 0.06, col: C.luceRossa }); }
  }
  inSerie(new THREE.BoxGeometry(0.15, 0.07, 0.15), luci, { ombra: false, luce: true });
  // le automobili: ferme nel parcheggio, e quattro che passano sulla strada
  const colori = COLORI_AUTO, posti = [];
  for (let x = p0 + 0.46; x < p1 - 0.3; x += 0.72) for (const z of [-11.53, -13.27]) if (!(z > -12 && Math.abs(x - ex) < 0.5))   // (davanti al vialetto no)
    posti.push({ x, z, ry: r() < 0.5 ? 0 : Math.PI, col: colori[Math.floor(r() * colori.length)], auto: r() < 0.6 });
  PARCHEGGIO = creaParcheggio(posti, p1 + 0.6, zR);
  const auto = [0, 1, 2, 3].map(i => ({ x: LX0 + r() * (LX1 - LX0), z: zR + (i % 2 ? -0.34 : 0.34), v: (i % 2 ? -1 : 1) * (1.5 + r() * 0.8), ry: Math.PI / 2, col: colori[Math.floor(r() * colori.length)] }));
  TRAFFICO = { auto, x0: LX0, x1: LX1, corpi: inSerie(new THREE.BoxGeometry(0.44, 0.2, 0.86), auto.map(a => ({ ...a, y: 0.14 }))), cabine: inSerie(new THREE.BoxGeometry(0.38, 0.16, 0.46), auto.map(a => ({ ...a, y: 0.32, col: C.vetroAuto }))) };
}
/* ---------------- l'Isola: il paesaggio del secondo aeroporto (27/12 sera) ----------------
   L'aeroporto sta su un'isola: il prato, la spiaggia con le palme, gli ombrelloni e i teli, l'acqua bassa più chiara e poi il mare con
   le onde, le barche a vela, il faro. La strada arriva dal mare, su un ponte. */
const MARINA = { onde: null, dati: [], barche: [], schiuma: null, faro: null, t: 0 };
function isola(cx, cz, a, b, y, col, seme, n = 72) {   // una macchia tonda e un po' irregolare, coi lati quasi dritti (superellisse)
  const p = [cx, y, cz], ix = [];
  for (let i = 0; i < n; i++) {
    const th = i / n * Math.PI * 2, c = Math.cos(th), s = Math.sin(th), q = Math.pow(Math.pow(Math.abs(c), 4.4) + Math.pow(Math.abs(s), 4.4), -1 / 4.4);
    const o = 1 + 0.018 * Math.sin(th * 5 + seme) + 0.014 * Math.sin(th * 9 + seme * 2);
    p.push(cx + a * q * c * o, y, cz + b * q * s * o); ix.push(0, 1 + (i + 1) % n, 1 + i);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals();
  return am(g, col, { ombra: false });
}
function paesaggioMare({ X0, X1, zS, t0, t1, piste }) {
  const r = semeCasuale(27), Q = [], fx0 = X0 - 1.2, fx1 = X1 + 1.2, fz0 = -10.6, fz1 = zS + 2.4, zR = -14.6;
  const cx = (fx0 + fx1) / 2, cz = (zR - 1 + fz1) / 2, a = (fx1 - fx0) / 2 + 5.4, b = (fz1 - zR) / 2 + 5.2, LX0 = cx - a - 45, LX1 = cx + a + 45;
  const p0 = t0 - 0.6, p1 = t1 + 1.6, ex = t1 + 0.55;
  // l'acqua bassa, la schiuma che va e viene, la sabbia bagnata, la spiaggia, il prato
  isola(cx, cz, a + 6.5, b + 6.0, 0.002, '#7accdf', 2); isola(cx, cz, a + 3.2, b + 3.0, 0.004, '#97dde2', 4);
  MARINA.schiuma = isola(cx, cz, a + 0.75, b + 0.7, 0.006, new THREE.MeshLambertMaterial({ color: '#ffffff', transparent: true, opacity: 0.8 }), 1);
  isola(cx, cz, a + 0.25, b + 0.25, 0.008, '#dcc791', 1); isola(cx, cz, a - 0.3, b - 0.3, 0.01, '#f3e2b3', 1); isola(cx, cz, a - 3.9, b - 3.6, 0.012, C.erba, 3);
  const chiazze = []; for (let i = 0; i < 22; i++) chiazze.push({ x: fx0 + 2 + r() * (fx1 - fx0 - 4), z: fz0 + 2 + r() * (fz1 - fz0 - 4), sx: 1.4 + r() * 2.2, sy: 1, sz: 1.1 + r() * 1.5, ry: r() * Math.PI, col: C.erba2 });
  { const g = new THREE.CircleGeometry(1, 20); g.rotateX(-Math.PI / 2); g.translate(0, 0.014, 0); inSerie(g, chiazze, { ombra: false }); }
  // il parcheggio e la strada, che fuori dall'isola è un ponte coi parapetti bianchi
  Q.push([p0, -13.8, p1, -11.0, 0.017, C.asfalto], [p1 - 0.05, -14.0, p1 + 1.25, -11.0, 0.0172, C.asfalto], [ex - 0.26, -11.0, ex + 0.26, -7.0, 0.0185, C.vialetto]);
  for (let x = p0 + 0.1; x <= p1 - 0.05; x += 0.72) Q.push([x, -12.02, x + 0.05, -11.05, 0.019, C.strisce], [x, -13.75, x + 0.05, -12.78, 0.019, C.strisce]);
  Q.push([LX0, zR - 0.9, LX1, zR + 0.9, 0.0165, '#efe9dc'], [LX0, zR - 0.7, LX1, zR + 0.7, 0.018, C.asfalto]);
  tappeto(Q);
  const pali = [];
  for (const [da, al] of [[LX0, cx - a + 1], [cx + a - 1, LX1]]) for (const dz of [-0.86, 0.86]) {
    box(al - da, 0.07, 0.09, C.bianco, { x: (da + al) / 2, y: 0.42, z: zR + dz });
    for (let x = da; x < al; x += 1.5) pali.push({ x, z: zR + dz, y: 0.2, col: C.bianco });
    box(al - da, 0.012, 0.7, '#3f9dbb', { x: (da + al) / 2, y: 0.004, z: zR + 1.3, ombra: false });   // l'ombra del ponte sull'acqua
  }
  inSerie(new THREE.BoxGeometry(0.1, 0.42, 0.1), pali);
  // la spiaggia: un punto fra la recinzione e l'acqua; k va da 0 a 1 lungo il giro dell'isola
  const riva = (th, d) => { const c = Math.cos(th), s = Math.sin(th), q = Math.pow(Math.pow(Math.abs(c), 4.4) + Math.pow(Math.abs(s), 4.4), -1 / 4.4); return { x: cx + (a - d) * q * c, z: cz + (b - d) * q * s }; };
  const libero = (x, z, m = 0) => !(x > fx0 - 0.7 - m && x < fx1 + 0.7 + m && z > fz0 - 0.5 && z < fz1 + 0.6 + m) && Math.abs(z - zR) > 1.5 && !(z < -10.4 && x > p0 - 1 && x < p1 + 2);
  const tronchi = [], foglie = [], cocchi = [], ombrelli = [], aste = [], teli = [], sassi = [];
  const palma = (x, z, s) => {
    const giro = r() * 6.28, alto = 2.3 * s, col = ['#5fb865', '#6fc46f', '#4fa85c'][Math.floor(r() * 3)];
    for (let k = 0; k < 4; k++) tronchi.push({ x: x + Math.cos(giro) * 0.06 * k * k * s, z: z + Math.sin(giro) * 0.06 * k * k * s, y: alto * (k + 0.5) / 4, sx: s * (1 - k * 0.12), sy: s, sz: s * (1 - k * 0.12), col: k % 2 ? '#b98a5c' : '#a8794d' });
    const tx = x + Math.cos(giro) * 0.54 * s, tz = z + Math.sin(giro) * 0.54 * s;
    for (let k = 0; k < 7; k++) foglie.push({ x: tx, z: tz, y: alto, sx: s, ry: giro + k * 6.28 / 7 + r() * 0.3, col });
    for (let k = 0; k < 3; k++) cocchi.push({ x: tx + Math.cos(k * 2.1) * 0.13 * s, z: tz + Math.sin(k * 2.1) * 0.13 * s, y: alto - 0.12 * s, sx: 0.1 * s, col: '#7a5534' });
  };
  const nPalme = Math.round((a + b) * 0.95), nOmb = Math.round((a + b) * 0.62);
  for (let i = 0; i < nPalme; i++) { const q = riva((i + r() * 0.7) / nPalme * Math.PI * 2, 2.6 + r() * 1.9); if (libero(q.x, q.z, 0.3) && !(q.z > cz && q.x > fx0 && q.x < fx1 && q.z < fz1 + 2.6)) palma(q.x, q.z, 0.85 + r() * 0.4); }
  const COL = ['#ef6b5e', '#f2c94c', '#4fa9dc', '#ef8fb5', '#59b98d', '#f08a4b'];
  for (let i = 0; i < nOmb; i++) {
    const q = riva((i + 0.2 + r() * 0.6) / nOmb * Math.PI * 2, 1.35 + r() * 0.5); if (!libero(q.x, q.z)) continue;
    const col = COL[Math.floor(r() * COL.length)];
    ombrelli.push({ x: q.x, z: q.z, y: 1.05, sx: 0.85, sy: 0.85, col }); ombrelli.push({ x: q.x, z: q.z, y: 1.12, sx: 0.42, sy: 0.75, col: '#ffffff' }); aste.push({ x: q.x, z: q.z, y: 0.5, col: '#f4efe4' });
    for (const d of r() < 0.6 ? [-0.5, 0.5] : [0.55]) teli.push({ x: q.x + d, z: q.z + 0.55, y: 0.03, ry: (r() - 0.5) * 0.4, col: COL[Math.floor(r() * COL.length)] });
  }
  for (let i = 0; i < 12; i++) { const q = riva(r() * 6.28, -0.6 - r() * 1.2); if (Math.abs(q.z - zR) > 2) sassi.push({ x: q.x, z: q.z, y: 0.05, sx: 0.25 + r() * 0.35, sy: 0.2 + r() * 0.2, ry: r() * 3, col: ['#b9b3a6', '#a7a295', '#c9c2b2'][i % 3] }); }
  inSerie(new THREE.CylinderGeometry(0.085, 0.11, 2.3 / 4 + 0.05, 7), tronchi);
  { // una foglia di palma: esce dal ciuffo, sale appena e ricade
    const p = [], ix = [], N = 5; for (let i = 0; i <= N; i++) { const u = i / N, x = 1.25 * u, y = 0.28 * Math.sin(u * 2.2) - 0.55 * u * u, w = 0.24 * Math.sin(Math.PI * (0.12 + 0.86 * u)); p.push(x, y - 0.07, -w, x, y + 0.03, 0, x, y - 0.07, w); }
    for (let i = 0; i < N; i++) { const k = i * 3; ix.push(k, k + 1, k + 3, k + 1, k + 4, k + 3, k + 1, k + 2, k + 4, k + 2, k + 5, k + 4); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals();
    const m = inSerie(g, foglie); if (m) m.material.side = THREE.DoubleSide; }
  inSerie(new THREE.SphereGeometry(1, 8, 6), cocchi, { ombra: false });
  inSerie(new THREE.ConeGeometry(1, 0.42, 10), ombrelli); inSerie(new THREE.CylinderGeometry(0.035, 0.035, 1, 6), aste); inSerie(new THREE.BoxGeometry(0.42, 0.03, 0.9), teli, { ombra: false });
  inSerie(new THREE.IcosahedronGeometry(1, 0), sassi);
  // il faro, sugli scogli davanti all'angolo a sud-ovest: bianco e rosso, con la luce che si accende e si spegne
  { const q = riva(Math.PI * 0.79, 1.6), fx = q.x, fz = q.z;
    cil(1.25, 1.5, 0.3, 14, '#c9c2b2', { x: fx, y: 0.15, z: fz });
    for (let k = 0; k < 5; k++) cil(0.62 - k * 0.055, 0.675 - k * 0.055, 0.72, 20, k % 2 ? '#ffffff' : '#e2564b', { x: fx, y: 0.65 + k * 0.72, z: fz });
    cil(0.56, 0.56, 0.1, 20, '#5d6b78', { x: fx, y: 3.94, z: fz });
    MARINA.faro = am(new THREE.CylinderGeometry(0.27, 0.27, 0.5, 16), new THREE.MeshBasicMaterial({ color: '#fff2b0' }), { x: fx, y: 4.24, z: fz, ombra: false });
    am(new THREE.ConeGeometry(0.46, 0.4, 16), '#e2564b', { x: fx, y: 4.69, z: fz }); }
  // qualche casa bianca in riva al mare, oltre la strada
  for (let i = 0, x = cx - a * 0.62; x < cx + a * 0.7; x += 3.4 + r() * 2.6, i++) { const w = 1.5 + r() * 0.7, h = 1.0 + r() * 0.7, z = zR - 2.9 - r() * 0.6;
    box(w, h, 1.3, '#ffffff', { x, y: h / 2, z }); if (i % 3 === 1) am(new THREE.SphereGeometry(0.62, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), '#4f9fd0', { x, y: h, z }); else tetto(x, h, z, w + 0.24, 0.8, 0.5, C.coppi);
    box(0.28, 0.5, 0.03, '#4f9fd0', { x: x - 0.3, y: 0.25, z: z + 0.66, ombra: false }); box(0.26, 0.26, 0.03, '#4f9fd0', { x: x + 0.35, y: h * 0.6, z: z + 0.66, ombra: false }); }
  // le barche a vela, che vanno piano, e le onde: righine chiare che nascono, scorrono e spariscono
  MARINA.barche = [];
  for (const [bx, bz, v, col] of [[cx - a - 9, cz + 5, 0.32, '#ef6b5e'], [cx + a + 8.5, cz - 6, -0.26, '#f2c94c'], [cx - 6, cz + b + 7.5, 0.4, '#ffffff'], [cx + 11, cz + b + 11.5, -0.34, '#ef8fb5'], [cx + 3, cz - b - 8, 0.3, '#ffffff']]) {
    const g = new THREE.Group(); g.position.set(bx, 0, bz); AERO.add(g);
    const sc = mesh(new THREE.SphereGeometry(1, 14, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), '#b9784c', { padre: g, y: 0.42 }); sc.scale.set(1.1, 0.42, 0.42);
    mesh(new THREE.CylinderGeometry(1, 1, 0.05, 18), '#f3e3c2', { padre: g, y: 0.42 }).scale.set(1.08, 1, 0.4);
    mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.3, 6), '#8a6a48', { padre: g, y: 1.5 });
    const vela = (pts, c) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); const m = mesh(new THREE.ShapeGeometry(s), new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide }), { padre: g, z: 0.03 }); return m; };
    vela([[-0.08, 0.7], [-0.08, 2.6], [-1.0, 0.72]], col); vela([[0.08, 0.72], [0.08, 2.35], [0.85, 0.74]], '#fffaf0');
    g.scale.x = v > 0 ? 1 : -1; MARINA.barche.push({ g, v, x0: cx - a - 42, x1: cx + a + 42, ph: r() * 6, z: bz, fuori: Math.abs(bz - cz) < b + 4 ? a + 6 : 0, cx });
  }
  MARINA.dati = []; for (let i = 0; i < 150; i++) { const x = cx + (r() - 0.5) * (2 * a + 70), z = cz + (r() - 0.5) * (2 * b + 60), q = Math.pow(Math.abs(x - cx) / (a + 2.6), 4.4) + Math.pow(Math.abs(z - cz) / (b + 2.6), 4.4); if (q > 1 && Math.abs(z - zR) > 1.6) MARINA.dati.push({ x, z, ph: r(), l: 0.5 + r() * 0.8 }); }
  MARINA.onde = inSerie(new THREE.BoxGeometry(1, 0.01, 0.1), MARINA.dati.map(o => ({ x: o.x, z: o.z, y: 0.012, col: '#d6f3f7' })), { ombra: false });
  dentroRecinto({ r, fx0, fx1, fz0, fz1, ex, piste, p0, p1, zR, LX0, LX1 });
}
const oM = new THREE.Object3D();
function aggiornaMare(dt) {
  if (!MARE || !MARINA.onde) return; const t = (MARINA.t += dt);
  MARINA.dati.forEach((o, i) => { const u = (t * 0.16 + o.ph) % 1; oM.position.set(o.x + u * 1.4, 0.012, o.z); oM.scale.set(o.l * Math.sin(u * Math.PI), 1, Math.sin(u * Math.PI)); oM.updateMatrix(); MARINA.onde.setMatrixAt(i, oM.matrix); });
  MARINA.onde.instanceMatrix.needsUpdate = true;
  MARINA.schiuma.material.opacity = 0.55 + 0.3 * Math.sin(t * 0.9);
  for (const b of MARINA.barche) { const p = b.g.position; p.x += b.v * dt; if (p.x > b.x1) p.x = b.x0; if (p.x < b.x0) p.x = b.x1;
    if (b.fuori && Math.abs(p.x - b.cx) < b.fuori) { b.v = -b.v; p.x += b.v * dt * 2; b.g.scale.x = -b.g.scale.x; }   // davanti all'isola torna indietro
    p.y = Math.sin(t * 1.3 + b.ph) * 0.04; b.g.rotation.z = Math.sin(t * 1.1 + b.ph) * 0.05; }
  MARINA.faro.material.color.set(t % 2.6 < 0.9 ? '#ffe45c' : '#f6efd8');
}
/* ---------------- la Montagna: il paesaggio del terzo aeroporto (27/12 notte) ----------------
   L'aeroporto sta in una conca fra le montagne, d'inverno: il prato gelato, la neve, gli abeti imbiancati, le baite col camino che fuma,
   la funivia, la pista da fondo con gli sciatori (appena sotto l'ultima pista, così si vede anche sul telefono) e il laghetto ghiacciato
   coi pattinatori. */
const ALPI = { cabine: [], sciatori: [], pattini: [], camini: [], fumo: null, t: 0 };
function omino(col, berretto, sci) {   // uno sciatore o un pattinatore; guarda verso +x
  const g = new THREE.Group(); AERO.add(g);
  mesh(new THREE.CapsuleGeometry(0.17, 0.3, 4, 10), col, { padre: g, y: 0.42 });
  mesh(new THREE.SphereGeometry(0.16, 12, 10), '#f3cda6', { padre: g, y: 0.86 });
  mesh(new THREE.SphereGeometry(0.17, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), berretto, { padre: g, y: 0.89 });
  if (sci) for (const z of [-0.11, 0.11]) mesh(new THREE.BoxGeometry(1.15, 0.03, 0.08), '#e4574d', { padre: g, x: 0.08, y: 0.045, z, ombra: false });
  return g;
}
function paesaggioMonti({ X0, X1, zS, t0, t1, piste }) {
  const r = semeCasuale(33), Q = [], fx0 = X0 - 1.2, fx1 = X1 + 1.2, fz0 = -10.6, fz1 = zS + 2.4, zR = -14.6, zF = fz1 + 1.35;   // zF: la pista da fondo
  const cx = (fx0 + fx1) / 2, cz = (fz0 + fz1) / 2, a = (fx1 - fx0) / 2, b = (fz1 - fz0) / 2, LX0 = cx - a - 45, LX1 = cx + a + 45;
  const p0 = t0 - 0.6, p1 = t1 + 1.6, ex = t1 + 0.55, NEVE = '#ffffff', NEVE2 = '#e4eef6';
  Object.assign(ALPI, { cabine: [], sciatori: [], pattini: [], camini: [], fumo: null });
  const macchie = (l, y) => { const g = new THREE.CircleGeometry(1, 20); g.rotateX(-Math.PI / 2); g.translate(0, y, 0); inSerie(g, l, { ombra: false }); };
  // la neve attorno, con le ombre azzurrine dei dossi; il prato gelato dentro la recinzione, con le chiazze di neve
  const dossi = []; for (let i = 0; i < 46; i++) dossi.push({ x: cx + (r() - 0.5) * (2 * a + 60), z: cz + (r() - 0.5) * (2 * b + 50), sx: 2.5 + r() * 4, sy: 1, sz: 1.0 + r() * 1.6, ry: r() * 0.8 - 0.4, col: NEVE2 });
  macchie(dossi, 0.004);
  isola(cx, cz, a + 0.9, b + 0.55, 0.008, NEVE, 2); isola(cx, cz, a + 0.35, b + 0.2, 0.012, C.erba, 5);
  const chiazze = []; for (let i = 0; i < 30; i++) chiazze.push({ x: fx0 + 1 + r() * (fx1 - fx0 - 2), z: fz0 + 1 + r() * (fz1 - fz0 - 2), sx: 0.9 + r() * 2.0, sy: 1, sz: 0.6 + r() * 1.1, ry: r() * Math.PI, col: C.erba2 });
  macchie(chiazze, 0.014);
  // il parcheggio, la strada coi mucchi di neve ai lati, la pista da fondo coi due binari
  Q.push([p0, -13.8, p1, -11.0, 0.017, C.asfalto], [p1 - 0.05, -14.0, p1 + 1.25, -11.0, 0.0172, C.asfalto], [ex - 0.26, -11.0, ex + 0.26, -7.0, 0.0185, C.vialetto]);
  for (let x = p0 + 0.1; x <= p1 - 0.05; x += 0.72) Q.push([x, -12.02, x + 0.05, -11.05, 0.019, C.strisce], [x, -13.75, x + 0.05, -12.78, 0.019, C.strisce]);
  Q.push([LX0, zR - 0.7, LX1, zR + 0.7, 0.018, C.asfalto], [LX0, zF - 0.62, LX1, zF + 0.62, 0.016, '#fdfeff']);
  for (const z of [-0.42, -0.2, 0.2, 0.42]) Q.push([LX0, zF + z - 0.035, LX1, zF + z + 0.035, 0.018, '#c3d5e2']);
  tappeto(Q);
  const mucchi = [];
  for (let x = LX0; x < LX1; x += 0.8 + r() * 0.9) for (const d of [-1.0, 1.0]) if (r() < 0.75 && !(d > 0 && x > p0 - 0.6 && x < p1 + 1.9)) mucchi.push({ x, z: zR + d * (1 + r() * 0.12), y: 0, sx: 0.45 + r() * 0.45, sy: 0.13 + r() * 0.1, sz: 0.26 + r() * 0.12, ry: (r() - 0.5) * 0.5, col: '#f6fafd' });
  for (let x = p0; x < p1; x += 0.9 + r()) mucchi.push({ x, z: -14.0 + r() * 0.1, y: 0.02, sx: 0.45 + r() * 0.3, sy: 0.13, sz: 0.2, ry: 0, col: '#f6fafd' });
  // il laghetto ghiacciato, a sud
  const lx = cx - a * 0.3, lz = zF + 5.6, la = 5.2, lb = 2.5;
  isola(lx, lz, la + 0.5, lb + 0.45, 0.009, NEVE, 3); isola(lx, lz, la, lb, 0.012, '#b7dcec', 3); isola(lx - 0.6, lz - 0.3, la * 0.6, lb * 0.5, 0.014, '#cbe8f3', 6);
  const nelLago = (x, z, m = 0) => Math.abs(x - lx) < la + m && Math.abs(z - lz) < lb + m;
  const libero = (x, z, m = 0) => !(x > fx0 - 0.9 - m && x < fx1 + 0.9 + m && z > fz0 - 0.7 && z < fz1 + 0.6 + m) && Math.abs(z - zR) > 1.7 && !(z < -10.2 && z > zR && x > p0 - 1 && x < p1 + 2) && Math.abs(z - zF) > 1.0 + m && !nelLago(x, z, 0.9);
  // le montagne: a nord, dietro la strada, e lontano ai due lati; punte di roccia con la cima bianca
  const roccia = new THREE.ConeGeometry(1, 1, 7).toNonIndexed(); roccia.computeVertexNormals();
  const picchi = [], cime = [], monte = (x, z, w, h) => { const ry = r() * 6, k = 0.5 + r() * 0.12; picchi.push({ x, z, y: h / 2, sx: w, sy: h, sz: w * 0.8, ry, col: ['#93a3b4', '#a0aebd', '#8797a9'][Math.floor(r() * 3)] }); cime.push({ x, z, y: h - h * k / 2 + 0.05, sx: w * k * 1.05, sy: h * k, sz: w * 0.8 * k * 1.05, ry, col: '#ffffff' }); };
  for (let x = LX0; x < LX1; x += 5.5 + r() * 3.5) monte(x, -30 - r() * 4, 6 + r() * 2.5, 7 + r() * 5);
  for (const l of [-1, 1]) for (let z = -22; z < fz1 + 8; z += 7 + r() * 4) monte(cx + l * (a + 17 + r() * 5), z, 5 + r() * 2.5, 5 + r() * 4);
  inSerie(roccia, picchi); inSerie(roccia, cime);
  const suiMonti = (x, z) => picchi.some(p => Math.hypot(x - p.x, (z - p.z) / 0.8) < p.sx * 0.8);
  // le baite: tronchi, il tetto carico di neve, le finestre accese, il camino
  const case_ = [];
  const baita = (x, z, w, d, h) => {
    case_.push([x, z, w, d]);
    box(w, h, d, '#b67f55', { x, y: h / 2, z }); box(w + 0.02, h * 0.34, d + 0.02, '#d9cfc2', { x, y: h * 0.17, z });
    tetto(x, h, z, w + 0.7, d / 2 + 0.42, 0.95, '#fbfdff'); tetto(x, h - 0.09, z, w + 0.6, d / 2 + 0.36, 0.95, '#8a5a3c');
    for (const k of w > 2.2 ? [-0.32, 0, 0.32] : [-0.25, 0.25]) box(0.3, 0.32, 0.03, '#ffd884', { x: x + k * w, y: h * 0.7, z: z + d / 2 + 0.01, ombra: false });
    box(0.34, 0.5, 0.04, '#7a4e33', { x: x - 0.02 * w, y: 0.25, z: z + d / 2 + 0.02, ombra: false });
    const kx = x + w * 0.27, kz = z - 0.25, ky = h + 1.05; box(0.28, 0.9, 0.28, '#a7a295', { x: kx, y: ky - 0.35, z: kz }); box(0.34, 0.08, 0.34, '#ffffff', { x: kx, y: ky + 0.12, z: kz }); ALPI.camini.push([kx, ky + 0.2, kz]);
  };
  for (let x = cx - a * 0.72, i = 0; x < cx + a * 0.8; x += 5 + r() * 3.5, i++) baita(x, zR - 3.4 - r() * 0.8, 1.9 + r() * 0.9, 1.5, 0.95 + r() * 0.25);
  baita(lx + la + 3.4, lz + 0.3, 2.6, 1.7, 1.1);
  const inCasa = (x, z) => case_.some(([hx, hz, w, d]) => Math.abs(x - hx) < w / 2 + 1.1 && Math.abs(z - hz) < d / 2 + 1.0);
  // gli abeti: tre coni verdi, ognuno col suo cappuccio di neve; fitti lontano, radi vicino all'aeroporto
  const verdi = [], neve = [], tronchi = [], cono = new THREE.ConeGeometry(1, 1, 8);
  const abete = (x, z, s) => {
    const col = ['#4f8f6b', '#5a9b74', '#45825f'][Math.floor(r() * 3)], ry = r() * 6;
    tronchi.push({ x, z, y: 0.15 * s, sx: s, sy: s, col: '#8a6242' });
    for (const [y, w, h] of [[0.72, 0.78, 0.95], [1.25, 0.6, 0.85], [1.74, 0.4, 0.75]]) { verdi.push({ x, z, y: y * s, sx: w * s, sy: h * s, ry, col }); neve.push({ x, z, y: (y + h * 0.235) * s, sx: w * 0.6 * s, sy: h * 0.56 * s, ry, col: '#ffffff' }); }
  };
  const vicini = [], posa = (x, z, s) => { if (!libero(x, z, 0.35 * s) || inCasa(x, z) || suiMonti(x, z) || vicini.some(p => Math.hypot(x - p[0], z - p[1]) < 1.15)) return; vicini.push([x, z]); abete(x, z, s); };
  for (let i = 0; i < 150; i++) { const l = r() < 0.5 ? -1 : 1; posa(cx + l * (a + 1.6 + r() * r() * 14), -13 + r() * (fz1 + 15), 0.8 + r() * 0.55); }
  for (let i = 0; i < 110; i++) posa(LX0 + 20 + r() * (LX1 - LX0 - 40), zR - 2.2 - r() * 11, 0.85 + r() * 0.6);
  for (let i = 0; i < 90; i++) posa(LX0 + 20 + r() * (LX1 - LX0 - 40), zF + 1.6 + r() * 12, 0.8 + r() * 0.5);
  inSerie(cono, verdi); inSerie(cono, neve, { ombra: false }); inSerie(new THREE.CylinderGeometry(0.12, 0.15, 0.3, 6), tronchi);
  // qualche masso con la neve sopra
  const sassi = [], cappucci = []; for (let i = 0; i < 16; i++) { const x = cx + (r() - 0.5) * (2 * a + 16), z = r() < 0.5 ? zF + 1.6 + r() * 6 : -9 + r() * (fz1 + 8); if (!libero(x, z) || inCasa(x, z)) continue; const q = 0.28 + r() * 0.35; sassi.push({ x, z, y: q * 0.3, sx: q, sy: q * 0.8, ry: r() * 3, col: '#a3adb8' }); cappucci.push({ x, z, y: q * 0.62, sx: q * 0.8, sy: q * 0.42, ry: r() * 3, col: '#ffffff' }); }
  inSerie(new THREE.IcosahedronGeometry(1, 0), sassi); inSerie(new THREE.IcosahedronGeometry(1, 1), [...mucchi, ...cappucci], { ombra: false });
  // il pupazzo di neve, fuori dallo steccato a est
  { const px = fx1 + 1.15, pz = clamp(ZT + 3, fz0, fz1 - 1.5);
    for (const [y, q] of [[0.36, 0.44], [0.93, 0.33], [1.37, 0.24]]) am(new THREE.SphereGeometry(q, 16, 12), '#ffffff', { x: px, y, z: pz });
    const n = am(new THREE.ConeGeometry(0.05, 0.28, 8), '#f08a2e', { x: px - 0.03, y: 1.36, z: pz + 0.34, ombra: false }); n.rotation.x = Math.PI / 2;
    for (const [dx, dy, dz] of [[-0.09, 1.45, 0.21], [0.09, 1.45, 0.21], [0, 1.02, 0.32], [0, 0.84, 0.33]]) am(new THREE.SphereGeometry(0.032, 8, 6), '#2b2a28', { x: px + dx, y: dy, z: pz + dz, ombra: false });
    const sc = am(new THREE.TorusGeometry(0.23, 0.065, 8, 20), '#e4574d', { x: px, y: 1.17, z: pz }); sc.rotation.x = Math.PI / 2; box(0.11, 0.36, 0.05, '#e4574d', { x: px + 0.13, y: 1.0, z: pz + 0.31 });
    cil(0.17, 0.17, 0.26, 14, '#3d4a57', { x: px, y: 1.68, z: pz }); cil(0.28, 0.28, 0.04, 14, '#3d4a57', { x: px, y: 1.56, z: pz }); }
  // la funivia: i piloni, il cavo e le cabine che vanno e vengono
  const zC = zR - 6.4, hC = 4.6;
  for (const z of [zC - 0.45, zC + 0.45]) box(LX1 - LX0, 0.045, 0.045, '#55606b', { x: cx, y: hC, z, ombra: false });
  for (let x = cx - 26; x <= cx + 26; x += 13) { cil(0.13, 0.2, hC, 8, '#8d98a4', { x, y: hC / 2, z: zC }); box(0.22, 0.14, 1.25, '#6e7a86', { x, y: hC, z: zC }); box(0.8, 0.1, 0.8, '#ffffff', { x, y: 0.05, z: zC, ombra: false }); }
  ['#e4574d', '#f2b632', '#4f9fd0', '#59b98d'].forEach((col, i) => {
    const g = new THREE.Group(), v = i % 2 ? -0.95 : 0.95; g.position.set(cx - 30 + i * 17, hC, zC + (v > 0 ? 0.45 : -0.45)); AERO.add(g);
    mesh(new THREE.BoxGeometry(0.06, 0.55, 0.06), '#55606b', { padre: g, y: -0.27, ombra: false }); mesh(new THREE.BoxGeometry(1.2, 0.8, 0.75), col, { padre: g, y: -0.95 });
    mesh(new THREE.BoxGeometry(1.22, 0.34, 0.77), '#dff0f7', { padre: g, y: -0.83, ombra: false }); mesh(new THREE.BoxGeometry(1.25, 0.09, 0.8), '#ffffff', { padre: g, y: -0.52, ombra: false });
    ALPI.cabine.push({ g, v, x0: cx - 38, x1: cx + 38, f: r() * 6 });
  });
  // gli sciatori sulla pista da fondo, i pattinatori sul lago, il fumo dei camini
  const TUTE = ['#4f7fd0', '#f2b632', '#59b98d', '#b06fc4', '#ee8a4e'], BER = ['#e4574d', '#ffffff', '#f2c94c', '#3b6fd4', '#59b98d'];
  for (let i = 0; i < 4; i++) { const v = (i % 2 ? -1 : 1) * (1.2 + r() * 0.6), g = omino(TUTE[i], BER[i], true); g.position.set(cx + (r() - 0.5) * 2 * a, 0, zF + (v > 0 ? 0.31 : -0.31)); g.rotation.y = v > 0 ? 0 : Math.PI; ALPI.sciatori.push({ g, v, x0: cx - a - 14, x1: cx + a + 14, f: r() * 6 }); }
  for (let i = 0; i < 4; i++) ALPI.pattini.push({ g: omino(TUTE[4 - i], BER[(i + 2) % 5], false), a: r() * 6.28, w: (0.32 + r() * 0.25) * (i % 2 ? -1 : 1), qx: la * (0.4 + r() * 0.35), qz: lb * (0.35 + r() * 0.4), x: lx, z: lz });
  ALPI.fumo = inSerie(new THREE.IcosahedronGeometry(1, 1), ALPI.camini.flatMap(() => [0, 1, 2]).map(() => ({ x: 0, z: 0, y: -5, sx: 0.01, col: '#f4f6f8' })), { ombra: false });
  dentroRecinto({ r, fx0, fx1, fz0, fz1, ex, piste, p0, p1, zR, LX0, LX1 });
}
function aggiornaMonti(dt) {
  if (!MONTI || !ALPI.fumo) return; const t = (ALPI.t += dt);
  for (const c of ALPI.cabine) { const p = c.g.position; p.x += c.v * dt; if (p.x > c.x1) p.x = c.x0; if (p.x < c.x0) p.x = c.x1; c.g.rotation.z = Math.sin(t * 1.2 + c.f) * 0.05; }
  for (const s of ALPI.sciatori) { const p = s.g.position; p.x += s.v * dt * (1 + 0.45 * Math.sin(t * 3.4 + s.f)); if (p.x > s.x1) p.x = s.x0; if (p.x < s.x0) p.x = s.x1; s.g.children[0].rotation.z = -0.22 - 0.14 * Math.sin(t * 3.4 + s.f); }
  for (const s of ALPI.pattini) { s.a += s.w * dt; s.g.position.set(s.x + Math.cos(s.a) * s.qx, 0, s.z + Math.sin(s.a) * s.qz); s.g.rotation.y = Math.atan2(-Math.cos(s.a) * s.qz * Math.sign(s.w), -Math.sin(s.a) * s.qx * Math.sign(s.w)); s.g.rotation.z = Math.sin(t * 2 + s.a) * 0.08; }
  ALPI.camini.forEach(([x, y, z], i) => { for (let k = 0; k < 3; k++) { const u = (t * 0.22 + k / 3 + i * 0.37) % 1, q = (0.1 + 0.26 * u) * Math.min(1, (1 - u) * 3, u * 8); oM.position.set(x + u * u * 1.1, y + u * 1.9, z); oM.rotation.set(0, 0, 0); oM.scale.setScalar(Math.max(0.001, q)); oM.updateMatrix(); ALPI.fumo.setMatrixAt(i * 3 + k, oM.matrix); } });
  ALPI.fumo.instanceMatrix.needsUpdate = true;
}
/* ---------------- la Città: il paesaggio del quarto aeroporto (27/12 pomeriggio) ----------------
   Attorno al prato dell'aeroporto le strade coi palazzi: bassi vicino, i grattacieli in fondo a nord (così non coprono niente e gli aerei
   non ci passano in mezzo); la metropolitana sul viadotto, il viale col tram, a sud il parco col laghetto e la ruota panoramica, ai lati
   il campo da calcio e la piscina. In fila con le piste solo cose basse: lì si decolla e si atterra. */
const CITTA3D = { ruota: null, cabine: [], treno: null, tram: null, gru: null, auto: [], corpi: null, tetti: null, gente: [], busti: null, teste: null, palla: null, giocatori: [], mazzo: null, t: 0 };
function paesaggioCitta({ X0, X1, zS, t0, t1, piste }) {
  const r = semeCasuale(57), Q = [], fx0 = X0 - 1.2, fx1 = X1 + 1.2, fz0 = -10.6, fz1 = zS + 2.4, zR = -14.6, zV = fz1 + 2.25;   // zV: il viale col tram
  const cx = (fx0 + fx1) / 2, a = (fx1 - fx0) / 2, LX0 = cx - a - 46, LX1 = cx + a + 46, xO = fx0 - 2.0, xE = fx1 + 2.0;   // xO, xE: le vie ai due lati
  const p0 = t0 - 0.6, p1 = t1 + 1.6, ex = t1 + 0.55, zB = Math.min(...piste.map(p => p.z)) - 2.6;   // da zB in giù, ai lati, solo cose basse
  const un = l => l[Math.floor(r() * l.length)], ASF = C.asfalto, RIGA = '#f4f4ef', PRATO = '#bfdd9f', PRATO2 = '#b2d38f', SENT = '#efe4cb';
  Object.assign(CITTA3D, { cabine: [], auto: [], gente: [], giocatori: [] });
  // le vie: tre a nord, una per lato, il viale a sud; i trattini in mezzo e le strisce agli incroci
  const zN = [-21.2, -27.0], zP = zV + 13.4, vieX = [xO - 11.5, xO, xE, xE + 11.5];
  const via = z => { Q.push([LX0, z - 0.75, LX1, z + 0.75, 0.018, ASF]); for (let x = LX0; x < LX1; x += 1.5) if (!vieX.some(v => Math.abs(x + 0.3 - v) < 1.6)) Q.push([x, z - 0.03, x + 0.6, z + 0.03, 0.021, RIGA]); };
  Q.push([LX0, zR - 0.75, LX1, zR + 0.75, 0.018, ASF]); for (let x = LX0; x < LX1; x += 1.5) if (!vieX.some(v => Math.abs(x + 0.3 - v) < 1.6)) Q.push([x, zR - 0.03, x + 0.6, zR + 0.03, 0.021, RIGA]);
  zN.forEach(via); via(zP);
  for (const x of vieX) { Q.push([x - 0.75, -40, x + 0.75, fz1 + 40, 0.0172, ASF]); for (let z = -40; z < fz1 + 40; z += 1.5) if (![zR, ...zN, zV, zP].some(v => Math.abs(z + 0.3 - v) < 2.0)) Q.push([x - 0.03, z, x + 0.03, z + 0.6, 0.0205, RIGA]);
    for (const z of [zR, ...zN, zP]) for (const s of [-1, 1]) for (let k = -2; k <= 2; k++) Q.push([x + k * 0.27 - 0.075, z + s * 1.12 - 0.27, x + k * 0.27 + 0.075, z + s * 1.12 + 0.27, 0.0215, RIGA]); }
  // il viale: due corsie, in mezzo l'erba coi binari del tram
  Q.push([LX0, zV - 1.45, LX1, zV + 1.45, 0.018, ASF], [LX0, zV - 0.52, LX1, zV + 0.52, 0.0225, PRATO2]);
  for (const s of [-0.27, 0.27]) Q.push([LX0, zV + s - 0.035, LX1, zV + s + 0.035, 0.025, '#8b9096']);
  // il prato dell'aeroporto, con le macchie; il parcheggio e il vialetto, come negli altri aeroporti
  Q.push([fx0 - 0.3, fz0 - 0.25, fx1 + 0.3, fz1 + 0.3, 0.012, C.erba]);
  for (let x = fx0 + 1.6; x < fx1; x += 1.9) Q.push([x - 0.02, fz0 - 0.2, x + 0.02, fz1 + 0.25, 0.0128, '#cfcabd']);   // le lastre del piazzale
  for (let z = fz0 + 1.6; z < fz1; z += 1.9) Q.push([fx0 - 0.25, z - 0.02, fx1 + 0.25, z + 0.02, 0.0129, '#cfcabd']);
  Q.push([p0, -13.8, p1, -11.0, 0.017, ASF], [p1 - 0.05, -14.0, p1 + 1.25, -11.0, 0.0172, ASF], [ex - 0.26, -11.0, ex + 0.26, -7.0, 0.0185, C.vialetto]);
  for (let x = p0 + 0.1; x <= p1 - 0.05; x += 0.72) Q.push([x, -12.02, x + 0.05, -11.05, 0.019, C.strisce], [x, -13.75, x + 0.05, -12.78, 0.019, C.strisce]);
  // il parco: il prato, i sentieri, il laghetto con la riva
  const zp0 = zV + 2.1, zp1 = zP - 1.4, zc = (zp0 + zp1) / 2, lx = cx - a * 0.34, lz = zc + 0.5, la = Math.min(4.6, a * 0.42), lb = 2.1, rx = cx + a * 0.44, rz = zp1 - 1.7;   // rx, rz: la ruota panoramica
  for (const [da, al] of [[LX0, vieX[0] - 1.3], [vieX[0] + 1.3, xO - 1.3], [xO + 1.3, xE - 1.3], [xE + 1.3, vieX[3] - 1.3], [vieX[3] + 1.3, LX1]]) Q.push([da, zp0, al, zp1, 0.01, PRATO]);
  Q.push([xO + 1.3, zc - 2.9, xE - 1.3, zc - 2.35, 0.0135, SENT], [cx - 0.3, zp0, cx + 0.3, zp1, 0.0136, SENT], [rx - 3.2, rz - 1.5, rx + 3.2, rz + 1.4, 0.0137, SENT]);
  // ai lati, in fila con le piste: a est il campo da calcio, a ovest la piscina
  const campo = { x: xE + 5.9, z: (zB + fz1) / 2 + 0.5, w: 4.2, d: 2.7 };
  { const { x, z, w, d } = campo, L = 0.05, y = 0.0165; Q.push([x - w - 0.5, z - d - 0.45, x + w + 0.5, z + d + 0.45, 0.0135, '#9fce7f']);
    for (let i = 0; i < 7; i++) if (i % 2) Q.push([x - w + i * 2 * w / 7, z - d, x - w + (i + 1) * 2 * w / 7, z + d, 0.0145, '#92c472']);
    for (const s of [-1, 1]) Q.push([x - w, z + s * d - L, x + w, z + s * d + L, y, RIGA], [x + s * w - L, z - d, x + s * w + L, z + d, y, RIGA], [x + s * (w - 1.1) - L, z - 1.2, x + s * (w - 1.1) + L, z + 1.2, y, RIGA], [Math.min(x + s * w, x + s * (w - 1.1)), z - 1.2 - L, Math.max(x + s * w, x + s * (w - 1.1)), z - 1.2 + L, y, RIGA], [Math.min(x + s * w, x + s * (w - 1.1)), z + 1.2 - L, Math.max(x + s * w, x + s * (w - 1.1)), z + 1.2 + L, y, RIGA]);
    Q.push([x - L, z - d, x + L, z + d, y, RIGA]); }
  const vasca = { x: xO - 5.6, z: campo.z, w: 3.3, d: 1.75 };
  { const { x, z, w, d } = vasca; Q.push([x - w - 1.0, z - d - 0.95, x + w + 1.0, z + d + 0.95, 0.0135, '#f3e7cf'], [x - w - 0.14, z - d - 0.14, x + w + 0.14, z + d + 0.14, 0.0145, '#ffffff'], [x - w, z - d, x + w, z + d, 0.0155, '#7fd3ea']);
    for (const k of [-0.5, 0, 0.5]) Q.push([x - w + 0.1, z + k * d - 0.025, x + w - 0.1, z + k * d + 0.025, 0.0165, '#e4574d']); }
  tappeto(Q);
  { const g = new THREE.CircleGeometry(1, 20); g.rotateX(-Math.PI / 2); g.translate(0, 0.0142, 0); const m = [];
    for (let i = 0; i < 24; i++) m.push({ x: fx0 + 1.6 + r() * (fx1 - fx0 - 3.2), z: fz0 + 1.4 + r() * (fz1 - fz0 - 2.8), sx: 0.9 + r() * 1.5, sy: 1, sz: 0.6 + r() * 0.9, ry: r() * 3, col: C.erba2 });
    inSerie(g, m, { ombra: false }); }
  isola(lx, lz, la + 0.3, lb + 0.28, 0.0145, '#e8dcb6', 3); isola(lx, lz, la, lb, 0.0155, '#8fd0e4', 3); isola(lx - 0.3, lz - 0.2, la * 0.62, lb * 0.55, 0.0165, '#a8dfee', 6);
  { const m = am(new THREE.RingGeometry(0.62, 0.7, 28), RIGA, { x: campo.x, y: 0.0168, z: campo.z, ombra: false }); m.rotation.x = -Math.PI / 2; }
  // i palazzi: il corpo, il bordo del tetto, le finestre (una striscia che passa da parte a parte vale per le due facciate)
  const corpi = [], vetri = [], tondi = [], anelli = [], punte = [], cilindri = [];
  const tenue = l => l.map(q => '#' + new THREE.Color(q).lerp(new THREE.Color(FUORI), 0.2).getHexString());   // (smorzati: in risalto ci sta l'aeroporto)
  const TINTE = tenue(['#f2d5b8', '#eab9a0', '#f4e6cc', '#e6c6cb', '#d3dfcf', '#cfdbe6', '#f0cf9a', '#dccbe2']), VETRI = tenue(['#8fb9d6', '#a3c6dc', '#7fa9cc', '#9fb6dd', '#8cc4c9', '#b3a9d8']), LUCE = '#ffe7ab', BLU = '#8aa3b6';
  const palazzo = (x, z, w, d, h) => {
    const col = un(TINTE), piani = Math.max(2, Math.round(h / 0.62)), ph = h / piani, nw = Math.max(2, Math.round(w / 0.62)), nd = Math.max(2, Math.round(d / 0.7));
    corpi.push({ x, z, y: h / 2, sx: w, sy: h, sz: d, col }, { x, z, y: h + 0.04, sx: w + 0.14, sy: 0.12, sz: d + 0.14, col: '#fbf7ee' });
    for (let p = 0; p < piani; p++) { const y = (p + 0.56) * ph, giu = p === 0;
      for (let i = 0; i < nw; i++) vetri.push({ x: x - w / 2 + (i + 0.5) * w / nw, z, y: giu ? 0.24 : y, sx: w / nw * (giu ? 0.72 : 0.5), sy: giu ? 0.42 : ph * 0.5, sz: d + 0.03, col: giu ? un(['#7f98a8', '#e39a8f', '#86b8a4', '#7f98a8']) : r() < 0.2 ? LUCE : BLU });
      if (!giu) for (let i = 0; i < nd; i++) vetri.push({ x, z: z - d / 2 + (i + 0.5) * d / nd, y, sx: w + 0.03, sy: ph * 0.5, sz: d / nd * 0.5, col: r() < 0.2 ? LUCE : BLU }); }
    const q = r();   // sul tetto: il serbatoio dell'acqua, il giardino, i condizionatori
    if (q < 0.3) { cilindri.push({ x: x + w * 0.2, z: z - d * 0.12, y: h + 0.52, sx: 0.32, sy: 0.55, col: '#cdb196' }); punte.push({ x: x + w * 0.2, z: z - d * 0.12, y: h + 0.93, sx: 0.4, sy: 0.3, col: '#ab917a' }); corpi.push({ x: x + w * 0.2, z: z - d * 0.12, y: h + 0.17, sx: 0.4, sy: 0.2, col: '#8a857c' }); }
    else if (q < 0.6) { corpi.push({ x, z, y: h + 0.1, sx: w * 0.8, sy: 0.08, sz: d * 0.72, col: '#a9d18a' }); for (let i = 0; i < 4; i++) tondi.push({ x: x + (r() - 0.5) * w * 0.65, z: z + (r() - 0.5) * d * 0.5, y: h + 0.27, sx: 0.17 + r() * 0.1, col: un([C.foglia, C.foglia2, C.foglia3]) }); }
    else for (let i = 0; i < 2; i++) corpi.push({ x: x + (i - 0.5) * w * 0.42, z: z + (r() - 0.5) * d * 0.4, y: h + 0.2, sx: 0.42, sy: 0.26, sz: 0.34, col: '#dfe3e6' });
  };
  const torre = (x, z, w, d, h, tipo) => {
    const col = un(VETRI), righe = Math.floor(h / 0.72), fascia = (y, sw, sd, tondo) => (tondo ? anelli : vetri).push({ x, z, y, sx: sw + 0.05, sy: 0.26, sz: sd + 0.05, col: '#e9f4fa' });
    if (tipo === 'tonda') { cilindri.push({ x, z, y: h / 2, sx: w / 2, sy: h, col }, { x, z, y: h + 0.2, sx: w * 0.36, sy: 0.4, col: '#eef3f6' }); for (let i = 1; i < righe; i++) fascia(i * 0.72, w / 2, w / 2, true); }
    else if (tipo === 'gradini') { let y = 0; for (const [k, q] of [[1, 0.5], [0.76, 0.3], [0.52, 0.2]]) { corpi.push({ x, z, y: y + h * q / 2, sx: w * k, sy: h * q, sz: d * k, col }); for (let v = y + 0.5; v < y + h * q - 0.2; v += 0.72) fascia(v, w * k, d * k); y += h * q; } cilindri.push({ x, z, y: h + 0.8, sx: 0.06, sy: 1.6, col: '#e4574d' }); }
    else { corpi.push({ x, z, y: h / 2, sx: w, sy: h, sz: d, col }); for (let i = 1; i < righe; i++) fascia(i * 0.72, w, d);
      if (tipo === 'punta') { punte.push({ x, z, y: h + w * 0.5, sx: w * 0.7, sy: w, sz: d * 0.7, ry: Math.PI / 4, col: '#f0d27a' }); cilindri.push({ x, z, y: h + w + 0.5, sx: 0.05, sy: 1.2, col: '#f4f6f8' }); }
      else { corpi.push({ x, z, y: h + 0.06, sx: w + 0.14, sy: 0.14, sz: d + 0.14, col: '#eef3f6' }); cilindri.push({ x: x + w * 0.05, z, y: h + 0.17, sx: w * 0.36, sy: 0.05, col: '#6d7278' }); for (const s of [-1, 1]) corpi.push({ x: x + w * 0.05 + s * 0.2, z, y: h + 0.21, sx: 0.1, sy: 0.03, sz: 0.62, col: '#ffffff' }); corpi.push({ x: x + w * 0.05, z, y: h + 0.21, sx: 0.4, sy: 0.03, sz: 0.1, col: '#ffffff' }); } }   // la piazzola dell'elicottero, con la H
  };
  const incrocia = (x, m) => vieX.some(v => Math.abs(x - v) < m + 1.15);
  const fila = (z, d, da, al, wa, wb, fai) => { for (let x = da; x < al;) { const w = wa + r() * (wb - wa); if (incrocia(x + w / 2, w / 2)) { x += 0.35; continue; } fai(x + w / 2, z, w, d); x += w + 0.25 + (r() < 0.2 ? 0.7 : 0); } };
  const TT = ['piatta', 'punta', 'tonda', 'gradini']; let nt = 0;
  fila(-19.1, 2.0, LX0 + 20, LX1 - 20, 1.9, 3.1, (x, z, w, d) => palazzo(x, z, w, d, 1.7 + r() * 1.5));
  fila(-24.1, 2.7, LX0 + 18, LX1 - 18, 2.2, 3.4, (x, z, w, d) => r() < 0.45 ? torre(x, z, w * 0.86, d * 0.9, 4.2 + r() * 1.6, TT[nt++ % 4]) : palazzo(x, z, w, d, 3 + r() * 1.7));
  fila(-31.0, 3.4, LX0 + 8, LX1 - 8, 2.8, 4.0, (x, z, w, d) => torre(x, z - r() * 1.5, w, d, 7.5 + r() * 5.5, TT[nt++ % 4]));
  const giardini = [];
  // ai lati: palazzi, e qualche giardinetto, fra il parcheggio e l'altezza delle piste, più alti man mano che ci si allontana
  for (const l of [-1, 1]) for (const [k, h0] of [[2.5, 1.5], [5.4, 2.2], [8.6, 2.8]]) for (let z = -11.7; z < zB - 0.6; z += 3.1) { const x = (l < 0 ? xO : xE) + l * k, w = 2.1 + r() * 0.4; if (r() < 0.16) giardini.push([x, z]); else palazzo(x, z, w, 2.1 + r() * 0.4, h0 + r() * 1.1); }
  for (const l of [-1, 1]) for (let k = 11.8; k < 25; k += 3.2) for (let z = -11.7; z < zB - 0.6; z += 3.3) palazzo((l < 0 ? xO : xE) + l * k, z, 2.2, 2.2, 2.2 + r() * 2.6);
  // a sud, oltre il parco, le case basse
  fila(zP + 2.3, 1.9, LX0 + 22, LX1 - 22, 1.7, 2.6, (x, z, w, d) => palazzo(x, z, w, d, 1.25 + r() * 0.7));
  fila(zP + 5.6, 2.0, LX0 + 22, LX1 - 22, 1.9, 2.8, (x, z, w, d) => palazzo(x, z, w, d, 1.6 + r() * 1.2));
  // il viadotto della metropolitana, davanti ai palazzi a nord
  const zM = zR - 2.0, hM = 1.35;
  box(LX1 - LX0, 0.16, 0.92, '#c9ced3', { x: cx, y: hM, z: zM }); for (const s of [-1, 1]) box(LX1 - LX0, 0.16, 0.06, '#eceff1', { x: cx, y: hM + 0.14, z: zM + s * 0.46, ombra: false });
  for (let x = LX0; x < LX1; x += 3.4) if (!incrocia(x, 0.1)) corpi.push({ x, z: zM, y: hM / 2, sx: 0.3, sy: hM, sz: 0.5, col: '#b7bdc3' });
  { const g = CITTA3D.treno = new THREE.Group(); g.position.set(cx - a - 14, hM + 0.12, zM); AERO.add(g);
    for (let i = 0; i < 3; i++) { mesh(new THREE.BoxGeometry(2.1, 0.62, 0.62), '#f4f6f8', { padre: g, x: i * 2.22, y: 0.4 }); mesh(new THREE.BoxGeometry(2.12, 0.14, 0.64), '#e4574d', { padre: g, x: i * 2.22, y: 0.18, ombra: false }); mesh(new THREE.BoxGeometry(1.8, 0.22, 0.64), '#54728a', { padre: g, x: i * 2.22, y: 0.48, ombra: false }); } }
  // il tram sul viale
  { const g = CITTA3D.tram = new THREE.Group(); g.position.set(cx + a * 0.4, 0.02, zV); AERO.add(g);
    for (const x of [-1.02, 1.02]) { mesh(new THREE.BoxGeometry(1.95, 0.62, 0.66), '#f2b632', { padre: g, x, y: 0.46 }); mesh(new THREE.BoxGeometry(1.7, 0.24, 0.68), '#4d6a80', { padre: g, x, y: 0.56, ombra: false }); mesh(new THREE.BoxGeometry(1.8, 0.07, 0.5), '#fbf7ee', { padre: g, x, y: 0.8, ombra: false }); }
    mesh(new THREE.BoxGeometry(0.14, 0.5, 0.5), '#6d6a66', { padre: g, y: 0.44, ombra: false }); const p = mesh(new THREE.BoxGeometry(0.03, 0.44, 0.4), '#6d6a66', { padre: g, x: -0.7, y: 1.0, ombra: false }); p.rotation.z = 0.5; }
  // la gru di un cantiere, che gira piano
  { const x = cx + a * 0.1, z = -23.0, h = 6.6; cil(0.14, 0.18, h, 6, '#f2b632', { x, y: h / 2, z }); const g = CITTA3D.gru = new THREE.Group(); g.position.set(x, h, z); AERO.add(g);
    mesh(new THREE.BoxGeometry(4.4, 0.16, 0.18), '#f2b632', { padre: g, x: 1.2 }); mesh(new THREE.BoxGeometry(0.5, 0.4, 0.4), '#8a857c', { padre: g, x: -0.9, y: -0.1 }); mesh(new THREE.BoxGeometry(0.4, 0.42, 0.4), '#e4574d', { padre: g, y: 0.1 });
    mesh(new THREE.BoxGeometry(0.03, 1.5, 0.03), '#55606b', { padre: g, x: 2.9, y: -0.8, ombra: false }); mesh(new THREE.BoxGeometry(0.6, 0.12, 0.4), '#c98f6d', { padre: g, x: 2.9, y: -1.55 }); }
  // la ruota panoramica
  { const R = 2.05, y = R + 0.62, T = ['#e4574d', '#f2b632', '#59b98d', '#4f9fd0', '#b06fc4']; const g = CITTA3D.ruota = new THREE.Group(); g.position.set(rx, y, rz); AERO.add(g);
    for (const z of [-0.26, 0.26]) mesh(new THREE.TorusGeometry(R, 0.05, 6, 40), '#ffffff', { padre: g, z });
    for (let i = 0; i < 10; i++) { const s = mesh(new THREE.BoxGeometry(0.045, R * 2, 0.045), '#f3b9c4', { padre: g, z: i % 2 ? -0.26 : 0.26, ombra: false }); s.rotation.z = i * Math.PI / 10; }
    const m = mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.75, 16), '#f2b632', { padre: g }); m.rotation.x = Math.PI / 2;
    for (const s of [-1, 1]) for (const z of [-0.5, 0.5]) { const p = box(0.11, y * 1.1, 0.11, '#e8ecef', { x: rx + s * 0.52, y: y / 2, z: rz + z }); p.rotation.z = s * 0.42; }
    for (let i = 0; i < 10; i++) { const c = new THREE.Group(); AERO.add(c); mesh(new THREE.BoxGeometry(0.44, 0.24, 0.42), T[i % 5], { padre: c, y: -0.3 }); mesh(new THREE.BoxGeometry(0.52, 0.1, 0.5), T[i % 5], { padre: c, y: -0.02, ombra: false }); mesh(new THREE.BoxGeometry(0.03, 0.3, 0.03), '#8a857c', { padre: c, y: -0.15, ombra: false }); CITTA3D.cabine.push({ g: c, a: i * Math.PI / 5, R, x: rx, y, z: rz }); } }
  // l'omino dei palloncini, accanto alla ruota
  { const x = rx - 3.0, z = rz + 0.3, o = omino('#4f8fd0', '#e4574d'); o.position.set(x, 0, z); o.rotation.y = -1.2; const g = CITTA3D.mazzo = new THREE.Group(); g.position.set(x + 0.28, 0.6, z); AERO.add(g);
    [['#e4574d', 0, 1.35], ['#f2c94c', 0.3, 1.2], ['#59b98d', -0.28, 1.22], ['#4f9fd0', 0.1, 1.66], ['#ee7fb0', -0.2, 1.6]].forEach(([c, dx, dy]) => { const b = mesh(new THREE.SphereGeometry(0.2, 14, 12), c, { padre: g, x: dx, y: dy }); b.scale.y = 1.18; const f = mesh(new THREE.BoxGeometry(0.015, dy - 0.2, 0.015), '#8a857c', { padre: g, x: dx / 2, y: dy / 2, ombra: false }); f.rotation.z = -Math.atan2(dx, dy); }); }
  // le porte del campo, gli ombrelloni e i lettini della piscina
  for (const s of [-1, 1]) { const x = campo.x + s * campo.w; for (const z of [-0.6, 0.6]) corpi.push({ x, z: campo.z + z, y: 0.25, sx: 0.06, sy: 0.5, col: '#ffffff' }); corpi.push({ x, z: campo.z, y: 0.5, sx: 0.06, sy: 0.06, sz: 1.26, col: '#ffffff' }); }
  { const omb = []; for (let i = 0; i < 6; i++) { const x = vasca.x - vasca.w + 0.4 + i * 1.18, z = vasca.z - vasca.d - 0.58; omb.push({ x, z, y: 0.86, sx: 0.46, sy: 0.24, col: un(['#e4574d', '#f2b632', '#4f9fd0', '#59b98d']) }); corpi.push({ x, z, y: 0.4, sx: 0.04, sy: 0.8, col: '#ffffff' }, { x: x + 0.4, z: z + 0.05, y: 0.1, sx: 0.24, sy: 0.08, sz: 0.62, col: '#ffffff' }); } inSerie(new THREE.ConeGeometry(1, 1, 12), omb); }
  // gli alberi, nei viali e nel parco; i lampioni
  const tronchi = [], fusti = [], lampade = [], vicini = [];
  const albero = (x, z, s) => { tronchi.push({ x, z, y: 0.24 * s, sx: s, sy: s, col: C.tronco }); const c = un([C.foglia, C.foglia2, C.foglia3]); tondi.push({ x, z, y: 0.78 * s, sx: 0.44 * s, sy: 0.5 * s, col: c }, { x: x + 0.14 * s, z: z + 0.1 * s, y: 1.08 * s, sx: 0.3 * s, col: c }); vicini.push([x, z]); };
  const lampione = (x, z) => { fusti.push({ x, z, y: 0.62, col: '#77808a' }); lampade.push({ x, z, y: 1.28, sx: 0.12, col: '#fff3c4' }); };
  for (let x = xO + 1.9, i = 0; x < xE - 1.6; x += 1.55, i++) { if (i % 3 === 1) lampione(x, zV + 1.85); else albero(x, zV + 1.95, 0.8 + r() * 0.2); }
  for (const l of [-1, 1]) for (let x = (l < 0 ? xO : xE) + l * 2; Math.abs(x - cx) < a + 22; x += l * 1.7) if (!incrocia(x, 0.1)) { if (r() < 0.75) albero(x, zV + 1.95, 0.8 + r() * 0.25); if (r() < 0.6) albero(x, zV - 1.95, 0.7 + r() * 0.2); }
  for (const [x, z] of giardini) { corpi.push({ x, z, y: 0.02, sx: 2.3, sy: 0.04, sz: 2.4, col: PRATO }, { x, z: z + 0.1, y: 0.03, sx: 0.4, sy: 0.04, sz: 2.4, col: SENT }); for (const [dx, dz] of [[-0.75, -0.7], [0.75, -0.6], [-0.7, 0.75], [0.8, 0.7]]) albero(x + dx, z + dz, 0.7 + r() * 0.35); }
  for (const x of [xO + 1.15, xE - 1.15, xO - 1.15, xE + 1.15]) for (let z = fz0 + 0.4, i = 0; z < zB - 0.4; z += 1.7, i++) { if (i % 2) lampione(x, z); else albero(x, z, 0.72 + r() * 0.15); }
  const libero = (x, z) => Math.abs(z - (zc - 2.62)) > 0.75 && Math.abs(x - cx) > 0.8 && !(Math.abs(x - lx) < la + 0.7 && Math.abs(z - lz) < lb + 0.7) && !(Math.abs(x - rx) < 3.9 && z > rz - 2.4) && !incrocia(x, 0.6) && !vicini.some(p => Math.hypot(x - p[0], z - p[1]) < 1.15);
  for (let i = 0; i < 170; i++) { const x = cx + (r() - 0.5) * 2 * (a + 22), z = zp0 + 0.7 + r() * (zp1 - zp0 - 1.1); if (libero(x, z)) albero(x, z, 0.85 + r() * 0.45); }
  inSerie(new THREE.CylinderGeometry(0.07, 0.09, 0.5, 6), tronchi); inSerie(new THREE.CylinderGeometry(0.03, 0.045, 1.24, 6), fusti);
  inSerie(new THREE.SphereGeometry(1, 10, 8), lampade, { ombra: false, luce: true });
  const facciate = new THREE.BoxGeometry(1, 1, 1), ix = [...facciate.index.array]; facciate.setIndex([...ix.slice(0, 12), ...ix.slice(24, 30)]);   // (le finestre sono tantissime: solo le tre facce che si vedono)
  inSerie(new THREE.BoxGeometry(1, 1, 1), corpi); inSerie(facciate, vetri, { ombra: false });
  inSerie(new THREE.IcosahedronGeometry(1, 1), tondi); inSerie(new THREE.CylinderGeometry(1, 1, 1, 20), cilindri); inSerie(new THREE.CylinderGeometry(1, 1, 1, 20), anelli, { ombra: false }); inSerie(new THREE.ConeGeometry(1, 1, 4), punte);
  // le automobili ferme lungo le vie ai lati, quelle che girano (viale e vie a nord: mai su una via che ne incrocia un'altra col traffico), i taxi e gli autobus
  const ferme = []; for (const x of [xO, xE]) for (const s of [-1, 1]) for (let z = fz0; z < fz1; z += 1.15) if (r() < 0.45) ferme.push({ x: x + s * 0.5, z, col: un(COLORI_AUTO) });
  inSerie(new THREE.BoxGeometry(0.4, 0.2, 0.84), ferme.map(p => ({ ...p, y: 0.14 }))); inSerie(new THREE.BoxGeometry(0.35, 0.16, 0.46), ferme.map(p => ({ ...p, y: 0.32, col: C.vetroAuto })));
  const corsia = (z, v, n, passo) => { for (let i = 0; i < n; i++) { const bus = r() < 0.2; CITTA3D.auto.push({ x: LX0 + (i + r() * 0.5) * (LX1 - LX0) / n, z, v, l: bus ? 1.95 : 0.86, h: bus ? 0.52 : 0.2, col: bus ? '#e4574d' : r() < 0.3 ? '#f2c21e' : un(COLORI_AUTO) }); } };
  corsia(zV - 0.98, 1.7, 8); corsia(zV + 0.98, -1.55, 8); corsia(zN[0] + 0.36, 1.4, 5); corsia(zN[0] - 0.36, -1.5, 5); corsia(zP + 0.36, 1.35, 5); corsia(zP - 0.36, -1.45, 5);
  Object.assign(CITTA3D, { x0: LX0, x1: LX1, corpi: inSerie(new THREE.BoxGeometry(1, 1, 0.44), CITTA3D.auto.map(q => ({ ...q, y: 0.2 }))), tetti: inSerie(new THREE.BoxGeometry(1, 1, 0.38), CITTA3D.auto.map(q => ({ ...q, y: 0.3, col: q.l > 1 ? '#cfe4ee' : C.vetroAuto }))) });
  // la gente a passeggio: nel parco, sui marciapiedi, attorno alla ruota
  const passeggia = (n, z, da, al) => { for (let i = 0; i < n; i++) CITTA3D.gente.push({ x: da + r() * (al - da), z: z + (r() - 0.5) * 0.3, v: (r() < 0.5 ? -1 : 1) * (0.35 + r() * 0.3), da, al, f: r() * 6 }); };
  passeggia(9, zc - 2.62, xO + 1.5, xE - 1.5); passeggia(6, rz + 1.1, rx - 2.4, rx + 3.0); passeggia(8, zR - 1.05, cx - a - 6, cx + a + 6); passeggia(5, fz1 + 0.55, xO + 1.4, xE - 1.4); passeggia(5, vasca.z + vasca.d + 0.55, vasca.x - vasca.w, vasca.x + vasca.w);
  const VEST = ['#e4574d', '#4f8fd0', '#f2b632', '#59b98d', '#b06fc4', '#ee7fb0', '#ffffff'], PEL = ['#f3cda6', '#d9a679', '#8d5b3f', '#f0c39a'];
  CITTA3D.busti = inSerie(new THREE.CapsuleGeometry(0.11, 0.24, 3, 8), CITTA3D.gente.map(q => ({ ...q, y: 0.26, col: un(VEST) }))); CITTA3D.teste = inSerie(new THREE.SphereGeometry(0.115, 10, 8), CITTA3D.gente.map(q => ({ ...q, y: 0.6, col: un(PEL) })), { ombra: false });
  // la partita: due squadre e il pallone
  for (let i = 0; i < 6; i++) { const o = omino(i % 2 ? '#4f8fd0' : '#e4574d', i % 2 ? '#ffffff' : '#f2c94c'); o.scale.setScalar(0.72); CITTA3D.giocatori.push({ g: o, x: campo.x + (i - 2.5) * 1.15, z: campo.z + (i % 3 - 1) * 1.2, f: r() * 6 }); }
  CITTA3D.palla = am(new THREE.SphereGeometry(0.12, 12, 10), '#ffffff', { x: campo.x, y: 0.12, z: campo.z }); Object.assign(CITTA3D, { campo });
  dentroRecinto({ r, fx0, fx1, fz0, fz1, ex, piste, p0, p1, zR, LX0, LX1 });
  aggiornaCitta(0);
}
function aggiornaCitta(dt) {
  const K = CITTA3D; if (!CITTA || !K.ruota) return; const t = (K.t += dt);
  K.ruota.rotation.z = t * 0.16; for (const c of K.cabine) { const q = c.a + t * 0.16; c.g.position.set(c.x + Math.cos(q) * c.R, c.y + Math.sin(q) * c.R, c.z); c.g.rotation.z = Math.sin(t * 1.3 + c.a * 3) * 0.06; }
  { const p = K.treno.position; p.x += 4.2 * dt; if (p.x > K.x1) p.x = K.x0 - 16; }
  { const p = K.tram.position; p.x -= 1.9 * dt; if (p.x < K.x0) p.x = K.x1; }
  K.gru.rotation.y = 0.9 + Math.sin(t * 0.13) * 1.3; K.mazzo.rotation.z = Math.sin(t * 1.1) * 0.07; K.mazzo.rotation.x = Math.sin(t * 0.8 + 1) * 0.05;
  oM.rotation.set(0, 0, 0);
  K.auto.forEach((c, i) => { c.x += c.v * dt; if (c.x > K.x1) c.x = K.x0; if (c.x < K.x0) c.x = K.x1;
    oM.position.set(c.x, 0.06 + c.h / 2, c.z); oM.scale.set(c.l, c.h, 1); oM.updateMatrix(); K.corpi.setMatrixAt(i, oM.matrix);
    if (c.l > 1) { oM.position.y = 0.06 + c.h * 0.66; oM.scale.set(c.l * 0.92, c.h * 0.34, 1.18); } else { oM.position.y = 0.33; oM.scale.set(0.46, 0.16, 1); } oM.updateMatrix(); K.tetti.setMatrixAt(i, oM.matrix); });
  K.corpi.instanceMatrix.needsUpdate = K.tetti.instanceMatrix.needsUpdate = true;
  oM.scale.setScalar(1);
  K.gente.forEach((q, i) => { q.x += q.v * dt; if (q.x > q.al) { q.x = q.al; q.v = -q.v; } if (q.x < q.da) { q.x = q.da; q.v = -q.v; } const y = Math.abs(Math.sin(t * 5 + q.f)) * 0.035;
    oM.position.set(q.x, 0.26 + y, q.z); oM.updateMatrix(); K.busti.setMatrixAt(i, oM.matrix); oM.position.y = 0.6 + y; oM.updateMatrix(); K.teste.setMatrixAt(i, oM.matrix); });
  K.busti.instanceMatrix.needsUpdate = K.teste.instanceMatrix.needsUpdate = true;
  // il pallone va di qua e di là, chi è più vicino gli corre dietro
  const C0 = K.campo, bx = C0.x + Math.sin(t * 0.62) * C0.w * 0.8, bz = C0.z + Math.sin(t * 0.97 + 1) * C0.d * 0.72; K.palla.position.set(bx, 0.12 + Math.abs(Math.sin(t * 2.6)) * 0.22, bz);
  for (const g of K.giocatori) { const mx = g.x + (bx - g.x) * 0.55 + Math.sin(t * 0.9 + g.f) * 0.35, mz = g.z + (bz - g.z) * 0.5 + Math.cos(t * 0.8 + g.f) * 0.3, p = g.g.position; p.set(mx, Math.abs(Math.sin(t * 6 + g.f)) * 0.05, mz); g.g.rotation.y = Math.atan2(-(bz - mz), bx - mx); }
}
/* ---------------- l'Oasi: il paesaggio del quinto aeroporto (28/12) ----------------
   Nel deserto: le dune con la cresta, le rocce rosse a strati, un paesino di terra chiara oltre la strada, il laghetto con le palme e le
   tende, la carovana che passa appena sotto l'ultima pista (così si vede anche sul telefono), le mongolfiere lontane, ai lati.
   In fila con le piste solo cose basse, come negli altri aeroporti. */
const OASI = { recinto: 0, carovana: [], fermi: [], palloni: [], acqua: null, bandiere: [], t: 0 };
// tanti pezzi piccoli in uno solo, ognuno col suo colore: [forma, colore, x, y, z, { rx, ry, rz, sx, sy, sz }]
function fuso(pezzi) {
  const pos = [], nor = [], col = [], c = new THREE.Color(), o = new THREE.Object3D();
  for (const [geo, colore, x, y, z, k = {}] of pezzi) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone(); if (k.piatto) g.computeVertexNormals();
    o.position.set(x, y, z); o.rotation.set(k.rx || 0, k.ry || 0, k.rz || 0); o.scale.set(k.sx || 1, k.sy || 1, k.sz || 1); o.updateMatrix(); g.applyMatrix4(o.matrix); c.set(colore);
    const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); col.push(c.r, c.g, c.b); }
    g.dispose(); geo.dispose();
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}
const MAT_FUSO = new THREE.MeshLambertMaterial({ vertexColors: true });
// un cammello (guarda verso +x): il corpo in un pezzo solo, le quattro zampe che camminano, la testa che mastica. Lo usa anche imprevisti.js
let nCammelli = 0;
function creaCammello(padre) {
  const i = nCammelli++, pelo = ['#cf9f60', '#dcb27a', '#c08d50'][i % 3], scuro = ['#b98847', '#c79a5e', '#a87840'][i % 3], coperta = ['#d8433a', '#2f8fb8', '#ef9a2d', '#7a5cc4', '#2fa07a'][i % 5];
  const g = new THREE.Group(), S = (r, a = 18, b = 14) => new THREE.SphereGeometry(r, a, b), Z = (a, b, h) => new THREE.CylinderGeometry(a, b, h, 9); padre.add(g);
  const corpo = mesh(fuso([[S(0.55), pelo, 0, 1.18, 0, { sx: 1.45, sy: 0.85, sz: 0.8 }], [S(0.34), scuro, -0.36, 1.64, 0, { sx: 0.8, sy: 1.1, sz: 0.75 }], [S(0.34), scuro, 0.34, 1.64, 0, { sx: 0.8, sy: 1.1, sz: 0.75 }],
    [new THREE.BoxGeometry(0.36, 0.5, 0.94), coperta, -0.01, 1.42, 0], [new THREE.BoxGeometry(0.38, 0.09, 0.96), '#f7d04a', -0.01, 1.2, 0], [Z(0.03, 0.03, 0.6), scuro, -0.84, 1.05, 0, { rz: -0.35 }], [S(0.08, 8, 6), '#6f4a2c', -0.95, 0.76, 0]]), MAT_FUSO, { padre: g });
  const collo = new THREE.Group(); collo.position.set(0.68, 1.3, 0); g.add(collo);
  mesh(fuso([[Z(0.13, 0.2, 0.95), pelo, 0.24, 0.36, 0, { rz: -0.5 }], [S(0.24), pelo, 0.6, 0.8, 0, { sx: 1.35, sy: 0.95, sz: 0.9 }], [S(0.16, 12, 10), '#e8c998', 0.83, 0.73, 0, { sx: 1, sy: 0.8, sz: 1 }],
    ...[-1, 1].flatMap(d => [[S(0.08, 10, 8), '#ffffff', 0.72, 0.93, d * 0.16], [S(0.045, 8, 6), '#2b2a28', 0.785, 0.94, d * 0.18], [S(0.07, 8, 6), scuro, 0.45, 1.01, d * 0.17, { sy: 1.4 }]]), [new THREE.BoxGeometry(0.05, 0.03, 0.2), '#7a5232', 0.965, 0.68, 0]]), MAT_FUSO, { padre: collo });
  const zampe = [[-0.5, -0.24], [-0.5, 0.24], [0.5, -0.24], [0.5, 0.24]].map(([x, z]) => { const p = new THREE.Group(); p.position.set(x, 0.96, z); g.add(p); mesh(fuso([[Z(0.1, 0.08, 0.92), pelo, 0, -0.46, 0], [S(0.12, 10, 8), scuro, 0.03, -0.9, 0, { sy: 0.55, sx: 1.2 }]]), MAT_FUSO, { padre: p }); return p; });
  return { g, corpo, collo, zampe, f: i * 1.7,
    // passo: quanto cammina (0 fermo, 1 al passo); fermo mastica e guarda in giro
    muovi(t, passo) { const u = t * 5.2 + this.f; this.zampe.forEach((p, k) => { p.rotation.z = passo * 0.42 * Math.sin(u + [0, Math.PI, Math.PI, 0][k]); });
      this.corpo.position.y = passo * 0.05 * Math.abs(Math.sin(u)); this.collo.rotation.z = passo * 0.09 * Math.sin(u) + (1 - passo) * (0.05 * Math.sin(t * 3.1 + this.f) - 0.12 * Math.max(0, Math.sin(t * 0.5 + this.f))); this.collo.rotation.y = (1 - passo) * 0.35 * Math.sin(t * 0.6 + this.f * 2); } };
}
function paesaggioOasi({ X0, X1, zS, t0, t1, piste }) {
  const r = semeCasuale(61), Q = [], fx0 = X0 - 1.2, fx1 = X1 + 1.2, fz0 = -10.6, fz1 = zS + 2.4, zR = -14.6, zK = fz1 + 1.75;   // zK: dove passa la carovana
  const cx = (fx0 + fx1) / 2, cz = (fz0 + fz1) / 2, a = (fx1 - fx0) / 2, b = (fz1 - fz0) / 2, LX0 = cx - a - 45, LX1 = cx + a + 45;
  const p0 = t0 - 0.6, p1 = t1 + 1.6, ex = t1 + 0.55, zB = Math.min(...piste.map(p => p.z)) - 2.6, un = l => l[Math.floor(r() * l.length)];
  Object.assign(OASI, { recinto: fx0, carovana: [], fermi: [], palloni: [], acqua: null, bandiere: [] });
  const macchie = (l, y) => { const g = new THREE.CircleGeometry(1, 22); g.rotateX(-Math.PI / 2); g.translate(0, y, 0); inSerie(g, l, { ombra: false }); };
  // la sabbia, con le onde del vento; la terra rossa dentro la recinzione
  const onde = []; for (let i = 0; i < 90; i++) onde.push({ x: cx + (r() - 0.5) * (2 * a + 70), z: cz + (r() - 0.5) * (2 * b + 60), sx: 2.6 + r() * 4.5, sy: 1, sz: 0.35 + r() * 0.8, ry: r() * 0.5 - 0.25, col: un(['#e6c186', '#f6dcae', '#e9c78e']) });
  macchie(onde, 0.004);
  isola(cx, cz, a + 0.95, b + 0.6, 0.008, '#e3b67f', 2); isola(cx, cz, a + 0.3, b + 0.15, 0.012, C.erba, 5);
  const chiazze = []; for (let i = 0; i < 34; i++) chiazze.push({ x: fx0 + 1 + r() * (fx1 - fx0 - 2), z: fz0 + 1 + r() * (fz1 - fz0 - 2), sx: 0.9 + r() * 2.2, sy: 1, sz: 0.5 + r() * 0.9, ry: r() * 0.8 - 0.4, col: r() < 0.7 ? C.erba2 : '#eab78f' });
  macchie(chiazze, 0.014);
  // il parcheggio, la strada con la sabbia che ne mangia i bordi, la traccia della carovana
  Q.push([p0, -13.8, p1, -11.0, 0.017, C.asfalto], [p1 - 0.05, -14.0, p1 + 1.25, -11.0, 0.0172, C.asfalto], [ex - 0.26, -11.0, ex + 0.26, -7.0, 0.0185, C.vialetto]);
  for (let x = p0 + 0.1; x <= p1 - 0.05; x += 0.72) Q.push([x, -12.02, x + 0.05, -11.05, 0.019, C.strisce], [x, -13.75, x + 0.05, -12.78, 0.019, C.strisce]);
  Q.push([LX0, zR - 0.7, LX1, zR + 0.7, 0.018, C.asfalto], [LX0, zK - 0.5, LX1, zK + 0.5, 0.0075, '#e4bd82']);
  tappeto(Q);
  const lingue = []; for (let x = LX0; x < LX1; x += 1.6 + r() * 2.6) for (const d of [-1, 1]) if (r() < 0.6 && !(d > 0 && x > p0 - 1 && x < p1 + 2)) lingue.push({ x, z: zR + d * 0.78, sx: 0.7 + r() * 1.1, sy: 1, sz: 0.16 + r() * 0.2, ry: 0, col: FUORI });
  macchie(lingue, 0.0195);
  // il laghetto, a sud, con l'erba e la riva; di fianco alle piste no
  const la = Math.min(5.4, a * 0.5), lb = 2.3, lx = cx - a * 0.32, lz = zK + 5.3;
  isola(lx, lz, la + 1.5, lb + 1.15, 0.009, '#c9cf84', 3); isola(lx, lz, la + 1.0, lb + 0.75, 0.011, '#9fc56d', 6); isola(lx, lz, la + 0.3, lb + 0.25, 0.013, '#ecd9a4', 3); isola(lx, lz, la, lb, 0.015, '#4fb8c9', 3);
  OASI.acqua = isola(lx - 0.4, lz - 0.2, la * 0.66, lb * 0.55, 0.017, new THREE.MeshLambertMaterial({ color: '#8fe0e3', transparent: true, opacity: 0.8 }), 6);
  const libero = (x, z, m = 0) => !(x > fx0 - 0.9 - m && x < fx1 + 0.9 + m && z > fz0 - 0.7 && z < fz1 + 0.6 + m) && Math.abs(z - zR) > 1.2 + m && !(z < -10.2 && z > zR && x > p0 - 1 && x < p1 + 2) && Math.abs(z - zK) > 0.9 + m && !(Math.abs(x - lx) < la + 1.4 + m && Math.abs(z - lz) < lb + 1.1 + m);
  // il paesino oltre la strada: case di terra chiara, qualche cupola, la torre con la bandiera
  const muri = [], cupole = [], buchi = [], merli = [], tende = [], occupati = [];
  const casa = (x, z, w, d, h) => { const c = un(['#f3dcb0', '#ecc994', '#e6b98a', '#f7e7c6']); muri.push({ x, z, y: h / 2, sx: w, sy: h, sz: d, col: c }, { x, z, y: h + 0.04, sx: w + 0.1, sy: 0.1, sz: d + 0.1, col: '#cf9a66' }); occupati.push([x, z, w]);
    buchi.push({ x: x - w * 0.18, z: z + d / 2 + 0.01, y: 0.3, sx: 0.34, sy: 0.6, sz: 0.03, col: un(['#2f8fa8', '#8a4f34', '#3f7f6a']) }, { x: x + w * 0.24, z: z + d / 2 + 0.01, y: h * 0.62, sx: 0.24, sy: 0.3, sz: 0.03, col: '#7a4e3a' });
    if (r() < 0.35) cupole.push({ x: x + w * 0.1, z, y: h + 0.05, sx: Math.min(w, d) * 0.36, col: un(['#fff4dc', '#3f9fae', '#fff4dc']) }); else for (const s of [-1, 0, 1]) merli.push({ x: x + s * w * 0.4, z: z + d / 2, y: h + 0.16, sx: 0.16, sy: 0.18, sz: 0.12, col: c }); };
  for (let x = cx - a * 0.55; x < cx + a * 0.62; ) { const w = 1.4 + r() * 1.1, d = 1.4 + r() * 0.5; casa(x + w / 2, zR - 2.6 - r() * 0.5, w, d, 1.0 + r() * 0.9); if (r() < 0.6) casa(x + w / 2 + 0.3, zR - 4.7 - r() * 0.4, w * 0.9, 1.4, 1.7 + r() * 1.0); x += w + (r() < 0.3 ? 1.6 : 0.12); }
  { const x = cx + a * 0.18, z = zR - 6.9; muri.push({ x, z, y: 2.1, sx: 1.35, sy: 4.2, sz: 1.35, col: '#e9bf8c' }, { x, z, y: 4.3, sx: 1.6, sy: 0.24, sz: 1.6, col: '#cf9a66' }); for (const [i, k] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 1], [0, -1], [1, 0], [-1, 0]]) merli.push({ x: x + i * 0.68, z: z + k * 0.68, y: 4.55, sx: 0.26, sy: 0.3, sz: 0.26, col: '#e9bf8c' });
    for (const y of [1.5, 2.9]) buchi.push({ x, z: z + 0.69, y, sx: 0.28, sy: 0.55, sz: 0.03, col: '#7a4e3a' }); cil(0.035, 0.035, 1.5, 6, C.palo, { x, y: 5.2, z }); const f = box(0.9, 0.46, 0.03, '#ef7a2d', { x: x + 0.47, y: 5.7, z }); OASI.bandiere.push(f); }
  // le tende: accanto al laghetto e ai lati, alla larga dalle piste
  const tenda = (x, z, s, c) => { if (!libero(x, z, 0.6)) return; occupati.push([x, z, 2.4 * s]);
    const T = new THREE.ConeGeometry(1.5, 1.35, 4, 1), g = fuso([[T, '#fbf0d8', 0, 1.32, 0, { ry: Math.PI / 4, piatto: 1 }], [new THREE.ConeGeometry(0.62, 0.56, 4, 1), c, 0, 1.73, 0, { ry: Math.PI / 4, piatto: 1 }], [new THREE.BoxGeometry(2.08, 0.66, 2.08), '#f6e6c4', 0, 0.33, 0],
      ...[-0.8, -0.27, 0.27, 0.8].map(k => [new THREE.BoxGeometry(0.26, 0.67, 2.1), c, k, 0.33, 0]), [new THREE.BoxGeometry(2.14, 0.1, 2.14), c, 0, 0.68, 0], [new THREE.BoxGeometry(0.62, 0.56, 0.05), '#5f4030', 0, 0.28, 1.06], [new THREE.CylinderGeometry(0.03, 0.03, 0.5, 6), '#8a5d36', 0, 2.15, 0], [new THREE.SphereGeometry(0.08, 8, 6), '#f7d04a', 0, 2.42, 0]]);
    const m = am(g, MAT_FUSO, { x, z }); m.scale.setScalar(s); m.rotation.y = (r() - 0.5) * 0.5; tende.push(m); };
  const TC = ['#d8483c', '#2f8fb8', '#ef9a2d', '#7a5cc4', '#2fa07a'], tx = lx + la + 4.3;
  tenda(tx, lz - 1.2, 1, TC[0]); tenda(tx + 3.2, lz + 0.8, 1.1, TC[1]); tenda(tx + 6.2, lz - 1.0, 0.95, TC[2]); tenda(tx + 1.0, lz + 3.0, 0.9, TC[4]); tenda(lx - la - 4.0, lz + 0.2, 1, TC[3]);
  for (const l of [-1, 1]) for (const [k, z, c] of [[3.6, -7.0, 1], [6.8, -5.0, 2], [4.4, -3.2, 0]]) if (z < zB - 1.5) tenda((l < 0 ? fx0 : fx1) + l * k, z, 0.9, TC[(c + (l > 0 ? 3 : 0)) % 5]);
  // i tappeti stesi al sole davanti alle tende
  const tappeti = []; for (const t of tende) if (r() < 0.8) { const x = t.position.x + (r() - 0.5) * 1.2, z = t.position.z + 1.9; tappeti.push({ x, z, y: 0.03, sx: 1.1, sy: 0.02, sz: 0.62, col: un(TC) }, { x, z, y: 0.036, sx: 0.8, sy: 0.02, sz: 0.36, col: '#f9e2b0' }); }
  // le palme da dattero: attorno all'acqua, nel paesino, qualcuna sparsa
  const tronchi = [], foglie = [], datteri = [];
  const palma = (x, z, s) => { const giro = r() * 6.28, alto = 2.5 * s, col = un(['#5aa85c', '#6db868', '#4a9a55']); occupati.push([x, z, 0.8]);
    for (let k = 0; k < 4; k++) tronchi.push({ x: x + Math.cos(giro) * 0.05 * k * k * s, z: z + Math.sin(giro) * 0.05 * k * k * s, y: alto * (k + 0.5) / 4, sx: s * (1.1 - k * 0.12), sy: s * 1.09, sz: s * (1.1 - k * 0.12), col: k % 2 ? '#b98a5c' : '#a07048' });
    const px = x + Math.cos(giro) * 0.45 * s, pz = z + Math.sin(giro) * 0.45 * s; for (let k = 0; k < 8; k++) foglie.push({ x: px, z: pz, y: alto, sx: s, ry: giro + k * 6.28 / 8 + r() * 0.25, col }); for (let k = 0; k < 3; k++) datteri.push({ x: px + Math.cos(k * 2.1) * 0.17 * s, z: pz + Math.sin(k * 2.1) * 0.17 * s, y: alto - 0.18 * s, sx: 0.11 * s, col: '#c9662e' }); };
  const nP = 15; for (let i = 0; i < nP; i++) { const th = (i + r() * 0.5) / nP * 6.28, x = lx + Math.cos(th) * (la + 1.0 + r() * 0.5), z = lz + Math.sin(th) * (lb + 0.95 + r() * 0.5); if (z > lz - 0.9) palma(x, z, 0.85 + r() * 0.45); }   // (a nord dell'acqua no: coprirebbero la carovana)
  for (let i = 0; i < 9; i++) { const x = cx + (r() - 0.5) * a * 1.7, z = zR - 1.75 - r() * 0.3; if (!occupati.some(o => Math.abs(x - o[0]) < o[2] / 2 + 0.3 && Math.abs(z - o[1]) < 1.2)) palma(x, z, 0.8 + r() * 0.3); }
  const vicino = (x, z, m) => occupati.some(o => Math.hypot(x - o[0], z - o[1]) < o[2] * 0.6 + m);
  for (let i = 0; i < 60; i++) { const x = cx + (r() - 0.5) * (2 * a + 34), z = cz + (r() - 0.5) * (2 * b + 34); if (libero(x, z, 0.8) && !vicino(x, z, 1.2) && !(z > zB && z < fz1 + 1)) palma(x, z, 0.7 + r() * 0.4); }
  // le rocce rosse a strati: in fondo a nord e lontano ai lati, alte; mai in fila con le piste
  const strati = [], rocce = (x, z, s) => { let y = 0; const ry = r() * 3, k0 = 0.85 + r() * 0.3; for (const [k, h, c] of [[2.6, 1.1, '#c4683f'], [2.28, 0.42, '#e39d66'], [2.05, 1.2, '#b85a37'], [1.8, 0.4, '#e8ab78'], [1.55, 1.0, '#c4683f'], [1.3, 0.3, '#e39d66']]) { strati.push({ x, z, y: (y + h / 2) * s, sx: k * s * k0, sy: h * s, sz: k * s, ry, col: c }); y += h; } occupati.push([x, z, 5 * s]); };
  for (let x = LX0; x < LX1; x += 6 + r() * 6) rocce(x, -28 - r() * 7, 1.1 + r() * 0.9);
  for (const l of [-1, 1]) for (const [k, z] of [[13, -15], [19, -8], [24, -19]]) rocce(cx + l * (a + k + r() * 2), z, 0.9 + r() * 0.6);
  for (const l of [-1, 1]) rocce(cx + l * (a + 17), fz1 + 13 + r() * 4, 0.9 + r() * 0.4);
  // le dune: la cresta da una parte, dolci dall'altra; basse in fila con le piste, grandi lontano
  const dune = [], duna = (x, z, w, d, h) => { if (!vicino(x, z, w * 0.75) && libero(x, z, Math.min(w, 3))) dune.push({ x, z, y: -0.06, sx: w, sy: h, sz: d, ry: r() * 0.6 - 0.3, col: un(['#e9bf80', '#f2d19b', '#e2b271']) }); };
  for (let i = 0; i < 110; i++) { const l = r() < 0.5 ? -1 : 1, k = 6 + r() * 34, z = -24 + r() * (fz1 + 46), pista = z > zB - 1 && z < fz1 + 1; duna(cx + l * (a + k), z, 3 + r() * 4 + k * 0.08, 1.7 + r() * 1.8, pista ? 0.35 + r() * 0.35 : 0.7 + r() * 1.1 + k * 0.045); }
  for (let i = 0; i < 34; i++) duna(cx + (r() - 0.5) * (2 * a + 40), fz1 + 10 + r() * 26, 3.5 + r() * 5, 1.8 + r() * 1.8, 0.6 + r() * 1.3);
  for (let i = 0; i < 26; i++) duna(cx + (r() - 0.5) * (2 * a + 60), -22 - r() * 20, 4 + r() * 5, 2 + r() * 2, 1 + r() * 1.6);
  { const g = new THREE.SphereGeometry(1, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) + 0.42 * y * y); p.setZ(i, p.getZ(i) * (1 - 0.35 * y)); } g.computeVertexNormals(); inSerie(g, dune); }
  const sassi = [], cespi = []; for (let i = 0; i < 46; i++) { const x = cx + (r() - 0.5) * (2 * a + 36), z = cz + (r() - 0.5) * (2 * b + 34); if (!libero(x, z, 0.2)) continue; if (r() < 0.5) sassi.push({ x, z, y: 0.05, sx: 0.2 + r() * 0.35, sy: 0.16 + r() * 0.2, ry: r() * 3, col: un(['#c4754c', '#d99a6a', '#b86a44']) }); else for (let k = 0; k < 3; k++) cespi.push({ x: x + (r() - 0.5) * 0.5, z: z + (r() - 0.5) * 0.4, y: 0.13, sx: 0.2 + r() * 0.12, col: un(['#a8b56a', '#93a85e', '#bcc07c']) }); }
  inSerie(new THREE.BoxGeometry(1, 1, 1), muri); inSerie(new THREE.BoxGeometry(1, 1, 1), buchi, { ombra: false }); inSerie(new THREE.BoxGeometry(1, 1, 1), merli); inSerie(new THREE.BoxGeometry(1, 1, 1), tappeti, { ombra: false });
  inSerie(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), cupole);
  { const g = new THREE.CylinderGeometry(0.94, 1, 1, 9).toNonIndexed(); g.computeVertexNormals(); inSerie(g, strati); }
  inSerie(new THREE.CylinderGeometry(0.085, 0.11, 2.3 / 4 + 0.05, 7), tronchi); inSerie(new THREE.SphereGeometry(1, 8, 6), datteri, { ombra: false }); inSerie(new THREE.IcosahedronGeometry(1, 0), sassi); inSerie(new THREE.IcosahedronGeometry(1, 1), cespi);
  { const p = [], ix = [], N = 5; for (let i = 0; i <= N; i++) { const u = i / N, x = 1.3 * u, y = 0.32 * Math.sin(u * 2.2) - 0.6 * u * u, w = 0.21 * Math.sin(Math.PI * (0.12 + 0.86 * u)); p.push(x, y - 0.07, -w, x, y + 0.03, 0, x, y - 0.07, w); }
    for (let i = 0; i < N; i++) { const k = i * 3; ix.push(k, k + 1, k + 3, k + 1, k + 4, k + 3, k + 1, k + 2, k + 4, k + 2, k + 5, k + 4); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); const m = inSerie(g, foglie); if (m) m.material.side = THREE.DoubleSide; }
  // la carovana che passa, due cammelli che bevono, chi si riposa davanti alle tende
  nCammelli = 0;
  for (let i = 0; i < 4; i++) { const c = creaCammello(AERO); c.g.position.set(cx - a * 0.2 - i * 2.7, 0, zK); c.g.scale.setScalar(0.85); OASI.carovana.push(c); }
  { const o = omino('#2f8fb8', '#ffffff'); o.position.set(cx - a * 0.2 + 2.3, 0, zK); OASI.guida = o; }
  for (const [dx, dz, ry] of [[-0.55, -1, -1.9], [0.35, 1, 1.2]]) { const c = creaCammello(AERO); c.g.position.set(lx + dx * la, 0, lz + dz * (lb + 0.55)); c.g.rotation.y = ry; c.g.scale.setScalar(0.8); OASI.fermi.push(c); }
  if (tende.length) for (let i = 0; i < 4; i++) { const t = tende[i % tende.length], o = omino(un(TC), un(['#ffffff', '#f7e2b8', '#e4574d'])); o.position.set(t.position.x + (i % 2 ? 1.3 : -1.2), 0, t.position.z + 1.5 + r() * 0.5); o.rotation.y = -Math.PI / 2 + (r() - 0.5); o.scale.setScalar(0.85); }
  // le mongolfiere, lontane dalle piste e dal giro degli aerei
  for (const [x, y, z, c, c2, s] of [[cx - a - 11, 8, -17, '#e4574d', '#fff2d8', 1.1], [cx + a + 13, 9.5, -21, '#2f9fc4', '#fff2d8', 1.25], [cx - a * 0.35, 11, -33, '#f2b632', '#e4574d', 1.2], [cx + a + 27, 13, -34, '#7a5cc4', '#f7d04a', 1.2], [cx - a - 27, 9, -9, '#2fa07a', '#fff2d8', 1.1]]) {
    const sp = []; for (let i = 0; i < 10; i++) sp.push([new THREE.SphereGeometry(1.5, 5, 18, i * Math.PI / 5, Math.PI / 5, 0, Math.PI * 0.8), i % 2 ? c : c2, 0, 0, 0, { sy: 1.12 }]);
    sp.push([new THREE.CylinderGeometry(0.36, 0.3, 0.12, 14), c, 0, -1.4, 0], [new THREE.BoxGeometry(0.62, 0.46, 0.62), '#a8703f', 0, -2.45, 0], [new THREE.BoxGeometry(0.7, 0.08, 0.7), '#7a4e2c', 0, -2.2, 0], ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([i, k]) => [new THREE.BoxGeometry(0.03, 0.9, 0.03), '#6d5238', i * 0.29, -1.8, k * 0.29]));
    const m = am(fuso(sp), MAT_FUSO, { x, y, z }); m.scale.setScalar(s); OASI.palloni.push({ m, x, y, z, f: r() * 6 }); }
  Object.assign(OASI, { x0: LX0, x1: LX1 });
  dentroRecinto({ r, fx0, fx1, fz0, fz1, ex, piste, p0, p1, zR, LX0, LX1 });
  aggiornaOasi(0);
}
function aggiornaOasi(dt) {
  const K = OASI; if (!DESERTO || !K.carovana.length) return; const t = (K.t += dt), giro = q => { if (q.x > K.x1) q.x = K.x0; };
  for (const c of K.carovana) { c.g.position.x += 0.72 * dt; giro(c.g.position); c.muovi(t * 0.62, 1); }
  { const p = K.guida.position; p.x += 0.72 * dt; giro(p); p.y = Math.abs(Math.sin(t * 4)) * 0.03; }
  for (const c of K.fermi) { c.muovi(t, 0); c.collo.rotation.z = -0.95 + 0.12 * Math.sin(t * 1.4 + c.f); c.collo.rotation.y = 0; }   // bevono
  for (const m of K.palloni) { m.m.position.set(m.x + Math.sin(t * 0.07 + m.f) * 2.4, m.y + Math.sin(t * 0.23 + m.f * 2) * 0.8, m.z); m.m.rotation.y = t * 0.06 + m.f; }
  K.acqua.material.opacity = 0.62 + 0.2 * Math.sin(t * 0.8); for (const f of K.bandiere) { f.rotation.y = Math.sin(t * 2.3) * 0.25; f.scale.y = 1 + 0.06 * Math.sin(t * 5); }
}
// (31/12) la Luna e la Cameretta: i paesaggi, Cosmo e Foglietto, la calamita, il disco volante, il gattone e il robot stanno in mondi.js
const MONDI = creaMondi({ THREE, V, clamp, C, AERO, am, mesh, inSerie, fuso, MAT_FUSO, isola, tappeto, semeCasuale, dentroRecinto, terra: TERRA, pile: () => NEG.livelli.pile || 0, occhio: () => ARRIVO ? ARRIVO.cam : PAN.p > 0 && PAN.L ? PAN.L.cam : null,
  tira: id => G.aerei.some(a => OCC[id] === a && a.stato === 'atterra' && a.toccato) });   // (sta frenando su quella pista: la calamita tira)
/* ---------------- il miraggio (28/12) ----------------
   All'Oasi ogni tanto nel giro d'attesa compare un aereo che trema e non ha il fumetto: non c'è davvero. Se lo tocchi svanisce con un puf
   e lascia qualche TinEuro; se no dopo un po' svanisce da solo, e anche quando un aereo vero gli arriva vicino. Per provarlo: ?miraggio */
const MIR = { m: null, sfera: null, fra: 0, t: 0, ang: 0, via: -1, mat: [], visto: false }, PREMIO_MIRAGGIO = 15, MIR_VISTO = 'aeroportino.miraggio';
const nuovoMiraggio = () => { togliMiraggio(); MIR.fra = Q.has('miraggio') ? 3 : 25 + Math.random() * 30; };
function togliMiraggio() {
  if (!MIR.m) return; scena.remove(MIR.m); const i = PICK.indexOf(MIR.sfera); if (i >= 0) PICK.splice(i, 1);
  MIR.m.traverse(o => { if (o.geometry) o.geometry.dispose(); }); for (const m of MIR.mat) m.dispose(); MIR.m = MIR.sfera = null; MIR.mat = [];
}
function aggiornaMiraggio(dt) {
  if (!DESERTO || !dt || VETRINA || FILM || (TEST && !Q.has('mano'))) return;
  if (!MIR.m) {
    if (G.fine || (G.giorno < 2 && !Q.has('miraggio')) || guarda() || IMPR.niente.atterraggi() || (MIR.fra -= dt) > 0) return;
    const altri = G.aerei.filter(a => a.inCielo()).map(a => a.stato === 'cerchio' ? a.ang : a.angArrivo - W_CERCHIO * Math.max(0, a.arrivoT - G.t)); let c = 0, md = -1;
    for (let i = 0; i < 16; i++) { const q = i * Math.PI / 8 + Math.random() * 0.2, d = altri.length ? Math.min(...altri.map(o => Math.abs(angolo(q - o)))) : 9; if (d > md) { md = d; c = q; } }
    if (md < 1.15) { MIR.fra = 5; return; }   // il cielo è pieno: più tardi
    const tipo = TIPI[['cammilla', 'pippo', 'lilla'][Math.floor(Math.random() * 3)]], m = creaAereo(tipo), u = m.userData; mettiUmore(u.faccia, vesti(u.faccia, TRAVESTIMENTI[Math.floor(Math.random() * 8)]), 'contento');
    for (const b of [...u.pazienza.binari, ...u.pazienza.barre]) b.visible = false; u.fango.visible = false;
    const chiaro = new THREE.Color('#fff3d6'), fatti = new Map();
    m.traverse(o => { if (!o.isMesh || !o.material || o.material.visible === false) return; o.castShadow = false; let q = fatti.get(o.material); if (!q) { q = o.material.clone(); q.color.lerp(chiaro, 0.38); q.transparent = true; q.opacity = 0; fatti.set(o.material, q); MIR.mat.push(q); } o.material = q; });
    Object.assign(MIR, { m, t: 0, ang: c, via: -1, scala: tipo.scala, y: u.faccia.Y * tipo.scala }); MIR.sfera = new THREE.Mesh(new THREE.SphereGeometry(1.15, 10, 8), INVISIBILE); MIR.sfera.position.y = u.faccia.Y; m.add(MIR.sfera); PICK.push(MIR.sfera); scena.add(m);
    try { MIR.visto = !!localStorage.getItem(MIR_VISTO); } catch (e) { }
    if (!MIR.visto && G.flash <= 0) { flash(tr("Quell'aereo trema… sarà vero? Toccalo!", 'That plane is shimmering… is it real? Tap it!')); G.flash = 6; }
  }
  const t = (MIR.t += dt), L = lungoCerchio(MIR.ang += W_CERCHIO * dt), p = nelCerchio(MIR.ang); p.y += Math.sin(t * 1.7) * 0.22;
  MIR.m.position.copy(p); MIR.m.rotation.set(0, Math.atan2(L.x, L.z), Math.sin(t * 2.3) * 0.06); for (const e of MIR.m.userData.eliche) e.rotation.z += dt * 14;
  if (MIR.via < 0 && (t > 17 || G.fine || IMPR.niente.atterraggi() || G.aerei.some(a => a.m.position.distanceToSquared(p) < 14))) MIR.via = 0;
  if (MIR.via >= 0) MIR.via += dt;
  const f = Math.min(clamp(t / 1.2, 0, 1), MIR.via < 0 ? 1 : clamp(1 - MIR.via / 0.9, 0, 1)); MIR.m.scale.set(MIR.scala * (1 + 0.07 * Math.sin(t * 6.1)), MIR.scala * (1 + 0.1 * Math.sin(t * 4.7 + 1)), MIR.scala);
  const op = f * (0.5 + 0.12 * Math.sin(t * 5.3) + 0.06 * Math.sin(t * 13)); for (const m of MIR.mat) m.opacity = op;
  if (MIR.via > 0.9) nuovoMiraggio();
}
const MAT_PUF = new THREE.MeshBasicMaterial({ color: '#fff6e2', transparent: true, opacity: 0.75, depthWrite: false });
function prendiMiraggio() {
  const p = MIR.m.position.clone(); p.y += MIR.y; SUONI.suona('v:sbuffo-2', { rate: 1.25, vol: 0.8 }); SUONI.suona('moneta', { vol: 0.4 });
  for (let i = 0; i < 16; i++) { const a = i * 0.4, q = 1.2 + Math.random() * 1.8; goccia(i % 4 ? MAT_PUF : MAT_LUCE, p.clone().add(V(Math.cos(a) * 0.8, (Math.random() - 0.5) * 1.2, Math.sin(a) * 0.8)), V(Math.cos(a) * q, 0.5 + Math.random(), Math.sin(a) * q), 0.9 + Math.random() * 0.4, i % 4 ? 0.3 : 0.12, i % 4 ? 0.75 : 0.03, 0); }
  NEG.monete += PREMIO_MIRAGGIO; G.extra = (G.extra || 0) + PREMIO_MIRAGGIO; G.miraggi = (G.miraggi || 0) + PREMIO_MIRAGGIO; G.sel = null; aggiornaConti(); salvaNegozio(); if (!TEST) try { localStorage.setItem(MIR_VISTO, '1'); } catch (e) { }
  flash(tr(`Puf! Era un miraggio: ${PREMIO_MIRAGGIO} TinEuro per te`, `Poof! It was a mirage: ${PREMIO_MIRAGGIO} TinEuro for you`)); G.flash = 3.5; nuovoMiraggio();
}
// la tempesta di sabbia (imprevisti.js): chi è in cielo si copre di sabbia in pochi secondi, e poi vuole il lavaggio
function insabbia(dt, soffia) {
  for (const a of G.aerei) {
    if (soffia && a.inCielo() && !a.perso && a.insabbia === undefined && !(a.stato === 'arriva' && a.arrivoT - G.t > 3)) {
      a.insabbia = a.sporco || 0;
      if (!a.b.lavaggio) { a.b.lavaggio = true; const b = { ...a.b }; a.coda = a.coda.filter(st => !STAZ[st] || eSosta(st) || faiServizi(st, b).length); a.aggiornaFumetto(); }   // (la tappa dell'imbarco, se c'era, viene dopo il lavaggio: si riprenota)
    }
    if (a.insabbia !== undefined && a.insabbia < 1 && a.b.lavaggio && !(a.serv && a.serv.k === 'lavaggio')) { a.insabbia = Math.min(1, a.insabbia + dt / 3.5); a.sporca(a.insabbia); }
  }
}
function aggiornaTraffico(dt) {   // le automobili sulla strada vanno avanti e, uscite da una parte, rientrano dall'altra
  const T = TRAFFICO; if (!T) return;
  const o = new THREE.Object3D();
  T.auto.forEach((a, i) => {
    a.x += a.v * dt; if (a.x > T.x1) a.x = T.x0; if (a.x < T.x0) a.x = T.x1;
    o.rotation.set(0, a.ry, 0);
    o.position.set(a.x, 0.14, a.z); o.updateMatrix(); T.corpi.setMatrixAt(i, o.matrix);
    o.position.set(a.x, 0.32, a.z); o.updateMatrix(); T.cabine.setMatrixAt(i, o.matrix);
  });
  T.corpi.instanceMatrix.needsUpdate = true; T.cabine.instanceMatrix.needsUpdate = true;
}
/* il numero dei posti, solo quando ce n'è più d'uno dello stesso tipo: un cartello come negli aeroporti veri
   (fondo scuro, bordo e numero gialli), sull'edificio: sopra il gate sul terminal, sul distributore, sopra la porta
   dell'hangar, sul prato accanto all'inizio della pista. A terra niente numeri. */
const CARTELLI = {};
function matCartello(n) {
  if (!CARTELLI[n]) {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    const tondo = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
    g.fillStyle = '#2b2a28'; tondo(4, 4, 120, 120, 18); g.fill();
    g.strokeStyle = '#f2c94c'; g.lineWidth = 7; tondo(15, 15, 98, 98, 10); g.stroke();
    g.fillStyle = '#f2c94c'; g.font = 'bold 72px Verdana, "DejaVu Sans", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), 64, 68);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    CARTELLI[n] = new THREE.MeshBasicMaterial({ map: t, transparent: true });
  }
  return CARTELLI[n];
}
function cartello(n, x, y, z, lato = 0.55) { const m = new THREE.Mesh(new THREE.PlaneGeometry(lato, lato), matCartello(n)); m.position.set(x, y, z); AERO.add(m); return m; }
/* i posti da toccare: un'area invisibile per il tocco e una luce che pulsa quando l'aereo scelto può andarci */
function bersaglio(nome, x, z, luceGeo, hitGeo, hitPos) {
  const luce = new THREE.Mesh(luceGeo, new THREE.MeshBasicMaterial({ color: '#ffd84d', transparent: true, opacity: 0.4, depthWrite: false }));
  luce.rotation.x = -Math.PI / 2; luce.position.set(x, 0.08, z); luce.visible = false; AERO.add(luce);
  const freccia = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.75, 16), mat(C.oro)); freccia.rotation.x = Math.PI;
  freccia.position.set(x, 2.6, z); freccia.visible = false; AERO.add(freccia);
  tocco(nome, hitGeo, hitPos);
  BERSAGLI[nome] = { luce, freccia, y0: freccia.position.y };
}
function tocco(nome, geo, pos) { const hit = new THREE.Mesh(geo, INVISIBILE); hit.position.copy(pos); hit.userData.bersaglio = nome; AERO.add(hit); PICK.push(hit); }

/* ---------------- la disposizione (rifatta il 27/12 sera: «gli aeroplanini grandi praticamente il doppio») ----------------
   Prima le piste sporgevano molto ai lati, ognuna più lunga dell'altra, e allargavano tutto: sul telefono, con l'aeroporto completo,
   gli aerei diventavano minuscoli. Adesso le piste sono tutte uguali e stanno sotto le piazzole; a ovest c'è UN raccordo solo (si
   scende: verso le righe più a sud e verso il decollo) e a est un altro (si sale: dalla pista e verso le righe più a nord).
   Le piazzole stanno in righe, a nord (n) e a sud (s) di una, due o tre vie di rullaggio: fra queste disposizioni si sceglie quella
   che, sullo schermo di adesso, fa vedere tutto più grande. I posti dello stesso tipo stanno sempre vicini, in una zona del loro colore. */
const DISPOSIZIONI = [
  [{ n: ['gate', 'officina', 'lavaggio'], s: ['pompa', 'sosta'] }],
  [{ n: ['gate', 'lavaggio'], s: [] }, { n: ['officina'], s: ['pompa', 'sosta'] }],
  [{ n: ['gate'], s: ['sosta'] }, { n: ['officina', 'lavaggio'], s: ['pompa'] }],
  [{ n: ['gate'], s: ['sosta'] }, { n: ['officina'], s: [] }, { n: ['lavaggio'], s: ['pompa'] }],
];
let DISP = null;   // quella di adesso
// una riga di piazzole: prima un tipo, poi l'altro, con un po' di spazio fra le zone; centrata in x = 0
function riga(tipi, cfg) {
  const posti = [], gruppi = []; let x = 0;
  for (const tipo of tipi) {
    const n = cfg[CFG_DI[tipo]] || 0, L = LATO[tipo]; if (!n) continue;
    if (posti.length) x += STACCO;
    gruppi.push({ tipo, x0: x, x1: x + n * L });
    for (let i = 1; i <= n; i++) posti.push({ tipo, n: i, id: tipo + i, quanti: n, x: x + (i - 0.5) * L });
    x += n * L;
  }
  for (const s of posti) s.x -= x / 2;
  for (const g of gruppi) { g.x0 -= x / 2; g.x1 -= x / 2; }
  return { posti, gruppi, w: x };
}
function schema(i, cfg) {   // le misure di una disposizione: dove stanno le vie, le righe, i raccordi e le piste
  const vie = DISPOSIZIONI[i].map(v => ({ n: riga(v.n, cfg), s: riga(v.s, cfg) })).filter(v => v.n.w || v.s.w);
  let z = ZT, xc = MEZZA_PISTA;
  vie.forEach((v, k) => {
    if (k) z += vie[k - 1].s.w ? DZ_PIENA : DZ_VUOTA;
    v.z = z; if (k) xc = Math.max(xc, v.n.w / 2 + 2.8); xc = Math.max(xc, v.s.w / 2 + 2.8);
  });
  const ult = vie[vie.length - 1], z1 = ult.z + (ult.s.w ? PZ : 8.2), zS = z1 + (cfg.piste - 1) * DPZ + LP / 2;
  const D = { i, vie, xc, z1, zS, xa: -Math.max(vie[0].n.w / 2, xc + 1.5), xb: Math.max(vie[0].n.w / 2, xc + 1.5) };
  // gli abbellimenti vogliono un prato largo almeno 3,4: a nord-ovest, accanto al terminal, o a ovest del raccordo, giù fino alla
  // pista; dove ce n'è già di più. Se non basta da nessuna parte l'aeroporto si allarga un po' a ovest
  if (BELLI.some(b => NEG.belli[b.k])) {
    const no = -vie[0].n.w / 2 - D.xa, so = -xc - 2.9 - D.xa, nord = no >= so - 0.4, manca = Math.max(0, 3.4 - Math.max(no, so));
    D.xa -= manca;
    D.prato = nord ? { x0: D.xa, x1: -vie[0].n.w / 2 - 0.3, z0: -9.3, z1: ZT - 3 } : { x0: D.xa, x1: -xc - 2.9, z0: ZT + 3.4, z1: Math.min(zS, ZT + 24) };
  }
  return D;
}
// quanto grande si vede (pixel per unità) sullo schermo di adesso, con l'inclinazione della camera che va meglio
function scalaDi(D) {
  const w = window.innerWidth, h = window.innerHeight, sic = getComputedStyle(document.getElementById('sicuro')), px = k => parseFloat(sic[k]) || 0;
  const W = w - Math.max(12, px('paddingLeft') + px('paddingRight')), H = h - Math.max(10, px('paddingTop')) - Math.max(10, px('paddingBottom')) - 54;
  let meglio = 0;
  for (const s of ELEV) meglio = Math.max(meglio, Math.min(W / (D.xb - D.xa + 1), H / ((D.zS + 10) * s + 4.5 * Math.sqrt(1 - s * s))) * (0.7 + 0.3 * s));
  return meglio;
}
function scegliDisposizione(cfg) {
  if (VETRINA) return schema(0, cfg);
  if (TEST && Q.has('disp')) return schema(Number(Q.get('disp')), cfg);
  let D = null, q = 0;
  DISPOSIZIONI.forEach((_, i) => { const d = schema(i, cfg), s = scalaDi(d); if (!D || s > q * 1.06) { D = d; q = s; } });   // (a parità vince la più semplice)
  return D;
}
/* le insegne: un cartello del colore della zona, con la stessa icona del fumetto e, se i posti di quel tipo sono più d'uno, il numero.
   Stanno in alto e un po' inclinate verso chi guarda, così si leggono anche quando l'aeroporto è grande */
const DISEGNI_INSEGNA = {
  gate: '<circle cx="12" cy="6.4" r="3.7"/><path d="M12 11.2c-3.9 0-6 2.3-6 5.4V21h12v-4.4c0-3.1-2.1-5.4-6-5.4z"/>',
  officina: '<path d="M14.7 6.3a4.2 4.2 0 0 0-5.5 5.5L3.4 17.6a1.6 1.6 0 0 0 0 2.3l.7.7a1.6 1.6 0 0 0 2.3 0l5.8-5.8a4.2 4.2 0 0 0 5.5-5.5l-2.6 2.6-2.4-.6-.6-2.4z" transform="translate(-1.2 -1.4) scale(1.12)"/>',
  lavaggio: '<circle cx="8.6" cy="14.4" r="6"/><circle cx="17" cy="7.6" r="4.2"/><circle cx="18" cy="17.2" r="2.8"/>',
  pompa: '<path d="M5.5 3h7A1.8 1.8 0 0 1 14.300 4.800V21H3.700V4.800A1.8 1.8 0 0 1 5.500 3z"/><path d="M14.500 10.500h1.300a1.4 1.4 0 0 1 1.400 1.400v4.200a1.7 1.7 0 0 0 3.400 0V8.600L17.400 5.400" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  sosta: '<path d="M8 21V4h5.200a5.2 5.2 0 0 1 0 10.400H8" fill="none" stroke="#fff" stroke-width="3.800" stroke-linejoin="round"/>'
};
const INSEGNE = {};
function matInsegna(tipo, n) {
  const chiave = tipo + (n || ''); if (INSEGNE[chiave]) return INSEGNE[chiave];
  const w = n ? 224 : 128, c = document.createElement('canvas'); c.width = w; c.height = 128; const g = c.getContext('2d');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const tondo = (x, y, a, b, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, a, b, r) : g.rect(x, y, a, b); };
  g.fillStyle = '#ffffff'; tondo(0, 0, w, 128, 30); g.fill();
  g.fillStyle = ZONE[tipo]; tondo(9, 9, w - 18, 110, 23); g.fill();
  if (n) { g.fillStyle = '#fff'; g.font = '800 88px "Avenir Next", Verdana, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), 168, 70); }
  const im = new Image(); im.onload = () => { g.drawImage(im, 24, 22, 84, 84); t.needsUpdate = true; };
  im.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="168" height="168" viewBox="0 0 24 24" fill="#fff">${tipo === 'pompa' ? DISEGNI_INSEGNA.pompa + `<rect x="5.900" y="5.300" width="6.200" height="4.600" rx=".9" fill="${ZONE.pompa}"/>` : DISEGNI_INSEGNA[tipo]}</svg>`);
  return INSEGNE[chiave] = new THREE.MeshBasicMaterial({ map: t, transparent: true });
}
function insegna(s, x, y, z, alto = 1.5) {
  const n = s.quanti > 1 ? s.n : 0, m = new THREE.Mesh(new THREE.PlaneGeometry(alto * (n ? 1.75 : 1), alto), matInsegna(s.tipo, n));
  m.position.set(x, y, z); m.rotation.x = -0.5; AERO.add(m); return m;
}
// i riscaldatori comprati: cinque stufette per lato, con la resistenza che si accende d'arancione quando la pista gela; al livello 2 sono
// più grandi e si accendono anche le strisce sotto l'asfalto. Li comanda imprevisti.js (scaldaPista: k da 0, spenti, a 1, accesi)
const RISCALDI = {};
function riscaldatori(p, liv) {
  const m = new THREE.MeshBasicMaterial({ color: '#7c5a49' }), sotto = new THREE.MeshBasicMaterial({ color: '#ff9a3c', transparent: true, opacity: 0, depthWrite: false }), strisce = [], lun = p.x1 - p.x0, q = liv > 1 ? 1.3 : 1;
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) {
    const x = p.x0 + lun * (0.29 + 0.43 * i / 4), z = p.z + s * (LP / 2 + 0.42);
    box(0.95 * q, 0.34 * q, 0.26, '#4d5660', { x, y: 0.17 * q + 0.03, z }); box(0.78 * q, 0.19 * q, 0.06, m, { x, y: 0.19 * q + 0.03, z: z - s * 0.12, ombra: false }); box(0.78 * q, 0.03, 0.12, m, { x, y: 0.34 * q + 0.045, z, ombra: false });
  }
  if (liv > 1) for (const dz of [-1.1, -0.55, 0, 0.55, 1.1]) strisce.push(box(lun * 0.56, 0.006, 0.13, sotto, { x: p.x0 + lun * 0.46, y: 0.068, z: p.z + dz, ombra: false }));
  for (const x of strisce) { x.receiveShadow = false; x.visible = false; }
  RISCALDI[p.id] = { m, sotto, strisce };
}
// (28/12) il pozzo dell'Oasi, accanto a ogni lavaggio: il muretto tondo, il tettuccio, il secchio che va su e giù mentre si lava; al
// livello 2 anche la ruota coi secchielli, che gira
function pozzo(x, z, liv) {
  const g = new THREE.Group(); g.position.set(x, 0, z); AERO.add(g); const o = { padre: g };
  cil(0.62, 0.66, 0.5, 16, '#d9b98a', { ...o, y: 0.27 }); cil(0.68, 0.68, 0.09, 16, '#b88d5b', { ...o, y: 0.55 }); cil(0.5, 0.5, 0.02, 16, '#4fb8c9', { ...o, y: 0.605, ombra: false });
  for (const s of [-1, 1]) box(0.09, 1.1, 0.09, '#8a5d36', { ...o, x: s * 0.58, y: 1.05 });
  const asse = cil(0.06, 0.06, 1.16, 10, '#a8784f', { ...o, y: 1.38 }); asse.rotation.z = Math.PI / 2; am(new THREE.ConeGeometry(0.95, 0.55, 4), C.tetto, { ...o, y: 1.85 }).rotation.y = Math.PI / 4;
  const secchio = new THREE.Group(); g.add(secchio); cil(0.15, 0.12, 0.22, 12, '#4f9fd0', { padre: secchio }); box(0.025, 0.6, 0.025, C.scuro, { padre: secchio, y: 0.4, ombra: false }); secchio.position.y = 0.95;
  let ruota = null;
  if (liv > 1) { ruota = new THREE.Group(); ruota.position.set(-1.05, 0.98, 0); g.add(ruota); const t = am(new THREE.TorusGeometry(0.8, 0.06, 8, 26), '#a8784f', { padre: ruota }); t.rotation.y = Math.PI / 2;
    for (let i = 0; i < 4; i++) box(0.05, 1.6, 0.07, '#b98a5c', { padre: ruota, ombra: false }).rotation.x = i * Math.PI / 4;
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; box(0.24, 0.17, 0.17, i % 2 ? '#4f9fd0' : '#e8a13c', { padre: ruota, y: Math.cos(a) * 0.82, z: Math.sin(a) * 0.82 }); }
    cil(0.05, 0.05, 0.6, 8, '#8a5d36', { ...o, x: -0.85, y: 0.98 }).rotation.z = Math.PI / 2; }
  return { secchio, ruota, t: 0 };
}
function scaldaPista(id, k) {
  const r = RISCALDI[id]; if (!r) return;
  r.m.color.set('#7c5a49').lerp(ACCESO, k); r.sotto.opacity = 0.85 * k; for (const x of r.strisce) x.visible = k > 0.02;
}
const ACCESO = new THREE.Color('#ff7a1c');
const mescola = (a, b, k) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();
// la zona di un tipo di posti: un piazzale chiaro del suo colore, col bordo pieno
function zona(tipo, x0, x1, z0, z1) {
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0;
  box(w, 0.03, d, ZONE[tipo], { x: cx, y: 0.008, z: cz, ombra: false });
  box(w - 0.36, 0.03, d - 0.36, mescola('#e4e6e8', ZONE[tipo], 0.24), { x: cx, y: 0.014, z: cz, ombra: false });
}

// (27/12) quello che esce di scena si toglie anche dalla memoria della scheda grafica: senza, dopo qualche acquisto il telefono spegneva la grafica
function libera(o) {   // (se una forma serve ancora a qualcun altro, three.js la ricarica da sé)
  o.traverse(x => {
    if (x.geometry) x.geometry.dispose(); if (x.isInstancedMesh) x.dispose();
    for (const m of [].concat(x.material || [])) if (m.map) m.map.dispose();
  });
}
function costruisci(L) {
  // via quello di prima
  libera(AERO); AERO.clear(); MONDI.svuota();
  for (const o of [NODI, STAZ, OCC, BERSAGLI, RUNWAY, SPAZZOLE]) for (const k in o) delete o[k];
  for (const g of GOCCE) g.m.visible = false;
  ARCHI.length = 0; PISTE.length = 0; PASSERELLE.length = 0; ALTI.length = 0;
  sgomberaPedoni(); for (const k in OFFICINE) delete OFFICINE[k]; TERM = null; PARCHEGGIO = null; FOLLA.verso = 0;
  for (let i = PICK.length - 1; i >= 0; i--) if (PICK[i].userData.bersaglio) PICK.splice(i, 1);
  const cfg = conAcquisti(L), D = DISP = scegliDisposizione(cfg), { vie, xc, z1 } = D;
  VIE = vie.map(v => v.z);
  V_TAXI = [0, 4.1, 4.6, 5.0][vie.length];   // con più righe i giri sono più lunghi: si rulla un po' più svelti
  if (CAMERETTA) V_TAXI *= [1, 1.15, 1.3][NEG.livelli.pile || 0];   // le pile nuove
  const zm = (D.zS - 9) / 2;
  sole.position.set(-14, 30, 19 + zm); sole.target.position.set(0, 0, zm);   // il sole segue il centro dell'aeroporto

  // i raccordi: T a ovest (si scende e basta), U a est (si sale e basta); in fondo a quello a ovest, H: l'attesa per decollare
  taxi(-xc, vie[0].z, -xc, D.zS - LP / 2); taxi(xc, vie[0].z, xc, D.zS - LP / 2);
  vie.forEach((v, k) => {
    NODI['T' + k] = [-xc, v.z]; NODI['U' + k] = [xc, v.z];
    if (k) ARCHI.push(['T' + (k - 1), 'T' + k, 1], ['U' + k, 'U' + (k - 1), 1]);   // (il terzo elemento: si percorre solo in quel verso)
  });
  // (28/12) due posti in coda per decollare (H davanti, K dietro) e, a est, W: chi ha lasciato la pista e aspetta che si liberi il suo posto
  const zu = vie[vie.length - 1].z; NODI.H = [-xc, z1 - 3.1]; NODI.K = [-xc, Math.max(z1 - 8.2, zu + 0.01)]; NODI.W = [xc, z1 - 5.4];
  ARCHI.push(['T' + (vie.length - 1), 'K', 1], ['K', 'H', 1]);

  ARCHI.push(['W', 'U' + (vie.length - 1), 1]);
  // le piste, tutte uguali, una sotto l'altra: chi atterra si ferma in R, prima del raccordo, così non blocca chi sale dalle altre
  const piste = []; for (const k in RISCALDI) delete RISCALDI[k];
  for (let k = 1; k <= cfg.piste; k++) {
    const p = { k, id: 'pista' + k, z: z1 + (k - 1) * DPZ, xh: -xc, xe: xc, xr: xc - 5.8, x0: -xc - 1.4, x1: xc + 1.4, via: null };
    piste.push(p); RUNWAY[p.id] = p; PISTE.push(p.id); OCC[p.id] = null;
    const lun = p.x1 - p.x0, cx = (p.x0 + p.x1) / 2;
    box(lun + 0.3, 0.05, LP + 0.3, '#e9ebec', { x: cx, y: 0.02, z: p.z, ombra: false });   // il bordo chiaro: si stacca dal prato
    box(lun, 0.05, LP, C.pista, { x: cx, y: 0.028, z: p.z, ombra: false });
    for (let x = p.x0 + 4.2; x <= p.x1 - 4.1; x += 2.5) box(1.2, 0.012, 0.16, C.bianco, { x, y: 0.058, z: p.z, ombra: false });
    for (const sx of [p.x0 + 0.9, p.x1 - 0.9]) for (let j = -3; j <= 3; j++) if (j) box(1.4, 0.012, 0.2, C.bianco, { x: sx, y: 0.058, z: p.z + j * 0.38, ombra: false });
    if (NEG.livelli.riscaldo && !VETRINA) riscaldatori(p, NEG.livelli.riscaldo);
    if (LUNA && NEG.livelli.calamita) MONDI.calamita(p, NEG.livelli.calamita);
    // il segnalino da toccare: ogni pista il suo un po' più a destra di quello sopra, così non si coprono mai
    // (richiesta del 27/12: «sono quasi sovrapposti i pulsantini della scelta della pista»)
    p.tx = p.x0 + lun * (cfg.piste > 1 ? 0.42 + 0.15 * (k - 1) : 0.56); p.tz = p.z;
    if (cfg.piste > 1) {   // il cartello col numero, all'inizio della pista
      const sx = p.x0 + 4.6, sz = p.z + LP / 2 + 0.55;
      for (const dx of [-0.45, 0.45]) cil(0.05, 0.05, 0.5, 6, C.palo, { x: sx + dx, y: 0.25, z: sz });
      const c = cartello(k, sx, 1.0, sz + 0.05, 1.35); c.rotation.x = -0.5;
    }
    NODI['R' + k] = [p.xr, p.z]; NODI['C' + k] = [xc, p.z];   // fine della pista; dove si entra nel raccordo a est
    ARCHI.push(['R' + k, 'C' + k, 1], k > 1 ? ['C' + k, 'C' + (k - 1), 1] : ['C1', 'W', 1]);
    // l'area per toccarla è piatta (alta, rubava i tocchi alle pompe) e prende anche la striscia d'erba fino alla pista accanto
    bersaglio(p.id, cx, p.z, new THREE.PlaneGeometry(lun - 1.5, LP + 0.1), new THREE.BoxGeometry(lun, 0.12, DPZ - 0.1), V(cx, 0.06, p.z));
  }
  const X0 = -xc - 1.4, X1 = xc + 1.4;

  // le vie lunghe, le zone colorate e le piazzole
  const lista = [];
  for (const v of vie) {
    const lx = Math.max(xc, v.n.posti.length ? -v.n.posti[0].x : 0);
    taxi(-lx, v.z, lx, v.z);
    for (const g of v.n.gruppi) zona(g.tipo, g.x0 + 0.1, g.x1 - 0.1, v.z - SCARTO - 3.6, v.z - SCARTO + 3.2);
    for (const g of v.s.gruppi) zona(g.tipo, g.x0 + 0.1, g.x1 - 0.1, v.z + SCARTO - 3.2, v.z + SCARTO + 3.3);
    for (const s of v.n.posti) lista.push(Object.assign(s, { z: v.z - SCARTO, zv: v.z }));
    for (const s of v.s.posti) lista.push(Object.assign(s, { z: v.z + SCARTO, zv: v.z }));
  }
  for (const s of lista) {
    const v = Math.sign(s.z - s.zv);   // -1 a nord della sua via, +1 a sud
    NODI['J' + s.id] = [s.x, s.zv]; NODI[s.id] = [s.x, s.z]; ARCHI.push(['J' + s.id, s.id]);
    // (tx, tz: dove punta il segnalino, sul bordo della piazzola verso di noi: l'aereo fermo non lo copre)
    STAZ[s.id] = { tipo: s.tipo, n: s.n, quanti: s.quanti, nodo: s.id, x: s.x, z: s.z, zv: s.zv, bisogni: BISOGNI[s.tipo], livello: NEG.livelli[s.tipo] || 1, tx: s.x - 1.9, tz: s.z + 1.5 };
    OCC[s.id] = null;
    taxi(s.x, s.zv, s.x, s.z - v * 2.6);
    const disco = am(new THREE.CircleGeometry(2.62, 48), ZONE[s.tipo], { x: s.x, y: 0.05, z: s.z, ombra: false }); disco.rotation.x = -Math.PI / 2;
    const dentro = am(new THREE.CircleGeometry(2.3, 48), '#eef0f1', { x: s.x, y: 0.054, z: s.z, ombra: false }); dentro.rotation.x = -Math.PI / 2;
    bersaglio(s.id, s.x, s.z, new THREE.CircleGeometry(2.62, 40), new THREE.CylinderGeometry(2.95, 2.95, 1.6, 16), V(s.x, 0.8, s.z));
  }
  // la via lunga: tutti i raccordi in fila
  for (const zv of VIE) {
    const fila = Object.keys(NODI).filter(n => NODI[n][1] === zv).sort((a, b) => NODI[a][0] - NODI[b][0]);
    for (let i = 0; i < fila.length - 1; i++) ARCHI.push([fila[i], fila[i + 1]]);
  }

  // gli edifici, dietro le piazzole
  const gates = lista.filter(s => s.tipo === 'gate');
  { // il terminal si allunga con i gate; la torre di controllo sta sul tetto, a ovest (27/12 sera: di lato allargava l'aeroporto)
    // livello 2: un piano in più e le macchine sul tetto; livello 3: un altro piano, il lucernario di vetro e le bandierine
    const lg = NEG.livelli.gate || 1, ML = LATO.gate / 2 - 0.35;
    const t0 = gates[0].x - ML, t1 = gates[gates.length - 1].x + ML, w = t1 - t0, cx = (t0 + t1) / 2, h = 1.9 + 0.85 * (lg - 1);
    box(w, h, 2.6, C.terminal, { x: cx, y: h / 2, z: -7.6 });
    // una fascia di vetri per piano: dentro la sala più scura, e dal vetro si vede la gente che aspetta (aggiornaFolla)
    const VETRATA = new THREE.MeshLambertMaterial({ color: C.vetro, transparent: true, opacity: 0.5, depthWrite: false });
    for (let k = 0; k < lg; k++) {
      box(w - 0.6, 0.62, 0.004, C.sala, { x: cx, y: 1.2 + 0.85 * k, z: -6.297, ombra: false });
      box(w - 0.6, 0.62, 0.06, VETRATA, { x: cx, y: 1.2 + 0.85 * k, z: -6.28, ombra: false });
    }
    // la porta di lato, verso il parcheggio, con la pensilina: di lì escono i passeggeri arrivati ed entrano quelli che partono
    box(0.03, 0.8, 0.62, C.sala, { x: t1 + 0.016, y: 0.4, z: -7.3, ombra: false });
    box(0.4, 0.05, 0.85, C.tetto, { x: t1 + 0.2, y: 0.88, z: -7.3 });
    box(w + 0.5, 0.18, 3.0, C.tetto, { x: cx, y: h + 0.09, z: -7.6 });
    if (lg >= 2) for (const f of [0.5, 0.66]) box(0.75, 0.38, 0.65, C.palo, { x: t0 + f * w, y: h + 0.37, z: -8.4 });
    if (lg >= 3) {
      box(Math.min(2.6, w * 0.3), 0.5, 1.2, C.vetro, { x: cx + w * 0.3, y: h + 0.43, z: -8.1 });
      [C.pippo, C.lilla, C.bruno, C.gigia].forEach((col, i) => {
        const fx = t0 + w * 0.36 + i * 0.7;
        cil(0.035, 0.035, 0.95, 6, C.palo, { x: fx, y: h + 0.65, z: -8.9 });
        box(0.5, 0.3, 0.02, col, { x: fx + 0.26, y: h + 0.96, z: -8.9, ombra: false });
      });
    }
    if (NEG.livelli.sala) {   // la sala d'attesa con la musica: una nota dorata sul tetto
      const nx = t1 - 0.9, ny = h + 0.18;
      am(new THREE.SphereGeometry(0.26, 16, 12), C.oro, { x: nx, y: ny + 0.24, z: -6.9 }).scale.set(1.25, 0.9, 0.7);
      cil(0.05, 0.05, 1.0, 8, C.oro, { x: nx + 0.28, y: ny + 0.72, z: -6.9 });
      box(0.42, 0.12, 0.07, C.oro, { x: nx + 0.46, y: ny + 1.16, z: -6.9 });
    }
    const tx = t0 + 0.95, tz = -8.0, th = h + 1.5;
    ALTI.push(V(tx, th + 0.9, tz));
    cil(0.5, 0.56, th, 20, C.terminal, { x: tx, y: th / 2, z: tz });
    cil(0.86, 0.74, 0.62, 20, C.vetro, { x: tx, y: th + 0.3, z: tz });
    cil(0.98, 0.98, 0.14, 20, C.tetto, { x: tx, y: th + 0.67, z: tz });
    cil(0.025, 0.025, 0.7, 6, C.scuro, { x: tx, y: th + 1.1, z: tz });
    for (const g of gates) {   // la passerella di ogni gate: si allunga verso l'aereo
      const p = new THREE.Group(); p.position.set(g.x, 1.02, -6.3); AERO.add(p);
      const geo = new THREE.BoxGeometry(0.9, 0.66, 1); geo.translate(0, 0, 0.5); const m = new THREE.Mesh(geo, mat(C.tetto)); m.castShadow = true; p.add(m);
      const zampa = cil(0.07, 0.07, 0.8, 8, C.scuro, { x: g.x, y: 0.4, z: -5.6 });
      p.scale.z = 0.55; PASSERELLE.push({ id: g.id, p, zampa });
      insegna(g, g.x + 0.35, h + 0.75, -6.35);   // l'insegna sopra ogni gate, sul bordo del tetto
      tocco(g.id, new THREE.BoxGeometry(LATO.gate - 0.3, h + 0.3, 2.8), V(g.x, h / 2, -7.6));
    }
    // i posti alle finestre (non davanti alle passerelle), in ordine sparso: così la sala si riempie a caso
    const finestre = [];
    for (let k = 0; k < lg; k++) for (let x = t0 + 0.55; x <= t1 - 0.55; x += 0.36) {
      if (k === 0 && gates.some(g => Math.abs(x - g.x) < 0.6)) continue;
      finestre.push({ x: x + (casoV() - 0.5) * 0.08, y: 1.2 + 0.85 * k });
    }
    for (let i = finestre.length - 1; i > 0; i--) { const j = Math.floor(casoV() * (i + 1)); [finestre[i], finestre[j]] = [finestre[j], finestre[i]]; }
    TERM = { t0, t1, h, th, tx, tz, finestre: finestre.slice(0, NF) };
  }
  for (const s of lista) {
    const x = s.x;
    if (s.tipo === 'pompa') {   // il distributore, nell'angolo verso di noi (non copre la faccina dell'aereo)
      const lp = NEG.livelli.pompa || 1, lw = lp >= 2 ? 0.85 : 0.6, P = new THREE.Group();
      P.position.set(x + 2.4, 0, s.z + 2.25); P.scale.setScalar(1.3); AERO.add(P);
      const o = { padre: P };
      box(lw + 0.4, 0.06, 0.9, C.bianco, { ...o, y: 0.03, ombra: false });
      box(lw, 1.0, 0.42, ZONE.pompa, { ...o, y: 0.5 }); box(lw - 0.19, 0.28, 0.02, C.bianco, { ...o, y: 0.72, z: 0.22, ombra: false });
      box(lw + 0.2, 0.08, 0.6, C.bianco, { ...o, y: 1.06 });
      for (const sx of lp >= 2 ? [-1, 1] : [-1]) {   // la pistola col tubo (al livello 2 una per lato)
        const tubo = am(new THREE.TorusGeometry(0.2, 0.035, 6, 14, Math.PI), C.scuro, { ...o, x: sx * (lw / 2 + 0.025), y: 0.55 }); tubo.rotation.y = Math.PI / 2; tubo.rotation.z = -sx * Math.PI / 2;
      }
      if (lp >= 2) {   // il serbatoio, sdraiato sui suoi supporti (al livello 3 più lungo)
        const LS = lp >= 3 ? 1.5 : 1.1, sz = -0.35, sx = 0.88;
        const tk = cil(0.3, 0.3, LS, 18, C.serbatoio, { ...o, x: sx, y: 0.44, z: sz }); tk.rotation.x = Math.PI / 2;
        const fa = cil(0.31, 0.31, 0.14, 18, ZONE.pompa, { ...o, x: sx, y: 0.44, z: sz }); fa.rotation.x = Math.PI / 2;
        for (const dz of [-0.32, 0.32]) box(0.5, 0.16, 0.12, C.scuro, { ...o, x: sx, y: 0.08, z: sz + dz * LS });
      }
      if (lp >= 3) {   // la pensilina sopra il distributore, come dal benzinaio
        for (const dx of [-0.58, 0.58]) for (const dz of [-0.46, 0.46]) cil(0.035, 0.035, 1.6, 6, C.palo, { ...o, x: dx, y: 0.8, z: dz });
        box(1.44, 0.15, 1.24, ZONE.pompa, { ...o, y: 1.58 });
        box(1.4, 0.08, 1.2, C.bianco, { ...o, y: 1.69 });
      }
      insegna(s, x + 2.3, lp >= 3 ? 2.9 : 2.1, s.z + 2.3, 1.35);
      tocco(s.id, new THREE.BoxGeometry(lp >= 2 ? 2.8 : 1.8, 1.8, 1.8), V(x + 2.4 + (lp >= 2 ? 0.5 : 0), 0.9, s.z + 2.25));
    } else if (s.tipo === 'officina') {   // un hangar ad arco aperto verso il piazzale
      const oz = s.z - ZS, lo = NEG.livelli.officina || 1, R = [2.3, 2.5, 2.7][lo - 1], LN = [2.6, 2.9, 3.2][lo - 1], zc = oz - 5.9 - LN / 2;   // la porta resta dov'è, cresce all'indietro
      const g = new THREE.CylinderGeometry(R, R, LN, 28, 1, true, Math.PI / 2, Math.PI); g.rotateX(Math.PI / 2);
      const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: C.officina, side: THREE.DoubleSide }));
      m.position.set(x, 0, zc); m.castShadow = true; m.receiveShadow = true; AERO.add(m);
      am(new THREE.CircleGeometry(R, 24, 0, Math.PI), new THREE.MeshLambertMaterial({ color: C.officinaScuro, side: THREE.DoubleSide }), { x, y: 0, z: zc - LN / 2 + 0.05 });
      box(R * 2 - 0.1, 0.02, LN, C.pavimento, { x, y: 0.035, z: zc, ombra: false });
      am(new THREE.TorusGeometry(R, 0.13, 8, 28, Math.PI), ZONE.officina, { x, y: 0, z: oz - 5.92 });
      if (lo >= 2) for (const dx of [-0.85, 0.85]) {   // i lucernari sul tetto
        const lu = box(0.55, 0.04, LN - 0.8, C.vetro, { x: x + dx, y: Math.sqrt(R * R - dx * dx) + 0.03, z: zc, ombra: false }); lu.rotation.z = -Math.asin(dx / R);
      }
      if (lo >= 3) {   // la gru gialla sopra la porta, col gancio, e due fari ai lati
        box(R * 2 - 0.6, 0.16, 0.22, C.giallo, { x, y: R * 0.72, z: oz - 6.1 });
        cil(0.02, 0.02, 0.5, 6, C.scuro, { x: x + 0.5, y: R * 0.72 - 0.33, z: oz - 6.1 });
        box(0.18, 0.12, 0.12, C.scuro, { x: x + 0.5, y: R * 0.72 - 0.62, z: oz - 6.1 });
        for (const sx of [-1, 1]) { cil(0.04, 0.05, 2.3, 6, C.palo, { x: x + sx * (R + 0.2), y: 1.15, z: oz - 6 }); box(0.34, 0.16, 0.22, C.luce, { x: x + sx * (R + 0.1), y: 2.35, z: oz - 5.94 }); }
      }
      insegna(s, x, R + 0.6, oz - 5.8);
      tocco(s.id, new THREE.BoxGeometry(R * 2 + 0.2, R + 0.6, LN + 0.2), V(x, (R + 0.6) / 2, zc));
      OFFICINE[s.id] = { x, z: s.z, att: 0, t: 0, scintille: 0, m: [meccanico('#3d6fb5'), meccanico('#e07a3f')],
        cassetta: box(0.42, 0.26, 0.26, '#d64b3f', { x: x - 1.2, y: 0.13, z: s.z + 2.1 }) };
      OFFICINE[s.id].cassetta.visible = false;
    } else if (s.tipo === 'lavaggio') {   // l'hangar del lavaggio: dentro riposa il portale, che esce sui binari e passa sopra l'aereo
      const HW = 2.86, W0 = new THREE.Group(); W0.position.z = s.z - ZS; AERO.add(W0);   // (tutto in un gruppo: su più righe si sposta intero)
      const RIPOSO = -6.6, zc = -7.45, o = { padre: W0 };
      const lw = NEG.livelli.lavaggio || 1, H = [3.95, 4.25, 4.55][lw - 1];   // l'hangar si alza col livello
      for (const sx of [-1, 1]) box(0.24, H, 2.9, C.lavaggio, { ...o, x: x + sx * (HW + 0.3), y: H / 2, z: zc });
      box(HW * 2 + 0.84, H, 0.2, C.lavaggioScuro, { ...o, x, y: H / 2, z: zc - 1.36 });
      box(HW * 2 + 0.92, 0.2, 3.1, C.bianco, { ...o, x, y: H + 0.1, z: zc });
      for (let k = -2; k <= 2; k++) box(0.62, 0.02, 3.1, C.lavaggio, { ...o, x: x + k * 1.28, y: H + 0.21, z: zc, ombra: false });   // il tetto a strisce
      box(HW * 2 + 0.92, 0.55, 0.14, ZONE.lavaggio, { ...o, x, y: H - 0.2, z: zc + 1.5 });   // la fascia sopra l'ingresso
      if (lw >= 2) {   // il serbatoio dell'acqua sul tetto e una seconda fascia
        cil(0.55, 0.55, 0.7, 20, C.lavaggioScuro, { ...o, x: x + 2.0, y: H + 0.55, z: zc - 0.7 }); cil(0.6, 0.6, 0.1, 20, C.bianco, { ...o, x: x + 2.0, y: H + 0.95, z: zc - 0.7 });
        box(HW * 2 + 0.92, 0.12, 0.14, C.spazzola2, { ...o, x, y: H - 0.58, z: zc + 1.5, ombra: false });
      }
      if (lw >= 3) {   // il secondo serbatoio e le bolle di sapone
        cil(0.45, 0.45, 0.6, 20, C.lavaggio, { ...o, x: x - 2.0, y: H + 0.5, z: zc - 0.7 }); cil(0.5, 0.5, 0.1, 20, C.bianco, { ...o, x: x - 2.0, y: H + 0.85, z: zc - 0.7 });
        for (const [dx, dy, rr] of [[1.7, -0.1, 0.17], [2.05, 0.08, 0.12], [2.3, -0.16, 0.1], [-1.8, 0.0, 0.14], [-2.15, -0.14, 0.1]]) am(new THREE.SphereGeometry(rr, 14, 10), C.bianco, { ...o, x: x + dx, y: H + dy, z: zc + 1.62 });
      }
      insegna(s, x, H + 0.7, s.z - ZS + zc + 1.5);
      box(HW * 2 + 0.6, 0.02, 2.9, C.pavimento, { ...o, x, y: 0.035, z: zc, ombra: false });
      for (const sx of [-1, 1]) {   // i binari: una striscia di cemento con la rotaia d'acciaio
        box(0.44, 0.02, 10.0, C.cemento, { ...o, x: x + sx * HW, y: 0.056, z: -3.9, ombra: false });
        box(0.08, 0.04, 10.0, C.rotaia, { ...o, x: x + sx * HW, y: 0.07, z: -3.9, ombra: false });
      }
      // il portale: due gambe, la trave con gli ugelli, il rullo appeso a due bracci e due spazzole in piedi
      const P = new THREE.Group(); P.position.set(x, 0, RIPOSO + s.z - ZS); AERO.add(P);
      for (const sx of [-1, 1]) {
        box(0.24, 3.6, 0.36, C.lavaggio, { padre: P, x: sx * HW, y: 1.8 });
        box(0.4, 0.16, 0.6, C.scuro, { padre: P, x: sx * HW, y: 0.1 });   // il carrello sul binario
      }
      box(HW * 2 + 0.24, 0.28, 0.42, C.lavaggioScuro, { padre: P, y: 3.6 });
      for (let k = -2; k <= 2; k++) box(0.12, 0.12, 0.16, C.scuro, { padre: P, x: k * 1.0, y: 3.42, z: 0.1 });   // gli ugelli
      const rullo = new THREE.Group(); P.add(rullo);
      const giro = new THREE.Group(); rullo.add(giro);
      const lr = HW * 2 - 0.7;
      const cr = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, lr, 18), mat(C.spazzola)); cr.rotation.z = Math.PI / 2; cr.castShadow = true; giro.add(cr);
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2, c = new THREE.Mesh(new THREE.BoxGeometry(lr + 0.04, 0.12, 0.12), mat(C.spazzola2)); c.position.set(0, Math.cos(a) * 0.32, Math.sin(a) * 0.32); giro.add(c); }
      const bracci = [-1, 1].map(sx => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1, 0.1), mat(C.scuro)); b.position.x = sx * (lr / 2 - 0.15); P.add(b); return b; });
      const lati = [-1, 1].map(sx => {
        const g = new THREE.Group(); g.position.set(sx * (HW - 0.3), 1.1, 0); P.add(g);
        const c = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 1.6, 14), mat(C.spazzola)); c.castShadow = true; g.add(c);
        for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2, t = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.64, 0.1), mat(C.spazzola2)); t.position.set(Math.cos(a) * 0.2, 0, Math.sin(a) * 0.2); g.add(t); }
        return g;
      });
      const LV = { P, rullo, giro, bracci, lati, z0: P.position.z, alto: 3.05, y: 3.05, usato: -Infinity, HW,
        metti() { this.rullo.position.y = this.y; const l = Math.max(0, 3.46 - this.y); for (const b of this.bracci) { b.scale.y = Math.max(0.05, l); b.position.y = this.y + l / 2; } } };
      LV.metti(); SPAZZOLE[s.id] = LV;
      if (NEG.livelli.pozzo && !VETRINA) LV.pozzo = pozzo(x + 2.3, s.z + 2.55, NEG.livelli.pozzo);
      tocco(s.id, new THREE.BoxGeometry(HW * 2 + 0.9, H + 0.1, 3.1), V(x, (H + 0.1) / 2, s.z - ZS + zc));
    } else if (s.tipo === 'sosta') {   // piazzola di sosta: una «P» grande dipinta e l'insegna nell'angolo verso di noi
      const P = [[-0.28, 0, 0.18, 1.2], [0.02, -0.5, 0.6, 0.18], [0.02, -0.02, 0.6, 0.18], [0.3, -0.26, 0.18, 0.56]], k = 2.1;
      for (const [dx, dz, w, d] of P) box(w * k, 0.012, d * k, ZONE.sosta, { x: x + dx * k, y: 0.062, z: s.z + dz * k, ombra: false });
      cil(0.06, 0.06, 1.0, 6, C.palo, { x: x + 2.2, y: 0.5, z: s.z + 2.5 });
      insegna(s, x + 2.2, 1.35, s.z + 2.55, 1.2);
    }
  }

  abbellimenti(D.prato);   // (25/12, a tarda sera) quelli comprati nel negozio

  // la manica a vento, a est dell'ultima pista
  const mx = X1 + 1.5, mz = D.zS + 0.6;
  cil(0.04, 0.05, 1.8, 6, C.palo, { x: mx, y: 0.9, z: mz });
  { const m = am(new THREE.ConeGeometry(0.22, 0.9, 12, 1, true), new THREE.MeshLambertMaterial({ color: C.manica, side: THREE.DoubleSide }), { x: mx + 0.45, y: 1.68, z: mz }); m.rotation.z = Math.PI / 2 + 0.25; }

  // il paesaggio attorno
  (MARE ? paesaggioMare : MONTI ? paesaggioMonti : CITTA ? paesaggioCitta : DESERTO ? paesaggioOasi : FANTASIA ? d => MONDI.paesaggio(LUOGO, d) : paesaggio)({ X0: D.xa, X1: Math.max(D.xb, X1), zS: D.zS, t0: TERM.t0, t1: TERM.t1, piste });

  // il cielo: il giro d'attesa sopra il terminal (gli aerei entrano da punti a caso del bordo: puntoAlBordo)
  CENTRO.x = 0;
  PUNTI_TERRA.length = 0; PUNTI_CIELO.length = 0;
  // cosa deve stare nell'inquadratura: le piste (anche a metà del bordo, per il consiglio), la fila nord, gli edifici, il prato degli abbellimenti
  for (const p of piste) for (let k = 0; k <= 6; k++) { const x = p.x0 + (p.x1 - p.x0) * k / 6; PUNTI_TERRA.push(V(x, 0, p.z - LP / 2 - 0.2), V(x, 0, p.z + LP / 2 + 0.2)); }
  const n0 = vie[0].n.w / 2;
  PUNTI_TERRA.push(V(-n0, 0, -9.0), V(n0, 0, -9.0), V(-n0, 0, 1), V(n0, 0, 1), V(X0, 0, ZT), V(X1, 0, ZT), ...ALTI);
  if (D.prato) PUNTI_TERRA.push(V(D.prato.x0, 0, D.prato.z0), V(D.prato.x0, 0, D.prato.z1));
  for (const g of vie[0].n.gruppi) if (g.tipo === 'lavaggio') PUNTI_TERRA.push(V(g.x1, 5.2, -7));
  PUNTI_CIELO.push(...puntiGiro());
  const ombra = Math.max(26, (D.xb - D.xa) / 2 + 6), prof = (D.zS + 9) / 2 + 12;
  Object.assign(sole.shadow.camera, { left: -ombra, right: ombra, top: prof, bottom: -prof }); sole.shadow.camera.updateProjectionMatrix();
}
// un punto a caso appena fuori dal bordo dello schermo, all'altezza del cielo: da lì arrivano gli aerei
// (e lì se ne vanno gli arrabbiati); il bordo si sceglie in proporzione alla sua lunghezza, così i lati lunghi capitano più spesso
function puntoAlBordo(y = 8.5) {
  const w = window.innerWidth, h = window.innerHeight, u = caso() * 2 * (w + h), t = 0.08 + 0.84 * caso(), f = 2 * t - 1;
  const ndc = u < w ? [f, 1.25] : u < 2 * w ? [f, -1.2] : u < 2 * w + h ? [1.15, f] : [-1.15, f];   // sopra, sotto, destra, sinistra
  const zoom = ZOOM.base && ZOOM.k > 1, ora = zoom && { left: camera.left, right: camera.right, top: camera.top, bottom: camera.bottom };
  if (zoom) { Object.assign(camera, ZOOM.base); camera.updateProjectionMatrix(); }   // (lo schermo intero, senza zoom)
  const p = V(ndc[0], ndc[1], -1).unproject(camera), d = V(0, 0, -1).transformDirection(camera.matrixWorld);
  if (zoom) { Object.assign(camera, ora); camera.updateProjectionMatrix(); }
  return p.addScaledVector(d, (y - p.y) / d.y);
}
function strada(da, a) {
  const dist = {}, prima = {}, fatti = new Set();
  for (const n in NODI) dist[n] = Infinity; dist[da] = 0;
  while (true) {
    let u = null; for (const n in NODI) if (!fatti.has(n) && (u === null || dist[n] < dist[u])) u = n;
    if (u === null || dist[u] === Infinity || u === a) break; fatti.add(u);
    for (const [p, q, uno] of ARCHI) { const w = p === u ? q : q === u && !uno ? p : null; if (!w) continue;
      const d = dist[u] + Math.hypot(NODI[u][0] - NODI[w][0], NODI[u][1] - NODI[w][1]);
      if (d < dist[w]) { dist[w] = d; prima[w] = u; } }
  }
  const out = [a]; while (out[0] !== da) out.unshift(prima[out[0]]); return out;
}

// i nomi dei posti, per i messaggi: «il gate», «al gate», «Il gate è occupato» (con il numero se sono più d'uno)
const PAROLE = EN ? {
  pista: ['the runway', 'to the runway', 'The runway is busy'], gate: ['the gate', 'to the gate', 'The gate is busy'],
  pompa: ['the pump', 'to the pump', 'The pump is busy'], officina: ['the workshop', 'to the workshop', 'The workshop is busy'],
  lavaggio: ['the wash', 'to the wash', 'The wash is busy'], sosta: ['a parking spot', 'to a parking spot', 'The parking spot is busy']
} : {
  pista: ['la pista', 'alla pista', 'La pista è occupata'], gate: ['il gate', 'al gate', 'Il gate è occupato'],
  pompa: ['la pompa', 'alla pompa', 'La pompa è occupata'], officina: ["l'officina", "all'officina", "L'officina è occupata"],
  lavaggio: ['il lavaggio', 'al lavaggio', 'Il lavaggio è occupato'],
  sosta: ['una piazzola di sosta', 'in una piazzola di sosta', 'La piazzola è occupata']
};
const tipoDi = id => RUNWAY[id] ? 'pista' : STAZ[id].tipo;
function nome(id, k = 0) {
  const t = tipoDi(id), p = PAROLE[t][k], tanti = t === 'pista' ? PISTE.length > 1 : t !== 'sosta' && STAZ[id].quanti > 1;
  if (!tanti) return p;
  const n = t === 'pista' ? RUNWAY[id].k : STAZ[id].n;
  return EN ? p.replace(/\b([Tt])he (runway|gate|pump|workshop|wash)\b/, (m, T, w) => (T === 'T' ? w[0].toUpperCase() + w.slice(1) : w) + ' ' + n)
            : p.replace(/(pista|gate|pompa|officina|lavaggio)/, '$1 ' + n);
}
const daPista = id => EN ? nome(id, 1).replace(/^to (the )?/, 'from ') : nome(id, 1).replace(/^alla /, 'dalla ');   // «dalla pista 2»
const PAUSA = 6, PAUSA_MAX = 25;   // secondi: quanto resta in una piazzola chi ce l'hai mandato tu; quanto lascia passare gli altri, al massimo
const eSosta = id => !!STAZ[id] && STAZ[id].tipo === 'sosta';

/* ---------------- gli aeroplanini: quattro tipi ----------------
   Più è grosso, più passeggeri porta e più carburante beve, quindi ci mette di più (tempi nel PROGETTO).
   voce: quanto più acuta (>1) o più grave (<1) suona la voce registrata per quel personaggio */
const TIPI = {
  pippo: { nome: 'Pippo', colore: C.pippo, scala: 1.95, posti: [6, 12], serbatoio: 1, pazienza: 45, voce: 1.3,
           canti: { arrivo: ['allegra-1', 'allegra-2', 'allegra-3'], attesa: 'canticchia' }, chi: tr('il piccolo a elica, svelto e un po\' impaziente', 'the little propeller plane, quick and a bit impatient') },
  lilla: { nome: 'Lilla', colore: C.lilla, scala: 1.87, posti: [12, 20], serbatoio: 1.4, pazienza: 55, voce: 1.12, sempre: ['officina'],
           canti: { arrivo: ['dolce'], attesa: 'dolce' }, chi: tr('la regionale gentile: vuole sempre un controllo in officina', 'the kind regional plane: she always wants a check-up at the workshop') },
  bruno: { nome: 'Bruno', colore: C.bruno, scala: 1.83, posti: [15, 25], merci: true, serbatoio: 2.5, pazienza: 40, voce: 0.86, sempre: ['pieno'],
           canti: { arrivo: ['brontolio'], attesa: 'brontolio' }, chi: tr('il cargo brontolone: porta pacchi e beve tanto carburante', 'the grumpy cargo plane: he carries parcels and drinks lots of fuel') },
  gigia: { nome: 'Gigia', colore: C.gigia, scala: 1.8, posti: [24, 36], serbatoio: 3, pazienza: 55, voce: 0.74,
           canti: { arrivo: ['canticchia', 'allegra-2'], attesa: 'canticchia' }, chi: tr('la grande, lenta e tranquilla: tanti passeggeri', 'the big one, slow and calm: lots of passengers') },
  // (27/12 sera) il personaggio dell'Isola
  ondina: { nome: 'Ondina', colore: C.ondina, scala: 1.85, posti: [14, 22], serbatoio: 1.3, pazienza: 52, voce: 1.22, sempre: ['lavaggio'],
           canti: { arrivo: ['allegra-2', 'dolce'], attesa: 'canticchia' }, chi: tr("l'idrovolante coi galleggianti: arriva dal mare piena di sale, e vuole sempre il lavaggio", 'the seaplane with floats: she comes in from the sea covered in salt, and always wants a wash') },
  // (27/12 notte) il personaggio della Montagna
  fiocco: { nome: 'Fiocco', colore: C.fiocco, scala: 1.85, posti: [12, 20], serbatoio: 1.6, pazienza: 50, voce: 0.98, sempre: ['pieno', 'officina'],
           canti: { arrivo: ['allegra-3', 'canticchia'], attesa: 'canticchia' }, chi: tr("l'aereo rosso con gli sci: arriva dal ghiacciaio infreddolito, e vuole sempre il pieno e l'officina per scaldare il motore", 'the red plane on skis: he comes in freezing from the glacier, and always wants fuel and the workshop to warm up his engine') },
  // (27/12 pomeriggio) il personaggio della Città. mancia: paga il doppio
  saetta: { nome: 'Saetta', colore: C.saetta, scala: 1.85, posti: [8, 14], serbatoio: 1.5, pazienza: 40, voce: 1.05, sempre: ['lavaggio'], mancia: true,
           canti: { arrivo: ['allegra-1', 'canticchia'], attesa: 'canticchia' }, chi: tr('il jet degli affari: pochi passeggeri e tanta fretta. Vuole sempre il lavaggio, per farsi bella, ma lascia la mancia: con lei i TinEuro valgono doppio', 'the business jet: few passengers and always in a hurry. She always wants a wash, to look her best, but she leaves a tip: her TinEuro count double') },
  // (28/12) il personaggio dell'Oasi
  cammilla: { nome: 'Cammilla', colore: C.cammilla, scala: 1.83, posti: [16, 26], serbatoio: 4, pazienza: 78, voce: 0.92, sempre: ['pieno'],
           canti: { arrivo: ['dolce', 'canticchia'], attesa: 'dolce' }, chi: tr("l'aereo del deserto con le gobbe: sono i suoi serbatoi. Vuole sempre il pieno, e beve tantissimo, ma nessuno è paziente come lei", 'the desert plane with humps: they are her fuel tanks. She always wants fuel, and drinks an enormous amount, but nobody is as patient as she is') },
  // (31/12) il personaggio della Luna. smemorato: a volte si ricorda all'ultimo di una cosa (vedi ricorda)
  // (31/12) il personaggio della Cameretta. mai: quello che non gli serve mai (la benzina non la beve, l'acqua lo scioglie)
  foglietto: { nome: 'Foglietto', colore: C.foglietto, scala: 1.87, posti: [6, 12], serbatoio: 1, pazienza: 44, voce: 1.3, sempre: ['officina'], mai: ['pieno', 'lavaggio'],
           canti: { arrivo: ['allegra-3', 'canticchia'], attesa: 'dolce' }, chi: tr('l’aereo di carta a quadretti: niente benzina e niente lavaggio, che si bagna; solo un po’ di scotch in officina', 'the plane made of squared paper: no fuel and no wash, he would get wet; just a bit of sticky tape in the workshop') },
  cosmo: { nome: 'Cosmo', colore: C.cosmo, scala: 1.85, posti: [10, 18], serbatoio: 2, pazienza: 60, voce: 1.15, smemorato: true,
           canti: { arrivo: ['canticchia', 'allegra-3'], attesa: 'canticchia' }, chi: tr('la navetta spaziale con la testa fra le stelle: è distratto, e ogni tanto si ricorda all’ultimo di una cosa che gli serviva', 'the space shuttle with his head in the stars: he is absent-minded, and now and then remembers something he needed at the last minute') },
};
for (const k in TIPI) TIPI[k].id = k;
// (27/12) ogni aereo ha il suo nome: il primo di ogni famiglia della giornata è il personaggio (Pippo, Lilla…), gli altri si chiamano
// in un altro modo, con la stessa iniziale: così il nome dice anche che aereo è. Nella stessa giornata non si ripete finché ce n'è
const NOMI = {
  pippo: 'Pepe Pallino Poldo Pino Pablo Puccio Peppino Pongo Paco Pico Pastello Pinolo', lilla: 'Lola Lulù Luna Lia Lucilla Loretta Lisetta Libellula Lavinia Lucciola Leandra Lallina',
  bruno: 'Bobo Bartolo Berto Biagio Baldo Bastiano Beppe Bernardo Bombo Brando Biscotto Baffo', gigia: 'Gina Greta Gilda Ginevra Gaia Geltrude Gemma Giuditta Gisella Ginestra Guendalina Gelsomina',
  ondina: 'Olivia Ortensia Ottavia Ofelia Odetta Orsola Oriana Ornella Olimpia Onda Ondetta Orchidea', fiocco: 'Felix Furio Fausto Fedro Fritz Fulvio Febo Ferruccio Folletto Frizzo Frullo Fiordo',
  saetta: 'Sofia Susi Stella Selene Serena Sibilla Silvia Samanta Scintilla Smeralda Stellina Sissi', cammilla: 'Carovana Clementina Cannella Corallina Clotilde Celeste Carlotta Camomilla Colombina Carmela Cosetta Cipria',
  cosmo: 'Cirillo Calogero Camillo Carletto Cicerone Ciro Celestino Clemente Corrado Cosimo Cometa Cipollino',
  foglietto: 'Filippo Fagiolo Fifì Fantino Frittella Fusillo Fiammifero Ferdinando Furbetto Federico Formaggino Fischietto'
};
const casoNomi = TEST ? semeCasuale(11) : Math.random;   // (a parte, così le prove restano uguali)
// gli accordi in italiano: Lisetta è atterrata, Paco è atterrato
const FEMMINE = ['lilla', 'gigia', 'ondina', 'saetta', 'cammilla'], oa = a => FEMMINE.includes(a.tipo.id) ? 'a' : 'o';
function nuovoNome(tipo) {
  const usati = G.nomi || (G.nomi = []), tutti = [tipo.nome, ...(NOMI[tipo.id] || '').split(' ')]; let n = tipo.nome;
  if (usati.includes(n)) {
    let liberi = tutti.filter(x => !usati.includes(x)); if (!liberi.length) liberi = tutti.filter(x => !G.aerei.some(a => a.nome === x)); if (!liberi.length) liberi = tutti;
    n = liberi[Math.floor(casoNomi() * liberi.length)];
  }
  usati.push(n); return n;
}
// le forme: R = raggio della testa (dove stanno faccina e travestimento), rb = raggio del corpo (più magro della testa: richiesta del
// 25/12 pomeriggio «ok la testa grossa, ma un po' più magro il corpo»), Lf = lunghezza della fusoliera, Y = altezza
// (27/12: «la testa ancora più grande ed espressiva e il corpo più piccolo»: testa +19%, corpo più magro del 15% e più corto del 13%)
// (27/12 sera: «grandi fino a praticamente il doppio») ali e code più corte, corpo appena più corto: a parità di spazio in piazzola
// (5,4 di apertura) l'aereo, e soprattutto la faccia, è più grande di un terzo; il resto lo fa la disposizione nuova dell'aeroporto
const FORME = { elio: { R: 0.62, rb: 0.36, Lf: 0.95, Y: 0.98 }, pippo: { R: 0.57, rb: 0.3, Lf: 1.0, Y: 0.86 }, lilla: { R: 0.57, rb: 0.3, Lf: 1.45, Y: 0.88 }, bruno: { R: 0.66, rb: 0.38, Lf: 1.25, Y: 0.98 }, gigia: { R: 0.63, rb: 0.35, Lf: 1.85, Y: 0.94 }, ondina: { R: 0.58, rb: 0.33, Lf: 1.3, Y: 1.08 }, fiocco: { R: 0.58, rb: 0.33, Lf: 1.2, Y: 1.0 }, saetta: { R: 0.58, rb: 0.31, Lf: 1.45, Y: 0.9 }, cammilla: { R: 0.61, rb: 0.36, Lf: 1.55, Y: 0.95 }, cosmo: { R: 0.6, rb: 0.36, Lf: 1.5, Y: 0.95 }, foglietto: { R: 0.55, rb: 0.13, Lf: 1.5, Y: 0.92 } };
// quanto è grosso il corpo a una distanza z dal centro (il muso verso +z): la testa tonda, il collo che si stringe, poi il corpo
// che si assottiglia fino a metà verso la coda, che finisce tonda
function raggioCorpo(F, z) {
  const N = F.Lf / 2, punta = -F.Lf / 2 - 0.55, collo = N - 0.5 * F.R, tondo = 0.34;
  if (z >= N) { const d = z - N; return d < F.R ? Math.sqrt(F.R * F.R - d * d) : 0; }
  if (z >= collo) { const u = (z - collo) / (N - collo), s = u * u * (3 - 2 * u); return F.rb + (F.R - F.rb) * s; }
  if (z <= punta) return 0;
  const lin = F.rb * (1 - 0.5 * (collo - z) / (collo - punta));
  if (z < punta + tondo) { const v = (punta + tondo - z) / tondo; return lin * Math.sqrt(Math.max(0, 1 - v * v)); }
  return lin;
}
function geoCorpo(F) {   // il corpo bianco, girato: dalla punta della coda fino al muso (davanti c'è la testa colorata)
  const pts = [], punta = -F.Lf / 2 - 0.55, N = F.Lf / 2;
  for (let i = 0; i <= 40; i++) { const z = punta + (N + 0.002 - punta) * i / 40; pts.push(new THREE.Vector2(Math.max(i ? 0.004 : 0, raggioCorpo(F, Math.min(z, N))), z)); }
  const g = new THREE.LatheGeometry(pts, 26); g.rotateX(Math.PI / 2); return g;
}

// l'aereo è bianco; la testa con la faccina e la pinna della coda hanno il colore del personaggio (scelta del 24/12)
function creaAereo(tipo) {
  const col = tipo.colore, F = FORME[tipo.id], { R, Lf, Y } = F, NASO = Lf / 2, CODA = -Lf / 2, rAt = z => raggioCorpo(F, z);
  const g = new THREE.Group(), corpo = new THREE.Group(); g.add(corpo);
  const scuro = new THREE.Color(col).multiplyScalar(0.8).getStyle();
  const PELLE = new THREE.MeshLambertMaterial({ color: C.bianco_aereo }), ALI = new THREE.MeshLambertMaterial({ color: C.ali });   // suoi: si sporcano e si lavano
  mesh(geoCorpo(F), PELLE, { padre: corpo, y: Y });
  // la testa: mezza sfera colorata appoggiata sulla punta bianca, con una fascetta dove finisce
  const testa = mesh(new THREE.SphereGeometry(R + 0.003, 26, 14, 0, Math.PI * 2, 0, Math.PI / 2), col, { padre: corpo, y: Y, z: NASO }); testa.rotation.x = Math.PI / 2;
  mesh(new THREE.TorusGeometry(R + 0.006, 0.03, 8, 32), scuro, { padre: corpo, y: Y, z: NASO });
  const eliche = [];
  const elica = (x, y, z, lung) => { const e = new THREE.Group(); e.position.set(x, y, z); corpo.add(e); mesh(new THREE.BoxGeometry(0.09, lung, 0.03), C.elica, { padre: e }); e.rotation.z = Math.PI / 2; eliche.push(e); };
  const ala = (w, d, y, z) => {   // ala dritta con le punte tonde
    mesh(new THREE.BoxGeometry(w, 0.08, d), ALI, { padre: corpo, y, z });
    for (const sx of [-w / 2, w / 2]) mesh(new THREE.CylinderGeometry(d / 2, d / 2, 0.08, 16), ALI, { padre: corpo, x: sx, y, z });
  };
  const finestrini = (n, z0, z1, y) => {
    for (const sx of [-1, 1]) for (let i = 0; i < n; i++) {
      const z = z0 + (z1 - z0) * i / Math.max(1, n - 1), r = rAt(z), dy = y - Y;
      const w = mesh(new THREE.SphereGeometry(0.07, 10, 8), C.finestrino, { padre: corpo, ombra: false, x: sx * (Math.sqrt(Math.max(0, r * r - dy * dy)) - 0.015), y, z });
      w.scale.set(0.4, 1, 1.15);
    }
  };
  const motore = (x, y, z, r, l, conElica) => {   // gondola del motore, con l'elica o con la presa d'aria del jet
    const n = mesh(new THREE.CylinderGeometry(r, r * 0.85, l, 16), C.motore, { padre: corpo, x, y, z }); n.rotation.x = Math.PI / 2;
    if (conElica) { const o = mesh(new THREE.ConeGeometry(r * 0.7, 0.2, 12), col, { padre: corpo, x, y, z: z + l / 2 + 0.08 }); o.rotation.x = Math.PI / 2; elica(x, y, z + l / 2 + 0.06, 0.85); }
    else { const d = mesh(new THREE.CircleGeometry(r * 0.8, 16), C.scuro, { padre: corpo, ombra: false, x, y, z: z + l / 2 + 0.005 }); }
  };
  let PINNA = null;
  // la pinna della coda, appoggiata sul corpo dov'è (il corpo si assottiglia verso la coda)
  const deriva = (h, d, z, piega) => { const y = Y + rAt(z) - 0.06 + h / 2, m = mesh(new THREE.BoxGeometry(0.1, h, d), col, { padre: corpo, y, z }); m.rotation.x = piega; PINNA = { z, d, alto: y + h / 2 }; return y + h / 2; };
  let ruote;
  if (tipo.id === 'pippo') {   // piccolo a elica, ala bassa
    ala(2.16, 0.6, Y - 0.08, 0.05);
    deriva(0.52, 0.5, CODA - 0.24, -0.4);
    mesh(new THREE.BoxGeometry(1.0, 0.07, 0.34), ALI, { padre: corpo, y: Y + 0.1, z: CODA - 0.28 });
    const ogiva = mesh(new THREE.ConeGeometry(0.12, 0.24, 14), scuro, { padre: corpo, y: Y, z: NASO + R + 0.06 }); ogiva.rotation.x = Math.PI / 2;
    elica(0, Y, NASO + R + 0.02, 1.0);
    ruote = [[-0.4, 0.15, 0.14], [0.4, 0.15, 0.14], [0, NASO + 0.12, 0.14]];
  } else if (tipo.id === 'lilla') {   // regionale: ala alta, due eliche, i finestrini, la coda a T
    const ya = Y + rAt(0.3) - 0.02; ala(2.28, 0.6, ya, 0.3);
    for (const sx of [-1, 1]) motore(sx * 0.86, ya - 0.13, 0.42, 0.15, 0.66, true);
    finestrini(3, -0.5, 0.25, Y + 0.06);
    const cima = deriva(0.56, 0.54, CODA - 0.2, -0.42);
    mesh(new THREE.BoxGeometry(1.25, 0.07, 0.36), ALI, { padre: corpo, y: cima - 0.08, z: CODA - 0.42 });
    ruote = [[-0.42, 0.05, 0.14], [0.42, 0.05, 0.14], [0, NASO + 0.12, 0.13]];
  } else if (tipo.id === 'bruno') {   // cargo cicciotto: ala alta, due eliche, il portellone
    const ya = Y + rAt(0.2) - 0.03; ala(2.28, 0.66, ya, 0.2);
    for (const sx of [-1, 1]) motore(sx * 0.9, ya - 0.14, 0.35, 0.17, 0.7, true);
    for (const sx of [-1, 1]) { box(0.02, 0.44, 0.8, C.motore, { padre: corpo, x: sx * (rAt(-0.25) - 0.04), y: Y + 0.02, z: -0.25 }); }
    deriva(0.6, 0.6, CODA - 0.26, -0.36);
    mesh(new THREE.BoxGeometry(1.45, 0.08, 0.42), ALI, { padre: corpo, y: Y + 0.2, z: CODA - 0.42 });
    ruote = [[-0.5, 0, 0.16], [0.5, 0, 0.16], [0, NASO + 0.15, 0.14]];
  } else if (tipo.id === 'ondina') {   // idrovolante: ala alta coi montanti, l'elica sul muso, due galleggianti con le ruotine
    const ya = Y + rAt(0.2) - 0.02; ala(2.3, 0.62, ya, 0.2);
    finestrini(3, -0.45, 0.2, Y + 0.05);
    deriva(0.56, 0.54, CODA - 0.22, -0.4);
    mesh(new THREE.BoxGeometry(1.15, 0.07, 0.36), ALI, { padre: corpo, y: Y + 0.14, z: CODA - 0.34 });
    const ogiva = mesh(new THREE.ConeGeometry(0.12, 0.24, 14), scuro, { padre: corpo, y: Y, z: NASO + R + 0.06 }); ogiva.rotation.x = Math.PI / 2;
    elica(0, Y, NASO + R + 0.02, 1.0);
    for (const sx of [-1, 1]) {
      const f = mesh(new THREE.CapsuleGeometry(0.17, 1.5, 6, 14), col, { padre: corpo, x: sx * 0.58, y: 0.3, z: 0.08 }); f.rotation.x = Math.PI / 2;
      mesh(new THREE.BoxGeometry(0.2, 0.05, 1.3), C.bianco, { padre: corpo, x: sx * 0.58, y: 0.45, z: 0.05 });
      for (const dz of [-0.28, 0.42]) { const m = mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.66, 6), C.scuro, { padre: corpo, x: sx * 0.42, y: 0.7, z: dz }); m.rotation.z = sx * 0.5; }
      const s = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.72, 6), C.scuro, { padre: corpo, x: sx * 0.56, y: ya - 0.24, z: 0.2 }); s.rotation.z = -sx * 0.95;
    }
    ruote = [[-0.58, -0.25, 0.13], [0.58, -0.25, 0.13], [-0.58, 0.6, 0.11], [0.58, 0.6, 0.11]];
  } else if (tipo.id === 'fiocco') {   // l'aereo da ghiacciaio: ala alta coi montanti, l'elica sul muso, due sci lunghi con la punta all'insù e le ruotine in mezzo
    const ya = Y + rAt(0.2) - 0.02; ala(2.3, 0.64, ya, 0.2);
    finestrini(2, -0.35, 0.1, Y + 0.05);
    deriva(0.56, 0.54, CODA - 0.22, -0.4);
    mesh(new THREE.BoxGeometry(1.15, 0.07, 0.36), ALI, { padre: corpo, y: Y + 0.12, z: CODA - 0.32 });
    const ogiva = mesh(new THREE.ConeGeometry(0.12, 0.24, 14), scuro, { padre: corpo, y: Y, z: NASO + R + 0.06 }); ogiva.rotation.x = Math.PI / 2;
    elica(0, Y, NASO + R + 0.02, 1.0);
    for (const sx of [-1, 1]) {
      mesh(new THREE.BoxGeometry(0.27, 0.06, 1.75), col, { padre: corpo, x: sx * 0.52, y: 0.13, z: 0.2 });
      const punta = mesh(new THREE.BoxGeometry(0.27, 0.06, 0.4), col, { padre: corpo, x: sx * 0.52, y: 0.23, z: 1.22 }); punta.rotation.x = -0.55;
      mesh(new THREE.BoxGeometry(0.07, 0.03, 1.5), C.bianco, { padre: corpo, x: sx * 0.52, y: 0.17, z: 0.2, ombra: false });
      const s = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.78, 6), C.scuro, { padre: corpo, x: sx * 0.54, y: ya - 0.24, z: 0.2 }); s.rotation.z = -sx * 0.95;
      const g = mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.6, 6), C.scuro, { padre: corpo, x: sx * 0.4, y: 0.45, z: 0.62 }); g.rotation.z = sx * 0.42;
    }
    ruote = [[-0.52, -0.05, 0.13], [0.52, -0.05, 0.13], [0, CODA - 0.3, 0.09]];
  } else if (tipo.id === 'saetta') {   // il jet degli affari: ali basse a freccia con le alette colorate in punta, due motori accanto alla coda, la coda a T col fulmine
    for (const sx of [-1, 1]) {
      const a = mesh(new THREE.BoxGeometry(1.2, 0.08, 0.6), ALI, { padre: corpo, x: sx * 0.74, y: Y - 0.15, z: -0.02 }); a.rotation.y = sx * 0.3;
      const w = mesh(new THREE.BoxGeometry(0.07, 0.4, 0.4), col, { padre: corpo, x: sx * 1.33, y: Y + 0.03, z: -0.24 }); w.rotation.set(-0.3, 0, -sx * 0.22);
      motore(sx * 0.46, Y + 0.17, CODA + 0.02, 0.18, 0.62, false); mesh(new THREE.BoxGeometry(0.3, 0.07, 0.34), ALI, { padre: corpo, x: sx * 0.26, y: Y + 0.14, z: CODA + 0.02 });
    }
    finestrini(4, -0.42, 0.34, Y + 0.05);
    const cima = deriva(0.62, 0.6, CODA - 0.24, -0.5);
    mesh(new THREE.BoxGeometry(1.15, 0.07, 0.36), ALI, { padre: corpo, y: cima - 0.05, z: CODA - 0.5 });
    const s = new THREE.Shape([[0.05, 0.2], [-0.13, -0.03], [-0.01, -0.03], [-0.06, -0.2], [0.13, 0.04], [0.01, 0.04]].map(([x, y]) => new THREE.Vector2(x, y)));
    const f = mesh(new THREE.ExtrudeGeometry(s, { depth: 0.13, bevelEnabled: false }).translate(0, 0, -0.065), '#ffe14a', { padre: corpo, y: cima - 0.3, z: CODA - 0.3, ombra: false }); f.rotation.y = Math.PI / 2;
    ruote = [[-0.46, -0.05, 0.14], [0.46, -0.05, 0.14], [0, NASO + 0.1, 0.13]];
  } else if (tipo.id === 'cammilla') {   // l'aereo del deserto: ala bassa, due eliche, e sulla schiena le due gobbe (i serbatoi) con la coperta colorata in mezzo
    ala(2.24, 0.62, Y - 0.1, 0.02);
    for (const sx of [-1, 1]) motore(sx * 0.9, Y - 0.02, 0.34, 0.15, 0.6, true);
    const su = z => Y + rAt(z), GOBBE = [0.24, -0.62];
    for (const z of GOBBE) { const b = mesh(new THREE.SphereGeometry(0.36, 22, 16), col, { padre: corpo, y: su(z) + 0.02, z }); b.scale.set(0.82, 1.12, 0.86);
      mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.08, 14), C.scuro, { padre: corpo, y: su(z) + 0.42, z }); }   // il tappo del serbatoio
    // la coperta: una fascia che segue la schiena, il bordo e le nappine
    const zc = (GOBBE[0] + GOBBE[1]) / 2, rc = rAt(zc), fascia = (r, l, c) => { const m = mesh(new THREE.CylinderGeometry(r, r, l, 22, 1, true, -1.35, 2.7), new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide }), { padre: corpo, y: Y, z: zc }); m.rotation.x = -Math.PI / 2; m.rotation.order = 'XYZ'; return m; };
    fascia(rc + 0.03, 0.4, '#ef7a2d'); fascia(rc + 0.036, 0.12, '#2fa7a0');
    for (const sx of [-1, 1]) for (const dz of [-0.14, 0, 0.14]) mesh(new THREE.SphereGeometry(0.045, 8, 6), dz ? '#f7d04a' : '#e4574d', { padre: corpo, x: sx * (rc + 0.04) * Math.sin(1.4), y: Y + rc * Math.cos(1.4) - 0.04, z: zc + dz, ombra: false });
    finestrini(4, -0.62, 0.3, Y + 0.02);
    deriva(0.56, 0.54, CODA - 0.22, -0.4); mesh(new THREE.SphereGeometry(0.11, 12, 10), '#8a5d36', { padre: corpo, y: PINNA.alto - 0.02, z: CODA - 0.42 });   // il ciuffo in cima alla coda
    mesh(new THREE.BoxGeometry(1.2, 0.07, 0.36), ALI, { padre: corpo, y: Y + 0.1, z: CODA - 0.3 });
    g.userData.gobbe = { z: GOBBE, r: 0.34, alto: su(zc) + 0.4 };
    ruote = [[-0.46, -0.02, 0.15], [0.46, -0.02, 0.15], [0, NASO + 0.12, 0.14]];
  } else if (tipo.id === 'cosmo') {   // la navetta spaziale della Luna (mondi.js)
    ruote = MONDI.cosmo({ corpo, col, ALI, R, Y, NASO, CODA, finestrini, deriva, g });
  } else if (tipo.id === 'foglietto') {   // l'aereo di carta della Cameretta (mondi.js)
    ruote = MONDI.foglietto({ corpo, Y, NASO, CODA });
  } else if (tipo.id === 'elio') {   // (27/12) Elio, l'elicottero che guida il video introduttivo: niente ali, il rotore, la trave di coda e i pattini
    const trave = mesh(new THREE.CylinderGeometry(0.13, 0.06, 1.5, 14), PELLE, { padre: corpo, y: Y + 0.05, z: CODA - 0.95 }); trave.rotation.x = Math.PI / 2;
    mesh(new THREE.BoxGeometry(0.07, 0.62, 0.34), col, { padre: corpo, y: Y + 0.3, z: CODA - 1.62 }).rotation.x = -0.35;
    mesh(new THREE.BoxGeometry(0.72, 0.06, 0.24), col, { padre: corpo, y: Y + 0.06, z: CODA - 1.3 });
    finestrini(2, -0.3, 0.02, Y + 0.05);
    mesh(new THREE.CylinderGeometry(0.2, 0.3, 0.3, 16), col, { padre: corpo, y: Y + 0.42, z: -0.12 });
    mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.66, 10), C.scuro, { padre: corpo, y: Y + 0.76, z: -0.12 });
    const rot = g.userData.rotore = new THREE.Group(); rot.position.set(0, Y + 1.08, -0.12); corpo.add(rot);
    for (let i = 0; i < 4; i++) { const p = mesh(new THREE.BoxGeometry(0.13, 0.03, 1.75), i % 2 ? col : C.elica, { padre: rot }); p.rotation.y = i * Math.PI / 2; p.position.set(Math.sin(i * Math.PI / 2) * 0.88, 0, Math.cos(i * Math.PI / 2) * 0.88); }
    mesh(new THREE.SphereGeometry(0.1, 12, 8), col, { padre: rot });
    const rc = g.userData.rotorino = new THREE.Group(); rc.position.set(0.1, Y + 0.36, CODA - 1.68); corpo.add(rc);
    for (let i = 0; i < 2; i++) { const p = mesh(new THREE.BoxGeometry(0.03, 0.72, 0.08), C.elica, { padre: rc }); p.rotation.x = i * Math.PI / 2; }
    for (const sx of [-1, 1]) {
      const p = mesh(new THREE.CapsuleGeometry(0.05, 1.5, 4, 10), C.scuro, { padre: corpo, x: sx * 0.46, y: 0.08, z: 0.05 }); p.rotation.x = Math.PI / 2;
      for (const dz of [-0.32, 0.4]) { const m = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.72, 6), C.scuro, { padre: corpo, x: sx * 0.32, y: 0.38, z: dz }); m.rotation.z = sx * 0.42; }
    }
    ruote = [];
  } else {   // Gigia, la grande: un jet con le ali a freccia e due motori sotto
    for (const sx of [-1, 1]) {
      const a = mesh(new THREE.BoxGeometry(1.3, 0.08, 0.74), ALI, { padre: corpo, x: sx * 0.8, y: Y - 0.14, z: -0.15 }); a.rotation.y = sx * 0.32;
      motore(sx * 0.85, Y - 0.44, 0.3, 0.18, 0.64, false);
      box(0.08, 0.26, 0.4, ALI, { padre: corpo, x: sx * 0.85, y: Y - 0.26, z: 0.2 });
    }
    finestrini(5, -0.8, 0.38, Y + 0.06);
    deriva(0.62, 0.7, CODA - 0.3, -0.48);
    for (const sx of [-1, 1]) { const s = mesh(new THREE.BoxGeometry(0.85, 0.07, 0.42), ALI, { padre: corpo, x: sx * 0.62, y: Y + 0.12, z: CODA - 0.42 }); s.rotation.y = sx * 0.3; }
    ruote = [[-0.55, -0.1, 0.15], [0.55, -0.1, 0.15], [0, NASO + 0.1, 0.13]];
  }
  // carrello
  for (const [sx, sz, rr] of ruote) {
    if (tipo.id !== 'ondina') { const h = Y - 0.12 - rr;   // la gamba arriva fin dentro il corpo (o la testa, per la ruotina davanti)
    mesh(new THREE.CylinderGeometry(0.035, 0.035, h, 6), C.scuro, { padre: corpo, x: sx, y: rr + h / 2, z: sz }); }
    const r = mesh(new THREE.CylinderGeometry(rr, rr, 0.09, 14), C.ruota, { padre: corpo, x: sx, y: rr, z: sz }); r.rotation.z = Math.PI / 2;
  }
  // la faccia (27/12: più grande e più espressiva). Gli occhi bianchi con la pupilla e il luccichio; da felice si chiudono a
  // mezzaluna, da arrabbiato la palpebra scende di traverso; da impaziente si spalancano e compare la gocciolina di sudore.
  // Le sopracciglia si vedono sempre e si muovono con l'umore; la bocca sorride, si apre quando ride, fa il broncio (mettiUmore).
  // k: i pezzi della faccia (e i travestimenti) crescono con la testa
  const k = R / 0.47, centro = V(0, Y, NASO), sulla = (dx, dy, dz, r = R) => centro.clone().addScaledVector(V(dx, dy, dz).normalize(), r);
  const suF = (d, r, scala = k) => { const q = new THREE.Group(); q.position.copy(sulla(d[0], d[1], d[2], r)); corpo.add(q); q.lookAt(sulla(d[0], d[1], d[2], r + 1)); q.scale.setScalar(scala); return q; };
  const occhi = [], occhiF = [];
  for (const sx of [-1, 1]) {
    const o = suF([sx * 0.36, 0.62, 0.7], R - 0.012), batte = new THREE.Group(); o.add(batte);   // batte: si schiaccia quando sbatte le ciglia
    const aperto = new THREE.Group(); batte.add(aperto);
    const bianco = mesh(new THREE.SphereGeometry(0.105, 20, 14), C.bianco, { padre: aperto, ombra: false }); bianco.scale.set(1, 1.18, 0.42);
    const pupilla = new THREE.Group(); pupilla.position.z = 0.03; aperto.add(pupilla);
    mesh(new THREE.SphereGeometry(0.066, 16, 12), C.occhio, { padre: pupilla, ombra: false }).scale.z = 0.5;
    mesh(new THREE.SphereGeometry(0.022, 8, 6), C.bianco, { padre: pupilla, x: 0.022, y: 0.03, z: 0.03, ombra: false });
    const palpebra = mesh(new THREE.SphereGeometry(0.114, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2), col, { padre: aperto, ombra: false });
    palpebra.scale.set(1.02, 1.2, 0.5); palpebra.visible = false;
    const chiuso = mesh(new THREE.TorusGeometry(0.068, 0.02, 6, 18, Math.PI), C.occhio, { padre: batte, y: -0.02, z: 0.03, ombra: false }); chiuso.visible = false;
    occhi.push(batte); occhiF.push({ lato: sx, o, aperto, bianco, pupilla, palpebra, chiuso });
  }
  const guance = new THREE.MeshLambertMaterial({ color: C.guancia });   // ogni aereo le sue: diventano rosse quando si arrabbia
  for (const sx of [-1, 1]) {
    const gu = mesh(new THREE.SphereGeometry(0.1, 12, 8), guance, { padre: corpo, ombra: false });
    gu.position.copy(sulla(sx * 0.64, 0.3, 0.72, R - 0.02)); gu.scale.set(1.1 * k, 0.66 * k, 0.4 * k); gu.lookAt(sulla(sx * 0.64, 0.3, 0.72, 2));
  }
  // la gocciolina di sudore, sulla tempia, quando si spazientisce
  const goccia = suF([0.8, 0.62, 0.25], R + 0.03); goccia.visible = false;
  { const GO = new THREE.MeshLambertMaterial({ color: '#8fd3f4' });
    mesh(new THREE.SphereGeometry(0.055, 12, 10), GO, { padre: goccia, ombra: false });
    mesh(new THREE.ConeGeometry(0.048, 0.09, 12), GO, { padre: goccia, y: 0.06, ombra: false }); }
  // la bocca sta in un gruppo appoggiato alla faccia: così può sorridere, stare dritta o fare il broncio; da felice si apre
  const boccaG = suF([0, 0.47, 0.88], R - 0.005);
  const bocca = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.022, 6, 16, Math.PI), new THREE.MeshLambertMaterial({ color: C.bocca }));
  bocca.rotation.z = Math.PI; boccaG.add(bocca);
  const boccaAperta = new THREE.Group(); boccaAperta.visible = false; boccaG.add(boccaAperta);
  mesh(new THREE.CircleGeometry(0.135, 20, Math.PI, Math.PI), '#6e2a33', { padre: boccaAperta, z: 0.004, ombra: false });
  mesh(new THREE.CircleGeometry(0.07, 16, Math.PI, Math.PI), '#ef7f8e', { padre: boccaAperta, y: -0.06, z: 0.008, ombra: false }).scale.y = 0.75;
  // gli occhi si muovono: da annoiato guardano in giro, da impaziente di qua e di là in fretta (la chiama vesti, con i travestimenti)
  const animaFaccia = (dt, t) => {
    const u = faccia.umore, ph = t + faccia.fase;
    const px = u === 'aspetta' ? Math.sin(ph * 0.8) * 0.03 : u === 'impaziente' ? (Math.sin(ph * 2.6) > 0 ? 0.026 : -0.026) : 0;
    const py = u === 'aspetta' ? -0.008 + Math.sin(ph * 0.53) * 0.012 : u === 'arrabbiato' ? -0.012 : 0.006;
    for (const e of occhiF) { e.pupilla.position.x += (px - e.pupilla.position.x) * Math.min(1, dt * 9); e.pupilla.position.y += (py - e.pupilla.position.y) * Math.min(1, dt * 9); }
    if (goccia.visible) goccia.position.copy(sulla(0.8, 0.62 - (ph * 0.35 % 1) * 0.35, 0.25, R + 0.03));
  };
  const faccia = { corpo, centro, R, Y, NASO, k, sulla, boccaG, bocca, boccaAperta, guance, occhiF, goccia, anima: animaFaccia, fase: Math.random() * 9, umore: '' };

  // il fango (si vede solo quando ha bisogno del lavaggio). 28/12: «quando un aereo è sporco si deve vedere bene già da quando è in volo»:
  // chiazze grandi sulla schiena e sui fianchi, schizzi attorno, e in volo una scia di polvere (vedi aggiorna); mai sugli occhi e sulla bocca
  const fango = new THREE.Group(); fango.visible = false; corpo.add(fango);
  { const rf = semeCasuale(tipo.id.length * 7 + 3), geo = new THREE.SphereGeometry(1, 8, 5);
    const schizzo = (th, z, r, col) => {
      const rr = rAt(z) || F.rb * 0.5, m = mesh(geo, col, { padre: fango, ombra: false, x: Math.sin(th) * rr, y: Y + Math.cos(th) * rr, z });
      m.scale.set(r * (0.8 + rf() * 0.6), r * 0.3, r * (0.9 + rf() * 1.3)); m.rotation.z = -th;
    };
    for (let i = 0; i < 9; i++) {   // le chiazze, una per parte e una in cima, dalla coda fin quasi al muso
      const th = [-1, 0, 1][i % 3] * (0.75 + rf() * 0.45) + (rf() - 0.5) * 0.3, z = CODA + (Math.floor(i / 3) + 0.3 + rf() * 0.4) / 3 * (Lf * 0.86);
      schizzo(th, z, R * (0.24 + rf() * 0.12), i % 2 ? C.fango : C.fango2);
    }
    for (let i = 0; i < 8; i++) {
      const lato = i % 2 ? 1 : -1, th = lato * (0.4 + rf() * 0.9), z = CODA - R * 0.4 + Math.pow(rf(), 0.75) * (Lf * 0.72 + R * 0.4);
      const r = 0.035 + rf() * 0.05, col = rf() < 0.6 ? C.fango : C.fango2;
      schizzo(th, z, r, col);
      for (let k = 0, n = 1 + Math.floor(rf() * 2); k < n; k++) schizzo(th + (rf() - 0.5) * 0.4, z + (rf() - 0.5) * 0.3, r * (0.3 + rf() * 0.3), col);
    }
  }
  // la pazienza: una barretta colorata sull'ala, accanto alla carlinga, che si accorcia verso la fusoliera e passa dal verde al rosso
  // (richiesta del 25/12 mattina: prima stava in fondo al fumetto). Gigia ha le ali a freccia: la barretta segue l'ala.
  const SU_ALA = { elio: [0, Y, 0, 0, rAt(0), 0.4], pippo: [0, Y - 0.08, 0.05, 0, rAt(0.05) + 0.06, 0.86], lilla: [0, Y + rAt(0.3) - 0.02, 0.3, 0, rAt(0.3) + 0.07, 0.9],
                   ondina: [0, Y + rAt(0.2) - 0.02, 0.2, 0, rAt(0.2) + 0.06, 0.9], fiocco: [0, Y + rAt(0.2) - 0.02, 0.2, 0, rAt(0.2) + 0.06, 0.9], saetta: [0.74, Y - 0.15, -0.02, 0.3, -0.42, 0.94], cammilla: [0, Y - 0.1, 0.02, 0, rAt(0.02) + 0.06, 0.86], cosmo: [0, Y - 0.13, -0.55, 0, rAt(-0.55) + 0.05, 0.78], foglietto: [0.14, Y + 0.17, -0.86, 0, 0, 0.8], bruno: [0, Y + rAt(0.2) - 0.03, 0.2, 0, rAt(0.2) + 0.06, 0.88], gigia: [0.8, Y - 0.14, -0.15, 0.32, -0.42, 1.0] }[tipo.id];
  // (27/12: «evidenzia meglio la barra sull'ala, usa un colore anche più vivido») su tutte e due le ali, più spessa, su un binario
  // scuro col bordo bianco (si vede su qualunque colore), e coi colori accesi: verde, giallo, arancio, rosso
  const LB = SU_ALA[5], BARRA = new THREE.MeshBasicMaterial({ color: 0x22dd55 });
  const BORDO = new THREE.MeshBasicMaterial({ color: 0xffffff }), FONDO = new THREE.MeshBasicMaterial({ color: 0x34322f });
  const pazienza = { barre: [], binari: [], mat: BARRA };
  for (const sx of [-1, 1]) {   // l'ala sinistra è lo specchio della destra
    const su = new THREE.Group(); su.position.set(sx * SU_ALA[0], SU_ALA[1] + 0.05, SU_ALA[2]); su.rotation.y = sx * SU_ALA[3]; su.scale.x = sx; corpo.add(su);
    const bin = new THREE.Group(); bin.position.x = SU_ALA[4]; bin.visible = false; su.add(bin);
    const pz = (w, h, d, m) => { const q = mesh(new THREE.BoxGeometry(w, h, d).translate(LB / 2, 0, 0), m, { padre: bin, ombra: false, riceve: false }); q.userData.senzaOmbra = true; return q; };
    pz(LB + 0.09, 0.03, 0.4, BORDO); pz(LB, 0.042, 0.3, FONDO);
    const b = pz(LB, 0.064, 0.3, BARRA); b.visible = false;
    pazienza.barre.push(b); pazienza.binari.push(bin);
  }
  const pinna = PINNA;
  // area per il tocco (più grande dell'aereo, così si prende facilmente col dito)
  const lung = Lf + R + 0.75, rTocco = Math.max(1.7, lung / 2 + 0.2);
  const colpo = new THREE.Mesh(new THREE.SphereGeometry(rTocco, 10, 8), INVISIBILE); colpo.position.y = 0.8; colpo.userData.senzaOmbra = true; g.add(colpo);
  // anello quando è scelto
  const r1 = Math.max(1.25, lung / 2 - 0.3);
  const anello = new THREE.Mesh(new THREE.RingGeometry(r1, r1 + 0.3, 48), new THREE.MeshBasicMaterial({ color: C.oro, transparent: true, opacity: 0.85, depthWrite: false }));
  anello.rotation.x = -Math.PI / 2; anello.position.y = 0.09; anello.visible = false; anello.userData.senzaOmbra = true; g.add(anello);
  g.traverse(o => { if (o.isMesh && !o.userData.senzaOmbra) o.castShadow = true; });
  g.userData = { ...g.userData, pazienza, corpo, eliche, occhi, bocca, colpo, anello, lung, fango, pinna, pelle: PELLE, ali: ALI, faccia };
  return g;
}

/* ---------------- schiuma, spruzzi e luccichii del lavaggio (sempre gli stessi pallini, riusati) ---------------- */
const GOCCE = [], GEO_GOCCIA = new THREE.SphereGeometry(1, 10, 8);
const MAT_SCHIUMA = new THREE.MeshLambertMaterial({ color: '#ffffff', transparent: true, opacity: 0.92 });
const MAT_SPRUZZO = new THREE.MeshBasicMaterial({ color: C.goccia, transparent: true, opacity: 0.85 });
const MAT_LUCE = new THREE.MeshBasicMaterial({ color: '#fff4c2' });
const MAT_POLVERE = new THREE.MeshBasicMaterial({ color: '#8a7149', transparent: true, opacity: 0.6, depthWrite: false });
const COL_SPORCO = new THREE.Color(C.sporco), COL_SPORCO_ALI = new THREE.Color(C.sporcoAli);
function goccia(m, p, v, vita, r0, r1, peso) {
  let g = GOCCE.find(x => !x.m.visible);
  if (!g) { if (GOCCE.length >= 110) return; g = { m: new THREE.Mesh(GEO_GOCCIA, m) }; scena.add(g.m); GOCCE.push(g); }
  Object.assign(g, { v, vita, t0: vita, r0, r1, peso }); g.m.material = m; g.m.visible = true; g.m.position.copy(p); g.m.scale.setScalar(r0);
}
function aggiornaLavaggi(dt) {   // il portale torna piano piano nell'hangar quando non lava nessuno
  for (const k in SPAZZOLE) { const L = SPAZZOLE[k], P = L.pozzo;
    if (P && G.t - L.usato < 0.2) { P.t += dt; P.secchio.position.y = 0.95 - 0.3 * Math.sin(P.t * 3.2); if (P.ruota) P.ruota.rotation.x = P.t * 1.6; }
    if (G.t - L.usato < 0.2) continue;
    const a = Math.min(1, dt * 3); L.P.position.z += (L.z0 - L.P.position.z) * a; L.y += (L.alto - L.y) * a; L.metti(); }
}
function aggiornaGocce(dt) {
  for (const g of GOCCE) if (g.m.visible) {
    g.vita -= dt; g.v.y -= g.peso * dt; g.m.position.addScaledVector(g.v, dt);
    if (g.vita <= 0 || g.m.position.y < 0.03) { g.m.visible = false; continue; }
    const f = 1 - g.vita / g.t0;   // cresce, e alla fine scoppia
    g.m.scale.setScalar(f < 0.85 ? g.r0 + (g.r1 - g.r0) * f / 0.85 : g.r1 * (1 - f) / 0.15);
  }
}

/* ---------------- i passeggeri, il parcheggio e i meccanici (richiesta del 25/12 pomeriggio) ----------------
   Omini semplici, corpo e testa, tutti in pochi pezzi in serie (va liscio anche sul telefono). Al gate scendono dall'aereo e vanno
   nel terminal, che si riempie: si vedono dietro i vetri. Poi escono dalla porta di lato e vanno alla loro automobile nel
   parcheggio, che parte. Chi deve partire arriva in macchina, aspetta nel terminal e al gate sale sull'aereo (Bruno: pacchi).
   In officina due meccanici escono dall'hangar e lavorano sull'aereo, con le scintille. Solo da vedere: la partita non cambia. */
const casoV = Math.random;   // solo per quello che si vede: non tocca il caso della partita (e delle prove)
const unoV = l => l[Math.floor(casoV() * l.length)];
const VESTITI = ['#e0606f', '#4f8fd0', '#f2c94c', '#7cc47f', '#9b7fd0', '#f08a4b', '#5d5a55', '#ef7fb1', '#3fa6a0', '#ffffff', '#c8414f'];
const PELLI = ['#f6d2b5', '#ecc09c', '#d9a37a', '#b07a52', '#7d5135'];
const COLORI_AUTO = ['#e86a5f', '#4f8fd0', '#f2c94c', '#ffffff', '#5d5a55', '#7cc47f', '#c9cdd2', '#f08a4b', '#9b7fd0'];
const NP = 120, NPAC = 36, NVAL = 90, NF = 64, ALTO = 1.55;   // omini che camminano, pacchi, valigie, posti alle finestre; ALTO: quanto sono grandi
const COLORI_VALIGIE = ['#d64b3f', '#3d6fb5', '#2b2a28', '#f2c94c', '#3fa6a0', '#9b7fd0', '#e07a3f', '#7cc47f'];
const tmpO = new THREE.Object3D(), tmpC = new THREE.Color();
function inFilaVuota(geo, n, mat = new THREE.MeshLambertMaterial()) {
  const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.castShadow = true;
  tmpO.position.set(0, -10, 0); tmpO.scale.setScalar(0); tmpO.updateMatrix(); for (let i = 0; i < n; i++) m.setMatrixAt(i, tmpO.matrix);
  scena.add(m); return m;
}
const OM = { corpo: inFilaVuota(new THREE.CylinderGeometry(0.075, 0.1, 0.3, 8), NP), testa: inFilaVuota(new THREE.SphereGeometry(0.08, 10, 8), NP),
  pacco: inFilaVuota(new THREE.BoxGeometry(0.26, 0.22, 0.26), NPAC, new THREE.MeshLambertMaterial({ color: '#c99a62' })),
  valigia: inFilaVuota(new THREE.BoxGeometry(0.27, 0.33, 0.14), NVAL), manico: inFilaVuota(new THREE.BoxGeometry(0.12, 0.06, 0.035), NVAL, new THREE.MeshLambertMaterial({ color: '#3a3835' })),
  fCorpo: inFilaVuota(new THREE.CylinderGeometry(0.075, 0.1, 0.3, 8), NF), fTesta: inFilaVuota(new THREE.SphereGeometry(0.08, 10, 8), NF) };
OM.fCorpo.castShadow = OM.fTesta.castShadow = false;
for (let i = 0; i < NP; i++) { OM.corpo.setColorAt(i, tmpC.set(unoV(VESTITI))); OM.testa.setColorAt(i, tmpC.set(unoV(PELLI))); }
for (let i = 0; i < NF; i++) { OM.fCorpo.setColorAt(i, tmpC.set(unoV(VESTITI))); OM.fTesta.setColorAt(i, tmpC.set(unoV(PELLI))); }
for (let i = 0; i < NVAL; i++) OM.valigia.setColorAt(i, tmpC.set(unoV(COLORI_VALIGIE)));
const PEDONI = [], LIBERI = { omino: [...Array(NP).keys()], pacco: [...Array(NPAC).keys()], valigia: [...Array(NVAL).keys()] };
const FOLLA = { arrivi: 0, partenze: 0, verso: 0, traEsci: 0, traAuto: 0, visti: -1 };   // in figure (una ogni 4 passeggeri circa)
let TERM = null, PARCHEGGIO = null;
const OFFICINE = {};
const lunghezza = w => w.slice(1).reduce((t, q, i) => t + Math.hypot(q[0] - w[i][0], q[1] - w[i][1]), 0);
const figureDi = a => clamp(Math.round(a.pass / (a.tipo.merci ? 5 : 4)), 2, 9);
function nascondi(m, i) { tmpO.position.set(0, -10, 0); tmpO.rotation.set(0, 0, 0); tmpO.scale.setScalar(0); tmpO.updateMatrix(); m.setMatrixAt(i, tmpO.matrix); }
// un omino (o un pacco) che va lungo una strada di punti [x, z]; alla fine sparisce (entra in un edificio, in un'automobile…)
function pedone(path, { v = 1.7, tipo = 'omino', fine = null, attesa = 0, aereo = null, giu = false } = {}) {
  const lib = LIBERI[tipo]; if (!lib.length || path.length < 2) { if (fine) fine(); return null; }
  const p = { slot: lib.pop(), tipo, path, i: 1, x: path[0][0], z: path[0][1], v, fine, attesa, k: 0, fase: casoV() * 6, esce: false, ry: 0, aereo, giu };
  PEDONI.push(p); return p;
}
function liberaPedone(p) {
  if (p.tipo === 'omino') { nascondi(OM.corpo, p.slot); nascondi(OM.testa, p.slot); }
  else if (p.tipo === 'valigia') { nascondi(OM.valigia, p.slot); nascondi(OM.manico, p.slot); }
  else nascondi(OM.pacco, p.slot);
  LIBERI[p.tipo].push(p.slot);
}
const AGGIORNA_OM = () => { for (const k of ['corpo', 'testa', 'pacco', 'valigia', 'manico']) OM[k].instanceMatrix.needsUpdate = true; };
function sgomberaPedoni() { for (const p of PEDONI) liberaPedone(p); PEDONI.length = 0; AGGIORNA_OM(); }
function aggiornaPedoni(dt) {
  for (let j = PEDONI.length - 1; j >= 0; j--) {
    const p = PEDONI[j];
    if (p.attesa > 0) { p.attesa -= dt; continue; }
    if (p.esce) {
      p.k -= dt * 5;
      if (p.k <= 0) { liberaPedone(p); PEDONI.splice(j, 1); if (p.fine) p.fine(); continue; }
    } else {
      p.k = Math.min(1, p.k + dt * 4);
      let passo = p.v * dt;
      while (passo > 0 && p.i < p.path.length) {
        const [tx, tz] = p.path[p.i], dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz);
        if (d > 1e-4) p.ry = Math.atan2(dx, dz);
        if (d <= passo) { p.x = tx; p.z = tz; passo -= d; p.i++; } else { p.x += dx / d * passo; p.z += dz / d * passo; passo = 0; }
      }
      if (p.i >= p.path.length) p.esce = true;
      p.fase += dt * (6 + 3 * p.v) * (LUNA ? 0.45 : 1);
    }
    const s = p.k * ALTO;
    if (p.tipo === 'omino') {   // cammina: saltella un po' e dondola (sulla Luna, dove si pesa poco, fa i balzi)
      const su = Math.abs(Math.sin(p.fase)) * (LUNA ? 0.34 : 0.045);
      tmpO.rotation.set(0, p.ry, Math.sin(p.fase) * 0.09); tmpO.scale.setScalar(s);
      tmpO.position.set(p.x, (0.15 + su) * s, p.z); tmpO.updateMatrix(); OM.corpo.setMatrixAt(p.slot, tmpO.matrix);
      tmpO.position.set(p.x, (0.38 + su) * s, p.z); tmpO.updateMatrix(); OM.testa.setMatrixAt(p.slot, tmpO.matrix);
    } else if (p.tipo === 'valigia') {   // la valigia va da sola, di traverso, a saltelli: come portata da un nastro invisibile
      const su = LUNA ? 0.42 + Math.sin(p.fase * 0.5) * 0.1 : Math.abs(Math.sin(p.fase * 0.8)) * 0.03;   // (sulla Luna galleggia a mezz'aria)
      tmpO.rotation.set(0, p.ry + Math.PI / 2, Math.sin(p.fase * (LUNA ? 0.4 : 0.8)) * (LUNA ? 0.3 : 0.12)); tmpO.scale.setScalar(s);
      tmpO.position.set(p.x, (0.165 + su) * s, p.z); tmpO.updateMatrix(); OM.valigia.setMatrixAt(p.slot, tmpO.matrix);
      tmpO.position.set(p.x, (0.355 + su) * s, p.z); tmpO.updateMatrix(); OM.manico.setMatrixAt(p.slot, tmpO.matrix);
    } else {   // il pacco scivola, come su un nastro
      tmpO.rotation.set(0, p.ry, 0); tmpO.scale.setScalar(s); tmpO.position.set(p.x, 0.11 * s, p.z); tmpO.updateMatrix(); OM.pacco.setMatrixAt(p.slot, tmpO.matrix);
    }
  }
  AGGIORNA_OM();
}
// la porta dell'aereo: sul fianco verso ovest, un po' avanti; la stiva (o il portellone di Bruno) sul fianco verso est, dietro l'ala
function portaDi(a) { const F = FORME[a.tipo.id]; a.m.updateMatrixWorld(); const p = a.m.localToWorld(V(-(F.rb + 0.3), 0, F.Lf * 0.18)); return [p.x, p.z]; }
function stivaDi(a) { const F = FORME[a.tipo.id]; a.m.updateMatrixWorld(); const p = a.m.localToWorld(V(F.rb + 0.3, 0, a.tipo.merci ? -0.25 : -F.Lf * 0.15)); return [p.x, p.z]; }
// le due strade fra l'aereo e il terminal, dall'aereo verso il terminal (per salire si fanno al contrario):
// le persone dalla porta verso ovest, davanti all'ala, oltre la punta e su fino al terminal a sinistra della passerella
// (dietro l'aereo non si vedrebbero: la telecamera guarda da sud); i bagagli dalla stiva verso est e su, a destra della passerella
function stradaPersone(a, st) {
  if (!a.semiAla) { const B = new THREE.Box3().setFromObject(a.m); a.semiAla = Math.max(a.m.position.x - B.min.x, 0.8); }
  const [px, pz] = portaDi(a), xl = a.m.position.x - a.semiAla - 0.4, xt = st.x - 0.62;
  return [[px, pz], [px - 0.25, pz + 0.3], [xl, pz + 0.3], [xl, -5.3], [xt, -5.95], [xt, -6.27]];
}
function stradaBagagli(a, st) {
  const [sx, sz] = stivaDi(a), xr = a.m.position.x + 2.5, xt = st.x + 0.62;
  return [[sx, sz], [xr, sz - 0.5], [xr, -5.3], [xt, -5.95], [xt, -6.27]];
}
const bagagliDi = (a, n) => a.tipo.merci ? n : Math.max(2, Math.round(n * 0.8));   // per Bruno solo pacchi
// al gate, scendendo: una figura ogni 4 passeggeri circa (per Bruno niente persone) e le valigie (per Bruno i pacchi)
function passeggeriAlGate(a, s, f) {
  const st = STAZ[s.st]; if (!st || st.tipo !== 'gate') return;
  if (s.k === 'sali') {
    if (!a.imb) {
      const k = passoSale(st), n = a.tipo.merci ? 0 : figureDi(a), m = bagagliDi(a, figureDi(a));
      a.imb = { st: s.st, n, m, fatti: 0, valFatte: 0, tra: 0, gap: INTERVALLO_SALE / k, v: PASSO_SALE * k };
      if (f > 0.05) { a.imb.fatti = n; a.imb.valFatte = m; }   // partita ripresa a metà imbarco: chi mancava è già a bordo
    }
    return;
  }
  if (s.figK !== s.k) { s.figK = s.k; s.fatti = 0; s.valFatte = 0; s.nFig = a.tipo.merci ? 0 : figureDi(a); s.nVal = bagagliDi(a, figureDi(a)); }
  const fino = 0.65;
  while (s.fatti < s.nFig && f >= fino * s.fatti / s.nFig) {
    s.fatti++; pedone(stradaPersone(a, st), { v: 2.4, aereo: a, giu: true, fine: () => { FOLLA.arrivi++; } });
  }
  while (s.valFatte < s.nVal && f >= 0.05 + fino * s.valFatte / s.nVal) {
    s.valFatte++; pedone(stradaBagagli(a, st), { v: 2.2, tipo: a.tipo.merci ? 'pacco' : 'valigia', aereo: a, giu: true });
  }
}
// l'imbarco (rifatto il 25/12 sera: con gli aerei grandi i passeggeri non facevano in tempo a salire): dal terminal escono subito,
// uno dopo l'altro, le persone (a sinistra) e le valigie (a destra) e vanno all'aereo a passo svelto; camminano in una fila
// accanto a quella di chi è appena sceso, così le due file non si mescolano e non serve aspettare. L'aereo parte solo quando
// l'ultimo è a bordo (imbarcoFinito): con le ali larghe la strada è più lunga, quindi gli aerei grandi ci mettono di più.
// Ai gate più grandi si cammina più svelti (radice della velocità del livello: 1, 1,22, 1,41).
const PASSO_SALE = 3.6, INTERVALLO_SALE = 0.28, CORSIA = 0.22;   // chi sale va più svelto di chi scende (2,4): ha un aereo da prendere
const passoSale = st => Math.sqrt(VELOCITA[st.livello] || 1);
// la stessa strada spostata di lato di d (gli estremi restano dove sono: la porta del terminal e quella dell'aereo)
function corsia(w, d) {
  return w.map((p, i) => {
    if (i === 0 || i === w.length - 1) return p;
    const a = w[i - 1], b = w[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [p[0] - (b[1] - a[1]) / l * d, p[1] + (b[0] - a[0]) / l * d];
  });
}
// quanto serve, a vederlo, perché salgano tutti: chi parte per ultimo più la strada (la più lunga fra persone e valigie)
function tempoImbarco(a, st) {
  const k = passoSale(st), n = a.tipo.merci ? 0 : figureDi(a), m = bagagliDi(a, figureDi(a));
  const strada = Math.max(n ? lunghezza(stradaPersone(a, st)) : 0, lunghezza(stradaBagagli(a, st)));
  return (Math.max(n, m) - 1) * INTERVALLO_SALE / k + strada / (PASSO_SALE * k) + 0.15;
}
function imbarcoFinito(a) {
  const I = a.imb;
  return !I || (I.fatti >= I.n && I.valFatte >= I.m && !PEDONI.some(p => p.aereo === a && !p.giu && !p.esce));
}
function aggiornaImbarchi(dt) {
  for (const a of G.aerei) {
    const I = a.imb; if (!I) continue;
    const st = STAZ[I.st];
    if (!st || OCC[I.st] !== a || a.perso) { a.imb = null; continue; }
    if (I.fatti >= I.n && I.valFatte >= I.m) continue;   // partiti tutti: si aspetta che arrivino (imbarcoFinito)
    if ((I.tra -= dt) > 0) continue;
    I.tra += I.gap;
    if (I.fatti < I.n) {
      I.fatti++; FOLLA.partenze = Math.max(0, FOLLA.partenze - 1);
      pedone(corsia(stradaPersone(a, st).reverse(), CORSIA), { v: I.v, aereo: a });
    }
    if (I.valFatte < I.m) {
      I.valFatte++;
      pedone(corsia(stradaBagagli(a, st).reverse(), -CORSIA), { v: I.v * 0.95, tipo: a.tipo.merci ? 'pacco' : 'valigia', aereo: a });
    }
  }
}
// il terminal: chi è arrivato esce dalla porta di lato e va alla sua automobile; chi deve partire arriva in macchina
// (tanti quanti ne servono agli aerei che devono ancora imbarcare); dietro i vetri si vede quanta gente c'è
function aggiornaFolla(dt) {
  if (!TERM) return;
  const ex = TERM.t1 + 0.55, porta = [[TERM.t1 + 0.05, -7.3], [ex, -7.3], [ex, -11.0]];
  if (FOLLA.arrivi > 0 && (FOLLA.traEsci -= dt) <= 0) { FOLLA.arrivi--; FOLLA.traEsci = 0.55 + casoV() * 0.9; vaACasa(porta, ex); }
  let domanda = 0;
  for (const a of G.aerei) if (!a.tipo.merci && !a.perso) domanda += a.imb ? a.imb.n - a.imb.fatti : (a.b.sali && a.stato !== 'arriva' ? figureDi(a) : 0);
  const manca = domanda - FOLLA.partenze - FOLLA.verso;
  // chi aspettava un aereo che non c'è più (se n'è andato arrabbiato) torna a casa
  if (manca < 0 && FOLLA.partenze > 0 && (FOLLA.traTorna = (FOLLA.traTorna || 0) - dt) <= 0) { FOLLA.partenze--; FOLLA.arrivi++; FOLLA.traTorna = 1.5; }
  if (manca > 0 && (FOLLA.traAuto -= dt) <= 0) {
    const k = Math.min(manca, 1 + Math.floor(casoV() * 3)); FOLLA.verso += k; FOLLA.traAuto = 1.4 + casoV() * 1.6;
    if (!PARCHEGGIO || !arrivaAuto(PARCHEGGIO, k))   // niente posto libero: arrivano a piedi dalla strada
      for (let i = 0; i < k; i++) pedone([[ex, -14.0], ...porta.slice().reverse()], { attesa: i * 0.6, fine: entraInPartenza });
  }
  const n = Math.min(TERM.finestre.length, FOLLA.arrivi + FOLLA.partenze);
  for (let i = 0; i < NF; i++) {
    const q = TERM.finestre[i];
    if (!q || i >= n) { if (i < FOLLA.visti || FOLLA.visti < 0) { nascondi(OM.fCorpo, i); nascondi(OM.fTesta, i); } continue; }
    const x = q.x + Math.sin(G.t * 1.3 + i * 1.7) * 0.025;   // chi aspetta si muove un po'
    tmpO.rotation.set(0, 0, 0); tmpO.scale.set(ALTO, ALTO, 0.25);
    tmpO.position.set(x, q.y - 0.12, -6.277); tmpO.updateMatrix(); OM.fCorpo.setMatrixAt(i, tmpO.matrix);
    tmpO.position.set(x, q.y + 0.15, -6.277); tmpO.updateMatrix(); OM.fTesta.setMatrixAt(i, tmpO.matrix);
  }
  FOLLA.visti = n; OM.fCorpo.instanceMatrix.needsUpdate = OM.fTesta.instanceMatrix.needsUpdate = true;
}
function entraInPartenza() { FOLLA.verso = Math.max(0, FOLLA.verso - 1); FOLLA.partenze++; }
function vaACasa(porta, ex) {
  const P = PARCHEGGIO;
  let q = P && P.posti.find(x => x.aspetta && x.inArrivo < x.serve);
  if (!q && P) { q = scegliAuto(P); if (q) Object.assign(q, { aspetta: true, saliti: 0, inArrivo: 0, serve: 1 + (casoV() < 0.45 ? 1 : 0) }); }
  if (!q) { pedone([...porta, [ex, -14.2]]); return; }
  q.inArrivo++;
  const lato = q.x + 0.34;
  pedone([...porta, [ex, P.zCorsia], [lato, P.zCorsia], [lato, q.z]], { fine: () => { q.saliti++; if (q.saliti >= q.serve) q.parteTra = 0.5; } });
}
/* il parcheggio dietro il terminal: le automobili ferme (alcune vanno e vengono) e quattro che si muovono */
const doveSiVede = q => (TERM && q.x > TERM.t1 - 2.5 ? 2 : 0) + (q.z < -13 ? 1 : 0) + casoV() * 0.8;   // meglio dove non le copre il terminal
function creaParcheggio(posti, xI, zR) {
  const n = Math.max(1, posti.length);
  const corpi = new THREE.InstancedMesh(new THREE.BoxGeometry(0.44, 0.2, 0.86), new THREE.MeshLambertMaterial(), n);
  const cabine = new THREE.InstancedMesh(new THREE.BoxGeometry(0.38, 0.16, 0.46), new THREE.MeshLambertMaterial({ color: C.vetroAuto }), n);
  for (const m of [corpi, cabine]) { m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; AERO.add(m); }
  const P = { posti, corpi, cabine, xI, zCorsia: -12.4, zStrada: zR + 0.34, mobili: [], tra: 5 + casoV() * 6 };
  posti.forEach((q, i) => { Object.assign(q, { i, aspetta: false, riservato: false, saliti: 0, inArrivo: 0, serve: 1 }); disegnaPosto(P, q); });
  for (let k = 0; k < 4; k++) {
    const g = new THREE.Group(); g.visible = false; AERO.add(g);
    const c = mesh(new THREE.BoxGeometry(0.44, 0.2, 0.86), new THREE.MeshLambertMaterial(), { padre: g, y: 0.14 });
    mesh(new THREE.BoxGeometry(0.38, 0.16, 0.46), C.vetroAuto, { padre: g, y: 0.32 });
    P.mobili.push({ g, mat: c.material, attiva: false });
  }
  return P;
}
function disegnaPosto(P, q) {
  if (q.auto) { tmpO.position.set(q.x, 0.14, q.z); tmpO.rotation.set(0, q.ry, 0); tmpO.scale.setScalar(1); }
  else { tmpO.position.set(0, -10, 0); tmpO.scale.setScalar(0); }
  tmpO.updateMatrix(); P.corpi.setMatrixAt(q.i, tmpO.matrix); P.corpi.setColorAt(q.i, tmpC.set(q.col));
  if (q.auto) tmpO.position.y = 0.32; tmpO.updateMatrix(); P.cabine.setMatrixAt(q.i, tmpO.matrix);
  P.corpi.instanceMatrix.needsUpdate = P.cabine.instanceMatrix.needsUpdate = true; if (P.corpi.instanceColor) P.corpi.instanceColor.needsUpdate = true;
}
function guida(P, path, col, ry, fine) {   // un'automobile che va lungo una strada di punti
  const m = P.mobili.find(x => !x.attiva); if (!m) return false;
  Object.assign(m, { attiva: true, path, i: 1, x: path[0][0], z: path[0][1], ry, fine });
  m.mat.color.set(col); m.g.position.set(m.x, 0, m.z); m.g.rotation.y = ry; m.g.visible = true; return true;
}
function scegliAuto(P) {
  const c = P.posti.filter(q => q.auto && !q.aspetta && q.parteTra === undefined);
  return c.length ? c.sort((a, b) => doveSiVede(b) - doveSiVede(a))[0] : null;
}
function partiAuto(P, q) {
  if (!guida(P, [[q.x, q.z], [q.x, P.zCorsia], [P.xI, P.zCorsia], [P.xI, P.zStrada], [P.xI + 18, P.zStrada]], q.col, q.ry)) { q.parteTra = 1; return; }
  Object.assign(q, { auto: false, aspetta: false, saliti: 0, inArrivo: 0 }); disegnaPosto(P, q);
}
function arrivaAuto(P, k) {   // k: quanti passeggeri porta (scendono e vanno nel terminal)
  const liberi = P.posti.filter(q => !q.auto && !q.riservato); if (!liberi.length) return false;
  const q = liberi.sort((a, b) => doveSiVede(b) - doveSiVede(a))[0], col = unoV(COLORI_AUTO);
  const ok = guida(P, [[P.xI - 18, P.zStrada], [P.xI, P.zStrada], [P.xI, P.zCorsia], [q.x, P.zCorsia], [q.x, q.z]], col, Math.PI / 2, () => {
    Object.assign(q, { riservato: false, auto: true, col, ry: q.z > P.zCorsia ? 0 : Math.PI }); disegnaPosto(P, q);
    const ex = TERM ? TERM.t1 + 0.55 : P.xI, lato = q.x + 0.34;
    for (let i = 0; i < k; i++) pedone([[lato, q.z], [lato, P.zCorsia], [ex, P.zCorsia], [ex, -11.0], [ex, -7.3], [TERM ? TERM.t1 + 0.05 : ex, -7.3]], { attesa: 0.3 + i * 0.5, fine: entraInPartenza });
  });
  if (ok) q.riservato = true;
  return ok;
}
function aggiornaParcheggio(dt) {
  const P = PARCHEGGIO; if (!P) return;
  for (const m of P.mobili) if (m.attiva) {
    let passo = 2.4 * dt;
    while (passo > 0 && m.i < m.path.length) {
      const [tx, tz] = m.path[m.i], dx = tx - m.x, dz = tz - m.z, d = Math.hypot(dx, dz);
      if (d > 1e-4) m.ry += angolo(Math.atan2(dx, dz) - m.ry) * Math.min(1, dt * 8);
      if (d <= passo) { m.x = tx; m.z = tz; passo -= d; m.i++; } else { m.x += dx / d * passo; m.z += dz / d * passo; passo = 0; }
    }
    m.g.position.set(m.x, 0, m.z); m.g.rotation.y = m.ry;
    if (m.i >= m.path.length) { m.attiva = false; m.g.visible = false; if (m.fine) m.fine(); }
  }
  for (const q of P.posti) {
    // chi aspettava un secondo passeggero che non arriva più parte lo stesso
    if (q.aspetta && q.parteTra === undefined && q.saliti > 0 && q.saliti >= q.inArrivo && FOLLA.arrivi === 0) q.parteTra = 1.5;
    if (q.parteTra !== undefined && (q.parteTra -= dt) <= 0) { q.parteTra = undefined; partiAuto(P, q); }
  }
  // ogni tanto, anche senza passeggeri, un'automobile va o viene
  if ((P.tra -= dt) <= 0) { P.tra = 8 + casoV() * 10; if (casoV() < 0.5) { const q = scegliAuto(P); if (q) partiAuto(P, q); } else arrivaAuto(P, 0); }
}
/* i meccanici: un omino in tuta col berretto giallo e la chiave inglese */
function meccanico(col) {
  const g = new THREE.Group();
  mesh(new THREE.CylinderGeometry(0.08, 0.105, 0.32, 8), col, { padre: g, y: 0.16 });
  mesh(new THREE.SphereGeometry(0.082, 10, 8), unoV(PELLI), { padre: g, y: 0.41 });
  mesh(new THREE.SphereGeometry(0.088, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), C.giallo, { padre: g, y: 0.43 });
  mesh(new THREE.BoxGeometry(0.11, 0.02, 0.07), C.giallo, { padre: g, y: 0.44, z: 0.08 });   // la visiera
  const braccio = new THREE.Group(); braccio.position.set(0.1, 0.29, 0); g.add(braccio);
  mesh(new THREE.BoxGeometry(0.05, 0.05, 0.2), col, { padre: braccio, z: 0.09 });
  mesh(new THREE.BoxGeometry(0.035, 0.11, 0.035), C.scuro, { padre: braccio, y: 0.03, z: 0.2 });
  g.scale.setScalar(ALTO * 1.2); g.visible = false; AERO.add(g); return { g, braccio };
}
/* ---------------- gli abbellimenti (25/12, a tarda sera): si comprano nel negozio e sono solo da vedere ----------------
   Stanno sul prato libero a ovest (lo trova schema: accanto al terminal, o accanto al raccordo fino alle piste), in colonna:
   le bandiere, la gelateria, la fontana, e le aiuole negli spazi liberi. Le lucine stanno sotto il bordo del tetto del terminal
   e sulla torre, con un alberello di fili e la stella in cima (è Natale). Il caso è fisso (semeCasuale): quando l'aeroporto si
   ricostruisce, i fiori restano dove sono. Le gocce della fontana sono sue (quelle del lavaggio sono poche e servono a lui). */
const BELLO = { bandiere: [], fontana: null, lucine: [], cono: null, t: 0 };
const FIORI = ['#e8505b', '#f2c94c', '#ef7fb1', '#ffffff', '#9b7fd0', '#f08a4b', '#e03e8c', '#5aa9e6'];
const oB = new THREE.Object3D();
function abbellimenti(prato) {
  BELLO.bandiere.length = 0; BELLO.lucine.length = 0; BELLO.fontana = BELLO.cono = null;
  const B = NEG.belli; if (VETRINA || !TERM || !prato || !BELLI.some(b => B[b.k])) return;
  const r = semeCasuale(33), { t0, t1, h, th, tx, tz } = TERM, { x0, x1, z0, z1 } = prato, lx = x1 - x0, mx = (x0 + x1) / 2;
  // in colonna da nord a sud, con lo spazio che avanza diviso fra l'una e l'altra
  const Rf = clamp(lx / 2 - 0.35, 0.9, 1.55), pezzi = [['bandiere', 1.0], ['gelateria', 2.7], ['fontana', 2 * Rf + 0.4]].filter(([k]) => B[k]);
  const lungo = pezzi.reduce((s, p) => s + p[1], 0), spazio = Math.min(2.6, Math.max(0.1, (z1 - z0 - lungo) / (pezzi.length + 1))), DOVE = {}, PIENI = [];
  { let z = z0 + spazio * 0.5; for (const [k, d] of pezzi) { DOVE[k] = z; PIENI.push([z - 0.1, z + d + 0.1, k === 'gelateria' ? 1.0 : k === 'fontana' ? Rf + 0.15 : 9]); z += d + spazio; } }
  const uno = l => l[Math.floor(r() * l.length)];
  const terra = [], bordi = [], terraR = [], bordiR = [], foglie = [], fiori = [];
  const fiore = (x, z, col) => {
    foglie.push({ x, z, y: 0.07, sx: 0.085, sy: 0.05, sz: 0.085, col: r() < 0.5 ? '#4f9a55' : '#62b063' });
    if (r() < 0.8) fiori.push({ x, z, y: 0.12 + r() * 0.03, sx: 0.055 + r() * 0.025, col });
  };
  const aiuola = (x, z, rx, rz = rx) => {   // tonda o ovale: il bordo di pietra, la terra, i fiori a cerchi di colori
    bordi.push({ x, z, y: 0.012, sx: rx + 0.07, sz: rz + 0.07, col: '#e9e2d3' }); terra.push({ x, z, y: 0.024, sx: rx, sz: rz, col: '#8b6a4c' });
    const k0 = Math.floor(r() * FIORI.length);
    for (let u = -rx + 0.1; u <= rx - 0.1; u += 0.15) for (let v = -rz + 0.1; v <= rz - 0.1; v += 0.15) {
      const du = u + (r() - 0.5) * 0.06, dv = v + (r() - 0.5) * 0.06, d = Math.hypot(du / (rx - 0.05), dv / (rz - 0.05));
      if (d <= 1) fiore(x + du, z + dv, FIORI[(k0 + Math.floor(d * 2.6)) % FIORI.length]);
    }
  };
  const aiuolaLunga = (x, z, w, d) => {   // lunga e stretta, a strisce di colori
    bordiR.push({ x, z, y: 0.012, sx: w + 0.14, sz: d + 0.14, col: '#e9e2d3' }); terraR.push({ x, z, y: 0.024, sx: w, sz: d, col: '#8b6a4c' });
    const k0 = Math.floor(r() * FIORI.length);
    for (let u = -w / 2 + 0.08; u <= w / 2 - 0.08; u += 0.15) for (let v = -d / 2 + 0.08; v <= d / 2 - 0.07; v += 0.15)
      fiore(x + u + (r() - 0.5) * 0.05, z + v + (r() - 0.5) * 0.05, FIORI[(k0 + Math.floor((u + w / 2) / 0.5)) % FIORI.length]);
  };
  const omino = (x, z, ry) => {   // chi si gusta il gelato
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; g.scale.setScalar(ALTO); AERO.add(g);
    mesh(new THREE.CylinderGeometry(0.075, 0.1, 0.3, 8), uno(VESTITI), { padre: g, y: 0.15 });
    mesh(new THREE.SphereGeometry(0.08, 10, 8), uno(PELLI), { padre: g, y: 0.38 });
    mesh(new THREE.ConeGeometry(0.03, 0.09, 8), '#e3b16e', { padre: g, x: 0.1, y: 0.29, z: 0.06 }).rotation.x = Math.PI;
    mesh(new THREE.SphereGeometry(0.036, 8, 6), uno(['#ef7fb1', '#a8e6c4', '#8b5a3c', '#fff3d6']), { padre: g, x: 0.1, y: 0.35, z: 0.06 });
  };

  if (B.fontana) {
    const fX = mx, fZ = DOVE.fontana + Rf + 0.2;
    const PIETRA = '#ebe4d6', ACQUA = '#8fd0e6';
    cil(Rf, Rf + 0.06, 0.32, 36, PIETRA, { x: fX, y: 0.16, z: fZ });
    am(new THREE.CircleGeometry(Rf - 0.1, 36), ACQUA, { x: fX, y: 0.325, z: fZ, ombra: false }).rotation.x = -Math.PI / 2;
    am(new THREE.TorusGeometry(Rf - 0.04, 0.06, 6, 36), PIETRA, { x: fX, y: 0.33, z: fZ }).rotation.x = Math.PI / 2;
    cil(0.15, 0.22, 0.62, 14, PIETRA, { x: fX, y: 0.6, z: fZ });
    cil(0.5, 0.26, 0.16, 22, PIETRA, { x: fX, y: 0.9, z: fZ });
    am(new THREE.CircleGeometry(0.44, 22), ACQUA, { x: fX, y: 0.985, z: fZ, ombra: false }).rotation.x = -Math.PI / 2;
    cil(0.05, 0.07, 0.18, 8, PIETRA, { x: fX, y: 1.06, z: fZ });
    const zamp = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 5), new THREE.MeshBasicMaterial({ color: '#e6f7fd' }), 48);
    zamp.frustumCulled = false; AERO.add(zamp);
    const cerchi = [0, 0.5].map(ph => {   // i cerchi che si allargano sull'acqua
      const m = am(new THREE.RingGeometry(0.9, 1, 36), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.5, depthWrite: false }), { x: fX, y: 0.335, z: fZ, ombra: false });
      m.rotation.x = -Math.PI / 2; return { m, ph };
    });
    BELLO.fontana = { x: fX, z: fZ, R: Rf, zamp, cerchi };
  }

  // la gelateria, col cono gigante che gira sul tetto e due clienti davanti
  if (B.gelateria) {
    const gx = mx, gz = DOVE.gelateria + 0.75;
    const ROSA = '#f7d4e0', FRAGOLA = '#ef7fb1';
    box(1.15, 1.28, 0.8, ROSA, { x: gx, y: 0.64, z: gz });
    box(0.86, 0.42, 0.02, C.sala, { x: gx, y: 0.98, z: gz + 0.405, ombra: false });   // la finestra
    box(1.0, 0.05, 0.22, C.bianco, { x: gx, y: 0.78, z: gz + 0.48 });                 // il banco
    for (let i = 0; i < 6; i++) box(1.3 / 6, 0.035, 0.46, i % 2 ? C.bianco : FRAGOLA, { x: gx - 0.65 + (i + 0.5) * 1.3 / 6, y: 1.3, z: gz + 0.55 }).rotation.x = 0.38;   // la tenda a strisce
    box(1.25, 0.08, 0.9, C.bianco, { x: gx, y: 1.32, z: gz });
    const cono = new THREE.Group(); cono.position.set(gx, 1.36, gz); AERO.add(cono);
    mesh(new THREE.ConeGeometry(0.19, 0.55, 14), '#e3b16e', { padre: cono, y: 0.28 }).rotation.x = Math.PI;
    mesh(new THREE.SphereGeometry(0.21, 14, 10), FRAGOLA, { padre: cono, y: 0.6 });
    mesh(new THREE.SphereGeometry(0.17, 14, 10), '#a8e6c4', { padre: cono, y: 0.83 });
    mesh(new THREE.SphereGeometry(0.05, 8, 6), '#d63b3b', { padre: cono, y: 1.01 });
    BELLO.cono = cono;
    omino(gx - 0.4, gz + 0.98, 0.5); omino(gx + 0.38, gz + 1.08, -0.7);
  }

  // le aiuole, dove resta posto (al più dieci)
  if (B.aiuole) {
    let n = 0;
    for (let z = z0 + 0.8; z < z1 - 0.6 && n < 10; z += 1.55) for (let x = x0 + 0.75; x <= x1 - 0.65 && n < 10; x += Math.max(1.55, (lx - 1.4) / Math.max(1, Math.floor((lx - 1.4) / 1.55)))) {
      if (PIENI.some(([a, b, m]) => z + 0.6 > a && z - 0.6 < b && Math.abs(x - mx) < m + 0.65)) continue;
      aiuola(x, z, 0.62 + r() * 0.1, 0.58 + r() * 0.1); n++;
    }
    if (n < 3) aiuolaLunga(mx, z1 - 0.35, lx - 0.8, 0.5);
  }

  // dietro, verso la recinzione: le bandiere coi colori degli aeroplanini
  if (B.bandiere) {
    const n = clamp(Math.floor((lx - 0.7) / 0.95) + 1, 2, 4), cols = [C.pippo, C.lilla, C.bruno, C.gigia];
    for (let i = 0; i < n; i++) {
      const px = mx - 0.3 + (i - (n - 1) / 2) * 0.95, pz = DOVE.bandiere + 0.4;
      cil(0.028, 0.034, 2.1, 6, C.palo, { x: px, y: 1.05, z: pz });
      am(new THREE.SphereGeometry(0.05, 10, 8), C.oro, { x: px, y: 2.13, z: pz });
      const geo = new THREE.PlaneGeometry(0.62, 0.4, 10, 2); geo.translate(0.31, 0, 0);
      am(geo, new THREE.MeshLambertMaterial({ color: cols[i], side: THREE.DoubleSide }), { x: px + 0.03, y: 1.86, z: pz });
      BELLO.bandiere.push({ geo, base: Float32Array.from(geo.attributes.position.array), ph: i * 1.7 });
    }
  }

  // le lucine: sotto il bordo del tetto del terminal festoni che pendono un poco; sulla torre un giro sotto il tetto,
  // un alberello di fili dalla cima dell'antenna e la stella. Quattro colori che si accendono a turno (aggiornaBelli)
  if (B.lucine) {
    const COL = ['#ff5a5a', '#ffd84d', '#6fe07f', '#5ab0ff'], gruppi = COL.map(() => []);
    let k = 0; const metti = (x, y, z, sx) => gruppi[k++ % 4].push({ x, y, z, sx });
    const a0 = t0 - 0.22, a1 = t1 + 0.22, nf = Math.max(1, Math.round((a1 - a0) / 1.25)), lf = (a1 - a0) / nf;
    for (let i = 0; i < nf; i++) for (let j = 0; j < 6; j++) { const u = (j + 0.5) / 6; metti(a0 + (i + u) * lf, h - 0.04 - 0.6 * u * (1 - u), -6.0, 0.056); }
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; metti(tx + Math.cos(a) * 1.04, th + 0.57, tz + Math.sin(a) * 1.04, 0.06); }
    for (let i = 0; i < 6; i++) { const a = (i + 0.5) / 6 * Math.PI * 2; for (let j = 1; j <= 4; j++) { const u = j / 5; metti(tx + Math.cos(a) * 0.86 * u, th + 1.42 - 0.66 * u, tz + Math.sin(a) * 0.86 * u, 0.05); } }
    const geo = new THREE.SphereGeometry(1, 8, 6);
    gruppi.forEach((g, i) => { const m = inSerie(geo, g.map(p => ({ ...p, col: COL[i] })), { ombra: false, luce: true }); if (m) BELLO.lucine.push(m); });
    const stella = new THREE.Shape();
    for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 0.075 : 0.17; stella[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr); }
    am(new THREE.ShapeGeometry(stella), new THREE.MeshBasicMaterial({ color: '#ffd84d', side: THREE.DoubleSide }), { x: tx, y: th + 1.6, z: tz, ombra: false });
  }

  // tutte le aiuole in pochi pezzi in serie
  const disco = new THREE.CircleGeometry(1, 24); disco.rotateX(-Math.PI / 2);
  const piano = new THREE.PlaneGeometry(1, 1); piano.rotateX(-Math.PI / 2);
  inSerie(disco, bordi, { ombra: false }); inSerie(disco, terra, { ombra: false });
  inSerie(piano, bordiR, { ombra: false }); inSerie(piano, terraR, { ombra: false });
  inSerie(new THREE.SphereGeometry(1, 7, 5), foglie, { ombra: false }); inSerie(new THREE.SphereGeometry(1, 8, 6), fiori, { ombra: false });
  aggiornaBelli(0);   // (le gocce al loro posto prima del primo disegno)
}
function aggiornaBelli(dt) {
  const t = (BELLO.t += dt);
  for (const b of BELLO.bandiere) {   // l'onda corre dall'asta verso il fondo, più ampia in fondo
    const p = b.geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = b.base[i * 3]; p.setZ(i, Math.sin(t * 5.5 - x * 7 + b.ph) * 0.075 * x / 0.62); }
    p.needsUpdate = true; b.geo.computeVertexNormals();
  }
  const F = BELLO.fontana;
  if (F) {   // lo zampillo in mezzo ricade nella vaschetta; otto archi dalla vaschetta alla vasca grande
    let i = 0; const metti = (a, rr, y, s) => { oB.position.set(F.x + Math.cos(a) * rr, y, F.z + Math.sin(a) * rr); oB.scale.setScalar(s); oB.updateMatrix(); F.zamp.setMatrixAt(i++, oB.matrix); };
    for (let k = 0; k < 16; k++) { const s = (t * 0.9 + k / 16) % 1; metti(k * 2.4, 0.38 * s, 1.15 + 2.48 * s * (1 - s) - 0.16 * s, 0.045); }
    for (let j = 0; j < 8; j++) for (let d = 0; d < 4; d++) { const s = (t * 0.75 + d / 4 + j * 0.13) % 1; metti(j * Math.PI / 4, 0.48 + (F.R - 0.8) * s, 0.96 + 1.12 * s * (1 - s) - 0.63 * s, 0.04); }
    F.zamp.instanceMatrix.needsUpdate = true;
    for (const c of F.cerchi) { const u = (t * 0.45 + c.ph) % 1; c.m.scale.setScalar(0.45 + (F.R - 0.6) * u); c.m.material.opacity = 0.5 * (1 - u); }
  }
  BELLO.lucine.forEach((m, g) => { const c = 0.5 + 0.5 * Math.cos(t * 3.4 - g * Math.PI / 2); m.material.color.setScalar(0.32 + 0.68 * c * c); });
  if (BELLO.cono) BELLO.cono.rotation.y = t * 0.9;
}
function aggiornaOfficine(dt) {
  for (const id in OFFICINE) {
    const o = OFFICINE[id], a = OCC[id], lavora = !!(a && a.serv && a.serv.st === id && a.serv.k === 'officina');
    o.att = clamp(o.att + (lavora ? dt : -dt) * 1.3, 0, 1); o.t += dt;
    const s = o.att * o.att * (3 - 2 * o.att), cammina = o.att > 0 && o.att < 1;
    o.cassetta.visible = o.att > 0.55;
    o.m.forEach((m, i) => {
      m.g.visible = o.att > 0.02; if (!m.g.visible) return;
      const casa = [o.x + (i ? 0.7 : -0.7), o.z - 4.0], lav = i ? [o.x + 1.45, o.z + 2.2] : [o.x - 1.8, o.z + 1.4];
      m.g.position.set(casa[0] + (lav[0] - casa[0]) * s, cammina ? Math.abs(Math.sin(o.t * 11 + i)) * 0.05 : 0, casa[1] + (lav[1] - casa[1]) * s);
      const verso = lavora ? 1 : -1;
      m.g.rotation.y = cammina ? Math.atan2((lav[0] - casa[0]) * verso, (lav[1] - casa[1]) * verso) : (i ? -Math.PI / 2 : Math.PI / 2);
      m.braccio.rotation.x = cammina ? 0.2 : -0.5 + Math.sin(o.t * (i ? 7 : 10) + i) * 0.6;   // al lavoro: batte con la chiave
    });
    if (o.att >= 1 && (o.scintille -= dt) <= 0) {   // le scintille dalla chiave inglese
      o.scintille = 0.22 + casoV() * 0.3;
      const m = o.m[casoV() < 0.5 ? 0 : 1], p = m.braccio.localToWorld(V(0, 0.06, 0.22));
      goccia(MAT_LUCE, p, V((casoV() - 0.5) * 0.9, 0.8 + casoV() * 0.7, (casoV() - 0.5) * 0.9), 0.35, 0.02, 0.055, 3);
    }
  }
}

/* ---------------- percorsi: strade con le curve arrotondate e la velocità che cambia ---------------- */
function arrotonda(wps) {
  const P = wps.map(w => w.p), out = [P[0].clone()];
  for (let i = 1; i < P.length - 1; i++) {
    const a = P[i - 1], b = P[i], c = P[i + 1], r = wps[i].r || 0;
    const u = b.clone().sub(a), w = c.clone().sub(b), lu = u.length(), lw = w.length();
    const rr = Math.min(r, lu * 0.5, lw * 0.5);
    if (rr < 0.01 || lu < 1e-6 || lw < 1e-6) { out.push(b.clone()); continue; }
    u.divideScalar(lu); w.divideScalar(lw);
    if (u.dot(w) > 0.9999) { out.push(b.clone()); continue; }
    const p1 = b.clone().addScaledVector(u, -rr), p2 = b.clone().addScaledVector(w, rr);
    for (let k = 0; k <= 12; k++) { const t = k / 12, m = 1 - t; out.push(new THREE.Vector3().addScaledVector(p1, m * m).addScaledVector(b, 2 * m * t).addScaledVector(p2, t * t)); }
  }
  out.push(P[P.length - 1].clone());
  return out.filter((p, i) => i === 0 || p.distanceToSquared(out[i - 1]) > 1e-8);
}
class Percorso {
  /* wps: [{p: punto, v: velocità in quel punto, r: raggio della curva, ev: evento}] */
  constructor(wps) {
    this.pts = arrotonda(wps); this.cum = [0];
    for (let i = 1; i < this.pts.length; i++) this.cum.push(this.cum[i - 1] + this.pts[i].distanceTo(this.pts[i - 1]));
    this.L = this.cum[this.cum.length - 1];
    this.kf = wps.map((w, i) => ({ s: i === 0 ? 0 : i === wps.length - 1 ? this.L : this.vicino(w.p), v: w.v, ev: w.ev }));
    for (let i = 1; i < this.kf.length; i++) if (this.kf[i].s < this.kf[i - 1].s) this.kf[i].s = this.kf[i - 1].s;
    this.s = 0;
  }
  vicino(p) { let b = 0, bd = Infinity; for (let i = 0; i < this.pts.length; i++) { const d = this.pts[i].distanceToSquared(p); if (d < bd) { bd = d; b = i; } } return this.cum[b]; }
  vel(s) {
    const k = this.kf;
    for (let i = 0; i < k.length - 1; i++) if (s <= k[i + 1].s) { const L = k[i + 1].s - k[i].s; const f = L > 1e-6 ? (s - k[i].s) / L : 1; return k[i].v + (k[i + 1].v - k[i].v) * clamp(f, 0, 1); }
    return k[k.length - 1].v;
  }
  punto(s, pos, dir) {
    const c = this.cum; let i = 0; while (i < c.length - 2 && c[i + 1] < s) i++;
    const L = c[i + 1] - c[i], f = L > 1e-9 ? clamp((s - c[i]) / L, 0, 1) : 0;
    pos.lerpVectors(this.pts[i], this.pts[i + 1], f); dir.subVectors(this.pts[i + 1], this.pts[i]);
  }
  tempo(s1) { let t = 0; const n = 30, d = (s1 - this.s) / n; if (d <= 0) return 0; for (let i = 0; i < n; i++) t += d / Math.max(this.vel(this.s + d * (i + 0.5)), 0.3); return t; }   // fra quanto arriva al punto s1
  avanza(dt, eventi) {
    const s0 = this.s; this.s = Math.min(this.L, this.s + Math.max(this.vel(this.s), 0.3) * dt);
    for (const k of this.kf) if (k.ev && k.s > s0 && k.s <= this.s) eventi(k.ev);
    return this.s >= this.L;
  }
}
const punto = n => V(NODI[n][0], 0, NODI[n][1]);
/* aggiunge una piccola partenza e una frenata dolce ai percorsi a terra */
function conRampe(wps, vMax = 2.3, partenza = true) {
  const out = [...wps];
  if (partenza && out.length >= 2) { const a = out[0].p, b = out[1].p, d = b.clone().sub(a); if (d.length() > 2) out.splice(1, 0, { p: a.clone().addScaledVector(d.normalize(), 0.9), v: vMax }); out[0] = { ...out[0], v: 0.8 }; }
  const n = out.length;
  if (n >= 2 && out[n - 1].v <= 0.5) { const a = out[n - 2].p, b = out[n - 1].p, d = b.clone().sub(a); if (d.length() > 2.6) out.splice(n - 1, 0, { p: b.clone().addScaledVector(d.normalize(), -1.4), v: vMax }); }
  return out;
}


/* ---------------- fumetto ---------------- */
const strato = document.getElementById('strato');
const ICONE = {
  scendi: '<svg viewBox="0 0 24 24"><circle cx="9" cy="6.5" r="3" fill="#2b2a28"/><rect x="5" y="10.5" width="8" height="10" rx="3.6" fill="#2b2a28"/><path d="M18 5v11.5M14.8 13.4 18 16.6l3.2-3.2" stroke="#e0606f" stroke-width="2.3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  sali: '<svg viewBox="0 0 24 24"><circle cx="9" cy="6.5" r="3" fill="#2b2a28"/><rect x="5" y="10.5" width="8" height="10" rx="3.6" fill="#2b2a28"/><path d="M18 17.5V6M14.8 9.2 18 6l3.2 3.2" stroke="#3a9c74" stroke-width="2.3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  // (27/12 sera) la pompa rossa, come l'insegna e la sua zona (prima una goccia azzurra: sembrava acqua, si confondeva col lavaggio)
  pieno: '<svg viewBox="0 0 24 24"><path d="M5.5 3h7a1.8 1.8 0 0 1 1.8 1.8V21H3.700V4.800A1.8 1.8 0 0 1 5.500 3z" fill="#e0483c"/><rect x="5.900" y="5.300" width="6.200" height="4.600" rx=".9" fill="#fff"/><path d="M14.500 10.500h1.300a1.4 1.4 0 0 1 1.400 1.400v4.200a1.7 1.7 0 0 0 3.400 0V8.600L17.400 5.400" fill="none" stroke="#e0483c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  lavaggio: '<svg viewBox="0 0 24 24"><circle cx="9" cy="14.2" r="5.8" fill="#7fcbec"/><circle cx="16.6" cy="8" r="4.1" fill="#b3e2f7"/><circle cx="17.6" cy="16.8" r="2.6" fill="#7fcbec"/><path d="M6.2 12a3.4 3.4 0 0 1 2.6-1.8M14.6 6.6a2.1 2.1 0 0 1 1.6-1" stroke="#fff" stroke-width="1.5" fill="none" stroke-linecap="round"/></svg>',
  officina: '<svg viewBox="0 0 24 24"><path d="M14.7 6.3a4.2 4.2 0 0 0-5.5 5.5L3.4 17.6a1.6 1.6 0 0 0 0 2.3l.7.7a1.6 1.6 0 0 0 2.3 0l5.8-5.8a4.2 4.2 0 0 0 5.5-5.5l-2.6 2.6-2.4-.6-.6-2.4z" fill="#6a4cb8"/></svg>'
};
// l'aereo visto dall'alto: inclinato in giù per atterrare, in su per partire, sopra la riga della pista
const SAGOMA = '<path d="M3.6 10.9h16.6a1.4 1.1 0 0 1 0 2.2H3.6z" fill="#5d6b78"/><path d="M9.6 11 6.6 3.6h2.3L14 11zM9.6 13l-3 7.4h2.3L14 13zM4.4 11 3 7.6h1.5L6.9 11zM4.4 13 3 16.4h1.5L6.9 13z" fill="#5d6b78"/>';
ICONE.pista = `<svg viewBox="0 0 24 24"><path d="M2.5 21h19" stroke="#8d9096" stroke-width="2.2" stroke-linecap="round"/><g transform="translate(12 10.5) rotate(28) scale(.78) translate(-12 -12)">${SAGOMA}</g></svg>`;
ICONE.decollo = `<svg viewBox="0 0 24 24"><path d="M2.5 21h19" stroke="#8d9096" stroke-width="2.2" stroke-linecap="round"/><g transform="translate(12 10.5) rotate(-28) scale(.78) translate(-12 -12)">${SAGOMA}</g></svg>`;
ICONE.sosta = '<svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="17" height="17" rx="4.5" fill="#3b6fd4"/><path d="M9.6 17V7.2h3.3a3 3 0 0 1 0 6H9.6" stroke="#fff" stroke-width="2.3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
// per Bruno, il cargo: al posto dei passeggeri scendono e salgono i pacchi
const PACCO = '<rect x="3.5" y="9" width="10" height="10.5" rx="1.6" fill="#c99a62"/><path d="M3.5 13.2h10M8.5 9v10.5" stroke="#9a7344" stroke-width="1.4"/>';
ICONE.scendiMerci = `<svg viewBox="0 0 24 24">${PACCO}<path d="M18 5v11.5M14.8 13.4 18 16.6l3.2-3.2" stroke="#e0606f" stroke-width="2.3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
ICONE.saliMerci = `<svg viewBox="0 0 24 24">${PACCO}<path d="M18 17.5V6M14.8 9.2 18 6l3.2 3.2" stroke="#3a9c74" stroke-width="2.3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
// l'ordine dei servizi: PRIMA scendono i passeggeri; poi pieno e/o officina (come vuoi tu); PER ULTIMI salgono i nuovi
const ORDINE = ['scendi', 'pieno', 'officina', 'lavaggio', 'sali'];
const RABBIA = {
  faccia: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#e5483a"/><path d="M5.600 7.300l4.600 2.300M18.400 7.300l-4.600 2.300" stroke="#fff" stroke-width="2.200" stroke-linecap="round"/><circle cx="8.700" cy="11.800" r="1.500" fill="#fff"/><circle cx="15.300" cy="11.800" r="1.500" fill="#fff"/><path d="M8 17.600q4-3.600 8 0" stroke="#fff" stroke-width="2.200" fill="none" stroke-linecap="round"/></svg>',
  tempo: '<svg viewBox="0 0 24 24"><path d="M9.500 2.200h5" stroke="#2b2a28" stroke-width="2.200" stroke-linecap="round"/><circle cx="12" cy="13.500" r="8.300" fill="#fff" stroke="#2b2a28" stroke-width="2"/><path d="M12 13.500V5.900a7.600 7.600 0 1 1-6.900 4.400z" fill="#e5483a"/><path d="M12 13.500V8.200" stroke="#2b2a28" stroke-width="2" stroke-linecap="round"/></svg>',
  croce: '<svg class="croce" viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M5 5l14 14M19 5L5 19" stroke="#e5483a" stroke-width="3.200" stroke-linecap="round"/></svg>'
};
const iconaDi = (k, a) => a.tipo.merci && (k === 'scendi' || k === 'sali') ? ICONE[k + 'Merci'] : ICONE[k];
function creaFumetto(a) {   // le icone delle tappe le mette (e le riordina) aggiornaFumetto
  const d = document.createElement('div'); d.className = 'fumetto'; d.aereo = a;   // toccare il fumetto vuol dire scegliere l'aereo
  const n = document.createElement('span'); n.className = 'nota'; n.textContent = '♪'; d.appendChild(n);
  // (27/12) quando la pazienza finisce il fumetto parla come gli altri, con le sue icone: la faccia arrabbiata, il tempo scaduto e la
  // tappa che non è arrivata, con la croce (prima c'era solo un segno rosso da fumetto giapponese: non si capiva)
  for (const [k, svg] of [['faccia', RABBIA.faccia], ['scaduto', RABBIA.tempo], ['manca', '']]) { const g = document.createElement('span'); g.className = 'segno ' + k; g.innerHTML = svg; d.appendChild(g); }
  const t = document.createElement('b'); t.className = 'targhetta'; t.textContent = a.nome; d.appendChild(t);   // il nome: quando arriva e quando è scelto
  strato.appendChild(d); return d;
}
const tintaTempo = p => (4 + 136 * clamp((p - 0.12) / 0.6, 0, 1)) / 360;   // la barretta della pazienza: dal verde al rosso

/* ---------------- lo stato del gioco ---------------- */
const SALVA = CHIAVE + 'giornata';
const G = { aerei: [], sel: null, partiti: 0, persi: 0, passeggeri: 0, pacchi: 0, t: 0, prossimo: 1.2, flash: 0, flashTesto: '',
  pausa: false, tocco: null, ultimoPerso: false, giorno: 1, arrivati: 0, fine: false, inizio: 0 };
const tmpP = V(0, 0, 0), tmpD = V(0, 0, 0), tmpE = V(0, 0, 0), tmpF = V(0, 0, 0);
// gate, pompa e officina si potranno ingrandire fino al livello 3: più livello, più svelti
const VELOCITA = [0, 1, 1.5, 2], VEL_POZZO = [1, 1.33, 1.8];   // (VEL_POZZO: quanto aiuta il pozzo dell'Oasi)
let V_TAXI = 3.3;   // velocità in rullaggio (su tre file un po' di più: costruisci)
let NUMERO = 0;       // ogni aereo ha il suo numero: a parità, passa chi è arrivato prima
// la pista: OCC[pista] = chi atterra (dall'avvicinamento fino a quando la lascia), RUNWAY[pista].via = chi sta decollando
// qualcuno occupa il nodo n, o ci sta andando, o sta per lasciarlo ma è ancora lì?
const nelNodo = (n, io) => G.aerei.find(o => o !== io && (o.nodo === n || o.mira === n || (o.tratto && !o.tratto.via && (o.stato === 'decolla' ? o.da2 : o.da) === n)));
const liberaPerAtterrare = p => !OCC[p] && !nelNodo('C' + RUNWAY[p].k) && !RUNWAY[p].via && !IMPR.niente.atterraggi();
function tempoAlTocco(o) {   // fra quanto tocca terra chi sta atterrando
  if (!o || o.stato !== 'atterra' || o.toccato) return 0;
  const k = o.p.kf.find(k => k.ev === 'tocca'); return k ? o.p.tempo(k.s) : 0;
}
const toccaTerra = P => P.xh + clamp(0.3 * (P.xr - P.xh), 6, 11);   // dove tocca chi atterra
function rincorsa(P, da) {   // dall'attesa in fondo al raccordo (H) al cielo
  // si stacca da terra in tempo per passare alto sopra il raccordo a est, dove può esserci un altro aereo
  const st = Math.max(P.xh + 10, Math.min(P.xh + 24, P.xe - 11.5));
  return [{ p: da, v: 1.8 }, { p: V(P.xh, 0, P.z), v: 2.2, r: 1.6, ev: 'pista' }, { p: V(P.xh + 3, 0, P.z), v: 3.6 },
    { p: V(st, 0, P.z), v: 8, r: 3, ev: 'stacca' }, { p: V(st + 10, 4.8, P.z), v: 9, r: 5 }, { p: V(st + 55, 16, P.z), v: 11 }];
}
// (31/12) quanto ci mette chi parte ad aver passato il punto dove gli altri toccano terra: dalla pista 3, che è più lontana, quasi dieci
// secondi. Prima erano otto per tutte, e ogni tanto chi atterrava sulla 3 finiva addosso a chi decollava
function tempoPerPartire(P) {
  if (!P.sgombera) { const q = new Percorso(rincorsa(P, punto('H'))), x = toccaTerra(P) + 5, i = q.pts.findIndex(p => p.x > x && Math.abs(p.z - P.z) < 0.5); P.sgombera = Math.max(8, q.tempo(q.cum[i < 0 ? q.cum.length - 1 : i]) + 0.5); }
  return P.sgombera;
}
// si può decollare se nessuno sta decollando e chi atterra è ancora lontano
const liberaPerDecollare = p => !IMPR.niente.decolli() && !RUNWAY[p].via && (!OCC[p] || tempoAlTocco(OCC[p]) > tempoPerPartire(RUNWAY[p]));
/* IL PIANO DI VIAGGIO (28/12: «talvolta alcuni aerei si fondono tra di loro… si piantano e si scontrano»). Prima di muoversi a terra ogni
   aereo sa dove sarà istante per istante, e confronta il suo viaggio con quello di tutti gli altri: parte al primo momento in cui non
   tocca nessuno fino in fondo. Così per strada non si ferma mai nessuno, e nessuno passa attraverso un altro (prima c'erano tante regole
   di precedenza, e quando due si bloccavano una valvola li faceva passare l'uno attraverso l'altro). Chi chiede prima parte prima, con
   un piccolo vantaggio a chi ha meno tappe da fare; chi viene dopo può infilarsi solo se non fa ritardare chi c'era prima */
const PASSO = 0.12;
function tabella(p) {   // dove passa, un punto ogni PASSO secondi
  if (p.tab) return p.tab;
  const X = [], Z = [], S = [], a = V(0, 0, 0), b = V(0, 0, 0);
  for (let s = 0; ; s = Math.min(p.L, s + Math.max(p.vel(s), 0.3) * PASSO)) { p.punto(s, a, b); X.push(a.x); Z.push(a.z); S.push(s); if (s >= p.L || S.length > 900) break; }
  return p.tab = { X, Z, S };
}
function quiInTabella(t, s) {   // a che punto della tabella è chi ha percorso s
  let lo = 0, hi = t.S.length - 1; if (s >= t.S[hi]) return hi;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (t.S[m] <= s) lo = m; else hi = m; }
  return lo + (s - t.S[lo]) / Math.max(1e-6, t.S[hi] - t.S[lo]);
}
// come si muoverà o da adesso: { t: la tabella, da: a che punto è, fra: quanti secondi prima di muoversi }; senza tabella resta dov'è
const fermoQui = o => ({ x: o.m.position.x, z: o.m.position.z, lung: o.lung, passi: 0 });
function previsione(o) {
  const mai = fermoQui(o);
  if (!o.p || !(o.stato === 'rulla' || o.stato === 'gira' || o.stato === 'decolla') || o.p.s >= o.p.L) return mai;
  const gira = o.stato === 'gira' && o.girata ? Math.abs(angolo(o.girata.h - o.m.rotation.y)) / 3.4 : 0;
  if (o.tratto && !o.tratto.via) return o.tratto.quando === undefined || o.tratto.quando === null ? mai : viaggio(o, o.p, Math.max(0, o.tratto.quando - G.t) + gira);
  return viaggio(o, o.p, gira);
}
function viaggio(o, p, fra) { const t = tabella(p), da = quiInTabella(t, p.s); return { t, da, fra: fra / PASSO, lung: o.lung, passi: fra / PASSO + t.S.length - 1 - da, x: 0, z: 0 }; }
function mossa(v, k, out) {   // dov'è al passo k; torna true se in quel momento si sta muovendo
  if (!v.t) { out.x = v.x; out.z = v.z; return false; }
  const n = v.t.X.length - 1, i = clamp(v.da + k - v.fra, v.da, n), a = Math.floor(i), b = Math.min(n, a + 1), f = i - a;
  out.x = v.t.X[a] + (v.t.X[b] - v.t.X[a]) * f; out.z = v.t.Z[a] + (v.t.Z[b] - v.t.Z[a]) * f; return k > v.fra && i < n;
}
const qA = { x: 0, z: 0 }, qB = { x: 0, z: 0 };
function siToccano(a, b) {   // due viaggi si toccano, da adesso alla fine? (chi è fermo al suo posto occupa meno: gli si può passare accanto)
  const m = (a.lung + b.lung) / 2, R1 = m + 0.35, R2 = m * 0.72, n = Math.ceil(Math.max(a.passi, b.passi)) + 1;
  for (let k = 0; k <= n; k++) {
    const va = mossa(a, k, qA), vb = mossa(b, k, qB); if (!va && !vb && k < n) continue;
    const dx = qA.x - qB.x, dz = qA.z - qB.z, d = dx * dx + dz * dz, R = va && vb ? R1 : R2;
    if (d >= R * R) continue;
    // già vicini adesso: va bene se si stanno allontanando
    if (k < 25) { mossa(a, k + 1, qA); mossa(b, k + 1, qB); const ex = qA.x - qB.x, ez = qA.z - qB.z; if (d > 4 && ex * ex + ez * ez > d + 1e-5 && k < 12) continue; }
    return true;
  }
  return false;
}
const aTerra = o => o.m.position.y < 0.3 && !o.inPista && o.stato !== 'atterra' && o.stato !== 'cerchio' && o.stato !== 'arriva';
let pianoT = -1;
function pianifica() {   // chi aspetta di partire: in ordine, ognuno prende il primo momento buono
  if (G.t < pianoT + 0.15 && G.t >= pianoT) return; pianoT = G.t;
  const fila = G.aerei.filter(a => a.tratto && !a.tratto.via && (a.stato === 'rulla' || a.stato === 'decolla') && (a.tratto.promesso || !IMPR.niente.strade()));   // (mentre passa il robot parte solo chi l'aveva promesso)
  if (!fila.length) return;
  const punti = a => { const o = OCC[a.stato === 'decolla' ? a.da2 : a.da]; return a.tratto.chiesto + 2 * a.restano() - (o && o !== a && o.da && 'RCW'.includes(o.da[0]) ? 12 : 0) - (a.da2 === 'K' ? 30 : 0); };
  for (const a of fila) { if (!a.tratto.promesso) a.tratto.quando = null; a.punti = punti(a); }
  fila.sort((a, b) => a.punti - b.punti || a.id - b.id);
  for (const a of fila) if (a.stato === 'decolla' && !a.tratto.promesso) {   // davanti se la coda è vuota, se no dietro
    const n = !nelNodo('H', a) && !nelNodo('K', a) ? 'H' : 'K'; if (n !== a.verso) a.versoFila(n);
  }
  const altri = new Map(), daFare = fila.filter(a => !a.tratto.promesso); for (const o of G.aerei) if (aTerra(o)) altri.set(o, previsione(o));
  for (let giro = 0; giro < 2; giro++) for (const a of daFare) {
    if (a.tratto.quando !== null) continue;
    for (let d = 0; d <= 22; d += d < 4 ? 0.3 : 0.6) {
      const v = viaggio(a, a.p, d); let ok = true; a.perChi = null;
      for (const [o, w] of altri) if (o !== a && siToccano(v, w)) { ok = false; a.perChi = o; break; }
      if (ok) { a.tratto.quando = G.t + d; altri.set(a, v); break; }
    }
  }
  // chi è sulla pista e per adesso non può andare al suo posto aspetta sul raccordo: la pista serve a chi deve decollare
  for (const a of fila) {
    const da = a.stato === 'decolla' ? a.da2 : a.da; if (a.tratto.quando !== null || !da || da[0] !== 'R' || G.t - a.tratto.chiesto < 1) continue;
    const st = a.dest; if (a.cambio) { if (OCC[a.cambio] === a) OCC[a.cambio] = null; a.cambio = null; }
    a.nodo = da; if (!a.lasciaLaPista()) { a.nodo = null; continue; }
    if (st && STAZ[st]) { if (OCC[st] === a) OCC[st] = null; if (!a.perso && a.coda[0] !== st) a.coda.unshift(st); }
    return;
  }
  // si parte. Se il viaggio conta sul fatto che un altro nel frattempo se ne vada, quello non può più rimandare: è una promessa
  const mira = a => { if (a.stato === 'decolla') a.mira = a.verso; }, via = fila.filter(a => a.tratto.quando !== null && a.tratto.quando <= G.t + 1e-6), conta = via.slice();
  for (let i = 0; i < conta.length; i++) {
    const v = altri.get(conta[i]);
    for (const b of fila) if (!conta.includes(b) && b.tratto.quando !== null && siToccano(v, fermoQui(b))) { b.tratto.promesso = true; mira(b); conta.push(b); }
  }
  for (const a of via) { a.tratto.via = true; a.tratto.chiesto = -1; mira(a); }
}

/* GLI SCAMBI (28/12: «quando due aerei sono indecisi perché si devono scambiare il posto»). Se in un giro di aerei ognuno aspetta il posto
   del successivo, nessuno si muoverà mai: uno si fa da parte (in un posto libero, o per un momento sulla via) e gli altri passano */
let SCAMBI = [];   // quelli in corso
function aspettaChi(a) {   // chi deve spostarsi perché a possa andare avanti? (null: nessuno, o sta già per farlo da solo)
  if (a.perso && a.stato !== 'decolla' && !a.inAttesaPista) return null;
  if (a.inAttesaPista || a.inFila || a.stato === 'decolla') return null;   // la coda per decollare si scioglie da sola: la pista si libera sempre
  if (a.stato !== 'fermo' || !a.aspettaPosto || a.inPausa()) return null;
  const o = OCC[a.aspettaPosto]; return o && o.m && G.aerei.includes(o) && o !== a ? o : null;
}
function scambi() {
  SCAMBI = SCAMBI.filter(({ chi, meta, dove, t }) => G.aerei.includes(chi) && chi.dest !== meta && !chi.finito && !chi.perso && G.t - t < 45
    && !(chi.stato === 'fermo' && chi.nodo === dove && chi.coda[0] !== meta));   // (l'ultimo caso: hai cambiato idea tu)
  // chi si è fatto da parte sulla via non ci resta: se il suo posto non si libera va nel primo posto libero
  for (const a of G.aerei) if (a.stato === 'fermo' && a.nodo && 'JTU'.includes(a.nodo[0]) && !SCAMBI.some(S => S.chi === a)) { const s = postiLiberi(a)[0]; if (s) { a.vai(s); return; } }
  if (G.t < (G.guardaScambi || 0)) return; G.guardaScambi = G.t + 0.4;
  for (const a of G.aerei) {
    const giro = [a]; let o = a;
    while (giro.length < 9 && (o = aspettaChi(o)) && !giro.includes(o)) giro.push(o);
    if (!o || o !== a) { a.inGiro = 0; continue; }
    if (!a.inGiro) { a.inGiro = G.t; continue; }
    if (G.t - a.inGiro > 0.6 && !SCAMBI.some(S => S.membri.some(x => giro.includes(x))) && faiSpazio(giro)) return;
  }
}
const postiLiberi = a => Object.keys(STAZ).filter(s => !OCC[s] && !G.aerei.some(o => o !== a && o.inPiazzola(s))).sort((x, y) => eSosta(y) - eSosta(x));
function faiSpazio(giro) {   // ognuno del giro aspetta il posto del successivo: uno si sposta
  const n = giro.length, puo = giro.map((a, i) => ({ a, i })).filter(({ a }) => a.stato === 'fermo' && !a.inAttesaPista && a.aspettaPosto);
  const vai = (a, dove) => {
    SCAMBI.push({ chi: a, dove, meta: a.coda[0], posti: giro.map(x => x.nodo), membri: giro.slice(), t: G.t }); a.aspettaPosto = null; a.vai(dove); G.scambi = (G.scambi || 0) + 1;
    const b = giro.find(x => x !== a); flash(a.nome + tr(' lascia il posto a ', ' makes room for ') + b.nome); for (const x of giro) x.inGiro = 0; return true;
  };
  for (const { a } of puo) { const s = postiLiberi(a)[0]; if (s) return vai(a, s); }
  // nessun posto libero: aspetta sulla via, in un punto dove non dà fastidio ai viaggi degli altri del giro
  const passa = (da, a, w, l) => { const P = strada(da, a).map(punto); let m = Infinity; for (let i = 1; i < P.length; i++) { const A = P[i - 1], B = P[i], dx = B.x - A.x, dz = B.z - A.z, L = dx * dx + dz * dz, f = L ? clamp(((w[0] - A.x) * dx + (w[1] - A.z) * dz) / L, 0, 1) : 0; m = Math.min(m, Math.hypot(A.x + dx * f - w[0], A.z + dz * f - w[1])); } return m > l; };
  let meglio = null;
  for (const { a, i } of puo) for (const k in NODI) {
    if (!'JTU'.includes(k[0]) || k === 'J' + a.nodo || nelNodo(k, a) || SCAMBI.some(S => !STAZ[S.dove])) continue;   // (sulla via uno solo per volta)
    const w = NODI[k]; let ok = true;
    for (let j = 0; j < n && ok; j++) if (j !== i) { const x = giro[j], y = giro[(j + 1) % n]; const da = x.nodo, verso = x.inAttesaPista ? null : x.stato === 'decolla' ? 'H' : y.nodo; if (verso && !passa(x.da2 && x.stato === 'decolla' ? x.da2 : da, verso, w, (a.lung + x.lung) / 2 * 0.95)) ok = false; }
    if (!ok) continue;
    const lun = strada(a.nodo, k).length + strada(k, a.coda[0]).length + Math.hypot(w[0] - NODI[a.nodo][0], w[1] - NODI[a.nodo][1]) / 10;
    if (!meglio || lun < meglio.lun) meglio = { a, k, lun };
  }
  return meglio ? vai(meglio.a, meglio.k) : false;
}

/* la via di rullaggio è come un binario: prima di partire si guarda il tratto che serve.
   (25/12 sera) Su tre file le vie sono due, e il tratto è fatto di pezzi: uno per ogni via che si percorre (z, da xa a xb).
   Chi attraversa soltanto una via, scendendo o salendo per un raccordo, non la prenota: lì ci si mette in fila */
function trattoDi(nodi, verso) {
  const pezzi = pezziDi(nodi);
  return { pezzi, via: false, chiesto: G.t, verso, sFine: Infinity };
}
// i pezzi di via di un percorso; inizio = { x, z }: è già su quella via (cambia strada a metà), il primo pezzo parte da lì
function pezziDi(nodi, inizio) {
  const pezzi = [];
  nodi.forEach((n, i) => {
    const [x, z] = NODI[n]; if (!VIE.includes(z)) return;
    const q = pezzi[pezzi.length - 1];
    if (q && q.z === z && q.i === i - 1) { q.xb = x; q.nb = n; q.i = i; } else pezzi.push({ z, xa: x, xb: x, na: n, nb: n, i });
  });
  const primo = inizio && pezzi.length && pezzi[0].z === inizio.z ? pezzi[0] : null;
  if (primo) primo.xa = inizio.x;
  return pezzi.filter(q => q === primo || Math.abs(q.xb - q.xa) > 0.05)
    .map(q => ({ z: q.z, xa: q.xa, xb: q.xb, na: q.na, nb: q.nb, dir: Math.abs(q.xb - q.xa) < 0.05 ? 0 : Math.sign(q.xb - q.xa), sIn: 0, sFine: Infinity, primo: q === primo }));
}
// la pazienza (1 = piena): cala piano mentre lavora o si muove, in fretta quando aspetta te, ancora di più se il posto
// è occupato; in una piazzola di sosta cala più piano
// (25/12 sera) arrivo: chi arriva a un gate, a una pompa, in officina o al lavaggio già un po' spazientito ritrova un pochino di pazienza
// (27/12: il 20% invece del 10%, e vale anche quando arriva in una piazzola di sosta)
const PAZ = { lavoro: 400, premio: 0.08, occupato: 1.6, sosta: 0.6, arrivo: 0.2 };

function possibili(b) {   // cosa si può fare adesso, rispettando l'ordine
  if (b.scendi) return ['scendi'];
  const mezzo = ['pieno', 'officina', 'lavaggio'].filter(k => b[k]);
  if (mezzo.length) return mezzo;
  return b.sali ? ['sali'] : [];
}
function faiServizi(st, b) {   // cosa farà in quel posto (al gate: scendono e, se non serve altro, salgono subito)
  const fatti = [];
  for (;;) { const ora = possibili(b), k = STAZ[st].bisogni.find(x => b[x] && ora.includes(x)); if (!k) break; b[k] = false; fatti.push(k); }
  return fatti;
}
// va bene st come tappa dopo «prima», con questi bisogni? (le piazzole di sosta sì, ma non due di fila
// e non quando dopo non resta più niente da fare)
function adatto(st, b, prima) {
  if (!STAZ[st] || st === prima) return false;
  const ora = possibili(b);
  return eSosta(st) ? !eSosta(prima) && ora.length > 0 : STAZ[st].bisogni.some(k => b[k] && ora.includes(k));
}
// c'è un aereo a terra proprio sopra quel posto?
function sopra(a, b) {
  const p = a.m.position; if (p.y > 0.3) return false;
  if (STAZ[b]) return Math.hypot(p.x - STAZ[b].x, p.z - STAZ[b].z) < 4.4;
  return !!RUNWAY[b] && Math.abs(p.z - RUNWAY[b].z) < 2.6;
}
let ultimaCombinazione = '';
// (31/12) i balzi dell'atterraggio sulla Luna: quanto dura e quanto è alto ognuno; altoBalzo: l'altezza al momento t, meno di 0 quando sono finiti
const BALZI = [[0.95, 0.56], [0.7, 0.3], [0.45, 0.12]];
function altoBalzo(t) { for (const [d, h] of BALZI) { if (t < d) return h * 4 * (t / d) * (1 - t / d); t -= d; } return -1; }
function bisogniACaso() {   // pieno, officina e lavaggio a caso, ma mai la stessa combinazione due volte di fila
  const conLavaggio = (giornata(G.giorno).lavaggi || 0) > 0;
  for (let i = 0; ; i++) {
    const pieno = caso() < 0.6, officina = caso() < 0.4, lavaggio = conLavaggio && caso() < 0.35, k = `${pieno}${officina}${lavaggio}`;
    if (k !== ultimaCombinazione || i >= 3) { ultimaCombinazione = k; return { pieno, officina, lavaggio }; }
  }
}


class Aereo {
  constructor(tipo, rip = null) {   // rip: l'aereo com'era nella partita salvata
    this.tipo = tipo; this.nome = rip ? rip.nome || tipo.nome : nuovoNome(tipo); this.scala = tipo.scala; this.id = ++NUMERO; this.tratto = null; this.bloccatoDa = null;
    this.m = creaAereo(tipo); this.u = this.m.userData;
    this.trav = rip ? (TRAVESTIMENTI[rip.trav] || TRAVESTIMENTI[0]) : nuovoTravestimento(); this.vest = vesti(this.u.faccia, this.trav);   // prima di ingrandirlo
    this.m.scale.setScalar(this.scala); scena.add(this.m);
    this.lung = this.u.lung * this.scala; this.nato = rip ? -99 : G.t;
    this.altFum = Math.max(2.7, (this.u.faccia.Y + this.u.faccia.R + this.vest.alto + 0.4) * this.scala);
    this.u.colpo.userData.aereo = this; PICK.push(this.u.colpo);
    this.b = rip ? { ...rip.b } : { scendi: true, sali: true, ...(TEST && Q.has('tutto') ? { pieno: true, officina: true, lavaggio: (giornata(G.giorno).lavaggi || 0) > 0 } : bisogniACaso()) };
    if (!rip) { for (const k of tipo.sempre || []) this.b[k] = true; for (const k of tipo.mai || []) this.b[k] = false; }
    if (rip) this.smemora = rip.smemora; else if (tipo.smemorato && caso() < 0.5) { const v = ['pieno', 'officina'].filter(k => !this.b[k]); if (v.length) this.smemora = unoDi(v); }   // (Cosmo: quello che per ora non si ricorda)
    const [p0, p1] = tipo.posti; this.pass = rip ? rip.pass : p0 + Math.floor(caso() * (p1 - p0 + 1));
    this.coda = []; this.dest = null; this.cambio = null; this.da = null; this.rotta = []; this.paz = 1; this.umore = ''; this.perso = false; this.finito = false; this.aspettaPosto = null; this.sbuffo = 0; this.parcheggio = null; this.riposa = 0;
    this.nodo = null; this.serv = null; this.t = 0; this.giri = 1.3; this.rollio = 0; this.fermoDa = 0;
    this.battito = 0; this.prossimoBattito = 1 + caso() * 3; this.rimb = 0; this.balzo = 0; this.scavalca = 0; this.no = 0; this.toccato = false; this.inPista = false;
    this.timbro = tipo.voce * (0.96 + caso() * 0.08); this.zitto = 0; this.canzone = 0.6;   // ogni aereo ha la voce un filo diversa
    this.pistaVoluta = rip && RUNWAY[rip.pistaVoluta] ? rip.pistaVoluta : null;   // la pista da cui vuoi che parta (se l'hai scelta)
    if (rip) { this.paz = rip.paz; this.finito = !!rip.finito; if (rip.timbro) this.timbro = rip.timbro; }
    this.fum = creaFumetto(this);
    if (this.finito) this.fum.classList.add('felice');
    if (rip && rip.ospite) { this.ospite = true; IMPR.coccarda(this); }
    this.sporca(this.b.lavaggio ? 1 : 0);
    this.aggiornaFumetto(); this.cambiaUmore();
    if (rip) { this.ripristina(rip); return; }
    // entra da un punto a caso del bordo dello schermo e si mette nel cerchio, dove c'è spazio e vicino a dove entra
    const S = puntoAlBordo(), a = this.angoloLibero(S);
    const B = nelCerchio(a), A = B.clone().addScaledVector(lungoCerchio(a).normalize(), -4.5);
    this.angArrivo = a; this.arrivoT = G.t + (S.distanceTo(A) + 4.5) / 4.2;
    this.m.position.copy(S); this.m.rotation.y = Math.atan2(A.x - S.x, A.z - S.z);
    this.parti(new Percorso([{ p: S, v: 4.5 }, { p: A, v: 3.6, r: 3 }, { p: B, v: lungoCerchio(a).length() * W_CERCHIO }]), 'arriva', () => { this.stato = 'cerchio'; this.ang = a; });
  }
  // lo rimette dov'era: in cielo, a un posto (anche a metà di un lavoro), in fondo alla pista o in attesa di decollare
  ripristina(r) {
    const d = r.dove || { k: 'cielo', ang: 0 }, m = this.m;
    this.zitto = G.t + 2;   // appena ripreso non parla subito
    this.coda = (r.coda || []).filter(x => STAZ[x] || RUNWAY[x]); this.parcheggio = eSosta(r.parcheggio) ? r.parcheggio : null; this.riposa = G.t;
    const aTerra = (nodo, rot) => { this.nodo = nodo; m.position.copy(punto(nodo)); m.rotation.y = rot; this.giri = 0; };
    if ((d.k === 'servizio' || d.k === 'posto' || d.k === 'contento' || d.k === 'fermo') && STAZ[d.st || d.nodo] && OCC[d.st || d.nodo]) d.k = 'cielo';   // (non dovrebbe succedere)
    if (d.k === 'servizio' || d.k === 'posto') {
      aTerra(d.st, VERSO_DI_NOI); OCC[d.st] = this; this.inizia(d.st, true);
      if (d.k === 'servizio' && this.serv && this.serv.k === d.sk) this.serv.t = d.t || 0;
    } else if (d.k === 'contento') {
      aTerra(d.st, VERSO_DI_NOI); OCC[d.st] = this; this.stato = 'contento'; this.tc = 0;
    } else if (d.k === 'fermo' && RUNWAY['pista' + String(d.nodo).slice(1)] && d.nodo[0] === 'R') {
      aTerra(d.nodo, Math.PI / 2); OCC['pista' + d.nodo.slice(1)] = this; this.stato = 'fermo'; this.toccato = true;
    } else if (d.k === 'fermo' && STAZ[d.nodo]) {
      aTerra(d.nodo, VERSO_DI_NOI); OCC[d.nodo] = this; this.stato = 'fermo';
    } else if (d.k === 'fermo' && NODI[d.nodo] && !nelNodo(d.nodo, this)) {   // aspettava sul raccordo o sulla via
      aTerra(d.nodo, d.nodo[0] === 'W' || d.nodo[0] === 'C' ? Math.PI : 0); this.stato = 'fermo';
    } else if (d.k === 'pista') {   // ha finito: aspetta il suo turno per decollare
      this.pistaDecollo = this.scegliPistaDecollo(); const H = 'H';
      this.coda = []; this.stato = 'fermo';
      if (!nelNodo(H, this)) { aTerra(H, 0); this.inAttesaPista = true; } else if (!nelNodo('K', this)) { aTerra('K', 0); this.inFila = true; }
      else { const n = [d.da, ...Object.keys(STAZ), 'W'].find(x => NODI[x] && !OCC[x] && !nelNodo(x, this)) || 'W'; aTerra(n, VERSO_DI_NOI); this.decolla(); }
    } else {   // in cielo, nel cerchio d'attesa
      const a = this.ang = d.ang || 0; this.stato = 'cerchio';
      m.position.copy(nelCerchio(a)); { const t = lungoCerchio(a); m.rotation.y = Math.atan2(t.x, t.z); }
      if (d.pista && RUNWAY[d.pista] && !this.coda.includes(d.pista)) this.coda.unshift(d.pista);   // stava atterrando: riprova subito
    }
    this.aggiornaFumetto();
  }
  angoloLibero(S) {   // il punto del cerchio più lontano dagli altri aerei, quando ci arriverà
    const T = G.t + (S.distanceTo(CENTRO) + 2) / 4.2;
    const altri = G.aerei.filter(x => x !== this && (x.stato === 'cerchio' || x.stato === 'arriva'))
      .map(x => x.stato === 'cerchio' ? x.ang + W_CERCHIO * (T - G.t) : x.angArrivo + W_CERCHIO * Math.max(0, T - x.arrivoT));
    let meglio = 0, md = -Infinity;
    for (let i = 0; i < 12; i++) {
      const c = i * Math.PI / 6, d = altri.length ? Math.min(...altri.map(o => Math.abs(angolo(c - o)))) : 9;
      // conta di più stare lontano dagli altri; poi esser vicino a dove entra e arrivarci già nel verso del giro
      const B = nelCerchio(c), v = B.clone().sub(S); v.y = 0; v.normalize();
      const s = Math.min(d, 1.2) * 3 - 0.03 * S.distanceTo(B) + 0.5 * (v.x * -Math.sin(c) + v.z * Math.cos(c));
      if (s > md + 1e-6) { md = s; meglio = c; }
    }
    return meglio;
  }
  parti(percorso, stato, fine) {
    this.p = percorso; this.stato = stato; this.fine = fine;
    percorso.punto(0.001, tmpP, tmpD);
    if (this.m.position.y < 0.05 && Math.hypot(tmpD.x, tmpD.z) > 1e-6) {   // a terra: prima si gira sul posto
      const h = Math.atan2(tmpD.x, tmpD.z);
      if (Math.abs(angolo(h - this.m.rotation.y)) > 0.12) this.giraVerso(h, () => { this.stato = stato; });
    }
  }
  giraVerso(h, poi) { this.girata = { h, poi }; this.stato = 'gira'; }
  /* ---- il tratto di via di rullaggio: si parte solo se nessuno viene incontro ---- */
  chiediTratto(nodi, verso) {
    const t = this.tratto = trattoDi(nodi, verso);
    this.segna(t, this.p);
  }
  // dove comincia e dove finisce ogni pezzo lungo il percorso: oltre sFine l'ha lasciato
  segna(t, perc) {
    for (const q of t.pezzi) { q.sIn = q.primo ? 0 : perc.vicino(punto(q.na)); q.sFine = perc.vicino(punto(q.nb)) + this.lung / 2 + 0.6; }
    t.sFine = t.pezzi.length ? t.pezzi[t.pezzi.length - 1].sFine : Infinity;
  }
  // è fermo nella piazzola st? (e allora chi ci deve andare lo lascia uscire per primo)
  inPiazzola(st) {
    const d = STAZ[st], p = this.m.position;
    return !!d && p.y < 0.3 && Math.abs(p.x - d.x) < 2.6 && Math.abs(p.z - d.z) < 4.6 && (d.z < d.zv ? p.z < d.zv - 1.2 : p.z > d.zv + 1.2);
  }
  // quante tappe gli mancano prima di decollare (0: ha finito e va verso la pista)
  restano() { return ORDINE.filter(x => this.b[x]).length; }
  // lascia libero il posto dove si trova (piazzola, o la fine della pista dopo l'atterraggio)
  libera() {
    const n = this.nodo; if (!n) return;
    if (STAZ[n] && OCC[n] === this) OCC[n] = null;
    if (n[0] === 'R') this.lasciaPista = 'pista' + n.slice(1);   // la pista si libera solo quando l'ha lasciata davvero
  }
  sulRaccordo() { return this.stato === 'fermo' && !!this.nodo && (this.nodo === 'W' || this.nodo[0] === 'C'); }
  suPista() { return this.stato === 'fermo' && !!this.nodo && this.nodo[0] === 'R'; }
  sostaLibera() { return Object.keys(STAZ).find(s => eSosta(s) && !OCC[s]); }

  /* ---- le prenotazioni: si possono già scegliere le tappe successive ---- */
  // i bisogni come saranno dopo il lavoro in corso e le tappe già prenotate
  bisogniFuturi() {
    const b = { ...this.b }, qui = this.serv ? this.serv.st : this.meta();
    if (qui) faiServizi(qui, b);
    for (const st of this.coda) if (STAZ[st]) faiServizi(st, b);
    return b;
  }
  // dove lo si può mandare adesso, o prenotare per dopo (le piazzole di sosta vanno sempre bene)
  inCielo() { return this.stato === 'cerchio' || this.stato === 'arriva'; }
  pistaPrenotata() { return this.coda.find(x => RUNWAY[x]) || null; }   // in cielo: la pista dove atterrerà (è sempre la prima della coda)
  completo() {   // ha già un posto per ogni cosa che gli serve?
    if (this.perso || this.finito) return false;
    const b = this.bisogniFuturi(); return !ORDINE.some(k => b[k]);
  }
  // resta ancora qualcosa da prenotare? (se no, la scelta dell'aereo si chiude da sola)
  daAggiungere() { return this.prenotabili().some(x => !eSosta(x)) || (this.completo() && !this.pistaVoluta); }
  // le tappe nell'ordine in cui le farà: { k: un bisogno, oppure 'pista' (atterraggio), 'sosta', 'decollo'; st: il posto, null se non ancora scelto }
  piano() {
    const out = [], b = { ...this.b }, pista = this.pistaPrenotata();
    if (pista) out.push({ k: 'pista', st: pista });
    const metti = st => { const f = faiServizi(st, b); for (const k of f) out.push({ k, st }); if (!f.length && eSosta(st)) out.push({ k: 'sosta', st }); };
    const qui = this.serv ? this.serv.st : this.meta();
    if (qui && STAZ[qui]) metti(qui);
    for (const st of this.coda) if (STAZ[st]) metti(st);
    for (const k of ORDINE) if (b[k]) out.push({ k, st: null });
    if (this.pistaVoluta && !this.finito && !this.perso) out.push({ k: 'decollo', st: this.pistaVoluta });
    return out;
  }
  prenotabili() {
    if (this.perso || this.finito) return [];
    if (this.inCielo() && !this.pistaPrenotata()) return PISTE.slice();   // prima la pista (si può scegliere appena entra nello schermo); poi anche le tappe a terra
    let { b, prima } = this.partenza();
    for (const st of this.tappe()) { faiServizi(st, b); prima = st; }
    return Object.keys(STAZ).filter(st => adatto(st, b, prima));
  }
  /* ---- si può anche cambiare idea: un'altra tappa al posto di una già scelta, anche mentre sta andando ---- */
  meta() { return this.cambio || this.dest; }   // dove sta andando (o dove andrà, se ha appena cambiato idea)
  inViaggio() { return !!this.dest && (this.stato === 'rulla' || this.stato === 'gira'); }
  tappe() { return (this.inViaggio() ? [this.meta()] : []).concat(this.coda.filter(x => STAZ[x])); }   // le tappe ancora da fare, in ordine
  partenza() {   // da dove si contano le tappe: i bisogni dopo il lavoro in corso, e il posto da cui parte
    const b = { ...this.b }; if (this.serv) faiServizi(this.serv.st, b);
    return { b, prima: this.inViaggio() ? this.da : this.serv ? this.serv.st : STAZ[this.nodo] ? this.nodo : null };
  }
  alPostoDi(i, L) {   // cosa si può mettere al posto della tappa i (0 = la prossima)
    let { b, prima } = this.partenza();
    for (let j = 0; j < i; j++) { faiServizi(L[j], b); prima = L[j]; }
    return Object.keys(STAZ).filter(st => st !== L[i] && adatto(st, b, prima));
  }
  // toccato il posto P: prende il posto della tappa i, o si aggiunge in fondo (i = -1)? null: lì no
  // { partenza: true }: la pista da cui partirà · { auto: true }: in cielo senza pista, tocchi già il gate: la pista la sceglie da solo
  cosaFa(P) {
    if (this.perso || this.finito) return null;
    const cielo = this.inCielo(), pista = cielo && this.pistaPrenotata();
    if (cielo && !pista) {   // in cielo, prima di tutto la pista
      if (RUNWAY[P]) return { i: -1 };
      return STAZ[P] && !eSosta(P) && adatto(P, { ...this.b }, null) ? { i: -1, auto: true } : null;
    }
    if (RUNWAY[P]) {
      if (this.completo()) return P !== this.pistaVoluta ? { partenza: true } : null;   // tutto prenotato: la pista vale per partire
      return pista && P !== pista ? { i: 0 } : null;                                     // in cielo si può ancora cambiare la pista dove atterra
    }
    if (!STAZ[P]) return null;
    const L = this.tappe(), va = i => this.alPostoDi(i, L).includes(P);
    const libero = !OCC[P] && !G.aerei.some(o => o !== this && o.inPiazzola(P));
    // andava ad aspettare in una piazzola, e il posto toccato è libero: ci va subito (e se è dello stesso tipo del posto che
    // aspettava, prende anche il suo posto)
    if (L.length && eSosta(L[0]) && !eSosta(P) && libero && va(0)) return { i: 0, toglie: L.length > 1 && STAZ[L[1]].tipo === STAZ[P].tipo };
    // aspetta che si liberi la prossima tappa: un altro posto dello stesso tipo prende il suo posto
    if (L.length && this.aspettaPosto === L[0] && STAZ[L[0]].tipo === STAZ[P].tipo && va(0)) return { i: 0 };
    // una piazzola di sosta (27/12): va ad aspettare lì solo se la prossima tappa adesso è occupata, e la tappa resta prenotata:
    // quando si libera ci va da solo (prima la tappa spariva, e una piazzola toccata quando non serviva finiva in mezzo alle
    // tappe). Mai una piazzola occupata: aspettare di entrarci lo teneva fermo dov'era, e tre aerei potevano bloccarsi a vicenda
    const occ = x => (OCC[x] && OCC[x] !== this) || G.aerei.some(o => o !== this && o.inPiazzola(x));
    if (eSosta(P) && occ(P)) return null;
    // (27/12 pomeriggio: «non riesco a deviare in corsa gli aerei nella piazzola di sosta, è come se gli facessi il solletico») prima
    // chi stava già andando, e chi aveva la tappa libera, rifiutava. Adesso una piazzola libera va sempre bene: ci va, ci resta un
    // momento (vedi inPausa) e la tappa dopo resta sua. voluta: la tappa era libera, ce l'hai mandato apposta
    if (eSosta(P) && L.length) {
      if (L[0] === P || (eSosta(this.nodo) && !this.inViaggio())) return null;   // ci sta già andando, o è già in una piazzola
      if (eSosta(L[0])) return { i: 0, voluta: true };                            // andava ad aspettare in un'altra piazzola
      return { i: 0, prima: true, voluta: !(occ(L[0]) || this.aspettaPosto === L[0]) };
    }
    // è fermo nella piazzola dove l'hai mandato tu: toccando la sua prossima tappa, se è libera, ci va subito
    if (L[0] === P && this.parcheggio && this.parcheggio === this.nodo && !occ(P)) return { i: 0, subito: true };
    // un posto che va bene come tappa successiva si aggiunge in fondo: così le tappe si toccano una dopo l'altra
    if (this.prenotabili().includes(P)) return { i: -1 };
    if (L.includes(P)) return null;   // è già una sua tappa (toccato due volte): non cambia niente
    // (27/12) un posto che gli servirà più avanti non cambia una tappa già scelta: per esempio un altro gate, quando ha già il gate
    // per scendere e prima di salire deve fare il pieno. Prima il gate per scendere cambiava, e l'aereo andava dove non volevi:
    // ora il messaggio dice cosa prenotare prima
    const futuro = this.bisogniFuturi();
    if (STAZ[P].bisogni.some(k => futuro[k])) return null;
    // se no prende il posto di una tappa dello stesso tipo (un altro gate, un'altra pompa…), cominciando dall'ultima scelta
    for (let i = L.length - 1; i >= 0; i--) if (STAZ[L[i]].tipo === STAZ[P].tipo && va(i)) return { i };
    for (let i = L.length - 1; i >= 0; i--) if (va(i)) return { i };   // o quella che può sostituire
    return null;
  }
  scelte() { return [...Object.keys(STAZ), ...PISTE].filter(P => this.cosaFa(P)); }
  manda(P) {   // il giocatore ha scelto questo aereo e poi il posto P
    const c = this.cosaFa(P); if (!c) return false;
    if (c.partenza) {
      this.pistaVoluta = P; flash(this.nome + tr(' partirà ', ' will take off ') + daPista(P)); this.aggiornaFumetto(); return true;
    }
    if (c.subito) { this.parcheggio = null; this.provaPrenotazione(); flash(this.nome + tr(' va ', ' goes ') + nome(P, 1)); return true; }
    if (c.auto) { const p = PISTE.find(liberaPerAtterrare) || PISTE[0]; this.pistaAuto = p; this.prenota(p); }   // la pista la sceglie da solo, poi il posto toccato
    if (c.i < 0) { if (RUNWAY[P]) this.pistaAuto = null; this.prenota(P); return true; }
    if (RUNWAY[P]) { this.coda[0] = P; this.pistaAuto = null; this.aspettaPosto = null; flash(this.nome + tr(' cambia pista: va ', ' changes runway: goes ') + nome(P, 1)); this.provaPrenotazione(); this.aggiornaFumetto(); return true; }
    const perStrada = this.inViaggio() && c.i === 0, L = this.tappe();
    if (perStrada) {   // sta andando: il posto nuovo dev'essere libero, o almeno uno uguale (magari proprio quello dove stava andando)
      const occ = x => (OCC[x] && OCC[x] !== this) || G.aerei.some(o => o !== this && o.inPiazzola(x));
      if (occ(P)) {   // (27/12) occupato: resta dov'era diretto, se è un posto dello stesso tipo; se no lì no (non sceglie da solo un altro posto)
        if (this.dest && STAZ[this.dest] && STAZ[this.dest].tipo === STAZ[P].tipo) { flash(occupatoDetto(P) + ': ' + this.nome + tr(' resta diretto ', ' keeps going ') + nome(this.dest, 1)); P = this.dest; }
        else { this.motivoNo = eSosta(P) ? tr('Le piazzole di sosta sono tutte occupate', 'All parking spots are busy') : occupatoDetto(P) + tr(': scegline uno libero', ': choose a free one'); return false; }
      }
    }
    if (c.i === 0) this.parcheggio = c.voluta ? P : null;
    if (c.prima) L.splice(c.i, 0, P); else L[c.i] = P;   // la piazzola si mette prima della tappa che aspetta
    if (c.toglie) L.splice(c.i + 1, 1);                 // il posto nuovo prende anche il posto di quello che aspettava
    // le tappe dopo restano solo se hanno ancora senso
    let { b, prima } = this.partenza();
    for (let j = 0; j < L.length; j++) {
      if (j > c.i && !adatto(L[j], b, prima)) { L.length = j; break; }
      faiServizi(L[j], b); prima = L[j];
    }
    this.coda = this.coda.filter(x => RUNWAY[x]).concat(this.inViaggio() ? L.slice(1) : L); this.aspettaPosto = null;   // (in cielo la pista resta la prima)
    if (perStrada) this.cambiaMeta(P);
    else { flash(this.nome + ': ' + (this.stato === 'fermo' && c.i === 0 ? tr('ora va ', 'now goes ') : tr('poi va ', 'then goes ')) + nome(P, 1)); if (this.stato === 'fermo') this.provaPrenotazione(); }
    this.aggiornaFumetto();
    return true;
  }
  // cambia meta mentre va: se può cambia strada subito (anche facendo inversione, se la via è libera);
  // se no prosegue e cambia appena può; al peggio arriva al posto di prima e riparte subito
  cambiaMeta(P) {
    if (this.cambio && OCC[this.cambio] === this) OCC[this.cambio] = null;
    this.cambio = null;
    if (P === this.dest) return;   // resta dov'era diretto
    this.cambio = P; OCC[P] = this;
    flash(this.nome + tr(' cambia strada: va ', ' changes route: goes ') + nome(P, 1));
    this.provaCambio();
  }
  provaCambio() {
    const P = this.cambio, m = this.m;
    if (this.nodo === this.dest) return this.riparti(this.dest);   // è già arrivato: riparte da lì
    if (this.da && m.position.distanceTo(punto(this.da)) < 0.35) { if (!this.tratto || !this.tratto.promesso) this.riparti(this.da); return; }   // non è ancora partito: riparte da capo
    if (this.stato !== 'rulla' || !this.tratto || !this.tratto.via) return;   // ha già lasciato la via: arriva e riparte
    const r = this.rotta, k = r.findIndex((x, i) => i > 0 && x.s > this.p.s + 0.05);
    if (k < 1) return;
    const avanti = r[k].n, dietro = r[k - 1].n || r[k - 1].dietro;
    let R2 = strada(avanti, P), inversione = false;
    if (R2.length > 1 && R2[1] === dietro) { R2 = strada(dietro, P); inversione = true; }   // il posto è alle sue spalle
    const zv = VIE.find(z => Math.abs(m.position.z - z) < 0.6);   // la via su cui si trova adesso, se è su una via
    const pezzi = pezziDi(R2, zv === undefined ? null : { x: m.position.x, z: zv });
    if (!pezzi.length) return;
    const t = { pezzi, via: true, chiesto: -1, verso: P, sFine: Infinity };
    const wps = [{ p: m.position.clone(), v: inversione ? 0.8 : clamp(this.p.vel(this.p.s), 0.8, V_TAXI) },
      ...R2.map((n, i) => ({ p: punto(n), v: i === R2.length - 1 ? 0.3 : V_TAXI, r: 1.2 }))];
    if (wps.length > 2 && wps[0].p.distanceTo(wps[1].p) < 0.1) wps.splice(1, 1);
    const perc = new Percorso(conRampe(wps, V_TAXI, inversione));
    if (!this.viaLibera(perc, P)) return;   // la via non è libera: prosegue e riprova fra un attimo
    if (OCC[this.dest] === this) OCC[this.dest] = null;   // il posto di prima torna libero per gli altri
    this.dest = P; this.cambio = null;
    this.rotta = [{ n: null, s: 0, dietro: inversione ? avanti : dietro }, ...R2.map(n => ({ n, s: perc.vicino(punto(n)) }))];
    this.parti(perc, 'rulla', () => this.arrivato(P));   // se deve fare inversione, prima si gira sul posto
    this.segna(t, perc);
    this.tratto = t;
  }
  riparti(n) {   // riparte dal nodo n verso la meta nuova
    const P = this.cambio; this.cambio = null;
    if (this.dest !== n && OCC[this.dest] === this) OCC[this.dest] = null;
    this.tratto = null; this.girata = null; this.dest = null; this.nodo = n;
    this.vai(P);
  }
  // il viaggio nuovo (perc, dopo essersi girato sul posto) non tocca nessuno?
  viaLibera(perc, P) {
    perc.punto(0.001, tmpE, tmpF); const gira = Math.abs(angolo(Math.atan2(tmpF.x, tmpF.z) - this.m.rotation.y)), v = viaggio(this, perc, gira > 0.12 ? gira / 3.4 : 0);
    return !G.aerei.some(o => o !== this && (o.inPiazzola(P) || (aTerra(o) && siToccano(v, o.tratto && !o.tratto.via && !o.tratto.promesso ? fermoQui(o) : previsione(o)))));
  }
  prenota(st) {
    const prima = G.flashTesto;
    if (!this.coda.length) this.parcheggio = null;   // (era in sosta senza una meta: adesso ce l'ha, e ci va subito)
    this.coda.push(st);
    if (this.stato === 'fermo' || this.stato === 'cerchio' || this.stato === 'arriva') this.provaPrenotazione();
    // se non ci va subito, il messaggio dice dove andrà (e se adesso quel posto è occupato)
    if (STAZ[st] && this.coda.includes(st) && G.flashTesto === prima) {
      const occ = (OCC[st] && OCC[st] !== this) || G.aerei.some(o => o !== this && o.inPiazzola(st));
      flash(this.nome + tr(': poi va ', ': then goes ') + nome(st, 1) + (IMPR.detto(st) ? ' (' + IMPR.detto(st) + ')' : occ ? tr(' (ora è occupato: aspetterà il suo turno)', ' (busy now: it will wait for its turn)') : ''));
    }
    this.aggiornaFumetto();
  }
  // è nella piazzola dove l'hai mandato tu: ci resta almeno qualche secondo, e lascia passare chi ha prenotato lo stesso posto (al
  // massimo per un po', così non si aspetta mai a vicenda). Poi riparte da solo
  inPausa() {
    if (!this.parcheggio || this.nodo !== this.parcheggio) return false;
    const st = this.coda.find(x => STAZ[x]), da = G.t - this.riposa;
    return da < PAUSA || (da < PAUSA_MAX && G.aerei.some(o => o !== this && !o.perso && !o.finito && !o.parcheggio && o.coda.find(x => STAZ[x] && !eSosta(x)) === st));
  }
  dietroAdAltri() {   // sul raccordo a est, più avanti, c'è uno fermo che aspetta?
    const k = +this.nodo.slice(1), da = this.nodo[0] === 'R' ? k : k - 1; if (nelNodo('W', this)) return true;
    for (let j = da; j >= 1; j--) if (nelNodo('C' + j, this)) return true; return false;
  }
  provaPrenotazione() {
    let st = this.coda[0]; if (!st || this.inPausa()) return;
    const dietro = this.nodo && 'RC'.includes(this.nodo[0]) && this.dietroAdAltri();
    const occupato = x => (STAZ[x] && dietro) || (OCC[x] && OCC[x] !== this) || (RUNWAY[x] && (RUNWAY[x].via || IMPR.niente.atterraggi() || nelNodo('C' + RUNWAY[x].k, this))) || SCAMBI.some(S => S.posti.includes(x) && !S.membri.includes(this));   // (durante uno scambio quei posti sono di chi si scambia)
    // (27/12) il posto che hai scelto tu resta quello: prima, se era occupato, l'aereo andava da solo in un altro uguale (un'altra
    // pista, un altro gate…) e sembrava che il gioco cambiasse la destinazione. Si cambia da solo solo la pista che ha scelto lui
    // (due tocchi sull'aereo, o un gate toccato prima della pista)
    if (occupato(st) && RUNWAY[st] && this.pistaAuto === st) {
      const altro = PISTE.find(x => !occupato(x));
      if (altro) st = this.coda[0] = this.pistaAuto = altro;
    }
    // (27/12) una piazzola serve solo per aspettare: se la tappa dopo è già libera ci va dritto; e se la piazzola è occupata
    // non aspetta di entrarci (resterebbe fermo dov'è, magari su un posto che serve a un altro): aspetta la tappa dopo
    if (eSosta(st) && STAZ[this.coda[1]] && (occupato(st) || (st !== this.parcheggio && !occupato(this.coda[1])))) { this.coda.shift(); st = this.coda[0]; }
    if (occupato(st)) {   // il posto è occupato: aspetta il suo turno (e si spazientisce), senza scontrarsi
      if (this.aspettaPosto !== st) { this.aspettaPosto = st; this.aspettaDa = G.t; flash(occupatoDetto(st) + ': ' + this.nome + (IMPR.detto(st) ? tr(' aspetta', ' waits') : tr(' aspetta il suo turno', ' waits for its turn'))); }
      // non resta sulla pista (né sul raccordo): va ad aspettare in una piazzola, o almeno lascia libera la pista
      if ((this.suPista() || this.sulRaccordo()) && !this.vaiInSosta() && this.suPista()) this.lasciaLaPista();
      return;
    }
    this.aspettaPosto = null; this.coda.shift();
    if (RUNWAY[st]) this.atterra(st);
    else if (eSosta(st) || STAZ[st].bisogni.some(k => this.b[k] && possibili(this.b).includes(k))) this.vai(st);
    this.aggiornaFumetto();
  }
  vaiInSosta() {
    const s = this.sostaLibera(); if (!s || (this.nodo && 'RC'.includes(this.nodo[0]) && this.dietroAdAltri())) return false;
    this.aspettaPosto = null; this.vai(s); flash(this.nome + tr(' va ad aspettare in una piazzola di sosta', ' goes to wait in a parking spot'));
    return true;
  }
  vai(dove) {
    if (dove === this.nodo) { OCC[dove] = this; this.dest = dove; this.arrivato(dove); return; }   // è già lì (ha cambiato idea prima di partire)
    const nodi = strada(this.nodo, dove);
    if (dove !== this.parcheggio) this.parcheggio = null;
    this.libera(); this.mira = null; if (STAZ[dove]) OCC[dove] = this; this.dest = STAZ[dove] ? dove : null; this.da = this.nodo;
    const wps = conRampe(nodi.map((n, i) => ({ p: punto(n), v: i === nodi.length - 1 ? 0.3 : V_TAXI, r: 1.2 })), V_TAXI);
    this.nodo = null;
    const perc = new Percorso(wps);
    this.rotta = nodi.map(n => ({ n, s: perc.vicino(punto(n)) }));
    this.parti(perc, 'rulla', () => this.arrivato(dove));
    this.chiediTratto(nodi, dove);
  }
  // arrivato alla piazzola si gira verso di noi (così vediamo la sua faccina), poi comincia il servizio;
  // se per strada ha cambiato idea e non ha potuto cambiare strada, riparte subito
  arrivato(dove) {
    this.nodo = dove;
    if (!STAZ[dove]) { if (this.lasciaPista) { if (OCC[this.lasciaPista] === this) OCC[this.lasciaPista] = null; this.lasciaPista = null; } this.mira = null; if (this.perso || this.finito) return this.decolla(); this.dest = null; this.tratto = null; this.cambio = null; this.stato = 'fermo'; return; }   // si è fatto da parte sulla via (vedi gli scambi)
    if (this.cambio) return this.riparti(dove);
    this.giraVerso(VERSO_DI_NOI, () => this.cambio ? this.riparti(dove) : this.inizia(dove));
  }
  atterra(pid) {
    const P = RUNWAY[pid]; OCC[pid] = this;
    if (this.ang === undefined) this.ang = this.angArrivo;   // atterra mentre stava ancora arrivando
    const h = this.m.rotation.y, P0 = this.m.position.clone(), d0 = V(Math.sin(h), 0, Math.cos(h));   // prosegue nella direzione in cui vola
    // (27/12 sera) tutto dipende da dov'è la pista: passa alto sopra il raccordo a ovest (lì sotto c'è chi va a decollare), tocca terra
    // poco dopo e si ferma prima del raccordo a est. Più la pista è a sud, più l'avvicinamento è lungo: allora vola più svelto
    const vv = clamp(6.2 + (P.z - 14) * 0.07, 6.2, 9.5);
    const tocca = toccaTerra(P), cal = LUNA ? NEG.livelli.calamita || 0 : 0, frena = Math.max(tocca + 1.5, P.xr - (cal > 1 ? 3.6 : 5));   // (cal: la calamita, che lo ferma prima)
    const wps = [
      { p: P0, v: 3.8 }, { p: P0.clone().addScaledVector(d0, 4), v: 5, r: 4 },
      { p: V(P.xh + 3, 7, P.z - 18), v: vv, r: 4 }, { p: V(P.xh - 2.2, 6, P.z - 8), v: vv, r: 4 }, { p: V(P.xh - 1.4, 4.6, P.z), v: 6.2, r: 3.4 },
      { p: V(tocca, 0, P.z), v: 5.8, r: 2.4, ev: 'tocca' }, { p: V(frena, 0, P.z), v: LUNA ? [2.6, 4.2, 5.4][cal] : 3 }, { p: V(P.xr, 0, P.z), v: 0.3 }
    ];
    // a fine pista si ferma: se il posto prenotato è libero ci va, se no va ad aspettare in una piazzola di sosta
    this.parti(new Percorso(wps), 'atterra', () => { this.stato = 'fermo'; this.nodo = 'R' + P.k; this.m.position.y = 0; });
  }
  evento(ev) {
    if (ev === 'tocca') { this.toccato = true; if (LUNA && !NEG.livelli.calamita) this.balzo = 1e-6; else this.rimb = 0.4; SUONI.suona('atterraggio'); }
    if (ev === 'pista') { this.inPista = true; this.fum.classList.add('via'); SUONI.suona('decollo'); }
    if (ev === 'stacca') { if (!this.perso) this.parla('uiii', { subito: true }); const P = RUNWAY[this.pistaDecollo]; if (P && P.via === this) P.via = null; }
  }
  /* ---- la voce: subito = anche se sta già parlando ---- */
  parla(nome, { subito = false, vol = 0.8 } = {}) {
    if (VETRINA || (!subito && G.t < this.zitto)) return;
    this.zitto = G.t + 1.5;
    SUONI.suona('v:' + nome, { rate: this.timbro, vol }).then(d => { if (d) this.zitto = G.t + d + 0.4; });
  }


  // (31/12) Cosmo, quando ormai mancherebbe solo l'imbarco, si ricorda di una cosa: la tappa si aggiunge, quelle già prenotate che non
  // vanno più bene si riprenotano, e un po' di pazienza torna (è stato lui a dimenticarsene). Una volta sola per aereo
  ricorda() {
    const k = this.smemora; this.smemora = null; if (this.b[k]) return;
    this.b[k] = true; const b = { ...this.b }; this.coda = this.coda.filter(st => !STAZ[st] || eSosta(st) || faiServizi(st, b).length);
    this.paz = Math.min(1, this.paz + 0.35); this.aggiornaFumetto(); this.cambiaUmore(); this.parla('oh-oh', { subito: true, vol: 0.75 });
    flash(tr('Ah, già! ', 'Oh, right! ') + this.nome + (k === 'pieno' ? tr(' si è ricordato che gli serve anche il pieno', ' has just remembered he needs fuel too') : tr(" si è ricordato che gli serve anche l'officina", ' has just remembered he needs the workshop too'))); G.flash = 5;
  }
  /* ---- i servizi ---- */
  inizia(st, ripresa) {   // ripresa: partita ripresa o aeroporto ricostruito dopo un acquisto (niente pazienza in regalo)
    this.dest = null; this.serv = { st }; this.riposa = G.t;
    if (!ripresa && this.paz < 0.6) { this.paz = Math.min(1, this.paz + PAZ.arrivo); this.cambiaUmore(); }   // (anche nelle piazzole di sosta, dal 27/12)
    if (caso() < 0.4) this.parla('sbuffo-2', { vol: 0.6 });
    this.stato = 'servizio'; this.prossimoServizio();
  }
  prossimoServizio() {
    if (this.smemora && this.b.sali && !ORDINE.some(k => k !== 'sali' && this.b[k])) this.ricorda();
    const s = this.serv, ora = possibili(this.b);
    this.aggiornaFumetto();
    const k = STAZ[s.st].bisogni.find(x => this.b[x] && ora.includes(x));
    if (!k) {
      this.serv = null; this.stato = 'fermo';
      if (!ORDINE.some(x => this.b[x])) { this.stato = 'contento'; this.finito = true; this.coda = []; this.tc = 0; this.fum.classList.add('felice'); this.cambiaUmore(); }
      return;
    }
    s.k = k; s.t = 0; s.dur = this.durata(k, s.st); s.suono = 0;
    s.ico = this.fum.querySelector(`.ico[data-k="${k}"]:not(.fatto)`); s.ico.classList.add('incorso');
  }
  // quanto ci mette: dipende da quanto è grosso l'aereo e dal livello del posto
  durata(k, st) {
    const vel = VELOCITA[STAZ[st].livello];
    if (k === 'sali') return Math.max((1.2 + 0.18 * this.pass) / vel, tempoImbarco(this, STAZ[st]));   // e il tempo per arrivare all'aereo
    if (k === 'scendi') return (1.2 + 0.18 * this.pass) / vel;   // più passeggeri, più tempo
    if (k === 'pieno') return 2.8 * this.tipo.serbatoio / vel;                     // serbatoio più grande, più tempo
    if (k === 'lavaggio') return (2.0 + 0.7 * this.lung) / vel / VEL_POZZO[NEG.livelli.pozzo || 0];                      // aereo più lungo, più da lavare
    return 3.4 / vel;                                                              // officina
  }
  aggiornaServizio(dt) {
    const s = this.serv; s.t += dt; const f = clamp(s.t / s.dur, 0, 1);
    s.ico.style.setProperty('--p', f.toFixed(3));
    if (s.k === 'scendi' || s.k === 'sali') passeggeriAlGate(this, s, f);
    // i suoni veri: il glu glu si ripete se il pieno dura di più, l'avvitatore fa due giri
    if (s.t >= s.suono && s.t < s.dur - 0.6) {
      if (s.k === 'pieno') { SUONI.suona('pieno'); s.suono = s.t + 2.6; }
      else if (s.k === 'officina') { SUONI.suona('officina'); s.suono = s.t + 1.75; }
      else if (s.k === 'lavaggio') { SUONI.suona('lavaggio'); s.suono = s.t + 2.3; }
      else s.suono = Infinity;
    }
    if (s.k === 'officina') this.u.corpo.rotation.z = Math.sin(this.t * 38) * 0.025;
    if (s.k === 'lavaggio') this.lava(s, dt);
    // l'imbarco finisce quando sono saliti tutti (al massimo 5 secondi in più, se qualcosa va storto)
    if (f >= 1 && (s.k !== 'sali' || imbarcoFinito(this) || s.t > s.dur + 5)) {
      if (s.k === 'sali') this.imb = null;
      this.b[s.k] = false; this.u.corpo.rotation.z = 0;
      this.paz = Math.min(1, this.paz + PAZ.premio);   // ogni lavoro fatto gli ridà un po' di pazienza
      s.ico.classList.remove('incorso'); s.ico.classList.add('fatto'); const ico = s.ico; setTimeout(() => ico.remove(), 350);
      if (s.k === 'lavaggio') this.splende();
      if (s.k === 'scendi' || s.k === 'sali') { if (this.tipo.merci) G.pacchi += this.pass; else G.passeggeri += this.pass; NEG.monete += this.pass; if (this.tipo.mancia) { NEG.monete += this.pass; G.extra += this.pass; G.mance += this.pass; if (!this.ospite) flash(tr(`${this.nome} lascia la mancia: ${this.pass * 2} TinEuro, il doppio!`, `${this.nome} leaves a tip: ${this.pass * 2} TinEuro, double!`)); } if (this.ospite) { NEG.monete += this.pass * 2; G.extra += this.pass * 2; flash(tr(`Ospite speciale: ${this.pass * 3} TinEuro, il triplo!`, `Special guest: ${this.pass * 3} TinEuro, three times as much!`)); G.flash = 3; SUONI.suona('cassa', { vol: 0.6 }); } salvaNegozio(); aggiornaConti(); }
      this.prossimoServizio();
    }
  }
  // il lavaggio: il portale esce dall'hangar, passa sopra l'aereo fin oltre il muso e torna indietro;
  // il rullo in alto sale e scende seguendo la sagoma (come negli autolavaggi veri), l'acqua cade dalla trave e sull'aereo sale la schiuma
  lava(s, dt) {
    const L = SPAZZOLE[s.st], F = FORME[this.tipo.id], f = clamp(s.t / s.dur, 0, 1);
    if (!L) return;
    L.usato = G.t;
    const fronte = this.m.position.z + this.lung * 0.5;
    L.P.position.z = L.z0 + (fronte - L.z0) * (1 - Math.cos(f * Math.PI * 2)) / 2;
    const gz = L.P.position.z, sotto = Math.max(this.altezzaSotto(gz - 0.3), this.altezzaSotto(gz), this.altezzaSotto(gz + 0.3));
    const meta = sotto > 0 ? Math.min(sotto + 0.34, L.alto + 0.35) : L.alto;
    L.y += (meta - L.y) * Math.min(1, dt * 14); L.metti();
    L.giro.rotation.x += dt * 10; for (const l of L.lati) l.rotation.y += dt * 9;
    this.sporca(1 - clamp((f - 0.1) / 0.75, 0, 1));   // torna bianco man mano che il portale passa
    const lz = (gz - this.m.position.z) * Math.cos(this.m.rotation.y) / this.scala;
    for (s.bolle = (s.bolle || 0) + dt * 16; s.bolle >= 1; s.bolle--) {   // la schiuma: soprattutto dove è appena passato il rullo
      const th = (caso() - 0.5) * 3.4, zl = caso() < 0.6 ? clamp(lz + (caso() - 0.5) * 1.4, -F.Lf / 2 - F.R, F.Lf / 2 + F.R) : (caso() - 0.5) * (F.Lf + F.R);
      const rz = (raggioCorpo(F, zl) || F.rb * 0.5) * 1.1, p = this.m.localToWorld(V(Math.sin(th) * rz, F.Y + Math.cos(th) * rz, zl));
      goccia(MAT_SCHIUMA, p, V((caso() - 0.5) * 0.3, 0.3 + caso() * 0.4, (caso() - 0.5) * 0.3), 0.9 + caso() * 0.6, 0.05, 0.12 + caso() * 0.1, 0);
    }
    for (s.spruzzi = (s.spruzzi || 0) + dt * 34; s.spruzzi >= 1; s.spruzzi--) {   // l'acqua dagli ugelli della trave
      const P0 = V(L.P.position.x + (caso() - 0.5) * 2 * (L.HW - 0.4), 3.4, gz + 0.1);
      goccia(MAT_SPRUZZO, P0, V((caso() - 0.5) * 0.8, -1.2 - caso() * 1.4, (caso() - 0.5) * 1.6), 0.45 + caso() * 0.2, 0.045, 0.07, 6);
    }
  }
  // quanto è sporco (0 pulito, 1 da lavare): pelle e ali ingrigiscono e compaiono gli schizzi di fango
  sporca(q) {
    const u = this.u; this.sporco = q;
    u.pelle.color.set(C.bianco_aereo).lerp(COL_SPORCO, q); u.ali.color.set(C.ali).lerp(COL_SPORCO_ALI, q);
    u.fango.visible = q > 0.02; u.fango.scale.setScalar(0.5 + 0.5 * q);   // gli schizzi rimpiccioliscono e spariscono dentro la pelle
  }
  // quanto è alto l'aereo sotto una riga del portale (zw: dove sta il portale)
  altezzaSotto(zw) {
    const F = FORME[this.tipo.id], lz = (zw - this.m.position.z) * Math.cos(this.m.rotation.y) / this.scala, r = raggioCorpo(F, lz);
    let y = r > 0 ? F.Y + r : 0;
    const p = this.u.pinna; if (p && lz > p.z - p.d / 2 - 0.3 && lz < p.z + p.d / 2 + 0.05) y = Math.max(y, p.alto);
    const b = this.u.gobbe; if (b && b.z.some(z => Math.abs(lz - z) < b.r)) y = Math.max(y, b.alto);   // le gobbe di Cammilla
    return y * this.scala;
  }
  aspirato() {   // (31/12) è passato il robot aspirapolvere: pulito, senza andare al lavaggio. Vero se il lavaggio gli serviva
    if (this.serv && this.serv.k === 'lavaggio') return false; const serviva = this.b.lavaggio; this.splende();
    if (serviva) { this.b.lavaggio = false; const b = { ...this.b }; this.coda = this.coda.filter(st => !STAZ[st] || eSosta(st) || faiServizi(st, b).length); this.aggiornaFumetto(); }
    return serviva;
  }
  splende() {   // lavato: il fango sparisce e l'aereo luccica
    this.sporca(0);
    const F = FORME[this.tipo.id];
    for (let i = 0; i < 10; i++) {
      const th = (caso() - 0.5) * 3, z = (caso() - 0.5) * (F.Lf + F.R * 2);
      goccia(MAT_LUCE, this.m.localToWorld(V(Math.sin(th) * F.R * 1.3, F.Y + Math.cos(th) * F.R * 1.3, z)), V(0, 0.7, 0), 0.45 + caso() * 0.3, 0.02, 0.1, 0);
    }
  }
  // per decollare va al raccordo della pista più libera e aspetta lì il suo turno
  scegliPistaDecollo() {
    if (this.pistaVoluta && RUNWAY[this.pistaVoluta] && !this.perso) return this.pistaVoluta;   // quella che hai scelto tu
    let meglio = PISTE[0], ms = Infinity;
    for (const p of [...PISTE].reverse()) {   // a parità meglio l'ultima pista: la prima la preferisce chi atterra
      const s = (OCC[p] || RUNWAY[p].via ? 1 : 0) + 1.5 * G.aerei.filter(x => x !== this && x.pistaDecollo === p && !x.inPista).length;
      if (s < ms) { ms = s; meglio = p; }
    }
    return meglio;
  }
  decolla() {
    if (this.cambio && OCC[this.cambio] === this) OCC[this.cambio] = null;
    this.libera(); this.dest = null; this.cambio = null; this.coda = [];
    // (27/12 sera) si aspetta tutti in fondo al raccordo a ovest (H); la pista si decide lì, appena se ne libera una
    this.pistaDecollo = this.scegliPistaDecollo(); this.da2 = this.nodo; this.inFila = false;   // la piazzola che lascia (vedi gli scambi)
    this.versoFila(nelNodo('H', this) || nelNodo('K', this) ? 'K' : 'H');
  }
  // verso l'attesa per decollare: H se la coda è vuota, se no K, il posto dietro (vedi pianifica: si decide all'ultimo momento)
  versoFila(n) {
    const da = this.nodo || this.da2, nodi = strada(da, n), chiesto = this.tratto && this.tratto.chiesto > 0 ? this.tratto.chiesto : G.t;
    const wps = conRampe(nodi.map((x, i) => ({ p: punto(x), v: i === nodi.length - 1 ? 0.3 : V_TAXI, r: 1.2 })), V_TAXI);
    this.nodo = null; this.da2 = da; this.mira = null; this.verso = n; this.girata = null;
    this.parti(new Percorso(wps), 'decolla', () => { this.nodo = n; this.mira = null; this.stato = 'fermo'; this.tratto = null; this.inAttesaPista = n === 'H'; this.inFila = n === 'K'; });
    this.chiediTratto(nodi, n); this.tratto.chiesto = chiesto;
  }
  // deve lasciare la pista ma il suo posto è occupato: aspetta sul raccordo a est, così la pista resta libera per gli altri
  lasciaLaPista() {
    const k = +this.nodo.slice(1), libero = n => !nelNodo(n, this); let n = null;
    for (let j = k; j >= 1 && libero('C' + j); j--) { n = 'C' + j; if (j === 1 && libero('W')) n = 'W'; }
    if (!n) return false;
    this.vai(n); this.mira = n; return true;
  }
  // in attesa a H: la pista che hai scelto tu, appena è libera; se no la prima libera (a parità quella più a sud: la prima serve a chi atterra)
  pistaPerPartire() {
    if (this.pistaVoluta && RUNWAY[this.pistaVoluta] && !this.perso) {
      if (liberaPerDecollare(this.pistaVoluta)) return this.pistaVoluta;
      // (27/12) la pista scelta è occupata: la aspetta 8 secondi, poi ne prende un'altra libera, se no blocca tutta la fila
      if (this.daH === undefined) this.daH = G.t;
      const altra = G.t - this.daH > 8 && [...PISTE].reverse().find(p => liberaPerDecollare(p)); if (!altra) return null;
      flash(this.nome + tr(' non aspetta più: parte ', ' stops waiting: it takes off ') + daPista(altra)); return altra;
    }
    return [...PISTE].reverse().find(p => liberaPerDecollare(p)) || null;
  }
  partiDallaPista(pid) {   // la pista è libera: entra, prende la rincorsa e vola via
    const P = RUNWAY[pid]; this.pistaDecollo = pid; P.via = this; this.inAttesaPista = false; this.nodo = null; this.mira = null; this.tratto = null;
    this.parti(new Percorso(rincorsa(P, this.m.position.clone())), 'decolla', () => this.sparisci());
  }
  vaVia() {   // la pazienza è finita: se ne va arrabbiato verso un altro aeroporto
    const tappa = this.stato === 'cerchio' ? { k: 'pista' } : this.piano().find(x => x.k !== 'sosta') || { k: 'decollo' }, manca = this.fum.querySelector('.manca');   // che cosa aspettava
    manca.dataset.k = tappa.k; manca.innerHTML = iconaDi(tappa.k, this) + RABBIA.croce;
    this.perso = true; this.coda = []; this.aspettaPosto = null; if (G.sel === this) G.sel = null;
    flash(this.nome + tr(` ha perso la pazienza: se ne va arrabbiat${oa(this)}!`, ' lost its patience: it is leaving angry!')); this.cambiaUmore(); this.fum.classList.add('arrabbiato');
    this.parla('arrabbiato', { subito: true, vol: 0.9 });
    if (this.stato === 'cerchio') {
      const P0 = this.m.position.clone(), a = this.ang, d0 = V(-Math.sin(a), 0, Math.cos(a));
      this.parti(new Percorso([{ p: P0, v: 3.2 }, { p: P0.clone().addScaledVector(d0, 5), v: 4, r: 4 }, { p: puntoAlBordo(12), v: 7 }]), 'decolla', () => this.sparisci());
    } else this.decolla();
  }
  sparisci(zitto = false) {
    scena.remove(this.m); libera(this.m); this.fum.remove();
    PICK.splice(PICK.indexOf(this.u.colpo), 1);
    G.aerei.splice(G.aerei.indexOf(this), 1); if (G.sel === this) G.sel = null;
    for (const k in OCC) if (OCC[k] === this) OCC[k] = null;
    for (const p of PISTE) if (RUNWAY[p].via === this) RUNWAY[p].via = null;
    if (zitto) return;
    if (this.perso) G.persi++; else G.partiti++;
    G.ultimoPerso = this.perso; aggiornaConti();
  }

  /* ---- la faccia, il fumetto, i messaggi ---- */
  cambiaUmore() {
    const u = this.perso ? 'arrabbiato' : this.finito ? 'felice'
      : this.paz < 0.15 ? 'arrabbiato' : this.paz < 0.35 ? 'impaziente' : this.paz < 0.6 ? 'aspetta' : 'contento';
    if (u === this.umore) return;
    const prima = this.umore; this.umore = u; mettiUmore(this.u.faccia, this.vest, u); this.fum.classList.toggle('furia', u === 'arrabbiato');
    if (prima && !this.perso && !this.finito) {
      if (u === 'impaziente' && prima !== 'arrabbiato') { flash(this.nome + tr(' si sta spazientendo: sbrigati!', ' is getting impatient: hurry up!')); this.parla('impaziente', { subito: true }); }
      if (u === 'arrabbiato') { flash(this.nome + tr(` è arrabbiat${oa(this)}: il tempo sta per finire!`, ' is angry: time is almost up!')); this.parla('arrabbiato', { subito: true }); }
    }
    if (u === 'felice' && prima) this.parla('evviva', { subito: true, vol: 0.9 });
  }
  // il fumetto: le icone nell'ordine in cui farà le tappe; su quelle già prenotate il numerino dice QUALE posto
  // (gate 2, pompa 1, pista 2…), lo stesso numero dipinto a terra; quelle non ancora prenotate e che vengono dopo restano chiare
  aggiornaFumetto() {
    const piano = this.piano(), ora = possibili(this.bisogniFuturi());   // in pieno colore quello che si può prenotare adesso
    const chiave = piano.map(x => x.k + ':' + (x.st || '')).join('|') + '/' + ora.join();
    if (chiave === this.chiaveFum) return; this.chiaveFum = chiave;
    const d = this.fum, nota = d.querySelector('.nota'), vecchie = [...d.querySelectorAll('.ico:not(.fatto)')], usate = new Set();
    for (const x of piano) {
      let el = vecchie.find(e => e.dataset.k === x.k && !usate.has(e));
      if (!el) { el = document.createElement('span'); el.className = 'ico'; el.dataset.k = x.k; el.innerHTML = iconaDi(x.k, this); }
      usate.add(el); if (el.nextSibling !== nota || el.parentNode !== d) d.insertBefore(el, nota);
      const n = !x.st || eSosta(x.st) ? '' : RUNWAY[x.st] ? (PISTE.length > 1 ? RUNWAY[x.st].k : '') : (STAZ[x.st].quanti > 1 ? STAZ[x.st].n : '');   // il numero solo se ce n'è più d'uno
      if (n !== '') el.dataset.n = n; else delete el.dataset.n;
      el.classList.toggle('dopo', !x.st && ORDINE.includes(x.k) && !ora.includes(x.k));
    }
    for (const e of vecchie) if (!usate.has(e) && !e.classList.contains('incorso')) e.remove();
  }
  // perché lì no (per il messaggio in basso)
  perche(st) {
    if (RUNWAY[st]) return st === this.pistaVoluta ? tr('Partirà già da questa pista', 'It will already take off from this runway') : this.inCielo() && st === this.pistaPrenotata() ? tr('Ha già scelto questa pista', 'It has already chosen this runway') : this.stato === 'atterra' && !this.toccato ? tr('Sta già atterrando', 'It is already landing') : tr('Prima prenota le tappe a terra: poi, se vuoi, la pista per partire', 'First book the stops on the ground: then, if you like, the runway to take off from');
    if (st === this.meta() || this.coda.includes(st)) return this.nome + tr(' ci va già: è una sua tappa', ' is already going there: it is one of its stops');
    if ((this.serv && this.serv.st === st) || (this.nodo === st && !this.inViaggio())) return tr('È già lì', 'It is already there');
    const b = this.bisogniFuturi();
    if (eSosta(st)) {
      if (eSosta(this.nodo) && !this.inViaggio()) return tr('È già in una piazzola di sosta', 'It is already in a parking spot');
      if ((OCC[st] && OCC[st] !== this) || G.aerei.some(o => o !== this && o.inPiazzola(st))) return tr('Questa piazzola di sosta è occupata', 'This parking spot is busy');
      return tr('Dopo ha finito: non serve aspettare', 'After that it is done: no need to wait');
    }
    if (!STAZ[st].bisogni.some(k => b[k])) return tr('Lì non gli serve', 'It does not need that');
    if (b.scendi) return this.tipo.merci ? tr('Prima si scaricano i pacchi: al gate!', 'First unload the parcels: to the gate!') : tr('Prima devono scendere i passeggeri: al gate!', 'First the passengers must get off: to the gate!');
    if (STAZ[st].tipo === 'gate') return tr('Prima ', 'First ') + ['pieno', 'officina', 'lavaggio'].filter(k => b[k]).map(k => (EN ? { pieno: 'refuelling', officina: 'the workshop', lavaggio: 'the wash' } : { pieno: 'il pieno', officina: "l'officina", lavaggio: 'il lavaggio' })[k]).join(tr(' e ', ' and ')) + (this.tipo.merci ? tr(', poi si caricano i pacchi', ', then the parcels are loaded') : tr(', poi salgono i passeggeri', ', then the passengers board'));
    return tr('Ci va già: scegli la tappa dopo', 'It is already going there: choose the next stop');
  }
  dici_no() { this.no = 0.5; this.parla('oh-oh', { subito: true }); }
  punta(dx, dy, dz, dt) {
    const oriz = Math.hypot(dx, dz), m = this.m, corpo = this.u.corpo;
    if (oriz > 1e-6) {
      const h = Math.atan2(dx, dz), dh = angolo(h - m.rotation.y); m.rotation.y = h;
      const voli = m.position.y > 0.4 ? 1 : 0;
      const rt = clamp(-dh / Math.max(dt, 1e-3) * 0.55, -0.55, 0.55) * voli;
      this.rollio += (rt - this.rollio) * Math.min(1, dt * 3);
    }
    const pitch = -Math.atan2(dy, Math.max(oriz, 1e-6));
    corpo.rotation.x += (pitch - corpo.rotation.x) * Math.min(1, dt * 6);
    corpo.rotation.z = this.rollio;
  }
  aggiorna(dt) {
    this.t += dt; const m = this.m, u = this.u;
    if (this.cambio && (this.stato === 'rulla' || this.stato === 'gira')) this.provaCambio();
    switch (this.stato) {
      case 'cerchio': {
        this.ang += W_CERCHIO * dt; const a = this.ang;
        const ve = IMPR.quantoVento();   // col vento balla
        m.position.copy(nelCerchio(a, CENTRO.y + Math.sin(this.t * 1.4) * 0.15 + (ve ? (Math.sin(this.t * 4.3) + Math.sin(this.t * 6.7)) * 0.42 * ve : 0)));
        { const t = lungoCerchio(a); this.punta(t.x, 0, t.z, dt); if (ve) u.corpo.rotation.z += Math.sin(this.t * 5.1) * 0.34 * ve; } break;
      }
      case 'gira': {
        const d = angolo(this.girata.h - m.rotation.y), passo = 3.4 * dt;
        if (Math.abs(d) <= passo) { m.rotation.y = this.girata.h; const poi = this.girata.poi; this.girata = null; poi(); } else m.rotation.y += Math.sign(d) * passo;
        break;
      }
      case 'arriva': case 'atterra': case 'rulla': case 'decolla': {
        // prima di partire aspetta il suo momento (vedi pianifica); poi non si ferma più fino all'arrivo
        if (this.tratto && !this.tratto.via) { this.fermoDa += dt; break; }
        this.fermoDa = 0;
        const fatto = this.p.avanza(dt, ev => this.evento(ev));
        this.p.punto(this.p.s, tmpP, tmpD); m.position.copy(tmpP); this.punta(tmpD.x, tmpD.y, tmpD.z, dt);
        if (this.tratto && this.p.s >= this.tratto.sFine) this.tratto = null;   // ha lasciato la via
        if (this.lasciaPista && Math.abs(m.position.z - RUNWAY[this.lasciaPista].z) > 2.4) { if (OCC[this.lasciaPista] === this) OCC[this.lasciaPista] = null; this.lasciaPista = null; }
        if (fatto) { this.tratto = null; const f = this.fine; this.fine = null; if (f) f(); }
        break;
      }
      case 'servizio': this.aggiornaServizio(dt * IMPR.fiacca()); break;
      case 'contento': {
        this.tc += dt; u.corpo.position.y = Math.abs(Math.sin(this.tc * 9)) * 0.24 * Math.max(0, 1 - this.tc / 1.5);
        if (this.tc > 1.6) { u.corpo.position.y = 0; this.decolla(); }
        break;
      }
    }
    if (!this.m.parent) return;   // è appena sparito
    if (this.sporco > 0.5 && m.position.y > 0.6 && !VETRINA && (this.polvere = (this.polvere || 0) - dt) < 0) {   // sporco, in volo: perde sbuffi di polvere
      this.polvere = 0.13; const F = FORME[this.tipo.id];
      goccia(MAT_POLVERE, m.localToWorld(V((caso() - 0.5) * 0.5, F.Y + (caso() - 0.5) * 0.3, -this.lung / this.scala * 0.5)), V((caso() - 0.5) * 0.5, 0.15 + caso() * 0.3, (caso() - 0.5) * 0.5), 1.3, 0.16, 0.46, 0);
    }
    this.aggiornaFumetto();
    // la pazienza: il timer nel fumetto
    if (!this.perso && !this.finito && this.stato !== 'arriva' && !guarda()) {   // (chi guarda il panorama non fa spazientire nessuno)
      const aspetta = this.stato === 'cerchio' || this.stato === 'fermo';
      let v = aspetta ? 1 / (this.tipo.pazienza * PAZIENTI) : 1 / PAZ.lavoro;
      if (aspetta && NEG.livelli.sala) v *= 0.85;
      if (aspetta && eSosta(this.nodo)) v *= PAZ.sosta;
      const conVento = this.stato === 'cerchio' && IMPR.niente.atterraggi();   // non è colpa tua: aspetta più tranquillo
      if (aspetta && (IMPR.niente.decolli() || IMPR.niente.strade())) v *= 0.6;   // neanche il temporale è colpa tua, né il robot
      if (conVento) v *= 0.35; else if (this.aspettaPosto) v *= PAZ.occupato;
      if (aspetta && this.ospite) v *= 1.35;   // l'ospite speciale ha fretta
      this.paz = Math.max(0, this.paz - v * dt);
    }
    if (!guarda()) segnaAttesa(this, dt);
    this.cambiaUmore();
    // canta: arriva allegro; mentre aspetta (in cielo o fermo) ogni tanto canticchia
    const inAttesa = this.stato === 'arriva' || this.stato === 'cerchio' || (this.stato === 'fermo' && !this.finito);
    if (inAttesa && !this.perso && (this.umore === 'contento' || this.umore === 'aspetta')) {
      this.canzone -= dt;
      if (this.canzone <= 0) {
        this.parla(this.umore === 'contento' ? unoDi(this.tipo.canti.arrivo) : this.tipo.canti.attesa, { vol: 0.7 });
        this.canzone = 9 + caso() * 6;
      }
    }
    const libero = this.stato === 'fermo' || this.stato === 'cerchio';
    if (this.stato === 'fermo' && this.inAttesaPista) { const p = this.pistaPerPartire(); if (p) this.partiDallaPista(p); }
    else if (this.stato === 'fermo' && this.inFila) { if (!nelNodo('H', this)) { this.inFila = false; this.versoFila('H'); } }
    else if (!this.perso && this.paz <= 0 && libero) this.vaVia();
    else if ((libero || this.stato === 'arriva') && this.coda.length) this.provaPrenotazione();
    else if ((this.suPista() || this.sulRaccordo()) && !this.coda.length) this.vaiInSosta();   // a fine pista senza una meta: in sosta, se c'è posto
    // quando è arrabbiato, da fermo trema e sbuffa
    if (this.umore === 'arrabbiato' && (this.stato === 'fermo' || (this.stato === 'servizio' && this.serv.k !== 'officina'))) {
      this.sbuffo -= dt; if (this.sbuffo < -2.2) { this.sbuffo = 0.45; this.parla(unoDi(['sbuffo-1', 'sbuffo-3']), { vol: 0.7 }); }
      u.corpo.rotation.z = this.sbuffo > 0 ? Math.sin(this.sbuffo * 40) * 0.05 : 0;
    }
    for (const f of this.vest.anime) f(dt, this.t, m.position.y > 0.05);
    // eliche: girano forte in volo, piano a terra, ferme quando è parcheggiato
    const vola = m.position.y > 0.05 || this.inPista, fermoQui = this.fermoDa > 0;
    const giriVoluti = vola ? 1.4 : fermoQui ? 0.3 : (this.stato === 'rulla' || this.stato === 'gira' || this.stato === 'decolla') ? 0.7 : (this.stato === 'atterra' ? 0.8 : 0);
    this.giri += (giriVoluti - this.giri) * Math.min(1, dt * 1.2);
    for (const e of u.eliche) {
      if (this.giri > 0.06) e.rotation.z += this.giri * dt * 30;
      else { const riposo = Math.round((e.rotation.z - Math.PI / 2) / Math.PI) * Math.PI + Math.PI / 2; e.rotation.z += (riposo - e.rotation.z) * Math.min(1, dt * 4); }
    }
    // battito di ciglia
    this.prossimoBattito -= dt; if (this.prossimoBattito <= 0) { this.battito = 0.13; this.prossimoBattito = 2 + caso() * 3.5; }
    this.battito -= dt; const sy = this.battito > 0 ? 0.15 : 1; u.occhi[0].scale.y = u.occhi[1].scale.y = sy;
    // piccolo rimbalzo quando tocca la pista
    if (this.rimb > 0) { this.rimb -= dt; u.corpo.position.y = Math.sin((0.4 - Math.max(this.rimb, 0)) / 0.4 * Math.PI) * 0.12; if (this.rimb <= 0) u.corpo.position.y = 0; }
    // sulla Luna, senza la calamita, tre balzi sempre più piccoli
    if (this.balzo > 0) { this.balzo += dt; const q = altoBalzo(this.balzo); u.corpo.position.y = Math.max(0, q); u.corpo.rotation.x = q < 0 ? 0 : -0.05 * Math.sin(this.balzo * 5); if (q < 0) this.balzo = 0; }
    // il robot aspirapolvere gli passa sotto: un saltino
    if (this.scavalca > 0) { this.scavalca = Math.max(0, this.scavalca - dt / 1.1); const q = 1 - this.scavalca; u.corpo.position.y = 4 * q * (1 - q) * 0.95; u.corpo.rotation.x = -0.1 * Math.sin(q * Math.PI * 2); }
    if (u.fiamme) { u.fiamme.visible = m.position.y > 0.05 || this.inPista; u.fiamme.scale.z = 1 + 0.22 * Math.sin(this.t * 43) + 0.12 * Math.sin(this.t * 71); }   // i razzi di Cosmo, accesi solo in volo
    // «no» con la testa quando si sbaglia posto
    if (this.no > 0) { this.no -= dt; u.corpo.rotation.y = Math.sin(this.no * 30) * 0.18 * (this.no / 0.5); if (this.no <= 0) u.corpo.rotation.y = 0; }
    // anello di selezione
    u.anello.visible = G.sel === this; if (u.anello.visible) { const k = 1 + Math.sin(G.t * 6) * 0.06; u.anello.scale.set(k, k, k); }
    this.fum.classList.toggle('scelto', G.sel === this);
  }
}

/* ---------------- camera: inquadra sempre tutto l'aeroporto ---------------- */
// il terreno deve stare fra la barra e il consiglio; il cielo (cerchio d'attesa, avvicinamento) può passare anche sotto la barra
function estremi(punti) {
  const e = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity };
  for (const p of punti) { const q = p.clone().applyMatrix4(camera.matrixWorldInverse);
    e.x0 = Math.min(e.x0, q.x); e.x1 = Math.max(e.x1, q.x); e.y0 = Math.min(e.y0, q.y); e.y1 = Math.max(e.y1, q.y); }
  return e;
}
// i quattro punti del giro d'attesa che devono stare nell'inquadratura (in cima allo schermo il fumetto va sotto l'aereo)
const puntiGiro = () => [V(CENTRO.x - RAGGIO - 1.5, CENTRO.y + 1, CENTRO.z), V(CENTRO.x + RAGGIO + 1.5, CENTRO.y + 1, CENTRO.z),
  V(CENTRO.x, CENTRO.y + 1.6, CENTRO.z - RAGGIO_Z), V(CENTRO.x, CENTRO.y + 1, CENTRO.z + RAGGIO_Z)];
let rifaiFile = null, VOLO = null, ARRIVO = null;   // (ARRIVO: il volo d'arrivo in un aeroporto nuovo, finché dura)
function adatta() {
  const w = window.innerWidth, h = window.innerHeight, asp = w / h;
  if (FILM) {   // il volo: la camera la muove volo.js; qui solo la misura della tela e il giro d'attesa (come sullo schermo largo)
    renderer.setSize(w, h, false); G.barraGiu = 0; RAGGIO = 8.6; RAGGIO_Z = 3.2; W_CERCHIO = 3.3 / RAGGIO; CENTRO.y = TERM.h + 2.4; CENTRO.z = -5.2;
    if (VOLO) VOLO.adatta(); return;
  }
  // il telefono girato (o la finestra cambiata): se adesso va meglio un'altra disposizione si ricostruisce l'aeroporto, aerei compresi
  if (!VETRINA && G.giorno && !G.fine && Object.keys(STAZ).length && scegliDisposizione(conAcquisti(G.giorno)).i !== DISP.i) {
    clearTimeout(rifaiFile);
    rifaiFile = setTimeout(() => { if (!G.fine && scegliDisposizione(conAcquisti(G.giorno)).i !== DISP.i) ricostruisci(); }, 400);
  }
  renderer.setSize(w, h, false);
  // quanto spazio prendono la barra in alto (tutta la larghezza) e il consiglio in basso a sinistra (a destra il prato scende fin quasi al bordo)
  const su = (document.getElementById('barra').getBoundingClientRect().bottom + 5) / h;
  const kc = document.getElementById('consiglio'), cr = kc.getBoundingClientRect(), sk = getComputedStyle(kc);
  // quanto può diventare alto: sui telefoni i messaggi lunghi vanno su due righe
  const altK = sk.whiteSpace === 'nowrap' ? 36 : parseFloat(sk.fontSize) * 1.2 * 2 + parseFloat(sk.paddingTop) + parseFloat(sk.paddingBottom) + parseFloat(sk.borderTopWidth) + parseFloat(sk.borderBottomWidth);
  const nellaBarra = sk.position === 'static';   // (27/12 sera) sul telefono in orizzontale il consiglio sta nella barra: in basso non copre niente
  const giu = nellaBarra ? 0 : (h - cr.bottom + Math.max(cr.height, altK) + 6) / h;
  // il consiglio copre solo l'angolo in basso a sinistra: fin dove arriva quando il messaggio è lungo (la sua larghezza massima)
  const finoA = nellaBarra ? -1 : (cr.left + (parseFloat(getComputedStyle(kc).maxWidth) || 0.46 * w) + 8) / w;
  G.barraGiu = su * h;
  // (27/12 sera) nell'angolo in basso a destra c'è la lente dello zoom: anche lì l'aeroporto si ferma più in alto
  const lente = document.getElementById('b-zoom').getBoundingClientRect(), daL = lente.width ? (lente.left - 6) / w : 2, giuL = lente.width ? (h - lente.top + 4) / h : 0;
  G.pieLibero = h * (1 - Math.max(giu, giuL)) - 2;   // fin dove arrivano i segnalini al bordo: sopra il consiglio e la lente
  // (27/12: «con l'iPhone in orizzontale alcuni comandi, come i segnalini delle piste, vengono coperti») le zone che il telefono
  // copre: la tacca della fotocamera e gli angoli tondi ai lati, la barretta in basso. L'aeroporto sta dentro la parte sicura
  const sic = getComputedStyle(document.getElementById('sicuro'));
  // (27/12 sera) ai lati ne bastano i quattro quinti: la fotocamera non arriva più in là, e l'aeroporto guadagna un po' di larghezza
  const sl = (parseFloat(sic.paddingLeft) || 0) * 0.8 / w, sr = (parseFloat(sic.paddingRight) || 0) * 0.8 / w, sb = Math.max(0.015, (parseFloat(sic.paddingBottom) || 0) / h + 0.005);
  const fs = (sl + 1 - sr) / 2;   // il centro della parte sicura, da sinistra (0) a destra (1)
  // l'inquadratura con una certa inclinazione della camera
  const inquadra = seno => {
    if (seno) {
      const o = Math.hypot(SBIECO, 1), cos = Math.sqrt(1 - seno * seno); DIR_CAM.set(SBIECO / o * cos, seno, cos / o);
      // il giro d'attesa: largo e poco profondo sopra il terminal, così non copre le piazzole
      RAGGIO = clamp((DISP.xb - DISP.xa) / 2 * 0.5, 7.4, 11); RAGGIO_Z = 2.3; W_CERCHIO = 3.3 / RAGGIO;
      CENTRO.y = Math.max(4.4, TERM.h + 1.4); CENTRO.z = -5.2;
      if (PUNTI_CIELO.length >= 4) PUNTI_CIELO.splice(PUNTI_CIELO.length - 4, 4, ...puntiGiro());
    }
    camera.position.copy(MIRA).addScaledVector(DIR_CAM, 150); camera.lookAt(MIRA); camera.updateMatrixWorld();
    const T = estremi(PUNTI_TERRA), A = estremi(PUNTI_CIELO), TT = PUNTI_TERRA.map(p => p.clone().applyMatrix4(camera.matrixWorldInverse));
    const x0 = Math.min(T.x0, A.x0), x1 = Math.max(T.x1, A.x1), cx = (x0 + x1) / 2;
    // per un'altezza H, dove può stare il bordo basso b dell'inquadratura?
    // (27/12 sera) lato: se ai lati avanza spazio l'aeroporto può spostarsi verso destra (0 al centro, 1 tutto a destra), così il
    // consiglio in basso a sinistra non gli sta sotto e non gli ruba altezza
    const centro = (H, lato) => cx + (0.5 - fs) * H * asp - lato * Math.max(0, (H * asp * (1 - sl - sr) - (x1 - x0) * 1.012) / 2);
    const intervallo = (H, lato) => {
      const W = H * asp, cxF = centro(H, lato); let basso = A.y0 - sb * H;
      for (const q of TT) { const u = (q.x - cxF) / W + 0.5; basso = Math.min(basso, q.y - (u < finoA ? giu : u > daL ? giuL : sb) * H); }
      return [Math.max(T.y1, A.y1) - (1 - su) * H, basso];
    };
    const minimo = Math.max((x1 - x0) * 1.012 / (asp * Math.max(0.5, 1 - sl - sr)), (T.y1 - T.y0) / (1 - su - sb)); let F = null;
    for (const lato of [0, 0.35, 0.7, 1]) {
      let H = minimo;
      for (let i = 0; i < 160; i++) { const [lo, hi] = intervallo(H, lato); if (lo <= hi) break; H *= 1.008; }
      H *= 1.004;
      if (F && H > F.H * 0.985) continue;   // di lato solo se si guadagna davvero
      const [lo, hi] = intervallo(H, lato);
      F = { H, b: Math.min(hi, Math.max(lo, (T.y0 + T.y1) / 2 - (Math.max(giu, sb) + 1 - su) / 2 * H)), cxF: centro(H, lato) };
    }
    return F;
  };
  // (27/12 sera) l'inclinazione che fa vedere tutto più grande: più di fronte dove manca l'altezza (il telefono in orizzontale), più
  // dall'alto dove ce n'è. A parità, più dall'alto: le righe si coprono meno
  let F = null;
  if (VETRINA) F = inquadra(0);
  else { let q = 0, s0 = 0; for (const s of ELEV) { const f = inquadra(s), v = (0.7 + 0.3 * s) / f.H; if (v > q) { q = v; s0 = s; } } F = inquadra(s0); }
  const { H, b, cxF } = F, W = H * asp;
  Object.assign(camera, { left: cxF - W / 2, right: cxF + W / 2, top: b + H, bottom: b, near: 1, far: 320 });
  ZOOM.base = { left: camera.left, right: camera.right, top: camera.top, bottom: camera.bottom };
  applicaZoom();   // (con lo zoom acceso si resta ingranditi sullo stesso punto)
}
window.addEventListener('resize', adatta); window.addEventListener('orientationchange', () => setTimeout(adatta, 200));

/* ---------------- tocchi ---------------- */
const raggio = new THREE.Raycaster(), ndc = new THREE.Vector2();
// (27/12) gli aerei toccati, dal più vicino al dito al più lontano (sullo schermo, non lungo il raggio): l'area per toccarli è larga,
// e prima vinceva il primo lungo il raggio, magari un altro aereo lì accanto. «pieno»: il dito è proprio sull'aereo, non solo vicino
function colpisci(x, y) {
  const r = tela.getBoundingClientRect(); ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
  raggio.setFromCamera(ndc, camera);
  const hits = raggio.intersectObjects(PICK, false); if (!hits.length) return null;
  const hb = hits.find(h => h.object.userData.bersaglio), pxu = r.width / (camera.right - camera.left);
  const aerei = [...new Set(hits.filter(h => h.object.userData.aereo).map(h => h.object.userData.aereo))].map(a => {
    tmpP.copy(a.m.position); tmpP.y += a.u.faccia.Y * a.scala; tmpP.project(camera);
    const d = Math.hypot((tmpP.x + 1) / 2 * r.width + r.left - x, (1 - tmpP.y) / 2 * r.height + r.top - y);
    return { a, d, pieno: d < a.lung * 0.3 * pxu };
  }).sort((p, q) => p.d - q.d);
  let mir = !!MIR.m && hits.some(h => h.object === MIR.sfera);   // (28/12) il miraggio, se il dito è più vicino a lui che a un aereo vero
  if (mir && aerei.length) { tmpP.copy(MIR.m.position); tmpP.y += 1.7; tmpP.project(camera); mir = Math.hypot((tmpP.x + 1) / 2 * r.width + r.left - x, (1 - tmpP.y) / 2 * r.height + r.top - y) < aerei[0].d; }
  return { aereo: aerei.length ? aerei[0].a : null, aerei, bersaglio: hb ? hb.object.userData.bersaglio : null, miraggio: mir };
}
function flash(t) { G.flash = 1.8; G.flashTesto = t; }
// perché lì adesso non si può andare: l'imprevisto («La pista 2 è ghiacciata»), se no «La pista 2 è occupata»
const occupatoDetto = st => IMPR.detto(st) || nome(st, 2);
// dopo una prenotazione l'aereo resta scelto, così si toccano in fila tutte le sue tappe; si chiude da solo quando è tutto prenotato
const restaScelto = a => { G.sel = a.daAggiungere() ? a : null; };
function comanda(h) {
  if (!h) { G.sel = null; return; }
  if (h.miraggio && !(G.sel && h.bersaglio && G.sel.cosaFa(h.bersaglio))) { prendiMiraggio(); return; }
  // (27/12) con un aereo scelto, un tocco su un posto dove lui può andare vale come prenotazione, anche se lì c'è (o passa) un altro
  // aereo: per scegliere l'altro bisogna toccarlo proprio addosso, o toccare il suo fumetto. Prima vinceva sempre l'aereo lì
  // accanto, e il tocco dopo prenotava per lui: «non prende la destinazione giusta»
  if (G.sel && h.bersaglio && h.aereo && G.sel.cosaFa(h.bersaglio)) {
    const altro = (h.aerei || []).find(x => x.pieno && x.a !== G.sel);
    h = altro ? { aereo: altro.a } : { bersaglio: h.bersaglio };
  }
  // toccare un aereo vuol dire scegliere lui; per prenotare un posto occupato si tocca il suo bollino, o il posto (vedi sopra)
  if (h.aereo) {
    IMPR.trovato(h.aereo);   // nella nebbia: trovato, il suo fumetto si vede di nuovo
    const a = h.aereo, ora = performance.now(), doppio = G.tocco && G.tocco.a === a && ora - G.tocco.t < 400;
    G.tocco = { a, t: ora };
    // due tocchi su un aereo in volo: sceglie da solo una pista libera e atterra (e resta scelto per le tappe dopo)
    if (doppio && a.inCielo() && !a.pistaPrenotata() && !a.perso) {
      G.tocco = null; const p = PISTE.find(liberaPerAtterrare) || PISTE[0]; a.pistaAuto = p; a.prenota(p); segnaOk(p); restaScelto(a); maninaFatta(); return;
    }
    if (a.scelte().length) G.sel = G.sel === a ? null : a;
    else flash(a.perso ? tr(`Se ne va arrabbiat${oa(a)}…`, 'It is leaving angry…') : a.finito ? tr('Ha finito: va a decollare', 'All done: it is going to take off') : a.stato === 'atterra' ? tr('Sta atterrando…', 'Landing…') : a.serv && !a.coda.length ? tr('Dopo questo ha finito: poi decolla da solo', 'After this it is done: then it takes off by itself') : tr('Ha già tutte le tappe prenotate', 'All its stops are already booked'));
    return;
  }
  if (!h.bersaglio) { G.sel = null; return; }
  const b = h.bersaglio; let a = G.sel;
  // (27/12) il posto fermo per un imprevisto: toccarlo chiama anche lo spazzaneve o la cisterna, o fa volare via i gabbiani
  if (IMPR.tocca(b) && !(a && a.cosaFa(b))) return;
  // (27/12) senza un aereo scelto, il posto toccato non va più da solo all'unico aereo che può andarci (si finiva per prenotare
  // per un aereo diverso da quello che si pensava): solo se in giro c'è un aereo solo, e allora non ci si può sbagliare
  if (!a) { const vivi = G.aerei.filter(x => !x.perso && !x.finito); if (vivi.length === 1 && vivi[0].prenotabili().includes(b)) a = vivi[0]; }
  if (!a) { flash(tr("Prima tocca l'aeroplanino", 'First tap the little plane')); return; }
  // se è libero ci va subito; se è occupato la tappa resta prenotata; se ha già una tappa così, la cambia
  if (a.manda(b)) { segnaOk(b); restaScelto(a); maninaFatta(); }
  else if (a.piano().some(x => x.st === b)) flash(a.perche(b));   // è già una sua tappa: lo dice, senza «oh-oh»
  else { a.dici_no(); flash(a.motivoNo || a.perche(b)); a.motivoNo = null; }
}
tela.addEventListener('pointerdown', e => {
  if (G.pausa || VETRINA) return;
  SUONI.sblocca();
  if (e.pointerType === 'mouse' && ZOOM.k <= 1 && !PAN.p) { if (e.button === 0) toccoSulGioco(e.clientX, e.clientY); return; }
  prendiDito(e);
});
// un dito (o il mouse, con lo zoom) che tocca il gioco; fai: cosa succede se è un tocco senza trascinare (se no si guarda cosa c'è sotto)
function prendiDito(e, fai) {
  // (27/12, tarda sera) il primo dito che tocca: non ce ne sono altri. Se di uno di prima non si è saputo che si è alzato, si dimentica
  // qui: se no restava «appoggiato» per sempre e ogni tocco dopo sembrava uno zoom con due dita
  if (e.isPrimary) { ZOOM.dita.clear(); panoramaLascia(false); }
  try { tela.setPointerCapture(e.pointerId); } catch (er) { }
  ZOOM.dita.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t0: performance.now(), fai });
  iniziaPresa(ZOOM.dita.size === 1);
}

/* ---------------- lo zoom (richiesta del 25/12, a tarda sera: «rendiamo il gioco zoomabile su iphone e su ipad, perché i nuovi
   acquisti sono piccolissimi») ----------------
   Due dita che si allargano ingrandiscono (fino a 4 volte), che si stringono rimpiccioliscono; con lo zoom un dito trascina
   l'aeroporto, e un tocco senza trascinare sceglie l'aereo o il posto, come sempre. Sul computer la rotellina (o due dita sul
   trackpad) ingrandisce attorno alla freccia, e col mouse si trascina. Non si esce mai dall'inquadratura intera; il bottone
   con la lente in basso a destra torna a vedere tutto. Gli aerei arrivano sempre dal bordo dello schermo intero. */
const ZOOM = { k: 1, u: 0.5, v: 0.5, base: null, dita: new Map(), presa: null, max: 4, meta: null, vuoto: null };
const LENTE = piu => `<svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="#fff" stroke-width="2.4"/><path d="M15.4 15.4l5.2 5.2M7.6 10.5h5.8${piu ? 'M10.5 7.6v5.800' : ''}" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>`;
// (27/12 sera) la vista va da sola, con dolcezza, dove le si dice: ingrandita attorno a un punto, o di nuovo tutto l'aeroporto
function vistaTutta() { ZOOM.meta = { k: 1, u: ZOOM.u, v: ZOOM.v }; }
function vistaSu(p, k = 2.2) {   // p: un punto della vista della camera
  const B = ZOOM.base; if (!B) return; k = clamp(k, 1, ZOOM.max);
  const LW = B.right - B.left, LH = B.top - B.bottom, W = LW / k, H = LH / k;
  ZOOM.meta = { k, u: clamp((p.x - W / 2 - B.left) / (LW - W), 0, 1), v: clamp((p.y - H / 2 - B.bottom) / (LH - H), 0, 1) }; zoomUsato();
}
function aggiornaZoom(dt) {
  const M = ZOOM.meta; if (!M) return;
  const q = 1 - Math.exp(-dt * 11), da = ZOOM.k;
  ZOOM.k = Math.exp(Math.log(da) + (Math.log(M.k) - Math.log(da)) * q);
  if (da <= 1.001) { ZOOM.u = M.u; ZOOM.v = M.v; } else { ZOOM.u += (M.u - ZOOM.u) * q; ZOOM.v += (M.v - ZOOM.v) * q; }
  if (Math.abs(ZOOM.k - M.k) < 0.004) { Object.assign(ZOOM, { k: M.k, u: M.u, v: M.v, meta: null }); }
  applicaZoom();
}
// due tocchi veloci sul prato: si vede quel punto da vicino, o si torna a vedere tutto
function toccoSulPrato(x, y) {
  const o = performance.now(), v = ZOOM.vuoto;
  if (v && o - v.t < 380 && Math.hypot(v.x - x, v.y - y) < 40) { ZOOM.vuoto = null; if (ZOOM.k > 1) vistaTutta(); else vistaSu(vistaDa(x, y)); }
  else ZOOM.vuoto = { t: o, x, y };
}
// il tocco (non trascinato) sul gioco: l'aereo, il posto, o il prato
function toccoSulGioco(x, y) { const h = colpisci(x, y); if (!h || (!h.aereo && !h.miraggio && (!h.bersaglio || !G.sel))) toccoSulPrato(x, y); else ZOOM.vuoto = null; comanda(h); }
/* ---------------- il panorama (27/12 pomeriggio: «aggiungi anche lo zoom con due dita per vedere il panorama») ----------------
   Dalla vista intera, due dita che si stringono ancora (o la rotellina) allontanano e abbassano la camera, fino a vedere l'orizzonte:
   il mare attorno all'isola, le montagne, la città. Un dito gira la vista; un tocco, le due dita che si allargano o la lente tornano al
   gioco. Intanto gli aeroplanini si muovono, ma la pazienza è ferma e non ne arrivano altri: si guarda con calma.
   p = quanto si è lontani adesso (0 il gioco, 1 il panorama); m = dove si sta andando; dita = lo stanno decidendo le dita */
const PAN = { p: 0, m: 0, az: innerWidth < innerHeight * 0.8 ? 0.14 : 0.3, el: LUNA ? 0.2 : 0.3, dita: false, acceso: false, L: null, mira: V(0, 0, 0), rot: { t: 0, z0: 1, fine: 0 } }, PAN_VISTO = 'aeroportino.panorama';
const guarda = () => PAN.p > 0.15 || PAN.m === 1;
const panoramaDa = z => clamp((0.96 - z) / 0.42, 0, 1);   // z: di quanto si sono strette le dita (1 = la vista intera)
function panoramaDito(p) { PAN.dita = true; PAN.p = PAN.m = p; }
function panoramaLascia(era) { if (!PAN.dita) return; PAN.dita = false; PAN.m = PAN.p > (era ? 0.72 : 0.28) ? 1 : 0; if (PAN.m) try { localStorage.setItem(PAN_VISTO, '1'); } catch (e) { } }
function panoramaVia() { Object.assign(PAN, { p: 0, m: 0, dita: false }); aggiornaPanorama(0); }   // subito, senza movimento
function aggiornaPanorama(dt) {
  if (!PAN.dita && PAN.p !== PAN.m) { const d = PAN.m - PAN.p, passo = Math.max(Math.abs(d) * (1 - Math.exp(-dt * 6)), dt * 0.4); PAN.p = Math.abs(d) <= passo ? PAN.m : PAN.p + Math.sign(d) * passo; }
  const si = PAN.acceso = PAN.p > 0; document.body.classList.toggle('panorama', PAN.p > 0.03);
  if (!si) { if (PAN.L) PAN.L.accendi(false); if (!PAN.m) { PAN.az = innerWidth < innerHeight * 0.8 ? 0.14 : 0.3; PAN.el = LUNA ? 0.2 : 0.3; } return; }
  if (!PAN.L) PAN.L = creaLontano({ THREE, V, clamp, scena, camera, terra: TERRA, mesh, FUORI, LUOGO, MIRA, DIR_CAM });
  const B = ZOOM.base || camera, piedi = innerWidth < innerHeight * 0.8, H = B.top - B.bottom; PAN.L.accendi(true);
  PAN.mira.set(DISP ? (DISP.xa + DISP.xb) / 2 : 0, 0, ((DISP ? DISP.zS : 8) - (piedi ? 6 : 14)) / 2);
  // (in verticale più lontano, se no l'aeroporto esce dai lati, e più dall'alto; girando ci si alza ancora un po', sopra a quello che c'è davanti)
  PAN.L.punta(1 - PAN.p, { az: PAN.az, el: Math.min(0.95, PAN.el + (piedi ? 0.12 : 0) + 0.2 * Math.max(0, Math.abs(PAN.az) - 0.3)), vede: piedi ? Math.max(88, H * 1.75) : Math.max(44, H * 1.25), fov: piedi ? 58 : 44, mira: PAN.mira });
  PAN.L.cielo.material.color.setScalar(clamp(emisfero.intensity / 1.25, 0.5, 1.1));   // col temporale si scurisce anche il cielo
}
const ZOOM_VISTO = 'aeroportino.zoom';
function zoomUsato() { try { localStorage.setItem(ZOOM_VISTO, '1'); } catch (e) { } }
function vistaDa(px, py) {   // il punto dello schermo nella vista della camera
  const r = tela.getBoundingClientRect();
  return { x: camera.left + (px - r.left) / r.width * (camera.right - camera.left), y: camera.top - (py - r.top) / r.height * (camera.top - camera.bottom) };
}
function applicaZoom() {
  const B = ZOOM.base; if (!B) return;
  const LW = B.right - B.left, LH = B.top - B.bottom, W = LW / ZOOM.k, H = LH / ZOOM.k;
  const x0 = B.left + (LW - W) * ZOOM.u, y0 = B.bottom + (LH - H) * ZOOM.v;
  Object.assign(camera, { left: x0, right: x0 + W, bottom: y0, top: y0 + H });
  camera.updateProjectionMatrix();
  const b = document.getElementById('b-zoom'), piu = ZOOM.k <= 1;
  if (b.dataset.piu !== String(piu)) { b.dataset.piu = String(piu); b.innerHTML = LENTE(piu); b.setAttribute('aria-label', piu ? tr('Vedi da vicino', 'Look closer') : tr("Vedi tutto l'aeroporto", 'See the whole airport')); }
}
function zoomA(k, p, px, py) {   // ingrandisce di k tenendo il punto della vista p sotto il punto dello schermo (px, py)
  const B = ZOOM.base; if (!B) return;
  const r = tela.getBoundingClientRect(); ZOOM.meta = null;
  ZOOM.k = clamp(k, 1, ZOOM.max); if (ZOOM.k < 1.03) ZOOM.k = 1;
  const LW = B.right - B.left, LH = B.top - B.bottom, W = LW / ZOOM.k, H = LH / ZOOM.k;
  const left = p.x - (px - r.left) / r.width * W, bottom = p.y + (py - r.top) / r.height * H - H;
  ZOOM.u = LW - W > 1e-6 ? clamp((left - B.left) / (LW - W), 0, 1) : 0.5;
  ZOOM.v = LH - H > 1e-6 ? clamp((bottom - B.bottom) / (LH - H), 0, 1) : 0.5;
  applicaZoom();
}
function iniziaPresa(tocco) {   // la presa riparte ogni volta che cambia il numero delle dita
  const d = [...ZOOM.dita.values()];
  if (!d.length) { ZOOM.presa = null; return; }
  if (d.length > 1) { ZOOM.meta = null; zoomUsato(); }
  const mx = d.reduce((t, f) => t + f.x, 0) / d.length, my = d.reduce((t, f) => t + f.y, 0) / d.length;
  ZOOM.presa = { era: PAN.p > 0, z0: PAN.p > 0 ? 0.96 - 0.42 * PAN.p : ZOOM.k, az0: PAN.az, el0: PAN.el, mx, my, tocco: tocco && d.length === 1, k0: ZOOM.k, d0: d.length > 1 ? Math.max(20, Math.hypot(d[0].x - d[1].x, d[0].y - d[1].y)) : 0, p: vistaDa(mx, my) };
}
// (27/12, tarda sera) il dito si segue su tutta la pagina, non sulla tela: con Safari un dito appoggiato su un fumetto o su un segnalino
// resta loro anche dopo setPointerCapture, e alla tela non arrivava mai che si era alzato: sull'iPhone non si sceglieva più niente
window.addEventListener('pointermove', e => {
  const f = ZOOM.dita.get(e.pointerId), P = ZOOM.presa; if (!f || !P) return;
  f.x = e.clientX; f.y = e.clientY;
  // quanto può scivolare il dito ed essere ancora un tocco: poco solo se con lo zoom si può trascinare la vista
  if (P.tocco && Math.hypot(f.x - f.x0, f.y - f.y0) > (ZOOM.k <= 1 && !PAN.p ? 28 : f.fai ? 20 : 10)) P.tocco = false;
  if (P.tocco) return;
  const d = [...ZOOM.dita.values()], mx = d.reduce((t, q) => t + q.x, 0) / d.length, my = d.reduce((t, q) => t + q.y, 0) / d.length;
  // il panorama: solo se le dita partono dalla vista intera (chi torna indietro da vicino si ferma lì, senza finirci per sbaglio)
  if (d.length > 1 && (P.era || P.z0 < 1.03)) {
    const z = P.z0 * Math.hypot(d[0].x - d[1].x, d[0].y - d[1].y) / P.d0, p = panoramaDa(z);
    if (P.era || p > 0 || PAN.p > 0) { panoramaDito(p); return; }
  }
  if (P.era) { if (d.length === 1 && PAN.m) { PAN.az = clamp(P.az0 - (mx - P.mx) / tela.clientWidth * 1.9, -1, 1); PAN.el = clamp(P.el0 + (my - P.my) / tela.clientHeight * 0.9, 0.17, 0.85); } return; }
  zoomA(d.length > 1 ? P.k0 * Math.hypot(d[0].x - d[1].x, d[0].y - d[1].y) / P.d0 : ZOOM.k, P.p, mx, my);
});
function finePresa(e) {
  const f = ZOOM.dita.get(e.pointerId); if (!f) return;
  const P = ZOOM.presa; ZOOM.dita.delete(e.pointerId);
  if (P && ZOOM.dita.size === 1) panoramaLascia(P.era);
  if (P && P.tocco && PAN.p > 0) { if (e.type === 'pointerup' && !G.pausa) PAN.m = 0; }   // un tocco nel panorama: si torna a giocare
  else if (P && P.tocco && e.type === 'pointerup' && !G.pausa && (f.fai || performance.now() - f.t0 < 800)) { if (f.fai) f.fai(); else toccoSulGioco(f.x, f.y); }
  iniziaPresa(false);   // con le dita che restano si continua a trascinare, mai un tocco
}
window.addEventListener('pointerup', finePresa); window.addEventListener('pointercancel', finePresa);
tela.addEventListener('wheel', e => {
  if (VETRINA || G.pausa) return; e.preventDefault();
  // il panorama anche con la rotellina: solo se si comincia a girarla dalla vista intera
  const o = performance.now(), R = PAN.rot; if (o - R.t > 220) R.z0 = PAN.p > 0 ? 0 : ZOOM.k <= 1.001 ? 1 : 2; R.t = o;
  if (R.z0 === 0 || PAN.p > 0 || (R.z0 === 1 && ZOOM.k <= 1 && e.deltaY > 0)) {
    panoramaDito(clamp(PAN.p + e.deltaY * (e.ctrlKey ? 0.02 : 0.0034), 0, 1)); clearTimeout(R.fine); R.fine = setTimeout(() => panoramaLascia(R.z0 === 0), 170); return;
  }
  zoomA(ZOOM.k * Math.exp(-e.deltaY * (e.ctrlKey ? 0.012 : 0.0018)), vistaDa(e.clientX, e.clientY), e.clientX, e.clientY);
}, { passive: false });
for (const t of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(t, e => e.preventDefault());   // (Safari: niente zoom della pagina)
// la lente: col più si vede da vicino l'aereo scelto (o quello che aspetta te), col meno di nuovo tutto
document.getElementById('b-zoom').addEventListener('click', () => {
  if (G.pausa || VETRINA) return;
  if (PAN.p > 0) { PAN.m = 0; return; }
  if (ZOOM.k > 1 || (ZOOM.meta && ZOOM.meta.k > 1)) { vistaTutta(); return; }
  const a = piuUrgente(); tmpP.copy(a ? a.m.position : MIRA).applyMatrix4(camera.matrixWorldInverse); vistaSu({ x: tmpP.x, y: tmpP.y });
});
// sopra il gioco: il fumetto sceglie il suo aereo, il bollino prenota il suo posto
strato.addEventListener('pointerdown', e => {
  const bo = e.target.closest('.bollino'), fu = e.target.closest('.fumetto') || e.target.closest('.canto'), im = e.target.closest('.impr');
  if (G.pausa || VETRINA || (!bo && !fu && !im)) return;
  e.preventDefault(); SUONI.sblocca();
  const fai = im ? () => IMPR.tocca() : bo ? () => comanda({ bersaglio: bo.dataset.id }) : () => { if (fu.aereo && G.aerei.includes(fu.aereo)) comanda({ aereo: fu.aereo }); };
  // (27/12 sera) col dito vale quando lo si alza: così lo zoom con due dita parte anche se un dito capita su un fumetto o un segnalino
  if (e.pointerType === 'mouse') { if (e.button === 0) fai(); } else prendiDito(e, fai);
});

/* ---------------- i segnalini dei posti ----------------
   Quando un aeroplanino è scelto, dove può andare compare un segnalino giallo che saltella (blu con la «P» sulle piazzole di sosta):
   si tocca anche se sul posto c'è un altro aereo. Piccolo e fermo dove può andare al posto di una tappa già scelta.
   Quando prenoti, lì compare un attimo un «✓». Niente numeri: i numeri stanno sui cartelli degli edifici e nel fumetto. */
const BOLLINI = {};
const FRECCIA = '<svg viewBox="0 0 24 24"><path d="M6 9.5l6 6 6-6" fill="none" stroke="#2b2a28" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const SPUNTA = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.6 4.6L19 7.6" fill="none" stroke="#3fa66b" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function aSchermo(x, z) {
  tmpP.set(x, 0.06, z).project(camera);
  return `translate(${((tmpP.x + 1) / 2 * tela.clientWidth).toFixed(1)}px,${((1 - tmpP.y) / 2 * tela.clientHeight).toFixed(1)}px)`;
}
function bollino(id) {
  let el = BOLLINI[id];
  if (!el) {
    el = BOLLINI[id] = document.createElement('div'); el.className = 'bollino' + (eSosta(id) ? ' sosta' : ''); el.dataset.id = id;
    // (27/12 sera) sulle piste il numero, lo stesso del cartello: quando sono tre si vede subito quale si tocca
    el.innerHTML = `<div class="dentro"><b>${eSosta(id) ? 'P' : RUNWAY[id] && PISTE.length > 1 ? RUNWAY[id].k : FRECCIA}</b></div>`; strato.appendChild(el);
  }
  return el;
}
function aggiornaBollini(ok, prossimi) {
  for (const id in BOLLINI) if (!ok.includes(id)) BOLLINI[id].classList.remove('si');
  const w = tela.clientWidth, h = tela.clientHeight, m = h <= 500 ? 30 : 34, su = (G.barraGiu || 0) + m + 14, giu = G.pieLibero || h - 16, fuori = [];
  for (const id of ok) {
    const d = STAZ[id] || RUNWAY[id]; if (!d) continue;
    const el = bollino(id), prox = prossimi.includes(id);
    el.classList.add('si'); el.classList.toggle('alt', !prox);
    tmpP.set(d.tx, 0.06, d.tz).project(camera);
    let x = (tmpP.x + 1) / 2 * w, y = (1 - tmpP.y) / 2 * h;
    // (27/12 sera) con lo zoom, le prossime tappe che restano fuori dallo schermo hanno il segnalino al bordo, dalla loro parte: si
    // toccano lì, senza dover spostare la vista. Se sono vicine si mettono in fila, una accanto all'altra
    const via = ZOOM.k > 1 && prox && (x < 8 || x > w - 8 || y < su - m || y > giu + 6);
    if (via) {
      const ox = x, oy = y; x = clamp(x, m, w - m); y = clamp(y, su, giu);
      const diLato = ox < m || ox > w - m, verso = diLato ? (y > h / 2 ? -1 : 1) : (x > w / 2 ? -1 : 1);
      for (let g = 0; g < 12 && fuori.some(q => Math.hypot(q[0] - x, q[1] - y) < m + 8); g++) if (diLato) y = clamp(y + verso * 12, su, giu); else x = clamp(x + verso * 12, m, w - m);
      fuori.push([x, y]);
    }
    el.classList.toggle('fuori', via);
    el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
  }
}
/* ---------------- la manina (27/12) ----------------
   La prima giornata, e appena finito il tutorial, una mano animata tocca da sola il punto giusto: prima l'aereo che aspetta te,
   poi il segnalino della sua prossima tappa, con la scritta di cosa toccare. Dopo sei prenotazioni fatte si ritira. */
const MANINA = { attiva: false, fatte: 0, el: null, testo: null };
function avviaManina() { MANINA.attiva = true; MANINA.fatte = 0; }
function maninaFatta() {
  if (MANINA.attiva && ++MANINA.fatte >= 6) { MANINA.attiva = false; try { localStorage.setItem('aeroportino.manina', '1'); } catch (e) { } }
}
function aggiornaManina(prossimi) {
  let el = MANINA.el;
  if (!el) { el = MANINA.el = document.createElement('div'); el.id = 'manina'; el.innerHTML = `<span class="onda"></span><svg viewBox="-14 -4 44 44">${MANO}</svg><b></b>`; strato.appendChild(el); }
  const w = tela.clientWidth, h = tela.clientHeight;
  let x = null, y = 0, testo = '';
  // solo le cose che servono davvero: la pista per atterrare e le tappe a terra (la pista per partire è facoltativa)
  const serve = a => !a.perso && !a.finito && ((a.inCielo() && !a.pistaPrenotata()) || a.prenotabili().some(s => !eSosta(s)));
  if (MANINA.attiva && !G.pausa && !G.fine && $('giorno').hidden && !VETRINA) {
    if (G.sel) {   // l'aereo è scelto: il segnalino della prossima tappa (il cerchio giallo sta sopra il posto)
      const id = serve(G.sel) && (prossimi.find(p => !eSosta(p)) || prossimi[0]), d = id && (STAZ[id] || RUNWAY[id]);
      if (d) { tmpP.set(d.tx, 0.06, d.tz).project(camera); x = (tmpP.x + 1) / 2 * w; y = (1 - tmpP.y) / 2 * h - (h <= 500 ? 20 : 23); testo = tr('Tocca ', 'Tap ') + nome(id); }
    } else {       // nessun aereo scelto: quello che aspetta te
      const a = G.aerei.find(x => serve(x) && x.scelte().length);
      if (a) { tmpP.copy(a.m.position); tmpP.y += a.u.faccia.Y * a.scala; tmpP.project(camera); x = (tmpP.x + 1) / 2 * w; y = (1 - tmpP.y) / 2 * h; testo = tr('Tocca ', 'Tap ') + a.nome; }
    }
  }
  const dentro = x !== null && x > 6 && x < w - 6 && y > (G.barraGiu || 0) && y < h - 6;
  el.classList.toggle('si', dentro);
  if (!dentro) return;
  el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
  el.classList.toggle('sx', x > w - 170);
  if (testo !== MANINA.testo) { MANINA.testo = testo; el.lastChild.textContent = testo; }
}
function segnaOk(id) {   // il «✓» sul posto appena prenotato
  const d = STAZ[id] || RUNWAY[id]; if (!d) return;
  const el = document.createElement('div'); el.className = 'ok'; el.innerHTML = `<i>${SPUNTA}</i>`;
  el.style.transform = aSchermo(d.tx, d.tz); strato.appendChild(el); setTimeout(() => el.remove(), 1100);
}

/* ---------------- barra, consigli, aiuto ---------------- */
const $ = id => document.getElementById(id);
function aggiornaConti() {
  $('c-partiti').textContent = G.partiti; $('c-pass').textContent = G.passeggeri; $('c-monete').textContent = NEG.monete;
  { const q = $('q-luogo'), si = luoghiMiei().length > 1; q.hidden = !si; if (si && q.dataset.l !== LUOGO) { q.dataset.l = LUOGO; q.innerHTML = ICONA_LUOGHI[LUOGO]; q.title = QUI.nome; } }
  $('c-giorno').textContent = (luoghiMiei().length > 1 ? QUI.nome + ' · ' : '') + tr('Giornata ', 'Day ') + G.giorno + tr(' · aerei ', ' · planes ') + G.arrivati + '/' + giornata(G.giorno).aerei;
  invitoNegozio();
}
// L'INVITO AL NEGOZIO (richiesta del 25/12 sera): appena le monete bastano per l'acquisto più utile, il sacchetto giallo pulsa e
// in basso compare per qualche secondo una riga; anche le schede di inizio e fine giornata lo dicono. Più avanti le cose
// costano di più (secondo gate 200, terzo 300, i livelli fino a 400), quindi l'invito arriva in proporzione al punto del gioco.
// L'ordine segue com'era una volta la crescita da sola: seconda piazzola, secondo gate, seconda pompa, seconda officina, terzo gate…
const ORDINE_ACQUISTI = [['sosta', 2], ['pista', 2], ['gate', 2], ['pompa', 2], ['officina', 2], ['pista', 3], ['gate', 3], ['lavaggio', 2], ['pompa', 3],
  ['officina', 3], ['sosta', 3], ['lavaggio', 3], ['sala', 1],
  ['gate', 'L2'], ['pompa', 'L2'], ['officina', 'L2'], ['lavaggio', 'L2'], ['gate', 'L3'], ['pompa', 'L3'], ['officina', 'L3'], ['lavaggio', 'L3']];
// i riscaldatori: in Montagna, dove gela spesso, subito dopo la seconda pista; in Campagna quando il resto c'è quasi tutto
ORDINE_ACQUISTI.splice(MONTI ? 2 : 11, 0, ['riscaldo', 1]); ORDINE_ACQUISTI.splice(MONTI ? 9 : 14, 0, ['riscaldo', 2]);
{ const suo = DESERTO ? 'pozzo' : LUNA ? 'calamita' : CAMERETTA ? 'pile' : ''; if (suo) { ORDINE_ACQUISTI.splice(3, 0, [suo, 1]); ORDINE_ACQUISTI.splice(10, 0, [suo, 2]); } }
// (27/12, a tarda sera: «se vedi che il gioco si fa difficile per un principiante suggerisci il prossimo acquisto») quanti secondi hanno
// aspettato gli aerei, in questa giornata, per ogni tipo di posto: dove c'è più fila c'è l'acquisto che serve di più
const ATTESE = { pista: 0, gate: 0, pompa: 0, officina: 0, lavaggio: 0, sosta: 0 }, FILA = 12;   // FILA: i secondi da cui conta come una fila vera
const AIUTO = { fra: 0, volte: 0, persi: 0 };
function nuovaAttesa() { for (const k in ATTESE) ATTESE[k] *= 0.4; Object.assign(AIUTO, { fra: 12, volte: 0, persi: 0 }); }   // (un po' resta: la scheda della giornata dopo lo ricorda)
function segnaAttesa(a, dt) {
  if (a.perso) return;
  const p = a.aspettaPosto;
  if (p && !IMPR.detto(p)) { ATTESE[tipoDi(p)] += dt; if (a.stato === 'fermo' && !eSosta(a.nodo) && !a.sostaLibera()) ATTESE.sosta += dt * 0.5; }
  else if (a.inAttesaPista && !IMPR.niente.decolli()) ATTESE.pista += dt * 0.5;
  else if (a.stato === 'cerchio' && !a.coda.length && !IMPR.niente.atterraggi() && !PISTE.some(liberaPerAtterrare)) ATTESE.pista += dt;
}
const PERCHE = { pista: tr('la pista', 'the runway'), gate: tr('il gate', 'the gate'), pompa: tr('la pompa', 'the pump'), officina: tr("l'officina", 'the workshop'), lavaggio: tr('il lavaggio', 'the wash'), sosta: tr('un posto dove fermarsi', 'somewhere to stop') };
function acquistoUtile() {   // quello che toglie la fila più lunga
  for (const [k, sec] of Object.entries(ATTESE).sort((a, b) => b[1] - a[1])) {
    if (sec < FILA) return null;
    const m = MERCE.find(x => x.k === k), q = quanti(k), l = NEG.livelli[k];
    if (q && q < MAX_POSTI[k]) return { id: k + (q + 1), k, utile: true, prezzo: m.piu[Math.min(NEG.extra[k] || 0, m.piu.length - 1)], testo: m.uno.split(':')[0] };
    if (q && l && l < m.max) return { id: k + 'L' + (l + 1), k, utile: true, prezzo: m.prezzi[l + 1], testo: PIU_GRANDI[k] };
  }
  return null;
}
// quando si vede che è dura (un aereo se n'è andato arrabbiato, o due si stanno spazientendo insieme), in basso il consiglio
// dell'acquisto giusto; al massimo tre volte in una giornata, e mai mentre c'è un altro messaggio
function suggerisci(dt) {
  if (VETRINA || TEST && !Q.has('mano') || G.pausa || G.fine || !dt) return;
  AIUTO.fra -= dt;
  if (AIUTO.fra > 0 || AIUTO.volte >= 3 || G.flash > 0) return;
  const dura = G.persi > AIUTO.persi || G.aerei.filter(a => !a.perso && !a.finito && a.paz < 0.35).length >= 2;
  if (!dura) return;
  const c = acquistoUtile(); if (!c) return;
  AIUTO.fra = 40; AIUTO.volte++; AIUTO.persi = G.persi;
  const manca = c.prezzo - NEG.monete;
  G.flash = 7; G.flashTesto = tr(`Troppa fila per ${PERCHE[c.k]}: `, `Too long a queue for ${PERCHE[c.k]}: `) + (manca <= 0 ? tr(`nel negozio puoi comprare ${c.testo}!`, `the shop has ${c.testo}!`) : tr(`con altri ${manca} TinEuro compri ${c.testo}`, `${manca} more TinEuro buy you ${c.testo}`));
  if (manca <= 0) { INVITO.visto = null; INVITO.detto = c.id; invitoNegozio(); SUONI.suona('moneta', { vol: 0.5, rate: 1.2 }); }
}
const SECONDO = { pozzo: tr("la ruota dell'acqua per il pozzo", 'the water wheel for the well'), calamita: tr('la calamita più forte', 'the stronger magnet'), pile: tr('le pile giganti', 'the giant batteries') };   // il secondo livello di quello che c'è solo in un aeroporto
const LUOGO_NUOVO = l => ({ id: 'luogo-' + l, luogo: l, prezzo: LUOGHI[l].prezzo, testo: LUOGHI[l].uno });   // un aeroporto da comprare
function acquistoConsigliato() {
  if (luogoPronto()) return LUOGO_NUOVO(luogoPronto());   // (richiesta del 27/12) un aeroporto nuovo prima di tutto il resto
  const utile = acquistoUtile(); if (utile) return utile;
  for (const [k, che] of ORDINE_ACQUISTI) {
    const m = MERCE.find(x => x.k === k), l = NEG.livelli[k];
    if (k === 'sala') { if (!l) return { id: 'sala', k, prezzo: m.prezzi[1], testo: tr("la sala d'attesa con la musica", 'the waiting room with music') }; continue; }
    if (k === 'riscaldo') { if (gelaQui() && l < che) return { id: k + che, k, prezzo: m.prezzi[l + 1], testo: l ? tr("il riscaldamento sotto l'asfalto", 'heating under the tarmac') : m.uno }; continue; }
    if (SECONDO[k]) { if (l < che) return { id: k + che, k, prezzo: m.prezzi[l + 1], testo: l ? SECONDO[k] : m.uno }; continue; }
    const q = quanti(k);
    if (!q) continue;   // il lavaggio, prima della giornata 5
    if (typeof che === 'number') { if (q < che) return { id: k + che, k, prezzo: m.piu[Math.min(NEG.extra[k] || 0, m.piu.length - 1)], testo: m.uno.split(':')[0] }; continue; }
    const liv = +che[1];
    if (q === MAX_POSTI[k] && l < liv) return { id: k + che, k, prezzo: m.prezzi[l + 1], testo: PIU_GRANDI[k] };
  }
  // (25/12, a tarda sera) quando c'è tutto: le cose per bellezza, un abbellimento e un travestimento a turno; la prima che le monete pagano
  const altri = [];
  if (prossimoLuogo()) altri.push(LUOGO_NUOVO(prossimoLuogo()));
  for (let i = 0; i < Math.max(BELLI.length, TRAV_NUOVI.length); i++) {
    const b = BELLI[i], t = TRAV_NUOVI[i];
    if (b && !NEG.belli[b.k]) altri.push({ id: 'bello-' + b.k, prezzo: b.prezzo, testo: b.uno });
    if (t && !NEG.trav.includes(t.id)) altri.push({ id: 'trav-' + t.id, prezzo: t.prezzo, testo: EN ? t.unoEn : t.uno });
  }
  return altri.find(c => NEG.monete >= c.prezzo) || altri[0] || null;
}
const PIU_GRANDI = EN ? { gate: 'bigger, faster gates', pompa: 'bigger, faster fuel pumps', officina: 'bigger, faster workshops', lavaggio: 'bigger, faster washes' }
  : { gate: 'gate più grandi e più veloci', pompa: 'pompe più grandi e più veloci', officina: 'officine più grandi e più veloci', lavaggio: 'lavaggi più grandi e più veloci' };
const INVITO = { visto: null, detto: null };   // (ogni giornata nuova lo ricorda una volta: iniziaGiornata azzera «visto»)   // visto: l'acquisto già mostrato aprendo il negozio · detto: già scritto in basso
function invitoPossibile() { const c = acquistoConsigliato(); return c && NEG.monete >= c.prezzo ? c : null; }
function invitoNegozio() {
  const c = invitoPossibile();
  $('b-negozio').classList.toggle('invito', !!c && c.id !== INVITO.visto && !VETRINA);
  if (!c || c.id === INVITO.detto || TEST || VETRINA || G.fine || G.pausa || !$('giorno').hidden) return;
  INVITO.detto = c.id;
  G.flash = 6; G.flashTesto = tr(`Nel negozio puoi comprare ${c.testo}!`, `In the shop you can buy ${c.testo}!`);   // corto: sul telefono sta in due righe
  SUONI.suona('moneta', { vol: 0.5, rate: 1.2 });
}
// la riga per le schede di inizio e fine giornata (vuota se non c'è niente da comprare)
function rigaInvito() {
  const u = acquistoUtile(), c = invitoPossibile();
  // la giornata è stata dura e le monete non bastano ancora: si dice cosa comprare appena si può
  if (u && G.persi && NEG.monete < u.prezzo && !(c && c.luogo)) return `<span class="invito">${MONETA}<span>` + tr(`<b>Un consiglio:</b> gli aerei hanno aspettato tanto ${PERCHE[u.k]}. Con altri ${u.prezzo - NEG.monete} TinEuro puoi comprare ${u.testo}.`, `<b>A tip:</b> the planes waited a long time for ${PERCHE[u.k]}. ${u.prezzo - NEG.monete} more TinEuro buy you ${u.testo}.`) + '</span></span>';
  if (!c || c.id === INVITO.visto) return '';
  INVITO.detto = c.id;
  if (c.luogo) return `<span class="invito grande">${ICONA_LUOGHI[c.luogo]}<span>` + tr(`<b>Puoi comprare un nuovo aeroporto!</b> Nel negozio, in cima, c'è ${LUOGHI[c.luogo].la} per ${c.prezzo} TinEuro.`, `<b>You can buy a new airport!</b> At the top of the shop: ${LUOGHI[c.luogo].la}, for ${c.prezzo} TinEuro.`) + '</span></span>';
  if (c.utile) return `<span class="invito">${MONETA}<span>` + tr(`<b>Un consiglio:</b> gli aerei hanno aspettato tanto ${PERCHE[c.k]}. Nel negozio puoi comprare ${c.testo} per ${c.prezzo} TinEuro.`, `<b>A tip:</b> the planes waited a long time for ${PERCHE[c.k]}. The shop has ${c.testo} for ${c.prezzo} TinEuro.`) + '</span></span>';
  return `<span class="invito">${MONETA}<span>` + tr(`<b>Puoi fare acquisti:</b> con ${c.prezzo} TinEuro compri ${c.testo}.`, `<b>You can go shopping:</b> the shop has ${c.testo} for ${c.prezzo} TinEuro.`) + '</span></span>';
}
const elenco = v => { v = [...new Set(v)]; return v.length <= 1 ? (v[0] || '') : v.slice(0, -1).join(', ') + tr(' o ', ' or ') + v[v.length - 1]; };
// di chi parla il messaggio: l'aereo scelto, se no quello che ha più bisogno di te
function piuUrgente() {
  if (G.sel) return G.sel;
  const vivi = G.aerei.filter(x => !x.perso && !x.finito && x.stato !== 'arriva');
  const serve = vivi.filter(x => (x.stato === 'cerchio' || x.stato === 'fermo') && !x.coda.length && x.prenotabili().length);
  return (serve.length ? serve : vivi).sort((p, q) => p.paz - q.paz)[0] || G.aerei[0];
}
// per l'aereo scelto: cosa toccare adesso, una tappa dopo l'altra
function prossimaTappa(a) {
  const chi = a.nome;
  if (a.inCielo() && !a.pistaPrenotata()) return chi + tr(': tocca ', ': tap ') + (PISTE.length > 1 ? tr('una pista', 'a runway') : tr('la pista', 'the runway')) + tr(' per atterrare (o due volte l’aereo)', ' to land (or tap the plane twice)');
  const v = a.prenotabili().filter(x => !eSosta(x));
  if (v.length) return chi + tr(': ora tocca ', ': now tap ') + elenco(v.map(x => PAROLE[tipoDi(x)][0]));
  if (a.completo()) return a.pistaVoluta ? chi + tr(': tutto prenotato, parte ', ': all booked, it takes off ') + daPista(a.pistaVoluta) : chi + tr(': tutto prenotato! Se vuoi, tocca la pista da cui partirà', ': all booked! If you like, tap the runway it will take off from');
  return '';
}
let ultimoConsiglio = null;
function consiglio() {
  let t = '';
  const a = piuUrgente(), chi = a ? a.nome : '';
  const prenota = x => {
    const v = G.sel === x ? x.scelte().map(n => nome(n)) : []; if (!v.length) return '';
    return x.inViaggio() ? x.nome + tr(' va ', ' is going ') + nome(x.meta(), 1) + tr(' · per cambiare o prenotare tocca ', ' · to change or book, tap ') + elenco(v) : tr('Prenota la prossima tappa di ', 'Book the next stop for ') + x.nome + tr(': tocca ', ': tap ') + elenco(v);
  };
  if (VETRINA) t = Q.get('vetrina') === 'umori' ? tr('Gli umori: contento, aspetta, impaziente, arrabbiato', 'The moods: happy, waiting, impatient, angry') : Q.get('vetrina') === 'tipi' ? tr('Gli aeroplanini: Pippo, Lilla, Bruno, Gigia, Ondina, Fiocco, Saetta, Cammilla, Cosmo e Foglietto', 'The little planes: Pippo, Lilla, Bruno, Gigia, Ondina, Fiocco, Saetta, Cammilla, Cosmo and Foglietto') : tr('La vetrina dei travestimenti', 'The costume parade');
  else if (PAN.m === 1 || PAN.p > 0.3) t = tr('Trascina per guardarti intorno, tocca per tornare a giocare', 'Drag to look around, tap to go back to the game');
  else if (G.flash > 0) t = G.flashTesto;
  else if (G.sel && G.sel === a && prossimaTappa(a)) t = prossimaTappa(a);
  else if (!a) t = G.fine ? '' : G.partiti + G.persi === 0 ? tr('Arriva un aeroplanino…', 'A little plane is coming…') : G.ultimoPerso ? tr('Peccato… arriva il prossimo', 'Too bad… here comes the next one') : tr('Buon viaggio! Arriva il prossimo…', 'Have a good trip! Here comes the next one…');
  else switch (a.stato) {
    case 'arriva': t = a.coda.length ? (IMPR.detto(a.coda[0]) ? IMPR.detto(a.coda[0]) + ': ' + chi + tr(' aspetta…', ' waits…') : chi + tr(' aspetta che si liberi la pista…', ' is waiting for the runway to clear…')) : G.sel === a ? tr('Ora tocca ', 'Now tap ') + elenco(PISTE.map(p => nome(p))) + tr(' (o tocca due volte l’aereo)', ' (or tap the plane twice)') : EN ? chi + ' is coming, ' + a.trav.dettoEn + ': tap it, then the runway' : 'Arriva ' + chi + ' ' + a.trav.detto + `: toccal${oa(a)}, poi la pista`; break;
    case 'cerchio': t = a.coda.length ? (IMPR.detto(a.coda[0]) ? IMPR.detto(a.coda[0]) + ': ' + chi + tr(' aspetta…', ' waits…') : chi + tr(' aspetta che si liberi la pista…', ' is waiting for the runway to clear…')) : G.sel === a ? tr('Ora tocca ', 'Now tap ') + elenco(PISTE.map(p => nome(p))) + tr(' (o tocca due volte l’aereo)', ' (or tap the plane twice)') : EN ? 'Tap ' + chi + ' in the sky · two taps: it lands by itself' : 'Tocca ' + chi + ' in cielo · due tocchi: atterra da solo'; break;
    case 'atterra': t = prenota(a) || (a.toccato ? chi + tr(` è atterrat${oa(a)}: tocca il posto dove deve andare`, ' has landed: tap the place where it must go') : chi + tr(' atterra…', ' is landing…')); break;
    case 'gira': case 'rulla': t = a.tratto && !a.tratto.via && a.fermoDa > 1.5 ? chi + tr(' aspetta che la via di rullaggio si liberi…', ' is waiting for the taxiway to clear…') : a.perso ? tr(`${chi} se ne va arrabbiat${oa(a)}… peccato!`, 'Leaving angry… too bad!') : a.finito ? tr('Tutto a posto: va verso la pista…', 'All done: heading for the runway…') : prenota(a) || chi + tr(' in rullaggio…', ' is taxiing…'); break;
    case 'fermo': {
      const v = (G.sel === a ? a.scelte() : a.prenotabili()).map(n => nome(n)), ora = possibili(a.b), merci = a.tipo.merci;
      if (a.inAttesaPista) t = IMPR.dettoDecollo() ? IMPR.dettoDecollo() + ': ' + chi + tr(' aspetta…', ' waits…') : chi + tr(' aspetta che si liberi la pista per decollare…', ' is waiting for the runway to clear for take-off…');
      else if (G.sel === a && v.length) t = tr('Ora tocca ', 'Now tap ') + elenco(v);
      else if (a.suPista()) t = chi + tr(` è ferm${oa(a)} sulla pista e la blocca: mandal${oa(a)} dove deve andare`, ' is stopped on the runway and blocks it: send it where it must go');
      else if (a.aspettaPosto) t = occupatoDetto(a.aspettaPosto) + ': ' + chi + tr(' aspetta il suo turno…', ' is waiting for its turn…');
      else if (!v.length) t = '';
      else if (G.sel === a) t = tr('Ora tocca ', 'Now tap ') + elenco(v);
      else if (ora[0] === 'scendi') t = merci ? tr('Prima si scaricano i pacchi: tocca ', 'First unload the parcels: tap ') + chi + tr(', poi il gate', ', then the gate') : tr('Prima scendono i passeggeri: tocca ', 'First the passengers get off: tap ') + chi + tr(', poi il gate', ', then the gate');
      else if (ora[0] === 'sali') t = merci ? tr('Ora si caricano i pacchi nuovi: tocca ', 'Now load the new parcels: tap ') + chi + tr(', poi il gate', ', then the gate') : tr('Ora salgono i nuovi passeggeri: tocca ', 'Now the new passengers board: tap ') + chi + tr(', poi il gate', ', then the gate');
      else t = tr('Tocca ', 'Tap ') + chi + tr(', poi ', ', then ') + elenco(v);
      break; }
    case 'servizio': t = prenota(a) || ((a.tipo.merci ? { scendi: tr('Si scaricano i pacchi…', 'Unloading the parcels…'), sali: tr('Si caricano i pacchi…', 'Loading the parcels…') } : { scendi: tr('Scendono i passeggeri…', 'Passengers getting off…'), sali: tr('Salgono i passeggeri…', 'Passengers boarding…') })[a.serv && a.serv.k]
      || { pieno: tr('Fa il pieno… glu glu', 'Refuelling… glug glug'), officina: tr('In officina…', 'In the workshop…'), lavaggio: tr('Al lavaggio: acqua, schiuma e spazzoloni…', 'At the wash: water, foam and big brushes…') }[a.serv && a.serv.k] || ''); break;
    case 'contento': t = chi + tr(': tutto a posto!', ': all done!'); break;
    case 'decolla': t = a.perso ? tr(`${chi} se ne va arrabbiat${oa(a)}… peccato!`, 'Leaving angry… too bad!') : a.inPista ? tr('Decolla! Buon viaggio!', 'Take-off! Have a good trip!') : tr('Tutto a posto: va verso la pista…', 'All done: heading for the runway…'); break;
  }
  if (t !== ultimoConsiglio) { const el = $('consiglio'); el.textContent = t; el.classList.toggle('vuoto', !t); ultimoConsiglio = t; }
}
$('b-aiuto').addEventListener('click', () => { $('aiuto').hidden = false; G.pausa = true; $('aiuto').querySelector('.scorre').scrollTop = 0; });
$('b-chiudi').addEventListener('click', () => { $('aiuto').hidden = true; G.pausa = !$('giorno').hidden; SUONI.sblocca(); });
// (27/12) in cima alle finestre, lo stesso pulsante che c'è in fondo: non serve scorrere tutto il testo per chiudere
$('a-su').addEventListener('click', () => $('b-chiudi').click());
$('g-su').addEventListener('click', () => { const b = $('g-bottoni').firstChild; if (b) b.click(); });
// il tutorial animato (27/12): dal «?», e da solo la prima volta che si gioca (vedi in fondo)
const TUTORIAL = 'aeroportino.tutorial';
function apriGuida(primaVolta, da = 0) {
  SUONI.sblocca();
  apriTutorial({ EN, ICONE, MONETA, primaVolta, da, chiudi: finito => {
    try { localStorage.setItem(TUTORIAL, '1'); } catch (e) { }
    if (!finito) { if (primaVolta) avviaManina(); return; }       // «Salta»: si torna dov'eri
    if (!$('aiuto').hidden) $('b-chiudi').click();                 // aperto dal «?»: si torna a giocare
    else if (primaVolta && !$('giorno').hidden) $('g-bottoni').firstChild.click();   // la prima volta: «Via!»
    avviaManina();                                                 // e sul campo la manina mostra dove toccare
  } });
}
$('b-tutorial').addEventListener('click', () => apriGuida(false));
$('b-volo').addEventListener('click', () => { salvaPartita(); location.href = '?volo'; });   // (27/12) il giro in elicottero
// il negozio si apre quando vuoi, anche a metà giornata (richiesta del 25/12 pomeriggio): quello che compri arriva subito
$('b-negozio').addEventListener('click', () => { if (!$('giorno').hidden || G.fine || VETRINA) return; SUONI.sblocca(); apriNegozio(cambiato => { if (cambiato) ricostruisci(); }); });
$('b-impostazioni').addEventListener('click', () => { if (!$('giorno').hidden || VETRINA) return; SUONI.sblocca(); apriImpostazioni(); });
const MUTO = 'aeroportino.muto', SENZA_MUSICA = 'aeroportino.senzamusica';
// (27/12) la musica di sottofondo: due brani per ogni aeroporto, si sceglie nelle impostazioni (la scelta vale per quell'aeroporto).
// Per provarne una: ?musica=isola-2 · nelle prove è spenta, ?musica=si la accende
const MUSICHE = {
  campagna: [['campagna-4', tr('Ukulele', 'Ukulele')], ['campagna-5', tr('In punta di piedi', 'On tiptoe')]],
  mare: [['isola-4', tr('A piedi nudi', 'Barefoot')], ['isola-5', tr('Ondine', 'Little waves')]],
  monti: [['montagna-4', tr('Carillon', 'Music box')], ['montagna-5', tr('Il pinguino', 'The penguin')]],
  citta: [['altri-1', tr('Città', 'City')], ['altri-2', tr('Anni Sessanta', 'The Sixties')]],
  deserto: [['oasi-1', tr('Carovana', 'Caravan')], ['oasi-2', tr('Tè alla menta', 'Mint tea')]],
  luna: [['luna-1', tr('Valzer delle stelle', 'Waltz of the stars')], ['luna-2', tr('Passo leggero', 'Light steps')]],
  cameretta: [['cameretta-1', tr('Filastrocca', 'Nursery rhyme')], ['cameretta-2', tr('Soldatini', 'Toy soldiers')]]
};
const QUALE = 'aeroportino.musica.' + LUOGO, unaMusica = Q.get('musica') && Q.get('musica') !== 'si' ? Q.get('musica') : '';
let quale = 0; try { quale = localStorage.getItem(QUALE) === '1' ? 1 : 0; } catch (e) { }
const brano = () => FILM || VETRINA || (TEST && !Q.has('musica')) ? '' : unaMusica || MUSICHE[LUOGO][quale][0];
const suonaBanda = async () => {
  const n = brano(); if (!n) return;
  if (SUONI.mutaBanda) return;   // spenta: non si scarica nemmeno
  if (unaMusica && !SUONI.DURATE[n]) { SUONI.cartella = 'strumenti/musica/prove/'; Object.assign(SUONI.DURATE, await fetch(SUONI.cartella + 'durate.json').then(r => r.json()).catch(() => ({}))); }   // i brani da scegliere
  SUONI.musica(n);
};   // parte al primo tocco: prima il telefono non lo permette
try { SUONI.mutaBanda = localStorage.getItem(SENZA_MUSICA) === '1'; } catch (e) { }
for (const ev of ['pointerup', 'keydown']) window.addEventListener(ev, function via() { if (!navigator.userActivation || navigator.userActivation.hasBeenActive) { SUONI.sblocca(); suonaBanda(); window.removeEventListener(ev, via); } });
try { SUONI.muto = localStorage.getItem(MUTO) === '1'; } catch (e) { }
// le scritte della pagina che non stanno nell'aiuto
$('b-chiudi').textContent = tr('Gioca', 'Play');
$('a-su').textContent = tr('Gioca', 'Play');
for (const [id, it, en] of [['b-negozio', 'Negozio', 'Shop'], ['b-pausa', 'Pausa', 'Pause'], ['b-impostazioni', 'Impostazioni', 'Settings'], ['b-aiuto', 'Come si gioca', 'How to play']])
  $(id).setAttribute('aria-label', tr(it, en));
for (const [id, it, en] of [['t-partiti', 'Aerei partiti contenti', 'Planes that left happy'], ['t-pass', 'Passeggeri', 'Passengers'], ['t-monete', 'TinEuro', 'TinEuro']])
  $(id).title = tr(it, en);
SUONI.caricaTutto();

/* ---------------- le giornate: l'inizio con le novità, la fine con i timbri ---------------- */
const NOVITA = EN ? [['gate', 'one more gate: the terminal gets longer'], ['pompe', 'one more fuel pump'],
  ['officine', 'one more workshop'], ['lavaggi', 'the wash hangar: dirty planes, grey with dust and splashed with mud, get washed there (like fuel and workshop, between getting off and boarding)'],
  ['soste', 'one more parking spot']]
  : [['gate', 'un gate in più: il terminal si allunga'], ['pompe', 'una pompa in più'],
  ['officine', "un'officina in più"], ['lavaggi', "l'hangar del lavaggio: gli aerei sporchi, grigi di polvere e con gli schizzi di fango, si lavano lì (come pieno e officina, fra lo scendere e il salire)"],
  ['soste', 'una piazzola di sosta in più']];
// (27/12 pomeriggio) la foto del posto col nome grande, sulla scheda d'inizio e su «Bentornato»: si vede subito in quale aeroporto si è
const FOTO_QUI = () => `<div class="foto-qui"><img src="cartoline/${{ campagna: 'campagna', mare: 'isola', monti: 'montagna', citta: 'citta', deserto: 'oasi', luna: 'luna', cameretta: 'cameretta' }[LUOGO]}.jpg" data-c="${LUOGO}" alt=""><b>${QUI.nome}</b></div>`;
function carta(titolo, righe, bottoni, tipo = '', disegno = tipo) {
  SUONI.smetti();
  $('giorno').dataset.tipo = tipo;
  $('g-titolo').textContent = titolo;
  $('g-disegno').innerHTML = disegnoCarta(disegno || 'giorno', EN);   // (27/12) un aeroplanino disegnato, diverso per ogni finestra
  $('g-corpo').innerHTML = (['', 'pausa'].includes(tipo) && disegno !== 'pausa' && !VETRINA && !FILM && luoghiMiei().length > 1 ? FOTO_QUI() : '') + righe.map(r => `<p>${r}</p>`).join('');
  const b = $('g-bottoni'); b.innerHTML = '';
  for (const [testo, fai, secondario] of bottoni) {
    const el = document.createElement('button'); el.textContent = testo; if (secondario) el.className = secondario === true ? 'secondario' : 'secondario ' + secondario;
    el.addEventListener('click', () => { $('giorno').hidden = true; G.pausa = false; SUONI.sblocca(); fai(); }); b.appendChild(el);
  }
  // in alto lo stesso pulsante del primo in fondo («Fatto», «Via!», «Riprendi», «Giornata 3 →»…)
  const su = $('g-su'), primo = bottoni[0] ? bottoni[0][0] : '';
  su.textContent = (tipo === 'negozio' || tipo === 'impostazioni' ? '✓ ' : '') + primo; su.hidden = !primo;
  $('giorno').hidden = false; G.pausa = true;
  $('giorno').querySelector('.scorre').scrollTop = 0;
}
function iniziaGiornata(n) {
  panoramaVia();
  if (!TEST) cancellaPartita();
  for (const a of [...G.aerei]) a.sparisci(true);
  Object.assign(G, { giorno: n, arrivati: 0, partiti: 0, persi: 0, passeggeri: 0, pacchi: 0, prossimo: 1.2, fine: false, sel: null, inizio: G.t, ultimoPerso: false, primoNuovo: null, extra: 0, mance: 0, nomi: [] }); IMPR.pulisci(); nuovaAttesa(); G.miraggi = 0; nuovoMiraggio();
  Object.assign(FOLLA, { arrivi: 0, partenze: 0, verso: 0 });
  INVITO.visto = null; G.flash = 0; { const c = invitoPossibile(); INVITO.detto = c && c.id; }   // lo dice la scheda: niente riga in basso in più
  costruisci(n); adatta(); IMPR.crea(n); aggiornaConti();
  const cfg = conAcquisti(n), prima = n > 1 ? conAcquisti(n - 1) : null, righe = [];
  if (prima && n < GIORNATE.length) {
    for (const [k, testo] of NOVITA) if (cfg[k] > prima[k]) righe.push(tr('<b>Novità:</b> ', '<b>New:</b> ') + testo + '.');
    for (const t of cfg.tipi) if (!prima.tipi.includes(t)) { righe.push(tr(`<b>Arriva ${TIPI[t].nome}</b>, `, `<b>Here comes ${TIPI[t].nome}</b>, `) + `${TIPI[t].chi}.`); G.primoNuovo = t; }
  }
  if (n === 1 && !PRIMO) { const t = TIPI[QUI.chi]; G.primoNuovo = t.id; righe.push(QUI.benvenuto, tr(`<b>Arriva ${t.nome}</b>, `, `<b>Here comes ${t.nome}</b>, `) + t.chi + '.'); }
  else if (n === 1) righe.push(tr("Gli aeroplanini arrivano uno dopo l'altro: falli atterrare, sbrigali e rimandali in volo contenti.", 'The little planes arrive one after another: land them, look after them and send them back into the sky happy.'));
  righe.push(tr(`Oggi arrivano <b>${cfg.aerei} aeroplanini</b>, fino a ${cfg.insieme} insieme.`, `Today <b>${cfg.aerei} little planes</b> are coming, up to ${cfg.insieme} at a time.`));
  const PAR = EN ? { piste: ['runway', 'runways'], gate: ['gate', 'gates'], pompe: ['fuel pump', 'fuel pumps'], officine: ['workshop', 'workshops'], lavaggi: ['wash', 'washes'], soste: ['parking spot', 'parking spots'] }
    : { piste: ['pista', 'piste'], gate: ['gate', 'gate'], pompe: ['pompa', 'pompe'], officine: ['officina', 'officine'], lavaggi: ['lavaggio', 'lavaggi'], soste: ['piazzola di sosta', 'piazzole di sosta'] };
  const posti = Object.keys(PAR).map(k => [k, cfg[k] || 0]).filter(([k, v]) => v > 0).map(([k, v]) => v + ' ' + PAR[k][v === 1 ? 0 : 1]);
  righe.push('<span class="piccolo">' + tr("L'aeroporto: ", 'The airport: ') + posti.join(' · ') + '.</span>');
  if (TEST) return;
  const invito = rigaInvito(); if (invito) righe.push(invito);
  carta((PRIMO ? '' : QUI.nome + ' · ') + tr('Giornata ', 'Day ') + n, righe, NEG.monete > 0 ? [[tr('Via!', 'Go!'), () => {}], [tr('Negozio', 'Shop'), () => apriNegozio(() => iniziaGiornata(n)), invito ? 'invito' : true]] : [[tr('Via!', 'Go!'), () => {}]]);
}
function fineGiornata() {
  G.fine = true; IMPR.pulisci();
  const cfg = giornata(G.giorno), tot = cfg.aerei, quota = G.partiti / tot;
  const timbri = quota >= 0.9 ? 3 : quota >= 0.7 ? 2 : quota >= 0.4 ? 1 : 0;
  if (TEST) { document.title = 'TEST OK ' + JSON.stringify({ giorno: G.giorno, partiti: G.partiti, persi: G.persi, passeggeri: G.passeggeri, pacchi: G.pacchi, secondi: +(G.t - G.inizio).toFixed(1), imp: IMPR.I.contati.join(' '), extra: G.extra, attese: Object.entries(ATTESE).filter(x => x[1] > 3).map(([k, v]) => k + ' ' + v.toFixed(0)).join(', ') }); return; }
  cancellaPartita();   // la giornata è finita: non c'è più niente da riprendere
  if (timbri) localStorage.setItem(SALVA, String(Math.max(G.giorno + 1, Number(localStorage.getItem(SALVA)) || 1)));
  const premio = PREMIO_TIMBRO * timbri, premioG = timbri ? PREMIO_GIORNATA * G.giorno : 0;
  NEG.monete += premio + premioG; salvaNegozio(); aggiornaConti();
  G.esito = { timbri, premio, premioG, tot };
  mostraFine(true);
}
// il premio arriva con il «ka-ching» della cassa e poi l'applauso (scelta B, 25/12 a tarda sera; prima c'era
// una moneta nel salvadanaio per ogni giornata): l'applauso è più forte nelle giornate più avanti; intanto il numero sulla
// scheda sale da 0 al premio, più lento nelle giornate più avanti
function suonaPremio(premioG) {
  const n = Math.min(G.giorno, 9), dur = 0.9 + n * 0.16;
  Promise.all([SUONI.carica('cassa'), SUONI.carica('applauso')]).then(() => {
    SUONI.suona('cassa');   // suona() sveglia anche l'audio, se il telefono l'ha messo a dormire
    SUONI.suonaFile('applauso', { rit: 0.6, vol: 0.45 + 0.06 * n });
  });
  const el = document.getElementById('premio-n'); if (!el) return;
  const t0 = performance.now();
  const conta = ora => {
    const f = clamp((ora - t0) / 1000 / dur, 0, 1);
    el.textContent = '+' + Math.round(premioG * f);
    if (f < 1) requestAnimationFrame(conta); else el.parentElement.classList.add('fatto');
  };
  requestAnimationFrame(conta);
}
function mostraFine(nuovo) {   // nuovo: appena finita (col premio che suona); se no si torna dal negozio
  const { timbri, premio, premioG = 0, tot } = G.esito;
  const righe = [`<span class="timbri">${'★'.repeat(timbri)}<i>${'★'.repeat(3 - timbri)}</i></span>`,
    ...(premioG ? [`<span class="premio">${MONETA} ` + tr(`Premio della giornata ${G.giorno}: `, `Day ${G.giorno} bonus: `) + `<b id="premio-n">${nuovo ? '+0' : '+' + premioG}</b></span>`] : []),
    tr(`Partiti contenti: <b>${G.partiti} su ${tot}</b>`, `Left happy: <b>${G.partiti} of ${tot}</b>`) + (G.persi ? tr(` · andati via arrabbiati: ${G.persi}`, ` · left angry: ${G.persi}`) : '') + '.',
    tr(`Passeggeri: <b>${G.passeggeri}</b>`, `Passengers: <b>${G.passeggeri}</b>`) + (G.pacchi ? tr(` · pacchi: <b>${G.pacchi}</b>`, ` · parcels: <b>${G.pacchi}</b>`) : '') + '.',
    `${MONETA} ` + tr('TinEuro guadagnati: ', 'TinEuro earned: ') + `<b>${G.passeggeri + G.pacchi + premio + premioG + (G.extra || 0)}</b>` + (premio ? tr(` (di cui ${premio} per i timbri${G.extra > G.mance + G.miraggi ? `, ${G.extra - G.mance - G.miraggi} per l’ospite speciale` : ''}${G.mance ? `, ${G.mance} di mance` : ''}${G.miraggi ? `, ${G.miraggi} per i miraggi` : ''} e ${premioG} di premio)`, ` (${premio} of them for the stamps${G.extra > G.mance + G.miraggi ? `, ${G.extra - G.mance - G.miraggi} for the special guest` : ''}${G.mance ? `, ${G.mance} in tips` : ''}${G.miraggi ? `, ${G.miraggi} for the mirages` : ''} and ${premioG} bonus)`) : '') + tr(' · in tasca: ', ' · in your pocket: ') + `<b>${NEG.monete}</b>.`,
    timbri === 3 ? tr('Bravissimo: tutti contenti!', 'Well done: everybody happy!') : timbri ? tr('Bene! Puoi andare avanti, o rifarla per prendere tutti i timbri.', 'Good! You can go on, or play it again to get all the stamps.') : tr('Troppi aerei arrabbiati: rifacciamola. Usa le piazzole di sosta e prenota le tappe in anticipo.', 'Too many angry planes: let\'s try again. Use the parking spots and book the stops in advance.')];
  const invito = rigaInvito(); if (invito) righe.splice(righe.length - 1, 0, invito);
  if (nuovo && G.giorno <= 3 && daHome()) { let v = '1'; try { v = localStorage.getItem('aeroportino.home'); localStorage.setItem('aeroportino.home', '1'); } catch (e) { } if (!v) righe.push(RIGA_HOME()); }
  const negozio = [tr('Negozio', 'Shop'), () => apriNegozio(() => mostraFine(false)), invito ? 'invito' : true];
  carta(tr('Fine della giornata ', 'End of day ') + G.giorno, righe, timbri
    ? [[tr('Giornata ', 'Day ') + (G.giorno + 1) + ' →', () => iniziaGiornata(G.giorno + 1)], negozio, [tr('Rifai la giornata', 'Play the day again'), () => iniziaGiornata(G.giorno), true]]
    : [[tr('Rifai la giornata', 'Play the day again'), () => iniziaGiornata(G.giorno)], negozio], 'fine', timbri ? 'fine' : 'giorno');
  if (nuovo === true && premioG) suonaPremio(premioG);
}
function sceltaTipo(cfg) {   // il primo aereo della giornata è il personaggio nuovo, per conoscerlo subito
  if (G.primoNuovo) { const t = G.primoNuovo; G.primoNuovo = null; return TIPI[t]; }
  return TIPI[unoDi(cfg.tipi)];
}

/* ---------------- il negozio: si spendono le monete, in ogni momento ---------------- */
const MONETA = '<svg class="moneta" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5" fill="#f2b632" stroke="#c98a12" stroke-width="2"/><path d="M7.900 7.700h8.200M12 7.700v9.300M9.300 11.300h5.400M9.300 13.900h5.400" stroke="#9a6608" stroke-width="1.700" fill="none" stroke-linecap="round"/></svg>';
const ICONA_MERCE = { pista: ICONE.pista, pile: '<svg viewBox="0 0 24 24"><rect x="9.300" y="1.500" width="5.400" height="3" rx=".800" fill="#b9bcc6"/><rect x="6" y="3.800" width="12" height="18.700" rx="2.200" fill="#3b3d46"/><path d="M6 10.500V6a2.200 2.200 0 0 1 2.200-2.200h7.600A2.200 2.200 0 0 1 18 6v4.500z" fill="#e39a4b"/><path d="M10 7.200h4M12 5.200v4" stroke="#fff" stroke-width="1.500" stroke-linecap="round"/><path d="M13.300 11.700l-4 5.200h2.600l-1.200 4 4.200-5.400h-2.700z" fill="#ffd94a"/></svg>', calamita: '<svg viewBox="0 0 24 24"><path d="M4.500 3.500v8a7.500 7.500 0 0 0 15 0v-8" fill="none" stroke="#e8483e" stroke-width="5"/><path d="M2 3h5v4H2zM17 3h5v4h-5z" fill="#f4f2fb" stroke="#8b87a6" stroke-width=".9"/><path d="M10 3.500l2.500 1.800-1.500 1.200 2.500 2" stroke="#f2b632" stroke-width="1.600" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>', pozzo: '<svg viewBox="0 0 24 24"><path d="M3 9.500L12 3l9 6.500z" fill="#cf7a52"/><path d="M5.500 9v7M18.500 9v7M5.500 11.500h13" stroke="#8a5d36" stroke-width="1.800" fill="none"/><path d="M12 11.500v2.500" stroke="#2b2a28" stroke-width="1.200"/><path d="M10 13.600h4l-.600 3h-2.800z" fill="#4f9fd0"/><path d="M3.500 16h17v5.500h-17z" fill="#d9b98a" stroke="#a67c4c" stroke-width="1.200"/><path d="M3.500 18.700h17M9 16v2.700M15 16v2.700M12 18.700v2.800M6.500 18.700v2.800M17.500 18.700v2.800" stroke="#a67c4c" stroke-width="1"/></svg>', riscaldo: '<svg viewBox="0 0 24 24"><rect x="2.500" y="14.500" width="19" height="6.500" rx="2.200" fill="#4d5660"/><rect x="5" y="16.600" width="14" height="2.300" rx="1.100" fill="#ff8a2e"/><path d="M6.500 12q-2-2.200 0-4.500t0-4.500M12 12q-2-2.200 0-4.500t0-4.500M17.500 12q-2-2.200 0-4.500t0-4.500" fill="none" stroke="#e0483c" stroke-width="2" stroke-linecap="round"/></svg>', gate: ICONE.scendi, pompa: ICONE.pieno, officina: ICONE.officina, lavaggio: ICONE.lavaggio, sosta: '<svg viewBox="0 0 24 24"><rect x="4.5" y="4.5" width="15" height="15" rx="3.5" fill="none" stroke="#2b2a28" stroke-width="2"/><path d="M10 16.5v-9h3a2.6 2.6 0 0 1 0 5.2h-3" stroke="#2b2a28" stroke-width="2.2" fill="none" stroke-linejoin="round" stroke-linecap="round"/></svg>', sala: '<svg viewBox="0 0 24 24"><path d="M9 17.5V5.5l10-2v11.5" stroke="#2b2a28" stroke-width="2" fill="none" stroke-linejoin="round"/><ellipse cx="6.6" cy="17.6" rx="2.8" ry="2.2" fill="#2b2a28"/><ellipse cx="16.6" cy="15.1" rx="2.8" ry="2.2" fill="#2b2a28"/></svg>' };
const SVG = d => `<svg viewBox="0 0 24 24" fill="none" stroke="#2b2a28" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const ICONA_BELLI = {
  aiuole: SVG('<path d="M12 12.5V21M12 18c-2.6 0-4.2-1.4-4.7-3.4 2.6 0 4.2 1.4 4.7 3.4z"/><circle cx="12" cy="7.6" r="1.6" fill="#2b2a28"/><circle cx="12" cy="4.2" r="1.7"/><circle cx="15.3" cy="6.6" r="1.7"/><circle cx="14" cy="10.4" r="1.7"/><circle cx="10" cy="10.4" r="1.7"/><circle cx="8.7" cy="6.6" r="1.7"/>'),
  bandiere: SVG('<path d="M6 21.5V3"/><path d="M6 4.5c3-1.6 5.5 1.4 8.5 0s4-1 4-1V12s-1-.4-4 1-5.5-1.6-8.5 0z"/>'),
  gelateria: SVG('<circle cx="12" cy="7.6" r="4.1"/><path d="M8 11.2L12 21.5l4-10.3"/><path d="M9.6 14.2l3.6 2.2M10.7 17.3l2.4-1.6" stroke-width="1.4"/>'),
  fontana: SVG('<path d="M3.5 16.5h17l-1.5 4h-14z"/><path d="M12 16.5V9M12 9c-2-3.5-5-4-7 0M12 9c2-3.5 5-4 7 0M12 9V4M5 12v1.6M19 12v1.6"/>'),
  lucine: SVG('<path d="M12 3.2a5.6 5.6 0 0 0-3.3 10.1c.6.5.9 1.1.9 1.8v1.3h4.8v-1.3c0-.7.3-1.3.9-1.8A5.6 5.6 0 0 0 12 3.2z"/><path d="M9.8 19.3h4.4M10.6 21.6h2.8"/><path d="M3.2 9.2h1.6M19.2 9.2h1.6M5.2 3.6l1.1 1.1M18.8 3.6l-1.1 1.1" stroke-width="1.6"/>')

};
const ICONA_LUOGHI = {
  cameretta: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11.300" fill="#b9deee"/><circle cx="6.300" cy="6.800" r="3" fill="#b9834f"/><circle cx="17.700" cy="6.800" r="3" fill="#b9834f"/><circle cx="6.300" cy="6.900" r="1.500" fill="#e8c698"/><circle cx="17.700" cy="6.900" r="1.500" fill="#e8c698"/><ellipse cx="12" cy="12" rx="7.600" ry="6.900" fill="#b9834f"/><ellipse cx="12" cy="14.600" rx="3.700" ry="2.900" fill="#e8c698"/><circle cx="8.900" cy="10.800" r="1.100" fill="#2b2a28"/><circle cx="15.100" cy="10.800" r="1.100" fill="#2b2a28"/><ellipse cx="12" cy="13.200" rx="1.300" ry=".900" fill="#4a3524"/><path d="M10.400 15q1.600 1.500 3.200 0" stroke="#4a3524" stroke-width=".900" fill="none" stroke-linecap="round"/><path d="M12 19.700l-4.200-2v4zM12 19.700l4.200-2v4z" fill="#e8534a"/><circle cx="12" cy="19.700" r="1.200" fill="#f7c93e"/></svg>',
  luna: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11.300" fill="#2b2d55"/><circle cx="6" cy="6.500" r=".900" fill="#ffe88a"/><circle cx="18.500" cy="4.800" r=".700" fill="#fff"/><circle cx="19.800" cy="10" r=".900" fill="#ffe88a"/><path d="M1.700 16.500q10-5.500 20.600 0A11.300 11.300 0 0 1 1.700 16.500z" fill="#cfccdf"/><ellipse cx="7.500" cy="18" rx="2.300" ry=".900" fill="#a09cb8"/><ellipse cx="16.500" cy="19" rx="1.700" ry=".700" fill="#a09cb8"/><path d="M12 2.500q3.300 3 3.300 7.500v4.500H8.700V10q0-4.500 3.300-7.500z" fill="#fff"/><path d="M12 2.500q1.900 1.700 2.700 4H9.300q.8-2.300 2.700-4z" fill="#e8483e"/><circle cx="12" cy="9.500" r="1.500" fill="#7f8ff0"/><path d="M8.700 11.500L6 15.500h2.700zM15.300 11.500l2.700 4h-2.700z" fill="#e8483e"/><path d="M10 14.500h4l-2 3.500z" fill="#f2a33c"/></svg>',
  deserto: '<svg viewBox="0 0 24 24"><circle cx="17.800" cy="5.300" r="3" fill="#f2a33c"/><path d="M0.800 16q6-6.500 12-2.500t10.400-1.500v9.500H.800z" fill="#edc584"/><path d="M.800 18.500q7-4 13-1t9.400-1v5.500H.800z" fill="#dda765"/><ellipse cx="8.500" cy="19.300" rx="5.200" ry="1.500" fill="#4fb8c9"/><path d="M7.800 18.500q-.300-4 1-8" stroke="#a8784f" stroke-width="1.700" fill="none"/><path d="M8.800 10.500q-4-2.300-6 1M8.800 10.500q-2-3.800-5.300-3.300M8.800 10.500q3.500-2.800 6 .800M8.800 10.500q1.300-3.700 4.300-4" stroke="#4fa85c" stroke-width="1.900" fill="none" stroke-linecap="round"/></svg>',
  campagna: '<svg viewBox="0 0 24 24"><circle cx="17.5" cy="6" r="3" fill="#f2c94c"/><path d="M1.500 17q5-6 10.500-3.500T22.500 13v8.500h-21z" fill="#8cc46c"/><path d="M6 16.500V11" stroke="#a8784f" stroke-width="1.600"/><ellipse cx="6" cy="8.300" rx="2.200" ry="4.300" fill="#5f9a61"/></svg>',
  mare: '<svg viewBox="0 0 24 24"><circle cx="18" cy="5.500" r="2.800" fill="#f2c94c"/><path d="M1.500 16.500q2.600-1.800 5.200 0t5.300 0 5.300 0 5.200 0V22h-21z" fill="#5fbcd8"/><path d="M4.500 16.800q5.500-5 11.500 0z" fill="#f0dca4"/><path d="M10 14.500q-.300-4 1-7" stroke="#a8784f" stroke-width="1.600" fill="none"/><path d="M11 7.500q-4-2.500-6 1M11 7.500q-2-4-5.500-3.500M11 7.500q3.500-3 6 .5M11 7.500q1.500-3.500 4-3.500" stroke="#4fa85c" stroke-width="1.900" fill="none" stroke-linecap="round"/></svg>',
  monti: '<svg viewBox="0 0 24 24"><path d="M.800 20.500L8 6.500l4.200 7.300L15.500 9l7.700 11.500z" fill="#8a9bad"/><path d="M8 6.500L5 12.300l1.900-.9 1.300 1.500 1.500-1.300 1.500.5zM15.500 9l-2.300 3.300 1.500 1 1.200-.9 1.500 1.100 1-.7z" fill="#fff"/><path d="M1 22q5.500-3.200 11-1.500T23 21v1.500H1z" fill="#fff" stroke="#cfdde8" stroke-width=".6"/><path d="M4.800 11.800l3 4.600H6.400l2.300 3.600H1l2.300-3.600H1.900z" fill="#3f8a63"/></svg>',
  citta: '<svg viewBox="0 0 24 24"><rect x="1.500" y="10.500" width="6" height="11" rx=".6" fill="#eab9a0"/><rect x="8" y="3.500" width="7" height="18" rx=".6" fill="#7fa9cc"/><path d="M11.500.600v3" stroke="#e4574d" stroke-width="1.300" stroke-linecap="round"/><rect x="15.600" y="8" width="6.900" height="13.500" rx=".6" fill="#f2c94c"/><path d="M9.500 6.300h4M9.500 9.200h4M9.500 12.100h4M9.500 15h4" stroke="#e9f4fa" stroke-width="1.300"/><path d="M3 13.200h1.200M5 13.200h1.200M3 16h1.200M5 16h1.200M17.200 11h1.400M19.600 11h1.400M17.200 14h1.400M19.600 14h1.400M17.200 17h1.400M19.600 17h1.400" stroke="#5f7f95" stroke-width="1.500"/><path d="M1 21.600h22" stroke="#8cc46c" stroke-width="2.200" stroke-linecap="round"/></svg>'
};
const ICONA_TRAV = {
  natale: SVG('<path d="M5 17c1-6 4-11 9-11 3 0 5 3 5.5 6"/><circle cx="19.5" cy="14.5" r="1.9" fill="#2b2a28"/><rect x="3.5" y="16.5" width="14" height="4" rx="2"/>'),
  pirata: SVG('<circle cx="12" cy="13" r="8"/><path d="M4.6 9.6L19 7" stroke-width="1.6"/><ellipse cx="9" cy="11.6" rx="2.6" ry="2.2" fill="#2b2a28"/><circle cx="15.3" cy="11.4" r="1.2" fill="#2b2a28" stroke="none"/><path d="M9 16.5c2 1.5 4.5 1.5 6.5 0" stroke-width="1.8"/>'),
  cuoco: SVG('<path d="M7 14.5a4 4 0 0 1-.6-7.9 5.5 5.5 0 0 1 11.2 0A4 4 0 0 1 17 14.5z"/><rect x="7" y="14.5" width="10" height="5.5" rx="1"/>'),
  mago: SVG('<path d="M12.5 2.5L7 18h10.5z"/><path d="M3.5 18.5h17" stroke-width="2.2"/><path d="M12 9.2l.9 1.9 2 .2-1.5 1.3.5 2-1.9-1-1.8 1 .4-2-1.5-1.3 2-.2z" fill="#2b2a28" stroke="none"/>'),
  vichingo: SVG('<path d="M6 16a6 6 0 0 1 12 0z"/><path d="M5 16h14" stroke-width="2.4"/><path d="M7 12.5C4 12 2.5 9 3 5.5c1 2.5 3 3.5 5 4M17 12.5c3-.5 4.5-3.5 4-7-1 2.5-3 3.5-5 4" stroke-width="1.8"/>'),
  esploratrice: SVG('<path d="M6.5 14.5a5.5 5.5 0 0 1 11 0"/><path d="M2.5 15.5c3 2 16 2 19 0"/><path d="M12 9V7.5"/><path d="M6.8 13h10.4" stroke-width="1.4"/>')
};
// prima il numero (un posto in più alla volta, fino al massimo), poi ogni acquisto ingrandisce gli edifici e li rende più veloci
function apriNegozio(poi) {   // poi(cambiato): dove si torna con «Fatto»; cambiato = è cambiato qualcosa da costruire
  const stato = () => JSON.stringify([NEG.livelli, NEG.extra, NEG.belli]), prima = stato();   // (gli abbellimenti si costruiscono; i travestimenti no)
  let appena = null, luogoNuovo = false;   // il travestimento comprato adesso; l'aeroporto comprato adesso
  G.flash = 0;   // l'avviso del negozio, se c'era, ha fatto il suo lavoro
  carta(tr('Negozio', 'Shop'), [], [[tr('Fatto', 'Done'), () => {
    const c = invitoPossibile(); if (c) INVITO.visto = INVITO.detto = c.id;   // l'ha visto: il sacchetto smette di pulsare
    invitoNegozio(); poi(prima !== stato());
  }]], 'negozio');
  const corpo = $('g-corpo');
  const disegna = () => {
    corpo.innerHTML = `<p class="borsa">${MONETA} <b>${NEG.monete}</b> ${tr('TinEuro in tasca', 'TinEuro in your pocket')}</p>`;
    const riga = (ico, titolo, cosa, prezzo, fermo, fai, gratis = '', tipo = '') => {
      const r = document.createElement('div'); r.className = 'merce ' + tipo;
      r.innerHTML = `<span class="ico">${ico}</span><div class="m-testo">${titolo}<small>${cosa}</small></div>`;
      const b = document.createElement('button');
      b.innerHTML = fermo || gratis || `${MONETA} ${prezzo}`;
      b.disabled = !!fermo || NEG.monete < prezzo;
      b.addEventListener('click', () => {
        if (fermo || NEG.monete < prezzo) return;
        if (gratis) { fai(); return; }
        NEG.monete -= prezzo; fai(); salvaNegozio(); aggiornaConti();
        SUONI.sblocca(); SUONI.suona('v:evviva', { rate: 1.15, vol: 0.8 });
        disegna();
      });
      r.appendChild(b); corpo.appendChild(r);
    };
    // (27/12 sera) gli altri aeroporti: si comprano una volta, poi si va e si torna quando si vuole. (richiesta del 27/12, a tarda sera)
    // appena le monete bastano sta in cima al negozio, evidenziato; ci resta finché il negozio è aperto, per andarci subito
    const inCima = luogoNuovo || luogoPronto();
    const aeroporti = () => {
      corpo.insertAdjacentHTML('beforeend', inCima ? `<h3 class="sezione cima">${luogoNuovo ? LUOGHI[luogoNuovo].tua : tr('Puoi comprare un nuovo aeroporto!', 'You can buy a new airport!')}</h3>`
        : `<h3 class="sezione">${tr('Aeroporti', 'Airports')}</h3><p class="piccolo">${tr('Ogni aeroporto ha le sue giornate e i suoi edifici; i TinEuro e i travestimenti valgono dappertutto. Quando cambi, qui resta tutto com’è.', 'Each airport has its own days and buildings; TinEuro and costumes work everywhere. When you switch, everything here stays as it is.')}</p>`);
      const ev = inCima ? 'evidenza' : '';
      const vai = l => riga(ICONA_LUOGHI[l], `<b>${LUOGHI[l].nome}</b>`, LUOGHI[l].detto, 0, l === LUOGO ? tr('Sei qui', "You're here") : '', () => cambiaLuogo(l), tr('Vai ✈', 'Go ✈'), ev);
      const compra = (l, fermo) => riga(ICONA_LUOGHI[l], `<b>${LUOGHI[l].nome}</b>`, inCima ? LUOGHI[l].breve : LUOGHI[l].lungo, LUOGHI[l].prezzo, fermo, () => { NEG.miei[l] = true; luogoNuovo = l; }, '', ev);
      if (luogoNuovo) vai(luogoNuovo); else if (inCima) compra(inCima, '');
      else { luoghiMiei().forEach(vai); const p = prossimoLuogo(); for (const l of ORDINE_LUOGHI) if (l !== 'campagna' && !NEG.miei[l]) compra(l, l === p ? '' : tr(`Dopo ${LUOGHI[p].la}`, `After ${LUOGHI[p].la}`)); }
    };
    if (inCima) aeroporti();
    const cons = acquistoUtile() || (inCima ? null : acquistoConsigliato());   // il prossimo acquisto consigliato, con la sua etichetta
    for (const m of MERCE) {
      if (m.k === 'riscaldo' && !QUI.imprevisti.ghiaccio) continue;   // all'Isola non gela mai
      if (m.k === 'pozzo' && !DESERTO || m.k === 'calamita' && !LUNA || m.k === 'pile' && !CAMERETTA) continue;
      const l = NEG.livelli[m.k], conta = m.k in MAX_POSTI, q = conta ? quanti(m.k) : 0, mx = conta ? MAX_POSTI[m.k] : 0;
      let cosa, prezzo = 0, fermo = '', fai = null;
      if (m.k === 'riscaldo' && !gelaQui()) { cosa = tr(`servono dalla giornata ${QUI.imprevisti.ghiaccio}, quando arriva il ghiaccio`, `you need them from day ${QUI.imprevisti.ghiaccio}, when the ice comes`); fermo = tr('Più avanti', 'Later'); }
      else if (m.fino && l < m.max) { prezzo = m.prezzi[l + 1]; cosa = tr(`Livello ${l + 1}: `, `Level ${l + 1}: `) + m.fino[l + 1]; fai = () => { NEG.livelli[m.k] = l + 1; }; }
      else if (conta && !q) { cosa = tr('arriva con la giornata 5', 'arrives on day 5'); fermo = tr('Più avanti', 'Later'); }
      else if (conta && q < mx) { prezzo = m.piu[Math.min(NEG.extra[m.k] || 0, m.piu.length - 1)]; cosa = tr(`Ora ${q} su ${mx}: `, `Now ${q} of ${mx}: `) + m.uno + (m.max > 1 ? tr(`. Quando ne hai ${mx} si possono rendere più veloci`, `. Once you have ${mx} you can make them faster`) : ''); fai = () => { NEG.extra[m.k] = (NEG.extra[m.k] || 0) + 1; }; }
      else if (l < m.max) { prezzo = m.prezzi[l + 1]; cosa = m.max > 1 ? tr(`Livello ${l + 1}: `, `Level ${l + 1}: `) + m.cosa + (l + 1 === 2 ? tr(', 1,5 volte più veloce', ', 1.5 times faster') : tr(', il doppio più veloce', ', twice as fast')) : m.cosa; fai = () => { NEG.livelli[m.k] = l + 1; }; }
      else { cosa = m.cosa || m.fino[l]; fermo = m.max > 1 || conta ? tr('Al massimo', 'Maxed out') : tr('Già comprata', 'Bought'); }
      const posti = conta ? '<span class="posti">' + Array.from({ length: mx }, (_, i) => `<i class="${i < q ? 'si' : ''}"></i>`).join('') + '</span>' : '';
      const pallini = m.max > 1 ? '<span class="pallini">' + Array.from({ length: m.max }, (_, i) => `<i class="${i < l ? 'si' : ''}"></i>`).join('') + '</span>' : '';
      const mio = cons && cons.k === m.k && !fermo;
      riga(ICONA_MERCE[m.k], `<b>${m.nome}</b>${posti}${pallini}${mio ? `<em>${cons.utile ? tr('Ti serve adesso', 'You need this now') : tr('Consigliato', 'Recommended')}</em>` : ''}`, cosa, prezzo, fermo, fai, '', mio ? 'consigliata' : '');
    }
    corpo.insertAdjacentHTML('beforeend', '<p class="piccolo">' + tr(`I quadratini sono quanti posti ci sono, i pallini quanto sono grandi e veloci. Prima si compra il numero (fino a ${MAX_POSTI.gate} per tipo: piste, gate, pompe, officine, lavaggi e piazzole di sosta), poi ogni acquisto ingrandisce gli edifici di quel tipo e li rende più veloci (piste e piazzole restano come sono). Quello che compri arriva subito, anche a metà giornata. I TinEuro: uno per ogni passeggero e ogni pacco, più ${PREMIO_TIMBRO} per ogni timbro a fine giornata.`,
      `The squares show how many there are, the dots how big and fast they are. First you buy the number (up to ${MAX_POSTI.gate} of each: runways, gates, fuel pumps, workshops, washes and parking spots), then every purchase makes the buildings of that kind bigger and faster (runways and parking spots stay as they are). What you buy arrives at once, even in the middle of a day. TinEuro: one for every passenger and every parcel, plus ${PREMIO_TIMBRO} for every stamp at the end of the day.`) + '</p>');
    if (!inCima) aeroporti();
    // (25/12, a tarda sera) per le monete che avanzano: gli abbellimenti e i travestimenti da collezione
    corpo.insertAdjacentHTML('beforeend', `<h3 class="sezione">${tr('Abbellimenti', 'Decorations')}</h3><p class="piccolo">${tr('Solo per bellezza: non cambiano la partita. Si comprano una volta e restano.', "Just for looks: they don't change the game. You buy them once and they stay.")}</p>`);
    for (const b of BELLI) riga(ICONA_BELLI[b.k], `<b>${b.nome}</b>`, b.cosa, b.prezzo, NEG.belli[b.k] ? b.fatto : '', () => { NEG.belli[b.k] = true; });
    corpo.insertAdjacentHTML('beforeend', `<h3 class="sezione">${tr('Travestimenti nuovi', 'New costumes')}</h3><p class="piccolo">${tr("Gli aeroplanini arrivano travestiti a caso: quelli che compri si aggiungono agli altri, e il primo aereo dopo l'acquisto arriva vestito così.", 'The little planes arrive in random costumes: the ones you buy join the others, and the first plane after you buy one arrives wearing it.')}</p>`);
    for (const t of TRAV_NUOVI) riga(ICONA_TRAV[t.id], `<b>${EN ? t.nomeEn : t.nome}</b>`,
      (EN ? t.dettoEn : t.detto) + (appena === t.id ? tr(' · <b>il prossimo aereo arriva vestito così</b>', ' · <b>the next plane arrives wearing it</b>') : ''),
      t.prezzo, NEG.trav.includes(t.id) ? tr('Già tuo', 'Owned') : '', () => { NEG.trav.push(t.id); TRAV_NUOVO = appena = t.id; });
  };
  disegna();
}
// dopo un acquisto a metà giornata: l'aeroporto si ricostruisce e ogni aereo torna dov'era (come quando si riprende una partita salvata)
function ricostruisci() { panoramaVia(); riprendiPartita(fotografa()); }

// su iPhone e iPad, aperto in Safari: come metterlo sulla schermata Home (lì è a tutto schermo e funziona anche senza rete)
const daHome = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ? !navigator.standalone && !matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches : false;
const RIGA_HOME = () => '<span class="casa"><svg viewBox="0 0 24 24" fill="none" stroke="#2f7cf6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 14.500V3M8.300 6.500L12 2.800l3.700 3.700M7.500 10H5.500v11h13V10h-2"/></svg><span>' + tr('<b>Mettilo sulla Home:</b> tocca Condividi in Safari, poi «Aggiungi alla schermata Home». Si apre a tutto schermo e funziona anche senza rete.', '<b>Put it on your Home Screen:</b> tap Share in Safari, then “Add to Home Screen”. It opens full screen and works offline too.') + '</span></span>';
/* ---------------- le impostazioni: lingua, suoni, ricominciare (richiesta del 25/12 pomeriggio) ---------------- */
function apriImpostazioni() {
  carta(tr('Impostazioni', 'Settings'), [], [[tr('Fatto', 'Done'), () => {}]], 'impostazioni');
  const corpo = $('g-corpo');
  const scelta = (titolo, opzioni) => {
    const r = document.createElement('div'); r.className = 'scelta' + (opzioni.length > 2 ? ' larga' : '');
    r.innerHTML = `<span>${titolo}</span><div class="segmenti"></div>`;
    for (const [testo, si, fai] of opzioni) { const b = document.createElement('button'); b.textContent = testo; if (si) b.className = 'si'; b.addEventListener('click', fai); r.lastChild.appendChild(b); }
    corpo.appendChild(r);
  };
  const lingua = l => () => { if ((l === 'en') === EN) return; try { localStorage.setItem('aeroportino.lingua', l); } catch (e) { } salvaPartita(); location.reload(); };
  const disegna = () => {
    corpo.innerHTML = '';
    scelta('Lingua · Language', [['Italiano', !EN, lingua('it')], ['English', EN, lingua('en')]]);
    scelta(tr('Effetti e voci', 'Effects and voices'), [[tr('Accesi', 'On'), !SUONI.muto, () => { SUONI.muto = false; try { localStorage.setItem(MUTO, '0'); } catch (e) { } disegna(); }],
      [tr('Spenti', 'Off'), SUONI.muto, () => { SUONI.muto = true; try { localStorage.setItem(MUTO, '1'); } catch (e) { } disegna(); }]]);
    if (brano()) scelta(tr('Musica di sottofondo', 'Background music'), [...MUSICHE[LUOGO].map(([, n], i) => [n, !SUONI.mutaBanda && quale === i, () => { quale = i; SUONI.mutaBanda = false; try { localStorage.setItem(QUALE, i); localStorage.setItem(SENZA_MUSICA, '0'); } catch (e) { } suonaBanda(); disegna(); }]),
      [tr('Spenta', 'Off'), SUONI.mutaBanda, () => { SUONI.mutaBanda = true; try { localStorage.setItem(SENZA_MUSICA, '1'); } catch (e) { } disegna(); }]]);
    if (luoghiMiei().length > 1) scelta(tr('Aeroporto', 'Airport'), luoghiMiei().map(l => [LUOGHI[l].nome, l === LUOGO, () => cambiaLuogo(l)]));
    const az = document.createElement('div'); az.className = 'azioni'; corpo.appendChild(az);
    const bottone = (testo, fai) => { const b = document.createElement('button'); b.className = 'secondario'; b.textContent = testo; b.addEventListener('click', fai); az.appendChild(b); };
    if (!G.fine) bottone(tr('Ricomincia la giornata', 'Restart the day'), () => { $('giorno').hidden = true; G.pausa = false; iniziaGiornata(G.giorno); });
    bottone(tr('Ricomincia da capo…', 'Start over…'), () => {
      corpo.innerHTML = '<p>' + tr('<b>Ricominciare da capo?</b> Si torna alla giornata 1 in Campagna, senza TinEuro e senza niente di comprato', '<b>Start over?</b> You go back to day 1 in the Countryside, with no TinEuro and nothing bought') + (luoghiMiei().length > 1 ? tr(', neanche gli altri aeroporti', ', not even the other airports') : '') + '.' + '</p>';
      const az2 = document.createElement('div'); az2.className = 'azioni'; corpo.appendChild(az2);
      const si = document.createElement('button'); si.textContent = tr('Sì, ricomincia', 'Yes, start over'); az2.appendChild(si);
      const no = document.createElement('button'); no.className = 'secondario'; no.textContent = tr('No', 'No'); az2.appendChild(no);
      si.addEventListener('click', ricominciaDaCapo); no.addEventListener('click', disegna);
    });
    if (daHome()) corpo.insertAdjacentHTML('beforeend', '<p>' + RIGA_HOME() + '</p>');
    corpo.insertAdjacentHTML('beforeend', '<p class="piccolo">' + tr('La partita si salva da sola. La lingua cambia subito: la pagina si ricarica e la partita riprende da dove era.', 'The game saves itself. The language changes at once: the page reloads and the game goes on from where it was.') + '</p>');
  };
  disegna();
}
function ricominciaDaCapo() {
  for (const k of ['giornata', 'partita', ...ORDINE_LUOGHI.slice(1).flatMap(l => [l + '.giornata', l + '.partita', 'arrivo.' + l]), 'negozio', 'luogo']) try { localStorage.removeItem('aeroportino.' + k); } catch (e) { }
  IMPR.dimentica();
  if (!PRIMO) { G.fine = true; location.reload(); return; }   // (fine: chiudendo la pagina non si risalva la partita di prima)
  NEG.miei = {}; NEG.altri = {};
  NEG.monete = 0; Object.assign(NEG.livelli, { gate: 1, pompa: 1, officina: 1, lavaggio: 1, sala: 0, riscaldo: 0, pozzo: 0 }); for (const k in NEG.extra) NEG.extra[k] = 0;
  for (const k in NEG.belli) delete NEG.belli[k]; NEG.trav.length = 0; TRAV_NUOVO = null;
  $('giorno').hidden = true; G.pausa = false;
  iniziaGiornata(1);
}

/* ---------------- pausa e partita salvata ----------------
   La partita si salva da sola ogni pochi secondi, in pausa e quando la pagina si chiude o va in secondo piano.
   Riaprendo il gioco si riprende da lì: ogni aereo torna a fare quello che faceva
   (chi stava rullando si ritrova già arrivato al posto dove andava). */
const PARTITA = CHIAVE + 'partita';
const nAerei = n => n + (n === 1 ? tr(' aereo', ' plane') : tr(' aerei', ' planes'));
let traSalva = 4;
function fotografa() {
  const aerei = []; let partiti = G.partiti, persi = G.persi;
  for (const a of G.aerei) {
    if (a.perso) { persi++; continue; }        // se ne stava già andando arrabbiato
    if (a.inPista) { partiti++; continue; }    // stava già decollando
    const pistaMia = PISTE.find(p => OCC[p] === a);
    const r = { tipo: a.tipo.id, nome: a.nome, trav: TRAVESTIMENTI.indexOf(a.trav), b: { ...a.b }, pass: a.pass, paz: +a.paz.toFixed(4), finito: a.finito, timbro: a.timbro, coda: a.coda.slice(), pistaVoluta: a.pistaVoluta || null, parcheggio: a.parcheggio, ...(a.ospite ? { ospite: true } : {}), ...(a.smemora ? { smemora: a.smemora } : {}) };
    if (a.serv) r.dove = { k: 'servizio', st: a.serv.st, sk: a.serv.k, t: +(a.serv.t || 0).toFixed(2) };
    else if (a.finito) r.dove = a.stato === 'contento' && STAZ[a.nodo] ? { k: 'contento', st: a.nodo } : { k: 'pista', da: a.da2 };
    else if (a.meta()) r.dove = { k: 'posto', st: a.meta() };
    else if (a.stato === 'arriva' || a.stato === 'cerchio' || (a.stato === 'atterra' && !a.toccato))
      r.dove = { k: 'cielo', ang: a.stato === 'arriva' ? a.angArrivo : a.ang, pista: a.stato === 'atterra' ? pistaMia : null };
    else if ((a.nodo && a.nodo[0] === 'R') || a.stato === 'atterra') r.dove = { k: 'fermo', nodo: a.nodo && a.nodo[0] === 'R' ? a.nodo : 'R' + RUNWAY[pistaMia || PISTE[0]].k };
    else if (NODI[a.nodo]) r.dove = { k: 'fermo', nodo: a.nodo };
    else r.dove = { k: 'cielo', ang: 0 };
    aerei.push(r);
  }
  return { v: 1, quando: Date.now(), giorno: G.giorno, durata: +(G.t - G.inizio).toFixed(1), arrivati: G.arrivati, partiti, persi,
    passeggeri: G.passeggeri, pacchi: G.pacchi, prossimo: G.prossimo, primoNuovo: G.primoNuovo, ultimaCombinazione, aerei, nomi: (G.nomi || []).slice(), extra: G.extra || 0, mance: G.mance || 0, miraggi: G.miraggi || 0, imp: IMPR.fotografa() };
}
function salvaPartita() {
  if (TEST || VETRINA || versoVolo || G.fine || !G.giorno) return;
  try { localStorage.setItem(PARTITA, JSON.stringify(fotografa())); } catch (e) { /* memoria piena o privata: pazienza */ }
}
function leggiPartita() {
  try { const p = JSON.parse(localStorage.getItem(PARTITA)); return p && p.v === 1 && p.giorno >= 1 && Array.isArray(p.aerei) ? p : null; } catch (e) { return null; }
}
function cancellaPartita() { try { localStorage.removeItem(PARTITA); } catch (e) { } }
function riprendiPartita(p) {
  IMPR.pulisci();
  for (const a of [...G.aerei]) a.sparisci(true);
  Object.assign(G, { giorno: p.giorno, arrivati: p.arrivati, partiti: p.partiti, persi: p.persi, passeggeri: p.passeggeri, pacchi: p.pacchi,
    prossimo: p.prossimo, fine: false, sel: null, inizio: G.t - (p.durata || 0), ultimoPerso: false, primoNuovo: p.primoNuovo || null, extra: p.extra || 0, mance: p.mance || 0, miraggi: p.miraggi || 0, nomi: Array.isArray(p.nomi) ? p.nomi.slice() : p.aerei.map(r => TIPI[r.tipo] && TIPI[r.tipo].nome) });
  if (p.ultimaCombinazione) ultimaCombinazione = p.ultimaCombinazione;
  costruisci(p.giorno); adatta();
  for (const r of p.aerei) if (TIPI[r.tipo]) G.aerei.push(new Aereo(TIPI[r.tipo], r));
  IMPR.riprendi(p.imp, p.giorno, p.arrivati);
  aggiornaConti();
}
function quando(ms) {   // «oggi alle 21:40», «ieri alle 18:05», «il 22 dicembre alle 10:15»
  const d = new Date(ms), stesso = (a, b) => a.toDateString() === b.toDateString();
  const loc = EN ? 'en-GB' : 'it-IT';
  const giorno = stesso(d, new Date()) ? tr('oggi', 'today') : stesso(d, new Date(Date.now() - 864e5)) ? tr('ieri', 'yesterday') : tr('il ', 'on ') + d.toLocaleDateString(loc, { day: 'numeric', month: 'long' });
  return giorno + tr(' alle ', ' at ') + d.toLocaleTimeString(loc, { hour: '2-digit', minute: '2-digit' });
}
const inPausa = () => !$('giorno').hidden && $('giorno').dataset.tipo === 'pausa';
function mostraPausa() {
  if (G.fine || VETRINA || TEST || !$('giorno').hidden) return;   // a inizio e fine giornata è già tutto fermo
  $('aiuto').hidden = true;
  salvaPartita();
  carta(tr('Pausa', 'Pause'), [tr(`Giornata ${G.giorno} · arrivati ${nAerei(G.arrivati)} su ${giornata(G.giorno).aerei} · partiti contenti: <b>${G.partiti}</b>.`, `Day ${G.giorno} · ${nAerei(G.arrivati)} arrived of ${giornata(G.giorno).aerei} · left happy: <b>${G.partiti}</b>.`),
    '<span class="piccolo">' + tr('La partita si salva da sola: puoi anche chiudere la pagina e riprenderla quando vuoi, anche domani.', 'The game saves itself: you can close the page and go on whenever you like, even tomorrow.') + '</span>'],
    [[tr('Riprendi', 'Resume'), () => {}], [tr('Negozio', 'Shop'), () => apriNegozio(cambiato => { if (cambiato) ricostruisci(); }), true], [tr('Impostazioni', 'Settings'), apriImpostazioni, true],
      ...luoghiMiei().filter(l => l !== LUOGO).map(l => [tr('Vai ', 'Go ') + LUOGHI[l].in + ' ✈', () => cambiaLuogo(l), true])], 'pausa');
}
$('b-pausa').addEventListener('click', mostraPausa);
// su iPhone e iPad: se passi a un'altra app o chiudi la pagina, il gioco si ferma e si salva
document.addEventListener('visibilitychange', () => { if (document.hidden) { salvaPartita(); mostraPausa(); if (!FILM) SUONI.ferma(); } else { if (!FILM) SUONI.riprendi(); sveglio(); } });
/* (27/12) finiture per iPhone e iPad.
   Lo schermo non si spegne mentre si gioca (guardando gli aerei si può stare un po' senza toccare); in pausa sì */
let veglia = null, chiedo = false;
async function sveglio() {
  const serve = !G.pausa && !document.hidden && !TEST;
  if (!serve) { if (veglia) { veglia.release().catch(() => { }); veglia = null; } return; }
  if (veglia || chiedo || !navigator.wakeLock) return;
  chiedo = true; try { veglia = await navigator.wakeLock.request('screen'); veglia.addEventListener('release', () => { veglia = null; }); } catch (e) { } chiedo = false;
}
setInterval(sveglio, 5000);
// le due dita di Safari ingrandirebbero la pagina intera, comandi compresi: lo zoom lo fa il gioco
for (const ev of ['gesturestart', 'gesturechange']) document.addEventListener(ev, e => e.preventDefault(), { passive: false });
// il telefono, se ha poca memoria, può spegnere la grafica: di solito three.js la riaccende sul posto; se in 3 secondi non torna, si salva e si riapre dov'era
let spenta = false;
tela.addEventListener('webglcontextlost', e => {
  e.preventDefault(); spenta = true; salvaPartita(); let giri = 0;
  const attendi = setInterval(() => { if (!spenta) clearInterval(attendi); else if (!document.hidden && ++giri > 6) { clearInterval(attendi); location.reload(); } }, 500);
});
tela.addEventListener('webglcontextrestored', () => { spenta = false; });
window.addEventListener('pagehide', salvaPartita);
// dalla tastiera: P o Esc mettono in pausa e riprendono
window.addEventListener('keydown', e => {
  if (tutorialAperto()) return;
  if (e.key !== 'p' && e.key !== 'P' && e.key !== 'Escape') return;
  if (!$('aiuto').hidden) { $('b-chiudi').click(); return; }
  if (inPausa()) $('g-bottoni').firstChild.click(); else mostraPausa();
});

/* ---------------- la vetrina dei travestimenti e dei tipi ----------------
   index.html?vetrina           tutti i travestimenti in fila
   index.html?vetrina&solo=3    uno solo, da vicino
   index.html?vetrina=umori&t=3 i quattro umori di un travestimento
   index.html?vetrina=tipi      i quattro aeroplanini, Pippo, Lilla, Bruno e Gigia */
const IN_VETRINA = [];
// righe e colonne dritte per chi guarda (girate come la camera)
function inFila(x, z, y) { const c = Math.cos(VERSO_DI_NOI), s = Math.sin(VERSO_DI_NOI); return V(x * c + z * s, y, MIRA.z - x * s + z * c); }
function vetrina() {
  AERO.visible = false; for (const n of nuvole) n.visible = false;
  const terra = new THREE.Mesh(new THREE.CircleGeometry(80, 48), mat(C.erba)); terra.rotation.x = -Math.PI / 2; terra.receiveShadow = true; scena.add(terra);
  const tn = Number(Q.get('t') || 0), solo = Q.get('solo'), quale = Q.get('vetrina');
  const lista = quale === 'umori'
    ? ['contento', 'aspetta', 'impaziente', 'arrabbiato'].map(u => ({ t: TRAVESTIMENTI[tn], umore: u, scritta: u }))
    : quale === 'tipi' ? Object.values(TIPI).map((tp, i) => ({ tipo: tp, t: TRAVESTIMENTI[[0, 10, 3, 6, 11, 4, 8, 2, 1, 5][i]], umore: 'contento', scritta: tp.nome }))
    : solo !== null ? [{ t: TRAVESTIMENTI[Number(solo)], umore: 'contento', scritta: EN ? TRAVESTIMENTI[Number(solo)].nomeEn : TRAVESTIMENTI[Number(solo)].nome }]
    : TRAVESTIMENTI.map(t => ({ t, umore: 'contento', scritta: EN ? t.nomeEn : t.nome }));
  const col = Math.min(quale === null || quale === '' ? 6 : quale === 'tipi' ? 10 : 4, lista.length), righe = Math.ceil(lista.length / col), passoX = quale === 'tipi' ? 8.4 : 6.4, passoZ = 7.8;
  lista.forEach((x, i) => {
    const tipo = x.tipo || TIPI.pippo, m = creaAereo(tipo), v = vesti(m.userData.faccia, x.t); mettiUmore(m.userData.faccia, v, x.umore);
    m.scale.setScalar(tipo.scala); m.rotation.y = VERSO_DI_NOI;
    m.position.copy(inFila((i % col - (col - 1) / 2) * passoX, (Math.floor(i / col) - (righe - 1) / 2) * passoZ, 0));
    scena.add(m);
    const et = document.createElement('div'); et.className = 'fumetto etichetta'; et.textContent = x.scritta; strato.appendChild(et);
    IN_VETRINA.push({ m, v, et, alt: Math.max(2.7, (m.userData.faccia.Y + m.userData.faccia.R + v.alto + 0.4) * tipo.scala), fase: i * 0.83 });
  });
  const w = (col - 1) / 2 * passoX + (quale === 'tipi' ? 3.6 : 2.4), d = (righe - 1) / 2 * passoZ; document.getElementById('b-zoom').hidden = true;
  PUNTI_TERRA.length = 0; PUNTI_CIELO.length = 0;
  PUNTI_TERRA.push(inFila(-w, -d - 2.6, 0), inFila(w, -d - 2.6, 0), inFila(-w, d + 2.6, 0), inFila(w, d + 2.6, 0));
  PUNTI_CIELO.push(inFila(-w, -d, 3.9), inFila(w, -d, 3.9));
  adatta();
}

/* ---------------- il giro del gioco ---------------- */
let ultimo = performance.now(), disegnato = 0;
// (27/12) se il telefono fa fatica si abbassa un po' la nitidezza, un gradino alla volta; se non serve (per esempio col risparmio
// energetico, che dimezza i fotogrammi da solo) si torna com'era e non si prova più
const FATICA = { t: 0, n: 0, livelli: [1.6, 1.3, 1], prima: 0, fermo: TEST || VETRINA };
function misuraFatica(ms) {
  if (FATICA.fermo || document.hidden || ms > 400) return;
  FATICA.t += ms; if (++FATICA.n < 150) return;
  const media = FATICA.t / FATICA.n, ora = renderer.getPixelRatio(); FATICA.t = FATICA.n = 0;
  if (FATICA.prima) { const p = FATICA.prima; FATICA.prima = 0; if (media > p.media * 0.88) { renderer.setPixelRatio(p.nitidezza); FATICA.fermo = true; return; } }
  if (media < 23) return;
  const giu = FATICA.livelli.find(x => x < ora - 0.05); if (!giu) { FATICA.fermo = true; return; }
  FATICA.prima = { media, nitidezza: ora }; renderer.setPixelRatio(giu);
}
function giro(ora) {
  misuraFatica(ora - ultimo);
  const dtReale = G.corri ? 0.05 : Math.min(0.05, (ora - ultimo) / 1000); ultimo = ora;   // (corri: nelle prove del video, per arrivare prima al punto da guardare)
  const dt = G.pausa ? 0 : dtReale * VEL;
  G.t += dt; G.flash -= dtReale; aggiornaZoom(dtReale); if (PAN.p > 0 || PAN.m || PAN.acceso) aggiornaPanorama(dtReale);

  // gli arrivi della giornata: uno ogni tanto, mai più di «insieme» nello stesso momento
  if (!VETRINA && !FILM && !G.fine && !G.pausa) {
    const cfg = giornata(G.giorno);
    if (G.arrivati < cfg.aerei) {
      if (!guarda()) G.prossimo -= dt;
      if (!G.aerei.length) G.prossimo = Math.min(G.prossimo, 2.5);
      if (G.prossimo <= 0 && !guarda() && G.aerei.length < cfg.insieme) {
        G.aerei.push(new Aereo(sceltaTipo(cfg))); G.arrivati++; IMPR.arrivato(G.aerei[G.aerei.length - 1]); aggiornaConti();
        G.prossimo = cfg.ogni * (0.8 + caso() * 0.4);
      }
    } else if (!G.aerei.length) fineGiornata();
  }
  if (TEST && !Q.has('mano')) { autopilota(); IMPR.autopilota(); }   // (con «mano» nella prova si gioca a mano: serve a provare i tocchi)
  if ((traSalva -= dtReale) <= 0) { traSalva = 4; if (!G.pausa) salvaPartita(); }   // si salva da sola ogni 4 secondi di gioco
  if (dt > 0) { pianifica(); if (!IMPR.niente.strade()) scambi(); }
  for (const a of [...G.aerei]) a.aggiorna(dt);
  // nel panorama si vede oltre il bordo da cui gli aerei entrano ed escono: lì rimpiccioliscono, come chi si perde in lontananza
  for (const a of G.aerei) if (PAN.p > 0 || a.piccolo) {
    const q = PAN.p > 0 && a.p && a.m.position.y > 5 ? a.stato === 'decolla' ? clamp((a.p.L - a.p.s) / 9, 0.01, 1) : a.stato === 'arriva' ? clamp(a.p.s / 5, 0.01, 1) : 1 : 1;
    a.piccolo = q < 1; a.m.scale.setScalar(a.scala * q);
  }
  const dp = ARRIVO ? dtReale : dt;   // (nel volo d'arrivo il gioco è in pausa ma il panorama si muove)
  aggiornaGocce(dt); aggiornaLavaggi(dt); aggiornaTraffico(dp); aggiornaMare(dp); aggiornaMonti(dp); aggiornaCitta(dp); aggiornaOasi(dp); MONDI.aggiorna(dp); aggiornaMiraggio(dt);
  if (!VETRINA) { aggiornaImbarchi(dt); aggiornaPedoni(dt); aggiornaFolla(dt); aggiornaParcheggio(dt); aggiornaOfficine(dt); aggiornaBelli(dt); }

  // posti che si accendono quando un aeroplanino è scelto: luce e bollino che pulsa sulla prossima tappa
  // (in cielo, finché non ha la pista, solo le piste); gli altri posti dove può andare al posto di una tappa hanno un bollino fermo
  if (G.sel && (G.sel.perso || G.sel.finito || !G.aerei.includes(G.sel))) G.sel = null;
  let ok = G.sel ? G.sel.scelte() : [], prossimi = [];
  if (G.sel) {
    const a = G.sel;
    if (a.inCielo() && !a.pistaPrenotata()) ok = prossimi = ok.filter(x => RUNWAY[x]);
    else if (a.daAggiungere()) prossimi = ok.filter(x => { const c = a.cosaFa(x); return c && ((c.i < 0 && !eSosta(x)) || c.partenza); });
  }
  for (const nome in BERSAGLI) {
    const b = BERSAGLI[nome], on = prossimi.includes(nome);
    b.luce.visible = on; b.freccia.visible = false;
    if (on) b.luce.material.opacity = 0.28 + 0.2 * Math.sin(G.t * 5);
  }
  // le passerelle si allungano quando c'è un aereo al gate
  for (const { id, p, zampa } of PASSERELLE) {
    const qui = OCC[id] && OCC[id].nodo === id;
    p.scale.z += ((qui ? 1.15 : 0.55) - p.scale.z) * Math.min(1, dt * 2);
    zampa.position.z = -6.3 + p.scale.z * 0.75;
  }
  // nuvole
  if (!FANTASIA) for (const n of nuvole) { n.position.x += dt * 0.35; if (n.position.x > 50) n.position.x = -50; }

  if (FILM) VOLO.aggiorna(dt, dtReale);
  if (ARRIVO) ARRIVO.aggiorna(dtReale);
  IMPR.aggiorna(dt);
  // in pausa il campo è fermo dietro la finestra: si ridisegna 5 volte al secondo invece di 60, e la batteria dura di più
  if (!G.pausa || TEST || FILM || ARRIVO || VETRINA || PAN.p !== PAN.m || ora - disegnato > 200) { renderer.render(scena, ARRIVO ? ARRIVO.cam : PAN.p > 0 ? PAN.L.cam : camera); disegnato = ora; }
  aggiornaBollini(ok, prossimi); suggerisci(dt);
  aggiornaManina(prossimi);
  // (27/12 sera) una volta sola, dalla giornata 2, sugli schermi da toccare: il suggerimento dello zoom
  if (!G.pausa && !G.fine && G.giorno > 1 && G.t - G.inizio > 6 && G.flash <= 0 && !G.zoomDetto && !TEST && !VETRINA) {
    G.zoomDetto = true; let visto = '1'; try { visto = localStorage.getItem(ZOOM_VISTO); } catch (e) { }
    if (!visto && matchMedia('(pointer: coarse)').matches) { flash(tr('Allarga due dita per vedere da vicino', 'Spread two fingers to look closer')); G.flash = 6; zoomUsato(); }
  }

  // e una volta sola il panorama, più avanti nella stessa giornata
  if (!G.pausa && !G.fine && G.giorno > 1 && G.t - G.inizio > 28 && G.flash <= 0 && !G.panDetto && !G.sel && ZOOM.k <= 1 && !TEST && !VETRINA) {
    G.panDetto = true; let visto = '1'; try { visto = localStorage.getItem(PAN_VISTO); } catch (e) { }
    if (!visto && matchMedia('(pointer: coarse)').matches) { flash(tr('Stringi due dita: si vede il panorama', 'Pinch two fingers to see the view')); G.flash = 6; try { localStorage.setItem(PAN_VISTO, '1'); } catch (e) { } }
  }

  // fumetti sopra gli aerei
  const w = tela.clientWidth, h = tela.clientHeight;
  const cima = (G.barraGiu || 0) + 4;
  for (const a of G.aerei) {
    tmpP.copy(a.m.position); tmpP.y += a.altFum; tmpP.project(camera);
    const x = (tmpP.x + 1) / 2 * w; let y = (1 - tmpP.y) / 2 * h;
    if (!(G.t < a.altPxT)) { const nome = a === G.sel || G.t - a.nato < 7; a.fum.classList.toggle('nome-si', nome); a.altPx = a.fum.offsetHeight + (nome ? 13 : 0); a.altPxT = G.t + 0.4; }
    const sotto = a.fumSotto ? y - a.altPx < cima + 14 : y - a.altPx < cima;   // (un margine, così non salta su e giù)
    if (sotto) { tmpP.copy(a.m.position); tmpP.y -= 0.3; tmpP.project(camera); y = (1 - tmpP.y) / 2 * h + 8; }
    if (sotto !== !!a.fumSotto) { a.fumSotto = sotto; a.fum.classList.toggle('sotto', sotto); }
    // (27/12 sera) il fumetto resta tutto dentro lo schermo, e la punta segue l'aereo. Con lo zoom, un aereo fuori dallo schermo che
    // aspetta te lascia il fumetto al bordo, dalla sua parte: si tocca lì
    const mezza = (a.fumW = G.t < a.altPxT - 0.39 || !a.fumW ? a.fum.offsetWidth : a.fumW) / 2, lontano = x < -10 || x > w + 10 || y < cima - 10 || y > h + 40;
    const chiama = lontano && ZOOM.k > 1 && a.stato !== 'arriva' && !a.perso && a.prenotabili().some(s => !eSosta(s));
    if (chiama) y = clamp(y, cima + (sotto ? 0 : a.altPx) + 2, h - 12 - (sotto ? a.altPx : 0));
    const xf = !lontano || chiama ? clamp(x, mezza + 5, w - mezza - 5) : x;
    a.fum.style.setProperty('--dx', clamp(x - xf, 9 - mezza, mezza - 9).toFixed(1) + 'px');
    if (FILM) a.fum.style.opacity = VOLO.vede(a) ? 1 : 0;
    a.fum.style.transform = `translate(${xf.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,${sotto ? '0' : '-100%'})`;
    // il timer sulle ali: la barretta si accorcia e passa dal verde al rosso; quando è quasi finita lampeggia (il binario resta)
    const pz = a.m.userData.pazienza, vivo = !a.finito && !a.perso, acceso = vivo && (a.paz >= 0.2 || Math.floor(ora / 250) % 2 === 0);
    for (const bn of pz.binari) bn.visible = vivo;
    for (const b of pz.barre) { b.visible = acceso; b.scale.x = Math.max(0.03, a.paz); }
    if (acceso) pz.mat.color.setHSL(tintaTempo(a.paz), 1, 0.47, THREE.SRGBColorSpace);
  }
  // la vetrina: le etichette e un po' di vita
  for (const x of IN_VETRINA) {
    tmpP.copy(x.m.position); tmpP.y += x.alt; tmpP.project(camera);
    x.et.style.transform = `translate(${((tmpP.x + 1) / 2 * w).toFixed(1)}px,${((1 - tmpP.y) / 2 * h).toFixed(1)}px) translate(-50%,-100%)`;
    const bl = (G.t + x.fase) % 3.7 < 0.13 ? 0.15 : 1; x.m.userData.occhi[0].scale.y = x.m.userData.occhi[1].scale.y = bl;
    for (const f of x.v.anime) f(dt, G.t, false);
  }
  consiglio();
  requestAnimationFrame(giro);
}

/* ---------------- prova automatica ---------------- */
function autopilota() {
  if (Q.has('cambi') && G.t > (G.provaCambi || 0)) {
    G.provaCambi = G.t + 1 + caso() * 2.5;
    const a = unoDi(G.aerei.filter(x => x.inViaggio() || x.coda.length));
    if (a) { const v = a.scelte().filter(P => { const c = a.cosaFa(P); return c && (c.i >= 0 || c.partenza); }); if (v.length && a.manda(unoDi(v))) G.cambi = (G.cambi || 0) + 1; }
  }
  for (const a of G.aerei) {
    // prenota tutto appena può, preferendo i posti liberi (mai le piazzole: quelle le usa solo se serve)
    const v = a.prenotabili().filter(s => !eSosta(s));
    if (v.length) { const s = v.find(s => RUNWAY[s] ? liberaPerAtterrare(s) : !OCC[s]) || v[0]; if (RUNWAY[s]) a.pistaAuto = s; a.prenota(s); }
    if (Q.has('testardo')) continue;   // (28/12) per le prove: come chi manda gli aerei nei posti occupati e poi non li aiuta
    // (27/12) il posto scelto non cambia più da solo: come farebbe chi gioca, se aspetta un posto occupato e ce n'è uno uguale
    // libero, glielo cambia
    if (a.stato === 'fermo' && a.aspettaPosto && STAZ[a.aspettaPosto] && !eSosta(a.aspettaPosto)) {
      const tipo = STAZ[a.aspettaPosto].tipo;
      const alt = Object.keys(STAZ).find(s => s !== a.aspettaPosto && STAZ[s].tipo === tipo && !OCC[s] && !G.aerei.some(o => o !== a && o.inPiazzola(s)) && a.cosaFa(s));
      if (alt) a.manda(alt);
    }
    // non tiene occupato un posto mentre aspetta l'altro: va in una piazzola di sosta
    if (a.stato === 'fermo' && a.aspettaPosto && STAZ[a.nodo] && !eSosta(a.nodo) && G.t - a.aspettaDa > 2 && a.sostaLibera()) {
      a.coda.unshift(a.sostaLibera()); a.aspettaPosto = null; a.provaPrenotazione();
    }
  }
}
if (TEST) window.addEventListener('error', e => { document.title = 'TEST KO ' + e.message; });

/* ---------------- gli imprevisti (27/12): vedi imprevisti.js ---------------- */
const IMPR = creaImprevisti({ THREE, V, clamp, tr, TEST, Q, VETRINA, G, OCC, STAZ, RUNWAY, PISTE, CENTRO, scena, camera, tela, strato, mesh, goccia, MAT_LUCE, MAT_SPRUZZO, sole, emisfero, SUONI,
  semeCasuale, nome, carta, giornata, raggioGiro: () => RAGGIO, base: { sole: sole.intensity, emisfero: emisfero.intensity }, luogo: QUI, mare: MARE, caldo: () => NEG.livelli.riscaldo || 0, scaldaPista, vistaIntera: () => ZOOM.base || camera, lontano: () => PAN.p > 0 && PAN.L ? PAN.L.cam : null, disegno: d => { $('g-disegno').innerHTML = d; }, creaCammello: p => creaCammello(p), recinto: () => OASI.recinto, insabbia, MONDI, vie: () => ({ z: VIE.slice(), xc: NODI.U0[0] }) });

/* ---------------- si parte ---------------- */
G.giorno = Math.max(1, Number(Q.get('giorno')) || Number(localStorage.getItem(SALVA)) || 1);
const salvata = !VETRINA && !Q.has('giorno') && (!TEST || Q.has('riprendi')) ? leggiPartita() : null;
if (VETRINA) { costruisci(1); vetrina(); }
else if (salvata) {
  riprendiPartita(salvata);
  if (!TEST) carta(tr('Bentornato!', 'Welcome back!'), [tr(`C'è una partita a metà: <b>giornata ${salvata.giorno}</b>, arrivati ${nAerei(salvata.arrivati)} su ${giornata(salvata.giorno).aerei}, partiti contenti ${salvata.partiti}.`, `There is a game halfway through: <b>day ${salvata.giorno}</b>, ${nAerei(salvata.arrivati)} arrived of ${giornata(salvata.giorno).aerei}, ${salvata.partiti} left happy.`),
    `<span class="piccolo">${tr('Salvata ', 'Saved ')}${quando(salvata.quando)}.</span>`], [[tr('Riprendi', 'Resume'), () => {}], [tr('Ricomincia la giornata', 'Restart the day'), () => iniziaGiornata(salvata.giorno), true]], 'pausa', 'bentornato');
}
else iniziaGiornata(G.giorno);
if (FILM) VOLO = creaVolo({ THREE, V, clamp, tr, EN, Q, G, NEG, STAZ, RUNWAY, PISTE, OCC, CENTRO, AERO, LUOGO, scena, camera, tela, mesh, goccia, MAT_LUCE, FUORI, SUONI, IMPR, Aereo, TIPI, TRAVESTIMENTI, creaAereo, vesti, mettiUmore,
  ICONE, ICONE_IMP, MONETA, MANO, costruisci, adatta, sole, nuvole, VISTO: VOLO_VISTO, TUTORIAL });
// (27/12) le icone accanto alle regole dell'aiuto e i disegni
const ICONE_AIUTO = {
  tocca: `<svg viewBox="-13 -3 38 38">${MANO}</svg>`,
  segnalino: '<svg viewBox="0 0 24 24"><circle cx="12" cy="9.5" r="7.5" fill="#f2b632"/><path d="M12 5.6v6.4M9.4 9.6 12 12.3l2.6-2.7" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M9 16.4h6L12 21z" fill="#f2b632"/></svg>',
  scegli: '<svg viewBox="0 0 24 24"><ellipse cx="12" cy="13" rx="10" ry="6.5" fill="none" stroke="#f2b632" stroke-width="2"/><rect x="3.5" y="11" width="17" height="3.4" rx="1.7" fill="#d9d1c2"/><circle cx="12" cy="12" r="4.6" fill="#f4c542"/><circle cx="10.5" cy="11.3" r=".9" fill="#2b2a28"/><circle cx="13.5" cy="11.3" r=".9" fill="#2b2a28"/></svg>',
  isola: ICONA_LUOGHI.mare, montagna: ICONA_LUOGHI.monti, citta: ICONA_LUOGHI.citta, oasi: ICONA_LUOGHI.deserto, luna: ICONA_LUOGHI.luna, cameretta: ICONA_LUOGHI.cameretta, imprevisti: ICONE_IMP.temporale,
  pista: ICONE.pista, decollo: ICONE.decollo, sosta: ICONE.sosta, lavaggio: ICONE.lavaggio, ordine: ICONE.scendi,
  zoom: '<svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="#2b2a28" stroke-width="2.2"/><path d="M15.4 15.4l5.2 5.2M7.6 10.5h5.8M10.5 7.6v5.8" stroke="#2b2a28" stroke-width="2.2" stroke-linecap="round"/></svg>',
  fumetto: '<svg viewBox="0 0 24 24"><rect x="2.5" y="4" width="19" height="12" rx="6" fill="#fff" stroke="#2b2a28" stroke-width="1.6"/><path d="M10 15.6l2 3.4 2-3.4" fill="#fff" stroke="#2b2a28" stroke-width="1.6" stroke-linejoin="round"/><circle cx="8" cy="10" r="2" fill="#e0606f"/><circle cx="12" cy="10" r="2" fill="#5ea7d8"/><circle cx="16" cy="10" r="2" fill="#3a9c74"/></svg>',
  pazienza: '<svg viewBox="0 0 24 24"><defs><linearGradient id="gpz" x1="0" x2="1"><stop offset="0" stop-color="#e5484d"/><stop offset=".5" stop-color="#f2c22e"/><stop offset="1" stop-color="#43b96a"/></linearGradient></defs><rect x="2" y="8.5" width="20" height="7" rx="2" fill="#34322f"/><rect x="3.2" y="9.7" width="13" height="4.6" rx="1" fill="url(#gpz)"/></svg>',
  cambia: '<svg viewBox="0 0 24 24" fill="none" stroke="#2b2a28" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h14l-3.5-3.5M20 16H6l3.5 3.5"/></svg>',
  occupato: '<svg viewBox="0 0 24 24" fill="none" stroke="#2b2a28" stroke-width="1.8" stroke-linecap="round"><path d="M6.5 3h11M6.5 21h11M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9s8 4 8 9"/><path d="M10 18.6h4" stroke="#f2b632" stroke-width="2.4"/></svg>',
  sicuri: '<svg viewBox="0 0 24 24"><path d="M8.2 2.5h7.6l5.7 5.7v7.6l-5.7 5.7H8.2l-5.7-5.7V8.2z" fill="#e0606f"/><rect x="6.5" y="10.6" width="11" height="2.8" rx="1.2" fill="#fff"/></svg>',
  monete: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5" fill="#f2b632" stroke="#c98a12" stroke-width="2"/><path d="M7.900 7.700h8.200M12 7.700v9.300M9.300 11.300h5.400M9.300 13.900h5.400" stroke="#9a6608" stroke-width="1.700" fill="none" stroke-linecap="round"/></svg>',
  passeggeri: '<svg viewBox="0 0 24 24"><circle cx="8" cy="6.5" r="2.8" fill="#4d6a8a"/><rect x="4.6" y="10.4" width="6.8" height="9.6" rx="3.2" fill="#4d6a8a"/><circle cx="16" cy="7.5" r="2.5" fill="#7a5a8c"/><rect x="13" y="11" width="6" height="8.6" rx="2.8" fill="#7a5a8c"/></svg>',
  pausa: '<svg viewBox="0 0 24 24"><rect x="6.5" y="5" width="3.8" height="14" rx="1.4" fill="#2b2a28"/><rect x="13.7" y="5" width="3.8" height="14" rx="1.4" fill="#2b2a28"/></svg>',
  impostazioni: '<svg viewBox="0 0 24 24"><g fill="#2b2a28">' + [0, 45, 90, 135, 180, 225, 270, 315].map(r => `<rect x="10.3" y="2.4" width="3.4" height="4.6" rx="1" transform="rotate(${r} 12 12)"/>`).join('') + '<circle cx="12" cy="12" r="6.6"/></g><circle cx="12" cy="12" r="2.7" fill="#fff"/></svg>',
  giornate: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="15.5" rx="3" fill="#fff" stroke="#2b2a28" stroke-width="1.6"/><path d="M3 9.5h18" stroke="#e0606f" stroke-width="3"/><path d="M8 3v4M16 3v4" stroke="#2b2a28" stroke-width="1.8" stroke-linecap="round"/><path d="M12 12.2l1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2-1.6-1.5 2.2-.3z" fill="#f2b632"/></svg>'
};
for (const li of document.querySelectorAll('#aiuto li[data-ico]')) { const sp = document.createElement('span'); sp.className = 'ico-r'; sp.innerHTML = ICONE_AIUTO[li.dataset.ico] || ''; li.prepend(sp); }
$('a-disegno').innerHTML = disegnoCarta('aiuto', EN);
$('bt-disegno').innerHTML = disegnoCarta('giorno', EN);
// (27/12) il tutorial: da solo la prima volta che si gioca (giornata 1, nessuna partita a metà, mai visto); per provarlo: ?tutorial (&scheda=N)
const primaVolta = !TEST && !VETRINA && !salvata && G.giorno === 1 && !localStorage.getItem(TUTORIAL);
if (primaVolta || Q.has('tutorial')) apriGuida(primaVolta, Math.max(0, (Number(Q.get('scheda')) || 1) - 1));
// (27/12 pomeriggio) il volo d'arrivo: la prima volta che si entra in un aeroporto nuovo (in Campagna c'è già il giro in elicottero); per provarlo: ?arrivo
{ const visto = 'aeroportino.arrivo.' + LUOGO; let si = Q.has('arrivo');
  if (!TEST && !VETRINA && !FILM && !versoVolo && !PRIMO) try { si = si || !localStorage.getItem(visto); } catch (e) { }
  if (si && !FILM && !VETRINA) ARRIVO = creaArrivo({ THREE, V, clamp, tr, G, scena, camera, terra: TERRA, tela, mesh, FUORI, LUOGO, MIRA, DIR_CAM, SUONI, TRAVESTIMENTI, creaAereo, vesti, mettiUmore, adatta, icona: ICONA_LUOGHI[LUOGO],
    fine: () => { ARRIVO = null; if (!TEST) try { localStorage.setItem(visto, '1'); } catch (e) { } } }); }
// la manina: la prima giornata, finché non ha fatto il suo lavoro (per provarla: ?manina)
if ((G.giorno === 1 && !TEST && !VETRINA && !localStorage.getItem('aeroportino.manina')) || Q.has('manina')) avviaManina();
requestAnimationFrame(giro);
window.GIOCO = { tempoAlTocco, tempoPerPartire, MIR, VOLO, arrivo: () => ARRIVO, IMPR, ATTESE, AIUTO, acquistoUtile, acquistoConsigliato, disposizione: () => DISP, ZOOM, PAN, IN_VETRINA, MANINA: () => MANINA, apriGuida, avviaManina, NODI, ARCHI, aggiornaConti, quanti, INVITO, PUNTI_TERRA, PUNTI_CIELO, ALTI, G, NEG, apriNegozio, colpisci, puntoAlBordo, fotografa, salvaPartita, leggiPartita, riprendiPartita, mostraPausa, scena, camera, renderer, OCC, STAZ, RUNWAY, PISTE, TIPI, comanda, adatta, THREE, TRAVESTIMENTI, mettiUmore, iniziaGiornata, fineGiornata, Aereo, FOLLA, PEDONI,
  persone: () => ({ folla: { ...FOLLA }, pedoni: PEDONI.length, auto: PARCHEGGIO ? PARCHEGGIO.mobili.filter(m => m.attiva).length : -1, finestre: TERM ? TERM.finestre.length : -1, officine: Object.values(OFFICINE).map(o => +o.att.toFixed(2)) }) };
