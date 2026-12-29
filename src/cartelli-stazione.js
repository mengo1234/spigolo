// I cartelli delle stazioni come si fanno davvero: lamiera d'alluminio col bordo ripiegato, guide a omega sul retro, fascette strette al palo.
// Il davanti è la stampa e basta, il corpo comincia dal suo bordo: due superfici non stanno mai nello stesso posto. Le stampe di una stazione stanno in una tela sola,
// una maglia e un disegno; bordi, retro e ferri vanno nella materia comune. Disegni e testi sono nostri.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { FERRI, fine } from './tubi-stazione.js'

const PI = Math.PI, ALLUMINIO = { k: 'metallo', c: 0xb9bfc4 }, RETRO = { k: 'metallo', c: 0x9da4aa }, font = (px, peso = 800) => `${peso} ${px}px "Barlow Condensed", "Arial Narrow", sans-serif`
const BLU = '#114a9c', NERO = '#14181d', BIANCO = '#f5f7f6', ROSSO = '#c9211d', GIALLO = '#f2c21a'

// ───────── I disegni: sagome piene in un quadrato di lato 100, col centro in (0, 0) e y in giù
const forma = (x, p) => { x.beginPath(); p.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a, b)); x.closePath(); x.fill() }
const tratto = (x, w, ...p) => { x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; x.beginPath(); p.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a, b)); x.stroke() }
const palla = (x, a, b, r) => { x.beginPath(); x.arc(a, b, r, 0, 2 * PI); x.fill() }
/** Uno seduto di fianco sulla seggiola, con gli sci: `su` = quanto sono alzate le punte. */
const seduto = (x, su) => { tratto(x, 5, [18, -62], [18, 14], [-20, 14]); tratto(x, 5, [18, -14], [22, -20]); palla(x, 2, -34, 9.5); tratto(x, 15, [5, -14], [8, 4]); tratto(x, 12, [6, 5], [-19, 6]); tratto(x, 9, [-20, 7], [-24, 30]); tratto(x, 7, [5, -14], [-12, -5]); tratto(x, 5.5, [6, 36 + su * 0.3], [-46, 36 - su], [-52, 31 - su]) }
const SEGNI = {
  barra(x) { seduto(x, 0); x.strokeStyle = x.fillStyle = '#ffd23a'; tratto(x, 6.5, [20, -46], [-14, -40], [-31, -6], [-31, 20]); tratto(x, 5, [-31, 20], [-39, 20]); x.beginPath(); x.lineWidth = 5; x.arc(20, -46, 62, PI * 0.93, PI * 1.13); x.stroke(); forma(x, [[-50, -22], [-32, -24], [-43, -8]]) },
  punte(x) { seduto(x, 13); x.strokeStyle = x.fillStyle = '#ffd23a'; tratto(x, 6, [-49, 4], [-49, -20]); forma(x, [[-60, -16], [-38, -16], [-49, -33]]) },
  bimbo(x) { for (const [a, k] of [[-17, 1], [19, 0.66]]) { const y = 40, q = (u, v) => [a + u * k, y + v * k]; palla(x, ...q(0, -76), 11 * Math.max(k, 0.8)); tratto(x, 22 * k, q(0, -50), q(0, -30)); tratto(x, 9.5 * k, q(-6, -28), q(-7, 0)); tratto(x, 9.5 * k, q(6, -28), q(7, 0)); tratto(x, 5, q(-20, 5), q(20, 5)) } tratto(x, 7, [-8, -10], [2, 8], [13, 9]) },
  zaino(x) { palla(x, -8, -40, 10.5); tratto(x, 20, [-6, -17], [-4, 8]); tratto(x, 10, [-9, 12], [-10, 44]); tratto(x, 10, [1, 12], [4, 44]); tratto(x, 7.5, [-8, -18], [-26, -4], [-36, -6]); x.fillStyle = x.strokeStyle = '#ffd23a'; tratto(x, 15, [-42, -2], [-42, 16]); tratto(x, 4, [-42, -12], [-42, -8]); x.beginPath(); x.lineWidth = 5.5; x.arc(4, -14, 34, -PI * 0.52, PI * 0.1); x.stroke(); forma(x, [[29, -2], [46, -5], [39, 12]]) },
}
const TESTI = {
  barra: ['ABBASSARE LA BARRA', 'BÜGEL SCHLIESSEN'], punte: ['PUNTE DEGLI SCI IN ALTO', 'SKISPITZEN ANHEBEN'],
  bimbo: ['BAMBINI ACCOMPAGNATI', 'KINDER NUR IN BEGLEITUNG'], zaino: ['ZAINO DAVANTI', 'RUCKSACK NACH VORNE'],
}
const largo = (x, t, a, b, l) => { const w = x.measureText(t).width; if (w > l) { x.save(); x.translate(a, b); x.scale(l / w, 1); x.fillText(t, 0, 0); x.restore() } else x.fillText(t, a, b) }
/** Le stampe: [u, v, larga, alta, disegno], tutto in una tela di 2048 × 1024. */
const obbligo = (q) => (x, w, h) => {
  x.fillStyle = BIANCO; x.fillRect(0, 0, w, h); x.fillStyle = BLU; palla(x, w / 2, 206, 186); x.save(); x.translate(w / 2, 212); x.scale(2.55, 2.55); x.fillStyle = x.strokeStyle = '#fff'; SEGNI[q](x); x.restore()
  x.fillStyle = BLU; x.fillRect(0, 414, w, h - 414); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = font(66); largo(x, TESTI[q][0], w / 2, 468, w - 44); x.font = font(54, 600); largo(x, TESTI[q][1], w / 2, 534, w - 44)
}
const triangolo = (x, k) => { x.fillStyle = NERO; x.fillRect(0, 0, 128, 128); x.fillStyle = GIALLO; forma(x, [[64, 17], [117, 109], [11, 109]]); x.fillStyle = NERO
  if (k === 55) forma(x, [[72, 36], [46, 78], [62, 78], [54, 104], [84, 68], [67, 68], [78, 36]]); else { x.save(); x.translate(64, 78); for (let i = 0; i < 8; i++) { x.rotate(PI / 4); x.fillRect(-4.5, -25, 9, 11) } x.beginPath(); x.arc(0, 0, 18, 0, 2 * PI); x.arc(0, 0, 7.5, 0, 2 * PI, true); x.fill('evenodd'); x.restore() } }
const ZONE = {
  barra: [0, 0, 440, 576, obbligo('barra')], punte: [444, 0, 440, 576, obbligo('punte')], bimbo: [888, 0, 440, 576, obbligo('bimbo')], zaino: [1332, 0, 440, 576, obbligo('zaino')],
  tessera: [0, 580, 640, 253, (x, w, h) => { // chi passa visto da dietro: la tessera sta nella tasca sinistra, il lettore da quella parte
    x.fillStyle = BLU; x.fillRect(0, 0, w, h); x.save(); x.translate(192, 128); x.scale(1.12, 1.12); x.fillStyle = x.strokeStyle = '#fff'; palla(x, 0, -76, 17); tratto(x, 44, [0, -26], [0, 16]); tratto(x, 17, [-13, 30], [-14, 84]); tratto(x, 17, [13, 30], [14, 84]); tratto(x, 13, [27, -30], [46, 4], [40, 30]); tratto(x, 13, [-27, -30], [-46, 0], [-36, 28])
    x.fillStyle = '#ffd23a'; x.fillRect(-25, -26, 30, 21); x.fillStyle = x.strokeStyle = '#fff'; x.fillRect(-128, -44, 26, 128); x.fillStyle = BLU; x.fillRect(-123, -36, 16, 26); x.strokeStyle = '#ffd23a'; for (const r of [20, 36, 52]) { x.lineWidth = 7; x.beginPath(); x.arc(-28, -15, r, PI * 0.84, PI * 1.16); x.stroke() } x.restore()
    x.fillStyle = '#fff'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.font = font(82); largo(x, 'TESSERA', 300, 56, 316); x.font = font(62); largo(x, 'A SINISTRA', 300, 118, 316); x.fillRect(300, 154, 300, 5); x.font = font(60, 600); largo(x, 'KARTE LINKS', 300, 198, 316) }],
  imbarco: [644, 580, 560, 440, (x, w, h) => { // passati i varchi il tappeto porta fino alla linea rossa
    x.fillStyle = BIANCO; x.fillRect(0, 0, w, h); x.fillStyle = BLU; x.fillRect(0, 0, w, 196); x.fillStyle = '#fff'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.font = font(118); largo(x, 'IMBARCO', 34, 66, 340); x.font = font(76, 600); largo(x, 'EINSTIEG', 34, 150, 340); x.fillRect(406, 0, 6, 196); x.save(); x.translate(490, 104); x.scale(1.32, 1.32); x.fillStyle = x.strokeStyle = '#fff'; seduto(x, 4); x.restore()
    x.fillStyle = ROSSO; x.fillRect(34, 226, w - 68, 24); x.fillStyle = NERO; x.font = font(74); largo(x, 'ATTENDERE ALLA LINEA', 34, 308, w - 68); x.font = font(66, 600); largo(x, 'AN DER LINIE WARTEN', 34, 386, w - 68) }],
  vieta: [1652, 580, 392, 440, (x, w, h) => { // sulla seggiola non ci si dondola
    x.fillStyle = BIANCO; x.fillRect(0, 0, w, h); x.save(); x.translate(w / 2, 158); x.save(); x.scale(1.7, 1.7); x.fillStyle = x.strokeStyle = NERO; seduto(x, 0); for (const l of [-1, 1]) { x.lineWidth = 4; x.beginPath(); x.arc(0, -58, 100, PI / 2 + l * 0.34 - 0.14, PI / 2 + l * 0.34 + 0.14); x.stroke() } x.restore(); x.strokeStyle = ROSSO; x.lineWidth = 26; x.beginPath(); x.arc(0, 0, 134, 0, 2 * PI); x.stroke(); tratto(x, 24, [-92, -92], [92, 92]); x.restore()
    x.fillStyle = ROSSO; x.fillRect(0, 322, w, h - 322); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = font(56); largo(x, 'NON DONDOLARSI', w / 2, 354, w - 36); x.font = font(46, 600); largo(x, 'NICHT SCHAUKELN', w / 2, 408, w - 36) }],
  cassa: [1208, 580, 440, 420, (x, w, h) => { // lo schermo della colonna per ricaricare
    x.fillStyle = '#155a9c'; x.fillRect(0, 0, w, h); x.fillStyle = '#0c3f73'; x.fillRect(0, 0, w, 104); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = font(80); largo(x, 'SKIPASS', w / 2, 56, w - 60); x.font = font(48, 700); largo(x, 'RICARICA · AUFLADEN', w / 2, 150, w - 50); x.fillRect(56, 184, w - 112, 72); x.fillStyle = '#155a9c'; x.font = font(48); largo(x, 'INSERIRE TESSERA', w / 2, 222, w - 140) }],
  a55: [1776, 0, 128, 128, (x) => triangolo(x, 55)], a56: [1908, 0, 128, 128, (x) => triangolo(x, 56)],
  a57: [1776, 132, 128, 128, (x) => { x.fillStyle = ROSSO; x.fillRect(0, 0, 128, 128); x.fillStyle = '#fff'; x.fillRect(22, 52, 84, 24) }],
  a58: [1908, 132, 128, 128, (x) => { x.fillStyle = GIALLO; x.fillRect(0, 0, 128, 128); x.fillStyle = ROSSO; palla(x, 64, 52, 34); x.fillStyle = NERO; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = font(38); x.fillText('STOP', 64, 109) }],
  ...Object.fromEntries([0, 1, 2, 3, 4, 5, 6, 7].map((k) => [`n${k}`, [1776 + (k % 4) * 66, 264 + (k >> 2) * 66, 64, 64, (x) => { x.scale(0.5, 0.5); x.fillStyle = BLU; x.fillRect(0, 0, 128, 128); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = font(112); x.fillText(String(k + 1), 64, 70) }]])),
}
const LARGA = 2048, ALTA = 1024
let _stampa = null
export function stampa() {
  if (_stampa) return _stampa
  const k = fine() ? 1 : 0.5, c = document.createElement('canvas'); c.width = LARGA * k; c.height = ALTA * k; const x = c.getContext('2d')
  for (const [u, v, w, h, f] of Object.values(ZONE)) { x.save(); x.scale(k, k); x.translate(u, v); x.beginPath(); x.rect(0, 0, w, h); x.clip(); f(x, w, h); x.restore() }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; _stampa = new THREE.MeshStandardMaterial({ map: t, roughness: 0.38, metalness: 0 }); _stampa.name = 'Stampe dei cartelli di stazione'; return _stampa
}
/** Per le prove: le zone e chi le disegna. */
export const zone = () => ({ LARGA, ALTA, ZONE })

// ───────── Le sagome: contorni antiorari visti da davanti
const rettangolo = (w, h, r) => { const n = fine() ? 4 : 2, p = []; for (const [a, b, g] of [[w / 2 - r, -h / 2 + r, -PI / 2], [w / 2 - r, h / 2 - r, 0], [-w / 2 + r, h / 2 - r, PI / 2], [-w / 2 + r, -h / 2 + r, PI]]) for (let k = 0; k <= n; k++) p.push([a + r * Math.cos(g + k / n * PI / 2), b + r * Math.sin(g + k / n * PI / 2)]); return p }
const cerchio = (r) => { const n = fine() ? 32 : 18; return Array.from({ length: n }, (_, k) => [r * Math.cos(k / n * 2 * PI), r * Math.sin(k / n * 2 * PI)]) }
const segnaleTriangolo = (l) => { const n = fine() ? 4 : 2, r = l * 0.06, c = [[l * 0.5 - l * 0.09, -l * 0.5 + l * 0.10 + r], [0, l * 0.5 - l * 0.05 - r], [-l * 0.5 + l * 0.09, -l * 0.5 + l * 0.10 + r]], p = []; c.forEach(([a, b], i) => { const g = -PI / 2 + i * 2 * PI / 3; for (let k = 0; k <= n; k++) p.push([a + r * Math.cos(g + k / n * 2 * PI / 3), b + r * Math.sin(g + k / n * 2 * PI / 3)]) }); return p }

function maglia(pos, nor, uv) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); if (uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); return g }
/** Una faccia piana dentro il contorno P, a z, che guarda da `s`. */
function faccia(P, z, s, uv = null) { const pos = [], nor = [], q = [], T = THREE.ShapeUtils.triangulateShape(P.map((p) => new THREE.Vector2(...p)), []); for (const t of T) for (const i of s > 0 ? t : [t[0], t[2], t[1]]) { pos.push(P[i][0], P[i][1], z); nor.push(0, 0, s); if (uv) q.push(...uv(P[i])) } return maglia(pos, nor, uv && q) }
/** La costa fra due contorni uguali: P a z0, Q a z1 (z0 > z1 guarda fuori se P = Q). */
function costa(P, z0, Q, z1, verso = 1) { const pos = [], nor = [], n = P.length, A = new THREE.Vector3(), B = new THREE.Vector3(), N = new THREE.Vector3(); for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = [...P[i], z0], b = [...P[j], z0], c = [...Q[j], z1], d = [...Q[i], z1]; N.crossVectors(A.set(c[0] - a[0], c[1] - a[1], c[2] - a[2]), B.set(b[0] - d[0], b[1] - d[1], b[2] - d[2])).normalize().multiplyScalar(verso); const L = verso > 0 ? [a, c, b, a, d, c] : [a, b, c, a, c, d]; for (const v of L) { pos.push(...v); nor.push(N.x, N.y, N.z) } } return maglia(pos, nor) }
const rientra = (P, d) => { const n = P.length; return P.map((p, i) => { const a = P[(i + n - 1) % n], b = P[(i + 1) % n], u = [p[1] - a[1], a[0] - p[0]], v = [b[1] - p[1], p[0] - b[0]], lu = Math.hypot(...u), lv = Math.hypot(...v), x = u[0] / lu + v[0] / lv, y = u[1] / lu + v[1] / lv, l = x * x + y * y; return [p[0] - x * 2 * d / l, p[1] - y * 2 * d / l] }) }
/** L'omega che irrigidisce il retro, lunga l, centrata in y; ali contro la lamiera a z, dorso a z − alto. Il pezzo guarda −z. */
function omega(l, y, z, alto) { const S = [[0.034, 0], [0.034, -0.002], [0.017, -0.002], [0.013, -alto], [-0.013, -alto], [-0.017, -0.002], [-0.034, -0.002], [-0.034, 0]], pos = [], nor = []
  for (let i = 0; i + 1 < S.length; i++) { const [a, b] = S[i], [c, d] = S[i + 1], n = new THREE.Vector2(d - b, a - c).normalize().multiplyScalar(-1), q = [[-l / 2, a, b], [l / 2, a, b], [l / 2, c, d], [-l / 2, c, d]]; for (const k of [0, 1, 2, 0, 2, 3]) { pos.push(q[k][0], y + q[k][1], z + q[k][2]); nor.push(0, -n.x, -n.y) } }
  for (const s of [-1, 1]) for (let i = 2; i < 5; i++) { const [a, b] = S[i], [c, d] = S[Math.min(5, i + 1)]; for (const [u, v] of s > 0 ? [[0, 0], [a, b], [c, d]] : [[0, 0], [c, d], [a, b]]) { pos.push(s * l / 2, y + u, z + v); nor.push(s, 0, 0) } }
  // il verso dei triangoli segue la normale scritta
  const A = new THREE.Vector3(), B = new THREE.Vector3(); for (let i = 0; i < pos.length; i += 9) { A.set(pos[i + 3] - pos[i], pos[i + 4] - pos[i + 1], pos[i + 5] - pos[i + 2]); B.set(pos[i + 6] - pos[i], pos[i + 7] - pos[i + 1], pos[i + 8] - pos[i + 2]); A.cross(B); if (A.x * nor[i] + A.y * nor[i + 1] + A.z * nor[i + 2] < 0) for (let k = 0; k < 3; k++) [pos[i + 3 + k], pos[i + 6 + k]] = [pos[i + 6 + k], pos[i + 3 + k]] }
  return maglia(pos, nor) }

export class Cartelli {
  /** T: la tubisteria della stazione (tubi-stazione.js), per le fascette. */
  constructor(C, T) { this.C = C; this.T = T; this.fronti = []; this.lista = (C.G.userData.cartelli ??= []) }
  /** Un cartello col centro del davanti in (x, y, z), che guarda verso `giro` (0 = +z).
   *  forma 'rett' | 'tondo' | 'triangolo'; sp: spessore; pali: [[dx, dz, r]…] nelle coordinate del cartello (dz negativo, dietro): omega e fascette ci arrivano davvero;
   *  muro: quanto dista l'appoggio dietro il davanti (gli avvisi rivettati a una lamiera). */
  metti(zona, x, y, z, giro, { w, h = w, forma: che = 'rett', sp = 0.022, pali = null, muro = null, guide = [-0.3, 0.3], nome = zona } = {}) {
    const P = che === 'tondo' ? cerchio(w / 2) : che === 'triangolo' ? segnaleTriangolo(w) : rettangolo(w, h, Math.min(0.03, w * 0.07)), [zu, zv, zw, zh] = ZONE[zona], b = 1.5
    const M = new THREE.Matrix4().makeRotationY(giro).setPosition(x, y, z), via = (g, m, o) => this.T.metti(g.applyMatrix4(M), m, o)
    const f = faccia(P, 0, 1, ([a, c]) => [(zu + b + (a / w + 0.5) * (zw - 2 * b)) / LARGA, 1 - (zv + b + (0.5 - c / h) * (zh - 2 * b)) / ALTA]); this.fronti.push(f.applyMatrix4(M))
    const fondo = muro ? -muro : -sp
    if (muro || sp < 0.01) { via(costa(P, 0, P, fondo), ALLUMINIO, { ombra: false }); via(faccia(P, fondo, -1), RETRO, { ombra: false }) } else {
      const Q = rientra(P, 0.014); via(costa(P, 0, P, -sp), ALLUMINIO); via(costa(P, -sp, Q, -sp), ALLUMINIO, { ombra: false }); via(costa(Q, -sp, Q, -0.003, -1), ALLUMINIO, { ombra: false }); via(faccia(Q, -0.003, -1), RETRO, { ombra: false })
      for (const g of pali ? guide : []) { const alto = Math.min(...pali.map(([, dz, r]) => -dz - r)) - 0.003; via(omega(w - 0.05, g * h, -0.003, alto), ALLUMINIO, { ombra: false })
        for (const [dx, dz, r] of pali) { const p = new THREE.Vector3(dx, g * h, dz).applyMatrix4(M), t = new THREE.Vector3(0, 1, 0); this.T.collare(p, t, r, { w: 0.026, sp: 0.003, m: FERRI.dado, verso: [Math.cos(giro), 0, -Math.sin(giro)] }) } }
    }
    this.lista.push({ nome, zona, centro: [x, y, z], giro, w, h: che === 'rett' ? h : w, su: pali ? 'pali' : 'muro', pali: pali?.map(([dx, dz, r]) => [...new THREE.Vector3(dx, 0, dz).applyMatrix4(M).toArray(), r]), dietro: -fondo, sp })
  }
  /** Gli avvisi piccoli già previsti dalla stazione: [{ tipo, x, y, z, ry, lato }]. I numeri dei varchi hanno già la loro targhetta: si stampa solo il davanti. */
  avvisi(lista) {
    for (const q of lista) {
      if (q.tipo < 8) { const P = rettangolo(q.lato * 0.86, q.lato * 0.74, 0.012), [zu, zv, zw, zh] = ZONE['n' + q.tipo], l = q.lato * 0.86; this.fronti.push(faccia(P, 0, 1, ([a, c]) => [(zu + 1.5 + (a / l + 0.5) * (zw - 3)) / LARGA, 1 - (zv + 1.5 + (0.5 - c / (l * 0.86)) * (zh - 3)) / ALTA]).applyMatrix4(new THREE.Matrix4().makeRotationY(q.ry).setPosition(q.x, q.y, q.z))); this.lista.push({ nome: 'numero ' + (q.tipo + 1), zona: 'n' + q.tipo, centro: [q.x, q.y, q.z], giro: q.ry, w: l, h: q.lato * 0.74, su: 'muro', dietro: 0.005, sp: 0.005 }) } else {
        this.metti('a' + q.tipo, q.x, q.y, q.z, q.ry, { w: q.lato, forma: q.tipo === 57 ? 'tondo' : q.tipo === 58 ? 'rett' : 'triangolo', muro: q.dietro ?? 0.004 })
        if (q.lato > 0.2) for (const [a, b] of q.tipo === 57 ? [[0, 0.4], [0, -0.4]] : q.tipo === 58 ? [[-0.42, 0.42], [0.42, 0.42], [-0.42, -0.42], [0.42, -0.42]] : [[-0.34, -0.36], [0.34, -0.36]]) { const c = Math.cos(q.ry), s = Math.sin(q.ry); this.T.metti(new THREE.SphereGeometry(0.0055, 6, 3, 0, 2 * PI, 0, PI / 2).rotateX(PI / 2).rotateY(q.ry).translate(q.x + a * q.lato * c, q.y + b * q.lato, q.z - a * q.lato * s), FERRI.dado, { ombra: false }) }
      }
    }
  }
  /** Tutti i davanti in una maglia sola. */
  chiudi() { if (!this.fronti.length) return null; const o = new THREE.Mesh(mergeGeometries(this.fronti), stampa()); o.name = 'Cartelli'; o.receiveShadow = true; o.castShadow = false; this.fronti = []; return o }
}
