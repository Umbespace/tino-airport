/* Tino Airport — i travestimenti e le espressioni.
   Ogni aeroplanino arriva con una faccina buffa: cappelli, occhiali, baffi, barbe,
   sopracciglia finte, nasi finti… Tutto fatto con forme semplici, come un giocattolo.
   E la faccia cambia con la pazienza: sorride, poi aspetta, si preoccupa, si arrabbia. */
import * as THREE from './vendor/three.module.js';

const MAT = {};
const mat = (col, doppio = false) => MAT[col + doppio] || (MAT[col + doppio] = new THREE.MeshLambertMaterial({ color: col, side: doppio ? THREE.DoubleSide : THREE.FrontSide }));

function pezzo(geo, col, padre, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, typeof col === 'string' ? mat(col) : col);
  m.position.set(x, y, z); m.castShadow = true; padre.add(m); return m;
}
// un gruppo appoggiato sulla faccia e girato verso fuori: x = destra, y = su, z = fuori
// (27/12: la testa è più grande; f.k fa crescere con lei tutti i pezzi, così i travestimenti restano in proporzione)
function suFaccia(f, d, r = f.R) {
  const g = new THREE.Group();
  g.position.copy(f.sulla(d[0], d[1], d[2], r)); f.corpo.add(g);
  g.lookAt(f.sulla(d[0], d[1], d[2], r + 1)); g.scale.setScalar(f.k || 1);
  return g;
}

/* ---------------- i pezzi ---------------- */
function sopracciglia(f, col, folte) {
  const out = [];
  for (const sx of [-1, 1]) {
    const g = suFaccia(f, [sx * 0.34, 0.86, 0.5], f.R + 0.012), p = new THREE.Group(); g.add(p);
    const b = pezzo(new THREE.CapsuleGeometry(folte ? 0.052 : 0.022, folte ? 0.2 : 0.11, 4, 10), col, p);
    b.rotation.z = Math.PI / 2; if (folte) b.scale.z = 0.7;
    p.userData.lato = sx; out.push(p);
  }
  return out;
}
function occhiali(f, montatura, lente) {
  for (const sx of [-1, 1]) {
    const o = suFaccia(f, [sx * 0.36, 0.62, 0.7], f.R + 0.065);
    pezzo(new THREE.TorusGeometry(0.142, 0.022, 8, 28), montatura, o);
    if (lente) {
      const l = pezzo(new THREE.CylinderGeometry(0.135, 0.135, 0.02, 28), lente, o, 0, 0, 0.012); l.rotation.x = Math.PI / 2;
      const r = pezzo(new THREE.BoxGeometry(0.06, 0.02, 0.01), '#ffffff', o, -0.035, 0.045, 0.026); r.rotation.z = 0.7;   // il riflesso
    }
  }
  const ponte = suFaccia(f, [0, 0.64, 0.72], f.R + 0.075);
  pezzo(new THREE.CylinderGeometry(0.017, 0.017, 0.08, 8), montatura, ponte).rotation.z = Math.PI / 2;
}
function monocolo(f) {
  const o = suFaccia(f, [0.36, 0.62, 0.7], f.R + 0.065);
  pezzo(new THREE.TorusGeometry(0.142, 0.022, 8, 28), '#d4a93c', o);
  const c = pezzo(new THREE.CylinderGeometry(0.009, 0.009, 0.36, 6), '#d4a93c', o, 0.13, -0.2, -0.03); c.rotation.z = 0.45;   // la catenella
}
function baffi(f, tipo, col) {
  // la bocca scende un po' e si stringe, per fare posto ai baffi
  f.boccaG.position.copy(f.sulla(0, 0.31, 0.95, f.R - 0.005)); f.boccaG.lookAt(f.sulla(0, 0.31, 0.95, 2)); f.boccaScala = 0.85;
  const g = suFaccia(f, [0, 0.43, 0.9], f.R + 0.03);
  for (const sx of [-1, 1]) {
    if (tipo === 'manubrio') {
      const l = pezzo(new THREE.CapsuleGeometry(0.042, 0.12, 4, 10), col, g, sx * 0.085, -0.01, 0); l.rotation.z = Math.PI / 2 - sx * 0.3;
      const p = pezzo(new THREE.CapsuleGeometry(0.024, 0.05, 4, 8), col, g, sx * 0.195, -0.005, 0); p.rotation.z = Math.PI / 2 + sx * 0.75;
    } else if (tipo === 'baffoni') {
      const l = pezzo(new THREE.SphereGeometry(0.1, 14, 10), col, g, sx * 0.095, -0.03, 0); l.scale.set(1.35, 0.62, 0.6); l.rotation.z = -sx * 0.4;
    } else {
      const l = pezzo(new THREE.SphereGeometry(0.05, 12, 8), col, g, sx * 0.055, 0, 0); l.scale.set(1.5, 0.62, 0.6); l.rotation.z = -sx * 0.25;
    }
  }
}
function barba(f, tipo, col) {
  if (tipo === 'pizzetto') {   // sotto l'elica, come un mento a punta
    const p = pezzo(new THREE.SphereGeometry(0.075, 12, 10), col, suFaccia(f, [0, -0.24, 0.97], f.R + 0.02)); p.scale.set(0.85, 1.3, 0.6);
    return;
  }
  const ciuffi = [[-0.68, 0.16, 0.72], [0.68, 0.16, 0.72], [-0.56, -0.06, 0.83], [0.56, -0.06, 0.83], [-0.33, -0.28, 0.9], [0.33, -0.28, 0.9],
    [0, -0.4, 0.92], [-0.8, -0.06, 0.6], [0.8, -0.06, 0.6], [-0.18, -0.54, 0.82], [0.18, -0.54, 0.82], [0, -0.68, 0.73]];
  ciuffi.forEach((d, i) => { const s = pezzo(new THREE.SphereGeometry(0.12 + (i % 3) * 0.015, 12, 10), col, suFaccia(f, d, f.R + 0.02)); s.scale.z = 0.7; });
}
function naso(f) { pezzo(new THREE.SphereGeometry(0.072, 14, 10), '#f19b7a', suFaccia(f, [0, 0.56, 0.83], f.R + 0.04)); }
// (25/12, a tarda sera) la benda del pirata sull'occhio destro, col laccio che sale sulla testa e va dietro, dall'altra parte
function benda(f) {
  if (f.occhiF) f.occhiF[1].o.visible = false;   // l'occhio sotto la benda non serve (e non sbuca)
  const o = suFaccia(f, [0.36, 0.62, 0.7], f.R + 0.03);
  const b = pezzo(new THREE.CylinderGeometry(0.14, 0.14, 0.03, 24), '#2b2a28', o); b.rotation.x = Math.PI / 2; b.scale.set(1, 1.1, 0.85);
  // il laccio: un arco sulla testa, da dove sta la benda fin dietro a sinistra
  const e = new THREE.Vector3(0.36, 0.62, 0.7).normalize(), d = new THREE.Vector3(-0.55, 0.7, -0.45).normalize();
  const n = new THREE.Vector3().crossVectors(e, d).normalize(), y = new THREE.Vector3().crossVectors(n, e);
  const arco = new THREE.Mesh(new THREE.TorusGeometry(f.R + 0.012, 0.016 * (f.k || 1), 6, 40, e.angleTo(d)), new THREE.MeshLambertMaterial({ color: '#2b2a28' }));
  arco.matrixAutoUpdate = false; arco.matrix.makeBasis(e, y, n).setPosition(f.sulla(0, 0, 1, 0)); f.corpo.add(arco);
}
function lentiggini(f) {
  for (const sx of [-1, 1]) {
    const g = suFaccia(f, [sx * 0.64, 0.3, 0.72], f.R + 0.012);
    for (const [x, y] of [[-0.05, 0.015], [0, -0.025], [0.05, 0.015]]) pezzo(new THREE.SphereGeometry(0.016, 6, 5), '#b8714a', g, x, y, 0);
  }
}
function sciarpa(f, col) {
  pezzo(new THREE.TorusGeometry(f.R + 0.03, 0.045, 8, 24, Math.PI), col, f.corpo, 0, f.Y, f.NASO - 0.14);   // passa sopra, da un lato all'altro
  const perno = new THREE.Group(); perno.position.set(-(f.R + 0.06), f.Y + 0.16, f.NASO - 0.2); f.corpo.add(perno);
  pezzo(new THREE.BoxGeometry(0.03, 0.13, 0.5), col, perno, 0, 0, -0.25);
  pezzo(new THREE.BoxGeometry(0.032, 0.13, 0.06), '#ffffff', perno, 0, 0, -0.52);
  return (dt, t, vola) => {   // a terra pende un po', in volo sventola
    const x = vola ? -0.05 + Math.sin(t * 13) * 0.08 : -0.22 + Math.sin(t * 1.5) * 0.03;
    perno.rotation.x += (x - perno.rotation.x) * Math.min(1, dt * 6);
    perno.rotation.y = vola ? 0.3 + Math.sin(t * 9) * 0.22 : 0.12;
  };
}

/* ---------------- i cappelli: in cima alla testa, un po' indietro ---------------- */
function cappello(f, tipo, col) {
  const t = new THREE.Group(); t.position.copy(f.sulla(0, 1, -0.2, f.R - 0.025)); t.rotation.x = -0.12; t.scale.setScalar(f.k || 1); f.corpo.add(t);
  const cil = (rt, rb, h, c, y, x = 0, z = 0) => pezzo(new THREE.CylinderGeometry(rt, rb, h, 28), c, t, x, y, z);
  const cupola = (r, c, y, sx = 1, sy = 1, sz = 1, quanto = 0.5) => { const m = pezzo(new THREE.SphereGeometry(r, 22, 12, 0, Math.PI * 2, 0, Math.PI * quanto), c, t, 0, y, 0); m.scale.set(sx, sy, sz); return m; };
  switch (tipo) {
    case 'cilindro':
      cil(0.3, 0.3, 0.03, '#2b2a28', 0.02); cil(0.19, 0.2, 0.4, '#2b2a28', 0.22); cil(0.203, 0.203, 0.07, '#c8414f', 0.07);
      return { alto: 0.43 };
    case 'bombetta':
      cil(0.29, 0.29, 0.03, '#4a3a2e', 0.02); cupola(0.2, '#4a3a2e', 0.03, 1, 1.1, 1); cil(0.203, 0.203, 0.06, '#2b2a28', 0.06);
      return { alto: 0.26 };
    case 'contrario': {   // il cappellino da baseball girato al contrario
      cupola(0.26, col, -0.02, 1, 0.78, 1.05);
      const v = pezzo(new THREE.BoxGeometry(0.3, 0.022, 0.2), col, t, 0, 0, -0.3); v.rotation.x = 0.12;
      pezzo(new THREE.SphereGeometry(0.03, 8, 6), col, t, 0, 0.18, 0);
      return { alto: 0.2 };
    }
    case 'basco': {
      const b = pezzo(new THREE.SphereGeometry(0.27, 22, 12), col, t, 0.04, 0.06, 0); b.scale.set(1, 0.3, 1); b.rotation.z = -0.3;
      pezzo(new THREE.CylinderGeometry(0.014, 0.014, 0.08, 6), col, t, 0.02, 0.15, 0);
      return { alto: 0.17 };
    }
    case 'cuffia': {   // la cuffia di cuoio con gli occhialoni sulla fronte
      const c = cupola(0.31, '#8a5a3c', -0.06, 1.03, 0.8, 1.05, 0.56); c.position.z = -0.02;
      const o = new THREE.Group(); o.position.set(0, 0.07, 0.22); o.rotation.x = -0.75; t.add(o);
      for (const sx of [-1, 1]) {
        pezzo(new THREE.TorusGeometry(0.075, 0.024, 8, 20), '#c9a24a', o, sx * 0.09, 0, 0);
        pezzo(new THREE.CylinderGeometry(0.07, 0.07, 0.02, 20), '#86cdd3', o, sx * 0.09, 0, 0).rotation.x = Math.PI / 2;
      }
      return { alto: 0.22 };
    }
    case 'cono': {   // il cappellino della festa
      const g = new THREE.Group(); g.rotation.z = 0.18; t.add(g);
      pezzo(new THREE.ConeGeometry(0.15, 0.44, 22), col, g, 0, 0.22, 0);
      pezzo(new THREE.SphereGeometry(0.065, 12, 10), '#ffe28a', g, 0, 0.46, 0);
      for (const y of [0.1, 0.24]) pezzo(new THREE.TorusGeometry(0.15 * (1 - y / 0.44) + 0.004, 0.014, 6, 22), '#ffffff', g, 0, y, 0).rotation.x = Math.PI / 2;
      return { alto: 0.52 };
    }
    case 'cowboy': {
      const g = new THREE.Group(); g.rotation.x = -0.32; t.add(g);   // spinto indietro sulla testa
      pezzo(new THREE.CylinderGeometry(0.42, 0.42, 0.025, 32), '#c99a62', g, 0, 0.02, 0);
      pezzo(new THREE.CylinderGeometry(0.16, 0.2, 0.26, 24), '#c99a62', g, 0, 0.15, 0);
      pezzo(new THREE.CylinderGeometry(0.203, 0.203, 0.05, 24), '#5a3e28', g, 0, 0.05, 0);
      for (const sx of [-1, 1]) { const a = pezzo(new THREE.BoxGeometry(0.15, 0.025, 0.52), '#c99a62', g, sx * 0.38, 0.07, 0); a.rotation.z = sx * 0.6; }
      return { alto: 0.32 };
    }
    case 'capitano':
      cil(0.215, 0.215, 0.08, '#26355c', 0.05); cil(0.28, 0.22, 0.1, '#f6f3ec', 0.14);
      pezzo(new THREE.BoxGeometry(0.28, 0.02, 0.13), '#2b2a28', t, 0, 0.02, 0.24).rotation.x = 0.35;
      pezzo(new THREE.BoxGeometry(0.08, 0.05, 0.02), '#e8b93a', t, 0, 0.06, 0.218);
      return { alto: 0.2 };
    case 'corona': {
      pezzo(new THREE.CylinderGeometry(0.25, 0.22, 0.16, 14, 1, true), mat('#f0c03c', true), t, 0, 0.1, 0);
      for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; pezzo(new THREE.ConeGeometry(0.06, 0.18, 6), '#f0c03c', t, Math.sin(a) * 0.245, 0.26, Math.cos(a) * 0.245); }
      ['#d9304f', '#3d7cc9', '#3a9c74'].forEach((c, i) => { const a = (i - 1) * 0.55; pezzo(new THREE.SphereGeometry(0.042, 10, 8), c, t, Math.sin(a) * 0.245, 0.1, Math.cos(a) * 0.245); });
      return { alto: 0.36 };
    }
    case 'elica': {   // il cappellino con l'elica: gira!
      cupola(0.25, '#e0606f', -0.02, 1, 0.8, 1);
      pezzo(new THREE.TorusGeometry(0.25, 0.022, 6, 28), '#3d7cc9', t, 0, -0.01, 0).rotation.x = Math.PI / 2;
      pezzo(new THREE.CylinderGeometry(0.014, 0.014, 0.12, 6), '#8a857c', t, 0, 0.24, 0);
      const e = new THREE.Group(); e.position.y = 0.31; t.add(e);
      pezzo(new THREE.BoxGeometry(0.42, 0.016, 0.07), '#f4c542', e); pezzo(new THREE.SphereGeometry(0.03, 8, 6), '#3d7cc9', e);
      return { alto: 0.33, anima: (dt, tt, vola) => { e.rotation.y += dt * (vola ? 28 : 5); } };
    }
    // (25/12, a tarda sera) i cappelli dei travestimenti nuovi, da comprare nel negozio
    case 'natale': {   // il cappello di Babbo Natale: rosso, col bordo di pelliccia e la punta che ricade di lato col pompon
      pezzo(new THREE.TorusGeometry(0.235, 0.062, 10, 28), '#f6f3ec', t, 0, 0.03, 0).rotation.x = Math.PI / 2;
      pezzo(new THREE.CylinderGeometry(0.125, 0.235, 0.26, 24), '#d9304f', t, 0, 0.16, 0);
      const p = new THREE.Group(); p.position.set(0, 0.28, 0); p.rotation.z = -1.0; t.add(p);
      pezzo(new THREE.SphereGeometry(0.125, 16, 12), '#d9304f', p);
      pezzo(new THREE.ConeGeometry(0.12, 0.3, 20), '#d9304f', p, 0, 0.15, 0);
      pezzo(new THREE.SphereGeometry(0.078, 12, 10), '#f6f3ec', p, 0, 0.31, 0);
      return { alto: 0.4 };
    }
    case 'bandana': {   // la bandana del pirata coi pallini bianchi, annodata dietro
      cupola(0.265, col, -0.03, 1.02, 0.72, 1.05);
      for (const [th, ph] of [[0.35, 0.4], [0.5, 2.0], [0.45, 3.6], [0.4, 5.2], [0.95, 0.9], [1.0, 2.5], [0.95, 4.1], [1.0, 5.7], [1.2, 1.6], [1.2, 4.8]]) {
        const r = 0.272;
        pezzo(new THREE.SphereGeometry(0.026, 8, 6), '#ffffff', t, Math.sin(th) * Math.sin(ph) * r * 1.02, -0.03 + Math.cos(th) * r * 0.72, Math.sin(th) * Math.cos(ph) * r * 1.05);
      }
      pezzo(new THREE.SphereGeometry(0.055, 10, 8), col, t, 0, 0.04, -0.27);   // il nodo
      for (const sx of [-1, 1]) { const c = pezzo(new THREE.BoxGeometry(0.06, 0.2, 0.025), col, t, sx * 0.05, -0.06, -0.3); c.rotation.z = sx * 0.35; c.rotation.x = -0.3; }
      return { alto: 0.2 };
    }
    case 'cuoco': {   // il cappello da cuoco: la fascia e il gonfio sopra
      cil(0.19, 0.2, 0.26, '#fbfaf6', 0.13);
      pezzo(new THREE.TorusGeometry(0.2, 0.012, 6, 28), '#ddd6c8', t, 0, 0.02, 0).rotation.x = Math.PI / 2;
      for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; pezzo(new THREE.SphereGeometry(0.12, 14, 10), '#fbfaf6', t, Math.sin(a) * 0.13, 0.32, Math.cos(a) * 0.13); }
      pezzo(new THREE.SphereGeometry(0.15, 14, 10), '#fbfaf6', t, 0, 0.38, 0);
      return { alto: 0.53 };
    }
    case 'mago': {   // il cappello a punta del mago, blu con le stelle d'oro
      cil(0.36, 0.36, 0.025, '#3b4aa0', 0.02);
      const g = new THREE.Group(); g.rotation.set(-0.12, 0, 0.14); t.add(g);
      pezzo(new THREE.ConeGeometry(0.2, 0.62, 24), '#3b4aa0', g, 0, 0.33, 0);
      for (const [y, a, k] of [[0.14, 0.5, 1], [0.27, -0.7, 0.85], [0.4, 0.2, 0.7], [0.2, 2.3, 0.9], [0.33, 1.4, 0.75]]) {
        const r = 0.2 * (1 - (y - 0.02) / 0.62) + 0.012;
        pezzo(new THREE.OctahedronGeometry(0.045 * k), '#ffd84d', g, Math.sin(a) * r, y, Math.cos(a) * r);
      }
      return { alto: 0.66 };
    }
    case 'vichingo': {   // l'elmo del vichingo, con le corna
      cupola(0.265, '#a9adb3', -0.03, 1, 0.86, 1);
      pezzo(new THREE.TorusGeometry(0.266, 0.032, 8, 28), '#8a5a3c', t, 0, -0.01, 0).rotation.x = Math.PI / 2;
      for (const sx of [-1, 1]) {
        const c = new THREE.Group(); c.position.set(sx * 0.21, 0.07, 0); c.rotation.z = -sx * 0.95; t.add(c);
        pezzo(new THREE.ConeGeometry(0.06, 0.3, 14), '#f3ead6', c, 0, 0.15, 0);
      }
      return { alto: 0.32 };
    }
    case 'casco': {   // il casco dell'esploratrice, con la tesa e la fascia
      cil(0.37, 0.34, 0.03, '#d9c39a', 0.02);
      cupola(0.25, '#d9c39a', 0.02, 1, 0.95, 1.05);
      cil(0.255, 0.255, 0.05, '#6b4f3a', 0.05);
      pezzo(new THREE.SphereGeometry(0.03, 8, 6), '#d9c39a', t, 0, 0.26, 0);
      return { alto: 0.28 };
    }
    case 'fiocco': {
      const g = new THREE.Group(); g.position.set(0.14, 0.07, 0.04); g.rotation.z = -0.3; t.add(g);
      pezzo(new THREE.SphereGeometry(0.055, 12, 10), '#e0606f', g);
      for (const sx of [-1, 1]) { const l = pezzo(new THREE.ConeGeometry(0.1, 0.2, 18), '#e0606f', g, sx * 0.11, 0, 0); l.rotation.z = sx * Math.PI / 2; l.scale.z = 0.6; }
      return { alto: 0.2 };
    }
  }
  return { alto: 0 };
}

/* ---------------- i personaggi travestiti ---------------- */
export const TRAVESTIMENTI = [
  { nome: 'Il conte', detto: 'col cilindro e il monocolo', nomeEn: "The count", dettoEn: "with a top hat and a monocle", pezzi: { cappello: 'cilindro', occhi: 'monocolo', baffi: 'manubrio', pelo: '#3a2c24' } },
  { nome: "L'aviatore", detto: 'con la cuffia da aviatore', nomeEn: "The aviator", dettoEn: "with an aviator cap", pezzi: { cappello: 'cuffia', sciarpa: '#e0606f' } },
  { nome: 'Il nonno', detto: 'con la barba bianca', nomeEn: "Grandpa", dettoEn: "with a white beard", pezzi: { cappello: 'bombetta', occhi: 'tondi', barba: 'piena', sopracciglia: true, pelo: '#f3f0ea' } },
  { nome: 'In incognito', detto: 'in incognito, con naso e baffi finti', nomeEn: "Incognito", dettoEn: "disguised with a fake nose and moustache", pezzi: { occhi: 'tondi', naso: true, baffi: 'baffoni', sopracciglia: true, pelo: '#2b2a28' } },
  { nome: 'Il cowboy', detto: 'col cappello da cowboy', nomeEn: "The cowboy", dettoEn: "with a cowboy hat", pezzi: { cappello: 'cowboy', baffi: 'baffoni', pelo: '#8a5a3c' } },
  { nome: 'Il festaiolo', detto: 'pronto per la festa', nomeEn: "The party animal", dettoEn: "ready to party", pezzi: { cappello: 'cono', colore: '#ef7fb1', occhi: 'tondi', montatura: '#3d7cc9', lentiggini: true } },
  { nome: 'Il capitano', detto: 'col berretto da capitano', nomeEn: "The captain", dettoEn: "with a captain's cap", pezzi: { cappello: 'capitano', barba: 'piena', pelo: '#f3f0ea' } },
  { nome: 'Il re', detto: 'con la corona', nomeEn: "The king", dettoEn: "with a crown", pezzi: { cappello: 'corona', baffi: 'manubrio', pelo: '#c97a3c' } },
  { nome: 'Il bimbo', detto: 'col cappellino a elica', nomeEn: "The kid", dettoEn: "with a propeller beanie", pezzi: { cappello: 'elica', lentiggini: true } },
  { nome: 'Il pittore', detto: 'col basco', nomeEn: "The painter", dettoEn: "with a beret", pezzi: { cappello: 'basco', colore: '#c8414f', baffi: 'baffetti', barba: 'pizzetto', pelo: '#2b2a28' } },
  { nome: 'La diva', detto: 'con gli occhiali da sole e il fiocco', nomeEn: "The diva", dettoEn: "with sunglasses and a bow", pezzi: { cappello: 'fiocco', occhi: 'sole', montatura: '#ffffff', rossetto: true } },
  { nome: 'Lo sportivo', detto: 'col cappellino al contrario', nomeEn: "The sporty one", dettoEn: "with a backwards cap", pezzi: { cappello: 'contrario', colore: '#3d7cc9', occhi: 'sole' } },
  // (25/12, a tarda sera) i travestimenti da collezione: arrivano solo dopo averli comprati nel negozio (id: come si ricordano)
  { id: 'natale', prezzo: 120, nome: 'Babbo Natale', detto: 'col cappello rosso e la barba bianca', nomeEn: 'Father Christmas', dettoEn: 'with a red hat and a white beard',
    uno: 'il travestimento da Babbo Natale', unoEn: 'the Father Christmas costume', pezzi: { cappello: 'natale', occhi: 'tondi', montatura: '#d4a93c', barba: 'piena', sopracciglia: true, pelo: '#f6f3ec' } },
  { id: 'pirata', prezzo: 120, nome: 'Il pirata', detto: 'con la bandana e la benda', nomeEn: 'The pirate', dettoEn: 'with a bandana and an eye patch',
    uno: 'il travestimento da pirata', unoEn: 'the pirate costume', pezzi: { cappello: 'bandana', colore: '#c8414f', benda: true, baffi: 'baffoni', pelo: '#2b2a28' } },
  { id: 'cuoco', prezzo: 120, nome: 'Il cuoco', detto: 'col cappello da cuoco', nomeEn: 'The chef', dettoEn: "with a chef's hat",
    uno: 'il travestimento da cuoco', unoEn: 'the chef costume', pezzi: { cappello: 'cuoco', baffi: 'manubrio', pelo: '#3a2c24' } },
  { id: 'mago', prezzo: 150, nome: 'Il mago', detto: 'col cappello a punta e le stelle', nomeEn: 'The wizard', dettoEn: 'with a pointed hat and stars',
    uno: 'il travestimento da mago', unoEn: 'the wizard costume', pezzi: { cappello: 'mago', barba: 'piena', sopracciglia: true, pelo: '#d9d4cc' } },
  { id: 'vichingo', prezzo: 150, nome: 'Il vichingo', detto: "con l'elmo con le corna", nomeEn: 'The Viking', dettoEn: 'with a horned helmet',
    uno: 'il travestimento da vichingo', unoEn: 'the Viking costume', pezzi: { cappello: 'vichingo', barba: 'piena', baffi: 'baffoni', sopracciglia: true, pelo: '#d0742f' } },
  { id: 'esploratrice', prezzo: 150, nome: "L'esploratrice", detto: 'col casco da esploratrice', nomeEn: 'The explorer', dettoEn: 'with a pith helmet',
    uno: "il travestimento da esploratrice", unoEn: 'the explorer costume', pezzi: { cappello: 'casco', occhi: 'tondi', montatura: '#8a5a3c', lentiggini: true, rossetto: true } },
];
let ultimo = -1;
// a caso, mai lo stesso due volte di fila; ok(t): quelli che possono arrivare (i travestimenti da collezione solo se comprati)
export function scegliTravestimento(caso, ok = () => true) {
  const tra = TRAVESTIMENTI.map((t, i) => i).filter(i => ok(TRAVESTIMENTI[i]));
  let i; do { i = tra[Math.floor(caso() * tra.length)]; } while (i === ultimo && tra.length > 1);
  ultimo = i; return TRAVESTIMENTI[i];
}

// veste la faccia f (preparata da creaAereo) con il travestimento t; da chiamare prima di ingrandire l'aereo
export function vesti(f, t) {
  const p = t.pezzi, out = { alto: 0, anime: [] };
  f.boccaScala = 1;
  if (f.anima) out.anime.push(f.anima);   // gli occhi che si muovono (gioco.js, creaAereo)
  if (p.cappello) { const c = cappello(f, p.cappello, p.colore); out.alto = c.alto * (f.k || 1); if (c.anima) out.anime.push(c.anima); }
  if (p.occhi === 'tondi') occhiali(f, p.montatura || '#2b2a28', null);
  if (p.occhi === 'sole') occhiali(f, p.montatura || '#2b2a28', '#2b2a28');
  if (p.occhi === 'monocolo') monocolo(f);
  if (p.baffi) baffi(f, p.baffi, p.pelo);
  if (p.barba) barba(f, p.barba, p.pelo);
  if (p.naso) naso(f);
  if (p.benda) benda(f);
  if (p.lentiggini) lentiggini(f);
  if (p.rossetto) f.bocca.material = mat('#d63a55');
  if (p.sciarpa) out.anime.push(sciarpa(f, p.sciarpa));
  // sopracciglia: si vedono sempre (dal 27/12, per una faccia più espressiva); quelle finte sono folte e del colore del pelo
  out.sopracciglia = sopracciglia(f, p.sopracciglia ? p.pelo : '#2b2a28', !!p.sopracciglia);
  out.folte = !!p.sopracciglia;
  return out;
}

/* ---------------- l'umore sulla faccia ---------------- */
const ROSA = new THREE.Color('#f29bae'), ROSSO = new THREE.Color('#e5404f');
const BOCCA = {   // [giro, larghezza, altezza, spostamento in giù] (felice: si apre, vedi boccaAperta)
  felice: [Math.PI, 1.2, 1.3, 0], contento: [Math.PI, 1.15, 1.1, 0], aspetta: [Math.PI, 0.8, 0.45, 0],
  impaziente: [Math.PI, 0.78, 0.1, -0.03], arrabbiato: [0, 0.95, 0.85, -0.1]
};
// (27/12) la faccia più espressiva: felice → occhi chiusi a mezzaluna e bocca aperta che ride; contento → sopracciglia su e
// sorriso largo; aspetta → sorriso piccolo e gli occhi che guardano in giro; impaziente → occhi spalancati, pupille piccole,
// sopracciglia preoccupate e la gocciolina di sudore; arrabbiato → palpebre giù di traverso, sopracciglia a V, broncio, guance rosse
export function mettiUmore(f, v, umore) {
  const [giro, lx, ly, dy] = BOCCA[umore], s = f.boccaScala || 1;
  f.bocca.rotation.z = giro; f.bocca.scale.set(lx * s, ly * s, 1); f.bocca.position.y = dy * s;
  const preoccupato = umore === 'impaziente', arrabbiato = umore === 'arrabbiato', felice = umore === 'felice', contento = umore === 'contento';
  f.umore = umore;
  if (f.boccaAperta) { f.boccaAperta.visible = felice; f.bocca.visible = !felice; f.boccaAperta.scale.setScalar(s); }
  if (f.occhiF) for (const e of f.occhiF) {
    e.aperto.visible = !felice; e.chiuso.visible = felice;
    e.bianco.scale.set(preoccupato ? 1.1 : 1, preoccupato ? 1.32 : 1.18, 0.42);
    e.pupilla.scale.setScalar(preoccupato ? 0.72 : arrabbiato ? 0.86 : 1);
    e.palpebra.visible = arrabbiato; e.palpebra.rotation.z = e.lato * 0.42; e.palpebra.position.y = -0.012;
  }
  if (f.goccia) f.goccia.visible = preoccupato;
  for (const p of v.sopracciglia) {
    p.visible = true;
    const l = p.userData.lato;
    // -0.42 compensa la curva della testa vista dall'alto: così da contente sono dritte
    p.rotation.z = -l * 0.42 + (preoccupato ? -l * 0.34 : arrabbiato ? l * 0.55 : contento || felice ? -l * 0.1 : 0);
    p.position.y = preoccupato ? 0.03 : arrabbiato ? -0.02 : contento || felice ? 0.022 : 0;
  }
  f.guance.color.copy(ROSA).lerp(ROSSO, arrabbiato ? 1 : preoccupato ? 0.35 : 0);
}
