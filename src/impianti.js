// Gli impianti di risalita: piloni con rulliere, passerelle e materassi, funi, e il convoglio di seggiole e cabine che
// rallenta in stazione, fa il giro e riparte. Le stazioni sono in stazioni.js, i veicoli in veicoli.js.
// A Racines seguono il tracciato vero rispetto alla pista, anche dove la incrociano.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { folla, materialeGente } from './folla.js'
import { seggiola, cabina, morsa, targaCabina, genteSeduta, genteCabina, sciSeduti, sciCabina, vetroCabina, materialiVeicoli, colorati, gomiti, asta, PERNO, ALZATA, antaAperta, barraMossa } from './veicoli.js'
import { Figuranti } from './figuranti.js'
import { MISURE } from './misure.js'
import { tubi, materialeFune } from './funi.js'
import { inverno } from './ombre.js'
import { stazione, giroDi, neveSmossa } from './stazioni.js'
export { stazione, annesso, ANNESSI } from './stazioni.js'

const PI = Math.PI, std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, ...o })
const scatola = (w, h, d) => new THREE.BoxGeometry(w, h, d), cil = (r1, r2, h, k = 10) => new THREE.CylinderGeometry(r1, r2, h, k)
const ALTO = 12.6, BASSO = 8.4, PASSO = 62, DIST = 2.5 // altezza della fune sui piloni e sul primo dopo la stazione, campata, semi-interasse
/** Quanto sta alta la fune in stazione: la cabina sfiora il marciapiede, il sedile arriva alle ginocchia. */
export const inStazione = (imp) => (imp.tipo === 'cabinovia' ? 3.85 : 3.62)

// ───────── Il pilone
const ZINCO = 0x98a2aa, CHIARO = 0xb9c1c8, NERO = 0x15181c, GRIGLIA = 0x6c747b, CALCE = 0x96958e, R = 0.19, PASSO_RUOTE = 0.43, RUOTE = 10
/** Una ruota gommata col disco forato: gira davvero (vedi il materiale della testa). */
function ruota(x, y, z, minima) {
  const p = [[new THREE.TorusGeometry(R - 0.032, 0.036, minima ? 4 : 6, minima ? 10 : 16), NERO, x, y, z, 0, PI / 2], [cil(R - 0.05, R - 0.05, 0.036, minima ? 8 : 16), CHIARO, x, y, z, 0, 0, PI / 2], [cil(0.045, 0.045, 0.075, 8), 0x5d666e, x, y, z, 0, 0, PI / 2]]
  for (let k = 0; k < 5; k++) { const a = k * PI * 0.4; p.push([cil(0.026, 0.026, 0.044, 6), 0x3a4148, x, y + Math.cos(a) * 0.09, z + Math.sin(a) * 0.09, 0, 0, PI / 2]) }
  return colorati(p)
}
const segna = (g, y, z, si) => { const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = y; a[i * 3 + 1] = z; a[i * 3 + 2] = si } g.setAttribute('ruota', new THREE.BufferAttribute(a, 3)); return g }
/** La testa del pilone: origine sulla fune, in mezzo. giu = −1 quando la fune passa SOTTO le ruote (dove la linea piega in su). */
function testa(giu) {
  const p = [], q = [], yR = -giu * (R + 0.034), s0 = -giu
  // traversa scatolata, rastremata, con le piastre; sopra il telaio per sollevare la fune
  const tr = new THREE.BoxGeometry(2 * DIST - 0.34, 0.42, 0.36, 8, 1, 1), P = tr.attributes.position
  for (let i = 0; i < P.count; i++) if (P.getY(i) < 0) P.setY(i, P.getY(i) * (1 - 1.15 * Math.abs(P.getX(i)) / (2 * DIST - 0.34)))
  tr.computeVertexNormals(); p.push([tr, ZINCO, 0, -0.86], [scatola(0.62, 0.5, 0.05), ZINCO, 0, -0.88, 0.2], [scatola(0.62, 0.5, 0.05), ZINCO, 0, -0.88, -0.2])
  p.push([asta([-2.75, 1.62, 0], [2.75, 1.62, 0], 0.075, 8), CHIARO], [asta([-0.95, 1.2, 0], [0.95, 1.2, 0], 0.035, 6), CHIARO], [cil(0.012, 0.02, 0.7, 5), ZINCO, 0, 2.0])
  for (const s of [-1, 1]) {
    p.push([asta([s * 0.38, -0.7, 0], [s * 1.5, 1.62, 0], 0.06, 8), CHIARO], [new THREE.TorusGeometry(0.08, 0.018, 5, 10), ZINCO, s * DIST, 1.47])
    const x = s * DIST, in1 = x - s * 0.085, in2 = x - s * 0.15, in3 = x - s * 0.24, z = (i) => (i - (RUOTE - 1) / 2) * PASSO_RUOTE
    for (let i = 0; i < RUOTE; i++) { q.push(segna(ruota(x, yR, z(i)), yR, z(i), 1)); p.push([cil(0.034, 0.034, 0.2, 6), ZINCO, x - s * 0.08, yR, z(i), 0, 0, PI / 2]) }
    // bilancieri: a coppie, poi a quattro, poi il principale imperniato sulla traversa
    for (let i = 0; i < RUOTE; i += 2) { const c = (z(i) + z(i + 1)) / 2; p.push([scatola(0.035, 0.1, PASSO_RUOTE + 0.14), ZINCO, in1, yR - s0 * 0.02 * -giu, c], [cil(0.05, 0.05, 0.1, 10), 0xc9a21a, in1, yR + s0 * 0.08, c, 0, 0, PI / 2]) }
    for (const c of [-1.29, 0.43]) p.push([scatola(0.045, 0.13, 1.02), ZINCO, in2, yR + s0 * 0.13, c], [cil(0.06, 0.06, 0.12, 10), 0xc9a21a, in2, yR + s0 * 0.2, c, 0, 0, PI / 2]); p.push([scatola(0.045, 0.13, 0.62), ZINCO, in2, yR + s0 * 0.13, 1.6])
    p.push([scatola(0.07, 0.18, 2.9), ZINCO, in3, yR + s0 * 0.27, 0.05], [cil(0.11, 0.11, 0.22, 14), CHIARO, in3, yR + s0 * 0.3, 0, 0, 0, PI / 2])
    p.push([scatola(0.16, Math.abs(-0.72 - (yR + s0 * 0.3)) + 0.18, 0.24), ZINCO, in3 - s * 0.12, (-0.72 + yR + s0 * 0.3) / 2, 0]) // la staffa che lega la rulliera alla traversa
    for (const e of [-1, 1]) p.push([gomiti([[x - s * 0.02, yR, e * 2.02], [x, yR + giu * 0.12, e * 2.24], [x + s * 0.05, yR + giu * 0.26, e * 2.36]], 0.018, 0.06, 5), 0xc9a21a], [scatola(0.05, 0.22, 0.05), 0x2b3138, in1, yR, e * 2.08]) // raccoglifune e sensore
    // la passerella sta all'interno, perché fuori passano i veicoli: grigliato, parapetto e battipiede
    const xc = s * 1.62; for (let k = -2.2; k <= 2.21; k += 0.2) p.push([scatola(0.6, 0.03, 0.1), GRIGLIA, xc, -0.6, k]); for (const dx of [-0.29, 0.29]) p.push([scatola(0.045, 0.08, 4.5), ZINCO, xc + dx, -0.63, 0])
    const xi = xc - s * 0.3; for (const e of [-2.2, -1.1, 1.1, 2.2]) p.push([asta([xi, -0.6, e], [xi, 0.5, e], 0.02, 5), ZINCO]); for (const y of [-0.05, 0.5]) p.push([asta([xi, y, -2.2], [xi, y, 2.2], 0.02, 5), ZINCO]); for (const e of [-1, 1]) p.push([gomiti([[xi, 0.5, e * 2.2], [xc + s * 0.3, 0.5, e * 2.2], [xc + s * 0.3, -0.6, e * 2.2]], 0.02, 0.12, 5), ZINCO])
    for (const e of [-0.9, 0.9]) p.push([asta([xc, -0.66, e], [s * 1.1, -0.95, e * 0.12], 0.03, 5), ZINCO])
  }
  for (let k = -1.25; k <= 1.26; k += 0.19) p.push([scatola(0.1, 0.03, 0.5), GRIGLIA, k, -0.6, 0.45]); p.push([scatola(2.7, 0.07, 0.04), ZINCO, 0, -0.63, 0.7]) // il passaggio fra le due
  return mergeGeometries([segna(colorati(p), 0, 0, 0), ...q])
}
/** Il pilone in pezzi: fusto, testa (in due versi), materasso, neve al piede e la sagoma per lontano. */
export function geometrie() {
  const fusto = [], H = ALTO - 0.72, r = (y) => 0.45 - 0.2 * y / H
  fusto.push([cil(r(H), r(0), H, 24), ZINCO, 0, H / 2], [cil(0.7, 0.7, 0.07, 24), ZINCO, 0, 0.2], [cil(0.96, 1.02, 0.5, 20), CALCE, 0, -0.08], [cil(1.02, 1.05, 2.2, 14), CALCE, 0, -1.4], [cil(0.33, 0.33, 0.09, 20), ZINCO, 0, H - 0.05])
  for (let k = 0; k < 12; k++) { const a = k * PI / 6; fusto.push([scatola(0.17, 0.3, 0.025), ZINCO, Math.cos(a) * 0.54, 0.38, -Math.sin(a) * 0.54, 0, a], [cil(0.03, 0.03, 0.14, 6), 0x5d646b, Math.cos(a + 0.26) * 0.62, 0.28, -Math.sin(a + 0.26) * 0.62]) }
  for (const y of [H * 0.36, H * 0.7]) { for (const d of [-0.035, 0.035]) fusto.push([cil(r(y) + 0.09, r(y) + 0.09, 0.055, 24), CHIARO, 0, y + d]); for (let k = 0; k < 14; k++) fusto.push([cil(0.022, 0.022, 0.2, 5), 0x4d555c, Math.cos(k * PI / 7) * (r(y) + 0.055), y, Math.sin(k * PI / 7) * (r(y) + 0.055)]) }
  // la scala verso valle, con la guida di sicurezza in mezzo, e i cavi dei comandi dall'altra parte
  const zS = (y) => -(r(y) + 0.2); for (let y = 3.9; y < H; y += 0.3) fusto.push([scatola(0.4, 0.028, 0.03), GRIGLIA, 0, y, zS(y)]); for (const x of [-0.2, 0.2]) fusto.push([asta([x, 3.8, zS(3.8)], [x, H + 0.4, zS(H)], 0.022, 5), GRIGLIA]); fusto.push([asta([0, 3.8, zS(3.8) - 0.03], [0, H + 0.4, zS(H) - 0.03], 0.012, 4), CHIARO])
  for (let y = 4; y < H; y += 1.8) for (const x of [-0.2, 0.2]) fusto.push([asta([x, y, zS(y)], [x * 0.7, y, -r(y) * 0.8], 0.016, 4), GRIGLIA])
  fusto.push([asta([0.1, 0.4, r(0.4) + 0.02], [0.05, H - 0.1, r(H) + 0.02], 0.025, 5), 0x23282e], [scatola(0.34, 0.46, 0.2), CHIARO, 0.05, 2.9, r(2.9) + 0.1])
  const materasso = colorati([[cil(0.56, 0.6, 1.9, 22), 0xffffff, 0, 1.35], [new THREE.TorusGeometry(0.55, 0.045, 5, 22), 0xffffff, 0, 2.29, 0, PI / 2], [cil(0.585, 0.595, 0.05, 22), 0x2a2020, 0, 0.95], [cil(0.572, 0.582, 0.05, 22), 0x2a2020, 0, 1.75]])
  // la neve attorno al plinto: un collare irregolare, più scuro dove tocca il ferro
  const anelli = [[0.5, 0.40, 0.74], [0.64, 0.42, 0.86], [0.82, 0.35, 0.95], [1.02, 0.23, 1], [1.28, 0.10, 1], [1.6, -0.04, 1], [2.1, -0.4, 1]], pos = [], col = [], idx = [], n = 30
  anelli.forEach(([q, h, c], i) => { for (let k = 0; k <= n; k++) { const a = k % n / n * 2 * PI, m = 1 + (i ? 0.14 * Math.sin(a * 2 + 1) + 0.09 * Math.sin(a * 5) : 0); pos.push(Math.cos(a) * q * m, h * (1 + 0.25 * Math.sin(a * 3 + 2)), Math.sin(a) * q * m); col.push(0.86 * c, 0.9 * c, 0.955 * c + 0.03 * (1 - c)) } })
  for (let i = 0; i + 1 < anelli.length; i++) for (let k = 0; k < n; k++) { const q = i * (n + 1) + k, w = q + n + 1; idx.push(q, q + 1, w, w, q + 1, w + 1) }
  const neve = new THREE.BufferGeometry(); neve.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); neve.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); neve.setIndex(idx); neve.computeVertexNormals()
  // da lontano: fusto, traversa, rulliere, passerelle, telaio e materasso come sagome
  const L = [[cil(0.25, 0.45, H, 8), ZINCO, 0, H / 2], [scatola(2 * DIST - 0.4, 0.34, 0.32), ZINCO, 0, ALTO - 0.7], [scatola(5.5, 0.13, 0.13), CHIARO, 0, ALTO + 1.77], [cil(0.57, 0.62, 2, 8), 0xc4421c, 0, 1.3], [cil(1.0, 1.05, 1.2, 8), CALCE, 0, -0.4]]
  for (const s of [-1, 1]) L.push([asta([s * 0.38, ALTO - 0.6, 0], [s * 1.5, ALTO + 1.77, 0], 0.07, 4), CHIARO], [scatola(0.1, 0.34, 4.1), 0x3a4148, s * DIST, ALTO - 0.06], [scatola(0.16, 0.16, 3), ZINCO, s * (DIST - 0.2), ALTO - 0.35], [scatola(0.6, 0.05, 4.4), GRIGLIA, s * 1.62, ALTO - 0.45], [scatola(0.05, 0.06, 4.4), ZINCO, s * 1.32, ALTO + 0.65])
  return { lontano: colorati(L), fusto: colorati(fusto), testa: testa(1), testaGiu: testa(-1), materasso, neve }
}
const giroRuote = { value: 0 }
/** Il materiale della testa: le ruote girano e la rulliera si piega come la fune (`piega` è di ogni pilone). */
function materialeTesta(base) {
  const inv = inverno(base), m = base.clone()
  m.onBeforeCompile = (s, r) => {
    inv.onBeforeCompile(s, r); s.uniforms.uGiro = giroRuote
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 ruota; attribute float piega; uniform float uGiro;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        { float zr=position.z; if(ruota.z>.5){ vec2 d=transformed.zy-ruota.yx; float c=cos(uGiro), k=sin(uGiro); transformed.zy=ruota.yx+vec2(d.x*c-d.y*k, d.x*k+d.y*c); zr=ruota.y; } transformed.y+=piega*zr*zr; }`)
  }
  m.customProgramCacheKey = () => 'testa-pilone'; return m
}

/** La fune d'acciaio a trefoli. */
export function trefoli() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d')
  x.fillStyle = '#8b949d'; x.fillRect(0, 0, 64, 64); x.strokeStyle = '#626a72'; x.lineWidth = 5
  for (let i = -64; i < 128; i += 16) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 40, 64); x.stroke() }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t
}

/** Il piazzale di neve battuta sotto una costruzione: piano dentro l'impronta, poi scende a raccordarsi col pendio,
 *  così niente resta sospeso. `quota` è il terreno vero, `oggetto` la costruzione già posata. */
let viaDi = null
/** Il paese dice dove passano le strade: lì il piazzale resta sotto, non copre l'asfalto. */
export const segnaStrade = (f) => { viaDi = f }
export function scarpata(quota, oggetto, w, z0, z1, neve) {
  const m = 10, g = new THREE.PlaneGeometry(2 * (w + m), z1 - z0 + 2 * m, 36, 48).rotateX(-Math.PI / 2).translate(0, 0, (z0 + z1) / 2), p = g.attributes.position
  const c = Math.cos(oggetto.rotation.y), s = Math.sin(oggetto.rotation.y), o = oggetto.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), X = o.x + x * c + z * s, Z = o.z - x * s + z * c, h = quota(X, Z) - o.y
    if (viaDi?.(X, Z)) { p.setY(i, h - 0.8); continue }
    const d = Math.hypot(Math.max(0, Math.abs(x) - w), Math.max(0, z0 - z, z - z1)), t = Math.min(1, d / m), k = t * t * (3 - 2 * t)
    const mosso = 0.14 * Math.sin(x * 0.9 + z * 0.4) * Math.sin(z * 0.7 - x * 0.3) * Math.min(1, d / 2)
    p.setY(i, h < 0 ? -0.05 * (1 - k) + (h - 0.5) * k + mosso : -0.05 - 0.6 * k)
  }
  g.computeVertexNormals(); const q = new THREE.Mesh(g, neve); q.receiveShadow = true; return q
}
const NEVE = std(0xeef3fa, { roughness: 0.93 })

/** La quota della fune su una serie di appoggi [s, quota]: catenaria appesa fra i piloni, tonda sulle rulliere. */
const pancia = (L) => Math.min(2.6, L * 0.022)
export function quotaLinea(P, curve, s) {
  let i = 0; while (i < P.length - 2 && s > P[i + 1][0]) i++
  const a = P[i], b = P[i + 1], t = Math.min(1, Math.max(0, (s - a[0]) / (b[0] - a[0])))
  let y = a[1] + (b[1] - a[1]) * t - pancia(b[0] - a[0]) * 4 * t * (1 - t)
  for (const c of [curve[i], curve[i + 1]]) if (c) { const d = c.w - Math.abs(s - c.s); if (d > 0) y += c.delta * d * d / (4 * c.w) }
  return y
}
const curveDi = (P) => P.map((p, i) => { if (!i || i === P.length - 1) return null
  const a = P[i - 1], b = P[i + 1], l1 = p[0] - a[0], l2 = b[0] - p[0]
  return { s: p[0], delta: (b[1] - p[1]) / l2 - 4 * pancia(l2) / l2 - (p[1] - a[1]) / l1 - 4 * pancia(l1) / l1, w: Math.min(3.2, l1 / 2, l2 / 2) } })

// ───────── Il convoglio: i veicoli fanno un anello solo. In linea vanno a passo costante; in stazione la morsa si stacca,
// rallentano, girano attorno al fondo e riaccelerano. Le vecchie seggiole fisse girano alla velocità della fune.
const PASSI = { cabinovia: [5.5, 0.9, 9], seggiovia: [4.6, 1.2, 8.4], fissa: [2.3, 2.3, 7.5] }, SPINTA = 0.95
function corsa(imp) {
  const fissa = imp.posti <= 2, [v, l, ogni] = PASSI[fissa ? 'fissa' : imp.tipo === 'cabinovia' ? 'cabinovia' : 'seggiovia'], zv = giroDi(imp.nome, 'valle'), zm = giroDi(imp.nome, 'monte')
  const da = -zv, a = imp.L + zm, lungo = a - da, semi = PI * DIST, rampa = (v * v - l * l) / (2 * SPINTA), kv = fissa ? 0 : zv + 1.2, km = fissa ? 0 : zm + 1.2, piena = Math.max(1, lungo - kv - km - 2 * rampa)
  const tratti = [[kv, l, l], [rampa, l, v], [piena, v, v], [rampa, v, l], [km, l, l], [semi, l, l], [km, l, l], [rampa, l, v], [piena, v, v], [rampa, v, l], [kv, l, l], [semi, l, l]].filter((t) => t[0] > 1e-6).map(([d, v0, v1]) => ({ d, v0, v1, t: 2 * d / (v0 + v1), acc: (v1 * v1 - v0 * v0) / (2 * d) }))
  const T = tratti.reduce((s, q) => s + q.t, 0), n = Math.max(2, Math.round(T / ogni))
  return { v, da, a, lungo, semi, T, n, ogni: T / n,
    dove(t) { t = ((t % T) + T) % T; let d = 0; for (const q of tratti) { if (t <= q.t) return [d + q.v0 * t + q.acc * t * t / 2, q.acc]; t -= q.t; d += q.d } return [0, 0] },
    quando(d) { let t = 0; for (const q of tratti) { if (d <= q.d) return t + (q.acc ? (Math.sqrt(q.v0 * q.v0 + 2 * q.acc * d) - q.v0) / q.acc : d / q.v0); t += q.t; d -= q.d } return t }, // dopo quanto tempo ha fatto d metri
    passo(s) { let d = Math.max(0, s - da); for (const q of tratti) { if (d <= q.d) return Math.sqrt(q.v0 * q.v0 + 2 * q.acc * d); d -= q.d } return v } }
}
const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
const su = new THREE.Vector3(0, 1, 0), uno = new THREE.Vector3(1, 1, 1), M = new THREE.Matrix4(), MM = new THREE.Matrix4(), C = new THREE.Matrix4(), A = new THREE.Matrix4(), V = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ'), PV = new THREE.Matrix4(), PALLA = new THREE.Sphere()

export class Impianti {
  constructor(scena, centro) {
    this.centro = centro; this.gruppo = new THREE.Group(); scena.add(this.gruppo); this.lista = []; this.G = geometrie()
    const pilone = std(0xffffff, { vertexColors: true, metalness: 0.55, roughness: 0.45 }), pad = (c) => inverno(std(c, { vertexColors: true, roughness: 0.82 }))
    this.m = {
      pilone: inverno(pilone), testa: materialeTesta(pilone), lontano: std(0xffffff, { vertexColors: true, metalness: 0.5, roughness: 0.5 }), neve: neveSmossa(),
      materasso: pad(0xc9311f), arancio: pad(0xe05a1a), veicoli: materialiVeicoli(), fune: std(0xffffff, { map: trefoli(), metalness: 0.6, roughness: 0.38 }), cabina: vetroCabina(),
    }
    this.m.funeSottile = materialeFune(this.m.fune); this.m.cabinaMia = vetroCabina(); this.m.cabinaMia.opacity = 0.16
    this.cache = new Map()
  }

  forme(chiave, fa) { if (!this.cache.has(chiave)) this.cache.set(chiave, fa()); return this.cache.get(chiave) }

  l(imp, s) { // distanza laterale dall'asse pista al metro s
    const p = imp.p; let i = 0; while (i < p.length - 2 && s > p[i + 1][0]) i++
    const a = p[i], b = p[i + 1]; return a[1] + (b[1] - a[1]) * Math.min(1, Math.max(0, (s - a[0]) / (b[0] - a[0] || 1)))
  }
  x(imp, s) { return this.centro(s) + this.l(imp, s) }

  /** C'è un impianto a meno di `raggio` metri da (l, s)? Serve a lasciare il corridoio nel bosco. */
  occupato(l, s, raggio = 7) { return this.lista.some((i) => s > i.da - 12 && s < i.a + 12 && Math.abs(this.l(i, s) - l) < raggio) }

  /** Piloni e veicoli di una linea dentro `gruppo`. La linea sa dire: L, punto(s) → [x, z], quota(s), giro(s) (dove guarda chi sale),
   *  suolo(x, z) e dove posano i piloni (pali = [[s, curva]]). Vale per il mondo aperto e per le gare. */
  monta(imp, gruppo) {
    const G = this.G, m = this.m, ist = (geo, mat, quanti, ombra = false) => { const o = new THREE.InstancedMesh(geo, mat, Math.max(1, quanti)); o.count = 0; o.castShadow = ombra; o.receiveShadow = true; o.frustumCulled = false; gruppo.add(o); return o }
    imp.stazioni = []
    imp.piloni = imp.pali.map(([s, curva]) => {
      const [x, z] = imp.punto(s), y = imp.quota(s), h = imp.suolo(x, z), k = (y - h) / (ALTO + 0.15), rot = Q.setFromAxisAngle(su, imp.giro(s)).clone(), w = 3.2 // i piloni più bassi hanno il fusto più corto
      const pend = -Math.atan((imp.quota(s + w) - imp.quota(s - w)) / (2 * w)), n = new THREE.Vector3(imp.suolo(x - 1.2, z) - imp.suolo(x + 1.2, z), 2.4, imp.suolo(x, z - 1.2) - imp.suolo(x, z + 1.2)).normalize()
      return { s, x, y, z, giu: (curva?.delta ?? 0) > 0.03, piega: curva ? curva.delta / (4 * curva.w) : 0,
        m: new THREE.Matrix4().compose(new THREE.Vector3(x, h, z), rot, new THREE.Vector3(1, k, 1)), base: new THREE.Matrix4().compose(new THREE.Vector3(x, h, z), rot, uno),
        testa: new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), rot.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), pend)), uno),
        neve: new THREE.Matrix4().compose(new THREE.Vector3(x, h - 0.03, z), new THREE.Quaternion().setFromUnitVectors(su, n), uno) }
    })
    const n = imp.piloni.length, vicini = Math.min(n, 12), pieghevole = (geo) => { const g = new THREE.BufferGeometry(); for (const [k, a] of Object.entries(geo.attributes)) g.setAttribute(k, a); g.setAttribute('piega', new THREE.InstancedBufferAttribute(new Float32Array(Math.max(1, vicini)), 1)); return g }
    imp.vicini = [ist(G.fusto, m.pilone, vicini, true), ist(G.materasso, /Saxner|Rinneralm|Enzian|Racines-Giovo|Wasserfalleralm/.test(imp.nome) ? m.arancio : m.materasso, vicini, true)]; imp.piedi = ist(G.neve, m.neve, vicini)
    imp.teste = [ist(pieghevole(G.testa), m.testa, vicini, true), ist(pieghevole(G.testaGiu), m.testa, vicini, true)]; imp.lontani = ist(G.lontano, m.lontano, n)

    // i veicoli: interi da vicino, sagome leggere più in là
    const v = m.veicoli, nv = 24, lontani = 90, F = imp.tipo === 'cabinovia' ? this.forme('cabina', cabina) : this.forme('s' + imp.posti + imp.nome, () => seggiola(imp.posti, imp.nome)), avvisa = (e) => console.warn('[folla]', e)
    imp.numeri = this.numeri(imp, F, gruppo, nv); imp.valle0 = imp.punto(0); imp.monte0 = imp.punto(imp.L); folla().then((f) => { imp.vivi = new Figuranti(imp, gruppo, f, v.ferro) }).catch(avvisa)
    imp.corsa = corsa(imp); imp.gente = []; imp.cupole = []; imp.morse = ist(this.forme('morsa', () => ({ g: morsa() })).g, v.ferro, nv, true)
    if (imp.tipo === 'cabinovia') {
      const t = this.forme('targa', targaCabina)
      imp.veicoli = [ist(F.ferro, v.ferro, nv, true), ist(F.guscio, v.scocca, nv, true), ist(F.vetro, m.cabina, nv), ist(F.nero, v.sedile, nv, true), ist(t.g, t.m, nv)]
      imp.ante = [ist(F.ante[0], v.scocca, nv), ist(F.ante[1], v.scocca, nv), ist(F.vetriAnte[0], m.cabinaMia, nv), ist(F.vetriAnte[1], m.cabinaMia, nv)]; imp.leggeri = [ist(F.lontano, v.scocca, lontani), null]
      imp.vetroMio = ist(F.vetro, m.cabinaMia, 1) // il vetro della tua cabina è più chiaro: ti si deve vedere
      imp.gente.push(ist(this.forme('sci-cabina', () => ({ g: sciCabina() })).g, v.ferro, nv)); folla().then((f) => imp.gente.push(ist(this.forme('gc', () => ({ g: genteCabina(f) })).g, materialeGente, nv))).catch(avvisa)
    } else {
      imp.veicoli = [ist(F.telaio, v.ferro, nv, true), ist(F.sedili, v.sedile, nv, true)]; imp.barra = ist(F.barra, v.ferro, nv); imp.leggeri = [ist(F.lontanoSu, v.lontano, lontani), ist(F.lontanoGiu, v.lontano, lontani)]
      if (F.vetro) imp.cupole = [ist(F.vetro, v.cupola(F.stile), nv), ist(F.bordo, v.scocca, nv)]
      imp.gente.push(ist(this.forme('sci' + imp.posti, () => ({ g: sciSeduti(imp.posti) })).g, v.ferro, nv)); folla().then((f) => imp.gente.push(ist(this.forme('g' + imp.posti, () => ({ g: genteSeduta(f, imp.posti) })).g, materialeGente, nv, true))).catch(avvisa)
    }
    for (const o of [...imp.veicoli, ...(imp.ante ?? []), ...imp.cupole, ...imp.leggeri, ...imp.gente, imp.barra, imp.morse, imp.numeri, imp.vetroMio]) if (o) o.userData.inAria = true // appesi alla fune: la prova degli appoggi li lascia stare
  }

  numeri(imp, F, gruppo, nv) { // il numero di ogni veicolo: la cella della tela la sceglie l'istanza
    const g = new THREE.BufferGeometry(); for (const [k, a] of Object.entries(F.numero.attributes)) g.setAttribute(k, a); g.setIndex(F.numero.index); g.setAttribute('cella', new THREE.InstancedBufferAttribute(new Float32Array(nv), 1))
    const o = new THREE.InstancedMesh(g, this.m.veicoli.numeri, nv); o.count = 0; o.frustumCulled = false; gruppo.add(o); return o
  }

  /** Posa la stazione di un capo: le si dice com'è il suolo lì attorno e dove passa la fune, così niente resta sospeso. */
  posaStazione(imp, capo, manto = false) {
    const valle = capo === 'valle', [x, z] = imp.punto(valle ? 0 : imp.L), giro = imp.giro(valle ? 0 : imp.L) + (valle ? PI : 0), y = imp.suolo(x, z), c = Math.cos(giro), s = Math.sin(giro)
    const S = stazione(imp, capo, { manto, suolo: (a, b) => imp.suolo(x + a * c + b * s, z - a * s + b * c) - y, corda: (b) => imp.quota(Math.min(imp.L - 3.4, Math.max(3.4, valle ? -b : imp.L + b))) - y })
    S.position.set(x, y, z); S.rotation.y = giro; S.userData.corsa = () => (imp.tempo ?? 0) * imp.corsa.v; imp.stazioni.push({ S, x, z, via: null, n: 0 }); return S
  }

  /** Da che parte si guarda: quello che sta alle spalle, oltre l'ombra che può fare, non si disegna. */
  guarda(camera) { camera.updateMatrixWorld(); this.occhio = camera; (this.vista ??= new THREE.Frustum()).setFromProjectionMatrix(PV.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)) }
  davanti(x, y, z, d) { if (!this.vista || d < 55) return true; PALLA.center.set(x, y - 6, z); PALLA.radius = 12 + d * 0.05; return this.vista.intersectsSphere(PALLA) }

  /** Muove una linea: chi guarda sta in (x, y, z). In linea i veicoli dondolano appena; se ci sei seduto tu, il convoglio va al tuo passo. */
  muoviLinea(imp, x, y, z, t) {
    giroRuote.value = t * 24 % (2 * PI)
    for (const q of imp.stazioni) { // da lontano restano i corpi grossi: scritte, vetri chiari, orme, gente e puleggia non si leggono più
      const via = Math.hypot(q.x - x, q.z - z) > MISURE.stazioniIntere, n = q.S.children.length; if (via === q.via && n === q.n) continue; q.via = via; q.n = n
      q.S.traverse((o) => { if (o.isMesh && (o.material.transparent || o.material.map || o.geometry.attributes.position.count < 130 || o.material === materialeGente || o.material.userData.piccola)) o.visible = !via })
    }
    let a = 0, f = 0; const h = [0, 0]
    for (const p of imp.piloni) {
      const d = Math.hypot(p.x - x, p.z - z); if (!this.davanti(p.x, p.y, p.z, d)) continue
      if (d < MISURE.piloniVicini && a < imp.piedi.instanceMatrix.count) { for (const o of imp.vicini) o.setMatrixAt(a, p.m); imp.piedi.setMatrixAt(a, p.neve); a++; const k = p.giu ? 1 : 0, T = imp.teste[k]; T.setMatrixAt(h[k], p.testa); T.geometry.attributes.piega.setX(h[k]++, p.piega) } else if (d < MISURE.piloniLontani) imp.lontani.setMatrixAt(f++, p.m)
    }
    for (const o of [...imp.vicini, imp.piedi]) { o.count = a; o.visible = a > 0; o.instanceMatrix.needsUpdate = true }
    imp.teste.forEach((o, k) => { o.count = h[k]; o.visible = h[k] > 0; o.instanceMatrix.needsUpdate = o.geometry.attributes.piega.needsUpdate = true })
    imp.lontani.count = f; imp.lontani.visible = f > 0; imp.lontani.instanceMatrix.needsUpdate = true

    const K = imp.corsa, [sc0] = imp.proietta(x, z), sc = imp.mia ? Math.min(imp.L, imp.mia.s) : sc0, [cx, cz] = imp.punto(sc), vicino = Math.hypot(cx - x, cz - z) < 800, soglia = imp.tipo === 'cabinovia' ? MISURE.cabineVicine : MISURE.seggioleVicine, quanti = Math.min(23, MISURE.veicoliVicini)
    const mia = imp.mia, sopra = !!mia // sei su questo impianto? Allora sotto di te c'è la tua seggiola (o la tua cabina)
    const dt = t - (imp.tPrima ?? -1e9); imp.tPrima = t
    if (mia?.aggancia) { mia.aggancia = false; imp.tempo = K.quando(Math.max(0, mia.s - K.da)) - (imp.tipo === 'cabinovia' ? 1 : 0) * K.ogni } // a ogni stacco il convoglio si mette in fase: la tua è una delle vuote
    else if (dt < 0 || dt > 1) imp.tempo = t; else imp.tempo += sopra && dt > 0 && imp.sPrima !== undefined ? Math.min(8, Math.max(0, (sc - imp.sPrima) / dt / K.passo(sc))) * dt : dt
    imp.sPrima = sopra ? sc : undefined
    let n = 0, g = 0; const l = [0, 0]
    const intero = (pieno, alzata, numero, s, vetro = true, barra) => {
      const ferma = 1 - smooth(5, 8.5, Math.min(s, imp.L - s)) // nelle stazioni la porta è aperta e la barra è su
      if (imp.ante) for (let k = 0; k < 4; k++) imp.ante[k].setMatrixAt(n, C.multiplyMatrices(M, antaAperta(A, k & 1, ferma)))
      if (imp.barra) imp.barra.setMatrixAt(n, C.multiplyMatrices(M, barraMossa(A, barra ?? (imp.posti <= 2 ? ferma : 1 - smooth(8, 15, s) * smooth(8, 17, imp.L - s)))))
      imp.numeri.setMatrixAt(n, M); imp.numeri.geometry.attributes.cella.setX(n, numero % 100)
      for (const o of imp.veicoli) if (vetro || !imp.vetroMio || o !== imp.veicoli[2]) o.setMatrixAt(n, M)
      imp.morse.setMatrixAt(n, MM); if (imp.cupole.length) { cupolaMondo(C, M, A, alzata); for (const o of imp.cupole) o.setMatrixAt(n, C) }
      n++; if (pieno) { for (const o of imp.gente) o.setMatrixAt(g, M); g++ }
    }
    if (vicino) for (let i = 0; i < K.n; i++) {
      const [d, acc] = K.dove(imp.tempo + i * K.ogni); let s, lat, gira = 0
      if (d < K.lungo) { s = K.da + d; lat = 1 } else if (d < K.lungo + K.semi) { const u = (d - K.lungo) / DIST; s = K.a + DIST * Math.sin(u); lat = Math.cos(u); gira = -u } else if (d < 2 * K.lungo + K.semi) { s = K.a - (d - K.lungo - K.semi); lat = -1; gira = PI } else { const u = (d - 2 * K.lungo - K.semi) / DIST; s = K.da - DIST * Math.sin(u); lat = -Math.cos(u); gira = PI - u }
      if (Math.abs(s - sc) > MISURE.veicoliLontani || (sopra && lat > 0 && Math.abs(s - sc) < 9)) continue
      const q = Math.min(imp.L - 3.4, Math.max(3.4, s)), yaw = imp.giro(q), [px, pz] = imp.punto(s), sale = d < K.lungo
      V.set(px + Math.cos(yaw) * DIST * lat, imp.quota(q), pz - Math.sin(yaw) * DIST * lat)
      const libero = smooth(6, 20, Math.min(s, imp.L - s)), dist = Math.hypot(V.x - x, V.z - z); if (!this.davanti(V.x, V.y, V.z, dist)) continue
      const pieno = imp.tipo === 'cabinovia' ? (sale || gira === PI ? s > -0.2 && s < imp.L - 1.2 && (sale ? i % 4 !== 1 : i % 5 === 2) : false) : sale && s > 0.5 && s < imp.L - 0.5 && i % 3 !== 0
      if (dist < soglia && n < quanti) {
        const larga = acc * 0.07 * smooth(0, 1.2, Math.abs(acc)) // in accelerazione il veicolo resta un po' indietro
        M.compose(V, Q.setFromEuler(E.set(larga + 0.011 * libero * Math.sin(t * 1.9 + i * 2.4), yaw + gira, 0.013 * libero * Math.sin(t * 1.27 + i * 1.7))), uno)
        MM.compose(V, Q.setFromEuler(E.set(-Math.atan((imp.quota(q + 0.6) - imp.quota(q - 0.6)) / 1.2) * (sale ? 1 : gira === PI ? -1 : 0), yaw + gira, 0)), uno)
        // la cupola: aperta in stazione; in linea chiusa sulle vuote e su chi ha freddo
        const chiusa = pieno && i % 4 !== 1 ? 0 : sale ? smooth(10, 24, s) * (1 - smooth(-24, -10, s - imp.L)) : smooth(10, 24, imp.L - s) * smooth(8, 20, s)
        intero(pieno, 1 - chiusa, i, s)
      } else { const k = imp.leggeri[1] && !pieno ? 1 : 0; if (l[k] < 90) { M.compose(V, Q.setFromAxisAngle(su, yaw + gira), uno); imp.leggeri[k].setMatrixAt(l[k]++, M) } }
    }
    let tua = 0
    if (sopra) { // per ultima, così il vetro comune si ferma prima e la tua cabina ha il suo
      const q = Math.min(imp.L - 3.4, Math.max(3.4, mia.s)), [px, pz] = imp.punto(mia.s), yaw = imp.giro(q)
      V.set(px + Math.cos(yaw) * DIST, imp.quota(q) + mia.su, pz - Math.sin(yaw) * DIST); M.compose(V, Q.setFromAxisAngle(su, yaw), uno); MM.compose(V, Q.setFromEuler(E.set(-Math.atan((imp.quota(q + 0.6) - imp.quota(q - 0.6)) / 1.2), yaw, 0)), uno)
      M.compose(V, Q.setFromEuler(E.set(mia.dondola, yaw, mia.rolla)), uno); intero(false, mia.cupola, imp.nome.length * 7, mia.s, false, mia.barra); tua = 1; if (imp.vetroMio) imp.vetroMio.setMatrixAt(0, M)
    }
    imp.numeri.geometry.attributes.cella.needsUpdate = true; imp.vivi?.muovi(x, z, imp.tempo, t)
    for (const o of [...imp.veicoli, ...imp.cupole, imp.morse, imp.numeri, ...(imp.ante ?? []), ...(imp.barra ? [imp.barra] : [])]) { o.count = imp.vetroMio && o === imp.veicoli[2] ? n - tua : n; o.visible = o.count > 0; o.instanceMatrix.needsUpdate = true }
    if (imp.vetroMio) { imp.vetroMio.count = tua; imp.vetroMio.visible = tua > 0; imp.vetroMio.instanceMatrix.needsUpdate = true }
    imp.leggeri.forEach((o, k) => { if (o) { o.count = l[k]; o.visible = l[k] > 0; o.instanceMatrix.needsUpdate = true } })
    for (const o of imp.gente) { o.count = g; o.visible = g > 0; o.instanceMatrix.needsUpdate = true }
  }

  /** Le linee di gara e di lezione: qui si parla in metri di pista (z = −s, il monte sta all'inizio). */
  prepara(definizioni, altezza) {
    for (const o of [...this.gruppo.children]) { this.gruppo.remove(o); o.traverse((q) => { if (q.userData.mio && q.geometry) q.geometry.dispose() }) }
    this.lista = []
    for (const def of definizioni) {
      const p = [...def.p].sort((a, b) => a[0] - b[0]).filter((q, i, t) => !i || q[0] - t[i - 1][0] > 2)
      if (p.length < 2) continue
      for (const [i, vero] of [[0, def.monte], [p.length - 1, def.valle]]) if (vero && Math.abs(p[i][1]) <= 17) p[i] = [p[i][0], (p[i][1] < 0 ? -1 : 1) * 24]
      const imp = { ...def, p, da: p[0][0], a: p.at(-1)[0] }; imp.L = imp.a - imp.da
      // piloni ogni PASSO metri, ma mai in mezzo alla pista
      const posti = [imp.da]
      for (let s = imp.da + PASSO; s < imp.a - PASSO * 0.4; s += PASSO) {
        let q = s; if (Math.abs(this.l(imp, q)) < 20) { q = [s - 14, s + 14, s - 26, s + 26].find((v) => Math.abs(this.l(imp, v)) >= 20); if (q === undefined) continue }
        if (q - posti.at(-1) > 22) posti.push(q)
      }
      posti.push(imp.a)
      // le stazioni stanno solo dove l'impianto comincia o finisce davvero: lì la fune scende alla puleggia in due passi
      const capi = [[imp.da, def.monte, 1, 'monte'], [imp.a, def.valle, -1, 'valle']].filter(([, vero]) => vero), tipo = new Map(), alto = inStazione(imp)
      for (const [c, , verso] of capi) {
        for (let i = posti.length - 1; i >= 0; i--) if (posti[i] !== imp.da && posti[i] !== imp.a && Math.abs(posti[i] - c) < 40) posti.splice(i, 1)
        tipo.set(c, alto); if (imp.L > 60) { posti.push(c + verso * 24, c + verso * 9); tipo.set(c + verso * 24, BASSO); tipo.set(c + verso * 9, alto + 0.12) }
      }
      posti.sort((a, b) => b - a) // dalla valle al monte
      const P = posti.map((s) => [imp.a - s, altezza(this.x(imp, s), -s) + (tipo.get(s) ?? ALTO)]), curve = curveDi(P)
      imp.punto = (s) => { const q = imp.a - s; return [this.x(imp, q), -q] }; imp.quota = (s) => quotaLinea(P, curve, s); imp.suolo = altezza
      imp.giro = (s) => { const q = Math.min(imp.L - 2, Math.max(2, s)), [ax] = imp.punto(q - 2), [bx] = imp.punto(q + 2); return Math.atan2(bx - ax, 4) }
      imp.proietta = (x, z) => { const s = imp.a + z, [px] = imp.punto(s); return [Math.min(imp.L, Math.max(0, s)), x - px] }
      imp.pali = P.map(([s], i) => [s, curve[i], tipo.get(imp.a - s)]).filter(([, , q]) => q === undefined || q === BASSO)
      this.monta(imp, this.gruppo)
      // le funi, continue da un capo all'altro
      for (const [lato, dy, r] of [[-DIST, 0, 0.034], [DIST, 0, 0.034], [0, 1.77, 0.012]]) {
        const da = dy ? imp.pali[0][0] : def.valle ? 3.4 : 0, a = dy ? imp.pali.at(-1)[0] : def.monte ? imp.L - 3.4 : imp.L, linea = [], n = Math.max(2, Math.ceil((a - da) / 2.5)); if (a - da < 5) continue
        for (let k = 0; k <= n; k++) { const s = da + (a - da) * k / n, [x, z] = imp.punto(s), g = imp.giro(s); linea.push(new THREE.Vector3(x + Math.cos(g) * lato, imp.quota(s) + dy, z - Math.sin(g) * lato)) }
        for (const g of tubi(linea, r, 1e9)) { const f = new THREE.Mesh(g, this.m.funeSottile); f.userData.mio = true; f.frustumCulled = false; this.gruppo.add(f) }
      }
      for (const [, , , capo] of capi) {
        const [x, z] = imp.punto(capo === 'valle' ? 0 : imp.L), base = altezza(x, z), o = { position: new THREE.Vector3(x, base, z), rotation: { y: imp.giro(capo === 'valle' ? 0 : imp.L) + (capo === 'valle' ? PI : 0) } }
        const piazzale = scarpata(altezza, o, 9, -14, 18, NEVE), suolo = imp.suolo; piazzale.position.copy(o.position); piazzale.rotation.y = o.rotation.y; piazzale.userData.mio = true; this.gruppo.add(piazzale)
        imp.suolo = (a, b) => { const h = Math.hypot(a - x, b - z); return base + (h < 0.01 ? 0 : -0.05) }; const S = this.posaStazione(imp, capo); imp.suolo = suolo; S.traverse((q) => { q.userData.mio = true }); this.gruppo.add(S)
      }
      this.lista.push(imp)
    }
  }
  muovi(s0, t) { const x = this.centro(s0); for (const imp of this.lista) this.muoviLinea(imp, x, -1e9, -s0, t) }
}

/** La cupola gira attorno al suo perno: alzata = 1 aperta sopra le teste, 0 chiusa. */
const PP = new THREE.Vector3()
export function cupolaMondo(out, veicolo, appoggio, alzata) {
  const k = +alzata; if (k <= 0.001) return out.copy(veicolo)
  appoggio.makeRotationX(ALZATA * k); PP.copy(PERNO).applyMatrix4(appoggio); appoggio.setPosition(PERNO.x - PP.x, PERNO.y - PP.y, PERNO.z - PP.z)
  return out.multiplyMatrices(veicolo, appoggio)
}
