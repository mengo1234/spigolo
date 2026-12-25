// Caschi, mascherine e occhiali da sole della gente, disegnati attorno ai volti di public/gente e nelle misure vere:
// casco largo 22 cm, mascherina 17 × 9, occhiali 14 × 4,5. Origine al centro della testa (osso + 11,5 cm), faccia verso +z.
// Ogni funzione restituisce parti [geometria, colore, 'guscio' | 'opaco' | 'lente']; prove/volti.mjs le misura sui volti.
import * as THREE from 'three'
const PI = Math.PI, RX = .107, RY = .1235, RZ = .133, V = (x, y, z) => new THREE.Vector3(x, y, z)
const liscia = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
/** Il bordo: alto due dita sopra le sopracciglia, scende davanti alle orecchie e copre la nuca. a = 0 davanti. */
export const bordo = (a) => { const q = Math.abs(a); return .031 - .118 * liscia(.72, 1.38, q) + .030 * liscia(2.2, 2.85, q) }
function guscio(a, v, f = 1, R = [RX, RY, RZ]) {
  const fondo = Math.acos(Math.max(-.98, Math.min(.98, bordo(a) / R[1]))), ph = v * fondo, st = 1 - .07 * liscia(1.6, 2.4, ph), co = Math.cos(ph), coppa = Math.sign(co) * Math.abs(co) ** .86
  return V(R[0] * f * Math.sin(ph) * Math.sin(a) * st, R[1] * f * coppa, R[2] * f * Math.sin(ph) * Math.cos(a) * st * (1 + .055 * Math.max(0, -Math.cos(a)) * Math.sin(ph)))
}
function foglio(nu, nv, punto) {
  const pos = [], idx = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const p = punto(i / nu, j / nv); pos.push(p.x, p.y, p.z) }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const q = i * (nv + 1) + j, w = q + nv + 1; idx.push(q, q + 1, w, w, q + 1, w + 1) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g
}
const tubo = (p, r, chiuso = false, n = 48, l = 6) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p, chiuso), n, r, l, chiuso)

/** La lente della mascherina: u da -1 a 1 (tempia-tempia), v da 0 (sopra) a 1 (sotto). In basso lascia posto al naso. */
const LARGA = .0785
function lente(u, v, fuori = 0) {
  const a = u * 1.25, lati = 1 - .26 * Math.abs(u) ** 5, naso = Math.exp(-((u / .23) ** 2)), alto = .024 - .003 * u * u, basso = alto - .076 * lati + .024 * naso, k = 1 + fuori
  return V(LARGA * k * Math.sin(a) / Math.sin(1.25), alto + (basso - alto) * v, .020 + (.100 + fuori * .1) * Math.cos(a) ** .72 + .004 * Math.sin(v * PI) * Math.cos(a))
}
/** Una mascherina da un modo di metterla: `dove(u, v, fuori)` è la superficie (sugli occhi, sul casco, sul berretto). */
function maschera(dove, telaio, vetro, piena = true) {
  const giro = (f, d) => { const l = []; for (let i = 0; i <= 18; i++) l.push(dove(i / 9 - 1, -d, f)); for (let i = 18; i >= 0; i--) l.push(dove(i / 9 - 1, 1 + d, f)); return l }
  const o = [[foglio(26, 6, (u, v) => dove(u * 2 - 1, v, .015)), vetro, 'lente'], [tubo(giro(.02, .015), .0044, true, 96), telaio, 'guscio']]
  if (piena) { const A = giro(.0, .0), B = giro(-.10, -.02).map((p) => p.setZ(p.z - .012)), n = A.length; o.push([foglio(n, 1, (u, v) => (v ? B : A)[Math.round(u * n) % n]), 0x17191c, 'opaco']) }
  return o
}
const fascia = (R, da, y0, f, colore, riga) => [-1, 1].flatMap((s) => { const giro = (k, h, g) => { const a = s * (da + k * (PI - da)), y = y0 + .012 * k + h, ph = Math.acos(Math.max(-.99, Math.min(.99, Math.sign(y) * Math.abs(y / R[1]) ** (1 / .86)))), q = 1 - .07 * liscia(1.6, 2.4, ph); return V(R[0] * g * Math.sin(ph) * Math.sin(a) * q, y, R[2] * g * Math.sin(ph) * Math.cos(a) * q * (1 + .055 * Math.max(0, -Math.cos(a)) * Math.sin(ph))) }; return [[foglio(12, 1, (u, v) => giro(u, .019 - .038 * v, f)), colore, 'opaco'], [foglio(12, 1, (u, v) => giro(u, .006 - .012 * v, f + .006)), riga, 'opaco']] })
/** Sulla calotta: la mascherina alzata segue il casco (o il berretto) invece del volto. */
const alzata = (R, v0, v1, f) => (u, v, fuori = 0) => guscio(u * .84, v0 + (v1 - v0) * (v * (1 - .10 * Math.abs(u) ** 4) - .10 * Math.exp(-((u / .23) ** 2)) * v), f + fuori * .35 + .012 * Math.sin(Math.min(1, Math.max(0, v)) * PI), R)
/** dove: 'occhi', 'su' (alzata sul casco) o null (casco e basta). */
export function cascoGente(colore, riga, dove = 'occhi', vetro = 0xc9602a) {
  const giro = (v, f, n = 40) => Array.from({ length: n }, (_, i) => guscio(-PI + i / n * PI * 2, v, f)), scuro = new THREE.Color(colore).multiplyScalar(.42).getHex()
  const o = [[foglio(44, 12, (u, v) => guscio(-PI + u * PI * 2, v)), colore, 'guscio'], [foglio(44, 8, (u, v) => guscio(-PI + u * PI * 2, .35 + .65 * v, .93)), 0x1a1c20, 'opaco'], [tubo(giro(1, .985), .0062, true, 60), 0x17191c, 'opaco'], [foglio(44, 2, (u, v) => guscio(-PI + u * PI * 2, .82 + .18 * v, 1.008)), scuro, 'opaco'], [tubo(giro(.82, 1.01), .0020, true, 60, 4), riga, 'guscio'],
    [foglio(18, 2, (u, v) => { const t = u * 2 - 1, p = guscio(t < 0 ? 0 : PI, Math.abs(t) * (t < 0 ? .60 : .78), 1.012); p.x += (v - .5) * .022; return p }), riga, 'guscio']]
  for (const s of [-1, 1]) {
    for (const [a, v] of [[.46, .42], [1.08, .38], [2.45, .42]]) o.push([foglio(6, 2, (u, t) => guscio(s * (a + u * .08 + (t - .5) * .10 * (.35 + .65 * Math.sin(PI * u) ** .5)), v - .10 + u * .20, 1.007)), 0x08090b, 'opaco'])
    o.push([foglio(8, 5, (u, v) => guscio(s * (1.25 + u * .9), .99 - (.06 + .2 * Math.sin(PI * u) ** .6) * (1 - v), 1.01 + .03 * Math.sin(PI * u) * Math.sin(PI * v))), 0x1d1f23, 'opaco'], [tubo([guscio(s * 1.5, .985), V(s * .076, -.112, .018), V(s * .046, -.128, .058), V(0, -.134, .074)], .0033, false, 16, 5), 0x1d1f23, 'opaco'])
  }
  const R = [RX, RY, RZ]; if (dove === 'occhi') o.push(...maschera(lente, riga, vetro), ...fascia(R, 1.12, -.012, 1.035, 0x1d1f23, riga)); if (dove === 'su') o.push(...maschera(alzata(R, .44, .95, 1.05), riga, vetro, false), ...fascia(R, .82, .062, 1.035, 0x1d1f23, riga))
  return o
}
/** La mascherina senza casco: sugli occhi non la porta nessuno, sta alzata sul berretto. */
export function mascheraSulBerretto(telaio, vetro) { const R = [.114, .130, .134]; return [...maschera(alzata(R, .48, .95, 1.035), telaio, vetro, false), ...fascia([.114, .135, .146], .80, .056, 1.03, 0x1d1f23, telaio)] }
/** Occhiali da sole: due lenti appena curve, ponte, stanghette fino alle orecchie. */
export function daSole(montatura, vetro) {
  const p = (x, y) => V(x, y, .116 - 5.2 * x * x), o = []
  for (const s of [-1, 1]) {
    const orlo = Array.from({ length: 20 }, (_, i) => { const a = i / 20 * PI * 2, c = Math.cos(a), q = Math.sin(a), e = .62; return [s * (.0375 + .0285 * Math.sign(c) * Math.abs(c) ** e), -.0165 + .0205 * Math.sign(q) * Math.abs(q) ** e * (1 + .06 * c)] }), l = orlo.map(([x, y]) => p(x, y))
    o.push([foglio(20, 1, (u, v) => (v ? l[Math.round(u * 20) % 20] : p(s * .0375, -.0165))), vetro, 'lente'], [tubo(l, .0019, true, 40, 5), montatura, 'guscio'], [tubo([p(s * .066, -.006), V(s * .084, -.006, .060), V(s * .0885, -.008, .018), V(s * .090, -.022, -.010)], .0021, false, 14, 5), montatura, 'guscio'])
  }
  o.push([tubo([p(-.011, -.008), V(0, -.005, .1185), p(.011, -.008)], .0020, false, 8, 5), montatura, 'guscio']); return o
}
