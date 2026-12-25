// Seggiole e cabine come quelle vere di Racines (guardate nelle foto pubbliche degli impianti): morsetto sulla fune,
// braccio curvo, telaio a tubi, sedili singoli, barra con poggiapiedi, cupola che si alza e si abbassa.
// Coordinate di un veicolo: l'origine è sulla fune, +z è il verso di marcia, x di traverso.
import * as THREE from 'three'
import { gruppoDiGente } from './folla.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const PI = Math.PI
const cil = (r1, r2, h, k = 8) => new THREE.CylinderGeometry(r1, r2, h, k)
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d)
export const curvo = (v, e) => Math.sign(v) * Math.abs(v) ** e

function posa(geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const q = geo.index ? geo.toNonIndexed() : geo.clone()
  q.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1))); return q
}
/** Tanti pezzi colorati in una maglia sola: [geometria, colore, x, y, z, rx, ry, rz]. */
export function colorati(pezzi) {
  const col = new THREE.Color()
  return mergeGeometries(pezzi.map(([geo, colore, ...p]) => {
    const g = posa(geo, ...p), n = g.attributes.position.count, c = new Float32Array(n * 3); col.set(colore)
    for (let i = 0; i < n; i++) c.set([col.r, col.g, col.b], i * 3)
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k)
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g
  }))
}
/** Un tubo piegato che passa per i punti. */
function tubo(punti, r, tratti = punti.length * 3, lati = 6) {
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(punti.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.25), tratti, r, lati)
}
/** Un'asta dritta da un punto all'altro. */
function asta(da, a, r, lati = 6) {
  const A = new THREE.Vector3(...da), d = new THREE.Vector3(...a).sub(A), g = cil(r, r, d.length(), lati)
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())); g.translate(A.x + d.x / 2, A.y + d.y / 2, A.z + d.z / 2); return g
}

/** Morsetto con le due ruotine, sopra la fune. */
function morsetto(colore) {
  const p = [[box(0.16, 0.13, 0.5), colore, 0, 0.03], [box(0.22, 0.07, 0.26), colore, 0, 0.12], [cil(0.045, 0.045, 0.3, 8), colore, 0, 0.2, 0.02, PI / 2], [box(0.05, 0.16, 0.07), colore, 0.1, -0.06, 0.02]]
  for (const z of [-0.3, 0.3]) p.push([cil(0.08, 0.08, 0.07, 12), 0x14171b, 0, 0.09, z, 0, 0, PI / 2], [cil(0.025, 0.025, 0.18, 6), colore, 0, 0.09, z, 0, 0, PI / 2])
  return p
}

// ───────── Seggiole
export const STILI = {
  Enzian: { ferro: 0x23272d, sedile: 0x15181d, inserto: 0x1c52b4, fascia: 0xe9edf1, vetro: 0x0e151d, opacita: 0.5 },
  Rinneralm: { ferro: 0x8d959d, sedile: 0x14171b, inserto: 0x2b3038, fascia: 0xd5dbe1, vetro: 0x28323a, opacita: 0.45 },
  Saxner: { ferro: 0x98a1a9, sedile: 0x161a20, inserto: 0x14929f, fascia: 0x14a0ae, vetro: 0x16282f, opacita: 0.48 },
  Wasserfalleralm: { ferro: 0x8b949c, sedile: 0x15181c, inserto: 0x14929f, fascia: 0x14a0ae, vetro: 0x1d2f38, opacita: 0.45 },
  'Malga Calice': { ferro: 0x1a1d22, sedile: 0x0f1218, inserto: 0x1647b4, alterno: true, fascia: 0x0c2a78, vetro: 0x0f4ad0, opacita: 0.6 },
  Blosegg: { ferro: 0x8b949c, sedile: 0x1657b8, inserto: 0x1657b8, senzaCupola: true },
}
export const PERNO = new THREE.Vector3(0, -2.2, -0.3), ALZATA = -1.75 // dove gira la cupola, e di quanto quando è alzata

/** Il guscio di un sedile: seduta e schienale in un pezzo solo, con gli spigoli smussati. */
function guscio(largo) {
  const S = new THREE.Shape([[0.15, -2.875], [0.2, -2.93], [0.15, -2.99], [-0.21, -3.0], [-0.33, -2.9], [-0.39, -2.45], [-0.375, -2.34], [-0.32, -2.335], [-0.285, -2.44], [-0.24, -2.83], [-0.17, -2.88]].map(([z, y]) => new THREE.Vector2(z, y)))
  const g = new THREE.ExtrudeGeometry(S, { depth: largo - 0.05, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.02, bevelSegments: 1, curveSegments: 1, steps: 1 })
  g.translate(0, 0, -(largo - 0.05) / 2); g.rotateY(-PI / 2); return g
}

/** Seggiola a N posti di un impianto: telaio, sedili, cupola (vetro e cornice) e le versioni leggere per lontano. */
export function seggiola(posti, nome) {
  const C = STILI[nome] ?? STILI.Enzian, L = posti * 0.56, M = L / 2, F = C.ferro
  const xs = Array.from({ length: posti }, (_, i) => -M + 0.28 + i * 0.56)
  const braccio = [[0, -0.02, 0], [0, -0.32, 0.14], [0, -0.92, 0.19], [0, -1.4, 0.04], [0, -1.7, -0.25]]
  const ferro = [...morsetto(F), [tubo(braccio, 0.058, 18, 8), F], [asta([-M - 0.05, -1.8, -0.29], [M + 0.05, -1.8, -0.29], 0.045, 8), F],
    [asta([-M - 0.05, -3.04, -0.08], [M + 0.05, -3.04, -0.08], 0.05, 8), 0x1b1f25],
    [asta([-M - 0.05, -2.66, 0.3], [M + 0.05, -2.66, 0.3], 0.028), F], [box(0.16, 0.2, 0.14), F, 0, -1.74, -0.27]]
  if (posti > 4) for (const s of [-1, 1]) ferro.push([asta([0, -1.45, 0.0], [s * M * 0.72, -1.8, -0.29], 0.045), F]) // il giogo largo delle seggiole grandi
  for (const s of [-1, 1]) {
    const x = s * (M + 0.05)
    ferro.push([tubo([[x, -1.8, -0.29], [x, -2.05, -0.4], [x, -2.6, -0.43], [x, -2.95, -0.36], [x, -3.05, -0.08], [x, -2.93, 0.17]], 0.036, 16), F],
      [tubo([[x, -2.66, -0.42], [x, -2.62, -0.14], [x, -2.66, 0.14], [x, -2.92, 0.17]], 0.03, 9), F],
      [tubo([[x, -2.66, 0.3], [x, -2.52, 0.14], [x, -2.45, -0.16], [x, -2.5, -0.42]], 0.024, 9), F])
  }
  for (let i = 1; i < posti; i += 2) { // un poggiapiedi ogni due posti: asta fra le gambe e traversa sotto gli sci
    const x = -M + 0.56 * i
    ferro.push([tubo([[x, -2.66, 0.3], [x, -2.95, 0.34], [x, -3.3, 0.26], [x, -3.47, 0.08]], 0.022, 9, 5), F], [asta([x - 0.42, -3.47, 0.07], [x + 0.42, -3.47, 0.07], 0.022, 5), F])
  }
  const sedili = []
  xs.forEach((x, i) => {
    const pieno = C.alterno && i % 2 === 0
    sedili.push([guscio(0.505), pieno ? C.inserto : C.sedile, x], [box(0.28, 0.3, 0.016), C.alterno && !pieno ? C.sedile : C.inserto, x, -2.61, -0.25, -0.16], [box(0.28, 0.016, 0.22), C.alterno && !pieno ? C.sedile : C.inserto, x, -2.853, -0.03])
  })
  const out = { telaio: colorati(ferro), sedili: colorati(sedili), stile: C }
  if (!C.senzaCupola) Object.assign(out, cupola(posti, C))
  // da lontano: poche scatole, con la cupola alzata (chi è occupata) o chiusa (le altre)
  const poco = [[box(0.2, 0.14, 0.5), F, 0, 0.04], [asta([0, 0, 0], [0, -0.9, 0.19], 0.058, 4), F], [asta([0, -0.9, 0.19], [0, -1.8, -0.29], 0.058, 4), F], [box(L + 0.14, 0.09, 0.09), F, 0, -1.8, -0.29],
    [box(L, 0.56, 0.1), C.sedile, 0, -2.62, -0.33, -0.1], [box(L, 0.1, 0.46), C.sedile, 0, -2.93, -0.06], [box(L + 0.1, 0.05, 0.05), F, 0, -3.47, 0.07]]
  for (const x of [-M - 0.05, M + 0.05]) poco.push([box(0.07, 1.25, 0.07), F, x, -2.4, -0.38], [box(0.07, 0.07, 0.62), F, x, -2.66, -0.06])
  const volta = (da, a, colore) => { // la cupola come sagoma piena
    const r = []; const n = 4
    for (let i = 0; i < n; i++) { const g0 = da + (a - da) * i / n, g1 = da + (a - da) * (i + 1) / n, p0 = arco(g0), p1 = arco(g1); r.push([box(L + 0.2, 0.03, Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) + 0.02), colore, 0, PERNO.y + (p0[1] + p1[1]) / 2, PERNO.z + (p0[0] + p1[0]) / 2, -Math.atan2(p1[1] - p0[1], p1[0] - p0[0])]) }
    return r
  }
  if (C.senzaCupola) out.lontanoSu = out.lontanoGiu = colorati(poco)
  else {
    const scuro = new THREE.Color(C.vetro).lerp(new THREE.Color(0x8aa0b4), 0.22).getHex()
    out.lontanoSu = colorati([...poco, ...volta(APRE - ALZATA, CHIUDE - ALZATA, scuro)])
    out.lontanoGiu = colorati([...poco, ...volta(APRE, CHIUDE - 0.3, scuro), ...volta(CHIUDE - 0.3, CHIUDE, C.fascia)])
  }
  return out
}

const APRE = 1.66, CHIUDE = -0.86 // angoli (radianti) del bordo alto e di quello basso, visti dal perno
const arco = (g, k = 1) => [0.92 * k * Math.cos(g), 0.85 * k * Math.sin(g)] // [z, y] rispetto al perno

/** La cupola chiusa, attorno al perno: vetro fumé con i fianchi, cornice a tubo, fascia bassa colorata e maniglia. */
function cupola(posti, C) {
  const W = posti * 0.56 / 2 + 0.11, n = 14
  const xs = [[-W, 0.9], [-W + 0.09, 1], [0, 1.015], [W - 0.09, 1], [W, 0.9]], pos = [], idx = []
  for (const [x, k] of xs) for (let i = 0; i <= n; i++) { const [z, y] = arco(APRE + (CHIUDE - APRE) * i / n, k); pos.push(x, PERNO.y + y, PERNO.z + z) }
  for (let a = 0; a < xs.length - 1; a++) for (let i = 0; i < n; i++) { const q = a * (n + 1) + i, w = q + n + 1; idx.push(q, w, q + 1, w, w + 1, q + 1) }
  for (const a of [0, xs.length - 1]) { // fianchi
    const c = pos.length / 3; pos.push(xs[a][0], PERNO.y, PERNO.z)
    for (let i = 0; i < n; i++) idx.push(c, a * (n + 1) + i, a * (n + 1) + i + 1)
  }
  const vetro = new THREE.BufferGeometry(); vetro.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); vetro.setIndex(idx); vetro.computeVertexNormals()
  const bordo = []
  for (const s of [-1, 1]) {
    const x = s * (W - 0.01)
    bordo.push([tubo(Array.from({ length: 9 }, (_, i) => { const [z, y] = arco(APRE + (CHIUDE - APRE) * i / 8, 0.93); return [x, PERNO.y + y, PERNO.z + z] }), 0.028, 16, 5), C.ferro],
      [asta([x, PERNO.y, PERNO.z], [x, PERNO.y + arco(CHIUDE, 0.9)[1], PERNO.z + arco(CHIUDE, 0.9)[0]], 0.022, 5), C.ferro])
  }
  for (const [g, r] of [[APRE, 0.04], [CHIUDE, 0.032], [0.45, 0.012]]) { const [z, y] = arco(g); bordo.push([asta([-W + 0.02, PERNO.y + y, PERNO.z + z], [W - 0.02, PERNO.y + y, PERNO.z + z], r, 6), C.ferro]) }
  for (let k = 0; k < 2; k++) { // la fascia colorata in basso
    const g0 = CHIUDE + k * 0.17, g1 = g0 + 0.17, p0 = arco(g0, 1.012), p1 = arco(g1, 1.012)
    bordo.push([box(2 * W - 0.14, 0.012, Math.hypot(p1[0] - p0[0], p1[1] - p0[1])), C.fascia, 0, PERNO.y + (p0[1] + p1[1]) / 2, PERNO.z + (p0[0] + p1[0]) / 2, -Math.atan2(p1[1] - p0[1], p1[0] - p0[0])])
  }
  return { vetro, bordo: colorati(bordo) }
}

export const occupati = (posti) => Array.from({ length: posti }, (_, i) => i).filter((i) => posti <= 2 || (i * 5 + posti) % 3 !== 0)
const seduto = (posti, i) => -posti * 0.28 + 0.28 + i * 0.56
/** Sciatori seduti, rivolti dove va la seggiola. */
export function genteSeduta(F, posti) {
  return gruppoDiGente(F, occupati(posti).map((i) => ({ posa: 'sospeso', giacca: i * 7 + posti, x: seduto(posti, i), y: -3.38, z: -0.12, giro: (i % 3 - 1) * 0.08, scala: 0.97 })))
}
/** I loro sci, appesi agli scarponi con le punte avanti. */
export function sciSeduti(posti) {
  const p = []
  for (const i of occupati(posti)) for (const l of [-1, 1]) {
    const x = seduto(posti, i) + l * 0.12, colore = [0x1b56a8, 0xc72a22, 0x14161b, 0xd9a016][(i * 3 + posti) % 4]
    p.push([box(0.085, 0.022, 1.3), colore, x, -3.395, 0.22, 0.02], [box(0.082, 0.02, 0.14), colore, x, -3.39, 0.92, -0.2], [box(0.07, 0.018, 0.11), colore, x, -3.35, 1.03, -0.55])
  }
  return colorati(p)
}

// ───────── La cabina da otto: telaio chiaro, grandi vetri scuri, porte sui fianchi, portasci
// Ogni riga del profilo: [quota, mezza larghezza, mezza profondità, squadratura]
const PROFILO = [[-3.64, 0.66, 0.62, 4], [-3.56, 0.9, 0.84, 6], [-3.34, 1.0, 0.94, 7], [-2.9, 1.04, 0.98, 8], [-2.1, 1.04, 0.98, 8], [-1.82, 1.01, 0.95, 7], [-1.66, 0.93, 0.87, 6], [-1.57, 0.72, 0.68, 4.5], [-1.53, 0.3, 0.28, 3]]
function sezione(y, a, f = 1) {
  let i = 0; while (i < PROFILO.length - 2 && y > PROFILO[i + 1][0]) i++
  const A = PROFILO[i], B = PROFILO[i + 1], t = Math.min(1, Math.max(0, (y - A[0]) / (B[0] - A[0]))), [, w, d, n] = A.map((v, k) => v + (B[k] - v) * t)
  return [curvo(Math.cos(a), 2 / n) * w * f, y, curvo(Math.sin(a), 2 / n) * d * f]
}
/** Un lembo della scocca fra due quote e due angoli, con le coordinate per il disegno. */
function lembo(y0, y1, a0, a1, f = 1, ny = 6, na = 40) {
  const pos = [], uv = [], idx = []
  for (let i = 0; i <= ny; i++) for (let j = 0; j <= na; j++) { pos.push(...sezione(y0 + (y1 - y0) * i / ny, a0 + (a1 - a0) * j / na, f)); uv.push(j / na, i / ny) }
  for (let i = 0; i < ny; i++) for (let j = 0; j < na; j++) { const q = i * (na + 1) + j, w = q + na + 1; idx.push(q, w, q + 1, w, w + 1, q + 1) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g
}
const SOTTO = -3.02, SOPRA = -1.8 // dove cominciano e finiscono i vetri

export function cabina() {
  const G = 2 * PI, CHIARO = 0xdfe3e8, NERO = 0x12151a, ARG = 0xaab2ba
  const ferro = [...morsetto(0x8d959d), [tubo([[0, -0.02, 0], [0, -0.24, 0.22], [0, -0.72, 0.36], [0, -1.16, 0.28], [0, -1.4, 0.06], [0, -1.55, 0]], 0.062, 20, 8), 0x8d959d], [box(0.62, 0.08, 0.34), 0x8d959d, 0, -1.54]]
  const guscio = [[lembo(-3.64, SOTTO, 0, G, 1, 4), CHIARO], [lembo(SOPRA, -1.53, 0, G, 1, 5), CHIARO], [new THREE.CircleGeometry(0.31, 16), CHIARO, 0, -1.532, 0, -PI / 2], [new THREE.CircleGeometry(0.66, 24), 0x5d646c, 0, -3.64, 0, PI / 2]]
  // montanti bianchi sugli angoli e le due porte scorrevoli sui fianchi
  for (const a of [PI / 4, 3 * PI / 4, 5 * PI / 4, 7 * PI / 4]) guscio.push([lembo(SOTTO, SOPRA, a - 0.11, a + 0.11, 1.006, 5, 6), CHIARO])
  for (const a of [0, PI]) {
    guscio.push([lembo(SOTTO, SOPRA, a - 0.035, a + 0.035, 1.012, 5, 2), ARG])
    for (const d of [-0.5, 0.5]) guscio.push([lembo(-3.56, -1.74, a + d - 0.012, a + d + 0.012, 1.014, 7, 1), ARG])
  }
  const nero = [[lembo(SOTTO - 0.045, SOTTO + 0.015, 0, G, 1.012, 1), NERO], [lembo(SOPRA - 0.015, SOPRA + 0.045, 0, G, 1.012, 1), NERO], [lembo(-3.5, -3.44, 0, G, 1.012, 1), NERO]]
  for (const a of [0, PI]) {
    nero.push([lembo(-3.56, SOPRA, a - 0.006, a + 0.006, 1.018, 6, 1), NERO])
    const s = Math.cos(a); nero.push([box(0.03, 0.3, 0.04), NERO, s * 1.075, -2.66, -0.13], [box(0.03, 0.3, 0.04), NERO, s * 1.075, -2.66, 0.13])
    for (const z of [-0.6, 0.6]) nero.push([box(0.1, 0.035, 0.3), NERO, s * 1.08, -3.3, z], [box(0.025, 0.4, 0.025), NERO, s * 1.12, -3.12, z - 0.13], [box(0.025, 0.4, 0.025), NERO, s * 1.12, -3.12, z + 0.13]) // portasci
  }
  for (const z of [-0.62, 0.62]) nero.push([box(1.6, 0.11, 0.42), 0x22262d, 0, -2.96, z], [box(1.6, 0.42, 0.08), 0x22262d, 0, -2.72, z * 1.3])
  const vetro = lembo(SOTTO, SOPRA, 0, G, 0.998, 5)
  return { ferro: colorati(ferro), guscio: colorati(guscio), vetro, nero: colorati(nero), lontano: colorati([[box(0.2, 0.14, 0.5), 0x8d959d, 0, 0.04], [asta([0, 0, 0], [0, -0.75, 0.36], 0.062, 4), 0x8d959d], [asta([0, -0.75, 0.36], [0, -1.55, 0], 0.062, 4), 0x8d959d], [lembo(-3.64, SOTTO, 0, G, 1, 2, 12), CHIARO], [lembo(SOTTO, SOPRA, 0, G, 1, 1, 12), 0x141b24], [lembo(SOPRA, -1.53, 0, G, 1, 3, 12), CHIARO]]) }
}
/** Il marchio sulle due testate, come sulle cabine vere. */
export function targaCabina() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d')
  const forma = (colore, ...p) => { x.fillStyle = colore; x.beginPath(); x.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.fill() }
  forma('#d3222a', 150, 120, 190, 20, 228, 20, 232, 120, 200, 120, 204, 62, 180, 120); forma('#2076c8', 236, 120, 240, 44, 300, 20, 362, 120, 318, 120, 290, 66, 270, 120)
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.font = '700 62px "Barlow Condensed", sans-serif'; x.fillText('Ratschings-Jaufen', 256, 170, 500); x.fillText('Racines-Giovo', 256, 228, 500)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4
  const dritte = (g, verso) => { const p = g.attributes.position, uv = g.attributes.uv; let m = 0; for (let i = 0; i < p.count; i++) m = Math.max(m, Math.abs(p.getX(i))); for (let i = 0; i < p.count; i++) uv.setX(i, 0.5 + verso * p.getX(i) / (2 * m)); return g }
  const g = mergeGeometries([dritte(lembo(-3.0, -2.62, PI / 2 + 0.48, PI / 2 - 0.48, 1.016, 2, 12), 1), dritte(lembo(-3.0, -2.62, 3 * PI / 2 + 0.48, 3 * PI / 2 - 0.48, 1.016, 2, 12), -1)])
  return { g, m: new THREE.MeshStandardMaterial({ map: t, roughness: 0.4, side: THREE.DoubleSide, transparent: true, alphaTest: 0.05 }) }
}
/** Quattro persone sedute in cabina, due per panca, faccia a faccia. */
export const genteCabina = (F) => gruppoDiGente(F, [[-0.44, -0.5, 0, 1], [0.44, -0.5, 0, 3], [-0.44, 0.5, PI, 4], [0.44, 0.5, PI, 6]].map(([x, z, giro, giacca]) => ({ posa: 'sospeso', giacca, x, y: -3.52, z, giro, scala: 0.9 })))

/** Materiali comuni dei veicoli: il colore sta sui vertici, quindi bastano pochi. */
export function materialiVeicoli() {
  const std = (o) => new THREE.MeshStandardMaterial({ vertexColors: true, ...o })
  return {
    ferro: std({ metalness: 0.6, roughness: 0.4 }), sedile: std({ metalness: 0.05, roughness: 0.62 }), scocca: std({ metalness: 0.35, roughness: 0.28, side: THREE.DoubleSide }),
    vetri: new Map(),
    cupola(C) { // una per impianto: ognuno ha il suo colore
      let m = this.vetri.get(C.vetro); if (!m) this.vetri.set(C.vetro, (m = new THREE.MeshStandardMaterial({ color: C.vetro, roughness: 0.05, metalness: 0.65, transparent: true, opacity: C.opacita, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.6 })))
      return m
    },
  }
}
