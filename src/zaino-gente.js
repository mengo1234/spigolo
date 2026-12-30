// Lo zaino addosso alla gente in pista, su misura. Il modello è cucito una volta sulla giacca di un corpo qualunque (zaini.js); qui ogni punto delle cinghie tiene la distanza
// che aveva da quella stoffa, ma sopra la giacca vera di chi lo porta, e prende le ossa di quel punto: gli spallacci scavalcano la spalla, seguono le braccia e non ci affondano più.
// Il sacco resta rigido: si inclina come la schiena e ci si appoggia. Le ossa sono le stesse del corpo, lette dalla sua riga (persone-corpo.js): nessun conto in più a ogni fotogramma.
import * as THREE from 'three'
import * as K from './persone-corpo.js'
import { Giacca, zainoFermo } from './zaini.js'

const V = () => new THREE.Vector3(), S = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const PIENO = .85 // quanto è pieno zainoFermo: si cuoce qui, così non servono le due forme
/** Quanto le cinghie stanno sopra la stoffa oltre al loro spessore: la giacca, piegandosi, si gonfia di qualche millimetro. */
export const SOPRA = .003

const modelli = new WeakMap()
/** Del modello: posizioni piene, da dove cominciano le cinghie e, per ogni loro punto, dov'era sulla stoffa. */
function modello(F) {
  let M = modelli.get(F.giacca) ?? modelli.set(F.giacca, new Map()).get(F.giacca), m = M.get(F.stampo); if (m) return m
  const A = F.geometria.attributes, n = A.position.count, P = new Float32Array(A.position.array), N = new Float32Array(A.normal.array), k = 1 - PIENO; for (let i = 0; i < n * 3; i++) { P[i] += A.vuotoP.array[i] * k; N[i] += A.vuotoN.array[i] * k }
  const I = F.geometria.index.array; let da = n; for (let i = F.corpo; i < I.length; i++) if (I[i] < da) da = I[i]
  m = { P, N, da, base: new Float32Array((n - da) * 3), verso: new Float32Array((n - da) * 3), alto: new Float32Array(n - da), fatto: false }; M.set(F.stampo, m); return m
}
function* misura(m, G) {
  const p = V(), n = m.alto.length; for (let i = 0; i < n; i++) { if (i % 60 === 59) yield; const o = (m.da + i) * 3; p.fromArray(m.P, o); const s = G.su(p); /* il piede della perpendicolare */ const h = p.clone().sub(s.p).dot(s.n); m.alto[i] = h; p.addScaledVector(s.n, -h).toArray(m.base, i * 3); s.n.toArray(m.verso, i * 3) } m.fatto = true
}
/** La giacca cucita di una persona: solo la stoffa di sopra, senza il colletto alto e il cappuccio. */
function stoffa(g) {
  const A = g.attributes, chi = A.chi, O = A.ossa4, I = K.INDICE, L = []; for (let i = 0; i < chi.count; i++) { const c = chi.getX(i); if (c >= K.POSTO.sopra && c < K.POSTO.sotto && !(O.getY(i) === I.Neck && O.getZ(i) === I.Head)) L.push(i) }
  const p = new Float32Array(L.length * 3), n = new Float32Array(L.length * 3), w = new Float32Array(L.length * 4), j = new Uint8Array(L.length * 4); L.forEach((i, k) => { for (let c = 0; c < 3; c++) { p[k * 3 + c] = A.position.array[i * 3 + c]; n[k * 3 + c] = A.normal.array[i * 4 + c] / 127 } for (let c = 0; c < 4; c++) { w[k * 4 + c] = A.pesi4.array[i * 4 + c] / 255; j[k * 4 + c] = O.array[i * 4 + c] } })
  const s = new THREE.BufferGeometry(); for (const [k, a, q] of [['position', p, 3], ['normal', n, 3], ['skinWeight', w, 4], ['skinIndex', j, 4]]) s.setAttribute(k, new THREE.BufferAttribute(a, q)); return new Giacca(s)
}
/** Dove sta la schiena alle varie quote: [quota, z] in mezzo alle scapole e ai lati. */
const schiena = (G, kx) => [1.08, 1.14, 1.20, 1.26, 1.32, 1.38].flatMap((y) => [-.08, -.04, .04, .08].map((x) => { const p = V().set(x * kx, y, -.17), s = G.su(p); return [y, s.p.z] }))
const Q4 = [0, 0, 0, 0], quattro = (w, O, W, i) => { let t = 0; for (let k = 0; k < 4; k++) { let m = 0, j = 0; for (let b = 0; b < w.length; b++) if (w[b] > m) { m = w[b]; j = b } w[j] = 0; O[i * 4 + k] = j; Q4[k] = m; t += m } for (let k = 0; k < 4; k++) W[i * 4 + k] = Math.round(Q4[k] / (t || 1) * 255) }

/** Cuce lo zaino su una persona. g: la sua maglia (cuci di persone-corpo.js); forma: la corporatura; riga: la sua riga delle ossa; largo: larghezza del petto rispetto al modello.
 *  È un generatore: ogni yield è un punto dove ci si può fermare. Torna { geometria, materiale }. */
export function* suMisura(base, tipo, colori, lod, { g, forma, riga, largo = 1, sopra = SOPRA, G = stoffa(g) }) {
  const F = zainoFermo(base, tipo, colori, lod, PIENO), m = modello(F); G.ossa = K.NOSSA + 2; yield; if (!m.fatto) yield* misura(m, F.giacca)
  const n = m.P.length / 3, A = F.geometria.attributes, P = new Float32Array(n * 3), N = new Float32Array(n * 3), O = new Uint8Array(n * 4), W = new Uint8Array(n * 4), c = [0, 0, 0], a = V(), b = V(), u = V(), q = new THREE.Quaternion(), w = new Float32Array(K.NOSSA + 2), dy = K.scheletro(forma)[K.INDICE.Spine2 * 3 + 1] - K.RIPOSO[K.INDICE.Spine2][1]
  // il sacco: la retta che meglio segue la differenza fra le due schiene, poi indietro quanto basta a non entrarci
  const L = schiena(F.giacca, 1), Q = schiena(G, largo), y0 = 1.23; let s0 = 0, s1 = 0, yy = 0; L.forEach(([y, z], i) => { const d = Q[i][1] - z; s0 += d; s1 += d * (y - y0); yy += (y - y0) ** 2 }); s0 /= L.length; s1 /= yy; let fuori = 0; L.forEach(([y, z], i) => { fuori = Math.max(fuori, z + s0 + s1 * (y - y0) - Q[i][1]) }); s0 -= Math.max(0, fuori - .009)
  const sacco = (o, x, y, z) => o.set(x * largo, y + dy, z + s0 + s1 * (y - y0))
  yield
  for (let i = 0; i < n; i++) {
    const o = i * 3, x = m.P[o], y = m.P[o + 1], z = m.P[o + 2]; sacco(a, x, y, z); b.fromArray(m.N, o); for (let k = 0; k < 4; k++) { O[i * 4 + k] = A.skinIndex.array[i * 4 + k]; W[i * 4 + k] = Math.round(A.skinWeight.array[i * 4 + k] * 255) }
    if (!(W[i * 4] + W[i * 4 + 1] + W[i * 4 + 2] + W[i * 4 + 3])) { O[i * 4] = K.INDICE.Spine2; W[i * 4] = 255 } // l'elastico sul sacco non ha pesi: senza un osso finiva fra i piedi, una riga nera dalla schiena a terra
    if (i >= m.da) {
      if (i % 60 === 0) yield; const j = i - m.da, h = m.alto[j], f = S(.018, .05, h) * S(-.02, -.06, z) // chi va dalla spalla al sacco: metà e metà
      if (f < 1) { c[0] = m.base[j * 3]; c[1] = m.base[j * 3 + 1]; c[2] = m.base[j * 3 + 2]; K.deforma(c, forma); u.fromArray(c); const s = G.su(u, h + sopra, w); a.lerp(s.p, 1 - f); u.fromArray(m.verso, j * 3); b.applyQuaternion(q.setFromUnitVectors(u.normalize(), s.n)); if (f) for (let k = 0; k < 4; k++) { w[O[i * 4 + k]] = w[O[i * 4 + k]] * (1 - f) + A.skinWeight.array[i * 4 + k] * f } quattro(w, O, W, i) }
    }
    a.toArray(P, o); b.normalize().toArray(N, o)
  }
  const r = new THREE.BufferGeometry(); for (const k of ['metri', 'color', 'tipo', 'cucito', 'vivo']) r.setAttribute(k, A[k]); r.setIndex(F.geometria.index); r.setAttribute('position', new THREE.BufferAttribute(P, 3)); r.setAttribute('normal', new THREE.BufferAttribute(N, 3)); r.setAttribute('ossaZ', new THREE.BufferAttribute(O, 4)); r.setAttribute('pesiZ', new THREE.BufferAttribute(W, 4, true)); r.setAttribute('rigaZ', new THREE.BufferAttribute(new Uint8Array(n).fill(riga), 1))
  r.userData.cinghie = m.da; return { geometria: r, materiale: addosso(F.materiale) }
}
export { stoffa as stoffaDi }
/** Colori, trama e triangoli sono di tutti quelli con lo stesso modello: si staccano prima, se no la scheda li butterebbe anche agli altri. */
export function buttaZaino(r) { for (const k of ['metri', 'color', 'tipo', 'cucito', 'vivo']) r.deleteAttribute(k); r.setIndex(null); r.dispose() }

const OSSA = `attribute vec4 ossaZ, pesiZ; attribute float rigaZ; uniform highp sampler2D ossaT;
void posaZ(out vec4 a, out vec4 b, out vec4 c){ a = b = c = vec4(0.); int y = int(rigaZ + .5); for (int k = 0; k < 4; k++) if (pesiZ[k] > .003) { int o = int(ossaZ[k] + .5) * 3; a += pesiZ[k] * texelFetch(ossaT, ivec2(o, y), 0); b += pesiZ[k] * texelFetch(ossaT, ivec2(o + 1, y), 0); c += pesiZ[k] * texelFetch(ossaT, ivec2(o + 2, y), 0); } }
`
const vestiti = new WeakMap()
function addosso(m) {
  let r = vestiti.get(m); if (r) return r; r = m.clone(); vestiti.set(m, r)
  r.onBeforeCompile = (s, R) => { m.onBeforeCompile(s, R); s.uniforms.ossaT = K.comune.ossaT; s.vertexShader = OSSA + s.vertexShader.replace('#include <defaultnormal_vertex>', 'vec4 zA, zB, zC; posaZ(zA, zB, zC); objectNormal = vec3(dot(zA.xyz, objectNormal), dot(zB.xyz, objectNormal), dot(zC.xyz, objectNormal));\n#include <defaultnormal_vertex>').replace('#include <project_vertex>', '{ vec4 pz = vec4(transformed, 1.); transformed = vec3(dot(zA, pz), dot(zB, pz), dot(zC, pz)); }\n#include <project_vertex>') }
  r.customProgramCacheKey = () => 'zaino-ossa'; return r
}
/** L'ombra, con le stesse ossa. */
export const ombraZaino = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide })
ombraZaino.onBeforeCompile = (s) => { s.uniforms.ossaT = K.comune.ossaT; s.vertexShader = OSSA + s.vertexShader.replace('#include <begin_vertex>', 'vec4 zA, zB, zC; posaZ(zA, zB, zC); vec4 pz = vec4(position, 1.); vec3 transformed = vec3(dot(zA, pz), dot(zB, pz), dot(zC, pz));') }
ombraZaino.customProgramCacheKey = () => 'zaino-ossa-ombra'
