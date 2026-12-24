// Un modello per ogni rifugio, ricostruito guardando le sue foto pubbliche su Google Maps.
// Forme nostre: nessuna immagine è copiata dentro l'app. Il davanti è verso +z, il piano di calpestio a y≈0,57.
import * as THREE from 'three'
import { caso, cantiere, tetto, finestra, persona, tavolo, sciPiantati, terrazza, tronchi, scritta } from './rifugio.js'

const cil = (r1, r2, h, n = 12, aperto = false) => new THREE.CylinderGeometry(r1, r2, h, n, 1, aperto)

/** Ombrellone aperto o legato stretto, come si vedono d'inverno sulle terrazze. */
function parasole(C, M, x, z, aperto = true, m = M.crema, r = 1.5) {
  C.metti(cil(0.04, 0.04, 2.4, 8), M.telaio, x, 1.75, z)
  if (aperto) C.metti(new THREE.ConeGeometry(r, 0.55, 8, 1, true), m, x, 3.0, z)
  else { C.metti(new THREE.ConeGeometry(0.24, 1.55, 8), m, x, 2.45, z); C.metti(new THREE.ConeGeometry(0.12, 0.3, 8), m, x, 1.6, z, Math.PI) }
}
/** Balcone di legno con le colonnine e, se serve, le cassette con rami d'abete e palline rosse. */
function balcone(C, M, x, y, z, w, prof, asse, addobbi = false) {
  C.scatola(w, 0.14, prof, M.scuro, x, y, z + prof / 2)
  for (let px = x - w / 2 + 0.08; px <= x + w / 2; px += 0.19) C.scatola(0.12, 0.84, 0.045, asse, px, y + 0.49, z + prof - 0.04)
  C.scatola(w, 0.09, 0.14, asse, x, y + 0.95, z + prof - 0.04)
  for (const l of [-1, 1]) C.scatola(0.09, 0.95, prof, asse, x + l * w / 2, y + 0.5, z + prof / 2)
  if (addobbi) for (let px = x - w / 2 + 0.2; px < x + w / 2; px += 0.27) { C.metti(new THREE.IcosahedronGeometry(0.17, 0), M.abete, px, y + 0.98, z + prof + 0.04); if (caso(px * 7 + y) > 0.6) C.metti(new THREE.IcosahedronGeometry(0.055, 0), M.rosso, px, y + 1.02, z + prof + 0.2) }
}
/** Staccionata di pali e due stanghe. */
function recinto(C, M, x0, x1, z, y = 0, m = M.vecchio) {
  const n = Math.max(1, Math.round((x1 - x0) / 1.5))
  for (let i = 0; i <= n; i++) C.scatola(0.13, 1.1, 0.13, m, x0 + (x1 - x0) * i / n, y + 0.55, z)
  for (const h of [0.55, 0.95]) C.trave([x0, y + h, z], [x1, y + h + 0.03, z], 0.08, m)
}
/** Asta con la bandiera del Tirolo: bianca sopra, rossa sotto. */
function bandiera(C, M, x, z, h = 7) {
  C.metti(cil(0.05, 0.07, h, 10), M.telaio, x, h / 2, z)
  C.scatola(1.3, 0.42, 0.025, M.bianco, x + 0.7, h - 0.3, z); C.scatola(1.3, 0.42, 0.025, M.rosso, x + 0.7, h - 0.72, z)
}
/** Tavoli con la gente seduta. */
function tavolate(C, M, posti, seme, panche = M, pieno = 0.3) {
  let k = seme
  for (const [x, z] of posti) {
    tavolo(C, panche, x, 0.57, z, k)
    for (const [dx, d] of [[-0.5, -0.66], [0.4, -0.66], [-0.2, 0.66], [0.55, 0.66]]) if (caso(k++ * 4.3) > pieno) persona(C, M, x + dx, 0.55, z + d, k, true, d < 0 ? 0 : Math.PI)
  }
}
const inPiedi = (C, M, lista, seme) => lista.forEach(([x, z, giro, y = -0.1], i) => persona(C, M, x, y, z, seme + i, false, giro))
function camino(C, M, x, y, z) { C.scatola(0.75, 1.6, 0.75, M.pietra, x, y, z); C.scatola(1, 0.14, 1, M.ferro, x, y + 0.86, z); C.scatola(0.95, 0.2, 0.95, M.neve, x, y + 1.02, z, 0, 0, 0, 0.09) }
function porta(C, M, x, z, w = 1.15, h = 2.15, m = M.vecchio) { C.scatola(w + 0.24, h + 0.14, 0.1, M.scuro, x, 0.57 + h / 2, z); C.scatola(w, h, 0.14, m, x, 0.57 + h / 2 - 0.04, z + 0.02); C.scatola(0.06, 0.24, 0.08, M.ferro, x + w * 0.33, 0.57 + h / 2, z + 0.12) }
/** Arco sopra porte e finestre: mezzo disco appoggiato al muro. */
function arco(C, M, x, y, z, r, m = M.vetro) { C.metti(new THREE.CircleGeometry(r + 0.1, 20, 0, Math.PI), M.telaio, x, y, z); C.metti(new THREE.CircleGeometry(r, 20, 0, Math.PI), m, x, y, z + 0.012) }

/** Flecknerhütte: casa di legno ingrigito, frontone di scandole con la tavola intagliata, veranda bassa a vetri sul davanti. */
function fleckner(M) {
  const C = cantiere(); C.manto = M.ardesia
  C.scatola(10.8, 3.6, 7, M.pietra, 0, -1.2, -0.8); C.scatola(10, 4.2, 6.6, M.grigio, 0, 2.7, -0.8)
  tetto(C, M, { lungo: 7.6, mezzo: 5.6, alzata: 2.2, y: 4.8, z: -0.8, giro: Math.PI / 2, timpano: M.scandoleGrigie, seme: 12 })
  for (const x of [-3.2, -1.1, 1.1, 3.2]) finestra(C, M, x, 3.95, 2.52, 0.7, 0.75, false)
  // la veranda davanti
  C.scatola(8.2, 2.35, 1.8, M.grigio, 0, 1.75, 3.4); C.scatola(8.7, 0.12, 2.4, M.ardesia, 0, 3.05, 3.55, 0.14); C.scatola(8.6, 0.16, 2.2, M.neve, 0, 3.19, 3.52, 0.14, 0, 0, 0.07)
  for (const [x, w] of [[-2.7, 2.2], [2.4, 1.4], [3.55, 0.6]]) finestra(C, M, x, 2.0, 4.32, w, 1.05, false)
  C.scatola(1.2, 2.15, 0.06, M.buio, 0, 1.65, 4.31); C.scatola(0.08, 2.15, 1.05, M.grigio, 0.68, 1.65, 4.85)
  C.scatola(0.72, 1.05, 0.07, M.ferro, 1.35, 1.12, 5.05, -0.14); C.scatola(0.62, 0.16, 0.02, M.verde, 1.35, 1.5, 5.04, -0.14); for (let i = 0; i < 4; i++) C.scatola(0.5 - 0.06 * (i % 2), 0.035, 0.02, M.bianco, 1.35, 1.27 - i * 0.14, 5.08 + i * 0.02, -0.14)
  C.scatola(0.24, 0.32, 0.2, M.vetro, -0.95, 2.7, 4.45); C.scatola(0.32, 0.07, 0.26, M.ferro, -0.95, 2.9, 4.45)
  camino(C, M, -2.8, 6.4, -1.6); camino(C, M, 2.4, 6.6, -2.4)
  // lastre di pietra e steccato
  C.scatola(13.4, 0.3, 4.2, M.pietra, 0, 0.42, 6.4); C.scatola(13.4, 2.4, 0.4, M.pietra, 0, -0.9, 8.3); recinto(C, M, -6.6, 6.6, 8.35, 0.57)
  tavolate(C, M, [[-4.2, 6.4], [4.2, 6.2]], 61)
  inPiedi(C, M, [[-1.6, 7.3, 2.6, 0.55], [-1, 7.6, -2.2, 0.55], [2.2, 9.7, 3]], 71)
  bandiera(C, M, 6.4, 5.2, 7.6); sciPiantati(C, M, -5.8, -0.05, 9.4, 9, 0.38, 131)
  const R = C.chiudi(); scritta(R, 'Flecknerhütte', 3.4, 0, 5.55, 2.4, { fondo: '#8d7a62', colore: '#1f140a', tavola: true, serif: true })
  return R
}

/** Ratschingser Stub'n: chalet col grande frontone, balcone addobbato con l'insegna bianca a lettere rosse, ombrelloni. */
function stubn(M) {
  const C = cantiere()
  C.scatola(11, 3, 7.6, M.pietra, 0, -0.9, 0); C.scatola(10.4, 2.5, 7, M.intonaco, 0, 1.85, 0); C.scatola(10.4, 2, 7, M.legno, 0, 4.1, 0)
  tetto(C, M, { lungo: 8.6, mezzo: 6.2, alzata: 2.5, y: 5.1, giro: Math.PI / 2, timpano: M.chiaro, seme: 14 })
  balcone(C, M, 0, 3.12, 3.5, 10.8, 1.0, M.chiaro, true)
  for (const x of [-3.6, -1.2, 1.2, 3.6]) finestra(C, M, x, 4.2, 3.52, 0.85, 0.95, false)
  finestra(C, M, 0, 5.85, 3.6, 0.85, 0.65, false)
  for (const x of [-3.7, -1.5, 3.7]) { finestra(C, M, x, 1.75, 3.52, 1.2, 1.0, false); arco(C, M, x, 2.3, 3.6, 0.6) }
  porta(C, M, 1.2, 3.52)
  for (const x of [-5.1, -2.6, 2.6, 5.1]) C.trave([x, 0.57, 4.42], [x, 3.1, 4.42], 0.22, M.scuro)
  terrazza(C, M, -6.6, 6.6, 3.6, 9, M.chiaro)
  // tavolini tondi con le sedie di vimini
  let k = 81
  for (const [x, z] of [[-4.6, 5.8], [-1.6, 7.4], [1.8, 5.8], [4.8, 7.4]]) {
    C.metti(cil(0.5, 0.5, 0.05, 18), M.bianco, x, 1.32, z); C.metti(cil(0.05, 0.08, 0.75, 8), M.ferro, x, 0.94, z)
    for (const a of [0.4, 2.5, 4.6]) { const sx = x + Math.sin(a) * 0.82, sz = z + Math.cos(a) * 0.82; C.scatola(0.5, 0.42, 0.5, M.vimini, sx, 0.79, sz, 0, a); C.scatola(0.52, 0.52, 0.09, M.vimini, sx + Math.sin(a) * 0.25, 1.22, sz + Math.cos(a) * 0.25, 0, a); if (caso(k++ * 3.3) > 0.45) persona(C, M, sx, 0.55, sz, k, true, a + Math.PI) }
  }
  parasole(C, M, -3.1, 6.6); parasole(C, M, 3.4, 6.6); parasole(C, M, 0, 8.1, false)
  inPiedi(C, M, [[-5.8, 9.9, 2.8], [2.4, 9.8, -2.9]], 91)
  sciPiantati(C, M, -4.6, -0.05, 9.7, 8, 0.38, 141)
  const R = C.chiudi(); scritta(R, "Ratschingser Stub'n", 4.8, 0, 3.62, 4.53, { fondo: '#f4efe4', colore: '#9d1f1a', serif: true })
  return R
}

/** Jaufenalm (Malga Giovo): piano terra di sassi, sopra legno con il balcone lungo, tettoia larga, stalla accanto. */
function jaufenalm(M) {
  const C = cantiere(); C.manto = M.ardesia
  C.scatola(9.6, 3.2, 7.4, M.pietra, 0, -1.0, 0); C.scatola(9, 2.5, 6.8, M.pietra, 0, 1.85, 0); C.scatola(9, 1.95, 6.8, M.vecchio, 0, 4.05, 0)
  tetto(C, M, { lungo: 9.2, mezzo: 6.4, alzata: 2.0, y: 5.0, z: 0.3, giro: Math.PI / 2, timpano: M.vecchio, seme: 16 })
  balcone(C, M, 0, 3.08, 3.4, 9.6, 1.15, M.grigio)
  for (const x of [-2.9, 2.9]) finestra(C, M, x, 4.1, 3.42, 0.75, 0.75, false)
  for (const x of [-0.7, 0.7]) porta(C, { ...M, scuro: M.vecchio }, x, 3.4 - 0.02, 0.95, 0.9)
  finestra(C, { ...M, rosso: M.vecchio }, -2.7, 1.85, 3.42, 0.85, 0.85); finestra(C, { ...M, rosso: M.vecchio }, 3.0, 1.85, 3.42, 0.85, 0.85)
  finestra(C, M, -0.9, 1.95, 3.42, 0.7, 0.7, false); porta(C, M, 1.0, 3.42)
  for (const x of [-4.6, 0, 4.6]) C.trave([x, 0.57, 4.45], [x, 3.05, 4.45], 0.2, M.vecchio)
  camino(C, M, 2.4, 6.5, -1.4)
  terrazza(C, M, -6.2, 6.2, 3.5, 9, M.grigio)
  tavolate(C, M, [[-3.8, 6], [-0.6, 7.3], [2.6, 6], [4.4, 7.6]], 101)
  for (const x of [-4.9, 1, 5.2]) parasole(C, M, x, 7.0, false)
  for (const l of [-1, 1]) { C.scatola(0.05, 1.15, 3.6, M.parapetto, l * 6.18, 1.6, 7.1); for (const z of [5.3, 7.1, 8.9]) C.scatola(0.09, 1.25, 0.09, M.scuro, l * 6.18, 1.2, z) }
  // la stalla lunga col tetto di lamiera grigia
  C.scatola(12.4, 2.4, 4.6, M.pietra, -14, -0.8, -4); C.scatola(12, 1.9, 4.4, M.scuro, -14, 1.3, -4)
  tetto(C, M, { lungo: 12.8, mezzo: 2.8, alzata: 1.05, y: 2.25, x: -14, z: -4, timpano: M.scuro, seme: 17 })
  recinto(C, M, -20, -7.4, 3, 0); inPiedi(C, M, [[-5, 10, 2.9], [3.4, 10.1, -2.8]], 111)
  sciPiantati(C, M, -3, -0.05, 9.7, 10, 0.38, 151)
  const R = C.chiudi(); scritta(R, 'JAUFENALM', 2.4, -2.0, 2.75, 3.47, { fondo: '#eae5da', colore: '#2a2a2a' })
  return R
}

/** Enzianhütte: casa bianca a due piani col tetto grigio, due balconi di legno, scritta dipinta sul muro. */
function enzian(M) {
  const C = cantiere(); C.manto = M.ardesia
  C.scatola(10, 3.2, 7.4, M.pietra, 0, -1.0, 0); C.scatola(9.4, 5.1, 6.8, M.intonaco, 0, 3.1, 0)
  tetto(C, M, { lungo: 10.8, mezzo: 4.15, alzata: 1.7, y: 5.6, timpano: M.intonaco, seme: 18 })
  for (const x of [-2.9, 2.9]) balcone(C, M, x, 3.32, 3.4, 3.1, 0.95, M.vecchio)
  for (const x of [-3.6, -2.2, 0, 2.2, 3.6]) finestra(C, M, x, 4.4, 3.42, 0.72, 0.95, false)
  for (const x of [-3.4, 2.1, 3.5]) finestra(C, M, x, 1.85, 3.42, 0.8, 0.85, false)
  porta(C, M, -0.3, 3.42, 1.2, 2.15)
  C.scatola(2.9, 0.1, 1.2, M.scuro, -3.5, 2.95, 3.98, 0.2); C.scatola(2.8, 0.16, 1.1, M.neve, -3.5, 3.08, 3.96, 0.2, 0, 0, 0.07)
  for (const x of [-4.8, -2.2]) C.trave([x, 0.57, 4.45], [x, 2.9, 4.45], 0.16, M.scuro)
  camino(C, M, 2.0, 7.2, -0.6)
  terrazza(C, M, -6, 6, 3.5, 9, M.vecchio)
  tavolate(C, M, [[-3.6, 6.4], [1, 7.2], [4, 5.4]], 121)
  for (const [x, z] of [[-1.2, 5.6], [-5.2, 8.2], [5.2, 8.2]]) { C.scatola(0.9, 0.55, 0.9, M.vecchio, x, 0.85, z); C.metti(new THREE.ConeGeometry(0.34, 0.95, 9), M.abete, x, 1.58, z) }
  recinto(C, M, -10.5, -6.3, 8.6, 0); recinto(C, M, 6.3, 10.5, 8.6, 0)
  inPiedi(C, M, [[2.6, 9.8, -2.8], [-2.4, 9.9, 3]], 131)
  sciPiantati(C, M, -5.4, -0.05, 9.6, 8, 0.38, 161)
  const R = C.chiudi(); scritta(R, 'ENZIANHÜTTE', 2.5, -0.25, 3.12, 3.43, { fondo: 'rgba(0,0,0,0)', colore: '#4d443a', trasparente: true, serif: true })
  return R
}

/** Wasserfalleralm: chalet di scandole e, accanto, il chiosco ottagonale col tetto a punta. */
function wasserfaller(M) {
  const C = cantiere()
  C.scatola(10, 3, 7, M.pietra, 0, -0.9, 0); C.scatola(9.6, 3, 6.6, M.scandole, 0, 2.1, 0)
  tetto(C, M, { lungo: 8.4, mezzo: 5.8, alzata: 2.2, y: 3.6, giro: Math.PI / 2, timpano: M.scandole, seme: 20 })
  for (const x of [-3.1, -1.3, 2.9]) { finestra(C, M, x, 2.05, 3.32, 0.8, 0.85, false); C.scatola(1.0, 0.22, 0.3, M.vecchio, x, 1.38, 3.46); for (let i = 0; i < 4; i++) C.metti(new THREE.IcosahedronGeometry(0.15, 0), M.abete, x - 0.36 + i * 0.24, 1.55, 3.48) }
  porta(C, M, 0.9, 3.32); C.scatola(2.4, 0.1, 0.9, M.scuro, 0.9, 3.05, 3.7, 0.3); C.scatola(2.3, 0.14, 0.8, M.neve, 0.9, 3.17, 3.69, 0.3, 0, 0, 0.06)
  finestra(C, M, 0, 4.4, 3.45, 0.9, 0.7, false); camino(C, M, -2.6, 5.2, -1.4)
  // il chiosco a otto lati
  const ox = 9.6, oz = 3.2
  C.metti(cil(3.4, 3.5, 2.4, 8), M.pietra, ox, -0.65, oz); C.metti(cil(3.3, 3.3, 2.65, 8), M.scandole, ox, 1.88, oz)
  for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4, sx = Math.sin(a), cz = Math.cos(a); C.scatola(1.85, 0.95, 0.07, M.telaio, ox + sx * 3.06, 2.25, oz + cz * 3.06, 0, a); C.scatola(1.7, 0.82, 0.07, M.vetro, ox + sx * 3.09, 2.25, oz + cz * 3.09, 0, a); C.scatola(0.06, 0.82, 0.03, M.telaio, ox + sx * 3.14, 2.25, oz + cz * 3.14, 0, a) }
  C.metti(new THREE.ConeGeometry(4.15, 2.0, 8), M.scuro, ox, 4.2, oz); C.metti(new THREE.ConeGeometry(3.85, 1.98, 8), M.neve, ox, 4.4, oz); C.metti(new THREE.ConeGeometry(0.16, 0.8, 8), M.ferro, ox, 5.75, oz)
  terrazza(C, M, -8, 6, 3.4, 9.4, M.vecchio)
  tavolate(C, M, [[-6, 5.6], [-2.8, 5.4], [0.4, 7.4], [-4.4, 7.8], [3.6, 5.6]], 141, M, 0.35)
  for (const [x, z] of [[-6.8, 7.2], [-1.2, 6.4], [2.2, 8.2]]) parasole(C, M, x, z, false)
  parasole(C, M, 4.6, 7.8)
  inPiedi(C, M, [[7.6, 7.4, -0.6], [8.8, 8, 3], [-3, 10.6, 3.1]], 171)
  sciPiantati(C, M, -7, -0.05, 10.2, 12, 0.36, 181)
  const R = C.chiudi(); scritta(R, 'Wasserfaller Alm', 3.3, 0, 3.42, 3.36, { fondo: '#a5713f', colore: '#2a1608', tavola: true, serif: true })
  return R
}

/** Edelweisshütte: la vecchia baita di tronchi con la stella alpina, e l'ala nuova tutta vetri col tetto piatto. */
function edelweiss(M) {
  const C = cantiere(), xv = -5.4
  C.scatola(7, 3, 6.6, M.pietra, xv, -0.9, 0); tronchi(C, M.legno, 6.2, 5.8, 0.6, 3.4, xv, 0)
  tetto(C, M, { lungo: 7.6, mezzo: 4.3, alzata: 1.75, y: 3.45, x: xv, giro: Math.PI / 2, timpano: M.legno, seme: 22 })
  for (const x of [-1.9, 1.9]) finestra(C, M, xv + x, 2.0, 3.08, 0.8, 0.8, false)
  porta(C, M, xv, 3.08)
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; C.metti(new THREE.SphereGeometry(0.11, 8, 6).scale(0.55, 1.9, 0.3), M.bianco, xv + Math.sin(a) * 0.2, 4.45 + Math.cos(a) * 0.2, 3.2, 0, 0, -a) }
  C.metti(new THREE.SphereGeometry(0.09, 10, 8), M.giallone, xv, 4.45, 3.26)
  // ala nuova: portale bianco, vetrata nera sopraelevata, terrazza col parapetto di vetro
  C.scatola(4.2, 3.1, 4.6, M.intonaco, 0.6, 2.1, -0.4); C.scatola(2.7, 2.25, 0.08, M.vetro, 0.6, 1.7, 1.93); for (const x of [-0.3, 0.6, 1.5]) C.scatola(0.07, 2.25, 0.05, M.ferro, x, 1.7, 1.99)
  C.scatola(8.2, 2.6, 5.4, M.pietra, 6.6, 0.0, -0.6); C.scatola(8.8, 0.4, 6.8, M.lamiera, 6.8, 1.5, -0.3)
  C.scatola(8.2, 2.85, 6.2, M.vetrata, 6.8, 3.12, -0.3)
  for (let x = 2.75; x <= 10.9; x += 1.16) C.scatola(0.09, 2.85, 0.09, M.lamiera, x, 3.12, 2.82)
  for (let z = -3.35; z <= 2.8; z += 1.23) C.scatola(0.09, 2.85, 0.09, M.lamiera, 10.92, 3.12, z)
  C.scatola(9.4, 0.34, 7.2, M.lamiera, 6.8, 4.72, -0.2); C.scatola(8.9, 0.24, 6.7, M.neve, 6.8, 5.0, -0.2, 0, 0, 0, 0.11)
  C.scatola(9.3, 0.95, 0.05, M.parapetto, 6.8, 5.4, 3.3); C.scatola(0.05, 0.95, 7, M.parapetto, 11.42, 5.4, -0.2); C.scatola(9.4, 0.07, 0.09, M.ferro, 6.8, 5.9, 3.3)
  terrazza(C, M, -9, 3, 3.1, 8.4, M.vecchio)
  tavolate(C, M, [[-6.8, 5.6], [-3.4, 6.4], [0, 5.4]], 151)
  parasole(C, M, -1.8, 7.0, false)
  inPiedi(C, M, [[4.4, 4.6, 0.4], [5.2, 5, -0.8], [-5, 9.6, 3]], 191)
  sciPiantati(C, M, -8.4, -0.05, 9.2, 9, 0.38, 201); sciPiantati(C, M, 3.6, -0.05, 6.4, 10, 0.38, 211)
  bandiera(C, M, 12.4, 2, 7)
  const R = C.chiudi(); scritta(R, 'Edelweisshütte', 3.2, xv, 3.5, 3.34, { fondo: '#c99a62', colore: '#2a1608', tavola: true, serif: true }); scritta(R, 'EDELWEISSHÜTTE', 3.9, 0.6, 3.25, 1.95, { fondo: '#f1ece0', colore: '#3a2a1a' })
  return R
}

/** Panorama Hütte: il chiosco di legno chiaro sul passo e, accanto, la chiesetta col campanile rosso. */
function panorama(M) {
  const C = cantiere()
  C.scatola(6.4, 2.6, 4.6, M.pietra, 0, -0.7, 0); C.scatola(6, 2.45, 4.2, M.chiaro, 0, 1.82, 0)
  tetto(C, M, { lungo: 7, mezzo: 2.7, alzata: 1.05, y: 3.05, timpano: M.chiaro, seme: 24 })
  finestra(C, M, -1.1, 1.85, 2.12, 2.3, 0.9, false); C.scatola(2.7, 0.1, 0.5, M.vecchio, -1.1, 1.3, 2.3); porta(C, M, 1.9, 2.12, 1.0)
  C.scatola(6.4, 0.07, 1.4, M.verde, 0, 2.72, 2.72, 0.2)
  C.scatola(8, 0.3, 3.8, M.vecchio, 0, 0.42, 4)
  tavolate(C, M, [[-2.4, 3.6], [0.4, 4.8], [2.8, 3.6]], 161, M, 0.45)
  inPiedi(C, M, [[-1.1, 2.9, Math.PI, 0.55], [4.6, 5, -1.3]], 201)
  // la chiesetta
  const x = -12.5, z = -1
  C.scatola(4.6, 2.4, 6, M.pietra, x, -0.9, z); C.scatola(4.1, 3.5, 5.6, M.crema, x, 2.05, z)
  tetto(C, { ...M, scuro: M.ardesia }, { lungo: 6.2, mezzo: 2.45, alzata: 2.5, y: 3.75, x, z, giro: Math.PI / 2, timpano: M.crema, seme: 25 })
  C.scatola(1.1, 1.9, 1.1, M.crema, x, 6.6, z + 1.2); for (const d of [0, 1]) C.scatola(d ? 1.14 : 0.4, 0.55, d ? 0.4 : 1.14, M.buio, x, 6.95, z + 1.2)
  C.metti(new THREE.ConeGeometry(0.95, 1.9, 4), M.coppo, x, 8.5, z + 1.2, 0, Math.PI / 4)
  C.scatola(0.06, 0.75, 0.06, M.ferro, x, 9.75, z + 1.2); C.scatola(0.4, 0.06, 0.06, M.ferro, x, 9.85, z + 1.2)
  porta(C, M, x, z + 2.83, 1.2, 1.9); arco(C, M, x, 2.45, z + 2.86, 0.6, M.vecchio); C.metti(new THREE.CircleGeometry(0.32, 20), M.vetro, x, 3.55, z + 2.82)
  for (const l of [-1, 1]) { C.scatola(0.24, 3.5, 0.08, M.rosato, x + l * 1.95, 2.05, z + 2.82); finestra(C, M, x + l * 1.35, 2.0, z + 2.81, 0.45, 0.8, false); arco(C, M, x + l * 1.35, 2.48, z + 2.89, 0.22) }
  C.scatola(3, 0.25, 1.2, M.pietra, x, 0.45, z + 3.4)
  sciPiantati(C, M, -2.6, -0.05, 6.4, 8, 0.38, 221)
  const R = C.chiudi(); scritta(R, 'Panorama Hütte', 3.0, 0, 2.92, 3.46, { fondo: '#f1ece0', colore: '#14365e' })
  return R
}

/** Rinner Alm: la casa di legno ingrigito col tetto bruno-rosso, la legnaia e il cartello di ferro con la faccia. */
function rinneralm(M) {
  const C = cantiere()
  C.scatola(11, 3, 7, M.pietra, 0, -0.9, 0); C.scatola(10.4, 2.85, 6.4, M.grigio, 0, 2.0, 0)
  tetto(C, M, { lungo: 11.6, mezzo: 4.1, alzata: 1.95, y: 3.45, timpano: M.grigio, seme: 26 })
  for (const x of [-3.8, -2.2, 0.8]) finestra(C, M, x, 2.05, 3.22, 0.7, 0.75, false)
  porta(C, M, 2.9, 3.22); camino(C, M, 2.6, 5.3, -1.2)
  C.scatola(3.6, 2, 4, M.scuro, -7.4, 1.2, -0.5); C.scatola(4.1, 0.14, 4.6, M.coppo, -7.4, 2.35, -0.5, 0, 0, 0.14); C.scatola(3.9, 0.2, 4.4, M.neve, -7.4, 2.52, -0.5, 0, 0, 0.14, 0.09)
  for (let y = 0.5; y < 1.7; y += 0.24) for (let x = -8.9; x < -6; x += 0.25) C.metti(cil(0.11, 0.11, 0.7, 8), M.vecchio, x, y, 1.65, Math.PI / 2)
  terrazza(C, M, -5.4, 6.4, 3.3, 8.2, M.grigio)
  tavolate(C, M, [[-3.2, 5.4], [0.2, 6.6], [3.8, 5.6]], 171)
  recinto(C, M, -10, -5.6, 8, 0, M.grigio); recinto(C, M, 6.8, 11, 8, 0, M.grigio)
  // il cartello di ferro arrugginito con la faccia e la bottiglia al posto del naso
  const x = 7.6, z = 9.6
  for (const l of [-0.55, 0.55]) C.scatola(0.14, 1.5, 0.14, M.grigio, x + l, 0.65, z)
  C.scatola(1.5, 0.55, 0.07, M.ruggine, x, 1.55, z); C.metti(new THREE.CircleGeometry(0.62, 24), M.ruggine, x, 2.42, z + 0.04)
  for (const l of [-1, 1]) { C.metti(new THREE.CircleGeometry(0.14, 12), M.ruggine, x + l * 0.66, 2.4, z + 0.035); C.scatola(0.14, 0.17, 0.05, M.vetro, x + l * 0.22, 2.58, z + 0.08) }
  C.metti(cil(0.07, 0.07, 0.48, 10), M.vetro, x, 2.35, z + 0.1); C.metti(cil(0.03, 0.03, 0.16, 8), M.giallone, x, 2.66, z + 0.1); C.scatola(0.42, 0.05, 0.04, M.buio, x, 2.02, z + 0.08)
  inPiedi(C, M, [[-4.6, 9.4, 2.9], [1.6, 9.6, -2.6]], 211)
  sciPiantati(C, M, -3.4, -0.05, 9.2, 9, 0.38, 231)
  const R = C.chiudi(); scritta(R, 'Rinneralm', 1.3, x, 1.55, z + 0.05, { fondo: 'rgba(0,0,0,0)', colore: '#f0e6d0', trasparente: true, serif: true })
  return R
}

/** Pizzeria zum Sepp: l'albergo bianco a tre piani in paese, balconi di legno addobbati e finestre ad arco sotto. */
function sepp(M) {
  const C = cantiere(); C.manto = M.ardesia
  C.scatola(14.2, 3, 9, M.pietra, 0, -0.9, 0); C.scatola(13.6, 7.7, 8.4, M.intonaco, 0, 4.45, 0)
  tetto(C, M, { lungo: 15, mezzo: 5.25, alzata: 2.2, y: 8.3, timpano: M.intonaco, seme: 28 })
  tetto(C, M, { lungo: 3.4, mezzo: 2.7, alzata: 1.5, y: 8.3, z: 3.6, giro: Math.PI / 2, timpano: M.intonaco, seme: 29 })
  finestra(C, M, 0, 9.05, 4.62, 0.9, 0.7, false)
  for (const y of [3.62, 6.02]) balcone(C, M, 0, y, 4.2, 13.8, 1.0, M.vecchio, true)
  for (const y of [4.7, 7.1]) for (const x of [-5.4, -3.2, -1.05, 1.05, 3.2, 5.4]) finestra(C, M, x, y, 4.22, 0.9, 1.15, false)
  for (const x of [-5, -2.6, 2.6, 5]) { finestra(C, M, x, 1.75, 4.22, 1.4, 1.1, false); arco(C, M, x, 2.36, 4.3, 0.7) }
  porta(C, M, 0, 4.22, 1.5, 2.1); arco(C, M, 0, 2.75, 4.34, 0.75, M.vecchio)
  camino(C, M, -4.6, 10.4, -1.2); camino(C, M, 4.2, 10.4, -1.6)
  terrazza(C, M, -8, 8, 4.3, 9.4, M.bianco)
  tavolate(C, M, [[-5.4, 6.6], [4.6, 7]], 181, M, 0.45)
  parasole(C, M, -3.4, 7.4, false); parasole(C, M, 2.6, 7.4, false)
  inPiedi(C, M, [[-1.2, 10.4, 2.8], [1.6, 10.6, -2.9]], 221)
  const R = C.chiudi(); scritta(R, 'Pizzeria · zum Sepp', 4.2, 0, 3.2, 4.42, { fondo: '#f1ece0', colore: '#6a2a14', serif: true })
  return R
}

/** Tenne Lodges: la fila di frontoni di scandole con i balconi, e il cubo di vetro nel mezzo. */
function tenne(M) {
  const C = cantiere(); C.manto = M.ardesia
  C.scatola(32.6, 3.4, 9, M.pietra, 0, -0.7, 0); C.scatola(31, 0.7, 0.06, M.vetro, 0, 0.45, 4.52)
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * 6.5
    if (i === 2) {
      C.scatola(6.6, 5.4, 9.2, M.vetrata, x, 4.9, 0.3)
      for (let d = -3.25; d <= 3.3; d += 1.08) C.scatola(0.12, 5.4, 0.1, M.scuro, x + d, 4.9, 4.94)
      for (const y of [2.25, 4.0, 5.8, 7.55]) C.scatola(6.75, 0.14, 0.12, M.scuro, x, y, 4.95)
      C.scatola(7.1, 0.34, 9.8, M.lamiera, x, 7.85, 0.3); C.scatola(6.7, 0.24, 9.4, M.neve, x, 8.12, 0.3, 0, 0, 0, 0.11)
      continue
    }
    C.scatola(6.2, 6.6, 8, M.scandole, x, 4.3, 0)
    tetto(C, M, { lungo: 8.9, mezzo: 3.35, alzata: 2.8, y: 7.6, x, giro: Math.PI / 2, timpano: M.scandole, seme: 30 + i })
    for (const y of [2.15, 4.45, 6.6]) { C.scatola(5.2, 1.8, 0.08, M.vetrata, x, y, 4.02); for (let d = -2.6; d <= 2.65; d += 1.04) C.scatola(0.11, 1.85, 0.07, M.chiaro, x + d, y, 4.09) }
    for (const y of [2.95, 5.25]) balcone(C, M, x, y, 4.05, 5.6, 0.85, M.chiaro)
    finestra(C, M, x, 8.5, 3.86, 0.9, 0.8, false)
    for (const l of [-1, 1]) C.trave([x + l * 3.05, 1, 4.95], [x + l * 3.05, 6.3, 4.95], 0.17, M.vecchio)
  }
  inPiedi(C, M, [[-3, 7, 2.8], [2.2, 7.6, -2.4], [3, 7.4, 2.4]], 231)
  const R = C.chiudi(); scritta(R, 'TENNE LODGES', 3.6, 0, 1.45, 4.98, { fondo: '#2a2420', colore: '#e8dcc4' })
  return R
}

export const VERI = {
  Flecknerhütte: fleckner, "Ratschingser Stub'n": stubn, Jaufenalm: jaufenalm, Enzianhütte: enzian, 'Wasserfaller Alm': wasserfaller,
  Edelweisshütte: edelweiss, 'Panorama-Hütte': panorama, 'Bergrestaurant Rinneralm': rinneralm, 'Pizzeria zum Sepp': sepp, 'Tenne Lodges': tenne,
}
/** Quanto spazio occupa ciascuno, per non sciarci dentro. */
export const INGOMBRO = { 'Tenne Lodges': 14, 'Pizzeria zum Sepp': 9 }
