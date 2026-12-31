/* Tino Airport · i mondi di fantasia (31/12): la Luna, il sesto aeroporto, e la Cameretta, il settimo
   Il paesaggio attorno all'aeroporto, quello che si muove, il personaggio nuovo e gli attori dell'imprevisto tipico di ognuno. Usa gli
   stessi aiuti di gioco.js (glieli passa creaMondi) e non tocca mai il caso della partita. */
export function creaMondi(X) {
  const { THREE, V, clamp, C, AERO, am, mesh, inSerie, fuso, MAT_FUSO, isola, tappeto, semeCasuale } = X;
  const S = (q, n = 18, m = 14) => new THREE.SphereGeometry(q, n, m), Z = (q, w, h, n = 14) => new THREE.CylinderGeometry(q, w, h, n), B = (x, y, z) => new THREE.BoxGeometry(x, y, z);
  const F = (pezzi, { x = 0, y = 0, z = 0, ry = 0, s = 1, padre = AERO } = {}) => { const m = mesh(fuso(pezzi), MAT_FUSO, { x, y, z, padre }); m.rotation.y = ry; m.scale.setScalar(s); return m; };
  const gruppo = (padre, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); padre.add(g); return g; };
  const VETRO = new THREE.MeshPhongMaterial({ color: '#c8f2ff', transparent: true, opacity: 0.26, shininess: 120, specular: '#ffffff', depthWrite: false });
  const morbido = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }, molla = u => { u = clamp(u, 0, 1) - 1; return 1 + 2.4 * u * u * u + 1.4 * u * u; };
  let muovi = [], T = 0;   // quello che si muove nel paesaggio di adesso: una funzione (t, dt) per ogni cosa

  /* ---------------- LA LUNA ---------------- */
  const GIALLO = '#ffcf4a';
  function luna({ X0, X1, zS, t0, t1, piste }) {
    const r = semeCasuale(11), Q = [], fx0 = X0 - 1.2, fx1 = X1 + 1.2, fz0 = -10.6, fz1 = zS + 2.4, zR = -14.6, cx = (fx0 + fx1) / 2, cz = (fz0 + fz1) / 2, a = (fx1 - fx0) / 2, b = (fz1 - fz0) / 2;
    const p0 = t0 - 0.6, p1 = t1 + 1.6, ex = t1 + 0.55, un = l => l[Math.floor(r() * l.length)];
    isola(cx, cz, a + 0.95, b + 0.6, 0.008, '#a7a4bd', 2); isola(cx, cz, a + 0.3, b + 0.15, 0.012, C.erba, 5);
    Q.push([p0, -13.8, p1, -11.0, 0.017, C.asfalto], [p1 - 0.05, -14.0, p1 + 1.25, -11.0, 0.0172, C.asfalto], [ex - 0.26, -11.0, ex + 0.26, -7.0, 0.0185, C.vialetto], [cx - 90, zR - 0.7, cx + 90, zR + 0.7, 0.018, C.asfalto]);
    for (let x = p0 + 0.1; x <= p1 - 0.05; x += 0.72) Q.push([x, -12.02, x + 0.05, -11.05, 0.019, C.strisce], [x, -13.75, x + 0.05, -12.78, 0.019, C.strisce]);
    tappeto(Q);
    // i crateri: un anello rialzato e il fondo più scuro
    const anelli = [], fondi = [], occ = [], cratere = (x, z, s) => { anelli.push({ x, z, y: 0, sx: s, sy: s * 0.8, sz: s, col: un(['#dcd9ea', '#d2cfe2', '#c9c6dc']) }); fondi.push({ x, z, y: 0.03, sx: s * 0.9, sy: 1, sz: s * 0.9, col: '#9490ad' }); occ.push([x, z, s]); };
    const fuori = (x, z, m) => !(x > fx0 - m && x < fx1 + m && z > fz0 - m && z < fz1 + m) && Math.abs(z - zR) > m + 0.9 && !(z < -10 && z > zR && x > p0 - m && x < p1 + 2 + m) && !occ.some(o => Math.hypot(x - o[0], z - o[1]) < o[2] + m);
    const giroX = fx1 + 4.4, giroZ = 1.9;   // dove gira il fuoristrada
    occ.push([fx0 - 6.2, 6, 4.2], [fx1 + 6.2, -4.5, 4], [fx1 + 6.4, 7.5, 3.6], [fx0 - 6, -4.6, 3.4], [cx - 5, fz1 + 5.6, 4.6], [cx + 6, fz1 + 5.4, 3.6], [giroX, giroZ, 3.1]);
    for (let i = 0; i < 420; i++) { const s = 0.35 + r() * r() * 3.6, x = cx + (r() - 0.5) * 120, z = cz - 6 + (r() - 0.5) * 96; if (fuori(x, z, s + 0.3)) cratere(x, z, s); }
    { const g = new THREE.LatheGeometry([[0.78, 0], [0.86, 0.13], [0.93, 0.19], [1.0, 0.19], [1.12, 0.1], [1.34, 0]].reverse().map(([x, y]) => new THREE.Vector2(x, y)), 34); inSerie(g, anelli, { ombra: false }); const d = new THREE.CircleGeometry(1, 30); d.rotateX(-Math.PI / 2); inSerie(d, fondi, { ombra: false }); }
    { const g = new THREE.CircleGeometry(1, 20); g.rotateX(-Math.PI / 2); g.translate(0, 0.014, 0); const m = []; for (let i = 0; i < 26; i++) m.push({ x: fx0 + 1 + r() * (2 * a - 2), z: fz0 + 1 + r() * (2 * b - 2), sx: 0.5 + r() * 1.5, sy: 1, sz: 0.4 + r(), col: C.erba2 }); inSerie(g, m, { ombra: false }); }
    // le montagne lunari all'orizzonte
    { const m = []; for (let i = 0; i < 60; i++) { const s = 4 + r() * 8; m.push({ x: cx + (i - 30) * 5 + r() * 4, z: -52 - r() * 26, y: -0.5, sx: s, sy: s * (0.55 + r() * 0.55), sz: s, ry: r() * 6, col: un(['#a5a1bd', '#b4b0cb', '#9793b0']) }); } inSerie(new THREE.IcosahedronGeometry(1, 1), m, { ombra: false }); }
    // la recinzione: funghetti di luce, che si accendono a turno
    { const g = [], l = [[], []]; let i = 0;
      for (const [ax, az, bx, bz] of [[fx0, fz0, ex - 0.8, fz0], [ex + 0.8, fz0, fx1, fz0], [fx1, fz0, fx1, fz1], [fx1, fz1, fx0, fz1], [fx0, fz1, fx0, fz0]]) { const n = Math.round(Math.hypot(bx - ax, bz - az) / 1.5); for (let k = 0; k < n; k++, i++) { const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n; g.push({ x, z, y: 0.22, col: '#8b87a6' }); l[i % 2].push({ x, z, y: 0.5, col: i % 2 ? '#ffe07a' : '#8ff0e4' }); } }
      inSerie(Z(0.06, 0.09, 0.44, 8), g); l.forEach((q, k) => { const m = inSerie(S(0.17, 12, 10), q, { luce: true, ombra: false }); if (m) muovi.push(t => m.material.color.setScalar(0.95 + 0.35 * Math.sin(t * 1.6 + k * Math.PI))); }); }
    // le cupole di vetro: sotto ci sono un prato, le casette e gli alberi
    const cupola = (x, z, R, seme) => { const q = semeCasuale(seme), k = [[Z(R, R + 0.25, 0.4, 40), '#f4f2fb', 0, 0.2, 0], [Z(R - 0.18, R - 0.18, 0.06, 40), '#8fd17f', 0, 0.42, 0]];
      for (let i = 0; i < 9; i++) { const t = i * 0.72 + q() * 0.4, d = R * (0.35 + 0.4 * q()), px = Math.cos(t) * d, pz = Math.sin(t) * d; if (i % 3 === 0) k.push([B(0.9, 0.7, 0.8), ['#fff1d6', '#ffd9d2', '#d9ecff'][(i / 3) % 3], px, 0.8, pz], [new THREE.ConeGeometry(0.78, 0.5, 4), ['#e4574d', '#5b8fd8', '#f2a33c'][(i / 3) % 3], px, 1.4, pz, { ry: 0.78, piatto: 1 }], [B(0.2, 0.36, 0.03), '#7a5232', px, 0.63, pz + 0.41]); else k.push([Z(0.06, 0.08, 0.5, 7), '#a8784f', px, 0.7, pz], [S(0.42, 12, 10), i % 2 ? '#5fb86a' : '#7ccb78', px, 1.2, pz]); }
      F(k, { x, z }); const v = am(S(R - 0.05, 36, 20), VETRO, { x, y: 0.4, z, ombra: false }); v.scale.y = 0.86; v.renderOrder = 5; for (const t of [0, 1.05, 2.1]) { const m = am(new THREE.TorusGeometry(R - 0.03, 0.045, 6, 48, Math.PI), '#f4f2fb', { x, y: 0.4, z, ombra: false }); m.rotation.y = t; m.scale.y = 0.86; } };
    cupola(fx0 - 6.2, 6, 3.3, 3); cupola(fx1 + 6.2, -4.5, 3.1, 8); cupola(cx + 6, fz1 + 5.4, 2.7, 21);
    // il razzo sulla rampa, coi colori da fumetto
    { const x = fx0 - 6, z = -4.6, k = [[Z(2.2, 2.5, 0.35, 28), '#8b87a6', 0, 0.17, 0]], pr = new THREE.LatheGeometry([[0, 5.6], [0.3, 5.1], [0.72, 4.1], [0.98, 2.9], [1.0, 2.0], [0.78, 1.0], [0.55, 0.75], [0, 0.75]].map(([p, q]) => new THREE.Vector2(p, q)).reverse(), 30);
      k.push([pr, '#fbf7f0', 0, 0.3, 0], [new THREE.ConeGeometry(0.62, 1.4, 30), '#e8483e', 0, 5.32, 0], [S(0.13), '#ffd94a', 0, 6.1, 0], [Z(0.55, 0.75, 0.4, 20), '#5a566f', 0, 0.85, 0], [S(0.44), '#5a566f', 0, 3.2, 0.68, { sz: 0.75 }], [S(0.36), '#8fe0f5', 0, 3.2, 0.77, { sz: 0.75 }], [Z(1.02, 1.02, 0.22, 30), '#e8483e', 0, 2.45, 0]); for (let i = 0; i < 3; i++) { const t = i * 2.094 + 0.5; k.push([B(0.14, 1.7, 0.95), '#e8483e', Math.sin(t) * 1.1, 1.15, Math.cos(t) * 1.1, { ry: t, rx: 0.12 }]); } F(k, { x, z, s: 1.12 }); }
    // la grande antenna che ascolta le stelle, e piano piano si gira
    { const x = fx1 + 6.4, z = 7.5; F([[Z(0.5, 0.9, 1.6), '#f4f2fb', 0, 0.8, 0], [Z(1.5, 1.7, 0.2, 24), '#8b87a6', 0, 0.1, 0]], { x, z }); const g = gruppo(AERO, x, 2.1, z); g.rotation.set(0.75, -0.6, 0, 'YXZ');
      const d = new THREE.LatheGeometry([0, 0.5, 1, 1.5, 2, 2.3].map(q => new THREE.Vector2(q, q * q * 0.17)), 34); mesh(d, new THREE.MeshLambertMaterial({ color: '#ffffff', side: THREE.DoubleSide }), { padre: g }); F([[Z(0.04, 0.04, 1.5, 8), '#8b87a6', 0, 0.75, 0], [S(0.2), '#e8483e', 0, 1.55, 0], [new THREE.TorusGeometry(2.3, 0.07, 8, 40), '#5b8fd8', 0, 0.9, 0, { rx: 1.571 }]], { padre: g });
      muovi.push(t => { g.rotation.y = -0.6 + 0.75 * Math.sin(t * 0.13); }); }
    // l'orto del formaggio: grandi fette bucate, e il topolino astronauta che se le mangia
    const fetta = (x, z, s, ry) => { const g = new THREE.CylinderGeometry(1.7, 1.7, 1.15, 26, 1, false, 0, 1.05), k = [[g, GIALLO, 0, 0.6, 0], [B(0.02, 1.15, 1.7), '#ffe08a', 0, 0.6, 0.85], [B(0.02, 1.15, 1.7), '#ffe08a', 0.735, 0.6, 0.425, { ry: 1.05 }]]; for (const [y, q, w] of [[0.8, 1.15, 0.2], [0.4, 0.75, 0.16], [0.42, 1.35, 0.12], [0.85, 0.5, 0.11]]) k.push([S(w, 12, 10), '#e0a22e', 0.74 * q / 0.85 * 0.98, y, 0.425 * q / 0.85, { sx: 0.5, ry: 1.05 }], [S(w, 12, 10), '#e0a22e', -0.01, y, q, { sx: 0.5 }]); for (const [u, w] of [[0.8, 0.2], [1.25, 0.15], [0.45, 0.12]]) k.push([S(w, 12, 10), '#e0a22e', Math.sin(0.5) * u, 1.17, Math.cos(0.5) * u, { sy: 0.3 }]); F(k, { x, z, s, ry }); };
    { const x = cx - 5, z = fz1 + 5.6; fetta(x - 1.6, z - 1.2, 1.35, 0.9); fetta(x + 1.6, z - 1.7, 1.0, -0.9); fetta(x + 2.4, z + 0.8, 0.75, 2.6);
      const G = '#b9b3c4', g = gruppo(AERO, x + 0.1, 0, z + 1.0); g.rotation.y = 0.15;
      F([[S(0.62), '#f7f5fb', 0, 0.75, 0, { sy: 1.1 }], [Z(0.17, 0.17, 0.5), '#f7f5fb', -0.25, 0.2, 0.05], [Z(0.17, 0.17, 0.5), '#f7f5fb', 0.25, 0.2, 0.05], [S(0.2), '#e8483e', -0.27, 0.1, 0.14, { sy: 0.6, sz: 1.4 }], [S(0.2), '#e8483e', 0.27, 0.1, 0.14, { sy: 0.6, sz: 1.4 }], [S(0.52), G, 0, 1.72, 0], [S(0.33), G, -0.44, 2.14, -0.05, { sz: 0.4 }], [S(0.33), G, 0.44, 2.14, -0.05, { sz: 0.4 }], [S(0.22), '#f4a9b8', -0.44, 2.14, 0.06, { sz: 0.35 }], [S(0.22), '#f4a9b8', 0.44, 2.14, 0.06, { sz: 0.35 }], [S(0.24), '#e6e2ec', 0, 1.6, 0.42], [S(0.085), '#e8687c', 0, 1.68, 0.66], [S(0.1), '#ffffff', -0.18, 1.86, 0.42], [S(0.1), '#ffffff', 0.18, 1.86, 0.42], [S(0.055), '#2b2a28', -0.17, 1.87, 0.5], [S(0.055), '#2b2a28', 0.17, 1.87, 0.5], [B(0.5, 0.6, 0.3), '#5b8fd8', 0, 0.95, -0.6], [S(0.15), GIALLO, 0.6, 1.05, 0.45, { sy: 0.8 }], [Z(0.11, 0.13, 0.6), '#f7f5fb', 0.5, 0.98, 0.22, { rx: 1.1 }], [Z(0.11, 0.13, 0.6), '#f7f5fb', -0.5, 0.98, 0.22, { rx: 1.1 }]], { padre: g, s: 1.15 });
      const v = mesh(S(0.98, 26, 18), VETRO, { y: 2.06, ombra: false, padre: g }); v.renderOrder = 6;
      muovi.push(t => { g.scale.y = 1 + 0.035 * Math.sin(t * 9) * (Math.sin(t * 0.8) > 0 ? 1 : 0.15); g.rotation.y = 0.15 + 0.25 * Math.sin(t * 0.5); }); }   // mastica
    // gli astronauti che saltano: la gravità è leggera. Quelli con la strada vanno avanti e indietro a balzi
    const astro = c => F([[S(0.5), '#ffffff', 0, 0.95, 0, { sy: 1.1, sz: 0.85 }], [Z(0.17, 0.19, 0.6), '#ffffff', -0.24, 0.32, 0.08, { rx: -0.3 }], [Z(0.17, 0.19, 0.6), '#ffffff', 0.24, 0.32, -0.08, { rx: 0.35 }], [S(0.52), '#ffffff', 0, 1.75, 0], [S(0.4), '#43507e', 0, 1.77, 0.2, { sz: 0.92 }], [S(0.09), '#ffffff', 0.15, 1.93, 0.54, { sz: 0.4 }], [Z(0.12, 0.14, 0.7), '#ffffff', -0.62, 1.25, 0, { rz: 0.95 }], [Z(0.12, 0.14, 0.7), '#ffffff', 0.62, 1.25, 0, { rz: -0.95 }], [B(0.62, 0.75, 0.32), c, 0, 1.05, -0.5], [B(0.34, 0.2, 0.06), c, 0, 1.05, 0.42]], { s: 0.62 });
    [[fx0 - 2.3, 11, '#e8483e', 2.6, 0, 0], [fx0 - 3.6, 12.2, '#5b8fd8', 2.2, 1.1, 0], [giroX, giroZ, '#f2a33c', 2.4, 0.4, 0], [cx + 1.2, fz1 + 3.0, '#2fa07a', 2.5, 0.7, 3.2], [cx - 9.5, fz1 + 2.2, '#e8483e', 2.3, 1.6, 4.4], [fx1 + 2.6, 12.5, '#7a5cc4', 2.7, 0.2, 0]].forEach(([x, z, c, dura, f, lungo]) => {
      const m = astro(c); muovi.push(t => { const u = (t + f) / dura, k = u % 1, y = 4 * k * (1 - k) * 1.25; m.position.set(x, y, z); m.rotation.y = Math.sin(t * 0.4 + f * 3) * 0.6;
        if (lungo) { const passi = 6, n = Math.floor(u) % (passi * 2), via = n < passi, p = (via ? n + k : passi * 2 - n - k) / passi; m.position.x = x + (p - 0.5) * lungo; m.rotation.y = via ? 1.2 : -1.2; }
        m.rotation.x = (k - 0.5) * 0.25; }); });
    // la bandiera di Pippo e il fuoristrada lunare, che gira attorno a un astronauta
    { F([[Z(0.045, 0.045, 2.6, 8), '#f4f2fb', 0, 1.3, 0], [B(1.35, 0.85, 0.05), '#f4c542', 0.7, 2.1, 0], [S(0.09), '#2b2a28', 0.55, 2.2, 0.03, { sz: 0.4 }], [S(0.09), '#2b2a28', 0.86, 2.2, 0.03, { sz: 0.4 }], [new THREE.TorusGeometry(0.17, 0.035, 6, 14, Math.PI), '#2b2a28', 0.7, 2.03, 0.03, { rz: Math.PI }]], { x: cx + 1.7, z: fz1 + 7.4, s: 1.15 });
      const k = [[B(1.9, 0.22, 1.1), '#f4f2fb', 0, 0.62, 0], [B(0.5, 0.5, 0.95), '#e8483e', -0.3, 0.95, 0], [Z(0.03, 0.03, 1.2, 6), '#8b87a6', -0.85, 1.3, -0.4], [new THREE.ConeGeometry(0.36, 0.2, 18), '#ffffff', -0.85, 1.95, -0.4, { rx: 2.4 }], [S(0.3), '#ffffff', -0.05, 1.35, 0], [S(0.23), '#43507e', 0.08, 1.37, 0]]; for (const x of [-0.75, 0.75]) for (const z of [-0.62, 0.62]) k.push([Z(0.4, 0.4, 0.3, 18), '#5a566f', x, 0.4, z, { rx: 1.571 }], [Z(0.17, 0.17, 0.32, 12), '#ffd94a', x, 0.4, z, { rx: 1.571 }]);
      const m = F(k, { s: 0.95 }); muovi.push(t => { const u = t * 0.42; m.position.set(giroX + 1.75 * Math.cos(u), Math.abs(Math.sin(t * 3.1)) * 0.07, giroZ + 2.35 * Math.sin(u)); m.rotation.y = Math.atan2(-2.35 * Math.cos(u), -1.75 * Math.sin(u)); }); }
    X.dentroRecinto({ r, fx0, fx1, fz0, fz1, ex, piste, p0, p1, zR, LX0: cx - 45, LX1: cx + 45, rete: false });
  }
  // la calamita comprata nel negozio: un ferro di cavallo rosso in fondo a ogni pista; quando atterra qualcuno tira, e si vedono gli anelli
  function calamita(p, liv) {
    const g = gruppo(AERO, p.x1 + 0.75, 0, p.z), q = liv > 1 ? 1.3 : 1; g.scale.setScalar(q);
    F([[Z(0.42, 0.5, 0.16, 20), '#8b87a6', 0.3, 0.08, 0], [Z(0.09, 0.12, 0.9, 12), '#5a566f', 0.45, 0.5, 0]], { padre: g });
    const ferro = F([[new THREE.TorusGeometry(0.5, 0.17, 12, 26, Math.PI), '#e8483e', 0, 0, 0, { rz: -Math.PI / 2 }], ...[-1, 1].flatMap(s => [[Z(0.17, 0.17, 0.3, 14), '#e8483e', -0.15, s * 0.5, 0, { rz: Math.PI / 2 }], [Z(0.172, 0.172, 0.2, 14), '#f4f2fb', -0.4, s * 0.5, 0, { rz: Math.PI / 2 }]])], { padre: g, y: 0.98 });
    const anelli = [0, 1, 2].map(i => { const mt = new THREE.MeshBasicMaterial({ color: liv > 1 ? '#ffe07a' : '#8ff0e4', transparent: true, opacity: 0, depthWrite: false }), m = mesh(new THREE.TorusGeometry(0.62, 0.05, 8, 30), mt, { padre: g, y: 0.98, ombra: false, riceve: false }); m.rotation.y = Math.PI / 2; return { m, mt, f: i / 3 }; });
    let k = 0; muovi.push((t, dt) => { k += clamp((X.tira(p.id) ? 1 : 0) - k, -dt * 2, dt * 4); ferro.rotation.z = k * 0.05 * Math.sin(t * 34); for (const n of anelli) { const u = (t * 1.5 + n.f) % 1; n.m.visible = k > 0.02; n.m.position.x = -0.5 - 2.6 * (1 - u); n.m.scale.setScalar(1.5 - 0.8 * u); n.mt.opacity = k * 0.85 * Math.sin(u * Math.PI); } });
  }
  // il disco volante e i marzianini del picnic: li muove imprevisti.js. Il disco ha il centro a terra, i marzianini ognuno il suo posto
  function disco(padre) {
    const g = gruppo(padre), VERDE = '#7fd64a', spie = [];
    F([[S(1.9, 36, 18), '#b8c4d8', 0, 1.25, 0, { sy: 0.24 }], [Z(1.95, 1.95, 0.1, 40), '#7a5cc4', 0, 1.25, 0], [Z(0.8, 1.15, 0.3, 30), '#8f9bb5', 0, 0.85, 0], ...[0, 1, 2].flatMap(i => [[Z(0.06, 0.06, 0.95, 8), '#5a566f', Math.sin(i * 2.1) * 1.0, 0.42, Math.cos(i * 2.1) * 1.0], [S(0.16, 10, 8), '#5a566f', Math.sin(i * 2.1) * 1.0, 0.05, Math.cos(i * 2.1) * 1.0, { sy: 0.4 }]])], { padre: g });
    for (let k = 0; k < 3; k++) { const mt = new THREE.MeshBasicMaterial({ color: ['#ffe07a', '#ff8fa8', '#8ff0e4'][k] }), base = mt.color.clone(); mesh(fuso([0, 1, 2, 3].map(i => { const a = (i * 3 + k) * 0.5236; return [S(0.13, 10, 8), '#ffffff', Math.cos(a) * 1.72, 1.36, Math.sin(a) * 1.72]; })), mt, { padre: g, ombra: false, riceve: false }); spie.push({ mt, base }); }
    const v = mesh(S(0.98, 28, 16), VETRO, { y: 1.55, ombra: false, padre: g }); v.renderOrder = 6;
    const marziano = (dove, x, y, z, ry, s, occhi) => { const q = gruppo(dove, x, y, z), k = [[S(0.34), VERDE, 0, 0.42, 0, { sy: 1.15 }], [S(0.42), VERDE, 0, 1.05, 0, { sx: 1.15, sy: 0.92 }], [Z(0.025, 0.025, 0.4, 6), VERDE, -0.2, 1.5, 0, { rz: 0.3 }], [Z(0.025, 0.025, 0.4, 6), VERDE, 0.2, 1.5, 0, { rz: -0.3 }], [S(0.09, 10, 8), '#ffe07a', -0.27, 1.72, 0], [S(0.09, 10, 8), '#ffe07a', 0.27, 1.72, 0], [new THREE.TorusGeometry(0.13, 0.028, 6, 14, Math.PI), '#2b5a1c', 0, 0.93, 0.4, { rz: Math.PI }], [Z(0.06, 0.07, 0.42, 8), VERDE, -0.42, 0.62, 0.12, { rz: -0.8 }]];
      for (const e of occhi === 1 ? [0] : [-0.19, 0.19]) k.push([S(occhi === 1 ? 0.22 : 0.15), '#ffffff', e, 1.14, 0.3], [S(occhi === 1 ? 0.12 : 0.085), '#2b2a28', e, 1.14, 0.45]);
      F(k, { padre: q }); const mano = gruppo(q, 0.3, 0.66, 0.08); F([[Z(0.06, 0.07, 0.42, 8), VERDE, 0.14, 0.1, 0, { rz: -0.9 }], [S(0.09, 10, 8), VERDE, 0.3, 0.22, 0]], { padre: mano });   // la mano che saluta
      q.rotation.y = ry; q.scale.setScalar(s); return { g: q, mano, x, z, ry, s }; };
    const pilota = marziano(g, 0, 1.0, 0, 0, 0.72, 2);
    const telo = gruppo(padre); telo.rotation.y = 0.1;
    F([[B(1.9, 0.03, 1.25), '#ff8fa8', 0, 0.05, 0], ...[-0.72, -0.24, 0.24, 0.72].map(x => [B(0.2, 0.034, 1.25), '#fff6f0', x, 0.052, 0]), [Z(0.24, 0.24, 0.06, 18), '#ffffff', -0.35, 0.1, 0.1], [new THREE.ConeGeometry(0.17, 0.2, 3), GIALLO, -0.35, 0.2, 0.1], [B(0.36, 0.26, 0.26), '#c98a4a', 0.5, 0.2, -0.25], [S(0.13), '#e8483e', 0.25, 0.18, 0.25], [Z(0.09, 0.09, 0.3, 10), '#8ff0e4', 0.02, 0.2, -0.3]], { padre: telo, s: 1.15 });
    const fuori = [[-4.7, 0, 0.7, 0.95, 1], [-3.2, -0.8, 0.05, 0.85, 2], [-1.75 - 0.35, 0.55, -0.7, 0.8, 1]].map(([x, z, ry, s, o]) => marziano(padre, x, 0, z, ry, s, o));
    return { g, telo, pilota, fuori, luci(t) { spie.forEach((q, k) => q.mt.color.copy(q.base).multiplyScalar(Math.floor(t * 4) % 3 === k ? 1 : 0.55)); } };
  }
  // COSMO, la navetta spaziale: ala a triangolo, tre razzi in coda, e la testa dentro il casco di vetro
  function cosmo({ corpo, col, ALI, R, Y, NASO, CODA, finestrini, deriva, g }) {
    const sagoma = new THREE.Shape([[0, 0.75], [0.35, 0.25], [1.28, -0.78], [1.28, -1.02], [0, -0.92], [-1.28, -1.02], [-1.28, -0.78], [-0.35, 0.25]].map(([x, y]) => new THREE.Vector2(x, y)));
    mesh(new THREE.ExtrudeGeometry(sagoma, { depth: 0.09, bevelEnabled: false }), ALI, { padre: corpo, y: Y - 0.12, z: -0.05 }).rotation.x = Math.PI / 2;
    for (const sx of [-1, 1]) { mesh(B(0.09, 0.36, 0.5), col, { padre: corpo, x: sx * 1.28, y: Y, z: -0.92 }); mesh(B(0.62, 0.02, 0.13), '#e8483e', { padre: corpo, x: sx * 0.72, y: Y - 0.1, z: -0.78, ombra: false }); }
    const fiamme = g.userData.fiamme = gruppo(corpo, 0, 0, CODA - 0.57);
    for (const [x, y, q] of [[-0.21, Y - 0.06, 0.17], [0.21, Y - 0.06, 0.17], [0, Y + 0.24, 0.17]]) { mesh(Z(q * 0.6, q, 0.34, 16), C.scuro, { padre: corpo, x, y, z: CODA - 0.4 }).rotation.x = Math.PI / 2;
      for (const [k, c] of [[1, '#ff9a3c'], [0.55, '#ffe88a']]) mesh(new THREE.ConeGeometry(q * 0.8 * k, 0.75 * k, 14), new THREE.MeshBasicMaterial({ color: c }), { padre: fiamme, x, y, z: -0.37 * k, ombra: false, riceve: false }).rotation.x = -Math.PI / 2; }
    finestrini(4, -0.5, 0.35, Y + 0.08); const cima = deriva(0.7, 0.62, CODA - 0.12, -0.5);
    { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const q = i % 2 ? 0.075 : 0.18, t = i * 0.6283; s[i ? 'lineTo' : 'moveTo'](Math.sin(t) * q, Math.cos(t) * q); } mesh(new THREE.ExtrudeGeometry(s, { depth: 0.13, bevelEnabled: false }).translate(0, 0, -0.065), '#ffe14a', { padre: corpo, y: cima - 0.32, z: CODA - 0.18, ombra: false }).rotation.y = Math.PI / 2; }
    mesh(new THREE.TorusGeometry(R + 0.09, 0.075, 10, 36), '#f4f2fb', { padre: corpo, y: Y, z: NASO - 0.04 });
    mesh(S(R + 0.24, 32, 22), new THREE.MeshPhongMaterial({ color: '#d8f4ff', transparent: true, opacity: 0.2, shininess: 140, specular: '#ffffff', depthWrite: false }), { padre: corpo, y: Y + 0.02, z: NASO + 0.12, ombra: false }).renderOrder = 7;
    mesh(Z(0.02, 0.02, 0.42, 6), C.scuro, { padre: corpo, x: 0.3, y: Y + R + 0.36, z: NASO - 0.05 }); mesh(S(0.08, 12, 10), '#ff6f61', { padre: corpo, x: 0.3, y: Y + R + 0.6, z: NASO - 0.05 });
    return [[-0.46, -0.2, 0.15], [0.46, -0.2, 0.15], [0, NASO + 0.05, 0.13]];   // le ruote
  }

  const PAESAGGI = { luna };
  return { cosmo, calamita, disco, morbido, molla,
    paesaggio(luogo, dove) { PAESAGGI[luogo](dove); },
    svuota() { muovi = []; },
    aggiorna(dt) { if (!muovi.length) return; T += dt; for (const f of muovi) f(T, dt); } };
}
