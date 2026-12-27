// La neve venuta giù dai tetti: sotto ogni lastra scivolata (neve-tetti.js) c'è il suo mucchio, grande quanto quello che manca lassù.
// Dorso a grumi tondi, ripido verso il muro e lungo verso fuori, coi pezzi rotolati più in là. La pelle è quella della neve posata, che non si stira sui fianchi ripidi; il bordo sfuma nel manto.
import * as THREE from 'three'
import { perLivello } from './qualita.js'
import { GLSL_NEVE_SOPRA, conNeveSopra, luccica } from './neve-sopra.js'
import { pezzo } from './zolle.js'

/** `passo` = metri fra due punti del mucchio, `blocchi` = quanti pezzi interi per metro di gronda, `tondi` = quanto è fitta la maglia dei più grossi (triangoli = 20 × (n + 1)²). */
export const CADUTA = { passo: 0.13, blocchi: 5, tondi: 2 }
perLivello(CADUTA, { leggera: { passo: 0.3, blocchi: 0.8, tondi: 1 }, media: { passo: 0.19, blocchi: 3, tondi: 1 }, ultra: { passo: 0.1, blocchi: 7, tondi: 3 } })
const liscio = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
const dado = (i, j) => { let h = Math.imul(i | 0, 374761393) + Math.imul(j | 0, 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296 }
const onda = (x, z) => { const i = Math.floor(x), j = Math.floor(z), a = liscio(0, 1, x - i), b = liscio(0, 1, z - j); return (dado(i, j) * (1 - a) + dado(i + 1, j) * a) * (1 - b) + (dado(i, j + 1) * (1 - a) + dado(i + 1, j + 1) * a) * b }
/** Grumi accostati: ognuno una cupola più o meno alta, che si salda col vicino in una piega morbida. Mai un piano inclinato: a quello si vedeva il poligono. Torna [alto 0…1, piega 0–1]. */
function grumi(x, z) {
  const I = Math.floor(x), J = Math.floor(z); let su = 0, peso = 0, d1 = 9, d2 = 9
  for (let j = J - 1; j <= J + 1; j++) for (let i = I - 1; i <= I + 1; i++) {
    const u = x - i - 0.12 - 0.76 * dado(i, j), v = z - j - 0.12 - 0.76 * dado(i + 71, j), g = 0.62 + 0.5 * dado(i + 5, j + 9), d = Math.sqrt(u * u + v * v) / g, h = Math.sqrt(Math.max(0, 1 - d * d * 0.8)) * (0.35 + 0.65 * dado(i, j + 37)), w = Math.exp(7 * h)
    su += h * w; peso += w; if (d < d1) { d2 = d1; d1 = d } else if (d < d2) d2 = d }
  return [su / peso, 1 - liscio(0, 0.34, d2 - d1)]
}

// i pezzi interi sono gli stessi grumi pressati degli atterraggi e delle valanghe (zolle.js): tondi, rotti, mai a spigolo
const FORME = new Map(), Q = new THREE.Quaternion(), E = new THREE.Euler(), W = new THREE.Vector3()
const forme = (fine) => { let f = FORME.get(fine); if (!f) FORME.set(fine, (f = [3, 11, 23, 37].map((q) => { const g = pezzo(q, fine); return [g.attributes.position.array, g.index.array] }))); return f }
let PELLE
function pelle() {
  if (PELLE) return PELLE
  const m = new THREE.MeshStandardMaterial({ color: new THREE.Color(0.87, 0.885, 0.912), roughness: 0.84, metalness: 0, envMapIntensity: 0.55, vertexColors: true, transparent: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }); m.userData.insieme = [0, 0] // gli stessi colori del terreno
  m.onBeforeCompile = (s) => { conNeveSopra(s)
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMondo;').replace('#include <project_vertex>', '#include <project_vertex>\nvMondo=(modelMatrix*vec4(transformed,1.)).xyz;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vMondo;\n${GLSL_NEVE_SOPRA}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 tinta_, nn_=neveSopra(vMondo,inverseTransformDirection(normal,viewMatrix),length(vViewPosition),tinta_); normal=normalize((viewMatrix*vec4(nn_,0.)).xyz); diffuseColor.rgb*=tinta_/vec3(.875,.887,.91);
        float gr_=texture2D(uNeveSopra,vMondo.xz/.9).r-.5; diffuseColor.a=clamp(diffuseColor.a+gr_*3.6*diffuseColor.a*(1.-diffuseColor.a),0.,1.); }`) // il bordo si sfrangia
      .replace('#include <opaque_fragment>', luccica('1.', 'vMondo', 'length(vViewPosition)') + '#include <opaque_fragment>') }
  m.customProgramCacheKey = () => 'caduta-tetti'; return (PELLE = m)
}
/** `gocce` = le linee di gronda del cantiere; quelle il cui secondo punto ha un terzo valore dicono che cosa è caduto: { q: m² di neve per metro, u: verso fuori }.
 *  `forma(x, z)` è la neve attorno alla casa (appoggio.js). A fettine; torna una maglia sola, o niente. */
export function* cadutaAPassi(o, gocce, forma) {
  const P = [], C = [], I = [], metti = (X, Y, Z, b, al) => { P.push(X, Y, Z); C.push(b * 0.985, b * 0.995, Math.min(1, b * 1.01 + 0.012), al); return P.length / 3 - 1 }
  let ora = performance.now(); const basta = () => performance.now() - ora > 3
  for (const [a, b] of gocce) {
    const caduta = b[2]; if (!caduta) continue
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / L, tz = (b[1] - a[1]) / L, [ux, uz] = caduta.u, seme = (a[0] * 3.7 + a[1] * 5.3) % 61, r = Math.sqrt(Math.min(1.7, caduta.q * 0.62)), alto = Math.min(0.95, 0.78 * r), largo = 0.55 + 0.85 * r
    /** Il mucchio in un punto: s lungo la gronda, t verso fuori. */
    const qui = (s, t) => {
      const x = a[0] + tx * s + ux * t, z = a[1] + tz * s + uz * t, f = forma(x, z), n = onda(s / 1.35 + seme, 2.5), m = onda(s / 0.6 + seme, 7.5), dorso = 0.28 + 0.22 * (n - 0.5), w = largo * (0.72 + 0.4 * n + 0.22 * m), k = t < dorso ? (dorso - t) / (w * 0.72) : (t - dorso) / (w * 1.3)
      const capi = liscio(-0.75, 0.7, Math.min(s, L - s) + 0.7 * (m - 0.5)), [q, fessura] = grumi(x / 0.42 + o.x % 97, z / 0.42 + o.z % 97), base = Math.max(0, 1 - Math.min(1, k) ** 1.5) ** 1.35, [fine] = grumi(x / 0.17 + 7, z / 0.17), polvere = onda(x / 0.9 + 3, z / 0.9 + o.x % 31)
      const libero = liscio(0.12, 0.62, 1 - f.pestata) * liscio(0.04, 0.4, f.dt) * (f.strada ? 0 : 1), h = libero * capi * (alto * base * (0.62 + 0.34 * n + 0.2 * polvere) + Math.min(1, base * 3.5) * (0.34 * q + 0.1 * fine * (0.4 + 0.6 * q) - 0.05 * fessura - 0.13) * (0.55 + 0.45 * r) * (1 - 0.45 * liscio(0.55, 0.9, polvere)))
      return { X: f.X, Z: f.Z, y: f.y + o.y, h: Math.max(0, h), fessura, libero: libero * capi }
    }
    const da = -0.8, t0 = -1.25 * largo, t1 = 1.9 * largo, ns = Math.ceil((L + 1.6) / CADUTA.passo), nt = Math.ceil((t1 - t0) / CADUTA.passo), n0 = P.length / 3, su = (tx * uz - tz * ux) < 0, H = []
    for (let i = 0; i <= ns; i++) for (let j = 0; j <= nt; j++) { if (basta()) { yield; ora = performance.now() } const v = qui(da + i / ns * (L + 1.6), t0 + j / nt * (t1 - t0)); H.push(v.h); metti(v.X, v.y + 0.015 + v.h, v.Z, 1 - 0.16 * v.fessura * liscio(0.05, 0.3, v.h), liscio(0.012, 0.075, v.h)) }
    for (let i = 0; i < ns; i++) for (let j = 0; j < nt; j++) { const q = i * (nt + 1) + j, e = q + nt + 1; if (Math.max(H[q], H[q + 1], H[e], H[e + 1]) < 0.012) continue; const [A, B, E, F] = [q, e, e + 1, q + 1].map((k) => k + n0); su ? I.push(A, B, E, A, E, F) : I.push(A, E, B, A, F, E) }
    // i blocchi interi: pezzi di lastra a cinque o sei lati, storti, mezzi affondati; i più piccoli sono rotolati più lontano
    for (let k = 0, N = Math.min(46, Math.round(L * CADUTA.blocchi * (0.5 + 0.6 * r))); k < N; k++) {
      if (basta()) { yield; ora = performance.now() }
      const d = (q) => dado(k * 13 + q, Math.round(seme * 97)), g = d(1), v = qui(-0.35 + (L + 0.7) * d(2), t0 * 0.35 + (t1 * (1.25 - 0.5 * g) - t0 * 0.35) * d(3) ** 0.6); if (v.libero < 0.3) continue
      const R = (0.045 + 0.17 * g * g) * (0.7 + 0.5 * r), y0 = v.y + v.h, n0 = P.length / 3, [V, J] = forme(R > 0.13 ? CADUTA.tondi : R > 0.075 ? Math.min(2, CADUTA.tondi) : 1)[Math.floor(d(4) * 4)]
      Q.setFromEuler(E.set((d(5) - 0.5) * 1.1, d(6) * 6.283, (d(7) - 0.5) * 1.1)); const sx = R * (0.95 + 0.5 * d(8)), sy = R * (0.68 + 0.3 * d(9)), sz = R * (0.85 + 0.3 * d(10))
      for (let i = 0; i < V.length; i += 3) { W.set(V[i] * sx, V[i + 1] * sy, V[i + 2] * sz).applyQuaternion(Q); metti(v.X + W.x, y0 - R * 0.12 + W.y, v.Z + W.z, 1 - 0.16 * liscio(0.1, -0.6, W.y / R), 1) } // mezzi affondati, e scuri dove toccano
      for (const i of J) I.push(n0 + i)
    }
  }
  if (!I.length) return null
  yield; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 4)); g.setIndex(I); g.computeVertexNormals()
  yield; const M = new THREE.Mesh(g, pelle()); M.receiveShadow = true; M.renderOrder = -1; return M
}
