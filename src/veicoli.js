// Seggiole e cabine come quelle vere di Racines (guardate nelle foto pubbliche degli impianti): morsa a molle sulla fune,
// braccio che gira all'esterno, giogo, telaio ad anello, sedili sagomati, poggiapiedi, cupola che si alza e si abbassa.
// Coordinate di un veicolo: l'origine è sulla fune, +z è il verso di marcia, +x guarda fuori dalla linea.
import * as THREE from 'three'
import { gruppoDiGente } from './folla.js'
import { piantato, portata, sceltaGente } from './attrezzi-gente.js'
import { giogo, orliGiogo, staffa, fianco, poggiapiedi, soffietto, morsettiera, neveSopra, bulloni } from './pezzi-seggiola.js'
import { unite } from './attrezzi-forme.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const PI = Math.PI
let sgrossa = false
/** Mentre `sgrossata` costruisce la versione leggera dice false: chi fa forme tonde usa meno lati. */
export const fine = () => !sgrossa
/** Costruisce le stesse maglie due volte, intere e senza smussi, e mette le seconde in coda alle prime nello stesso buffer: `sfoltisci` disegna la coda da
 *  lontano e nelle ombre, spostando solo l'intervallo. `fa` restituisce una maglia o un oggetto di maglie; quelle senza gradini, le sagome per lontano e il guscio della cabina restano com'erano. */
export function sgrossata(fa) {
  const A = fa(); sgrossa = true; let B; try { B = fa() } finally { sgrossa = false }
  const due = (a, b) => {
    if (!a?.isBufferGeometry) { if (Array.isArray(a)) a.forEach((q, i) => { a[i] = due(q, b[i]) }); return a }
    const G = a.userData.gradini, L = b.userData.gradini, na = a.attributes.position.count, nb = b.attributes.position.count; if (!G || !L || a.index || nb > na * 0.85) return a
    for (const [k, q] of Object.entries(a.attributes)) { const v = new q.array.constructor(q.array.length + b.attributes[k].array.length); v.set(q.array); v.set(b.attributes[k].array, q.array.length); a.setAttribute(k, new THREE.BufferAttribute(v, q.itemSize, q.normalized)) }
    a.userData.magri = [na, L]; a.setDrawRange(0, na); return a
  }
  if (A.isBufferGeometry) return due(A, B); for (const k of Object.keys(A)) if (!/^lontano|guscio|numero/.test(k)) A[k] = due(A[k], B[k]); return A
}
/** Una scatola con gli spigoli smussati: le facce restano piane, sugli smussi la luce gira da una faccia all'altra. 44 triangoli; i pezzi sottili come un foglio restano semplici. */
export function smussata(w, h, d, b = Math.min(0.014, 0.26 * Math.min(w, h, d))) {
  if (sgrossa || Math.min(w, h, d) < 0.018) return new THREE.BoxGeometry(w, h, d)
  const M = [w / 2, h / 2, d / 2], pos = [], nor = [], idx = [], V = new Map()
  const v = (asse, s) => { const k = asse + ':' + s; let i = V.get(k); if (i === undefined) { i = pos.length / 3; V.set(k, i); for (let q = 0; q < 3; q++) { pos.push(s[q] * (M[q] - (q === asse ? 0 : b))); nor.push(q === asse ? s[q] : 0) } } return i }
  const faccia = (P, fuori) => { const a = P.map((i) => new THREE.Vector3().fromArray(pos, i * 3)), n = a[1].clone().sub(a[0]).cross(a[2].clone().sub(a[0])); if (n.dot(fuori) < 0) P.reverse(); for (let i = 1; i + 1 < P.length; i++) idx.push(P[0], P[i], P[i + 1]) }
  for (let a = 0; a < 3; a++) for (const sa of [-1, 1]) { const f = new THREE.Vector3().setComponent(a, sa); faccia([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => { const s = [0, 0, 0]; s[a] = sa; s[(a + 1) % 3] = x; s[(a + 2) % 3] = y; return v(a, s) }), f) }
  for (let a = 0; a < 3; a++) { const e = (a + 1) % 3, c = (a + 2) % 3; for (const se of [-1, 1]) for (const sc of [-1, 1]) { const S = (t) => { const s = [0, 0, 0]; s[a] = t; s[e] = se; s[c] = sc; return s }, f = new THREE.Vector3().setComponent(e, se).setComponent(c, sc); faccia([v(e, S(-1)), v(e, S(1)), v(c, S(1)), v(c, S(-1))], f) } }
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) faccia([v(0, [x, y, z]), v(1, [x, y, z]), v(2, [x, y, z])], new THREE.Vector3(x, y, z))
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g
}
/** Un cilindro tornito: i bordi delle due teste sono smussati, e quelli tondi (non i dadi a sei facce) hanno abbastanza lati da sembrarlo. */
export function tornito(r1, r2, h, k = 8) {
  const R = Math.max(r1, r2), b = Math.min(0.012, 0.22 * R, 0.22 * h); if (sgrossa || R < 0.016 || Math.min(r1, r2) < 0.01) return new THREE.CylinderGeometry(r1, r2, h, k)
  if (k > 6) k = Math.max(k, R > 0.3 ? 32 : R > 0.05 ? 18 : 12); const y = h / 2, P = [[0, -y], [r2 - b, -y], [r2 - b, -y], [r2, -y + b], [r2, -y + b], [r1, y - b], [r1, y - b], [r1 - b, y], [r1 - b, y], [0, y]], n = P.length, pos = [], nor = [], idx = []
  const N = [[0, -1], [0, -1], [0, -1], [1, 0], [1, 0], [1, 0], [1, 0], [0, 1], [0, 1], [0, 1]], piatti = k <= 6, lati = piatti ? k * 2 : k + 1
  for (let i = 0; i < lati; i++) { const a = (piatti ? ((i + 1) >> 1) : i) / k * 2 * PI, m = piatti ? ((i >> 1) + 0.5) / k * 2 * PI : a; for (let j = 0; j < n; j++) { pos.push(Math.sin(a) * P[j][0], P[j][1], Math.cos(a) * P[j][0]); nor.push(Math.sin(m) * N[j][0], N[j][1], Math.cos(m) * N[j][0]) } }
  for (let i = 0; i < k; i++) { const A = (piatti ? i * 2 : i) * n, B = (piatti ? i * 2 + 1 : i + 1) * n; for (const j of [0, 2, 4, 6, 8]) { if (j) idx.push(A + j, B + j, A + j + 1); if (j < 8) idx.push(B + j, B + j + 1, A + j + 1) } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g
}
const cil = tornito, box = smussata, cassa = (w, h, d) => new THREE.BoxGeometry(w, h, d) // cassa: spigoli vivi, per le forme da lontano
export const curvo = (v, e) => Math.sign(v) * Math.abs(v) ** e

function posa(geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const q = geo.index ? geo.toNonIndexed() : geo.clone()
  q.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1))); return q
}
/** Tanti pezzi colorati in una maglia sola: [geometria, colore, x, y, z, rx, ry, rz]. Colore null: la geometria ha già i suoi. */
export function colorati(pezzi) {
  const col = new THREE.Color()
  return perGrandezza(pezzi.map(([geo, colore, ...p]) => {
    const g = posa(geo, ...p), n = g.attributes.position.count
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal' && !(k === 'color' && colore === null)) g.deleteAttribute(k)
    if (colore !== null) { const c = new Float32Array(n * 3); col.set(colore); for (let i = 0; i < n; i++) c.set([col.r, col.g, col.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(c, 3)) }
    return g
  }))
}
const _mis = new THREE.Vector3()
/** Unisce maglie senza indice mettendo i pezzi in ordine di grandezza, e si segna in `userData.gradini` [misura, vertici fin lì]: così da lontano si smette di
 *  disegnare i bulloni accorciando la maglia, senza un'altra forma, senza un disegno in più e senza salti. Conta la seconda misura: un tubo è lungo ma sottile. */
export function perGrandezza(lista) {
  const P = []; for (const g of lista) { let da = 0; const pos = g.attributes.position; for (const [m, a] of g.userData.gradini ?? [[null, pos.count]]) { let q = m; if (q === null) { g.computeBoundingBox(); const s = g.boundingBox.getSize(_mis); q = [s.x, s.y, s.z].sort((x, y) => y - x)[1] } P.push([q, g, da, a]); da = a } }
  P.sort((a, b) => b[0] - a[0]); const out = new THREE.BufferGeometry(), tot = P.reduce((n, q) => n + q[3] - q[2], 0)
  for (const [k, a0] of Object.entries(lista[0].attributes)) { const c = a0.itemSize, v = new a0.array.constructor(tot * c); let n = 0; for (const [, g, da, a] of P) { v.set(g.attributes[k].array.subarray(da * c, a * c), n); n += (a - da) * c } out.setAttribute(k, new THREE.BufferAttribute(v, c, a0.normalized)) }
  let n = 0; out.userData.gradini = P.map(([m, , da, a]) => [m, n += a - da]); return out
}
/** Quanti vertici servono per i pezzi più grandi di `min` metri. */
export const finoA = (G, min) => { if (!(min > 0)) return Infinity; let a = 0, b = G.length; while (a < b) { const m = (a + b) >> 1; if (G[m][0] >= min) a = m + 1; else b = m } return a ? G[a - 1][1] : 0 }
/** Una maglia che si sfoltisce da sola: `o.userData.vicino` = metri dal pezzo più vicino; `fino` = fin dove resta intera (7), `taglio` = misura sotto cui i pezzi spariscono dalla versione leggera. Nelle ombre i pezzi sotto i 4 cm non lasciano segno. */
export function sfoltisci(o, gradini = o.geometry.userData.gradini) {
  if (!gradini) return o; const g = o.geometry, [da, leggeri] = g.userData.magri ?? [0, gradini], tutti = gradini.at(-1)[1]; o.userData.vicino = 0
  o.onBeforeRender = () => { const d = o.userData.vicino; if (d < (o.userData.fino ?? 7)) g.setDrawRange(0, tutti); else g.setDrawRange(da, finoA(leggeri, Math.max(o.userData.taglio ?? 0.012, d * 0.0018))) }; o.onBeforeShadow = () => g.setDrawRange(da, finoA(leggeri, 0.042)); return o
}
const V3 = (p) => new THREE.Vector3(...p)
/** Un tubo piegato che passa per i punti. */
function tubo(punti, r, tratti = punti.length * 3, lati = 6) {
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(punti.map(V3), false, 'catmullrom', 0.25), sgrossa ? Math.max(4, Math.ceil(tratti * 0.6)) : tratti, r, sgrossa ? Math.max(4, Math.ceil(lati * 0.6)) : lati)
}
/** Una spezzata con i gomiti arrotondati, come i tubi piegati a macchina. */
export function gomiti(punti, r, raggio = 0.2, lati = 10) {
  if (sgrossa) lati = Math.max(5, lati >> 1)
  const P = punti.map(V3), giro = [P[0]]
  for (let i = 1; i < P.length - 1; i++) {
    const a = P[i - 1].clone().sub(P[i]), b = P[i + 1].clone().sub(P[i]), q = Math.min(raggio, a.length() * 0.48, b.length() * 0.48)
    const A = P[i].clone().addScaledVector(a.normalize(), q), B = P[i].clone().addScaledVector(b.normalize(), q)
    const passi = lati < 5 ? 3 : r > 0.03 ? 8 : 6; for (let k = 0; k <= passi; k++) { const t = k / passi; giro.push(A.clone().multiplyScalar((1 - t) ** 2).addScaledVector(P[i], 2 * t * (1 - t)).addScaledVector(B, t * t)) }
  }
  giro.push(P.at(-1))
  const c = new THREE.CurvePath(); for (let i = 0; i + 1 < giro.length; i++) if (giro[i].distanceTo(giro[i + 1]) > 1e-4) c.add(new THREE.LineCurve3(giro[i], giro[i + 1]))
  // anelli proprio sui punti: niente tratti inutili sui rettilinei
  const Q = [giro[0]]; for (const p of giro) if (p.distanceTo(Q.at(-1)) > 1e-4) Q.push(p)
  return anelli(Q, r, lati)
}
function anelli(Q, r, lati) {
  const pos = [], nor = [], idx = [], t = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), n = new THREE.Vector3(); let prima = null
  Q.forEach((p, i) => {
    t.subVectors(Q[Math.min(Q.length - 1, i + 1)], Q[Math.max(0, i - 1)]).normalize()
    if (!prima) { a.set(Math.abs(t.y) > 0.9 ? 1 : 0, Math.abs(t.y) > 0.9 ? 0 : 1, 0).cross(t).normalize() } else a.copy(prima).addScaledVector(t, -prima.dot(t)).normalize()
    prima = a.clone(); b.crossVectors(t, a)
    for (let k = 0; k <= lati; k++) { const g = k / lati * 2 * PI; n.set(0, 0, 0).addScaledVector(a, Math.cos(g)).addScaledVector(b, Math.sin(g)); nor.push(n.x, n.y, n.z); pos.push(p.x + n.x * r, p.y + n.y * r, p.z + n.z * r) }
  })
  for (let i = 0; i + 1 < Q.length; i++) for (let k = 0; k < lati; k++) { const q = i * (lati + 1) + k, w = q + lati + 1; idx.push(q, q + 1, w, w, q + 1, w + 1) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g
}
/** Un'asta dritta da un punto all'altro. */
export function asta(da, a, r, lati = 6) {
  const A = V3(da), d = V3(a).sub(A), g = lati < 5 ? new THREE.CylinderGeometry(r, r, d.length(), lati) : cil(r, r, d.length(), r > 0.022 ? Math.max(12, lati) : lati)
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())); g.translate(A.x + d.x / 2, A.y + d.y / 2, A.z + d.z / 2); return g
}
/** Una lamiera sagomata nel piano xy, spessa `s`. */
function lamiera(punti, s, smusso = 0.008) {
  return new THREE.ExtrudeGeometry(new THREE.Shape(punti.map(([x, y]) => new THREE.Vector2(x, y))), { depth: s - 2 * smusso, bevelEnabled: true, bevelThickness: smusso, bevelSize: smusso, bevelSegments: 1, curveSegments: 1 }).translate(0, 0, -s / 2 + smusso)
}
/** Una superficie a griglia: f(i, j) dà il punto e, se serve, il colore. */
export function griglia(ni, nj, f) {
  const pos = [], col = [], idx = [], c = new THREE.Color()
  const salta = (n) => Array.from({ length: n + 1 }, (_, i) => i).filter((i) => !sgrossa || n < 4 || i % 2 === 0 || i === n), I = salta(ni), J = salta(nj); ni = I.length - 1; nj = J.length - 1 // nella versione leggera una riga sì e una no
  for (const i of I) for (const j of J) { const [x, y, z, tinta] = f(i, j); pos.push(x, y, z); if (tinta !== undefined) { c.set(tinta); col.push(c.r, c.g, c.b) } }
  for (let i = 0; i < ni; i++) for (let j = 0; j < nj; j++) { const q = i * (nj + 1) + j, w = q + nj + 1; idx.push(q, w, q + 1, w, w + 1, q + 1) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); if (col.length) g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g
}

// ───────── La morsa: segue la pendenza della fune, quindi è una maglia a parte. Stringe la fune (l'origine) e sta tutta di fuori
const ACCIAIO = 0xb4bcc3, SCURO = 0x14171b, GIALLO_M = 0xe0b01c
/** Una molla a elica fra due quote, col filo tondo. */
function molla(x, y0, y1, z, R, r, giri) { const P = [], n = giri * 9; for (let i = 0; i <= n; i++) { const a = i / 9 * 2 * PI; P.push(new THREE.Vector3(x + Math.cos(a) * R, y0 + (y1 - y0) * Math.min(1, Math.max(0, (i - 5) / (n - 10))), z + Math.sin(a) * R)) } return anelli(P, r, 5) }
/** Perno della leva, quanto ruota quando la rotaia la preme, e dove appoggiano le molle. */
const LEVA = { x: 0.085, y: 0.035, giro: 0.3, molla: [0.055, 0.2] }
/** Un rullo di poliammide: battistrada chiaro bombato e sporco di grasso agli orli, mozzo incassato, cuscinetto e anello di fermo. Asse y. */
function rullo(R, l) {
  const G = 0x2a2f35, B = 0xd9dde0, S = 0x9aa1a6, h = l / 2, P = [[0, h + 0.008, ACCIAIO], [R * 0.2, h + 0.008, ACCIAIO], [R * 0.24, h + 0.002, ACCIAIO], [R * 0.25, h - 0.008, G], [R * 0.42, h - 0.008, G], [R * 0.44, h - 0.004, SCURO], [R * 0.56, h - 0.004, SCURO], [R * 0.60, h, S], [R * 0.88, h, S], [R * 0.97, h - 0.004, S], [R, h - 0.010, B], [R * 1.012, 0, B]]
  const Q = [...P, ...P.slice(0, -1).reverse().map(([r, y, c]) => [r, -y, c])], n = fine() ? 24 : 12; return griglia(n, Q.length - 1, (i, j) => { const a = i / n * 2 * PI, [r, y, c] = Q[j]; return [Math.cos(a) * r, y, Math.sin(a) * r, c] })
}
/** La morsa ad ammorsamento automatico: ganascia fissa sotto e di fianco alla fune, ganascia mobile sopra, tutt'uno con la leva; due molle la tengono chiusa.
 *  In stazione una rotaia preme il rullo della leva: le molle si schiacciano e la bocca si apre («apre», per istanza). Sopra, la piastra su cui spingono le gomme. */
export function morsa() {
  const GHISA = 0x6f787f, MOLLA = 0xb8321f, LISCIO = 0xd3d9de, fermi = [], leva = [], molle = [], S = (pts) => new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))), est = (pts, l, b = 0.006) => new THREE.ExtrudeGeometry(S(pts), { depth: l - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b * 0.6, bevelSegments: 1 }).translate(0, 0, -l / 2 + b)
  // ganascia fissa: il labbro sotto la fune, la gola e il corpo di ghisa con le nervature
  fermi.push([est([[-0.03, -0.044], [0.05, -0.052], [0.13, -0.085], [0.3, -0.085], [0.33, -0.05], [0.33, 0.035], [0.27, 0.05], [0.1, 0.045], [0.05, 0.02], [0.034, 0.002], [0.026, -0.018], [0, -0.031], [-0.022, -0.026]], 0.2), GHISA])
  for (const z of [-0.105, 0.105]) fermi.push([est([[0.07, -0.05], [0.14, -0.1], [0.36, -0.1], [0.38, 0.03], [0.24, 0.12], [0.13, 0.12], [0.06, 0.04]], 0.026, 0.004), GHISA, 0, 0, z])
  fermi.push([cil(0.024, 0.024, 0.27, 10), LISCIO, LEVA.x, LEVA.y, 0, PI / 2]); for (const z of [-0.138, 0.138]) fermi.push([cil(0.036, 0.036, 0.014, 6), ACCIAIO, LEVA.x, LEVA.y, z, PI / 2], [cil(0.02, 0.02, 0.02, 6), 0x5b636a, 0.3, -0.05, z * 0.9, PI / 2], [cil(0.02, 0.02, 0.02, 6), 0x5b636a, 0.2, -0.07, z * 0.9, PI / 2])
  // la piastra di spinta, lucidata dalle gomme, su due montanti
  fermi.push([est([[-0.30, -0.032], [-0.292, -0.036], [-0.225, 0], [0.225, 0], [0.292, -0.036], [0.30, -0.032], [0.24, 0.012], [-0.24, 0.012]], 0.12, 0.003).rotateY(PI / 2), LISCIO, 0.18, 0.327]) // i capi piegati in giù, perché le gomme ci salgano sopra
  for (const s of [-1, 1]) fermi.push([smussata(0.012, 0.022, 0.4, 0.004), GHISA, 0.18 + s * 0.035, 0.318, 0])
  for (const z of [-0.2, 0.2]) { fermi.push([est([[0.12, 0], [0.24, 0], [0.232, 0.05], [0.207, 0.15], [0.207, 0.235], [0.153, 0.235], [0.153, 0.15], [0.128, 0.05]], 0.018, 0.004), GHISA, 0, 0.085, z], [est([[-0.04, 0], [0.04, 0], [0.012, 0.13], [-0.012, 0.13]], 0.014, 0.003).rotateY(PI / 2), GHISA, 0.18, 0.09, z * 0.93], [smussata(0.09, 0.012, 0.07, 0.003), GHISA, 0.18, 0.318, z], [box(0.1, 0.05, 0.2), GHISA, 0.18, 0.06, z * 0.75])
    fermi.push(...bulloni([[0.15, 0.085, z * 0.62], [0.21, 0.085, z * 0.62]], 'y', 1, 0.009, 0.01), ...bulloni([[0.36, 0.045, z * 0.5], [0.36, 0.045, z * 1.05]], 'y', 1, 0.009, 0.01)) }
  // i rulli di corsa sui loro assi e il perno del braccio
  for (const z of [-0.2, 0.2]) fermi.push([cil(0.022, 0.022, 0.2, 8), LISCIO, 0.4, 0.02, z * 0.55, 0, 0, PI / 2], [box(0.05, 0.05, 0.24), GHISA, 0.36, 0.02, z * 0.7], [rullo(0.066, 0.046), null, 0.47, 0.02, z, 0, 0, PI / 2], [cil(0.018, 0.018, 0.12, 6), LISCIO, 0.42, 0.02, z, 0, 0, PI / 2])
  fermi.push([cil(0.06, 0.06, 0.16, 14), ACCIAIO, 0.33, -0.02, 0, PI / 2], [cil(0.03, 0.03, 0.2, 6), 0x5b636a, 0.33, -0.02, 0, PI / 2])
  // le lingue: accompagnano la fune, così le ruote dei piloni salgono sulla morsa senza scalino
  for (const s of [-1, 1]) fermi.push([new THREE.LatheGeometry([[0.0245, 0.165], [0.027, 0.155], [0.0305, 0.08], [0.034, 0], [0.0375, -0.1], [0.0375, -0.15]].reverse().map(([a, b]) => new THREE.Vector2(a, b)), fine() ? 16 : 8), 0x4a525a, 0, 0, s * 0.25, s * PI / 2], [tornito(0.041, 0.041, 0.022, 16), GHISA, 0, 0, s * 0.128, PI / 2])
  // ganascia mobile e leva, con la testa che schiaccia le molle e il rullo di comando
  const GL = 0x838c94, FIL = [[-0.028, 0.03], [-0.012, 0.03], [0.004, 0.0275], [0.022, 0.012], [0.05, 0.02], [0.1, 0.01], [0.13, 0.06], [0.15, 0.17], [0.3, 0.2], [0.3, 0.232], [0.125, 0.238], [0.103, 0.222], [0.09, 0.17], [0.07, 0.1], [0.045, 0.064], [0.02, 0.046], [-0.024, 0.04]], ANIMA = [[-0.028, 0.03], [-0.012, 0.03], [0.004, 0.0275], [0.022, 0.012], [0.05, 0.02], [0.1, 0.01], [0.13, 0.06], [0.15, 0.17], [0.3, 0.2], [0.3, 0.218], [0.137, 0.222], [0.122, 0.205], [0.108, 0.16], [0.088, 0.095], [0.06, 0.058], [0.02, 0.040], [-0.024, 0.036]]
  // la leva è una fusione: due fianchi alti, l'anima più bassa in mezzo e una nervatura
  leva.push([est(ANIMA, 0.15), GL], ...[-0.066, 0.066].map((z) => [est(FIL, 0.022, 0.004), GL, 0, 0, z]), [est(FIL, 0.012, 0.003), GL, 0, 0, 0], ...bulloni([[0.06, 0.047, 0.034], [0.06, 0.047, -0.034]], 'y', 1, 0.009, 0.012), [cil(0.02, 0.02, 0.1, 8), LISCIO, 0.33, 0.216, 0, 0, 0, PI / 2], [rullo(0.048, 0.04), null, 0.39, 0.216, 0, 0, 0, PI / 2], [box(0.05, 0.014, 0.055), GIALLO_M, 0.17, 0.243, 0.034]) // la tacca gialla dice se è chiusa
  for (const z of [-0.055, 0.055]) { molle.push([molla(0.225, LEVA.molla[0], LEVA.molla[1], z, 0.036, 0.0085, 6), MOLLA]); fermi.push([cil(0.017, 0.017, 0.1, 7), LISCIO, 0.225, 0.09, z], [cil(0.05, 0.05, 0.014, 12), GHISA, 0.225, 0.052, z]); leva.push([cil(0.05, 0.05, 0.012, 12), GHISA, 0.225, 0.197, z]) }
  const dice = (g, tipo) => { const P = g.attributes.position, a = new Float32Array(P.count * 2); for (let i = 0; i < P.count; i++) { a[i * 2] = tipo; a[i * 2 + 1] = tipo === 2 ? Math.min(1, Math.max(0, (P.getY(i) - LEVA.molla[0]) / (LEVA.molla[1] - LEVA.molla[0]))) : 0 } g.setAttribute('leva', new THREE.BufferAttribute(a, 2)); return g }
  return perGrandezza([dice(colorati(fermi), 0), dice(colorati(leva), 1), dice(colorati(molle), 2)])
}
/** La vecchia morsa fissa della biposto: due ganasce strette coi bulloni, sempre chiuse. */
export function morsaFissa() {
  const g = colorati([[box(0.12, 0.1, 0.3), 0x7d868e, 0.05, 0], [box(0.05, 0.11, 0.24), 0x8b949c, -0.045, 0], [cil(0.06, 0.06, 0.2, 12), ACCIAIO, 0.2, 0, 0, 0, 0, PI / 2], [cil(0.075, 0.075, 0.1, 12), 0x5d666e, 0.31, 0, 0, PI / 2], ...[-0.09, 0, 0.09].flatMap((z) => [[cil(0.014, 0.014, 0.24, 6), 0xc3cad0, 0.0, 0.052, z, 0, 0, PI / 2], [cil(0.026, 0.026, 0.02, 6), 0xc3cad0, 0.115, 0.052, z, 0, 0, PI / 2], [cil(0.026, 0.026, 0.02, 6), 0xc3cad0, -0.076, 0.052, z, 0, 0, PI / 2]]), ...[-1, 1].map((s) => [new THREE.CylinderGeometry(0.0285, 0.04, 0.24, 8, 1), 0x3a424a, 0, 0, s * 0.26, s * PI / 2])])
  g.setAttribute('leva', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); return g
}
/** Il materiale delle morse: il ferro vissuto dei veicoli, con la leva e le molle che si muovono. */
function materialeMorsa(ferro) {
  const m = ferro.clone()
  m.onBeforeCompile = (s) => {
    ferro.onBeforeCompile(s); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 leva; attribute float apre;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        if(leva.x>.5&&apre>0.){ float al=-${LEVA.giro}*apre, cc=cos(al), kk=sin(al); vec2 pv=vec2(${LEVA.x},${LEVA.y}), dd=transformed.xy-pv, nuovo=pv+vec2(dd.x*cc-dd.y*kk,dd.x*kk+dd.y*cc); transformed.xy=mix(nuovo,mix(transformed.xy,nuovo,leva.y),step(1.5,leva.x)); }`)
  }
  m.customProgramCacheKey = () => 'morsa'; return m
}
/** Il braccio, dalla morsa al centro del giogo: esce, scende e rientra. */
const BRACCIO = (y1) => [[0.33, 0.02, 0], [0.38, -0.2, 0], [0.4, -0.52, 0], [0.36, -0.86, 0], [0.2, y1 + 0.24, 0], [0, y1, 0]]
function braccio(y1, colore, r = 0.05, piede = [0.33, y1 + 0.06, 0]) {
  // il cavo dei comandi scende lungo il braccio, legato con le fascette; in fondo il soffietto frena il dondolio fra il braccio e il suo appoggio
  const Q = new THREE.CatmullRomCurve3(BRACCIO(y1).map(V3), false, 'catmullrom', 0.25), cavo = [0.12, 0.3, 0.5, 0.68, 0.84].map((k) => { const q = Q.getPoint(k); return [q.x - r - 0.012, q.y, 0.03] })
  return [[tubo(BRACCIO(y1), r, 40, 18), colore], ...morsettiera(0.385, -0.33), [tubo(cavo, 0.009, 18, 6), SCURO], ...cavo.slice(1, 4).map(([x, y]) => [cil(r + 0.008, r + 0.008, 0.018, 18), SCURO, x + r + 0.012, y]),
    ...soffietto([0.405, -0.84, 0], piede), [box(0.09, 0.05, 0.06), colore, 0.385, -0.85]]
}

// ───────── Seggiole
export const STILI = {
  Enzian: { ferro: 0x1b1f24, giogo: 0x23272d, alto: 0.3, sedile: 0x14171b, inserto: 0x2f6db8, fascia: 0x14171b, pannello: 0.02, vetro: 0x2a3742, opacita: 0.4 },
  Rinneralm: { ferro: 0x9ca5ad, giogo: 0xdfe4e8, alto: 0.3, sedile: 0x14171b, inserto: 0x2b3038, fascia: 0xc9d0d6, pannello: 0.02, vetro: 0x33424d, opacita: 0.42 },
  Saxner: { ferro: 0x8f98a0, giogo: 0x3b4249, alto: 0.16, sedile: 0x161a20, inserto: 0x17646b, fascia: 0x0f7d80, pannello: -0.2, vetro: 0x1c2a31, opacita: 0.5 },
  Wasserfalleralm: { ferro: 0x8b949c, giogo: 0x9aa3ab, alto: 0.12, sedile: 0x15181c, inserto: 0x2a3138, fascia: 0x1a8a92, pannello: -0.42, vetro: 0x3a4a52, opacita: 0.42 },
  'Malga Calice': { ferro: 0x24282e, giogo: 0xaab3ba, alto: 0.12, sedile: 0x0f1218, inserto: 0x1647b4, alterno: true, fascia: 0x0b2f9e, pannello: -0.7, vetro: 0x0a3fc4, opacita: 0.62 },
  Blosegg: { ferro: 0xaeb6bd, giogo: 0xaeb6bd, sedile: 0xb3261f, inserto: 0xb3261f, semplice: true, senzaCupola: true },
}
export const PERNO = new THREE.Vector3(0, -2.2, -0.3), ALZATA = -1.75 // dove gira la cupola, e di quanto quando è alzata
export const BARRA = new THREE.Vector3(0, -2.4, -0.44), BARRA_SU = -1.72 // il perno della barra, e di quanto gira quando è su
/** Rettangoli per il numero del veicolo: [largo, alto, x, y, z, giro]. La cella giusta la sceglie l'istanza. */
const targhette = (lista) => mergeGeometries(lista.map(([w, h, x, y, z, g]) => new THREE.PlaneGeometry(w, h).rotateY(g).translate(x, y, z)))
export const largoPosto = (posti) => (posti > 6 ? 0.5 : posti > 4 ? 0.54 : 0.56)

/** Un sedile: guscio, fianchetti imbottiti, inserto colorato con le cuciture e poggiatesta. */
const PROFILO_SEDILE = [[0.2, -3.0], [0.225, -2.945], [0.18, -2.9], [0.06, -2.905], [-0.1, -2.895], [-0.19, -2.86], [-0.235, -2.78], [-0.255, -2.6], [-0.275, -2.44], [-0.285, -2.37], [-0.28, -2.31], [-0.29, -2.22], [-0.325, -2.18], [-0.37, -2.2], [-0.385, -2.34], [-0.375, -2.6], [-0.33, -2.88], [-0.22, -3.0], [0.05, -3.03], [0.2, -3.0]]
const FIANCHI = [-1, -0.985, -0.95, -0.9, -0.83, -0.75, -0.67, -0.64, -0.4, 0, 0.4, 0.64, 0.67, 0.75, 0.83, 0.9, 0.95, 0.985, 1]
// da vicino l'inserto ha due canali cuciti e il cordolo che lo chiude ai lati
const FIANCHI_FINI = [-1, -0.985, -0.95, -0.9, -0.83, -0.75, -0.685, -0.655, -0.625, -0.45, -0.27, -0.225, -0.18, 0, 0.18, 0.225, 0.27, 0.45, 0.625, 0.655, 0.685, 0.75, 0.83, 0.9, 0.95, 0.985, 1]
// lo stesso profilo con i punti in mezzo sulla curva; il terzo numero è la riga di partenza, per sapere dove cadono cuciture e poggiatesta
const SEDILE_FINE = PROFILO_SEDILE.flatMap(([z, y], j, P) => { if (j === P.length - 1) return [[z, y, j]]; const q = (k) => P[Math.min(P.length - 1, Math.max(0, k))], m = (i) => 0.5 * (q(j)[i] + q(j + 1)[i]) + 0.0625 * (q(j)[i] + q(j + 1)[i] - q(j - 1)[i] - q(j + 2)[i]); return j > 13 && j < 16 ? [0, 0.16, 0.24, 0.5, 0.58, 0.84].map((t) => [z + (P[j + 1][0] - z) * t, y + (P[j + 1][1] - y) * t, j + t]) : [[z, y, j], [m(0), m(1), j + 0.5]] })
function sedile(largo, base, dentro) {
  const scuro = new THREE.Color(base).lerp(new THREE.Color(0x59626b), 0.4).getHex(), filo = new THREE.Color(dentro).multiplyScalar(0.55).getHex(), n = SEDILE_FINE.length - 1, dolce = (x, a, b) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x) }
  const ricco = fine(), F = ricco ? FIANCHI_FINI : FIANCHI, logoro = new THREE.Color(dentro).lerp(new THREE.Color(0xb9c2ca), 0.22).getHex()
  return griglia(F.length - 1, n, (i, k) => {
    const u = F[i], [z, y, j] = SEDILE_FINE[k], a = Math.abs(u), davanti = j >= 2 && j <= 11, testa = j >= 10 && j <= 13, seduta = dolce(-j, -5.5, -3.5)
    const tondo = 1 - 0.15 * Math.max(0, (a - 0.78) / 0.22) ** 2, retro = j > 14 && j < 16 && a < 0.8 && ((j * 2) % 1 > 0.3 || (j * 2) % 1 === 0) ? -0.012 : 0, cima = 0.055 * a ** 5 * dolce(j, 9.5, 11) * dolce(-j, -14.6, -13.4), zc = j < 5 || j > 16 ? 0 : -0.31, yc = j < 5 || j > 16 ? -2.95 : -2.5
    // i salsicciotti ai lati, la seduta che accoglie, le cuciture che strozzano l'imbottitura
    const fianco = 0.027 * Math.max(0, Math.sin((a - 0.65) / 0.35 * PI)) * (a > 0.65 ? 1 : 0), mezzo = a < 0.65 ? 0.013 * (1 - (a / 0.65) ** 4) * (1 - 0.75 * Math.exp(-(((j - 5.5) / 0.5) ** 2)) - 0.6 * Math.exp(-(((j - 8) / 0.45) ** 2))) : 0, canale = ricco && !testa ? -0.011 * Math.exp(-(((a - 0.225) / 0.03) ** 2)) + 0.009 * Math.exp(-(((a - 0.655) / 0.018) ** 2)) : 0, gonfio = davanti ? (testa ? 0.012 * (1 - a * a) : fianco + mezzo + canale) : 0
    const colore = a < 0.65 && (davanti || j > 0.4 && j < 2) && !testa ? (Math.abs(j - 5.5) < 0.3 || Math.abs(j - 8) < 0.3 || ricco && Math.abs(a - 0.225) < 0.01 ? filo : ricco && j < 3.4 && a < 0.5 ? logoro : dentro) : davanti || testa ? base : scuro
    const alto = 0.15 * dolce(y, -2.66, -2.2), snello = 1 - 0.3 * dolce(y, -2.84, -2.24) - 0.05 * dolce(y, -2.26, -2.19)
    return [u * largo / 2 * snello, alto + yc + (y - yc) * (tondo + (1 - tondo) * (1 - seduta)) + gonfio * seduta - cima, retro + zc + (z - zc) * (tondo + (1 - tondo) * seduta) + gonfio * (1 - seduta), colore]
  })
}

/** Seggiola a N posti di un impianto: telaio, sedili, cupola (vetro e cornice) e le versioni leggere per lontano. */
export function seggiola(posti, nome) {
  const C = STILI[nome] ?? STILI.Enzian, P = largoPosto(posti), L = posti * P, M = L / 2, F = C.ferro, X = M + 0.06, YG = -1.42
  const xs = Array.from({ length: posti }, (_, i) => -M + P / 2 + i * P), bordoZ = -0.3
  const ferro = [], barra = [] // la barra coi poggiapiedi si alza in stazione: è una maglia a parte
  if (C.semplice) { // la vecchia biposto: un braccio solo a manico d'ombrello, tubi in vista
    ferro.push([gomiti([[0.3, 0, 0], [0.34, -0.5, 0], [0.34, -1.2, 0], [0, -1.62, -0.1], [0, -1.85, -0.3]], 0.04, 0.3), F], [asta([-X, -1.85, -0.3], [X, -1.85, -0.3], 0.03, 7), F])
  } else {
    ferro.push(...braccio(YG, F))
    // il giogo di lamiera, alto al centro, con le due staffe imbottite che tengono l'anello
    const g = M * 0.72, h = C.alto
    ferro.push(...giogo(g, YG, h, C.giogo, -0.05)); for (const s of [-1, 1]) ferro.push(...staffa(s * g, -1.665, -0.1, C.giogo === F ? 0x15181c : C.giogo, s))
    for (const z of [-0.09, 0.09]) ferro.push([asta([0.34, -0.98, z], [M * 0.42, orliGiogo(g, YG, h).su(M * 0.42) + 0.03, z * 0.7 - 0.05], 0.016, 6), ACCIAIO], [asta([0.34, -0.98, z], [0.34 + (M * 0.42 - 0.34) * 0.55, -0.98 + (YG + 0.96 + h * 0.4) * 0.55, z * 0.85 - 0.02], 0.027, 7), SCURO], [cil(0.03, 0.03, 0.05, 7), SCURO, 0.34, -0.98, z, PI / 2]) // i due ammortizzatori che frenano il dondolio
    ferro.push([tubo([[0.42, -0.4, 0.04], [0.5, -0.95, 0.06], [0.62, -1.3, 0.02], [g * 0.9, -1.34, -0.02], [X, -1.66, -0.12]], 0.011, 16, 4), SCURO]) // il cavo che comanda la cupola
  }
  // l'anello: su un fianco, sopra le teste, giù dall'altro, e i due tubi sotto i sedili
  const YA = C.semplice ? -1.85 : -1.68, R = C.semplice ? 0.036 : 0.043, zA = C.semplice ? -0.3 : -0.1
  if (!C.semplice) ferro.push([gomiti([[-X, -2.98, -0.38], [-X, -2.45, -0.46], [-X, YA, zA], [X, YA, zA], [X, -2.45, -0.46], [X, -2.98, -0.38]], R, 0.4, 14), F])
  else for (const s of [-1, 1]) ferro.push([gomiti([[s * X, -1.85, -0.3], [s * X, -2.5, -0.42], [s * X, -3.0, -0.36]], R * 0.8, 0.2), F])
  ferro.push([asta([-X, -3.05, -0.08], [X, -3.05, -0.08], 0.045, 8), 0x1b1f25], [asta([-X, -2.62, -0.41], [X, -2.62, -0.41], 0.03, 7), 0x1b1f25])
  for (const s of [-1, 1]) {
    const x = s * X
    ferro.push([gomiti([[x, -2.98, -0.38], [x, -3.05, -0.1], [x, -2.98, 0.2]], R * 0.9, 0.12), F],
      [box(0.05, 0.09, 0.09), SCURO, x, BARRA.y, BARRA.z])
    barra.push([gomiti([[x, BARRA.y, BARRA.z], [x, -2.46, -0.1], [x, -2.62, 0.3], [x - s * 0.1, -2.66, 0.34]], 0.024, 0.12), F], [box(0.06, 0.06, 0.3), SCURO, x, -2.49, -0.02, 0.32])
    if (!C.semplice) ferro.push(...fianco(s, s * (M + 0.045)), [cil(0.05, 0.05, 0.08, 12), SCURO, x, PERNO.y, PERNO.z - 0.06, 0, 0, PI / 2]) // il perno della cupola
  }
  barra.push([asta([-X + 0.1, -2.66, 0.34], [X - 0.1, -2.66, 0.34], 0.026, 8), F], ...(C.semplice ? [[asta([-X + 0.16, -2.66, 0.34], [X - 0.16, -2.66, 0.34], 0.036, 8), SCURO]] : Array.from({ length: posti + 1 }, (_, i) => { const a = Math.max(-X + 0.14, -M + i * P - P / 2 + 0.045), b = Math.min(X - 0.14, -M + i * P + P / 2 - 0.045); return [asta([a, -2.66, 0.34], [b, -2.66, 0.34], 0.038, 14), SCURO] })))
  // un poggiapiedi per posto: l'asta scende fra le ginocchia, la traversa sta sotto gli sci
  const passi = C.semplice ? [0] : xs
  if (!C.semplice) for (const x of xs) barra.push(...poggiapiedi(x, F === 0x1b1f24 ? 0x8d959c : F, Math.min(0.17, P * 0.36)))
  else for (const x of passi) barra.push([gomiti([[x, -2.66, 0.34], [x, -3.0, 0.37], [x, -3.36, 0.28], [x, -3.47, 0.1]], 0.017, 0.16, 5), F], [asta([x - (C.semplice ? 0.5 : 0.19), -3.47, 0.09], [x + (C.semplice ? 0.5 : 0.19), -3.47, 0.09], 0.02, 6), C.semplice ? F : SCURO])
  const sedili = []
  if (C.semplice) { // doghe rosse
    for (let k = 0; k < 5; k++) sedili.push([box(L - 0.02, 0.028, 0.085), C.sedile, 0, -2.905 - 0.012 * Math.abs(k - 2), 0.17 - k * 0.095], [box(L - 0.02, 0.085, 0.028), C.sedile, 0, -2.76 + k * 0.095, -0.275 - k * 0.018, -0.18])
    for (const s of [-1, 1]) { const x = s * (M - 0.09); ferro.push([gomiti([[x, -2.932, 0.21], [x, -2.945, -0.2], [x, -2.86, -0.285], [x, -2.36, -0.375]], 0.014, 0.08, 8), F]); for (let k = 0; k < 5; k++) ferro.push([cil(0.012, 0.012, 0.012, 6), ACCIAIO, x, -2.888 - 0.012 * Math.abs(k - 2), 0.17 - k * 0.095], [cil(0.012, 0.012, 0.012, 6), ACCIAIO, x, -2.76 + k * 0.095, -0.258 - k * 0.018, PI / 2 - 0.18]) }
  } else { sedili.push([box(L - 0.03, 0.022, 0.47, 0.006), 0x101317, 0, -2.988, -0.05], [box(L - 0.03, 0.06, 0.03, 0.012), 0x101317, 0, -2.962, 0.178], [box(L - 0.03, 0.2, 0.024, 0.006), 0x101317, 0, -2.87, -0.295]); xs.forEach((x, i) => { const pieno = C.alterno && i % 2 === 0; sedili.push([sedile(P - 0.012, C.sedile, C.alterno && !pieno ? 0x1b2028 : C.inserto), null, x]) }) }
  if (!C.semplice) { // un filo di neve sul tubo alto e sul giogo, e lo strato consumato sul bordo dei sedili
    const og = orliGiogo(M * 0.72, YG, C.alto), arcoG = (a, b) => Array.from({ length: 9 }, (_, i) => { const x = a + (b - a) * i / 8; return [x, og.su(x) + 0.006] })
    sedili.push([neveSopra([[-X + 0.42, YA + 0.036], [X - 0.42, YA + 0.036]], zA, 0.075, 0.035, posti), null], [neveSopra(arcoG(-M * 0.7, -0.17), -0.05, 0.1, 0.05, posti + 7), null], [neveSopra(arcoG(0.42, M * 0.7), -0.05, 0.1, 0.045, posti + 13), null])
  }
  // il numero sta sul giogo, davanti e dietro (sulla biposto, sul tubo)
  const orli = orliGiogo(M * 0.72, YG, C.alto ?? 0), yn = C.semplice ? -1.42 : (orli.su(0.33) + orli.giu(0.33)) / 2 , hn = C.semplice ? 0.17 : Math.min(0.15, orli.su(0.33) - orli.giu(0.33) - 0.025), ln = hn / 0.17 * 0.3, xn = C.semplice ? 0.24 : -0.33
  const out = { barra: colorati(barra), numero: targhette([[ln, hn, xn, yn, C.semplice ? 0.01 : -0.022, 0], [ln, hn, xn, yn, C.semplice ? -0.11 : -0.078, PI]]), telaio: colorati(ferro), sedili: colorati(sedili), stile: C, semplice: !!C.semplice }
  if (!C.senzaCupola) Object.assign(out, cupola(posti, C, M))

  // da lontano: poche facce, ma la stessa sagoma: braccio, giogo, anello, sedili, gente e cupola alzata o chiusa
  const poco = [[cassa(0.32, 0.3, 0.32), 0x6f787f, 0.2, 0.05], ...(C.semplice ? [] : [[cassa(0.12, 0.03, 0.58), 0xc3c9ce, 0.18, 0.335]]), [asta([0.36, 0, 0], [0.38, -0.8, 0], 0.05, 4), F], [asta([0.38, -0.8, 0], [0, C.semplice ? -1.85 : YG, C.semplice ? -0.3 : 0], 0.05, 4), F],
    [cassa(L * 0.94, 0.84, 0.09), C.sedile, 0, -2.5, -0.33, -0.1], ...[-1, 1].map((s) => [cassa(0.08, 0.5, 0.66), 0x1a1d21, s * (M + 0.045), -2.8, -0.08]), [cassa(L, 0.09, 0.42), C.inserto, 0, -2.94, 0], [cassa(L, 0.04, 0.04), F, 0, -2.66, 0.34], [cassa(L, 0.04, 0.05), F, 0, -3.47, 0.09]]
  if (!C.semplice) poco.push([lamiera([[-M * 0.72, YG - 0.2], [M * 0.72, YG - 0.2], [0.14, YG - 0.1 + C.alto], [-0.14, YG - 0.1 + C.alto]], 0.1, 0.004), C.giogo, 0, 0, -0.05])
  poco.push([gomiti([[-X, -2.98, -0.38], [-X, -2.45, -0.46], [-X, YA, zA], [X, YA, zA], [X, -2.45, -0.46], [X, -2.98, -0.38]], 0.045, 0.32, 3), F])
  const gente = occupati(posti).flatMap((i) => { const x = seduto(posti, i), c = GIACCHE[(i * 7 + posti) % GIACCHE.length]; return [[cassa(0.36, 0.52, 0.24), c, x, -2.58, -0.12], [new THREE.OctahedronGeometry(0.15, 1), GIACCHE[(i * 5 + 3) % GIACCHE.length], x, -2.17, -0.1], [cassa(0.3, 0.15, 0.44), 0x20262d, x, -2.8, 0.1], [cassa(0.28, 0.5, 0.15), 0x2a3037, x, -3.12, 0.28], [cassa(0.24, 0.03, 1.3), 0x1b56a8, x, -3.4, 0.25]] })
  out.lontanoSu = colorati([...poco, ...gente]); out.lontanoGiu = colorati(poco)
  if (!C.senzaCupola) {
    // Il guscio leggero gira sullo stesso perno di quello vicino. Si istanzia
    // una sola forma per tutta la linea, indipendentemente da chi è a bordo.
    const scuro = new THREE.Color(C.vetro).lerp(new THREE.Color(0x8aa0b4), nome === 'Malga Calice' ? 0.06 : 0.3).getHex(), W = M + 0.11
    const volta = griglia(6, 8, (i, j) => { // la cupola come guscio pieno
      const g = APRE + (CHIUDE - APRE) * j / 8, [t, k] = [[-1, 0.8], [-0.96, 0.97], [-0.5, 1], [0, 1], [0.5, 1], [0.96, 0.97], [1, 0.8]][i], [z, y] = arco(g, k)
      return [t * W, PERNO.y + y, PERNO.z + z, g < C.pannello ? C.fascia : scuro]
    })
    out.lontanoVetro = colorati([[volta, null]])
  }
  return out
}
const GIACCHE = [0xc72a22, 0x1b56a8, 0x14161b, 0xd9a016, 0x2f8f5b, 0xe9edf0, 0x7a2f86, 0xe06a1c]

const APRE = 1.66, CHIUDE = -0.86 // angoli (radianti) del bordo alto e di quello basso, visti dal perno
const arco = (g, k = 1) => [0.92 * k * Math.cos(g), 0.85 * k * Math.sin(g)] // [z, y] rispetto al perno

/** La cupola chiusa, attorno al perno: vetro fumé con gli spigoli tondi, pannello pieno in basso, guarnizioni e maniglia. */
function cupola(posti, C, M) {
  const W = M + 0.11, T = [-1, -0.988, -0.955, -0.88, 0, 0.88, 0.955, 0.988, 1], K = [0.8, 0.9, 0.962, 0.992, 1, 0.992, 0.962, 0.9, 0.8]
  const guscio = (g0, g1, n, f = 1, tinta) => griglia(T.length - 1, n, (i, j) => { const [z, y] = arco(g0 + (g1 - g0) * j / n, K[i] * f); return [T[i] * W, PERNO.y + y, PERNO.z + z, tinta] })
  const fianco = (s, g0, g1, n, f = 1, tinta) => griglia(1, n, (i, j) => { const [z, y] = arco(s > 0 ? g0 + (g1 - g0) * j / n : g1 + (g0 - g1) * j / n, i ? 0.8 * f : 0.05); return [s * W, PERNO.y + y, PERNO.z + z, tinta] })
  const nudo = (g) => { const q = g.toNonIndexed(); return q }
  const vetro = mergeGeometries([guscio(APRE, C.pannello, 14), fianco(-1, APRE, C.pannello, 10), fianco(1, APRE, C.pannello, 10)].map(nudo))
  const bordo = [], luce = new THREE.Color(C.fascia).lerp(new THREE.Color(0xffffff), 0.12).getHex()
  // il pannello pieno, doppio: fuori il colore, dentro il nero
  bordo.push([guscio(C.pannello, CHIUDE, 8, 1.006, C.fascia), null], [fianco(-1, C.pannello, CHIUDE, 6, 1.006, C.fascia), null], [fianco(1, C.pannello, CHIUDE, 6, 1.006, C.fascia), null])
  const riga = (g, r, colore, f = 1.004) => bordo.push([anelli(T.map((t, i) => { const [z, y] = arco(g, K[i] * f); return new THREE.Vector3(t * W, PERNO.y + y, PERNO.z + z) }), r, 6), colore])
  riga(APRE, 0.024, SCURO); riga(CHIUDE, 0.026, SCURO); riga(C.pannello, 0.012, SCURO); riga(0.95, 0.007, SCURO)
  if (C.pannello > -0.1) { riga(C.pannello - 0.1, 0.006, luce); riga(CHIUDE + 0.13, 0.006, luce) } // le nervature del pannello
  for (const s of [-1, 1]) {
    const x = s * (W + 0.004), P = (g, k) => { const [z, y] = arco(g, k); return [x, PERNO.y + y, PERNO.z + z] }
    bordo.push([anelli(Array.from({ length: 12 }, (_, i) => V3(P(APRE + (CHIUDE - APRE) * i / 11, 0.8))), 0.016, 5), SCURO], [asta(P(0, 0.02), P(CHIUDE, 0.8), 0.02, 6), C.ferro], [asta(P(0, 0.02), P(APRE, 0.8), 0.014, 5), C.ferro], [cil(0.06, 0.06, 0.05, 12), SCURO, x, PERNO.y, PERNO.z, 0, 0, PI / 2])
  }
  { const [z, y] = arco(CHIUDE + 0.1, 1.05); bordo.push([gomiti([[-0.35, PERNO.y + y - 0.02, PERNO.z + z - 0.05], [-0.35, PERNO.y + y, PERNO.z + z], [0.35, PERNO.y + y, PERNO.z + z], [0.35, PERNO.y + y - 0.02, PERNO.z + z - 0.05]], 0.012, 0.05, 5), ACCIAIO]) }
  return { vetro, bordo: colorati(bordo) }
}

export const occupati = (posti) => Array.from({ length: posti }, (_, i) => i).filter((i) => posti <= 2 || (i * 5 + posti) % 3 !== 0)
export const seduto = (posti, i) => (i + 0.5 - posti / 2) * largoPosto(posti)
/** Sciatori seduti, rivolti dove va la seggiola. */
export function genteSeduta(F, posti) {
  return gruppoDiGente(F, occupati(posti).map((i) => ({ posa: 'sospeso', giacca: i * 7 + posti, x: seduto(posti, i), y: -3.38, z: -0.08, giro: (i % 3 - 1) * 0.08, scala: posti > 6 ? 0.93 : 0.97 })))
}

// ───────── La cabina da otto: più larga a metà che in cima, montanti chiari, grandi vetri scuri, porte sui fianchi
// Ogni riga del profilo: [quota, mezza larghezza, mezza profondità, raggio degli spigoli]
const PROFILO = [[-3.68, 0.6, 0.62, 0.12], [-3.62, 0.79, 0.8, 0.12], [-3.46, 0.87, 0.87, 0.11], [-2.86, 1.05, 1.0, 0.1], [-2.76, 1.06, 1.01, 0.1], [-2.3, 0.976, 0.965, 0.1], [-1.86, 0.87, 0.9, 0.1], [-1.74, 0.82, 0.86, 0.12], [-1.65, 0.72, 0.77, 0.16], [-1.6, 0.5, 0.56, 0.2], [-1.585, 0.2, 0.26, 0.15]]
/** Il giro della scocca a una quota: p da 0 a 8, i tratti pari sono le facce (+x, +z, −x, −z), i dispari gli spigoli. */
function giro(y, p, f = 0) {
  let i = 0; while (i < PROFILO.length - 2 && y > PROFILO[i + 1][0]) i++
  const A = PROFILO[i], B = PROFILO[i + 1], t = Math.min(1, Math.max(0, (y - A[0]) / (B[0] - A[0]))), [, w0, d0, r0] = A.map((v, k) => v + (B[k] - v) * t)
  const w = w0 + f, d = d0 + f, r = Math.max(0.01, r0 + f), q = ((p % 8) + 8) % 8, k = Math.floor(q), u = q - k, cx = w - r, cz = d - r
  const tonda = 0.045 * Math.min(1, Math.max(0, (y + 3.6) / 0.5)) * Math.min(1, Math.max(0, (-1.6 - y) / 0.25)) * (1 - (2 * u - 1) ** 2) // vetri e lamiere non sono mai piani: tirano in fuori verso il mezzo
  const angolo = (sx, sz, a) => [sx * cx + Math.cos(a) * r, y, sz * cz + Math.sin(a) * r]
  switch (k) {
    case 0: return [w + tonda, y, cz * (2 * u - 1)]
    case 1: return angolo(1, 1, u * PI / 2)
    case 2: return [cx * (1 - 2 * u), y, d + tonda]
    case 3: return angolo(-1, 1, PI / 2 + u * PI / 2)
    case 4: return [-w - tonda, y, cz * (1 - 2 * u)]
    case 5: return angolo(-1, -1, PI + u * PI / 2)
    case 6: return [cx * (2 * u - 1), y, -d - tonda]
    default: return angolo(1, -1, 1.5 * PI + u * PI / 2)
  }
}
/** Un lembo della scocca fra due quote e due punti del giro, sporgente di `f` metri. Le righe cadono sui cambi di piega. */
function lembo(y0, y1, p0, p1, f = 0, fitto = 4) {
  const ys = [y0, ...PROFILO.map((r) => r[0]).filter((y) => y > y0 + 1e-3 && y < y1 - 1e-3), y1], ps = [p0]
  for (let k = Math.floor(p0); k < p1; k++) { const n = k % 2 ? fitto : fitto < 2 ? 2 : y1 - y0 > 0.3 ? 6 : 4; for (let j = 0; j <= n; j++) { const q = k + j / n; if (q > ps.at(-1) + 1e-4 && q < p1 - 1e-4) ps.push(q) } }
  ps.push(p1)
  const g = griglia(ys.length - 1, ps.length - 1, (i, j) => giro(ys[i], ps[j], f)), uv = []
  for (let i = 0; i < ys.length; i++) for (let j = 0; j < ps.length; j++) uv.push(1 - (ps[j] - p0) / (p1 - p0), (ys[i] - y0) / (y1 - y0))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); return g
}
/** Gli angoli tondi di un vetro: la gomma riempie lo spigolo fra montante e traversa. */
function angoli(p0, p1, y0, y1, f, r = 0.09) {
  const g = []; for (const [y, su] of [[y0, 1], [y1, -1]]) { const A = giro(y, p0), B = giro(y, p1), perM = (p1 - p0) / Math.hypot(A[0] - B[0], A[2] - B[2])
    for (const [p, v] of [[p0, 1], [p1, -1]]) g.push([griglia(8, 2, (i, j) => { const a = (su * v < 0 ? i : 8 - i) / 8 * PI / 2, k = j / 2, q = r + 0.004; return giro(y + su * (q - q * Math.sin(a)) * k, p + v * (q - q * Math.cos(a)) * perM * k, f) }), 0x12151a]) } return g
}
const SOTTO = -3.06, SOPRA = -1.8 // dove cominciano e finiscono i vetri

/** Il vano della porta sul lato +x (quello del marciapiede): fra questi due punti del giro la scocca è aperta. */
const VANO = [0.985, 8.015], ANTE = [[0.015, 0.497], [0.503, 0.985]], BASSO = -3.6
export function cabina() {
  const CHIARO = 0xe6eaee, NERO = 0x12151a, ARG = 0xa7b0b8, TETTO = -1.6
  const LAM = 0x9aa3ab, GHISA = 0x59626a, ferro = [...braccio(-1.40, 0x8d959d, 0.055, [0.40, -1.30, 0]),
    // il braccio finisce in un mozzo passante fra due guance; la traversa poggia su quattro tamponi di gomma e questi sulle longherine del tetto
    [tornito(0.082, 0.082, 0.24, 24), GHISA, 0, -1.41, 0, PI / 2], [tornito(0.034, 0.034, 0.36, 16), ACCIAIO, 0, -1.41, 0, PI / 2], ...[-1, 1].flatMap((s) => bulloni([[0, -1.41, s * 0.168]], 'z', s, 0.026, 0.022)),
    [smussata(0.94, 0.07, 0.15, 0.014), LAM, 0, -1.495, 0], [smussata(0.98, 0.014, 0.21, 0.004), LAM, 0, -1.463, 0],
    ...[-1, 1].map((s) => [new THREE.ExtrudeGeometry(new THREE.Shape([[-0.17, -1.47], [0.17, -1.47], [0.085, -1.37], [0.05, -1.335], [-0.05, -1.335], [-0.085, -1.37]].map(([x, y]) => new THREE.Vector2(x, y))), { depth: 0.02, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 1 }), LAM, 0, 0, s * 0.142 - 0.01]),
    ...[-1, 1].map((s) => [smussata(0.09, 0.19, 0.012, 0.004), LAM, 0.40, -1.375, s * 0.035]), [smussata(0.13, 0.014, 0.12, 0.004), LAM, 0.40, -1.462, 0]]
  for (const x of [-0.4, 0.4]) { ferro.push([smussata(0.12, 0.045, 1.02, 0.01), LAM, x, TETTO + 0.018, 0], [smussata(0.18, 0.012, 0.24, 0.004), GHISA, x, -1.553, 0], ...bulloni([-0.4, -0.3, 0.3, 0.4].map((z) => [x, -1.559, z]), 'y', 1, 0.012, 0.014)); for (const z of [-0.065, 0.065]) ferro.push([tornito(0.036, 0.044, 0.026, 16), SCURO, x, -1.54, z], ...bulloni([[x, -1.457, z]], 'y', 1, 0.013, 0.016)) }
  for (const s of [-1, 1]) ferro.push([gomiti([[s * 0.6, -1.7, -0.72], [s * 0.6, -1.56, -0.6], [s * 0.6, -1.56, 0.6], [s * 0.6, -1.7, 0.72]], 0.024, 0.12), ARG], ...[-0.6, 0.6].map((z) => [smussata(0.07, 0.012, 0.09, 0.004), ARG, s * 0.6, -1.678, z * 1.17, z > 0 ? 0.35 : -0.35]))
  const guscio = [[lembo(-3.68, BASSO, 0, 8), CHIARO], [lembo(BASSO, SOTTO, ...VANO), CHIARO], [lembo(SOPRA, -1.585, 0, 8), CHIARO], [box(0.4, 0.006, 0.5), CHIARO, 0, -1.584], [box(1.24, 0.02, 1.26), 0x4d545b, 0, -3.675]]
  // dentro: il rivestimento di plastica dei montanti e la fascia grigia sotto i vetri
  for (const c of [1, 3, 5, 7]) guscio.push([lembo(SOTTO, SOPRA, c - 0.03, c + 1.03, -0.028), 0xaab1b7]); guscio.push([lembo(BASSO, SOTTO - 0.03, 1.02, 6.98, -0.03, 2), 0x7f878e])
  // montanti sugli spigoli e sui lati delle porte
  for (const c of [1, 3, 5, 7]) guscio.push([lembo(SOTTO - 0.02, SOPRA + 0.02, c - 0.045, c + 1.045, 0.014), CHIARO])
  for (const c of [4]) for (const u of [0.27, 0.73]) guscio.push([lembo(SOTTO, SOPRA, c + u - 0.014, c + u + 0.014, 0.012), CHIARO])
  const nero = [], ante = [[], []]
  // guarnizioni di gomma: sopra, sotto, attorno ai montanti, in mezzo alle porte; fughe della scocca
  nero.push([lembo(SOTTO - 0.035, SOTTO + 0.02, ...VANO, 0.006), NERO], [lembo(SOPRA - 0.02, SOPRA + 0.03, 0, 8, 0.006), NERO], [lembo(-3.5, -3.485, ...VANO, 0.004), 0x3a4148], [lembo(-1.752, -1.74, 0, 8, 0.004), 0x3a4148])
  for (const c of [1, 3, 5, 7]) nero.push([lembo(SOTTO, SOPRA, c - 0.062, c + 1.062, 0.007), NERO])
  for (const c of [2, 6]) nero.push(...angoli(c + 0.062, c + 0.938, SOTTO + 0.018, SOPRA - 0.018, 0.008, 0.13)); nero.push(...angoli(4.01, 4.27, SOTTO + 0.018, SOPRA - 0.018, 0.008), ...angoli(4.73, 4.99, SOTTO + 0.018, SOPRA - 0.018, 0.008))
  for (const c of [0, 4]) {
    const s = c ? -1 : 1, A = (z) => (c ? nero : ante[z < 0 ? 0 : 1]) // quello che sta sulla porta del marciapiede si muove con le ante
    if (c) nero.push([lembo(-3.6, SOPRA, c + 0.485, c + 0.515, 0.013), NERO]); for (const u of [0.02, 0.98]) nero.push([lembo(-3.6, SOTTO, c + u - 0.006, c + u + 0.006, 0.006), 0x3a4148])
    nero.push([box(0.05, 0.035, 1.5), ARG, s * 0.86, -1.79], [box(0.05, 0.05, 1.6), 0x5d656d, s * 0.88, -3.52]) // le guide delle porte
    // Il profilo più largo richiede 126 mm fra i denti. La sponda
    // lascia spazio alle code rialzate senza spostare la presa sul paio.
    for (const z of [-0.45, 0.45]) {
      A(z).push([smussata(0.196, 0.035, 0.63, 0.012), 0x3a4047, s * 1.018, -3.42, z], [smussata(0.022, 0.10, 0.63, 0.009), ARG, s * 1.114, -3.385, z], [smussata(0.02, 0.16, 0.60, 0.008), ARG, s * 0.985, -3.32, z, 0, 0, s * 0.28])
      for (const [y, x] of [[-3.1, 1.03], [-3.30, 0.995]]) { A(z).push([asta([s * x, y, z - 0.31], [s * x, y, z + 0.31], 0.015, 8), ARG]); for (let k = 0; k < 5; k++) A(z).push([tornito(0.0085, 0.009, 0.12, 8), SCURO, s * (x + 0.055), y, z - 0.29 + k * 0.145, 0, 0, -s * PI / 2]) }
      for (const e of [-0.24, 0.24]) A(z).push([gomiti([[s * 0.955, -3.05, z + e], [s * 1.03, -3.08, z + e], [s * 0.995, -3.30, z + e], [s * 0.985, -3.40, z + e]], 0.011, 0.04, 7), 0x5d656d])
    }
    for (const z of [-0.1, 0.1]) A(z).push([box(0.03, 0.26, 0.035), ARG, s * 1.06, -2.62, z]) // maniglie
  }
  // i paracolpi tondi nel punto più largo e lo zoccolo
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) nero.push([box(0.16, 0.014, 0.26), 0x8d959d, sx * 0.62, -3.69, sz * 0.62], [smussata(0.13, 0.04, 0.24, 0.014), SCURO, sx * 0.62, -3.712, sz * 0.62])
  // i paracolpi: una fascia di gomma stampata che abbraccia lo spigolo nel punto più largo, con la scanalatura in mezzo e due viti
  const FASCIA = [[-2.885, -0.004], [-2.875, 0.018], [-2.855, 0.032], [-2.80, 0.036], [-2.79, 0.026], [-2.77, 0.026], [-2.76, 0.036], [-2.705, 0.032], [-2.685, 0.018], [-2.675, -0.004]]
  for (const c of [1, 3, 5, 7]) { nero.push([griglia(FASCIA.length - 1, 16, (i, j) => { const u = j / 16, capo = Math.min(1, Math.min(u, 1 - u) / 0.09) ** 0.5, [y, f] = FASCIA[i]; return giro(-2.78 + (y + 2.78) * (0.72 + 0.28 * capo), c - 0.05 + 1.1 * u, -0.004 + (f + 0.004) * capo) }), SCURO])
    for (const u of [0.18, 0.82]) { const [x, y, z] = giro(-2.78, c + u, 0.028); nero.push([new THREE.SphereGeometry(0.011, 8, 6), 0x8d959d, x, y, z]) } }
  // le due ante: pannello, cornice chiara attorno al vetro, gomma sullo spigolo che chiude
  ANTE.forEach(([p, q], k) => {
    const o = k ? p : q, e = k ? q : p, S = (u, f) => [Math.min(u, u + f), Math.max(u, u + f)], v = k ? 1 : -1
    ante[k].push([lembo(BASSO, SOTTO, p, q, 0.004), CHIARO], [lembo(SOTTO - 0.035, SOTTO + 0.02, p, q, 0.012), NERO], [lembo(SOPRA - 0.035, SOPRA, p, q, 0.012), NERO], [lembo(SOTTO, SOPRA, ...S(o, v * 0.022), 0.014), NERO], [lembo(SOTTO, SOPRA, ...S(e, -v * 0.02), 0.012), NERO], [lembo(BASSO, SOTTO, ...S(e, -v * 0.03), 0.012), CHIARO], ...angoli(p + 0.012, q - 0.012, SOTTO + 0.015, SOPRA - 0.03, 0.013, 0.12),
      [lembo(BASSO + 0.07, SOTTO - 0.05, p, q, -0.03, 2), 0x8b939a], [lembo(BASSO + 0.07, BASSO + 0.17, p, q, -0.037, 2), 0x2b3036], [lembo(BASSO + 0.165, BASSO + 0.18, p, q, -0.041, 2), ARG], [lembo(-3.25, -3.238, p + 0.05, q - 0.05, -0.035, 2), 0x646c73], [lembo(BASSO + 0.02, SOPRA, k ? p - 0.007 : q - 0.004, k ? p + 0.004 : q + 0.007, k ? 0.001 : -0.002), NERO], // dentro il pannello grigio, in mezzo le due gomme che si toccano
      [box(0.05, 0.1, 0.05), 0x6b747c, 0.875, -1.79, v * 0.2], [box(0.05, 0.1, 0.05), 0x6b747c, 0.875, -1.79, v * 0.55], [cil(0.024, 0.024, 0.05, 8), SCURO, 0.86, -1.755, v * 0.2, 0, 0, PI / 2], [cil(0.024, 0.024, 0.05, 8), SCURO, 0.86, -1.755, v * 0.55, 0, 0, PI / 2],
      [lembo(BASSO + 0.02, BASSO + 0.05, p, q, 0.008), 0x3a4148], [lembo(SOTTO - 0.2, SOTTO - 0.185, p + 0.03, q - 0.03, 0.007), 0xb9c1c8]) // la fuga in basso e la piega della lamiera
  })
  // ── dentro. Otto sedute sagomate su due panche: cuscino che accoglie, bordi gonfi, cuciture, schienale che segue la schiena
  const SED = [[0.500, -3.205], [0.462, -3.195], [0.446, -3.165], [0.446, -3.130], [0.462, -3.103], [0.500, -3.090], [0.580, -3.088], [0.680, -3.098], [0.775, -3.104], [0.828, -3.092], [0.853, -3.045], [0.862, -2.960], [0.869, -2.870], [0.877, -2.770], [0.888, -2.670], [0.900, -2.590], [0.920, -2.548], [0.946, -2.538], [0.964, -2.560]], FU = [-1, -0.94, -0.84, -0.72, -0.66, -0.62, -0.3, 0, 0.3, 0.62, 0.66, 0.72, 0.84, 0.94, 1]
  const poltrona = (x0, v) => griglia(FU.length - 1, SED.length - 1, (i, j) => {
    const u = FU[v < 0 ? i : FU.length - 1 - i], a = Math.abs(u), [d, y] = SED[j], su = Math.min(1, Math.max(0, (j - 8) / 3)), [d0, y0] = [0.96, -3.24], bordo = a > 0.97 ? 0.90 : a > 0.9 ? 0.972 : 1, dentro = j > 4 && j < 16
    const g = !dentro ? 0 : a > 0.64 ? 0.016 * Math.sin((a - 0.64) / 0.36 * PI) : 0.011 * (1 - (a / 0.64) ** 4) * (j === 13 ? 0.25 : 1) - (j === 7 || j === 8 ? 0.007 * (1 - a) : 0)
    return [x0 + u * 0.196, y0 + (y - y0) * (1 - (1 - bordo) * (1 - su) * 0.55) - (j > 14 ? 0.030 * a ** 6 : 0) + g * (1 - su), v * (d0 + (d - d0) * (1 - (1 - bordo) * (0.35 + 0.65 * su)) - g * su), a > 0.6 && a < 0.67 || dentro && a < 0.6 && j === 13 ? 0x0f1f3c : a > 0.67 || j < 4 || j > 15 ? 0x1b2430 : 0x2b5290]
  })
  for (const z of [-1, 1]) {
    for (let k = 0; k < 4; k++) nero.push([poltrona(-0.6 + k * 0.4, z), null])
    // la panca: pianale, tubo davanti, mensole piegate, e sotto la bocca dell'aria calda
    nero.push([smussata(1.64, 0.035, 0.44, 0.012), 0x59626a, 0, -3.215, z * 0.70], [asta([-0.80, -3.222, z * 0.475], [0.80, -3.222, z * 0.475], 0.019, 10), ARG], [smussata(1.56, 0.34, 0.035, 0.012), 0x8b939a, 0, -3.39, z * 0.80])
    for (const x of [-0.55, 0.55]) nero.push([gomiti([[x, -3.235, z * 0.50], [x, -3.27, z * 0.62], [x, -3.53, z * 0.76]], 0.016, 0.08, 8), ARG], [smussata(0.09, 0.012, 0.07, 0.003), ARG, x, -3.545, z * 0.755]); for (let k = 0; k < 5; k++) nero.push([box(0.62, 0.014, 0.012), 0x23282e, 0, -3.47 + k * 0.032, z * 0.780])
    // il davanzale stampato sotto il vetro e il corrimano sopra lo schienale, coi suoi tre piedini
    nero.push([smussata(1.50, 0.035, 0.075, 0.014), 0xaab1b7, 0, -3.045 + 0.51, z * 0.955], [asta([-0.74, -2.475, z * 0.905], [0.74, -2.475, z * 0.905], 0.015, 10), ARG]); for (const x of [-0.7, 0, 0.7]) nero.push([asta([x, -2.52, z * 0.935], [x, -2.475, z * 0.905], 0.010, 7), ARG])
    // Le due traverse del finestrino seguono il restringimento della scocca. Quattro collari per traversa.
    for (const y of [-2.16, -1.93]) {
      const [lato, , fondo] = giro(y, 2, -0.035), d = z * fondo
      nero.push([asta([-lato, y, d], [lato, y, d], 0.013, 8), 0xc5cbd0])
      if (!fine()) continue
      for (const p of [-0.97, -0.73, -0.24, 0.24, 0.73, 0.97]) {
        const x = p * lato, estremo = Math.abs(p) > 0.9
        nero.push([new THREE.CylinderGeometry(0.026, 0.026, estremo ? 0.062 : 0.023, 8), NERO, x, y, d, 0, 0, PI / 2])
        if (!estremo) {
          const prof = 0.026 + 0.045 * (1 - p * p)
          nero.push([cassa(0.02, 0.035, prof), SCURO, x, y, d + z * prof / 2])
        }
      }
    }
  }
  // pavimento di gomma a bolli (i bolli li disegna il materiale), profili d'alluminio, soglia della porta, griglia dove cola la neve
  nero.push([smussata(1.62, 0.024, 1.62, 0.008), 0x454c53, 0, -3.562]); for (const z of [-0.44, 0.44]) nero.push([smussata(1.56, 0.014, 0.022, 0.004), ARG, 0, -3.548, z])
  nero.push([smussata(0.10, 0.018, 1.36, 0.005), ARG, 0.795, -3.549, 0], [smussata(0.30, 0.008, 0.16, 0.003), 0x8d959d, 0.52, -3.546, 0]); for (let k = -3; k <= 3; k++) nero.push([box(0.24, 0.004, 0.009), 0x14181c, 0.52, -3.541, k * 0.019])
  // pareti: zoccolo di gomma che gira, due nervature, fascia d'alluminio in alto
  nero.push([lembo(-3.56, -3.45, 1.03, 6.97, -0.038, 3), 0x2b3036], [lembo(-3.452, -3.436, 1.03, 6.97, -0.042, 3), ARG]); for (const y of [-3.30, -3.20]) nero.push([lembo(y, y + 0.012, 3.2, 4.8, -0.036, 2), 0x646c73])
  // il cielo: pannello bombato, plafoniera a led dentro la sua cornice, bocchette
  nero.push([griglia(28, 5, (i, j) => { const a = -i / 28 * 2 * PI, q = [0, 0.5, 0.82, 0.93, 0.98, 1][j], e = (x) => Math.sign(x) * Math.abs(x) ** 0.42; return [e(Math.cos(a)) * q * 0.735, -1.652 - 0.060 * q ** 9, e(Math.sin(a)) * q * 0.775, j > 3 ? 0xb4bbc1 : 0xd9dee2] }), null])
  { const pista = (l, h) => Array.from({ length: 24 }, (_, i) => { const a = (i + 0.5) / 24 * 2 * PI; return [Math.cos(a) * h + Math.sign(Math.cos(a)) * l, Math.sin(a) * h] }); nero.push([lamiera(pista(0.46, 0.078), 0.022, 0.006).rotateX(PI / 2), 0x8d959d, 0, -1.664], [lamiera(pista(0.45, 0.052), 0.016, 0.005).rotateX(PI / 2), 0xfffaf0, 0, -1.674]) }
  for (const z of [-1, 1]) {
    nero.push([gomiti([[-0.66, -1.69, z * 0.60], [-0.66, -1.85, z * 0.62], [0.66, -1.85, z * 0.62], [0.66, -1.69, z * 0.60]], 0.0165, 0.08, 10), ARG]); for (const x of [-0.66, 0.66]) nero.push([tornito(0.034, 0.034, 0.012, 14), ARG, x, -1.70, z * 0.60]); nero.push([smussata(0.42, 0.034, 0.045, 0.012), SCURO, 0, -1.85, z * 0.62])
    for (const x of [-0.42, 0.42]) { nero.push([smussata(0.30, 0.018, 0.12, 0.007), 0x3a4148, x, -1.668, z * 0.42]); for (let k = -2; k <= 2; k++) nero.push([box(0.26, 0.008, 0.009), 0x15191d, x, -1.679, z * 0.42 + k * 0.021]) }
    // la maniglia per salire, ai lati della porta: tubo piegato giallo con le sue flange
    nero.push([gomiti([[0.80, -2.92, z * 0.80], [0.735, -2.88, z * 0.735], [0.705, -2.25, z * 0.705], [0.755, -2.21, z * 0.755]], 0.0145, 0.06, 10), 0xd9b01c]); for (const y of [-2.92, -2.21]) nero.push([tornito(0.028, 0.028, 0.014, 12), ARG, y < -2.5 ? 0.80 : 0.757, y, z * (y < -2.5 ? 0.80 : 0.757), PI / 2, z * PI / 4, 0])
  }
  for (const z of [-1, 1]) nero.push([smussata(0.145, 0.27, 0.034, 0.012), 0xd7dce0, -0.862, -2.24, z * 0.862, 0, z > 0 ? 3 * PI / 4 : PI / 4]); nero.push([tornito(0.017, 0.017, 0.014, 14), 0xc81e1e, -0.838, -2.302, 0.838, PI / 2, 0, PI / 4]) // interfono e cartello: la faccia stampata sta sulla targa
  // il finestrino scorrevole in alto, sul lato chiuso
  nero.push([lembo(-2.13, -2.11, 4.28, 4.72, 0.01), NERO], [lembo(-2.13, SOPRA, 4.49, 4.51, 0.01), NERO], [box(0.03, 0.05, 0.07), ARG, -0.965, -2.06, 0.05])
  // sopra la porta la trave del meccanismo coi due bracci; sul tetto l'antenna, il faretto a led, la botola e le prese d'aria
  ferro.push([box(0.07, 0.07, 1.5), 0x6b747c, 0.83, -1.735], [cil(0.03, 0.03, 0.22, 8), ACCIAIO, 0.8, -1.7, 0, PI / 2]); for (const z of [-0.32, 0.32]) ferro.push([asta([0.8, -1.69, z * 0.3], [0.88, -1.7, z], 0.012, 5), ACCIAIO], [cil(0.022, 0.022, 0.03, 8), SCURO, 0.885, -1.715, z])
  nero.push([cil(0.005, 0.009, 0.42, 5), SCURO, -0.56, -1.36, -0.5, 0.12], [cil(0.03, 0.035, 0.05, 8), SCURO, -0.56, -1.575, -0.5], [box(0.34, 0.05, 0.1), 0x3a4148, 0, -1.665, 0.74, 0.5], [box(0.28, 0.012, 0.06), 0xf4f8ff, 0, -1.67, 0.79, 0.5 + PI / 2], [box(0.36, 0.04, 0.36), 0xcfd5da, -0.3, -1.575, 0.46], [cil(0.05, 0.05, 0.03, 8), SCURO, -0.3, -1.55, 0.46])
  // la neve che viaggia sul tetto: più alta in mezzo, mangiata dove passa il castelletto
  nero.push([griglia(64, 14, (i, j) => { // la griglia quadrata si piega in un cerchio schiacciato; l'orlo è mangiato dal vento, con qualche dente dove un pezzo è già scivolato
    const a = i / 64 * 2 * PI, q = (j / 14) ** 0.8, c = Math.cos(a), k = Math.sin(a), e = (x) => Math.sign(x) * Math.abs(x) ** 0.7, dente = Math.max(0, Math.sin(a * 2 + 0.7)) ** 6 * 0.14 + Math.max(0, Math.sin(a * 3 - 1.1)) ** 9 * 0.1
    const orlo = 0.97 - dente + 0.035 * Math.sin(a * 5 + 1) + 0.022 * Math.sin(a * 11 + 2.3) + 0.013 * Math.sin(a * 23), x = e(c) * q * 0.69 * orlo, z = e(k) * q * 0.74 * orlo, onda = Math.sin(x * 7.3 + z * 4.1 + 1) * 0.6 + Math.sin(x * 3.1 - z * 8.7) * 0.4 + Math.sin(x * 19 + z * 13) * 0.18
    const scavo = Math.exp(-((z / 0.15) ** 4)) * (Math.abs(x) < 0.55 ? 1 : 0.4) * 0.05 + Math.exp(-(((x + 0.3) / 0.25) ** 6) - ((z - 0.46) / 0.25) ** 6) * 0.075, h = Math.max(0, 1 - q ** 7) ** 0.45
    return [x, -1.668 + h * (0.118 + 0.022 * onda - scavo) + 0.018 * (1 - q * q), z, q > 0.95 ? 0xd3deeb : 0xf2f6fb] }), null])
  const vetro = lembo(SOTTO, SOPRA, ...VANO, -0.006)
  const numero = mergeGeometries([[2.38, 2.62], [6.38, 6.62], [4.42, 4.58]].map(([a, b]) => lembo(-3.4, -3.2, a, b, 0.006)))
  const lontano = colorati([[cassa(0.32, 0.3, 0.32), 0x6f787f, 0.2, 0.05], [cassa(0.12, 0.03, 0.58), 0xc3c9ce, 0.18, 0.335], [asta([0.36, 0, 0], [0.38, -0.85, 0], 0.055, 4), 0x8d959d], [asta([0.38, -0.85, 0], [0, -1.5, 0], 0.055, 4), 0x8d959d], [lembo(-3.68, SOTTO, 0, 8, 0, 1), CHIARO], [lembo(SOTTO, SOPRA, 0, 8, -0.004, 1), 0x1a2530], [lembo(SOPRA, -1.585, 0, 8, 0, 1), CHIARO], [cassa(0.4, 0.006, 0.5), CHIARO, 0, -1.584],
    ...[1, 3, 5, 7].map((c) => [lembo(SOTTO, SOPRA, c - 0.05, c + 1.05, 0.012, 1), CHIARO]), ...[0, 4].flatMap((c) => [0.27, 0.73].map((u) => [lembo(SOTTO, SOPRA, c + u - 0.016, c + u + 0.016, 0.01, 1), CHIARO])), ...[-1, 1].map((s) => [cassa(0.12, 0.36, 1.5), 0x7d868e, s * 1.02, -3.25])])
  return { ferro: colorati(ferro), guscio: colorati(guscio), vetro, nero: colorati(nero), ante: ante.map(colorati), vetriAnte: ANTE.map(([a, b]) => lembo(SOTTO, SOPRA, a, b, -0.004)), numero, lontano }
}
/** Il marchio della skiarea in basso sulle due testate vetrate, come sulle cabine vere. */
export function targaCabina() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d')
  const forma = (colore, ...p) => { x.fillStyle = colore; x.beginPath(); x.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.fill() }, scrive = (s, px, X, Y, w, colore = '#1a2430', peso = 700) => { x.fillStyle = colore; x.font = `${peso} ${px}px "Barlow Condensed", sans-serif`; x.fillText(s, X, Y, w) }
  x.fillStyle = 'rgba(8,11,15,.82)'; x.fillRect(0, 0, 512, 256)
  forma('#d3222a', 60, 128, 92, 36, 124, 36, 128, 128, 100, 128, 104, 72, 84, 128); forma('#2076c8', 132, 128, 136, 58, 188, 36, 240, 128, 202, 128, 178, 78, 162, 128)
  x.textAlign = 'left'; x.textBaseline = 'middle'; scrive('Ratschings-Jaufen', 46, 60, 168, 420, '#fff'); scrive('Racines-Giovo', 46, 60, 214, 420, '#fff')
  // interfono (512–640), portata e divieti (640–768)
  x.fillStyle = '#e2e6e9'; x.fillRect(512, 0, 256, 256); x.textAlign = 'center'; scrive('SOS', 34, 576, 26, 100, '#b3221c', 800); for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) if (Math.hypot(i - 3, j - 3) < 3.6) { x.fillStyle = '#20262c'; x.beginPath(); x.arc(546 + i * 10, 62 + j * 10, 3, 0, 7); x.fill() } scrive('PREMERE · DRÜCKEN', 17, 576, 226, 112); x.strokeStyle = '#8d959d'; x.lineWidth = 3; x.beginPath(); x.arc(576, 178, 24, 0, 7); x.stroke()
  scrive('8', 74, 678, 44, 50, '#17427c', 800); scrive('PERS.', 22, 728, 30, 60, '#17427c'); scrive('640 kg', 22, 728, 56, 66, '#17427c')
  for (let k = 0; k < 4; k++) { const X = 674 + (k % 2) * 60, Y = 118 + (k >> 1) * 62; x.fillStyle = '#fff'; x.beginPath(); x.arc(X, Y, 25, 0, 7); x.fill(); x.fillStyle = '#1a2026'; if (k === 0) { x.fillRect(X - 16, Y - 3, 26, 7); x.fillRect(X + 12, Y - 3, 4, 7) } else if (k === 1) { x.fillRect(X - 13, Y - 14, 26, 28); x.fillStyle = '#fff'; x.fillRect(X - 1, Y - 14, 2, 28) } else if (k === 2) { x.beginPath(); x.arc(X - 4, Y - 11, 5, 0, 7); x.fill(); x.fillRect(X - 9, Y - 5, 10, 18); x.fillRect(X, Y - 3, 14, 4) } else { x.fillRect(X - 9, Y - 4, 18, 14); x.fillRect(X - 3, Y - 13, 6, 9) } x.strokeStyle = '#c8202a'; x.lineWidth = 6; x.beginPath(); x.arc(X, Y, 23, 0, 7); x.moveTo(X - 16, Y - 16); x.lineTo(X + 16, Y + 16); x.stroke() } scrive('VIETATO · VERBOTEN', 15, 704, 236, 118)
  // la cartina delle piste (0–512, sotto)
  { const cielo = x.createLinearGradient(0, 256, 0, 400); cielo.addColorStop(0, '#6fa6d8'); cielo.addColorStop(1, '#d8e8f4'); x.fillStyle = cielo; x.fillRect(0, 256, 512, 256); forma('#c3d2e2', 0, 372, 60, 318, 104, 344, 170, 290, 236, 338, 300, 300, 372, 346, 430, 308, 512, 356, 512, 512, 0, 512); forma('#f2f6fa', 0, 420, 90, 350, 190, 326, 280, 352, 380, 330, 512, 392, 512, 512, 0, 512); for (let i = 0; i < 260; i++) { const a = Math.sin(i * 91.7) * 9999, b = Math.sin(i * 47.3) * 9999, X = (a - Math.floor(a)) * 512, Y = 420 + (b - Math.floor(b)) ** 0.7 * 88; forma('#2f5c46', X, Y - 9, X + 4, Y, X - 4, Y) }
    const pista = (k, w, ...p) => { x.strokeStyle = k; x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); x.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 4) x.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3]); x.stroke() }; pista('#1f62b8', 6, 190, 334, 150, 390, 190, 420, 230, 450, 200, 496); pista('#c8202a', 6, 280, 356, 330, 400, 280, 436, 240, 470, 214, 498); pista('#1f62b8', 6, 380, 336, 420, 400, 350, 430, 290, 460, 226, 500); pista('#16191d', 6, 100, 352, 90, 410, 140, 440, 180, 470, 190, 498); pista('#30363c', 2.5, 206, 498, 200, 420, 194, 332); pista('#30363c', 2.5, 220, 498, 310, 420, 384, 334)
    x.fillStyle = 'rgba(255,255,255,.9)'; x.fillRect(0, 256, 512, 34); x.textAlign = 'left'; scrive('Racines-Giovo · Ratschings-Jaufen', 24, 14, 274, 330, '#17427c'); x.textAlign = 'right'; scrive('1300–2150 m', 22, 500, 274, 130, '#17427c') }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8
  const parte = (g, X, Y, w, h, specchia) => { const q = g.index ? g.toNonIndexed() : g, U = q.attributes.uv; for (let i = 0; i < U.count; i++) U.setXY(i, (X + (specchia ? 1 - U.getX(i) : U.getX(i)) * w) / 1024, 1 - (Y + (1 - U.getY(i)) * h) / 512); return q }
  const g = mergeGeometries([parte(lembo(-3.04, -2.62, 2.02, 2.98, 0.002), 0, 0, 512, 256), parte(lembo(-3.04, -2.62, 6.02, 6.98, 0.002), 0, 0, 512, 256), parte(new THREE.PlaneGeometry(0.122, 0.244).rotateY(3 * PI / 4).translate(-0.862 + 0.0128, -2.24, 0.862 - 0.0128), 512, 0, 128, 256), parte(new THREE.PlaneGeometry(0.122, 0.244).rotateY(PI / 4).translate(-0.862 + 0.0128, -2.24, -0.862 + 0.0128), 640, 0, 128, 256), parte(lembo(-3.43, -3.09, 4.31, 4.69, -0.039), 0, 256, 512, 256, true)])
  return { g, m: new THREE.MeshStandardMaterial({ map: t, roughness: 0.25, metalness: 0.2, side: THREE.DoubleSide, transparent: true }) }
}
/** Quattro persone sedute in cabina, due per panca, faccia a faccia. */
export const POSTI_CABINA = [[-0.42, -0.6, 0, 1], [0.42, -0.6, 0, 3], [-0.42, 0.6, PI, 4], [0.42, 0.6, PI, 6]].map(([x, z, giro, giacca]) => ({ posa: 'cabina', giacca, x, y: -3.54, z, giro, scala: 0.88 }))
export const genteCabina = (F) => gruppoDiGente(F, POSTI_CABINA)
/** Gli sci di chi è dentro, infilati a coppie nei portasci della porta chiusa, soletta contro soletta: gli stessi disegni della gente in pista. */
export function sciCabina() {
  return unite([[-0.55, 3], [-0.405, 8], [-0.26, 1], [0.33, 13], [0.475, 20]].map(([z, n]) => { const id = sceltaGente(n).sci; return portata(id, { livello: 'lontano' }).clone().applyMatrix4(new THREE.Matrix4().makeRotationZ(-0.09).setPosition(-1.085, -3.4, z).multiply(piantato(id, 0, 0, 0, { giro: 0 }))) }))
}

const RUMORE = `float hV(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
  float gV(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hV(i),hV(i+vec2(1,0)),f.x),mix(hV(i+vec2(0,1)),hV(i+vec2(1,1)),f.x),f.y); }`

/** Quanto si apre la porta (0–1) per l'anta 0 o 1: prima esce di qualche centimetro, poi scorre lungo la cabina. */
export const antaAperta = (m, k, u) => { const fuori = Math.min(1, u * 5), va = Math.max(0, (u - 0.12) / 0.88); return m.makeTranslation(0.075 * fuori, 0, (k ? 1 : -1) * 0.66 * va * va * (3 - 2 * va)) }
export const barraMossa = (m, u) => { const a = BARRA_SU * u, c = Math.cos(a), s = Math.sin(a), { y, z } = BARRA; return m.set(1, 0, 0, 0, 0, c, -s, y - c * y + s * z, 0, s, c, z - s * y - c * z, 0, 0, 0, 1) }

/** Il vetro vero riflette di più di taglio: lì diventa quasi pieno, di fronte si guarda dentro. */
export function vetrata(o, brina = false) {
  const m = new THREE.MeshStandardMaterial({ transparent: true, side: THREE.DoubleSide, depthWrite: false, ...o })
  m.onBeforeCompile = (s) => {
    // nessuna lastra è perfettamente piana: il cielo riflesso si piega appena
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLas;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLas=position;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vLas;').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=normalize(normal+vec3(sin(vLas.y*1.7+vLas.x*.9),sin(vLas.x*1.3-vLas.z*.8+vLas.y),0.)*.007);').replace('#include <opaque_fragment>', '{ float taglio=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),2.5); diffuseColor.a=mix(diffuseColor.a,.94,taglio); }\n#include <opaque_fragment>')
    if (brina) { // il vetro delle cabine: brina negli angoli bassi, aloni, qualche riga di sci
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMio;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMio=position;')
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vMio; ${RUMORE}`).replace('#include <color_fragment>', `#include <color_fragment>
        vec2 vq=vec2(vMio.x*1.3+vMio.z,vMio.y); float gelo=smoothstep(-2.62,-3.06,vMio.y-.3*(gV(vq*7.)-.5))*(.35+.65*gV(vq*34.)), alone=smoothstep(.55,.9,gV(vq*vec2(3.1,2.3)))*.12, riga=smoothstep(.95,.985,gV(vec2(vq.x*4.+vq.y*31.,vq.y*2.)))*.22;
        float sporco=clamp((gelo*.62+alone+riga)*.6,0.,.6); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.86,.92),sporco); diffuseColor.a=mix(diffuseColor.a,.9,sporco);`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.8,sporco);').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor*=1.-sporco;')
    }
  }
  m.customProgramCacheKey = () => 'vetrata' + brina; return m
}
export const vetroCabina = () => vetrata({ color: 0x2c4654, roughness: 0.05, metalness: 0.7, opacity: 0.3, envMapIntensity: 1.5 }, true)

/** Materiali comuni dei veicoli: il colore sta sui vertici, quindi bastano pochi. */
export function materialiVeicoli() {
  const std = (o) => new THREE.MeshStandardMaterial({ vertexColors: true, ...o })
  // la vernice di chi sta fuori tutto l'inverno: lucida in alto, velo di sale e graffi in basso, qualche colatura
  const vissuta = (m) => {
    m.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMio;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMio=position;')
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vMio; ${RUMORE}`)
        .replace('#include <color_fragment>', `#include <color_fragment>
        float giroV=vMio.x*1.3+vMio.z, sale=smoothstep(-2.75,-3.7,vMio.y)*(.35+.65*gV(vec2(giroV*7.,vMio.y*5.))), cola=smoothstep(.62,.9,gV(vec2(giroV*16.,vMio.y*.9)))*.5, graffio=smoothstep(.93,.97,gV(vec2(giroV*3.+vMio.y*22.,vMio.y*3.)))*smoothstep(-2.6,-3.1,vMio.y);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.6,.63,.66),clamp(sale*.16+cola*.03,0.,1.)); diffuseColor.rgb*=1.-graffio*.08;`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+sale*.4+cola*.12,0.,1.);')
    }
    m.customProgramCacheKey = () => 'vissuta'; return m
  }
  // sedili e ferri: la finta pelle ha grana, pieghe e punti lisi; il ferro zincato non è mai di un grigio solo
  const usata = (m, pelle) => {
    m.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMio;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMio=position;')
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vMio; ${RUMORE}`).replace('#include <color_fragment>', `#include <color_fragment>
        vec3 facc=abs(cross(dFdx(vMio),dFdy(vMio))); vec2 uq=facc.z>facc.y&&facc.z>facc.x?vMio.xy:facc.x>facc.y?vMio.zy:vMio.xz; float uv0=1.-smoothstep(3.,13.,length(vViewPosition)), u1=gV(uq*5.), u2=gV(uq*${pelle ? '150.' : '62.'}), liso=smoothstep(.62,.95,gV(uq*vec2(13.,4.)+9.))*uv0;
        diffuseColor.rgb*=.88+.2*u1+(u2-.5)*${pelle ? '.26' : '.2'}*uv0; diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.55+vec3(${pelle ? '.09,.095,.1' : '.1,.095,.085'}),liso*${pelle ? '.3' : '.4'});`)
        .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+(u1-.5)*.26+liso*.2${pelle ? '-.12*uv0*u2' : ''},.1,1.);`)
      if (pelle) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif(vMio.y<-3.5&&abs(vMio.z)<.43){ vec2 bq=fract(vMio.xz/.052+vec2(step(1.,mod(vMio.z/.052,2.))*.5,0.))-.5; float bd=length(bq), bo=smoothstep(.40,.33,bd)*smoothstep(.22,.31,bd); normal=normalize(normal+(viewMatrix*vec4(bq.x,0.,bq.y,0.)).xyz*bo*2.4*uv0); }\nif(uv0>.02){ float e=.02, h0=gV(uq*11.); vec3 pz=vec3(gV((uq+vec2(e,0.))*11.)-h0,(u2-.5)*.12,gV((uq+vec2(0.,e))*11.)-h0); normal=normalize(normal-pz*.75*uv0); }')
    }
    m.customProgramCacheKey = () => 'usata' + pelle; return m
  }
  const ferro = usata(std({ metalness: 0.6, roughness: 0.4 }), false)
  return {
    lontano: std({ metalness: 0.15, roughness: 0.5, side: THREE.DoubleSide }), ferro, morsa: materialeMorsa(ferro), sedile: usata(std({ metalness: 0.05, roughness: 0.62 }), true), scocca: vissuta(std({ metalness: 0.12, roughness: 0.22, envMapIntensity: 1.25, side: THREE.DoubleSide, shadowSide: THREE.BackSide })), numeri: numeri(),
    vetri: new Map(),
    cupola(C) { // una per impianto: ognuno ha il suo colore
      let m = this.vetri.get(C.vetro); if (!m) this.vetri.set(C.vetro, (m = vetrata({ color: C.vetro, roughness: 0.05, metalness: 0.65, opacity: C.opacita, envMapIntensity: 1.6 })))
      return m
    },
  }
}

/** I numeri da 1 a 100 su una tela sola: ogni istanza dice la sua cella (attributo «cella»). */
function numeri() {
  const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d'), L = 102.4
  for (let k = 0; k < 100; k++) {
    const u = (k % 10) * L, v = Math.floor(k / 10) * L; x.fillStyle = '#14181d'; x.fillRect(u, v, L, L); x.fillStyle = '#f4f6f8'; x.fillRect(u + 5, v + 8, L - 10, L - 16)
    x.fillStyle = '#10151b'; x.font = '800 86px "Barlow Condensed", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.save(); x.translate(u + L / 2, v + L / 2 + 4); x.scale(k > 98 ? 0.72 : 1, 1); x.fillText(String(k + 1), 0, 0); x.restore()
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.4 })
  m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float cella;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv=vec2((mod(cella,10.)+clamp(uv.x,.03,.97))/10.,1.-(floor(cella/10.)+1.-clamp(uv.y,.03,.97))/10.);') }
  m.customProgramCacheKey = () => 'numeri'; return m
}
