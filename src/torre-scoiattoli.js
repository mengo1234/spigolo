// La torre di legno nel bosco sopra la partenza Rinneralm («MondoAvventuraMontagna, la vista degli scoiattoli»): tronchi grigi di sole,
// una scala a zigzag, in cima una terrazza lunga che si allarga verso valle, sotto due passerelle che escono fra gli abeti.
// Forma e posto guardati dal satellite e dalla panoramica invernale col drone; le quote sono stimate sugli alberi attorno.
import { mucchi } from './appoggio.js'
import * as THREE from 'three'
import { cantiere } from './stazioni.js'
import { coltre as coltreFine, ghiaccioli } from './finiture.js'

const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cil = (a, b, h, k = 12) => new THREE.CylinderGeometry(a, b, h, k), sorte = (n) => { const s = Math.sin(n * 91.7 + 4.1) * 43758.5453; return s - Math.floor(s) }
const GRIGI = [{ k: 'legno', c: 0x8f8a82 }, { k: 'legno', c: 0x7f7a72 }, { k: 'legno', c: 0x9c968c }], TRONCO = { k: 'legno', c: 0x77716a }
export const TORRE = { x: 188, z: 308, giro: -28 * Math.PI / 180, raggio: 15 }
/** Qui non crescono alberi: sotto la torre e le sue passerelle. */
export const sottoTorre = (x, z) => Math.hypot(x - TORRE.x, z - TORRE.z) < TORRE.raggio * 0.8

/** La neve posata; da lontano basta una lastra. */
const coltre = (C, x, y, z, w, d, sp, opzioni) => (C.lontano ? C.add([[box(w, sp, d), x, y + sp / 2, z]], C.neve) : coltreFine(C, x, y, z, w, d, sp, opzioni))
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), SU = new THREE.Vector3(0, 1, 0)
/** Un pezzo dritto da A a B: tronco (r) o trave (w × h). Il lato lungo della geometria è y. */
function fra(geo, A, B) { _a.set(...A); _b.set(...B).sub(_a); const L = _b.length(); _q.setFromUnitVectors(SU, _b.divideScalar(L)); _e.setFromQuaternion(_q); return [geo(L), (A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2, _e.x, _e.y, _e.z] }
const tronco = (A, B, r) => fra((L) => cil(r * 0.9, r, L, r > 0.14 ? 14 : 8), A, B), trave = (A, B, w, h = w) => fra((L) => box(w, L, h), A, B)

/** Ringhiera lungo una spezzata di punti [x, y, z]: montanti, corrimano, corrente basso e le doghe verticali fitte. */
function ringhiera(C, P, seme = 1, alto = 1.12) {
  const pali = [], doghe = [], neve = []
  for (let i = 0; i + 1 < P.length; i++) {
    const A = P[i], B = P[i + 1], L = Math.hypot(B[0] - A[0], B[2] - A[2]), n = Math.max(1, Math.round(L / 1.55)), giro = Math.atan2(B[0] - A[0], B[2] - A[2]), q = (t, y) => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t + y, A[2] + (B[2] - A[2]) * t]
    for (let k = i ? 1 : 0; k <= n; k++) { const [x, y, z] = q(k / n, 0); pali.push([box(0.09, alto + 0.3, 0.09), x, y + alto / 2 - 0.12, z, 0, giro]) }
    pali.push(trave(q(0, alto), q(1, alto), 0.13, 0.055), trave(q(0, 0.14), q(1, 0.14), 0.045, 0.075)); neve.push(trave(q(0.02, alto + 0.05), q(0.98, alto + 0.05), 0.1, 0.05))
    const m = Math.floor(L / 0.145); for (let k = 1; k < m; k++) { const [x, y, z] = q(k / m, 0); doghe.push([box(0.028, alto - 0.12 + 0.03 * (sorte(k + seme) - 0.5), 0.075), x, y + alto / 2 + 0.06, z, 0, giro, 0.02 * (sorte(k * 3 + seme) - 0.5)]) }
  }
  C.add(pali, GRIGI[1]); C.minuto(doghe, GRIGI[0], true); C.minuto(neve, C.neve)
}
/** Una passerella (o una rampa di scale, se sale) da A a B, larga w: travi sotto, tavole o gradini, ringhiere ai lati. */
function passerella(C, A, B, w, { lati = [-1, 1], seme = 1 } = {}) {
  const dx = B[0] - A[0], dz = B[2] - A[2], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, giro = Math.atan2(ux, uz), sale = Math.abs(B[1] - A[1]) / L > 0.15, assi = [[], [], []], neve = []
  const P = (t, l, y) => [A[0] + dx * t + uz * l, A[1] + (B[1] - A[1]) * t + y, A[2] + dz * t - ux * l]
  C.add([-1, 1].map((l) => trave(P(0, l * (w / 2 - 0.1), -0.2), P(1, l * (w / 2 - 0.1), -0.2), 0.1, 0.26)), TRONCO)
  const n = Math.round(sale ? Math.abs(B[1] - A[1]) / 0.185 : L / 0.17)
  for (let k = 0; k < n; k++) { if (C.lontano) { assi[0].push(trave(P(0, 0, 0), P(1, 0, 0), w, 0.06)); break } const [x, y, z] = P((k + 0.5) / n, 0, sale ? 0 : -0.03), c = sorte(k * 1.7 + seme); assi[Math.floor(c * 3)].push([box(w + 0.05 * (c - 0.5), 0.05, sale ? 0.27 : 0.155), x, y, z, 0, giro]); if (c > 0.3) neve.push([box(w * (0.55 + 0.35 * c), 0.045, sale ? 0.2 : 0.17), x + uz * 0.12 * (c - 0.6), y + 0.045, z - ux * 0.12 * (c - 0.6), 0, giro]) }
  assi.forEach((a, i) => C.add(a, GRIGI[i])); C.minuto(neve, C.neve); for (const l of lati) ringhiera(C, [P(0, l * (w / 2 - 0.03), 0), P(1, l * (w / 2 - 0.03), 0)], seme + l)
}
/** Un palco di tavole fra due sezioni [z, metà a sinistra, metà a destra] alla quota y. */
function palco(C, x, y, z0, z1, larga, seme) {
  const assi = [[], [], []], n = Math.max(1, Math.round((z1 - z0) / (C.lontano ? 1.6 : 0.17))), fonda = C.lontano ? (z1 - z0) / n : 0.155; for (let k = 0; k < n; k++) { const z = z0 + (k + 0.5) * (z1 - z0) / n, c = sorte(k * 2.3 + seme); assi[Math.floor(c * 3)].push([box(larga(z) * 2 + 0.06 * c, 0.05, fonda), x, y - 0.03, z]) }
  assi.forEach((a, i) => C.add(a, GRIGI[i]))
}

/** Vicina con ogni tavola; oltre i 170 metri la stessa forma con un decimo dei pezzi. */
export function torreScoiattoli(ap) {
  const { x, z, giro } = TORRE, L = new THREE.LOD(), vicina = torre(ap, false); L.addLevel(vicina, 0); const magra = torre(ap, true), via = []; magra.traverse((o) => { if (o.material?.colorWrite === false) via.push(o) }); for (const o of via) o.removeFromParent() // da lontano niente sagoma per l'ombra
  L.addLevel(magra, 170)
  L.position.set(x, ap.altezza(x, z), z); L.rotation.y = giro; ap.scena.add(L)
  const neve = mucchi(ap, { position: L.position, rotation: L.rotation, userData: vicina.userData }); if (neve) ap.scena.add(neve) // i mucchi ai piedi dei tronchi, dello stesso manto del terreno
  return L
}
function torre(ap, lontano) {
  const { x: X, z: Z, giro } = TORRE, c = Math.cos(giro), s = Math.sin(giro), y0 = ap.altezza(X, Z), C = cantiere({ suolo: (a, b) => ap.altezza(X + a * c + b * s, Z - a * s + b * c) - y0, manto: true })
  if (lontano) Object.assign(C, { lontano, minuto() {}, plinto() {}, cumulo() {}, blocco() {} })
  const H = 13.2, zA = -7, zB = 6, larga = (z) => 1.25 + 1.45 * (zB - z) / (zB - zA), piede = (x, z) => C.suolo(x, z) - 0.6, tronchi = [], croci = [], ferri = []
  // la terrazza in cima: stretta verso il monte, larga verso la valle
  palco(C, 0, H, zA, zB, larga, 3); ringhiera(C, [[larga(-3) - 0.05, H, -3.1], [larga(zA) - 0.05, H, zA + 0.05], [-larga(zA) + 0.05, H, zA + 0.05], [-larga(zB) + 0.05, H, zB - 0.05], [larga(zB) - 0.05, H, zB - 0.05], [larga(-1.6) - 0.05, H, -1.6]], 5)
  C.add([[box(0.2, 0.3, zB - zA), 0, H - 0.22, (zA + zB) / 2], ...[-1, 1].map((l) => trave([l * (larga(zA) - 0.25), H - 0.22, zA], [l * (larga(zB) - 0.2), H - 0.22, zB], 0.18, 0.3))], TRONCO)
  coltre(C, -0.5, H, -4.2, 3.2, 4.2, 0.16, { seme: 3, sporge: 0.02 }); coltre(C, -0.35, H, 0.6, 2.2, 3.4, 0.13, { seme: 8, sporge: 0.02 }); coltre(C, 0.1, H, 4.6, 1.9, 2.0, 0.12, { seme: 5, sporge: 0.02 }); if (!lontano) ghiaccioli(C, [-larga(zA), H - 0.08, zA], [larga(zA), H - 0.08, zA], 4, 0.35)
  // sei tronchi fino a terra, con le traverse e le croci
  const FILE = [[-4.6, 1.85], [0.2, 1.4], [4.6, 1.05]]
  for (const [z, l] of FILE) for (const q of [-1, 1]) { const g = piede(q * (l + 0.35), z); tronchi.push(tronco([q * (l + 0.35), g, z], [q * l, H - 0.36, z], 0.24)); C.plinto(q * (l + 0.35), z, 0.8, 0.8, 0.2, 0.2) }
  for (const y of [4.2, 8.6, 12.6]) for (const [z, l] of FILE) croci.push(tronco([-l - 0.5, y, z + 0.24], [l + 0.5, y, z + 0.24], 0.11))
  for (const [a, b] of [[0.4, 4.2], [4.2, 8.6], [8.6, 12.6]]) {
    for (const [z, l] of FILE) croci.push(tronco([-l, a, z - 0.25], [l, b, z - 0.25], 0.085), tronco([l, a, z - 0.32], [-l, b, z - 0.32], 0.085))
    for (const q of [-1, 1]) for (let i = 0; i < 2; i++) { const [z1, l1] = FILE[i], [z2, l2] = FILE[i + 1]; if (q > 0 && a > 1) continue; croci.push(tronco([q * (l1 + 0.3), a, z1], [q * (l2 + 0.3), b, z2], 0.085)) }
    for (const [z, l] of FILE) for (const q of [-1, 1]) ferri.push([cil(0.03, 0.03, 0.64, 8), q * (l + 0.15), b, z + 0.02, Math.PI / 2], [box(0.16, 0.24, 0.02), q * (l + 0.12), b, z + 0.36])
  }
  C.add(tronchi, TRONCO); C.add(croci, GRIGI[1]); C.minuto(ferri, C.grigio)
  // la scala a zigzag sul fianco: otto rampe, un pianerottolo ogni volta
  const sx = 3.35, R = 8, dy = H / R, za = 1.6, zb = -2.2, w = 1.05
  for (let k = 0; k < R; k++) {
    const su = k % 2 === 0, x = sx + (su ? 0.56 : -0.56), da = su ? za : zb, a = su ? zb : za, y = k ? k * dy : C.suolo(x, za) + 0.1, yb = (k + 1) * dy
    passerella(C, [x, y, da], [x, yb, a], w, { lati: [su ? 1 : -1].map((l) => l * (a < da ? -1 : 1)), seme: k * 9 }); if (k === R - 1) continue
    const zp = su ? zb - 0.62 : za + 0.62, f = su ? -1 : 1; palco(C, sx, yb, zp - 0.62, zp + 0.62, () => 1.12, k); coltre(C, sx + 0.2, yb, zp, 1.5, 0.9, 0.1, { seme: k + 2, sporge: 0 }); ringhiera(C, [[sx - 1.08, yb, zp - f * 0.55], [sx - 1.08, yb, zp + f * 0.58], [sx + 1.08, yb, zp + f * 0.58], [sx + 1.08, yb, zp - f * 0.55]], k)
  }
  palco(C, 2.55, H, -3.1, -1.9, () => 1.9, 40); const pali = []; for (const [x, z] of [[sx - 1.15, zb - 1.2], [sx + 1.15, zb - 1.2], [sx - 1.15, za + 1.2], [sx + 1.15, za + 1.2]]) { pali.push(tronco([x, piede(x, z), z], [x, H - (z > 0 ? 1.2 : -1.1), z], 0.15)); C.plinto(x, z, 0.6, 0.6, 0.2, 0.18) } C.add(pali, TRONCO)
  ringhiera(C, [[4.4, H, -1.95], [4.4, H, -3.05], [2.2, H, -3.05]], 21)
  // le passerelle basse fra gli abeti, con due palchi per guardare
  const G = [[-1.2, 5.0, 3.2], [-6.2, 5.0, 5.2], [-10.4, 5.4, 1.6], [-9.6, 5.8, -4.4]]
  for (let i = 0; i + 1 < G.length; i++) passerella(C, G[i], G[i + 1], 1.7, { seme: 50 + i * 7 })
  palco(C, -6.2, 5.0, 3.9, 6.9, () => 1.6, 60); palco(C, -10.6, 5.42, 0.3, 2.9, () => 1.5, 61); palco(C, -9.4, 5.82, -7.8, -4.2, () => 2.1, 62); coltre(C, -9.3, 5.82, -6, 3.4, 2.8, 0.18, { seme: 9, sporge: 0.02 }); coltre(C, -6.2, 5, 5.6, 2.2, 2, 0.14, { seme: 4, sporge: 0.02 })
  ringhiera(C, [[-8.5, 5.82, -4.25], [-7.35, 5.82, -4.25], [-7.35, 5.82, -7.75], [-11.45, 5.82, -7.75], [-11.45, 5.82, -4.25], [-10.6, 5.82, -4.25]], 71)
  const gambe = []; for (const [x, y, z] of [[-4.2, 5, 3.4], [-3.6, 5, 5.1], [-7.2, 5, 6.3], [-6.6, 5, 3.9], [-9.6, 5.3, 3.1], [-11.6, 5.4, 1.2], [-9.2, 5.6, -1.4], [-11.1, 5.6, -1.6], [-7.7, 5.8, -4.6], [-7.7, 5.8, -7.4], [-11.1, 5.8, -7.4], [-11.1, 5.8, -4.6]]) { gambe.push(tronco([x * 1.01, piede(x, z), z], [x, y - 0.3, z], 0.16)); C.cumulo(x, z, 1.5, 1.4, 0.24); C.blocco(x, z, 0.4, 0.4) } C.add(gambe, TRONCO)
  C.add([tronco([-7.7, 1.2, -4.6], [-7.7, 5.2, -7.4], 0.08), tronco([-11.1, 1.2, -7.4], [-7.7, 5.2, -7.4], 0.08), tronco([-7.2, 1.2, 6.3], [-6.6, 4.6, 3.9], 0.08), tronco([-9.2, 1.2, -1.4], [-11.1, 5.2, -1.6], 0.08)], GRIGI[1])
  return C.chiudi()
}
