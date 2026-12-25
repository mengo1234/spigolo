// Sci, attacchi, scarponi e bastoni modellati pezzo per pezzo, come quelli veri.
// Le parti dello stesso materiale sono unite, così il dettaglio non costa fluidità.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

/** Raccoglie pezzi per materiale e alla fine fa una maglia per materiale. */
export class Banco {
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
export const scatola = (w, h, d, r = 0.008) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.2, h / 2.2, d / 2.2))

/** Guscio per sezioni: punto(i, c, s) dà il vertice della sezione i all'angolo (c, s). */
export function guscio(n, lati, punto) {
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
/** Scarpone e attacco. Origine sotto il piede, sulla neve; la punta guarda −z.
 *  L'attacco (userData.attacco) è un gruppo a parte: nelle cadute lo sci si sgancia e lo porta con sé. */
export function piede(M, lato) {
  const G = new THREE.Group()
  // il gambale ruota attorno allo snodo, come in uno scarpone vero
  const gambale = new THREE.Group(), dentro = new THREE.Group(), attacco = G.userData.attacco = new THREE.Group(); gambale.position.copy(SNODO); dentro.position.copy(SNODO).negate(); gambale.add(dentro); G.add(gambale); G.userData.gambale = gambale
  attrezziPronti.then(() => {
    const metti = (g, mat, dove) => { const o = new THREE.Mesh(g, mat); o.castShadow = o.receiveShadow = true; dove.add(o) }, verniciati = []
    for (const { m, g } of SCARPONI[lato > 0 ? 'd' : 's']) {
      const nome = m.replace(/^[ca]_/, '')
      if (m.startsWith('a_') && nome !== 'metallo') verniciati.push(tinto(g.clone(), M[nome].color)) // i pezzi verniciati dell'attacco: una maglia sola
      else metti(g, M[nome], m.startsWith('c_') ? dentro : m.startsWith('a_') ? attacco : G)
    }
    M.fuso ??= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, metalness: 0.1 })
    if (verniciati.length) metti(mergeGeometries(verniciati), M.fuso, attacco)
  })
  return G
}

/** Bastone: impugnatura sagomata, asta che si assottiglia, rotella a raggi e puntale. Origine nel pugno, punta verso −y. */
export function bastone(M, asta) {
  const b = new Banco(), giro = (p, lati = 14) => new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), lati)
  // asta: più grossa in mano, fine in fondo
  b.metti(giro([[0.0048, -1.055], [0.0062, -0.86], [0.0098, -0.26], [0.0102, 0]], 10), asta)
  // impugnatura: svaso in basso, tre scanalature per le dita, testa larga col naso all'indietro
  b.metti(giro([[0.0105, -0.084], [0.0165, -0.074], [0.0135, -0.056], [0.0162, -0.04], [0.0143, -0.026], [0.0172, -0.01], [0.0153, 0.004], [0.0178, 0.022], [0.0165, 0.042], [0.0185, 0.062], [0.022, 0.076], [0.021, 0.086], [0, 0.092]]), M.nero)
  b.metti(scatola(0.02, 0.022, 0.03, 0.008), M.nero, 0, 0.078, 0.016)
  b.metti(scatola(0.014, 0.007, 0.022, 0.003), M.acceso, 0, 0.091, 0.012)
  b.metti(new THREE.TorusGeometry(0.0176, 0.0024, 6, 20), M.acceso, 0, 0.056, 0, Math.PI / 2)
  // fasce sull'asta
  for (const [y, h] of [[-0.135, 0.05], [-0.2, 0.012], [-0.225, 0.006]]) b.metti(new THREE.CylinderGeometry(0.0108, 0.0106, h, 10, 1, true), M.nero, 0, y)
  b.metti(new THREE.CylinderGeometry(0.0085, 0.008, 0.07, 10, 1, true), M.acceso, 0, -0.62)
  // rotella: mozzo, corona e sei raggi
  b.metti(giro([[0.006, -1.028], [0.013, -1.012], [0.015, -0.998], [0.008, -0.975], [0.0062, -0.96]], 10), M.nero)
  b.metti(new THREE.TorusGeometry(0.044, 0.0052, 6, 24), M.nero, 0, -1.004, 0, Math.PI / 2)
  for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; b.metti(scatola(0.036, 0.0045, 0.009, 0.0018), M.nero, Math.cos(a) * 0.027, -1.002, Math.sin(a) * 0.027, 0, -a) }
  b.metti(giro([[0, -1.113], [0.0022, -1.092], [0.005, -1.075], [0.0064, -1.055], [0.0052, -1.045]], 8), M.metallo)
  return b.monta(new THREE.Group())
}

/** Un dito: tubo lungo i punti, che si assottiglia, con il polpastrello tondo. */
function dito(punti, r0, r1, n = 14, lati = 10) {
  const c = new THREE.CatmullRomCurve3(punti.map((p) => new THREE.Vector3(...p))), f = c.computeFrenetFrames(n, false), pos = [], idx = []
  for (let i = 0; i <= n + 3; i++) {
    const t = Math.min(1, i / n), k = Math.max(0, i - n) / 3, j0 = Math.min(i, n), p = c.getPointAt(t), tg = c.getTangentAt(t)
    const r = (r0 + (r1 - r0) * t) * Math.cos(k * Math.PI / 2 * 0.98) * (1 + 0.07 * Math.exp(-(((t - 0.42) / 0.09) ** 2)) - 0.07 * Math.exp(-(((t - 0.6) / 0.06) ** 2)))
    p.addScaledVector(tg, (r1) * Math.sin(k * Math.PI / 2))
    for (let j = 0; j <= lati; j++) { const a = j / lati * Math.PI * 2; pos.push(p.x + (f.normals[j0].x * Math.cos(a) + f.binormals[j0].x * Math.sin(a)) * r, p.y + (f.normals[j0].y * Math.cos(a) + f.binormals[j0].y * Math.sin(a)) * r, p.z + (f.normals[j0].z * Math.cos(a) + f.binormals[j0].z * Math.sin(a)) * r) }
  }
  for (let i = 0; i < n + 3; i++) for (let j = 0; j < lati; j++) { const q = i * (lati + 1) + j, w = q + lati + 1; idx.push(q, q + 1, w, w, q + 1, w + 1) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals()
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); return g
}
/** Specchia una geometria (per la mano sinistra) senza rovesciarne le facce. */
function specchiata(g) {
  g = g.index ? g.toNonIndexed() : g; g.scale(-1, 1, 1)
  for (const a of Object.values(g.attributes)) for (let i = 0; i < a.count; i += 3) for (let k = 0; k < a.itemSize; k++) { const t = a.getComponent(i + 1, k); a.setComponent(i + 1, k, a.getComponent(i + 2, k)); a.setComponent(i + 2, k, t) }
  return g
}

/** Colore scritto sui vertici: pezzi di colori diversi diventano una maglia sola (una chiamata di disegno). */
export function tinto(g, colore) {
  const n = g.attributes.position.count, a = new Float32Array(n * 3), c = new THREE.Color(colore)
  for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3)
  g.deleteAttribute('uv'); g.setAttribute('color', new THREE.BufferAttribute(a, 3))
  return g
}

/** Guanto da sci chiuso sull'impugnatura, in due pezzi: la mano e il manicotto sul polso.
 *  Mano: origine nel pugno, y lungo il bastone, −z avanti (nocche), +x il dorso della destra (lato = −1: sinistra).
 *  Polso: origine nel polso, +z verso il gomito. */
export function guanto(tessuto, M, lato) {
  const palmo = new THREE.MeshStandardMaterial({ color: 0x2b2f36, roughness: 0.82 })
  const a = new Banco(), b = new Banco()
  // tutto il guanto usa un materiale solo (quello che si accende quando le mani sono da correggere): i colori stanno sui vertici
  const fondo = tessuto.userData.colore ??= tessuto.color.getHex(); tessuto.color.set(0xffffff); tessuto.vertexColors = true
  const metti = (banco, g, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    g = g.index ? g.toNonIndexed() : g
    g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)))
    banco.metti(tinto(lato < 0 ? specchiata(g) : g, mat === tessuto ? fondo : mat.color), tessuto)
  }
  // dorso e palmo: dal polso alle nocche, di fianco all'impugnatura
  const sez = [[0.092, 0.012, 0.002, 0.022, 0.03], [0.068, 0.02, 0.003, 0.025, 0.038], [0.04, 0.027, 0.001, 0.023, 0.049], [0.014, 0.029, -0.002, 0.021, 0.053], [-0.006, 0.028, -0.004, 0.016, 0.05], [-0.016, 0.026, -0.004, 0.008, 0.042]] // z, x, y, spessore, altezza
  metti(a, guscio(sez.length, 20, (i, c, s) => [sez[i][1] + c * sez[i][3], sez[i][2] + s * sez[i][4], sez[i][0]]), tessuto)
  // le quattro dita girano attorno all'impugnatura
  const quote = [0.031, 0.009, -0.014, -0.036], grosse = [0.0118, 0.0122, 0.0118, 0.0108]
  quote.forEach((y, k) => {
    const g = grosse[k], corto = k === 3 ? 0.86 : 1
    metti(a, dito([[0.03, y, 0.002], [0.026, y, -0.024 * corto], [0.004, y - 0.002, -0.033 * corto], [-0.021, y - 0.003, -0.022 * corto], [-0.027, y - 0.004, 0.003], [-0.017, y - 0.004, 0.022]], g, g * 0.86), tessuto)
  })
  // pollice: passa sopra e chiude la presa dalla parte di dentro
  metti(a, dito([[0.014, 0.03, 0.062], [-0.004, 0.047, 0.04], [-0.021, 0.047, 0.014], [-0.028, 0.038, -0.01], [-0.022, 0.028, -0.027]], 0.0172, 0.0108), tessuto)
  metti(a, new THREE.SphereGeometry(0.022, 14, 10).scale(0.75, 1.25, 1.5), palmo, 0.002, -0.006, 0.048)
  // protezione sulle nocche e riga di colore sul dorso
  metti(a, dito([[0.042, 0.038, -0.002], [0.047, 0.012, -0.006], [0.045, -0.016, -0.006], [0.038, -0.038, -0.002]], 0.0075, 0.0065, 10, 8), palmo)
  metti(a, dito([[0.047, 0.02, 0.064], [0.051, 0.004, 0.036], [0.049, -0.016, 0.012]], 0.0045, 0.0038, 8, 6), M.acceso)
  // il laccetto del bastone: esce dalla cima dell'impugnatura e gira dietro il polso
  const laccio = new THREE.CatmullRomCurve3([[0, 0.07, 0.008], [0.024, 0.066, 0.036], [0.036, 0.036, 0.066], [0.012, -0.004, 0.084], [-0.028, 0.014, 0.07], [-0.018, 0.056, 0.038]].map((p) => new THREE.Vector3(...p)), true)
  metti(a, new THREE.TubeGeometry(laccio, 36, 0.0032, 5, true), M.nero)
  // manicotto lungo sopra il polsino della giacca, con cinghietta e orlo
  const polsi = [[-0.012, 0.03, 0.04], [0.006, 0.035, 0.043], [0.022, 0.043, 0.048], [0.05, 0.053, 0.056], [0.084, 0.057, 0.059], [0.097, 0.055, 0.057], [0.092, 0.044, 0.046]]
  metti(b, guscio(polsi.length, 26, (i, c, s) => [Math.sign(c) * Math.abs(c) ** 1.25 * polsi[i][1], Math.sign(s) * Math.abs(s) ** 1.25 * polsi[i][2], polsi[i][0]]), tessuto)
  const anello = (z, rx, ry, r, mat) => metti(b, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 16 }, (_, i) => new THREE.Vector3(Math.cos(i / 16 * 6.2832) * rx, Math.sin(i / 16 * 6.2832) * ry, z)), true), 40, r, 6, true), mat)
  anello(0.02, 0.042, 0.047, 0.0055, palmo); anello(0.091, 0.0565, 0.0585, 0.0042, palmo)
  anello(0.006, 0.037, 0.045, 0.0028, M.nero) // il cinturino del bastone
  metti(b, scatola(0.012, 0.03, 0.02, 0.004), M.acceso, 0.044, 0.002, 0.022)
  return { mano: a.monta(new THREE.Group()), polso: b.monta(new THREE.Group()) }
}

/** Casco da sci con mascherina. Origine al centro della testa, il viso guarda −z.
 *  Il bordo scende: alto sulla fronte, giù a coprire le orecchie e la nuca, in un guscio solo. */
export function casco(M, colore, riga) {
  const b = new Banco(), RX = 0.116, RY = 0.124, RZ = 0.139
  const calotta = new THREE.MeshPhysicalMaterial({ color: colore, roughness: 0.34, clearcoat: 0.9, clearcoatRoughness: 0.12, side: THREE.DoubleSide })
  const tinta = new THREE.MeshPhysicalMaterial({ color: riga, roughness: 0.35, clearcoat: 0.8, side: THREE.DoubleSide })
  const elastico = new THREE.MeshStandardMaterial({ color: 0x131619, roughness: 0.62, side: THREE.DoubleSide })
  const buio = new THREE.MeshStandardMaterial({ color: 0x050607, roughness: 0.95, side: THREE.DoubleSide })
  const opaca = new THREE.MeshStandardMaterial({ color: new THREE.Color(colore).multiplyScalar(0.34), roughness: 0.62, side: THREE.DoubleSide })
  const lente = new THREE.MeshPhysicalMaterial({ color: 0x8a3a10, metalness: 1, roughness: 0.06, iridescence: 1, iridescenceIOR: 1.7, envMapIntensity: 2.4, side: THREE.DoubleSide })
  // bordo del guscio: a = 0 davanti, ±π dietro
  const liscia = (a, b2, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b2 - a))); return t * t * (3 - 2 * t) }
  const bordo = (a) => { const q = Math.abs(a); return 0.004 - 0.096 * liscia(0.75, 1.36, q) + 0.028 * liscia(2.2, 2.85, q) } // copre orecchie e nuca
  const sulGuscio = (a, v, f = 1) => { // v: 0 in cima, 1 sul bordo
    const fondo = Math.acos(Math.max(-0.98, Math.min(0.98, bordo(a) / RY))), ph = v * fondo
    const stringe = 1 - 0.1 * liscia(1.6, 2.4, ph) // sotto, si stringe verso il collo
    const coppa = Math.sign(Math.cos(ph)) * Math.abs(Math.cos(ph)) ** 0.86, nuca = 1 + 0.055 * Math.max(0, -Math.cos(a)) * Math.sin(ph) // cima un po' piatta, nuca piena
    return new THREE.Vector3(RX * f * Math.sin(ph) * Math.sin(a) * stringe, RY * f * coppa, -RZ * f * Math.sin(ph) * Math.cos(a) * stringe * nuca)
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
    b.metti(foglio(12, 8, (u, v) => sulGuscio(s * (1.2 + u * 0.98), 0.99 - (0.06 + 0.22 * Math.sin(Math.PI * u) ** 0.6) * (1 - v), 1.02 + 0.035 * Math.sin(Math.PI * u) * Math.sin(Math.PI * v))), M.nero)
    b.metti(tubo([sulGuscio(s * 1.5, 0.99), new THREE.Vector3(s * 0.078, -0.108, -0.016), new THREE.Vector3(s * 0.05, -0.128, -0.05), new THREE.Vector3(0, -0.14, -0.07)], 0.0036, false, 24), M.nero)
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
  b.metti(tubo(contorno, 0.0052, true, 120), tinta)
  const spugna = []; for (let i = 0; i <= 24; i++) spugna.push(occhi(i / 24, -0.02, 1.055)); for (let i = 24; i >= 0; i--) spugna.push(occhi(i / 24, 1.02, 1.055))
  b.metti(tubo(spugna, 0.0062, true, 96), M.nero)
  b.metti(foglio(40, 2, (u, v) => occhi(u, v * 0.16 - 0.14, 1.06)), M.nero)
  for (const s of [-1, 1]) {
    const nastro = (dy, f) => Array.from({ length: 14 }, (_, k) => { const a = s * (1.08 + k / 13 * (Math.PI - 1.08)), y = -0.032 + dy, ph = Math.acos(Math.sign(y) * Math.abs(y / RY) ** (1 / 0.86)), q = 1 - 0.1 * liscia(1.6, 2.4, ph), nuca = 1 + 0.055 * Math.max(0, -Math.cos(a)) * Math.sin(ph); return new THREE.Vector3(RX * f * Math.sin(ph) * Math.sin(a) * q, y, -RZ * f * Math.sin(ph) * Math.cos(a) * q * nuca) })
    b.metti(foglio(13, 4, (u, v) => { const k = Math.round(u * 13); return nastro(-0.022 + v * 0.044, 1.048)[k] }), elastico)
    b.metti(foglio(13, 1, (u, v) => { const k = Math.round(u * 13); return nastro(-0.008 + v * 0.016, 1.057)[k] }), tinta)
    b.metti(tubo([sulGuscio(s * 1.02, 0.83, 1.03), sulGuscio(s * 1.02, 0.99, 1.05)], 0.008, false, 4), M.attacco)
  }
  return b.monta(new THREE.Group())
}
