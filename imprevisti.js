/* Tino Airport · gli imprevisti (27/12)
   Uno per giornata (due dalla 5, tre dalla 10), annunciati qualche secondo prima da un campanello e da un'icona in alto a sinistra. Il primo
   incontro con ognuno ferma il gioco e lo spiega con una scheda.
   Quelli che si risolvono con un tocco (segnalino bianco col bordo arancione): la pista ghiacciata (spazzaneve), i gabbiani in
   pista, in Città i palloncini scappati dal luna park, all'Oasi i cammelli (28/12), sulla Luna il disco volante, nella Cameretta il gattone (31/12), la nebbia in pista (il ventilatore; nel codice «bruma»), la pompa a secco (cisterna). Se non li tocchi restano lì (28/12: prima dopo venti secondi si risolvevano da soli): solo dopo due minuti e mezzo finiscono da sé. Coi riscaldatori comprati nel
   negozio (X.caldo: 1 accanto alla pista, 2 sotto l'asfalto) il ghiaccio si scioglie da solo in pochi secondi.
   Quelli che passano da soli: il temporale e, in Montagna, la bufera di neve (non si decolla), il vento e, all'Oasi, la tempesta di sabbia (non si atterra; e la sabbia sporca chi è in cielo), la nebbia (gli aerei in cielo si
   ritrovano dalla voce: si tocca la nota ♪). E l'ospite speciale, con la coccarda: se lo servi in fretta vale il triplo.
   Un posto fuori uso è occupato da BLOCCO (OCC[posto] = BLOCCO): per gli aerei è come se ci fosse un altro aereo.
   I mezzi compaiono e lavorano solo sul posto bloccato, dove non c'è nessuno: così non possono scontrarsi con gli aerei.
   Per provarli: ?imp=nebbia,ghiaccio (in quell'ordine) · ?imp=no (nessuno). */
const S = d => `<svg viewBox="0 0 24 24">${d}</svg>`;
const NUVOLA = '<path d="M7 14.500a4 4 0 0 1 .3-8 5 5 0 0 1 9.400 1.200A3.500 3.500 0 0 1 17 14.500z" fill="#8fa3b5"/>';
export const ICONE_IMP = {
  ghiaccio: S('<g stroke="#4aa8d8" stroke-width="2" stroke-linecap="round" fill="none">' + [0, 60, 120].map(r => `<path transform="rotate(${r} 12 12)" d="M12 2.800v18.400M9.300 5l2.700 2.500L14.700 5M9.300 19l2.700-2.500 2.700 2.500"/>`).join('') + '</g>'),
  spazzaneve: S('<path d="M9 6h6.500l2 5.500H21V17H8z" fill="#ee8a2e"/><path d="M10.500 7.500h4l1.300 3.800h-5.300z" fill="#cfe8f2"/><path d="M6.800 7.500C3.800 10 3 14 3 18.500h4.500z" fill="#2b2a28"/><circle cx="11" cy="18" r="2.300" fill="#2b2a28"/><circle cx="18" cy="18" r="2.300" fill="#2b2a28"/>'),
  gabbiani: S('<path d="M1.500 8C5 5.500 9 7 11 11.500c.6 1.400 1.500 1.400 2 0C15 7 19 5.500 22.500 8c-3 .8-4.600 2.600-5.300 5.200-.7 2.800-2.700 4.800-5.200 4.800s-4.500-2-5.200-4.800C6.100 10.600 4.500 8.800 1.500 8z" fill="#dfe7ee" stroke="#33424f" stroke-width="1.700" stroke-linejoin="round"/><circle cx="12" cy="13.300" r="3.300" fill="#fff" stroke="#33424f" stroke-width="1.300"/><circle cx="10.800" cy="12.800" r=".75" fill="#2b2a28"/><circle cx="13.200" cy="12.800" r=".75" fill="#2b2a28"/><path d="M11 14.200h2l-1 3z" fill="#f28a1e"/>'),
  palloncini: S('<path d="M7 11.500q1 5 4.700 10.500M12 9.500v12.500M17 11.500q-1 5-4.700 10.500" stroke="#55606b" stroke-width="1.100" fill="none"/><ellipse cx="6.300" cy="7.800" rx="4.300" ry="5" fill="#4f9fd0"/><ellipse cx="17.700" cy="7.800" rx="4.300" ry="5" fill="#f2b632"/><ellipse cx="12" cy="6.300" rx="4.700" ry="5.500" fill="#e4574d"/><path d="M10.200 3.400q-1.300.9-1.500 2.600" stroke="#fff" stroke-width="1.300" fill="none" stroke-linecap="round"/>'),
  pompa: S('<path d="M4 20.500V6a2.500 2.500 0 0 1 2.500-2.500h5A2.500 2.500 0 0 1 14 6v14.500z" fill="#e0483c"/><rect x="6" y="6" width="6" height="4" rx="1" fill="#fff"/><path d="M14 11h2.500V17a1.700 1.700 0 0 0 3.400 0V9L17.500 6.500" stroke="#2b2a28" stroke-width="1.700" fill="none" stroke-linecap="round"/><path d="M2.500 3l19 18" stroke="#2b2a28" stroke-width="2.400" stroke-linecap="round"/>'),
  cisterna: S('<rect x="1.800" y="7" width="12.700" height="8.500" rx="4.200" fill="#e0483c"/><rect x="5" y="7" width="2.200" height="8.500" fill="#fff"/><path d="M15.500 9h3.600l3 4v3.800h-6.600z" fill="#f3efe7" stroke="#2b2a28" stroke-width="1"/><path d="M1.500 16.300h21" stroke="#2b2a28" stroke-width="1.800"/><circle cx="6" cy="18.300" r="2.300" fill="#2b2a28"/><circle cx="18" cy="18.300" r="2.300" fill="#2b2a28"/>'),
  ospite: S('<path d="M8 13l-2.500 8.500 4-1.600L12 22l2.500-2.100 4 1.600L16 13z" fill="#d0453b"/>' + `<g fill="#f2b632">${[0, 45, 90, 135, 180, 225, 270, 315].map(r => `<circle cx="12" cy="4.200" r="2.500" transform="rotate(${r} 12 9.500)"/>`).join('')}</g><circle cx="12" cy="9.500" r="4.600" fill="#fff6da"/><path d="M12 6.300l1 2.100 2.300.3-1.700 1.600.4 2.300-2-1.100-2 1.100.4-2.300-1.700-1.600 2.300-.3z" fill="#d0453b"/>`),
  temporale: S(NUVOLA + '<path d="M13 11.500l-4 6h3l-1.500 5 5-7h-3l2-4z" fill="#f2b632" stroke="#fff" stroke-width=".6"/>'),
  bufera: S(NUVOLA + '<g stroke="#4aa8d8" stroke-width="1.500" stroke-linecap="round">' + [[6.5, 18.2], [12, 20.4], [17.5, 18.2]].map(([x, y]) => [0, 60, 120].map(a => `<path transform="rotate(${a} ${x} ${y})" d="M${x} ${y - 2.1}v4.200"/>`).join('')).join('') + '</g>'),
  nebbia: S('<g stroke="#8fa3b5" stroke-width="2.400" stroke-linecap="round"><path d="M3 8h12M18 8h3M3 12h4M10 12h11M3 16h13M19 16h2"/></g>'),
  bruma: S('<path d="M2 15.500h20v4.500H2z" fill="#6d7278"/><path d="M4 17.750h3M10.500 17.750h3M17 17.750h3" stroke="#fff" stroke-width="1.300"/><g stroke="#8fa3b5" stroke-width="2.400" stroke-linecap="round"><path d="M3 4.500h10M17 4.500h4M3 8.500h3M10 8.500h11M4 12.500h12M19.500 12.500h1"/></g>'),
  ventilatore: S('<path d="M10.700 15h2.600l1 5H9.700z" fill="#ee8a2e"/><rect x="5.500" y="19.300" width="13" height="2.700" rx="1.300" fill="#ee8a2e"/><circle cx="12" cy="9.500" r="8" fill="#e8f3f9" stroke="#2b2a28" stroke-width="1.700"/><g fill="#4aa8d8">' + [0, 120, 240].map(r => `<path transform="rotate(${r} 12 9.500)" d="M12 9.500C9.200 8 8.900 4.300 11.800 3c2.700.6 2.600 4 .2 6.500z"/>`).join('') + '</g><circle cx="12" cy="9.500" r="1.700" fill="#f2b632" stroke="#2b2a28" stroke-width=".9"/>'),
  cammelli: S('<path d="M3.500 21V13.500C3.500 10.500 5 9 6 9c1.200 0 1.300 1.300 2.300 1.300S9.700 9 11 9c1.500 0 2 2 3 2.600 1.200.700 2-.400 2.300-2l.700-3.600c.200-1.200 1-2 2.300-2h1.500c1.200 0 1.700.700 1.700 1.500S21.800 7 20.700 7h-1.200l-1 5.500c-.400 2.300-1.700 3.500-3 3.700V21h-2v-4.500H6V21z" fill="#cf9a5a" stroke="#6f4a2c" stroke-width="1.200" stroke-linejoin="round"/><path d="M7.300 10.200h3v5h-3z" fill="#e0483c"/><circle cx="19.600" cy="5.500" r=".800" fill="#2b2a28"/>'),
  sabbia: S('<path d="M1.500 21.500q5-5 10.500-2.500t10.500-1v3.500z" fill="#dda765"/><g fill="none" stroke="#c98a3f" stroke-width="2.300" stroke-linecap="round"><path d="M2.500 7.500h11a2.700 2.700 0 1 0-2.700-2.700M2.500 11.500h16a2.700 2.700 0 1 1-2.700 2.900M2.500 15.500h6"/></g><g fill="#e8b45f"><circle cx="19" cy="6" r="1.200"/><circle cx="21.500" cy="9" r=".900"/><circle cx="16.500" cy="8.800" r=".800"/></g>'),
  disco: S('<path d="M6.700 9.500a5.300 5.300 0 0 1 10.600 0z" fill="#cdf3ff" stroke="#4a5570" stroke-width="1.100"/><circle cx="12" cy="7.700" r="2.300" fill="#7fd64a"/><circle cx="12" cy="7.500" r="1" fill="#fff"/><circle cx="12" cy="7.600" r=".5" fill="#2b2a28"/><ellipse cx="12" cy="12" rx="11" ry="3.800" fill="#7a5cc4" stroke="#4a3a80" stroke-width="1"/><circle cx="5" cy="12.200" r="1.100" fill="#ffe07a"/><circle cx="9.700" cy="13.600" r="1.100" fill="#ff8fa8"/><circle cx="14.300" cy="13.600" r="1.100" fill="#8ff0e4"/><circle cx="19" cy="12.200" r="1.100" fill="#ffe07a"/><path d="M7.500 15.500L5 21.500M12 16v5.500M16.500 15.500l2.500 6" stroke="#4a5570" stroke-width="1.700" stroke-linecap="round"/>'),
  gatto: S('<path d="M3.500 11L4.300 3l5 3.200h5.400l5-3.200.800 8z" fill="#f0a14c"/><ellipse cx="12" cy="13" rx="9.300" ry="8" fill="#f0a14c"/><path d="M12 5.300v3M9 5.900l.4 2.400M15 5.900l-.4 2.400" stroke="#d97f2c" stroke-width="1.500" stroke-linecap="round"/><ellipse cx="9.800" cy="16" rx="2.700" ry="2.100" fill="#fff1dc"/><ellipse cx="14.200" cy="16" rx="2.700" ry="2.100" fill="#fff1dc"/><path d="M5.800 12q1.500 1.500 3 0M15.200 12q1.500 1.500 3 0" stroke="#4a3524" stroke-width="1.300" fill="none" stroke-linecap="round"/><path d="M10.800 14h2.400L12 15.500z" fill="#e8687c"/><path d="M1 14.500l4 .8M1.300 18l3.900-.8M23 14.500l-4 .8M22.700 18l-3.900-.8" stroke="#8a6a48" stroke-width=".800" stroke-linecap="round"/>'),
  robot: S('<circle cx="12" cy="12" r="11" fill="#5a5f6b"/><circle cx="12" cy="12" r="9.700" fill="#fbfaf6"/><circle cx="12" cy="12" r="6.900" fill="#dfe5ec"/><circle cx="12" cy="7.700" r="1.600" fill="#58b368"/><circle cx="9.300" cy="12" r="1.300" fill="#2b2a28"/><circle cx="14.700" cy="12" r="1.300" fill="#2b2a28"/><path d="M9.500 15q2.500 2.300 5 0" stroke="#2b2a28" stroke-width="1.300" fill="none" stroke-linecap="round"/><path d="M19 19l3.500 3.500M22.500 19L19 22.500" stroke="#f7c93e" stroke-width="1.600" stroke-linecap="round"/>'),
  buio: S('<circle cx="12" cy="12" r="11.300" fill="#1b2250"/><path d="M14.500 4.500a7.800 7.800 0 1 0 5 11.700A7 7 0 0 1 14.500 4.500z" fill="#ffe9a0"/><path d="M17.500 6.500l.7 1.500 1.600.2-1.200 1.100.3 1.600-1.400-.8-1.400.8.3-1.600-1.200-1.100 1.600-.2z" fill="#d8ff9a"/><circle cx="6" cy="6" r=".800" fill="#d8ff9a"/><circle cx="19.500" cy="13" r=".700" fill="#d8ff9a"/>'),
  stelle: S('<circle cx="12" cy="12" r="11.300" fill="#2b2d55"/><path d="M10 13.500L20 4.500M7 9.500l5.500-5M13.500 18l6.500-6" stroke="#ffe88a" stroke-width="1.900" stroke-linecap="round"/><path d="M8.300 11.300l1.300 2.600 2.900.4-2.100 2 .5 2.900-2.600-1.400-2.600 1.400.5-2.900-2.100-2 2.900-.4z" fill="#ffe14a" stroke="#fff" stroke-width=".5"/>'),
  vento: S('<g fill="none" stroke="#4aa8d8" stroke-width="2.300" stroke-linecap="round"><path d="M2.500 9h11a3 3 0 1 0-3-3M2.500 13h16a3 3 0 1 1-3 3.200M2.500 17h7.500a2.300 2.300 0 1 1-2.300 2.500"/></g>')
};

export function creaImprevisti(X) {
  const { THREE, V, clamp, tr, TEST, Q, VETRINA, G, OCC, STAZ, RUNWAY, PISTE, CENTRO, scena, camera, tela, strato, mesh, goccia,
    MAT_LUCE, MAT_SPRUZZO, sole, emisfero, SUONI, semeCasuale, nome, carta, giornata, raggioGiro, base, luogo, caldo, scaldaPista } = X;
  const casoV = Math.random, forzati = Q.get('imp'), MANO = !TEST || Q.has('mano');
  const CALMO = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;   // chi non vuole movimenti bruschi: niente lampi
  // da quale giornata può capitare ognuno, in ogni aeroporto
  const SBLOCCO = luogo.imprevisti;
  // (27/12: «lascia un 4 secondi in più di tempo prima che arrivino i vari tipi di soccorso») dal tocco all'arrivo di chi viene ad aiutare;
  // gabbiani e palloncini no: lì non arriva nessuno, è il tocco che li fa volare via o scoppiare
  const SOCCORSO = { ghiaccio: 4, bruma: 4, pompa: 4 };
  const AVVISO = 3.5;   // secondi fra il campanello e l'imprevisto
  // (28/12: «gli eventi atmosferici devono essere più impattanti e non devono durare così pochi secondi e risolversi da soli») quelli da
  // toccare aspettano te (la durata è solo una rete di sicurezza), quelli del cielo durano tre volte tanto
  const DURA = { ghiaccio: 150, gabbiani: 150, palloncini: 150, cammelli: 150, disco: 150, gatto: 150, pompa: 150, bruma: 150, temporale: 45, bufera: 45, nebbia: 50, vento: 35, sabbia: 40, stelle: 40, robot: 70, buio: 40 };
  const RICORDA = 16;   // ogni quanto si ripete il messaggio di toccare
  const SUONO = { temporale: ['temporale', 0.75, 1, 9.6], bufera: ['vento', 0.8, 0.9, 9], vento: ['vento', 0.8, 1, 8.1], sabbia: ['vento', 0.85, 0.82, 9.8] };   // nome, volume, velocità, ogni quanto
  const CALDO = [null, { attesa: 2.2, dura: 5 }, { attesa: 0.7, dura: 2.2 }];   // i riscaldatori: dopo quanto partono, quanto ci mettono
  const FERMA_DECOLLI = { temporale: 1, bufera: 1, stelle: 1 }, RALLENTA = { temporale: 1, bufera: 1 }, FERMA_ATTERRAGGI = { vento: 1, sabbia: 1 };
  const POSTO = { ghiaccio: 1, gabbiani: 1, palloncini: 1, cammelli: 1, disco: 1, gatto: 1, pompa: 1, bruma: 1 };   // quelli che bloccano un posto
  const BLOCCO = { finto: true, nodo: null, stato: '' };
  const I = { piano: [], ora: null, quiete: 0, contati: [] };
  const CHI = 'aeroportino.imprevisti';
  let visti = []; try { if (!TEST) visti = JSON.parse(localStorage.getItem(CHI)) || []; } catch (e) { visti = []; }
  const dire = (t, s = 4.5) => { G.flash = s; G.flashTesto = t; };

  /* ---- le parole ---- */
  const T = {
    ghiaccio: { titolo: tr('Pista ghiacciata!', 'Icy runway!'), avviso: tr('Che freddo! Sta gelando una pista…', 'Brrr! A runway is freezing…'),
      ora: d => maiuscola(nome(d)) + (caldo() ? tr(' è ghiacciata: ci pensano i riscaldatori!', ' is icy: the heaters will take care of it!') : tr(' è ghiacciata: tocca lo spazzaneve!', ' is icy: tap the snowplough!')),
      caldo: () => tr('I riscaldatori sciolgono il ghiaccio…', 'The heaters are melting the ice…'), detto: d => maiuscola(nome(d)) + tr(' è ghiacciata', ' is icy'),
      rimedio: () => tr('Arriva lo spazzaneve…', 'Here comes the snowplough…'), fine: d => maiuscola(nome(d)) + tr(' è di nuovo pulita', ' is clear again'),
      cosa: [tr('Una pista si è gelata: finché c’è il ghiaccio, lì non si atterra e non si decolla.', 'A runway has frozen: while the ice is there, nobody can land or take off on it.'), tr('<b>Tocca lo spazzaneve</b>, il segnalino bianco col bordo arancione: la pulisce in pochi secondi. Intanto, se hai altre piste, usa quelle.', '<b>Tap the snowplough</b>, the white marker with the orange edge: it clears the runway in a few seconds. Meanwhile use the other runways.'), tr('Nel negozio ci sono i <b>riscaldatori della pista</b>: con quelli il ghiaccio si scioglie da solo.', 'The shop has <b>runway heaters</b>: with those the ice melts by itself.')] },
    gabbiani: { titolo: tr('Gabbiani in pista!', 'Seagulls on the runway!'), avviso: tr('Senti i gabbiani? Stanno arrivando…', 'Hear the seagulls? They are coming…'),
      ora: d => tr('Gabbiani sulla pista: toccali e volano via!', 'Seagulls on the runway: tap them and they fly away!'), detto: d => tr('Ci sono i gabbiani: toccali e volano via', 'There are seagulls: tap them to scare them off'),
      rimedio: () => tr('Via, via! La pista si libera…', 'Shoo! The runway is clearing…'), fine: () => tr('I gabbiani sono volati via', 'The seagulls have flown away'),
      cosa: [tr('Uno stormo di gabbiani si è seduto sulla pista: finché stanno lì, non si atterra e non si decolla.', 'A flock of seagulls is sitting on the runway: while they are there, nobody can land or take off.'), tr('<b>Toccali</b>, o tocca il segnalino bianco col bordo arancione: volano via subito. Da soli non se ne vanno.', '<b>Tap them</b>, or the white marker with the orange edge: they fly away at once. They will not leave by themselves.')] },
    palloncini: { titolo: tr('Palloncini in pista!', 'Balloons on the runway!'), avviso: tr('Dal luna park sono scappati i palloncini…', 'Some balloons have escaped from the funfair…'),
      ora: () => tr('Palloncini sulla pista: toccali e scoppiano!', 'Balloons on the runway: tap them and they pop!'), detto: () => tr('Ci sono i palloncini: toccali e scoppiano', 'There are balloons: tap them to pop them'),
      rimedio: () => tr('Pum! Pum! La pista si libera…', 'Pop! Pop! The runway is clearing…'), fine: () => tr('Palloncini scoppiati: la pista è libera', 'Balloons popped: the runway is clear'),
      cosa: [tr('Al luna park è scappato un mazzo di palloncini, e il vento li ha portati sulla pista: finché stanno lì, non si atterra e non si decolla.', 'A bunch of balloons has escaped from the funfair, and the breeze has carried them over the runway: while they are there, nobody can land or take off.'), tr('<b>Toccali</b>, o tocca il segnalino bianco col bordo arancione: scoppiano uno dopo l’altro. Da soli non se ne vanno.', '<b>Tap them</b>, or the white marker with the orange edge: they pop one after the other. They will not leave by themselves.')] },
    cammelli: { titolo: tr('Cammelli in pista!', 'Camels on the runway!'), avviso: tr('Una carovana sta venendo da questa parte…', 'A caravan is coming this way…'),
      ora: () => tr('Cammelli sulla pista: toccali e se ne vanno!', 'Camels on the runway: tap them and they leave!'), detto: () => tr('Ci sono i cammelli: toccali e se ne vanno', 'There are camels: tap them and they leave'),
      rimedio: () => tr('Va bene, va bene… con calma!', 'All right, all right… no rush!'), fine: () => tr('I cammelli se ne sono andati', 'The camels have gone'),
      cosa: [tr('Una carovana di cammelli si è fermata a riposare sulla pista: finché stanno lì, non si atterra e non si decolla.', 'A caravan of camels has stopped for a rest on the runway: while they are there, nobody can land or take off.'), tr('<b>Toccali</b>, o tocca il segnalino bianco col bordo arancione: se ne vanno uno dietro l’altro, senza fretta. Toccali presto, perché ci mettono un po’.', '<b>Tap them</b>, or the white marker with the orange edge: they walk off one behind the other, taking their time. Tap them early, because they are slow.')] },
    sabbia: { titolo: tr('Tempesta di sabbia!', 'Sandstorm!'), avviso: tr('Una nuvola di sabbia all’orizzonte…', 'A cloud of sand on the horizon…'),
      ora: () => tr('Tempesta di sabbia: per un po’ non si atterra', 'Sandstorm: no landings for a while'), detto: () => tr('C’è la tempesta di sabbia: non si atterra', 'Sandstorm: no landings'), fine: () => tr('La tempesta è passata: si atterra! E ora tutti a lavarsi', 'The storm has passed: planes can land! Now, wash time'),
      cosa: [tr('Con tutta questa sabbia <b>non si atterra</b>, e gli aerei in cielo <b>si sporcano tutti</b>: dopo vorranno il lavaggio.', 'In all this sand <b>nobody can land</b>, and the planes in the sky <b>all get dirty</b>: afterwards they will want a wash.'), tr('Dura quaranta secondi, e intanto chi aspetta in cielo perde la pazienza più piano. Decollare si può: <b>libera i lavaggi</b>, serviranno. Nel negozio c’è il <b>pozzo</b>, che fa lavare più in fretta.', 'It lasts forty seconds, and planes in the sky lose patience more slowly. Planes can still take off: <b>free the washes</b>, you will need them. The shop has a <b>well</b>, which makes washing faster.')] },
    disco: { titolo: tr('Un disco volante in sosta vietata!', 'A flying saucer, parked where it should not be!'), avviso: tr('Quella luce lassù… sta scendendo!', 'That light up there… it is coming down!'),
      ora: () => tr('I marzianini fanno il picnic in pista: toccali!', 'The little Martians are having a picnic on the runway: tap them!'), detto: () => tr('Ci sono i marzianini col picnic: toccali e ripartono', 'The little Martians are having a picnic: tap them and they leave'),
      rimedio: () => tr('Bip bip! Ciao ciao, noi andiamo!', 'Beep beep! Bye bye, off we go!'), fine: () => tr('I marzianini sono ripartiti', 'The little Martians have left'),
      cosa: [tr('I marzianini hanno scelto proprio la pista per il loro picnic: finché stanno lì, non si atterra e non si decolla.', 'The little Martians have picked the runway for their picnic: while they are there, nobody can land or take off.'), tr('<b>Toccali</b>, o tocca il segnalino bianco col bordo arancione: salutano, raccolgono la tovaglia e ripartono.', '<b>Tap them</b>, or the white marker with the orange edge: they wave, pick up the blanket and fly away.')] },
    gatto: { titolo: tr('Il gattone dorme in pista!', 'The big cat is asleep on the runway!'), avviso: tr('Chi arriva, quatto quatto?', 'Who is that, creeping up?'),
      ora: () => tr('Il gattone fa il pisolino in pista: toccalo!', 'The big cat is having a nap on the runway: tap it!'), detto: () => tr('C’è il gattone che dorme: toccalo e se ne va, con calma', 'The big cat is asleep there: tap it and it strolls away'),
      rimedio: () => tr('Prrr… si stiracchia e se ne va, con calma', 'Purr… it has a stretch and strolls away'), fine: () => tr('Il gattone se n’è andato col suo gomitolo', 'The big cat has gone, with its ball of wool'),
      cosa: [tr('Il gattone di casa ha trovato il posto più comodo per il pisolino: la pista. Finché dorme lì, non si atterra e non si decolla.', 'The house cat has found the comfiest place for a nap: the runway. While it sleeps there, nobody can land or take off.'), tr('<b>Toccalo</b>, o tocca il segnalino bianco col bordo arancione: fa le fusa, si stiracchia e se ne va. Senza fretta, è un gatto.', '<b>Tap it</b>, or the white marker with the orange edge: it purrs, has a stretch and walks off. In no hurry, it is a cat.')] },
    robot: { titolo: tr('Passa il robot aspirapolvere!', 'Here comes the robot vacuum cleaner!'), avviso: tr('Bip! Il robot aspirapolvere si è acceso…', 'Beep! The robot vacuum cleaner has switched on…'),
      ora: () => tr('Passa il robot: a terra ci si ferma un momento', 'The robot is coming by: everybody on the ground stops for a moment'), detto: () => tr('Sta passando il robot: un momento', 'The robot is coming by: one moment'),
      fine: () => lavati > 1 ? tr(`Tutti puliti! ${lavati} lavaggi in meno`, `All clean! ${lavati} washes fewer`) : lavati ? tr('Tutti puliti! Un lavaggio in meno', 'All clean! One wash fewer') : tr('Fatto: il tappeto è pulito e si riparte', 'Done: the carpet is clean, off we go again'),
      cosa: [tr('Il robot aspirapolvere fa il suo giro sui vialetti: finché passa, <b>a terra non parte nessuno</b>. Atterrare e decollare si può.', 'The robot vacuum cleaner does its round along the taxiways: while it passes, <b>nobody on the ground sets off</b>. Landing and taking off are fine.'), tr('In cambio lascia <b>puliti tutti gli aerei che sono a terra</b>: chi doveva andare al lavaggio non ne ha più bisogno.', 'In return it leaves <b>all the planes on the ground clean</b>: those that needed a wash no longer do.')] },
    buio: { titolo: tr('Luce spenta!', 'Lights out!'), avviso: tr('La mamma dice che è ora di dormire…', 'Mum says it is bedtime…'),
      ora: () => tr('Luce spenta! Segui le stelline sulle piste', 'Lights out! Follow the little stars on the runways'), detto: () => tr('È buio: segui le stelline', 'It is dark: follow the little stars'), fine: () => tr('Si riaccende la luce: ancora cinque minuti!', 'The light is back on: five more minutes!'),
      cosa: [tr('La mamma ha spento la luce, ma l’aeroporto non dorme: per quaranta secondi <b>si gioca al buio</b>.', 'Mum has turned off the light, but the airport never sleeps: for forty seconds <b>you play in the dark</b>.'), tr('Sulle piste si accendono le <b>stelline luminose</b>, e i fumetti si vedono sempre: si può fare tutto come prima.', 'The <b>glow-in-the-dark stars</b> light up along the runways, and the bubbles are always visible: everything works as before.')] },
    stelle: { titolo: tr('Piovono stelle!', 'It is raining stars!'), avviso: tr('Guarda lassù… una stella cadente!', 'Look up there… a shooting star!'),
      ora: () => tr('Pioggia di stelle cadenti: per un po’ non si decolla', 'A shower of shooting stars: no take-offs for a while'), detto: () => tr('Piovono stelle cadenti: non si decolla', 'Shooting stars: no take-offs'), fine: () => tr('Le stelle sono finite: si riparte!', 'No more stars: off we go again!'),
      cosa: [tr('Con tutte queste stelle cadenti <b>non si decolla</b>. Però si può atterrare, e a terra si lavora come sempre.', 'With all these shooting stars <b>nobody can take off</b>. But planes can land, and work on the ground goes on as usual.'), tr('Dura quaranta secondi, e intanto chi aspetta perde la pazienza più piano. Esprimi un desiderio e <b>tieni libere le piazzole di sosta</b>: serviranno.', 'It lasts forty seconds, and waiting planes lose patience more slowly. Make a wish and <b>keep the parking spots free</b>: you will need them.')] },
    bruma: { titolo: tr('Nebbia in pista!', 'Fog on the runway!'), avviso: X.mare ? tr('Senti la sirena del faro? Una pista si copre di nebbia…', 'Hear the lighthouse horn? Fog is settling on a runway…') : tr('Una pista si copre di nebbia…', 'Fog is settling on a runway…'),
      ora: d => maiuscola(nome(d)) + tr(' è nella nebbia: tocca il ventilatore!', ' is covered in fog: tap the big fan!'), detto: d => maiuscola(nome(d)) + tr(' è nella nebbia: tocca il ventilatore', ' is covered in fog: tap the big fan'),
      rimedio: () => tr('Arriva il ventilatore gigante…', 'Here comes the giant fan…'), fine: d => maiuscola(nome(d)) + tr(' si vede di nuovo', ' is clear again'),
      cosa: [tr('Un banco di nebbia si è posato su una pista: finché resta lì, non si atterra e non si decolla.', 'A bank of fog has settled on a runway: while it is there, nobody can land or take off on it.'), tr('<b>Tocca il ventilatore</b>, il segnalino bianco col bordo arancione: soffia via tutto in pochi secondi. Intanto, se hai altre piste, usa quelle.', '<b>Tap the big fan</b>, the white marker with the orange edge: it blows it all away in a few seconds. Meanwhile, if you have other runways, use those.')] },
    pompa: { titolo: tr('Pompa a secco!', 'Empty fuel pump!'), avviso: tr('Una pompa sta finendo il carburante…', 'A fuel pump is running out…'),
      ora: d => maiuscola(nome(d)) + tr(' è a secco: tocca la cisterna!', ' is empty: tap the tanker!'), detto: d => maiuscola(nome(d)) + tr(' è a secco: tocca la cisterna', ' is empty: tap the tanker'),
      rimedio: () => tr('Arriva la cisterna…', 'Here comes the tanker…'), fine: d => maiuscola(nome(d)) + tr(' è di nuovo piena', ' is full again'),
      cosa: [tr('Una pompa ha finito il carburante: per un po’ lì non si fa il pieno.', 'A fuel pump has run out: nobody can refuel there for a while.'), tr('<b>Tocca la cisterna</b>, il segnalino bianco col bordo arancione: arriva e la riempie. Gli aerei che la vogliono aspettano il loro turno.', '<b>Tap the tanker</b>, the white marker with the orange edge: it comes and fills it up. Planes that need the pump wait for their turn.')] },
    ospite: { titolo: tr('Un ospite speciale!', 'A special guest!'), avviso: tr('Sta per arrivare un ospite speciale!', 'A special guest is about to arrive!'),
      ora: () => tr('Il prossimo aereo porta un ospite speciale', 'The next plane carries a special guest'),
      cosa: [tr('Il prossimo aereo ha la <b>coccarda</b>: porta un ospite importante, ed è molto impaziente.', 'The next plane wears a <b>rosette</b>: it carries an important guest, and it is very impatient.'), tr('Se lo servi in fretta, i suoi passeggeri valgono <b>il triplo dei TinEuro</b>. Se aspetta troppo perde la coccarda, e valgono come gli altri.', 'If you look after it quickly, its passengers are worth <b>three times the TinEuro</b>. If it waits too long it loses the rosette, and they count as usual.')] },
    temporale: { titolo: tr('Temporale!', 'Thunderstorm!'), avviso: tr('Nuvole scure: si avvicina un temporale…', 'Dark clouds: a storm is coming…'),
      ora: () => tr('Temporale: per un po’ non si decolla', 'Thunderstorm: no take-offs for a while'), detto: () => tr('C’è il temporale: non si decolla', 'Thunderstorm: no take-offs'), fine: () => tr('Il temporale è passato: si decolla!', 'The storm has passed: take-off!'),
      cosa: [tr('Finché piove forte <b>non si decolla</b>: chi ha finito aspetta in fondo alla pista.', 'While it pours <b>nobody takes off</b>: planes that are done wait by the runway.'), tr('Dura quasi un minuto, e a terra si lavora più piano. Atterrare si può, ma <b>tieni libero qualche posto</b>: chi ha finito non può partire.', 'It lasts almost a minute, and work on the ground is slower. Planes can still land, but <b>keep some spots free</b>: those that are done cannot leave.')] },
    bufera: { titolo: tr('Bufera di neve!', 'Blizzard!'), avviso: tr('Fiocchi grossi: arriva una bufera…', 'Big snowflakes: a blizzard is coming…'),
      ora: () => tr('Bufera di neve: per un po’ non si decolla', 'Blizzard: no take-offs for a while'), detto: () => tr('C’è la bufera: non si decolla', 'Blizzard: no take-offs'), fine: () => tr('La bufera è passata: si decolla!', 'The blizzard has passed: take-off!'),
      cosa: [tr('Con tutta questa neve <b>non si decolla</b>: chi ha finito aspetta in fondo alla pista.', 'In all this snow <b>nobody takes off</b>: planes that are done wait by the runway.'), tr('Dura quasi un minuto, e a terra si lavora più piano. Atterrare si può, ma <b>tieni libero qualche posto</b>: chi ha finito non può partire. E quando passa, <b>una pista resta ghiacciata</b>.', 'It lasts almost a minute, and work on the ground is slower. Planes can still land, but <b>keep some spots free</b>: those that are done cannot leave. And when it is over, <b>one runway stays icy</b>.')] },
    nebbia: { titolo: tr('Che nebbia!', 'So much fog!'), avviso: X.mare ? tr('Senti la sirena del faro? Sta salendo la nebbia…', 'Hear the lighthouse horn? Fog is rolling in…') : tr('Sta salendo la nebbia…', 'Fog is rolling in…'),
      ora: () => tr('Nebbia: ascolta chi canta e tocca le note ♪', 'Fog: listen for the singing and tap the notes ♪'), fine: () => tr('La nebbia se n’è andata', 'The fog has gone'),
      cosa: [tr('La nebbia nasconde gli aerei che aspettano in cielo.', 'The fog hides the planes waiting in the sky.'), tr('<b>Ritrovali dalla voce:</b> quando un aereo canta, dove sta lui compare una nota <b>♪</b>. Toccala e l’aereo è scelto: poi tocca la pista, come sempre.', '<b>Find them by their voice:</b> when a plane sings, a note <b>♪</b> appears where it is. Tap it and the plane is selected: then tap the runway, as usual.')] },
    vento: { titolo: tr('Vento forte!', 'Strong wind!'), avviso: tr('Si alza il vento…', 'The wind is picking up…'),
      ora: () => tr('Vento forte: per un po’ non si atterra', 'Strong wind: no landings for a while'), detto: () => tr('C’è troppo vento per atterrare', 'Too windy to land'), fine: () => tr('Il vento si è calmato: si atterra!', 'The wind has dropped: planes can land!'),
      cosa: [tr('Con questo vento <b>non si atterra</b>: gli aerei in cielo ballano e aspettano.', 'With this wind <b>nobody can land</b>: the planes in the sky bob about and wait.'), tr('Dura più di mezzo minuto, e intanto chi aspetta in cielo perde la pazienza più piano. Puoi già prenotare la pista: scendono appena si calma.', 'It lasts over half a minute, and planes in the sky lose patience more slowly. You can already book the runway: they come down as soon as it drops.')] }
  };
  const maiuscola = t => t[0].toUpperCase() + t.slice(1);

  /* ---- quali capitano oggi ---- */
  const possibile = t => t !== 'ghiaccio' || PISTE.length > 1 || luogo.tipico === 'ghiaccio';   // il ghiaccio solo quando c'è un'altra pista da usare; in Montagna sempre
  function crea(giorno, arrivati = 0) {
    I.piano = []; I.quiete = 0; I.dettoCaldo = false;
    if (VETRINA || forzati === 'no') return;
    const c = TEST ? semeCasuale((Number(Q.get('seme')) || 7) * 131 + giorno * 7) : Math.random, N = giornata(giorno).aerei;
    let tipi;
    if (TEST && forzati) tipi = forzati.split(',');
    else {
      const ci = Object.keys(SBLOCCO).filter(t => giorno >= SBLOCCO[t] && possibile(t)); if (!ci.length) return;
      // prima quello mai incontrato (se si è appena sbloccato oggi capita di sicuro), poi a caso, mai due volte lo stesso di fila
      const nuovi = ci.filter(t => !visti.includes(t)).sort((a, b) => SBLOCCO[a] - SBLOCCO[b]), altri = ci.filter(t => !nuovi.includes(t) && t !== I.ultimo);
      for (let i = altri.length - 1; i > 0; i--) { const j = Math.floor(c() * (i + 1)); [altri[i], altri[j]] = [altri[j], altri[i]]; }
      if (altri.includes(luogo.tipico) && c() < 0.5) altri.sort((a, b) => (b === luogo.tipico) - (a === luogo.tipico));   // quello tipico del posto capita più spesso
      if (!altri.length) altri.push(...ci.filter(t => !nuovi.includes(t)));
      tipi = [...nuovi.slice(0, 1), ...altri, ...nuovi.slice(1)].slice(0, giorno >= 10 ? 3 : giorno >= 5 ? 2 : 1);
      if (tipi.length > 1 && c() < 0.5) tipi.reverse();
    }
    const n = tipi.length;
    tipi.forEach((tipo, i) => {   // a che punto della giornata: dopo quanti aerei arrivati
      const k = Math.max(arrivati + 1 + i * 2, clamp(Math.round(N * (n > 1 ? 0.25 + 0.5 * i / (n - 1) : 0.45) + (c() - 0.5) * 2), 2, N - 1));
      if (k < N) I.piano.push({ tipo, k });
    });
  }

  /* ---- il segnalino da toccare, l'icona in alto col tempo che resta, le note nella nebbia ---- */
  const pin = document.createElement('div'); pin.className = 'impr'; pin.innerHTML = '<div class="dentro"><b></b></div>'; strato.appendChild(pin);
  const spia = document.createElement('div'); spia.id = 'spia'; spia.innerHTML = '<b></b>'; strato.appendChild(spia);
  const note = [];
  function schermo(x, y, z) { P1.set(x, y, z).project(camera); return [(P1.x + 1) / 2 * tela.clientWidth, (1 - P1.y) / 2 * tela.clientHeight]; }
  const P1 = V(0, 0, 0);
  function aggiornaDom() {
    const o = I.ora;
    spia.classList.toggle('si', !!o && !(o.tipo === 'ospite' && o.fase === 'attivo' && G.arrivati > o.k));
    if (o) {
      if (spia.dataset.tipo !== o.tipo) { spia.dataset.tipo = o.tipo; spia.firstChild.innerHTML = ICONE_IMP[o.tipo]; }
      spia.classList.toggle('avvisa', o.fase === 'avviso');
      spia.style.top = ((G.barraGiu || 0) + 5).toFixed(0) + 'px';
      spia.style.setProperty('--p', (!POSTO[o.tipo] && o.tipo !== 'ospite' && o.fase === 'attivo' ? clamp(1 - o.t / DURA[o.tipo], 0, 1) : 1).toFixed(3));
    }
    const chiamato = !!o && o.fase === 'rimedio' && o.arriva > 0, si = !!o && (o.fase === 'attivo' || chiamato) && !!o.dove && !(o.tipo === 'ghiaccio' && caldo() > 1);
    pin.classList.toggle('si', si); pin.classList.toggle('chiamato', chiamato); if (chiamato) pin.style.setProperty('--q', clamp(o.t / o.arriva, 0, 1).toFixed(3));   // il bordo si riempie di verde finché arriva
    if (si) {
      if (pin.dataset.tipo !== o.tipo) { pin.dataset.tipo = o.tipo; pin.querySelector('b').innerHTML = ICONE_IMP[{ ghiaccio: 'spazzaneve', bruma: 'ventilatore', pompa: 'cisterna' }[o.tipo] || o.tipo]; }
      const s = STAZ[o.dove], r = RUNWAY[o.dove];
      // (sulla pista a sinistra dei segnalini dei posti, sulla pompa dall'altra parte della piazzola: non si coprono mai)
      let [x, y] = r ? schermo(r.x0 + (r.x1 - r.x0) * 0.25, 0.1, r.z) : schermo(s.x + 1.6, 0.1, s.z + 0.4);
      x = clamp(x, 24, tela.clientWidth - 24); y = clamp(y, (G.barraGiu || 0) + 50, tela.clientHeight - 8);   // con lo zoom resta al bordo
      pin.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
    }
    for (let i = note.length - 1; i >= 0; i--) {
      const n = note[i], a = n.aereo;
      if (G.t > n.fino || !velato(a) || !G.aerei.includes(a)) { n.el.remove(); note.splice(i, 1); continue; }
      const p = a.m.position, [x, y] = schermo(p.x, p.y + 1.6 * a.scala, p.z);
      n.el.style.transform = `translate(${clamp(x, 26, tela.clientWidth - 26).toFixed(1)}px,${clamp(y, (G.barraGiu || 0) + 26, tela.clientHeight - 26).toFixed(1)}px)`;
    }
  }

  /* ---- il ghiaccio e lo spazzaneve ---- */
  const gruppo = new THREE.Group(); scena.add(gruppo);   // tutto quello che sta sul posto bloccato
  const ARANCIO = '#ee8a2e', NERO = '#3d3b38', NEVE = '#f4fbfe', GELO = '#cfeaf6';
  const MAT_VAPORE = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.55, depthWrite: false });
  const MAT_NEVE = new THREE.MeshLambertMaterial({ color: '#ffffff' });
  let vista = null;   // { aggiorna(dt), rimedio(), fatto }
  const molla = t => t >= 0.4 ? 1 : (k => 1 + 2.4 * Math.pow(k - 1, 3) + 1.4 * Math.pow(k - 1, 2))(clamp(t / 0.4, 0, 1));
  const ruote = (g, xs, z, r) => { for (const x of xs) for (const s of [-1, 1]) { const w = mesh(new THREE.CylinderGeometry(r, r, 0.22, 14), NERO, { padre: g, x, y: r, z: s * z }); w.rotation.x = Math.PI / 2; } };
  const occhietti = (g, x, y) => { for (const s of [-1, 1]) { mesh(new THREE.SphereGeometry(0.13, 12, 10), '#ffffff', { padre: g, x, y, z: s * 0.2, ombra: false }); mesh(new THREE.SphereGeometry(0.075, 10, 8), '#2b2a28', { padre: g, x: x + (x < 0 ? -0.09 : 0.09), y, z: s * 0.2, ombra: false }); } };
  function spazzaneve() {   // guarda verso ovest (-x)
    const g = new THREE.Group(); gruppo.add(g);
    mesh(new THREE.BoxGeometry(2.0, 0.55, 1.15), ARANCIO, { padre: g, x: 0.15, y: 0.62 });
    mesh(new THREE.BoxGeometry(0.95, 0.85, 1.05), ARANCIO, { padre: g, x: 0.05, y: 1.25 });
    mesh(new THREE.BoxGeometry(0.72, 0.5, 1.09), '#cfe8f2', { padre: g, x: -0.1, y: 1.32, ombra: false });
    mesh(new THREE.BoxGeometry(0.8, 0.35, 0.95), '#c9763a', { padre: g, x: 0.8, y: 0.95 });
    occhietti(g, -0.46, 1.32);
    const faro = mesh(new THREE.SphereGeometry(0.13, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffd34d' }), { padre: g, x: 0.1, y: 1.75, ombra: false });
    for (const s of [-1, 0, 1]) { const l = mesh(new THREE.BoxGeometry(0.14, 0.95, 0.92), '#f2c94c', { padre: g, x: -1.25 + Math.abs(s) * 0.16, y: 0.5, z: s * 0.86 }); l.rotation.y = s * 0.32; l.rotation.z = 0.16; }
    ruote(g, [-0.5, 0.75], 0.55, 0.34); g.userData.faro = faro; return g;
  }
  function creaGhiaccio(P) {
    const xa = P.x0 + (P.x1 - P.x0) * 0.2, xb = P.x0 + (P.x1 - P.x0) * 0.7, n = Math.round((xb - xa) / 1.5), pezzi = [], r = semeCasuale(11);
    for (let i = 0; i <= n; i++) {
      const g = new THREE.Group(), x = xa + (xb - xa) * i / n; g.position.set(x, 0, P.z); gruppo.add(g);
      const e = mesh(new THREE.CircleGeometry(1, 22), NEVE, { padre: g, y: 0.075 + (i % 2) * 0.002, z: (r() - 0.5) * 0.5, ombra: false }); e.rotation.x = -Math.PI / 2; e.scale.set(1.25 + r() * 0.35, 1.15 + r() * 0.25, 1);
      const v = mesh(new THREE.CircleGeometry(1, 18), GELO, { padre: g, y: 0.083, x: (r() - 0.5) * 0.5, z: (r() - 0.5) * 1.1, ombra: false }); v.rotation.x = -Math.PI / 2; v.rotation.z = r() * 3; v.scale.set(0.75, 0.32, 1);
      for (const s of [-1, 1]) if (r() < 0.6) { const m = mesh(new THREE.IcosahedronGeometry(0.34 + r() * 0.22, 1), MAT_NEVE, { padre: g, x: (r() - 0.5), y: 0.08, z: s * (1.15 + r() * 0.25) }); m.scale.y = 0.62; }
      pezzi.push({ g, x, s: 0, via: false });
    }
    let t = 0, m = null, tm = 0, v = 0, tc = -1, dura = 0;
    const MAT_BAGNATO = new THREE.MeshBasicMaterial({ color: '#5f646b', transparent: true, opacity: 0, depthWrite: false }), bagnato = [];
    return { fatto: false,
      // i riscaldatori: si accendono, il ghiaccio si ritira fumando, resta l'asfalto bagnato che si asciuga in un attimo
      sciogli(sec) { tc = 0; dura = sec; this.resta = 2.2; for (const p of pezzi) { const w = mesh(new THREE.CircleGeometry(1, 20), MAT_BAGNATO, { padre: gruppo, x: p.x, y: 0.071, z: P.z, ombra: false, riceve: false }); w.rotation.x = -Math.PI / 2; w.scale.set(1.2, 1.15, 1); bagnato.push(w); } },
      rimedio() { m = spazzaneve(); m.position.set(xb + 1.9, 0, P.z); tm = 0; SUONI.suona('trattore', { vol: 0.8 }); },
      aggiorna(dt) {
        t += dt;
        for (const p of pezzi) { p.s += ((p.via ? 0 : t > 0.03 * pezzi.indexOf(p) ? 1 : 0) - p.s) * Math.min(1, dt * 7); p.g.scale.setScalar(Math.max(0.001, p.s)); p.g.visible = p.s > 0.02; }
        if (tc >= 0) {
          tc += dt; const f = clamp(tc / dura, 0, 1); scaldaPista(P.id, this.fatto ? clamp(1 - (tc - dura) / 1.2, 0, 1) : clamp(tc / 0.5, 0, 1) * (0.88 + 0.12 * Math.sin(tc * 9)));
          MAT_BAGNATO.opacity = 0.5 * (f < 1 ? f : clamp(1 - (tc - dura) / 2, 0, 1));
          pezzi.forEach((p, i) => { const u = clamp((f * 1.35 - 0.35 * ((i * 7) % pezzi.length) / pezzi.length), 0, 1); p.s = 1 - u * u; p.g.scale.setScalar(Math.max(0.001, p.s)); p.g.visible = p.s > 0.02; });
          if (f < 1 && casoV() < dt * 26) goccia(MAT_VAPORE, V(xa + casoV() * (xb - xa), 0.3, P.z + (casoV() - 0.5) * 2.2), V((casoV() - 0.5) * 0.5, 1.5 + casoV(), 0), 1.3, 0.12, 0.42, -0.3);
          if (f >= 1) this.fatto = true;
          return;
        }
        if (!m && casoV() < dt * 5) goccia(MAT_NEVE, V(xa + casoV() * (xb - xa), 3.2, P.z + (casoV() - 0.5) * 2.4), V((casoV() - 0.5) * 0.5, -1.1, 0), 2.6, 0.06, 0.08, 0);
        if (!m) return;
        tm += dt; m.scale.setScalar(Math.max(0.001, molla(tm))); m.userData.faro.visible = tm % 0.4 < 0.2;
        if (tm > 0.45) {
          v = Math.min(6.2, v + dt * 9); m.position.x -= v * dt; m.position.y = Math.abs(Math.sin(tm * 14)) * 0.03;
          for (const p of pezzi) if (!p.via && p.x > m.position.x - 1.3) { p.via = true; for (let i = 0; i < 4; i++) goccia(MAT_NEVE, V(p.x - 0.4, 0.3, P.z + (casoV() - 0.5) * 2), V(-1.5 - casoV() * 2, 1.6 + casoV() * 1.6, (casoV() < 0.5 ? -1 : 1) * (1 + casoV() * 2)), 0.8, 0.1, 0.2, 6); }
          if (m.position.x < xa - 0.8) { const f = clamp(1 - (xa - 0.8 - m.position.x) / 1.4, 0, 1); m.scale.setScalar(Math.max(0.001, f)); if (f <= 0) this.fatto = true; }
        }
      } };
  }

  /* ---- i gabbiani ---- */
  function gabbiano() {
    const g = new THREE.Group(); gruppo.add(g);
    const c = mesh(new THREE.SphereGeometry(0.42, 16, 12), '#ffffff', { padre: g, y: 0.46 }); c.scale.set(0.78, 0.78, 1.25);
    mesh(new THREE.SphereGeometry(0.27, 14, 12), '#ffffff', { padre: g, y: 0.86, z: 0.38 });
    const b = mesh(new THREE.ConeGeometry(0.09, 0.3, 10), '#f2a32e', { padre: g, y: 0.83, z: 0.75, ombra: false }); b.rotation.x = Math.PI / 2;
    for (const s of [-1, 1]) mesh(new THREE.SphereGeometry(0.05, 8, 6), '#2b2a28', { padre: g, x: s * 0.14, y: 0.94, z: 0.57, ombra: false });
    const coda = mesh(new THREE.BoxGeometry(0.34, 0.06, 0.34), '#5d6b78', { padre: g, y: 0.5, z: -0.62, ombra: false }); coda.rotation.x = 0.25;
    const ali = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(s * 0.26, 0.62, 0); g.add(p); mesh(new THREE.BoxGeometry(0.95, 0.06, 0.46), '#a9b6c1', { padre: p, x: s * 0.47 }); mesh(new THREE.BoxGeometry(0.22, 0.065, 0.36), '#4d5862', { padre: p, x: s * 1.02, ombra: false }); return p; });
    for (const s of [-1, 1]) mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.2, 5), '#f2a32e', { padre: g, x: s * 0.13, y: 0.1, ombra: false });
    return { g, ali };
  }
  function creaGabbiani(P) {
    const xa = P.x0 + (P.x1 - P.x0) * 0.2, xb = P.x0 + (P.x1 - P.x0) * 0.68, r = semeCasuale(23), N = 8;
    const L = Array.from({ length: N }, (_, i) => { const b = gabbiano(), x = xa + (xb - xa) * (i + 0.2 + r() * 0.6) / N, z = P.z + (r() - 0.5) * 1.7;
      return { ...b, x, z, y: 9 + r() * 4, ry: (r() - 0.5) * 2.2, fase: r() * 6, giu: 0.1 + r() * 0.7, vx: 0, vz: 0, becca: 0 }; });
    let t = 0, tv = -1;
    return { fatto: false,
      rimedio() { tv = 0; SUONI.suona('gabbiani', { vol: 0.9 }); for (const u of L) { const a = (casoV() - 0.5) * 2.4; u.vx = Math.sin(a) * 5.5 + (u.x > 0 ? 2.5 : -2.5); u.vz = -2 - casoV() * 3; u.ry = Math.atan2(u.vx, u.vz); u.giu = casoV() * 0.35; } },
      aggiorna(dt) {
        t += dt; if (tv >= 0) tv += dt;
        for (const u of L) {
          const vola = tv >= 0 ? tv > u.giu : false, scende = tv < 0 && t < u.giu + 1.3, f = clamp((t - u.giu) / 1.3, 0, 1);
          if (vola) { const q = tv - u.giu; u.x += u.vx * dt; u.z += u.vz * dt; u.y2 = (u.y2 || 0) + (2.5 + q * 4) * dt; }
          const y = vola ? u.y2 : scende ? u.y * (1 - f) * (1 - f) : Math.max(0, Math.sin((t + u.fase) * 1.7) - 0.93) * 3;
          u.g.position.set(u.x, y, u.z); u.g.rotation.y += Math.atan2(Math.sin(u.ry - u.g.rotation.y), Math.cos(u.ry - u.g.rotation.y)) * Math.min(1, dt * 8);
          const becca = !vola && !scende && Math.sin(t * 1.3 + u.fase * 3) > 0.55; u.becca += ((becca ? 0.75 : 0) - u.becca) * Math.min(1, dt * 9); u.g.rotation.x = vola ? -0.15 : u.becca;
          const b = vola || scende ? Math.sin((t + u.fase) * 17) * 0.75 : 0;
          u.ali.forEach((w, i) => { const s = i ? 1 : -1; w.rotation.z = vola || scende ? s * b : -s * 1.15; w.scale.x = vola || scende ? 1 : 0.55; w.rotation.y = vola || scende ? 0 : s * 0.5; });
          u.g.visible = !(vola && tv > 3.2);
        }
        if (tv > 1.1) this.fatto = true;   // la pista è libera; quelli in volo spariscono da soli (resta)
      }, resta: 2.4 };
  }

  /* ---- in Città: i palloncini scappati dal luna park ---- */
  let CORIANDOLI = null;
  function creaPalloncini(P) {
    const xa = P.x0 + (P.x1 - P.x0) * 0.18, xb = P.x0 + (P.x1 - P.x0) * 0.72, r = semeCasuale(29), N = 13, TINTE = ['#e4574d', '#f2b632', '#4f9fd0', '#59b98d', '#ee7fb0', '#9b7fd0'];
    if (!CORIANDOLI) CORIANDOLI = TINTE.map(c => new THREE.MeshBasicMaterial({ color: c }));
    const L = Array.from({ length: N }, (_, i) => { const g = new THREE.Group(), k = i % TINTE.length, q = 0.5 + r() * 0.12; gruppo.add(g);
      mesh(new THREE.SphereGeometry(q, 18, 14), TINTE[k], { padre: g }).scale.y = 1.2; mesh(new THREE.ConeGeometry(0.1, 0.14, 8), TINTE[k], { padre: g, y: -q * 1.24, ombra: false });
      const l = mesh(new THREE.SphereGeometry(0.12, 10, 8), '#ffffff', { padre: g, x: -q * 0.4, y: q * 0.62, z: q * 0.66, ombra: false }); l.scale.set(0.7, 1.1, 0.4); l.rotation.z = -0.5;
      mesh(new THREE.BoxGeometry(0.025, 0.95, 0.025), '#7b756c', { padre: g, y: -q * 1.24 - 0.5, ombra: false });
      return { g, k, x: xa + (xb - xa) * (i + 0.2 + r() * 0.6) / N, z: P.z + (r() - 0.5) * 1.8, y: 1.75 + r() * 0.7, f: r() * 6, giu: r() * 0.7, su: 0, via: false }; });
    const ordine = [...L].sort((a, b) => a.x - b.x); ordine.forEach((u, i) => { u.su = 0.05 + i * 0.085; });
    let t = 0, tv = -1, su = -1;
    return { fatto: false, resta: 0.4,
      rimedio() { tv = 0; },
      vola() { su = 0; },
      aggiorna(dt) {
        t += dt; if (tv >= 0) tv += dt;
        if (su >= 0) { su += dt; for (const u of L) { u.y += dt * (2 + su * 3); u.x += dt * 1.5; } if (su > 2.4) this.fatto = true; }
        for (const u of L) {
          if (u.via) continue;
          const f = clamp((t - u.giu) / 1.9, 0, 1), e = 1 - (1 - f) * (1 - f) * (1 - f), lontano = 1 - e;   // arrivano ballando dal parco, a sud
          u.g.visible = f > 0; u.g.position.set(u.x + Math.sin(t * 0.7 + u.f) * 0.3 + lontano * 5 * Math.sin(u.f), u.y + Math.sin(t * 1.5 + u.f) * 0.2 + lontano * 4, u.z + Math.sin(t * 0.9 + u.f * 2) * 0.15 + lontano * 12);
          u.g.rotation.z = Math.sin(t * 1.2 + u.f) * 0.14; u.g.rotation.x = Math.cos(t * 1.0 + u.f) * 0.1; u.g.scale.setScalar(tv >= 0 ? 1 + 0.28 * clamp(1 - (u.su - tv) / 0.12, 0, 1) : 1);
          if (tv > u.su) { u.via = true; u.g.visible = false; SUONI.suona('scoppio', { vol: 0.55, rate: 0.85 + casoV() * 0.5 });
            for (let i = 0; i < 6; i++) { const a = i * 1.05 + casoV(); goccia(CORIANDOLI[(u.k + i % 2) % 6], u.g.position.clone(), V(Math.cos(a) * (2 + casoV() * 1.5), 1.2 + casoV() * 2.2, Math.sin(a) * (2 + casoV() * 1.5)), 0.7, 0.14, 0.05, 6); } }
        }
        if (tv > 0.05 + N * 0.085 + 0.12) this.fatto = true;
      } };
  }

  /* ---- all'Oasi: la carovana che si ferma in pista ---- */
  function creaCammelli(P) {   // arrivano a piedi dal deserto, da ovest, saltando la recinzione; toccati, si girano e tornano da dove sono venuti
    const N = 5, L = P.x1 - P.x0, fuori = X.recinto(), da = fuori - 2.6, PASSO = 2.35;
    const F = Array.from({ length: N }, (_, i) => { const c = X.creaCammello(gruppo), x = P.x0 + L * 0.13 + (N - 1 - i) * PASSO; c.g.scale.setScalar(0.001);
      return { c, i, meta: x, x: da, z: P.z + (i % 2 ? 0.42 : -0.42), ry: 0, posa: [0.35, -0.5, 0.15, 0.6, -0.25][i], v: 0, giu: i * 0.75, via: false, fatto: false }; });
    const vel = Math.max(2.9, (F[0].meta - da) / 6.5); let t = 0, tv = -1, V0 = 0;
    const salto = x => { const u = Math.abs(x - fuori) / 1.1; return u < 1 ? 0.95 * (1 - u * u) : 0; };   // sopra la recinzione
    return { fatto: false, resta: 3.4,
      rimedio() { tv = 0; V0 = Math.max(2.4, (Math.max(...F.map(q => q.x)) - P.x0 + 1.2) / 4.9); SUONI.suona('v:brontolio', { rate: 0.62, vol: 0.55 }); },
      aggiorna(dt) {
        t += dt; if (tv >= 0) tv += dt;
        let liberi = true;
        for (const q of F) {
          const torna = tv > (N - 1 - q.i) * 0.22; let meta = torna ? da : q.meta, v = torna ? V0 : vel; if (!torna && t < q.giu) meta = da;
          const d = meta - q.x, passo = Math.min(Math.abs(d), v * dt), va = Math.abs(d) > 0.02; q.x += Math.sign(d) * passo; q.v += ((va ? 1 : 0) - q.v) * Math.min(1, dt * 6);
          const ry = va ? (d > 0 ? 0 : Math.PI) : q.posa; q.ry += Math.atan2(Math.sin(ry - q.ry), Math.cos(ry - q.ry)) * Math.min(1, dt * 5);
          const g = q.c.g; g.position.set(q.x, salto(q.x), q.z); g.rotation.y = q.ry; q.c.muovi(t * (v / 1.6), q.v);
          const s = 1.12 * clamp((q.x - da) / 1.1 + (torna ? 0 : 0.02), 0.001, 1); g.scale.setScalar(s); g.visible = s > 0.03;
          if (q.x > P.x0 - 0.9) liberi = false;
        }
        if (tv > 1 && liberi) this.fatto = true;
      } };
  }

  /* ---- il gattone (31/12) ----
     entra da destra quatto quatto, si acciambella in mezzo alla pista e dorme; toccato, fa le fusa, si stiracchia e se ne torna via col gomitolo */
  function creaGatto(P) {
    const M = X.MONDI, K = M.gatto(gruppo), fuori = M.stanza().fx1, da = fuori + 4.6, meta = P.x0 + (P.x1 - P.x0) * 0.5, zg = P.z - 0.1, V1 = Math.max(4.6, (da - meta) / 4.2), DURANO = { fusa: 1.15, alza: 0.4, stira: 1.35 }, DOPO = { fusa: 'alza', alza: 'stira', stira: 'via' };
    let fase = 'entra', tf = 0, t = 0, x = da, passi = 0, V0 = 0; const passa = f => { fase = f; tf = 0; };
    const salto = q => { const u = Math.abs(q - fuori) / 2.2; return u < 1 ? 1.25 * (1 - u * u) : 0; };   // sopra le matite
    return { fatto: false, resta: 3.4, fase: () => fase,
      rimedio() { passa(fase === 'dorme' ? 'fusa' : 'via'); SUONI.suona('v:brontolio', { rate: 0.5, vol: 0.6 }); SUONI.suona('v:brontolio', { rate: 0.55, vol: 0.5, rit: 0.9 }); },
      aggiorna(dt) {
        t += dt; tf += dt; if (DURANO[fase] && tf > DURANO[fase]) passa(DOPO[fase]);
        if (fase === 'entra') { x = Math.max(meta, x - V1 * dt); if (x <= meta) passa('dorme'); }
        if (fase === 'via') { if (!V0) V0 = Math.max(4.4, (P.x1 + 1.3 - x) / 3.6); x += V0 * dt; }
        const v = fase === 'entra' || fase === 'via' ? 1 : 0, piedi = fase !== 'dorme' && fase !== 'fusa', g = K.g; passi += dt * v * 7.5; K.su.visible = piedi; K.giu.visible = !piedi;
        g.position.set(x, salto(x), zg); g.scale.setScalar(0.98 * clamp((da - x) / 1.6, 0.001, 1)); g.visible = da - x > 0.03;
        if (fase === 'entra') g.rotation.y = Math.PI; else if (fase === 'via') { const r = g.rotation.y; g.rotation.y = r * Math.max(0, 1 - dt * 7); } else g.rotation.y = 0;
        K.testa.rotation.set(0, fase === 'entra' ? Math.PI * 0.72 : 0.45 * v, 0); K.cammina(passi, v); if (fase === 'stira') K.stira(Math.sin(tf / DURANO.stira * Math.PI)); else K.su.rotation.z = 0;   // (cammina verso sinistra, ma intanto ci guarda)
        K.su.scale.y = fase === 'alza' ? 0.45 + 0.55 * M.molla(tf / DURANO.alza) : 1; K.dorme(t, fase === 'dorme' && tf > 0.8 ? 1 : 0);
        if (fase === 'dorme') K.giu.scale.y *= 0.5 + 0.5 * M.molla(tf / 0.4); else if (fase === 'fusa') K.giu.scale.set(1, 1 + 0.03 * Math.sin(t * 46), 1 + 0.02 * Math.sin(t * 41));
        // il gomitolo gli rotola dietro quando arriva e davanti quando se ne va
        const L = K.lana, prima = L.position.x, xl = fase === 'via' ? Math.max(prima, x + 5.4) : x + 6.2; L.position.set(xl, salto(xl), zg + 0.5); L.scale.setScalar(clamp((da + 0.6 - xl) / 1.4, 0.001, 1)); K.palla.rotation.z -= (xl - prima) / 0.75; K.filo.visible = fase === 'dorme' || fase === 'fusa';
        if (fase === 'via' && x > P.x1 + 1.2) this.fatto = true;
      } };
  }

  /* ---- il robot aspirapolvere (31/12) ----
     non blocca un posto: fa il giro dei vialetti. Intanto a terra non parte nessuno (niente.strade), chi è sulla sua strada fa un saltino, e gli aerei a terra restano puliti */
  let lavati = 0;
  function creaRobot() {
    const M = X.MONDI, R = M.robot(), { z, xc } = X.vie(), S = M.stradaRobot(z, xc), VEL = clamp((S.fuori - S.dentro) / 12, 5.4, 9.5), VIA = Math.max(9, S.dentro / 2.6), visti = new Set(), saltati = new Map(); let s = 0, t = 0; lavati = 0;
    R.acceso = true; SUONI.suona('v:allegra-1', { rate: 1.9, vol: 0.4 }); SUONI.suona('vento', { vol: 0.32, rate: 1.75, lungo: true });
    const pulisci = a => { visti.add(a); if (a.aspirato()) lavati++; };
    return { fatto: false, resta: (S.tutto - S.fuori) / 9 + 0.4,
      aggiorna(dt) {
        t += dt; const dentro = s > S.dentro && s < S.fuori; s = Math.min(S.tutto, s + dt * (s < S.dentro ? VIA : s < S.fuori ? VEL : 9)); const [x, y, zz] = S.in(s); R.g.position.set(x, y, zz);
        if (dentro) for (const a of G.aerei) { if (a.m.position.y > 0.1 || a.inCielo() || a.inPista) continue; const dx = Math.abs(a.m.position.x - x), dz = Math.abs(a.m.position.z - zz);
          if (dx < 1.4 && dz < 9.5 && !visti.has(a)) pulisci(a); if (Math.hypot(dx, dz) < 4.2 && t - (saltati.get(a) || -9) > 3) { saltati.set(a, t); a.scavalca = 1; } }
        if (dentro && casoV() < dt * 16) { const an = casoV() * 6.28; goccia(MAT_VAPORE, V(x + Math.cos(an) * 3.2, 0.2 + casoV() * 0.4, zz + Math.sin(an) * 3.2), V(-Math.cos(an) * 5, 0.2, -Math.sin(an) * 5), 0.5, 0.14, 0.05, 0); }   // le briciole che si infilano sotto
        if (s >= S.fuori && !this.fatto) { for (const a of G.aerei) if (!visti.has(a) && a.m.position.y < 0.1 && !a.inCielo() && !a.inPista) pulisci(a); this.fatto = true; }
        if (s >= S.tutto) R.torna();
      } };
  }

  /* ---- la nebbia in pista e il ventilatore gigante ---- */
  let SFUMATA = null;
  function sfumata() {   // una macchia bianca che sfuma ai bordi
    if (SFUMATA) return SFUMATA;
    const c = document.createElement('canvas'); c.width = c.height = 128; const k = c.getContext('2d'), gr = k.createRadialGradient(64, 64, 4, 64, 64, 64);
    gr.addColorStop(0, 'rgba(247,250,252,1)'); gr.addColorStop(0.5, 'rgba(247,250,252,.82)'); gr.addColorStop(1, 'rgba(247,250,252,0)'); k.fillStyle = gr; k.fillRect(0, 0, 128, 128);
    SFUMATA = new THREE.CanvasTexture(c); SFUMATA.colorSpace = THREE.SRGBColorSpace; return SFUMATA;
  }
  function ventilatore() {   // soffia verso est (+x)
    const g = new THREE.Group(); gruppo.add(g);
    mesh(new THREE.BoxGeometry(1.5, 0.4, 1.7), ARANCIO, { padre: g, y: 0.5 }); ruote(g, [-0.5, 0.5], 0.85, 0.3);
    mesh(new THREE.CylinderGeometry(0.2, 0.32, 1.1, 14), '#c9763a', { padre: g, y: 1.1 });
    const testa = new THREE.Group(); testa.position.y = 2.75; g.add(testa);
    const c = mesh(new THREE.CylinderGeometry(0.42, 0.5, 0.8, 20), ARANCIO, { padre: testa, x: -0.35 }); c.rotation.z = Math.PI / 2;
    for (const [x, r] of [[-0.1, 0.09], [0.3, 0.12]]) { const a = mesh(new THREE.TorusGeometry(1.75, r, 10, 40), '#f3efe7', { padre: testa, x }); a.rotation.y = Math.PI / 2; }
    for (let i = 0; i < 4; i++) { const b = mesh(new THREE.BoxGeometry(0.06, 3.5, 0.06), '#f3efe7', { padre: testa, x: -0.12, ombra: false }); b.rotation.x = i * Math.PI / 4; }
    const pale = new THREE.Group(); pale.position.x = 0.14; testa.add(pale);
    for (let i = 0; i < 4; i++) { const q = new THREE.Group(); q.rotation.x = i * Math.PI / 2; pale.add(q); const b = mesh(new THREE.SphereGeometry(1, 16, 10), i % 2 ? '#4aa8d8' : '#7cc4e6', { padre: q, y: 0.9 }); b.scale.set(0.07, 0.72, 0.4); b.rotation.y = 0.5; }
    mesh(new THREE.SphereGeometry(0.36, 18, 14), '#f2c94c', { padre: testa, x: 0.3 });
    for (const s of [-1, 1]) { mesh(new THREE.SphereGeometry(0.12, 12, 10), '#ffffff', { padre: testa, x: 0.58, y: 0.13, z: s * 0.15, ombra: false }); mesh(new THREE.SphereGeometry(0.065, 10, 8), '#2b2a28', { padre: testa, x: 0.68, y: 0.14, z: s * 0.15, ombra: false }); }
    Object.assign(g.userData, { testa, pale }); return g;
  }
  function creaBruma(P) {
    const xa = P.x0 + (P.x1 - P.x0) * 0.14, xb = P.x0 + (P.x1 - P.x0) * 0.86, r = semeCasuale(41), n = Math.round((xb - xa) / 1.7), geo = new THREE.PlaneGeometry(1, 1), F = [];
    for (let i = 0; i <= n; i++) for (let k = 0; k < 2; k++) {   // stesa a strati, bassa sulla pista: si vede la nebbia, non un muro
      const mt = new THREE.MeshBasicMaterial({ map: sfumata(), transparent: true, depthWrite: false, opacity: 0 }), x = xa + (xb - xa) * i / n + (r() - 0.5) * 0.9, z = P.z + (r() - 0.5) * 0.9;
      const m = mesh(geo, mt, { padre: gruppo, x, y: 0.35 + k * 0.55 + r() * 0.2, z, ombra: false, riceve: false }); m.rotation.x = -Math.PI / 2; m.scale.set(4.6 + r() * 1.4, 3.3 + r() * 0.7, 1); m.renderOrder = 6 + k;
      F.push({ m, mt, x, z, f: r() * 6, op: 0.62 + r() * 0.2, via: 0, vz: (r() - 0.5) * 1.6 });
    }
    let t = 0, m = null, tm = 0, giri = 0, chiude = 0;
    return { fatto: false,
      rimedio() { m = ventilatore(); m.position.set(P.x0 + (P.x1 - P.x0) * 0.09, 0, P.z); tm = 0; SUONI.suona('elicottero', { vol: 0.35, rate: 0.8, lungo: true }); SUONI.suona('vento', { vol: 0.55, rate: 1.2, lungo: true }); },
      aggiorna(dt) {
        t += dt; let resta = 0;
        const fronte = m ? xa + (tm - 0.7) * (xb - xa) / 2.1 : -1e9;   // fin dove è arrivato il soffio
        if (m) tm += dt;
        for (const u of F) {
          if (m && u.x < fronte) u.via += dt;
          const e = u.via, a = clamp(t / 1.6 - u.f * 0.08, 0, 1) * clamp(1 - e / 0.9, 0, 1); if (a > 0) resta++;
          u.m.position.set(u.x + Math.sin(t * 0.5 + u.f) * 0.35 + 5.5 * e * e + 2 * e, u.m.position.y + (e ? dt * 0.9 : 0), u.z + Math.sin(t * 0.4 + u.f * 2) * 0.15 + u.vz * e);
          u.mt.opacity = u.op * a; u.m.visible = a > 0.01;
        }
        if (!m) return;
        if (!resta && tm > 1.5 && !chiude) { chiude = tm; SUONI.smetti(); }
        const { testa, pale } = m.userData, forzaV = chiude ? clamp(1 - (tm - chiude) / 0.5, 0, 1) : clamp((tm - 0.2) / 0.7, 0, 1);
        giri += dt * 26 * forzaV; pale.rotation.x = giri; m.rotation.y = -0.95 + Math.sin(tm * 2.4) * 0.16; testa.rotation.z = Math.sin(tm * 31) * 0.012 * forzaV;
        m.scale.setScalar(1.18 * Math.max(0.001, chiude ? clamp(1 - (tm - chiude - 0.25) / 0.35, 0, 1) : molla(tm)));
        if (!chiude && forzaV > 0.5 && casoV() < dt * 30) goccia(MAT_VAPORE, V(m.position.x + 1.2, 0.8 + casoV() * 2.4, P.z + (casoV() - 0.5) * 2), V(9 + casoV() * 5, (casoV() - 0.5) * 0.8, (casoV() - 0.5) * 1.2), 0.8, 0.1, 0.3, 0);
        if (chiude && tm - chiude > 0.62) this.fatto = true;
      } };
  }

  /* ---- il disco volante in sosta vietata (31/12) ----
     scende dal cielo, i marzianini saltano giù e stendono la tovaglia; toccati, salutano con la mano, risaliscono e il disco schizza via */
  function creaDisco(P) {
    const M = X.MONDI, D = M.disco(gruppo), xd = P.x0 + (P.x1 - P.x0) * 0.58, zd = P.z - 0.1, GIU = 1.9, PRONTI = 3.3, u01 = (t, a, d) => clamp((t - a) / d, 0, 1);
    let t = 0, tv = -1, partito = false; D.telo.position.set(xd - 3.25, 0, zd + 0.15);
    return { fatto: false, resta: 1.8,
      rimedio() { tv = 0; SUONI.suona('v:allegra-2', { rate: 1.85, vol: 0.5 }); },
      aggiorna(dt) {
        t += dt * (tv >= 0 && t < PRONTI ? 4 : 1); if (tv >= 0 && t >= PRONTI) tv += dt;   // (toccati subito: finiscono di scendere in fretta)
        // il disco: giù ondeggiando, e alla fine su, sempre più svelto, fino a sparire
        const a = 1 - Math.pow(1 - u01(t, 0, GIU), 3), via = Math.max(0, tv - 2.0);
        D.g.position.set(xd - 9 * (1 - a) + 7 * via * via, 15 * (1 - a) + 1.2 * via + 7 * via * via, zd - 3 * (1 - a) - 2.5 * via * via);
        D.g.rotation.set(0, t * (via > 0 ? 3 : 0.25), Math.sin(t * 5) * 0.12 * (1 - a) - Math.min(0.35, via * 0.4)); D.g.scale.setScalar(Math.max(0.001, 0.35 + 0.65 * a) * clamp(1.6 - via * 0.75, 0.001, 1)); D.luci(t);
        if (via > 0 && !partito) { partito = true; SUONI.suona('v:uiii', { rate: 1.7, vol: 0.45 }); }
        D.pilota.mano.rotation.z = tv >= 0 ? 0.9 + Math.sin(tv * 16) * 0.5 : Math.sin(t * 1.3) * 0.15;
        // i marzianini: un salto fuori, il picnic, il saluto, un salto dentro
        D.fuori.forEach((m, i) => {
          const f = u01(t, GIU + 0.1 + i * 0.28, 0.6), d = tv < 0 ? 0 : u01(tv, 1.0 + i * 0.22, 0.5), k = f * (1 - d), saluta = tv >= 0 && tv < 1.0 + i * 0.22;
          m.g.visible = k > 0.01; m.g.position.set(xd + (m.x) * k, 1.3 * (1 - k) + Math.sin(k * Math.PI) * 1.5 + (saluta ? Math.abs(Math.sin(tv * 8 + i)) * 0.28 : k >= 1 ? Math.max(0, Math.sin(t * 2.2 + i * 2.1)) * 0.1 : 0), zd + m.z * k);
          m.g.rotation.y = saluta ? m.ry * 0.3 : m.ry + Math.sin(t * 0.9 + i) * 0.25; m.g.scale.setScalar(m.s * (0.45 + 0.55 * k)); m.mano.rotation.z = saluta ? 0.9 + Math.sin(tv * 16 + i) * 0.55 : Math.max(0, Math.sin(t * 2.2 + i * 2.1)) * 0.7;
        });
        const te = tv >= 0.75 ? 1 - u01(tv, 0.75, 0.4) : M.molla(u01(t, 2.7, 0.45)); D.telo.visible = te > 0.01; D.telo.scale.set(Math.max(0.001, te), Math.max(0.001, te), 1);
        if (via > 0.55) this.fatto = true;
      } };
  }

  /* ---- la pompa a secco e la cisterna ---- */
  function cisterna() {   // guarda verso est (+x), verso il distributore
    const g = new THREE.Group(); gruppo.add(g);
    mesh(new THREE.BoxGeometry(3.3, 0.16, 1.0), NERO, { padre: g, y: 0.48 });
    const c = mesh(new THREE.CylinderGeometry(0.62, 0.62, 2.0, 22), '#e0483c', { padre: g, x: -0.6, y: 1.12 }); c.rotation.z = Math.PI / 2;
    for (const x of [-1.6, 0.4]) { const t = mesh(new THREE.SphereGeometry(0.62, 18, 12), '#e0483c', { padre: g, x, y: 1.12 }); t.scale.x = 0.3; }
    const f = mesh(new THREE.CylinderGeometry(0.635, 0.635, 0.36, 22), '#ffffff', { padre: g, x: -0.6, y: 1.12, ombra: false }); f.rotation.z = Math.PI / 2;
    mesh(new THREE.BoxGeometry(0.85, 1.05, 1.05), '#f3efe7', { padre: g, x: 1.2, y: 1.05 }); mesh(new THREE.BoxGeometry(0.3, 0.45, 1.08), '#cfe8f2', { padre: g, x: 1.5, y: 1.25, ombra: false });
    occhietti(g, 1.66, 1.27); ruote(g, [-1.25, -0.5, 1.15], 0.5, 0.33); return g;
  }
  function creaSecco(s) {
    const coni = [[-1.7, -0.6], [-1.5, 1.3], [1.3, -1.5], [0.2, 1.9]].map(([dx, dz]) => { const g = new THREE.Group(); g.position.set(s.x + dx, 0, s.z + dz); gruppo.add(g);
      mesh(new THREE.BoxGeometry(0.62, 0.08, 0.62), ARANCIO, { padre: g, y: 0.1 }); mesh(new THREE.ConeGeometry(0.25, 0.95, 16), ARANCIO, { padre: g, y: 0.58 }); mesh(new THREE.CylinderGeometry(0.125, 0.18, 0.2, 16), '#ffffff', { padre: g, y: 0.62, ombra: false }); return g; });
    let t = 0, m = null, tm = 0, glu = 0;
    return { fatto: false,
      rimedio() { m = cisterna(); m.position.set(s.x - 0.2, 0, s.z + 0.2); tm = 0; SUONI.suona('trattore', { vol: 0.6, rate: 0.85 }); },
      aggiorna(dt) {
        t += dt; coni.forEach((c, i) => { const v = m ? clamp(1 - tm / 0.25, 0, 1) : molla(t - i * 0.08); c.scale.setScalar(Math.max(0.001, v)); });
        if (!m) return;
        tm += dt; m.scale.setScalar(Math.max(0.001, tm < 4.6 ? molla(tm) : clamp(1 - (tm - 4.6) / 0.3, 0, 1)));
        if (tm > 0.8 && tm < 4.4) {
          m.position.y = Math.abs(Math.sin(tm * 9)) * 0.05;
          if (tm > glu) { glu = tm + 2.4; if (tm < 3) SUONI.suona('pieno', { rate: 0.8 }); }
          if (casoV() < dt * 16) goccia(MAT_SPRUZZO, V(s.x + 1.7, 1.4, s.z + 1.2 + (casoV() - 0.5) * 0.4), V(0.8 + casoV(), 1.4 + casoV(), 0.8), 0.6, 0.06, 0.11, 6);
        }
        if (tm > 4.9) this.fatto = true;
      } };
  }

  /* ---- la pioggia, il vento e la nebbia: davanti a tutto, nello spazio della camera ---- */
  const forza = { temporale: 0, bufera: 0, nebbia: 0, vento: 0, sabbia: 0, stelle: 0, buio: 0 }; let lampo = 0, luceDi = -1;
  const davanti = new THREE.Group(); davanti.visible = false; scena.add(davanti);
  const M4 = new THREE.Matrix4(), QR = new THREE.Quaternion(), SC = V(1, 1, 1);
  const inSerie = (geo, col, op, n) => { const m = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthTest: false }), n); m.frustumCulled = false; m.renderOrder = 20; davanti.add(m); return m; };
  const NP = 340, NV = 64, pioggia = inSerie(new THREE.BoxGeometry(0.085, 1.35, 0.05), '#eaf6fd', 0.8, NP), raffiche = inSerie(new THREE.BoxGeometry(1, 0.13, 0.05), '#ffffff', 0.85, NV), fiocchi = inSerie(new THREE.CircleGeometry(0.2, 10), '#ffffff', 0.95, NP);
  const gocce = Array.from({ length: NP }, () => ({ x: casoV(), y: casoV(), v: 0.9 + casoV() * 0.5 })), folate = Array.from({ length: NV }, () => ({ x: casoV(), y: casoV(), v: 0.55 + casoV() * 0.6, l: 1.5 + casoV() * 3.5, f: casoV() * 6 }));
  // le foglie che il vento porta via, girando
  const NF = 46, foglie = inSerie(new THREE.CircleGeometry(0.34, 5), '#ffffff', 1, NF), ZF = V(0, 0, 1);
  { const c = new THREE.Color(); for (let i = 0; i < NF; i++) foglie.setColorAt(i, c.set(['#7fa648', '#c98a35', '#a8632d', '#d9b13f'][i % 4])); }
  // il fulmine: una saetta gialla che si accende per un attimo in un punto a caso del cielo
  const saetta = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([[0.5, 0], [-1.1, -4.2], [0, -4.0], [-1.4, -8.6], [1.5, -3.0], [0.3, -3.2], [1.7, 0]].map(([x, y]) => new THREE.Vector2(x, y)))), new THREE.MeshBasicMaterial({ color: '#fff3a6', transparent: true, depthTest: false, side: THREE.DoubleSide }));
  saetta.renderOrder = 21; saetta.frustumCulled = false; saetta.visible = false; davanti.add(saetta); let dovSaetta = 0.5;
  function fulmine(f) { if (CALMO) return; lampo = f; dovSaetta = 0.12 + casoV() * 0.76; saetta.scale.x = casoV() < 0.5 ? -1 : 1; }
  // la tempesta di sabbia: un velo color ocra su tutto, i granelli che corrono di traverso e i nuvoloni che passano
  let SAB = null;
  function creaSabbia() {
    const piano = (col, op, ord, map) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthTest: false, depthWrite: false, map: map || null })); m.frustumCulled = false; m.renderOrder = ord; davanti.add(m); return m; };
    SAB = { velo: piano('#d79a4e', 0, 17), grani: inSerie(new THREE.BoxGeometry(0.62, 0.075, 0.05), '#fff0cf', 0.9, 300), nubi: Array.from({ length: 7 }, (_, i) => ({ m: piano(i % 2 ? '#e3b06a' : '#cf934a', 0, 18, sfumata()), x: i / 7, y: 0.08 + (i * 0.37) % 0.86, v: 0.13 + (i % 3) * 0.05, k: 0.75 + (i % 4) * 0.16 })), g: Array.from({ length: 300 }, () => ({ x: casoV(), y: casoV(), v: 0.75 + casoV() * 0.8, l: 0.6 + casoV() * 1.3 })) };
  }
  function soffiaSabbia(dt, sa, Z, W, H, k) {
    if (!SAB) creaSabbia(); const t = G.t;
    SAB.velo.position.set((Z.left + Z.right) / 2, (Z.top + Z.bottom) / 2, -42); SAB.velo.scale.set(W * 1.1, H * 1.1, 1); SAB.velo.material.opacity = sa * (0.3 + 0.05 * Math.sin(t * 0.9));
    for (const n of SAB.nubi) { n.x += dt * n.v; if (n.x > 1.45) n.x = -0.45; n.m.position.set(Z.left + n.x * W, Z.bottom + (n.y + 0.03 * Math.sin(t * 0.7 + n.k * 9)) * H, -41); const l = Math.max(W * 0.42, H * 0.5) * n.k; n.m.scale.set(l * 1.7, l * 0.62, 1); n.m.material.opacity = 0.5 * sa; }
    QR.setFromAxisAngle(ZF, -0.06); SAB.grani.material.opacity = 0.85 * sa;
    SAB.g.forEach((g, i) => { g.x += dt * g.v; g.y -= dt * g.v * 0.05 * W / H; if (g.x > 1.05) { g.x = -0.06; g.y = casoV() * 1.08; } SC.set(g.l * k * 1.5, k * (0.8 + (i % 3) * 0.35), 1); M4.compose(P1.set(Z.left + g.x * W, Z.bottom + (g.y + Math.sin(g.x * 9 + i) * 0.012) * H, -40), QR, SC); SAB.grani.setMatrixAt(i, M4); }); SAB.grani.instanceMatrix.needsUpdate = true;
  }
  // la pioggia di stelle cadenti (31/12): il velo della notte, e le stelle con la coda che scendono di traverso, a ondate
  let STE = null; const NST = 60;
  function creaStelle() {
    const stella = new THREE.Shape(); for (let i = 0; i < 10; i++) { const q = i % 2 ? 0.27 : 0.62, a = i * 0.6283; stella[i ? 'lineTo' : 'moveTo'](Math.sin(a) * q, Math.cos(a) * q); }
    const velo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#1c1d4a', transparent: true, opacity: 0, depthTest: false, depthWrite: false })); velo.frustumCulled = false; velo.renderOrder = 17; davanti.add(velo);
    const coda = (l, h) => new THREE.ShapeGeometry(new THREE.Shape([[0, h], [0, -h], [l, 0]].map(([x, y]) => new THREE.Vector2(x, y))));
    STE = { velo, alone: inSerie(coda(6.4, 0.42), '#b7a8ff', 0.4, NST), code: inSerie(coda(5, 0.22), '#fff3b0', 0.9, NST), teste: inSerie(new THREE.ShapeGeometry(stella), '#ffe14a', 1, NST), g: Array.from({ length: NST }, (_, i) => ({ u: -casoV() * 1.6, x: casoV(), v: 0.55 + casoV() * 0.4, s: 0.6 + casoV() * 0.8, giro: casoV() * 6 })) };
  }
  function piovonoStelle(dt, st, Z, W, H, k) {
    if (!STE) creaStelle(); const AN = 0.62, dx = -Math.cos(AN), dy = -Math.sin(AN), L = (H + 6 * k) / Math.sin(AN);
    STE.velo.position.set((Z.left + Z.right) / 2, (Z.top + Z.bottom) / 2, -42); STE.velo.scale.set(W * 1.1, H * 1.1, 1); STE.velo.material.opacity = 0.27 * st; STE.code.material.opacity = 0.9 * st; STE.alone.material.opacity = 0.4 * st;
    STE.g.forEach((g, i) => { g.u += dt * g.v; if (g.u > 1.12) { g.u = -casoV() * 1.1; g.x = casoV(); g.v = 0.55 + casoV() * 0.4; }
      const vede = g.u > 0 ? g.s * k * Math.min(1, g.u * 6) : 0.0001, x = Z.left + g.x * (W + L * Math.cos(AN)) + dx * g.u * L, y = Z.top + 3 * k + dy * g.u * L; SC.set(vede, vede, 1);
      QR.setFromAxisAngle(ZF, AN); M4.compose(P1.set(x, y, -40), QR, SC); STE.code.setMatrixAt(i, M4); STE.alone.setMatrixAt(i, M4); QR.setFromAxisAngle(ZF, g.giro + g.u * 9); M4.compose(P1.set(x, y, -39.9), QR, SC); STE.teste.setMatrixAt(i, M4); });
    for (const m of [STE.code, STE.alone, STE.teste]) m.instanceMatrix.needsUpdate = true;
  }
  // la luce spenta (31/12): un velo blu notte davanti a tutto; le stelline fosforescenti, attaccate accanto alle piste e sul tappeto, si vedono sopra il velo
  let NOT = null;
  function creaNotte() { NOT = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#0d1238', transparent: true, opacity: 0, depthTest: false, depthWrite: false })); NOT.frustumCulled = false; NOT.renderOrder = 17; davanti.add(NOT); }
  function creaBuio() {
    const r = semeCasuale(63), P = [], sagoma = new THREE.Shape(); for (let i = 0; i < 10; i++) { const q = i % 2 ? 0.45 : 1, a = i * 0.6283; sagoma[i ? 'lineTo' : 'moveTo'](Math.sin(a) * q, Math.cos(a) * q); }
    for (const id of PISTE) { const p = RUNWAY[id]; for (let x = p.x0 + 0.8, i = 0; x < p.x1 - 0.4; x += 1.75, i++) for (const s of [-1, 1]) P.push([x + (s > 0 ? 0.85 : 0), 0.1, p.z + s * 1.72, 0.3 + r() * 0.12, r() * 6]); }
    const { fx0, fx1, fz1, zw } = X.MONDI.stanza(), cx = (fx0 + fx1) / 2, l = fx1 - fx0; for (let i = 0; i < 44; i++) { const lato = i % 3, x = lato === 0 ? fx0 - 1 - r() * 3.6 : lato === 1 ? fx1 + 1 + r() * 3.6 : cx + (r() - 0.5) * l, z = lato === 2 ? fz1 + 0.8 + r() * 0.9 : -9 + r() * (fz1 + 9); P.push([x, 0.1, z, 0.22 + r() * 0.3, r() * 6]); }
    const st = new THREE.ShapeGeometry(sagoma), tondo = new THREE.CircleGeometry(1, 18), fai = (geo, col, n, ord) => { const m = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0, depthWrite: false }), n); m.frustumCulled = false; m.renderOrder = ord; gruppo.add(m); return m; };
    const muro = Array.from({ length: 70 }, () => [cx + (r() - 0.5) * 130, 5 + r() * 34, zw + 0.6, 0.35 + r() * 0.7, r() * 6]), Nn = P.length, tutte = P.concat(muro), aloni = fai(tondo, '#b8ff8a', Nn, 18), stelle = fai(st, '#e6ffb0', tutte.length, 19), GI = new THREE.Quaternion(), RZ = new THREE.Quaternion(), GIU = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), -Math.PI / 2);
    let t = 0;
    return { fatto: false, resta: 1.6,
      aggiorna(dt) { t += dt; const k = forza.buio; stelle.material.opacity = k; aloni.material.opacity = 0.2 * k; stelle.visible = aloni.visible = k > 0.02;
        tutte.forEach(([x, y, z, s, f], i) => { const q = s * (0.88 + 0.14 * Math.sin(t * 1.7 + f)); RZ.setFromAxisAngle(ZF, f); if (i < Nn) GI.copy(GIU).multiply(RZ); else GI.copy(RZ); SC.setScalar(q); M4.compose(P1.set(x, y, z), GI, SC); stelle.setMatrixAt(i, M4); if (i < Nn) { SC.setScalar(q * 2.3); M4.compose(P1.set(x, y - 0.01, z), GI, SC); aloni.setMatrixAt(i, M4); } }); stelle.instanceMatrix.needsUpdate = aloni.instanceMatrix.needsUpdate = true; } };
  }
  const SCENE = { robot: creaRobot, buio: creaBuio };   // gli imprevisti che non bloccano un posto ma hanno una scena loro
  let bancoN = null;
  function creaNebbia() {
    const tx = sfumata(), r = semeCasuale(31);
    bancoN = Array.from({ length: 16 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthTest: false, depthWrite: false, opacity: 0 })); s.renderOrder = 15; s.visible = false; scena.add(s);
      return { s, u: (i % 8) / 7 * 2 - 1, fila: i < 8 ? -1 : 1, f: r() * 6, k: 0.85 + r() * 0.4 }; });
  }
  function aggiornaCielo(dt) {
    const o = I.ora, meta = t => o && o.tipo === t ? (o.fase === 'attivo' ? 1 : 0.3) : 0;
    for (const t in forza) { const m = meta(t); forza[t] += clamp(m - forza[t], -dt * 0.7, dt * 0.7); }
    const { temporale: tp, bufera: bu, vento: ve, nebbia: ne, sabbia: sb, stelle: ss, buio: nt } = forza;
    // la luce: più scura col temporale, un po' più chiara e piatta con la nebbia; un lampo morbido ogni tanto
    if (lampo > 0) lampo = Math.max(0, lampo - dt * 2.6);
    const l = tp * 10 + bu * 1000 + ne + lampo * 100 + sb * 1e5 + ss * 1e7 + nt * 1e9; if (l !== luceDi) { luceDi = l; sole.intensity = base.sole * (1 - 0.88 * tp - 0.6 * bu - 0.3 * ne - 0.45 * sb - 0.35 * ss - 0.85 * nt) + lampo * 1.8; emisfero.intensity = base.emisfero * (1 - 0.48 * tp - 0.25 * bu - 0.08 * sb - 0.3 * nt) + lampo * 0.5; }
    const pi = clamp((tp - 0.3) / 0.7, 0, 1), fi = clamp((bu - 0.15) / 0.85, 0, 1), vv = clamp((ve - 0.3) / 0.7, 0, 1), sa = clamp((sb - 0.12) / 0.88, 0, 1), sc = clamp((ss - 0.12) / 0.88, 0, 1);
    davanti.visible = pi > 0 || fi > 0 || vv > 0 || sa > 0 || sc > 0 || nt > 0; if (nt > 0 && !NOT) creaNotte(); if (NOT) NOT.visible = nt > 0; if (STE) for (const m of [STE.velo, STE.code, STE.alone, STE.teste]) m.visible = sc > 0; if (SAB) for (const m of [SAB.velo, SAB.grani, ...SAB.nubi.map(n => n.m)]) m.visible = sa > 0; pioggia.visible = pi > 0; fiocchi.visible = fi > 0; raffiche.visible = vv > 0 || fi > 0; foglie.visible = vv > 0;
    if (davanti.visible) {
      const Z = X.vistaIntera(), W = Z.right - Z.left, H = Z.top - Z.bottom, lon = X.lontano(), oc = lon || camera; davanti.position.copy(oc.position); davanti.quaternion.copy(oc.quaternion); davanti.scale.set(1, 1, 1);
      if (lon) { const q = 80 * Math.tan(lon.fov * Math.PI / 360) / H; davanti.scale.set(q, q, 1); davanti.translateX(-(Z.left + Z.right) / 2 * q); davanti.translateY(-(Z.top + Z.bottom) / 2 * q); }   // (nel panorama: a 40 unità dall'occhio, grande quanto lo schermo)
      const k = Math.min(W, H * 1.4) / 34;
      saetta.visible = lampo > 0.25 && tp > 0.2; if (saetta.visible) { saetta.position.set(Z.left + dovSaetta * W, Z.top - H * 0.04, -40); saetta.scale.set(Math.sign(saetta.scale.x) * k * 1.15, k * 1.15, 1); saetta.material.opacity = clamp(lampo * 1.6, 0, 1); }   // k: le gocce hanno la stessa grandezza su ogni schermo
      if (sa > 0) soffiaSabbia(dt, sa, Z, W, H, k);
      if (sc > 0) piovonoStelle(dt, sc, Z, W, H, k);
      if (nt > 0) { NOT.position.set((Z.left + Z.right) / 2, (Z.top + Z.bottom) / 2, -42); NOT.scale.set(W * 1.1, H * 1.1, 1); NOT.material.opacity = 0.5 * nt; }
      if (pi > 0) { QR.setFromAxisAngle(V(0, 0, 1), -0.16); pioggia.material.opacity = 0.8 * pi;
        gocce.forEach((g, i) => { g.y -= dt * g.v * 1.25; g.x -= dt * g.v * 0.2 * H / W; if (g.y < 0) { g.y += 1; g.x = casoV(); } if (g.x < 0) g.x += 1; SC.set(k, k, 1); M4.compose(P1.set(Z.left + g.x * W, Z.bottom + g.y * H, -40), QR, SC); pioggia.setMatrixAt(i, M4); }); pioggia.instanceMatrix.needsUpdate = true; }
      if (fi > 0) { QR.identity(); fiocchi.material.opacity = 0.95 * Math.min(1, fi * 1.6);   // la neve scende di traverso, fiocchi grandi e piccoli; all'inizio pochi
        gocce.forEach((g, i) => { g.y -= dt * g.v * 0.34; g.x -= dt * (0.16 + g.v * 0.12); if (g.y < 0) { g.y += 1; g.x = casoV(); } if (g.x < 0) g.x += 1; const q = i < NP * (0.25 + 0.75 * fi) ? k * (0.55 + (i % 5) * 0.22) : 0.0001; SC.set(q, q, 1); M4.compose(P1.set(Z.left + (g.x + Math.sin(g.y * 14 + i) * 0.008) * W, Z.bottom + g.y * H, -40), QR, SC); fiocchi.setMatrixAt(i, M4); }); fiocchi.instanceMatrix.needsUpdate = true; }
      if (vv > 0) folate.slice(0, NF).forEach((g, i) => { const x = (g.x * 1.25 + i * 0.137) % 1.1 - 0.05, q = k * (0.7 + (i % 4) * 0.2); QR.setFromAxisAngle(ZF, g.x * 26 + i); SC.set(q, q * (0.35 + 0.4 * Math.abs(Math.sin(g.x * 19 + i))), 1); M4.compose(P1.set(Z.left + x * W, Z.bottom + ((g.y + i * 0.021) % 1 + Math.sin(g.x * 11 + i) * 0.05) * H, -40), QR, SC); foglie.setMatrixAt(i, M4); foglie.instanceMatrix.needsUpdate = true; });
      if (vv > 0 || fi > 0) { QR.identity(); raffiche.material.opacity = Math.max(0.85 * vv, 0.5 * fi);
        folate.forEach((g, i) => { g.x += dt * g.v; if (g.x > 1.1) { g.x = -0.15; g.y = casoV(); } SC.set(g.l * k * 1.5, k * 1.35, 1); M4.compose(P1.set(Z.left + g.x * W, Z.bottom + (g.y + Math.sin(g.x * 7 + g.f) * 0.02) * H, -40), QR, SC); raffiche.setMatrixAt(i, M4); }); raffiche.instanceMatrix.needsUpdate = true; }
    }
    if (ne > 0.01 && !bancoN) creaNebbia();
    if (bancoN) { const R = raggioGiro(); for (const b of bancoN) { b.s.visible = ne > 0.01; if (!b.s.visible) continue;
      b.s.position.set(CENTRO.x + b.u * (R + 2) + Math.sin(G.t * 0.35 + b.f) * 1.1, CENTRO.y + b.fila * 1.5 + 0.7 + Math.sin(G.t * 0.5 + b.f * 2) * 0.35, CENTRO.z); b.s.scale.set(R * 0.72 * b.k, 5.6 * b.k, 1); b.s.material.opacity = 0.9 * clamp((ne - 0.15) / 0.85, 0, 1); } }
  }

  /* ---- la nebbia: chi è nascosto, e chi canta ---- */
  const velato = a => !!I.ora && I.ora.tipo === 'nebbia' && I.ora.fase === 'attivo' && a.stato === 'cerchio' && !a.perso && !a.trovato && !a.pistaPrenotata();   // (chi sta ancora arrivando si vede: è fuori dal banco)
  function canta(a) {
    SUONI.suona('v:' + a.tipo.canti.arrivo[0], { rate: a.timbro, vol: 0.85 });
    const el = document.createElement('div'); el.className = 'canto'; el.aereo = a; el.innerHTML = '<div class="dentro">♪</div>'; strato.appendChild(el);
    note.push({ el, aereo: a, fino: G.t + 3.4 });
  }

  /* ---- l'ospite speciale ---- */
  function coccarda(a) { a.fum.classList.toggle('ospite', !!a.ospite); let c = a.fum.querySelector('.coccarda'); if (a.ospite && !c) { c = document.createElement('span'); c.className = 'coccarda'; c.innerHTML = ICONE_IMP.ospite; a.fum.appendChild(c); } else if (!a.ospite && c) c.remove(); }

  /* ---- il filo: avviso → imprevisto → rimedio → fine ---- */
  function spiega(tipo) {
    if (visti.includes(tipo)) return; visti.push(tipo);
    if (TEST) return;
    try { localStorage.setItem(CHI, JSON.stringify(visti)); } catch (e) { }
    carta(T[tipo].titolo, T[tipo].cosa, [[tr('Ho capito', 'Got it'), () => dire(T[tipo].avviso)]], 'imprevisto');
    X.disegno(`<svg viewBox="-32 -32 64 64"><circle r="31" fill="#d7eef7"/><g transform="translate(-20 -20) scale(1.667)">${ICONE_IMP[tipo].replace(/<\/?svg[^>]*>/g, '')}</g></svg>`);
  }
  function avvia(tipo, k) {
    I.ora = { tipo, k, fase: 'avviso', t: 0, dove: null }; I.ultimo = tipo; I.contati.push(tipo);
    SUONI.suona('avviso', { vol: 0.7 });
    // il corno da nebbia solo all'Isola, dove c'è il mare, e piano (27/12: «si sente un suono come di una nave, ma non so da dove venga»)
    if (X.mare && (tipo === 'nebbia' || tipo === 'bruma')) SUONI.suona('corno', { vol: 0.3 }).catch(() => {});
    if (tipo === 'gabbiani') SUONI.suona('gabbiani', { vol: 0.55 });
    if (tipo === 'ospite') SUONI.suona('avviso', { vol: 0.6, rate: 1.35 });
    dire(T[tipo].avviso, AVVISO + 0.5); spiega(tipo);
  }
  const libero = id => !OCC[id] && !(RUNWAY[id] && RUNWAY[id].via) && !G.aerei.some(a => STAZ[id] && a.inPiazzola(id));
  function scegliPosto(tipo) {   // un posto adesso libero (se non ce n'è si aspetta); fra le piste mai quella dove c'è chi sta per decollare
    const v = (tipo === 'pompa' ? Object.keys(STAZ).filter(s => STAZ[s].tipo === 'pompa') : PISTE).filter(libero); if (!v.length) return null;
    // quella che serve a qualcuno, se c'è: se no l'imprevisto non si sente
    const chiesti = v.filter(s => G.aerei.some(a => a.coda.includes(s))); const L = chiesti.length ? chiesti : v; return L[Math.floor(casoV() * L.length)];
  }
  function blocca(o, dove) {
    o.dove = dove; OCC[dove] = BLOCCO; svuota();
    vista = o.tipo === 'ghiaccio' ? creaGhiaccio(RUNWAY[dove]) : o.tipo === 'gabbiani' ? creaGabbiani(RUNWAY[dove]) : o.tipo === 'palloncini' ? creaPalloncini(RUNWAY[dove]) : o.tipo === 'cammelli' ? creaCammelli(RUNWAY[dove]) : o.tipo === 'disco' ? creaDisco(RUNWAY[dove]) : o.tipo === 'gatto' ? creaGatto(RUNWAY[dove]) : o.tipo === 'bruma' ? creaBruma(RUNWAY[dove]) : creaSecco(STAZ[dove]);
  }
  function svuota() { vista = null; const R = X.MONDI.robot(); if (R && R.acceso) R.torna(); for (const id of PISTE) scaldaPista(id, 0); gruppo.traverse(o => { if (o.geometry) o.geometry.dispose(); }); gruppo.clear(); }
  function rimedio(subito) { const o = I.ora; o.fase = 'rimedio'; o.t = 0; o.arriva = subito ? 0 : SOCCORSO[o.tipo] || 0; if (!o.arriva) vista.rimedio(); dire(T[o.tipo].rimedio(), o.arriva ? o.arriva + 1 : 3); }
  function finisci(zitto) {
    const o = I.ora; I.ora = null; I.quiete = G.t + 14; if (SUONO[o.tipo]) SUONI.smetti();
    if (o.tipo === 'bufera' && !zitto && G.arrivati < giornata(G.giorno).aerei) { I.piano.unshift({ tipo: 'ghiaccio', k: 0 }); I.quiete = G.t + 2; }   // la bufera lascia una pista gelata
    if (o.dove && OCC[o.dove] === BLOCCO) OCC[o.dove] = null;
    if (vista && vista.resta) { const v = vista; v.fine = G.t + v.resta; } else svuota();
    for (const a of G.aerei) { a.trovato = false; if (o.dove && a.aspettaPosto === o.dove) a.aspettaPosto = null; }
    if (!zitto && T[o.tipo].fine) { const inv = o.tipo === 'ghiaccio' && !caldo() && !I.dettoCaldo; if (inv) I.dettoCaldo = true;   // (una volta al giorno: c'è un modo per non pensarci più)
      dire(T[o.tipo].fine(o.dove) + (inv ? tr('. Nel negozio ci sono i riscaldatori!', '. The shop has runway heaters!') : ''), inv ? 5 : 3); }
  }
  function aggiorna(dt) {
    if (VETRINA) return;
    aggiornaCielo(dt);
    if (vista) { vista.aggiorna(dt); if (vista.fine && G.t > vista.fine) svuota(); }
    if (dt > 0 && !G.fine) passo(dt);
    aggiornaDom();
    for (const a of G.aerei) a.fum.classList.toggle('velato', velato(a));
  }
  function passo(dt) {
    X.insabbia(dt, !!I.ora && I.ora.tipo === 'sabbia' && I.ora.fase === 'attivo' && I.ora.t > 2);   // chi è in cielo si copre di sabbia
    for (const a of G.aerei) if (a.ospite) {   // luccica; se aspetta troppo perde la coccarda
      if (casoV() < dt * 5) { P1.set((casoV() - 0.5) * 3.2, 1.2 + casoV() * 1.4, (casoV() - 0.5) * 2); goccia(MAT_LUCE, a.m.localToWorld(P1.clone()), V(0, 0.8, 0), 0.6, 0.04, 0.13, 0); }
      if (a.paz < 0.35 && !a.finito) { a.ospite = false; coccarda(a); dire(a.nome + tr(' ha aspettato troppo: niente più coccarda', ' has waited too long: no more rosette')); }
    }
    const o = I.ora;
    if (!o) {
      const p = I.piano[0];
      if (p && G.arrivati >= (p.tipo === 'ospite' ? p.k - 1 : p.k) && G.t > I.quiete && G.t - G.inizio > 6) {
        I.piano.shift();
        if (p.tipo === 'ospite' ? G.arrivati < giornata(G.giorno).aerei : possibile(p.tipo)) avvia(p.tipo, G.arrivati);
      }
      return;
    }
    o.t += dt;
    if (o.fase === 'avviso') {
      if (o.t < AVVISO) return;
      if (POSTO[o.tipo]) { const d = scegliPosto(o.tipo); if (!d) { if (o.t > 40) finisci(true); return; } blocca(o, d); if (o.tipo === 'gabbiani') SUONI.suona('gabbiani', { vol: 0.7, rate: 1.06 }); }
      o.fase = 'attivo'; o.t = 0; if (SCENE[o.tipo]) { svuota(); vista = SCENE[o.tipo](); if (o.tipo === 'buio') SUONI.suona('scoppio', { vol: 0.16, rate: 2.4 }); }   // (clic: l'interruttore)
      if (o.tipo === 'ospite') { G.prossimo = Math.min(G.prossimo, 2.5); }
      if (o.tipo === 'temporale') { fulmine(1); o.lampo = 5.2; }
      o.suono = 0;
      if (o.tipo === 'nebbia') o.canto = 0.8;
      dire(T[o.tipo].ora(o.dove), 6);
      return;
    }
    if (o.fase === 'rimedio') {
      if (o.arriva && o.tipo === 'ghiaccio' && caldo() && o.t > CALDO[caldo()].attesa) { o.arriva = 0; vista.sciogli(CALDO[caldo()].dura); dire(T.ghiaccio.caldo(), 3); }   // i riscaldatori fanno prima dello spazzaneve
      else if (o.arriva && o.t >= o.arriva) { o.arriva = 0; vista.rimedio(); }
      if (vista && vista.fatto) finisci(); return;
    }
    if (o.tipo === 'robot' && vista && vista.fatto) { finisci(); return; }
    if (o.tipo === 'ospite') { if (G.arrivati >= giornata(G.giorno).aerei && !G.aerei.some(a => a.ospite)) finisci(true); return; }
    if (SUONO[o.tipo] && o.t >= (o.suono || 0)) { const [n, vol, rate, ogni] = SUONO[o.tipo]; o.suono = o.t + ogni; if (DURA[o.tipo] - o.t > 3) SUONI.suona(n, { vol, rate, lungo: true }); }
    if (o.tipo === 'temporale' && o.t > (o.lampo || 0)) { o.lampo = o.t + 4.5 + casoV() * 4; fulmine(0.9); SUONI.suona('tuono', { vol: 0.6, rate: 0.85 + casoV() * 0.2, lungo: true }); }
    if (o.tipo === 'stelle' && o.t > (o.tin || 0.6)) { o.tin = o.t + 0.9 + casoV() * 1.2; SUONI.suona('moneta', { vol: 0.12, rate: 1.7 + casoV() * 0.6 }); }   // ogni tanto una stella tintinna
    if (POSTO[o.tipo] && o.t > (o.ricorda || RICORDA)) { o.ricorda = o.t + RICORDA; dire(T[o.tipo].ora(o.dove), 5); }
    if (o.tipo === 'nebbia' && o.t > (o.canto || 0)) {   // uno alla volta, chi è nascosto canta
      const v = G.aerei.filter(a => velato(a) && !note.some(n => n.aereo === a)); if (v.length) { o.giro = (o.giro || 0) + 1; canta(v[o.giro % v.length]); } o.canto = o.t + 1.9;
    }
    if (o.tipo === 'ghiaccio' && caldo() && o.t > CALDO[caldo()].attesa) { o.fase = 'rimedio'; o.t = 0; vista.sciogli(CALDO[caldo()].dura); dire(T.ghiaccio.caldo(), 3); return; }
    if (o.t > DURA[o.tipo]) { if (!POSTO[o.tipo]) finisci(); else if (vista.vola) { o.fase = 'rimedio'; o.t = 0; o.arriva = 0; vista.vola(); } else rimedio(); }
  }

  return {
    crea, aggiorna, velato, SBLOCCO, I, ICONE: ICONE_IMP, TESTI: T, visti: () => visti,
    pulisci() { if (I.ora && I.ora.dove && OCC[I.ora.dove] === BLOCCO) OCC[I.ora.dove] = null; I.ora = null; svuota(); for (const n of note.splice(0)) n.el.remove(); SUONI.smetti(); },
    dimentica() { visti = []; try { localStorage.removeItem(CHI); } catch (e) { } },
    // un posto bloccato (o tutti, se non dici quale) toccato: arriva il rimedio
    tocca(id, subito) {   // (subito: nel video introduttivo, che ha i suoi tempi)
      const o = I.ora; if (o && o.arriva && o.fase === 'rimedio' && (!id || id === o.dove)) { dire(T[o.tipo].rimedio(), 3); return true; }   // già chiamato: sta arrivando
      if (!o || o.fase !== 'attivo' || !o.dove || (id && id !== o.dove)) return false; rimedio(subito); return true; },
    trovato(a) { if (velato(a)) a.trovato = true; },
    niente: { decolli: () => !!I.ora && !!FERMA_DECOLLI[I.ora.tipo] && I.ora.fase === 'attivo', strade: () => !!I.ora && I.ora.tipo === 'robot' && I.ora.fase === 'attivo', atterraggi: () => !!I.ora && !!FERMA_ATTERRAGGI[I.ora.tipo] && I.ora.fase === 'attivo' },
    fiacca: () => I.ora && I.ora.fase === 'attivo' && RALLENTA[I.ora.tipo] ? 0.6 : 1,   // sotto la pioggia e nella neve a terra si lavora più piano
    quantoVento: () => clamp((Math.max(forza.vento, forza.sabbia * 0.85) - 0.2) / 0.8, 0, 1),
    // perché lì adesso non si può: «La pista 2 è ghiacciata» (niente se è solo occupato da un altro aereo)
    detto(id) { const o = I.ora; if (!o || !id) return ''; if (o.dove === id) return o.arriva ? T[o.tipo].rimedio().replace('…', '') : T[o.tipo].detto(id); if (RUNWAY[id] && this.niente.atterraggi()) return T[o.tipo].detto(); return ''; },
    dettoDecollo() { return this.niente.decolli() ? T[I.ora.tipo].detto() : ''; },
    // un aereo nuovo è entrato: se si aspettava l'ospite speciale, è lui
    arrivato(a) { const o = I.ora; if (!o || o.tipo !== 'ospite' || o.fase !== 'attivo') return; a.ospite = true; coccarda(a); finisci(true); SUONI.suona('applauso', { vol: 0.35 });
      dire(a.nome + tr(' è l’ospite speciale: servilo in fretta, vale il triplo!', ' is the special guest: be quick, it is worth three times as much!'), 6); },
    coccarda,
    fotografa: () => ({ piano: I.piano.map(p => ({ ...p })), ultimo: I.ultimo, quiete: Math.max(0, I.quiete - G.t), ora: I.ora && { tipo: I.ora.tipo, k: I.ora.k, fase: I.ora.fase, t: +I.ora.t.toFixed(1), dove: I.ora.dove } }),
    riprendi(s, giorno, arrivati) {
      if (!s) { crea(giorno, arrivati); return; }
      I.piano = (s.piano || []).filter(p => T[p.tipo]); I.ultimo = s.ultimo; I.quiete = G.t + (s.quiete || 0);
      const o = s.ora; if (!o || !T[o.tipo]) return;
      I.ora = { tipo: o.tipo, k: o.k, fase: o.fase, t: o.t || 0, dove: null };
      if (o.fase !== 'avviso' && POSTO[o.tipo]) {
        if (!o.dove || !(STAZ[o.dove] || RUNWAY[o.dove]) || !libero(o.dove)) { I.ora = null; return; }
        blocca(I.ora, o.dove); if (o.fase === 'rimedio') { I.ora.fase = 'attivo'; rimedio(); }
      } else if (o.fase === 'attivo' && SCENE[o.tipo]) vista = SCENE[o.tipo]();
    },
    autopilota() { const o = I.ora; if (!MANO && o && o.fase === 'attivo' && o.dove && o.t > 3) this.tocca(); }
  };
}
