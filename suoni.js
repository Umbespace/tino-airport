/* Tino Airport · i suoni
   Solo registrazioni vere, niente suoni costruiti al computer.
   - effetti (atterraggio, decollo, pieno, officina): suoni veri ritagliati da
     registrazioni libere di Wikimedia Commons, in suoni/ (autori e licenze in
     strumenti/effetti.py e nei crediti del PROGETTO)
   - voci degli aeroplanini: voci vere registrate il 24/12/2026 con lo
     studio registra.html), pulita da strumenti/voci.py, in voci/. Nomi «v:…»
   Ogni suono si può far suonare più alto o più basso (rate) per dare a ogni
   personaggio la sua voce. */
(function(){
'use strict';
let AC=null, CTX=null;
const BUF={}, attese={};
function live(){if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)();if(AC.state!=='running')AC.resume();return AC}
function C(){return CTX||live()}
const mio=document.currentScript&&document.currentScript.src||location.href, base=mio.replace(/[?#].*$/,'').replace(/[^/]*$/,'');
// (27/12 pomeriggio) lo stesso numero di versione di suoni.js: se no, cambiato un suono, il browser poteva far sentire quello vecchio
const VERS=(mio.match(/suoni\.js(\?v=[^&#]*)/)||['',''])[1];

/* nome → file. Scelti il 24/12/2026 fra più versioni
   (atterraggio B, decollo A, pieno C, officina A; il lavaggio B il 25/12); la ricetta è in strumenti/effetti.py */
const FILE={
  atterraggio:'suoni/atterraggio.mp3',
  decollo:'suoni/decollo.mp3',
  pieno:'suoni/pieno.mp3',
  officina:'suoni/officina.mp3',
  lavaggio:'suoni/lavaggio.mp3',
  cassa:'suoni/cassa.mp3',     // il premio di fine giornata (25/12 sera): «ka-ching»…
  applauso:'suoni/applauso.mp3', // …e l'applauso (scelta B, 25/12 a tarda sera), più forte nelle giornate più avanti
  moneta:'suoni/moneta.mp3',   // la moneta dell'invito al negozio
  // gli imprevisti (27/12)
  avviso:'suoni/avviso.mp3',temporale:'suoni/temporale.mp3',tuono:'suoni/tuono.mp3',vento:'suoni/vento.mp3',
  elicottero:'suoni/elicottero.mp3', // il ronzio di Elio nel video introduttivo: si ripete (vedi ciclo)
  corno:'suoni/corno.mp3',gabbiani:'suoni/gabbiani.mp3',trattore:'suoni/trattore.mp3',
  scoppio:'suoni/scoppio.mp3'   // i palloncini della Città
};
const VOCI=['allegra-1','allegra-2','allegra-3','dolce','canticchia','brontolio','impaziente','arrabbiato',
  'evviva','sbuffo-1','sbuffo-2','sbuffo-3','uiii','oh-oh'];
for(const v of VOCI)FILE['v:'+v]='voci/'+v+'.mp3';

function carica(nome){
  if(!FILE[nome])return Promise.resolve(null);
  if(!attese[nome]){
    const Off=window.OfflineAudioContext||window.webkitOfflineAudioContext, dec=new Off(1,1,44100);
    attese[nome]=fetch(base+FILE[nome]+VERS).then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()})
      .then(ab=>new Promise((ok,ko)=>dec.decodeAudioData(ab,ok,ko))).then(b=>BUF[nome]=b)
      .catch(()=>{delete attese[nome];return null});   // non è arrivato: si riprova la prossima volta che serve
  }
  return attese[nome];
}
/* uno alla volta: il piccolo server del Mac, con tante richieste insieme, ogni tanto ne perde qualcuna */
async function caricaTutto(){for(const n of Object.keys(FILE))if(n.indexOf('m:'))await carica(n)}

function uscita(a){
  if(!a._out){const comp=a.createDynamicsCompressor();comp.threshold.value=-10;comp.ratio.value=3;comp.connect(a.destination);a._out=comp}
  return a._out;
}
/* suona un file: rate 1 = com'è, 1.5 = più acuto e svelto, 0.8 = più grave */
let muto=false;
const LUNGHI=[];   // i suoni che durano (temporale, vento): si possono far smettere, per esempio in pausa
function smetti(){const t=AC?AC.currentTime:0;for(const{s,g}of LUNGHI.splice(0)){try{g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(0,t,.12);s.stop(t+.7)}catch(e){}}}
function suonaFile(nome,{rate=1,vol=1,rit=0,lungo=false}={}){
  if(muto&&!CTX)return 0;
  const a=C(),b=BUF[nome];if(!b)return 0;
  const t=a.currentTime+.03+rit,s=a.createBufferSource(),g=a.createGain();
  s.buffer=b;s.playbackRate.value=rate;g.gain.value=vol;s.connect(g).connect(uscita(a));s.start(t);
  if(lungo)LUNGHI.push({s,g});
  return b.duration/rate;
}

/* un suono che si ripete senza stacco, finché serve (l'elicottero): il file è periodico, con 0,3 secondi in più prima e dopo.
   Restituisce la manopola: vol(v) cambia il volume piano piano, stop() lo spegne */
async function ciclo(nome,{vol=1}={}){
  await carica(nome);const a=live(),b=BUF[nome];if(!b)return null;
  const s=a.createBufferSource(),g=a.createGain();let v=vol;
  s.buffer=b;s.loop=true;s.loopStart=.3;s.loopEnd=.3+8;s.connect(g).connect(uscita(a));
  g.gain.value=0;s.start();
  const metti=(x,sec)=>g.gain.setTargetAtTime(muto?0:x,a.currentTime,sec);metti(v,.5);
  return{vol(x,sec=.4){v=x;metti(v,sec)},rifai(){metti(v,.08)},stop(){metti(0,.25);try{s.stop(a.currentTime+1.5)}catch(e){}}};
}

/* per le prove: suona un file in silenzio e dice quanto è forte */
async function prova(nome){
  await carica(nome);
  const Off=window.OfflineAudioContext||window.webkitOfflineAudioContext, b=BUF[nome];
  CTX=new Off(1,Math.ceil(44100*(b.duration+.2)),44100);
  suonaFile(nome);
  const buf=await CTX.startRendering();CTX=null;
  const d=buf.getChannelData(0);let picco=0,nan=false;
  for(let i=0;i<d.length;i++){if(!isFinite(d[i]))nan=true;const x=Math.abs(d[i]);if(x>picco)picco=x}
  return{nome,secondi:+b.duration.toFixed(2),picco:+picco.toFixed(3),nan};
}

/* iPhone e iPad accendono l'audio solo dopo un tocco: al primo tocco si chiama sblocca() */
function sblocca(){
  const a=live();
  if(!a._sbloccato){const b=a.createBuffer(1,1,22050),s=a.createBufferSource();s.buffer=b;s.connect(a.destination);s.start(0);a._sbloccato=true}
}

/* la musica di sottofondo (27/12): due brani per aeroporto (si sceglie nelle impostazioni), ognuno si ripete senza stacco. I file (musica/<nome>.mp3) li prepara
   strumenti/musica/prepara.py: 0,3 secondi in più prima e dopo, e la durata del giro in DURATE. Si carica solo il brano che serve */
const DURATE={'campagna-4':52.8271,'campagna-5':35.4838,'isola-4':41.9889,'isola-5':29.9363,'montagna-4':42.6392,'montagna-5':43.9998,'altri-1':39.0056,'altri-2':29.7434,'oasi-1':28.6108,'oasi-2':28.6478,'luna-1':45.9988,'luna-2':43.3168,'cameretta-1':40.4884,'cameretta-2':42.4972};
let banda=null,volBanda=.34,mutaBanda=false;   // banda = {nome, g, s}
async function musica(nome){
  if(banda&&banda.nome===nome)return;
  if(banda){const v=banda;banda=null;if(v.g){v.g.gain.setTargetAtTime(0,AC.currentTime,.4);try{v.s.stop(AC.currentTime+2.5)}catch(e){}}if(v.nome)delete BUF['m:'+v.nome],delete attese['m:'+v.nome]}
  if(!nome||!DURATE[nome])return;
  const mia=banda={nome};FILE['m:'+nome]=SUONI.cartella+nome+'.mp3';await carica('m:'+nome);
  if(banda!==mia)return;const b=BUF['m:'+nome];if(!b){banda=null;return}
  const a=live(),s=a.createBufferSource(),g=a.createGain();s.buffer=b;s.loop=true;s.loopStart=.3;s.loopEnd=.3+DURATE[nome];g.gain.value=0;
  s.connect(g).connect(a.destination);s.start(0,.3);mia.s=s;mia.g=g;volumeBanda(1.2);
}
function volumeBanda(sec=.25){if(banda&&banda.g)banda.g.gain.setTargetAtTime(mutaBanda?0:volBanda,AC.currentTime,sec)}

window.SUONI={FILE,DURATE,musica,cartella:'musica/',get mutaBanda(){return mutaBanda},set mutaBanda(v){mutaBanda=!!v;volumeBanda()},volumeBanda(v,sec){volBanda=v;volumeBanda(sec)},VOCI,carica,caricaTutto,prova,suonaFile,smetti,sblocca,ciclo,
  ferma(){if(AC&&AC.state==='running')AC.suspend()},riprendi(){if(AC)AC.resume()},
  get muto(){return muto},set muto(v){muto=!!v;if(muto)smetti()},
  suona:async(nome,o)=>{live();await carica(nome);return suonaFile(nome,o)}};
})();
