// Sci, attacchi, scarponi e bastoni modellati pezzo per pezzo, come quelli veri.
// Le parti dello stesso materiale sono unite, così il dettaglio non costa fluidità.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

/** Raccoglie pezzi per materiale e alla fine fa una maglia per materiale. */
class Banco {
  constructor() { this.m = new Map() }
  metti(g, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    g = g.index ? g.toNonIndexed() : g
    g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)))
    if (!this.m.has(mat)) this.m.set(mat, [])
    this.m.get(mat).push(g)
  }
  monta(dove) {
    for (const [mat, g] of this.m) { const o = new THREE.Mesh(mergeGeometries(g), mat); o.castShadow = o.receiveShadow = true; dove.add(o) }
    return dove
  }
}
const scatola = (w, h, d, r = 0.008) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.2, h / 2.2, d / 2.2))

/** Guscio per sezioni: punto(i, c, s) dà il vertice della sezione i all'angolo (c, s). */
function guscio(n, lati, punto) {
  const pos = [], idx = []
  for (let i = 0; i < n; i++) for (let j = 0; j <= lati; j++) { const a = j / lati * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); pos.push(...punto(i, Math.sign(c) * Math.abs(c) ** 0.72, Math.sign(s) * Math.abs(s) ** 0.72)) }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < lati; j++) { const q = i * (lati + 1) + j, w = q + lati + 1; idx.push(q, q + 1, w, w, q + 1, w + 1) }
  for (const [i, verso] of [[0, 1], [n - 1, -1]]) { // tappi
    const b = i * (lati + 1); let x = 0, y = 0, z = 0
    for (let j = 0; j < lati; j++) { x += pos[(b + j) * 3]; y += pos[(b + j) * 3 + 1]; z += pos[(b + j) * 3 + 2] }
    const k = pos.length / 3; pos.push(x / lati, y / lati, z / lati)
    for (let j = 0; j < lati; j++) idx.push(...(verso > 0 ? [k, b + j + 1, b + j] : [k, b + j, b + j + 1]))
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals()
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); return g
}

export function materiali(tipo) {
  const lucido = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.18, ...o })
  const tu = tipo === 'tu'
  return {
    scafo: lucido(tu ? 0xe9edf2 : 0x20262e), gambale: lucido(tu ? 0xf08a12 : 0xb8141c),
    nero: new THREE.MeshStandardMaterial({ color: 0x131619, roughness: 0.62 }),
    metallo: new THREE.MeshStandardMaterial({ color: 0xc9ced4, metalness: 0.92, roughness: 0.24 }),
    attacco: lucido(tu ? 0x1c222a : 0xe9edf2, { roughness: 0.42 }), acceso: lucido(tu ? 0xf2601d : 0xd9201c),
  }
}

/** Gli scarponi modellati in Blender (strumenti/scarpone.py): una maglia per materiale, destro e sinistro. */
const SCARPONI = {}
async function scarpone(lato) {
  const base = `${import.meta.env.BASE_URL}attrezzi/scarpone_${lato}`
  const [parti, b] = await Promise.all([fetch(base + '.json').then((r) => r.json()), fetch(base + '.bin').then((r) => r.arrayBuffer())])
  let o = 0; const leggi = (T, k) => { const a = new T(b, o, k); o += Math.ceil(a.byteLength / 4) * 4; return a }
  SCARPONI[lato] = parti.map(({ m, v, i }) => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(leggi(Float32Array, v * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(leggi(Float32Array, v * 3), 3))
    g.setIndex(new THREE.BufferAttribute(leggi(Uint16Array, i), 1)); return { m, g }
  })
}
export const attrezziPronti = Promise.all(['d', 's'].map(scarpone))

export const SNODO = new THREE.Vector3(0, 0.186, 0.048)
/** Scarpone e attacco. Origine sotto il piede, sulla neve; la punta guarda −z. */
export function piede(M, lato) {
  const G = new THREE.Group()
  // il gambale ruota attorno allo snodo, come in uno scarpone vero
  const gambale = new THREE.Group(), dentro = new THREE.Group(); gambale.position.copy(SNODO); dentro.position.copy(SNODO).negate(); gambale.add(dentro); G.add(gambale); G.userData.gambale = gambale
  attrezziPronti.then(() => { for (const { m, g } of SCARPONI[lato > 0 ? 'd' : 's']) { const o = new THREE.Mesh(g, M[m.replace('c_', '')]); o.castShadow = o.receiveShadow = true; (m.startsWith('c_') ? dentro : G).add(o) } })
  return G
}

/** Bastone: impugnatura con cinturino, asta, rotella e puntale. Origine nel pugno, punta verso −y. */
export function bastone(M, asta) {
  const b = new Banco()
  b.metti(new THREE.CylinderGeometry(0.0095, 0.0065, 1.1, 10), asta, 0, -0.51)
  b.metti(new THREE.CylinderGeometry(0.0175, 0.0135, 0.135, 12), M.nero, 0, 0.012)
  b.metti(new THREE.SphereGeometry(0.019, 12, 8), M.acceso, 0, 0.083)
  b.metti(new THREE.TorusGeometry(0.038, 0.0055, 6, 20), M.nero, 0, 0.03, 0.035, 1.25, 0.2)
  b.metti(new THREE.TorusGeometry(0.043, 0.0055, 6, 20), M.nero, 0, -1.0, 0, Math.PI / 2)
  for (const r of [0, Math.PI / 2]) b.metti(scatola(0.086, 0.005, 0.009, 0.002), M.nero, 0, -1.0, 0, 0, r)
  b.metti(new THREE.ConeGeometry(0.007, 0.055, 8), M.metallo, 0, -1.085, 0, Math.PI)
  for (const y of [-0.16, -0.2]) b.metti(new THREE.CylinderGeometry(0.0103, 0.0103, 0.016, 10), M.acceso, 0, y)
  return b.monta(new THREE.Group())
}

/** Casco da sci con mascherina. Origine al centro della testa, il viso guarda −z.
 *  Il bordo scende: alto sulla fronte, giù a coprire le orecchie e la nuca, in un guscio solo. */
export function casco(M, colore, riga) {
  const b = new Banco(), RX = 0.117, RY = 0.129, RZ = 0.14
  const calotta = new THREE.MeshPhysicalMaterial({ color: colore, roughness: 0.34, clearcoat: 0.9, clearcoatRoughness: 0.12, side: THREE.DoubleSide })
  const tinta = new THREE.MeshPhysicalMaterial({ color: riga, roughness: 0.35, clearcoat: 0.8 })
  const buio = new THREE.MeshStandardMaterial({ color: 0x050607, roughness: 0.95, side: THREE.DoubleSide })
  const opaca = new THREE.MeshStandardMaterial({ color: new THREE.Color(colore).multiplyScalar(0.34), roughness: 0.62, side: THREE.DoubleSide })
  const lente = new THREE.MeshPhysicalMaterial({ color: 0x8a3a10, metalness: 1, roughness: 0.06, iridescence: 1, iridescenceIOR: 1.7, envMapIntensity: 2.4, side: THREE.DoubleSide })
  // bordo del guscio: a = 0 davanti, ±π dietro
  const liscia = (a, b2, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b2 - a))); return t * t * (3 - 2 * t) }
  const bordo = (a) => { const q = Math.abs(a); return 0.004 - 0.092 * liscia(0.75, 1.42, q) + 0.03 * liscia(1.95, 2.55, q) }
  const sulGuscio = (a, v, f = 1) => { // v: 0 in cima, 1 sul bordo
    const fondo = Math.acos(Math.max(-0.98, Math.min(0.98, bordo(a) / RY))), ph = v * fondo
    const stringe = 1 - 0.1 * liscia(1.6, 2.4, ph) // sotto, si stringe verso il collo
    return new THREE.Vector3(RX * f * Math.sin(ph) * Math.sin(a) * stringe, RY * f * Math.cos(ph), -RZ * f * Math.sin(ph) * Math.cos(a) * stringe)
  }
  const foglio = (nu, nv, punto) => {
    const pos = [], idx = []
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const p = punto(i / nu, j / nv); pos.push(p.x, p.y, p.z) }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const q = i * (nv + 1) + j, w = q + nv + 1; idx.push(q, w, q + 1, w, w + 1, q + 1) }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals()
    g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); return g
  }
  const tubo = (punti, r, chiuso = false, n = 80) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(punti, chiuso), n, r, 8, chiuso)
  const giro = (v, f, n = 48) => Array.from({ length: n }, (_, i) => sulGuscio(-Math.PI + i / n * Math.PI * 2, v, f))
  b.metti(foglio(72, 20, (u, v) => sulGuscio(-Math.PI + u * Math.PI * 2, v)), calotta)
  b.metti(tubo(giro(1, 1.0), 0.0068, true, 96), M.nero)
  // fascia opaca in basso, filetto e frontino: il casco non è un uovo liscio
  b.metti(foglio(72, 3, (u, v) => sulGuscio(-Math.PI + u * Math.PI * 2, 0.82 + 0.18 * v, 1.006)), opaca)
  b.metti(tubo(giro(0.82, 1.01), 0.0024, true, 96), tinta)
  b.metti(foglio(18, 3, (u, v) => { const a = (u - 0.5) * 1.5, p = sulGuscio(a, 0.9, 1.008 + 0.075 * Math.sin(v * Math.PI / 2) * Math.cos(a * 2)); p.y -= v * 0.004; return p }), opaca)
  // Cresta colorata e prese d'aria che seguono la curva
  b.metti(foglio(30, 4, (u, v) => { const t = u * 2 - 1, a = t < 0 ? 0 : Math.PI, q = Math.abs(t) * (t < 0 ? 0.62 : 0.8), p = sulGuscio(a, q, 1.012); p.x += (v - 0.5) * 0.024; return p }), tinta)
  // fessure: il fondo scuro e il labbro in rilievo attorno, non un adesivo
  for (const s of [-1, 1]) for (const [a, v, l] of [[0.5, 0.43, 0.1], [1.12, 0.37, 0.09], [2.5, 0.43, 0.08]]) {
    const q = (u, t, f) => sulGuscio(s * (a + u * 0.09 + (t - 0.5) * l * (0.35 + 0.65 * Math.sin(Math.PI * u) ** 0.5)), v - 0.11 + u * 0.22, f)
    b.metti(foglio(10, 3, (u, t) => q(u, t, 1.006 - 0.004 * Math.sin(Math.PI * t))), buio)
    const orlo = []; for (let i = 0; i <= 8; i++) orlo.push(q(i / 8, 0, 1.012)); for (let i = 8; i >= 0; i--) orlo.push(q(i / 8, 1, 1.012))
    b.metti(tubo(orlo, 0.0022, true, 48), calotta)
  }
  // Imbottitura morbida sulle orecchie e sottogola
  for (const s of [-1, 1]) {
    b.metti(foglio(10, 6, (u, v) => sulGuscio(s * (1.28 + u * 0.66), 0.985 - (0.04 + 0.2 * Math.sin(Math.PI * u) ** 0.6) * (1 - v), 1.018)), M.nero)
    b.metti(tubo([sulGuscio(s * 1.5, 0.99), new THREE.Vector3(s * 0.082, -0.125, -0.012), new THREE.Vector3(s * 0.048, -0.148, -0.052), new THREE.Vector3(0, -0.155, -0.064)], 0.0042, false, 24), M.nero)
  }
  // Mascherina: lente a specchio bombata, telaio, spugna e fascia elastica attorno al casco
  const occhi = (u, v, f) => { // u,v in 0..1
    const a = (u - 0.5) * 2.2, naso = Math.exp(-((a / 0.2) ** 2)), lati = 1 - 0.28 * (Math.abs(a) / 1.1) ** 4
    const alto = -0.008 - 0.004 * (a / 1.1) ** 2, basso = alto - 0.056 * lati + 0.02 * naso
    const y = alto + (basso - alto) * v
    return new THREE.Vector3(0.107 * f * Math.sin(a), y, -0.124 * f * Math.cos(a) - 0.004 * Math.sin(v * Math.PI) * Math.cos(a))
  }
  b.metti(foglio(40, 8, (u, v) => occhi(u, v, 1.1)), lente)
  const contorno = []; for (let i = 0; i <= 24; i++) contorno.push(occhi(i / 24, 0, 1.105)); for (let i = 24; i >= 0; i--) contorno.push(occhi(i / 24, 1, 1.105))
  b.metti(tubo(contorno, 0.0062, true, 140), M.nero)
  b.metti(foglio(40, 2, (u, v) => occhi(u, v * 0.16 - 0.14, 1.06)), M.nero)
  for (const s of [-1, 1]) {
    const nastro = (dy, f) => Array.from({ length: 14 }, (_, k) => { const a = s * (1.08 + k / 13 * (Math.PI - 1.08)), y = -0.032 + dy, ph = Math.acos(y / RY), q = 1 - 0.1 * liscia(1.6, 2.4, ph); return new THREE.Vector3(RX * f * Math.sin(ph) * Math.sin(a) * q, y, -RZ * f * Math.sin(ph) * Math.cos(a) * q) })
    b.metti(foglio(13, 4, (u, v) => { const k = Math.round(u * 13); return nastro(-0.023 + v * 0.046, 1.036)[k] }), M.nero)
    for (const dy of [-0.011, 0.011]) b.metti(foglio(13, 1, (u, v) => { const k = Math.round(u * 13); return nastro(dy - 0.0035 + v * 0.007, 1.047)[k] }), tinta)
    b.metti(tubo([sulGuscio(s * 1.02, 0.83, 1.03), sulGuscio(s * 1.02, 0.99, 1.05)], 0.008, false, 4), M.attacco)
  }
  return b.monta(new THREE.Group())
}
