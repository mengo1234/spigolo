// I pezzi degli interni che si guardano da mezzo metro: specchietto col suo braccio, sensori sul vetro, schermo, bocchette, clima, cambio, alette, luci del cielo.
// Li modella Blender (strumenti/interni.py → public/auto/interni.*); dove vanno in ogni macchina lo dice la cottura (strumenti/abitacoli.mjs, `pose`).
// Esistono solo nell'auto che si guida e solo mentre si guarda da dentro: allora i pezzi semplici dell'abitacolo si spengono (bit RICCO).
//   interniVeri(d, luce) → Promise<{ g, togli() }>      posa(d, nome, n) → matrice      specchioDiMezzo(d) → geometria del vetro
import * as THREE from 'three'
import { Bozza, COSA, materiaFine } from './materie-dentro.js'

/** Il bit di «cose» (abitacolo.js) dei pezzi semplici. */
export const RICCO = 2 ** 20
/** Lo schermo acceso dentro il suo vetro: larghezza, altezza, quanto sta davanti all'origine del pezzo. */
export const SCHERMO = { w: 0.2440, h: 0.1390, avanti: 0.0033 }
const STOFFE = { morbida: [[0.030, 0.031, 0.033], COSA.morbida], nero: [[0.006, 0.006, 0.007], COSA.nero], satin: [[0.42, 0.43, 0.45], COSA.satinato], buio: [[0.003, 0.003, 0.003], [0.95, 0, 0]], vetro: [[0.003, 0.003, 0.004], [0.05, 0, 0]], tasto: [[0.015, 0.016, 0.018], [0.42, 0, 0]], gomma: [[0.012, 0.012, 0.013], COSA.gomma],
  pelle: [[0.021, 0.021, 0.023], COSA.pelle], filo: [[0.30, 0.29, 0.27], COSA.filo], stoffa: [[0.30, 0.295, 0.285], [0.97, 0, 3]], chiara: [[0.24, 0.236, 0.226], [0.62, 0, 3]], luce: [[0.62, 0.63, 0.62], [0.22, 0, 0]], led: [[1, 0.62, 0.28], [0.4, 0, 5]], stampa: [[0.006, 0.006, 0.007], COSA.stampa] }
const dove = () => (import.meta.env?.BASE_URL ?? '/') + 'auto/interni.'

/** I pezzi dal binario: { nome: [{ m, P, O, N, U, I }] }. */
export function leggi(testa, b) {
  let o = 0; const E = {}
  for (const { nome, parti } of testa.pezzi) E[nome] = parti.map(([m, v, i]) => { const q = { m, v, V: new Int16Array(b, o, v * 4), N: new Int8Array(b, o + v * 8, v * 4), U: new Float32Array(b, o + v * 12, v * 2), I: new Uint16Array(b, o + v * 20, i) }; o += v * 20 + i * 2; o += (4 - o % 4) % 4; return q })
  return E
}
let pezzi = null
export const caricaInterni = () => (pezzi ??= Promise.all([fetch(dove() + 'json').then((r) => r.json()), fetch(dove() + 'bin').then((r) => r.arrayBuffer())]).then(([t, b]) => leggi(t, b)).catch((e) => { pezzi = null; throw e }))

/** Dove sta un pezzo in questa macchina: origine e i tre assi. */
export function posa(d, nome, n = 0) { const a = d.pose?.[nome]?.[n]; return a ? new THREE.Matrix4().set(a[3], a[6], a[9], a[0], a[4], a[7], a[10], a[1], a[5], a[8], a[11], a[2], 0, 0, 0, 1) : null }

/** Il vetro dello specchio di mezzo, grande come la cornice del pezzo (le misure di `specchio` in interni.py). Triangoli sciolti, guardano verso chi guida. */
export function specchioDiMezzo(d) {
  const M = posa(d, 'specchio'); if (!M) return null; const a = 0.1174, b = 0.0309, r = 0.0137, L = [], z = -0.0083
  for (const [q, [sx, sy]] of [[1, 1], [-1, 1], [-1, -1], [1, -1]].entries()) for (let i = 0; i < 8; i++) { const t = Math.PI / 2 * (q + i / 7), x = sx * (a - r) + r * Math.cos(t), y = sy * (b - r) + r * Math.sin(t); L.push([x, y]) }
  const giro = L.flatMap(([x, y], i) => { const [u, w] = L[(i + 1) % L.length], k = Math.hypot(u - x, w - y) > 0.05 ? 8 : 1; return Array.from({ length: k }, (_, j) => [x + (u - x) * j / k, y + (w - y) * j / k]) }).map(([x, y]) => [x * (1 - 0.035 * (b - y) / (2 * b)), y + 0.0033 * (1 - (x / a) ** 2) * (y > 0 ? y / b : 0), z])
  const P = [], v = new THREE.Vector3(); giro.forEach((p, i) => { for (const q of [[0, 0, z], giro[(i + 1) % giro.length], p]) P.push(...v.set(...q).applyMatrix4(M).toArray()) }); return P
}

let FOGLIO = null
/** I simboli dei tasti, nell'ordine di ICONE in interni.py: sedici caselle, bianco su nero. */
function simboli() {
  if (FOGLIO) return FOGLIO; const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'), PI = Math.PI; g.fillStyle = '#000'; g.fillRect(0, 0, 512, 512); g.strokeStyle = g.fillStyle = '#fff'; g.lineCap = g.lineJoin = 'round'
  const linea = (...L) => { g.beginPath(); L.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke() }, arco = (x, y, r, a, b) => { g.beginPath(); g.arc(x, y, r, a, b); g.stroke() }, testo = (t, px) => { g.font = `700 ${px}px system-ui, "Segoe UI", Roboto, Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 0, 3) }
  const onda = (x, y, h) => { g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x - 12, y - h * 0.33, x + 12, y - h * 0.66, x, y - h); g.stroke(); linea([x - 7, y - h + 9], [x, y - h], [x + 7, y - h + 9]) }
  const D = [() => { for (const x of [-22, 0, 22]) onda(x, 26, 52) } /* caldo */, () => { for (let k = 0; k < 6; k++) { g.save(); g.rotate(k * PI / 3); linea([0, 0], [0, -36]); linea([-9, -32], [0, -22], [9, -32]); g.restore() } } /* freddo */,
    () => { for (let k = 0; k < 3; k++) { g.save(); g.rotate(k * PI * 2 / 3); g.beginPath(); g.moveTo(0, -5); g.bezierCurveTo(-22, -12, -20, -42, 4, -40); g.bezierCurveTo(20, -36, 16, -14, 0, -5); g.fill(); g.restore() } g.beginPath(); g.arc(0, 0, 7, 0, 7); g.fill() } /* ventola */,
    () => { g.beginPath(); g.moveTo(-42, 6); g.quadraticCurveTo(0, -34, 42, 6); g.lineTo(26, 30); g.quadraticCurveTo(0, 12, -26, 30); g.closePath(); g.stroke(); for (const x of [-16, 0, 16]) onda(x, 20, 44) } /* vetro */, () => { g.strokeRect(-38, -20, 76, 46); for (const x of [-18, 0, 18]) onda(x, 18, 46) } /* lunotto */,
    () => { g.beginPath(); g.moveTo(-42, 20); g.lineTo(-38, 0); g.quadraticCurveTo(-26, -4, -16, -20); g.lineTo(14, -20); g.quadraticCurveTo(26, -6, 40, 0); g.lineTo(42, 20); g.closePath(); g.stroke(); arco(0, 4, 11, -0.6, 4); linea([4, -10], [10, -3], [1, 0]) } /* ricircolo */, () => testo('AUTO', 34), () => { g.lineWidth = 9; linea([-14, -34], [-6, 14], [26, 18]); linea([-20, 30], [28, 30]); g.lineWidth = 6; for (const x of [6, 24]) onda(x, 4, 34) } /* sedile */,
    () => { g.lineWidth = 7; g.beginPath(); g.moveTo(0, -34); g.lineTo(38, 30); g.lineTo(-38, 30); g.closePath(); g.stroke(); g.beginPath(); g.moveTo(0, -10); g.lineTo(18, 20); g.lineTo(-18, 20); g.closePath(); g.stroke() } /* triangolo */, () => { linea([-36, 0], [0, -32], [36, 0]); linea([-24, -6], [-24, 30], [24, 30], [24, -6]) } /* casa */,
    () => { arco(0, -8, 20, PI * 0.75, PI * 2.25); linea([-12, 10], [-10, 24], [10, 24], [12, 10]); linea([-7, 34], [7, 34]); for (const a of [-2.6, -PI / 2, -0.54]) linea([Math.cos(a) * 30, -8 + Math.sin(a) * 30], [Math.cos(a) * 40, -8 + Math.sin(a) * 40]) } /* luce */, () => testo('SOS', 40),
    () => { g.beginPath(); g.moveTo(-22, 0); g.lineTo(-14, -22); g.lineTo(14, -22); g.lineTo(22, 0); g.lineTo(22, 12); g.lineTo(-22, 12); g.closePath(); g.stroke(); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 12, 20); g.bezierCurveTo(s * 26, 26, 0, 32, s * 16, 40); g.stroke() } } /* esp */, () => testo('START', 28), () => testo('A/C', 42), () => { g.strokeRect(-24, -4, 48, 34); arco(0, -6, 15, PI, PI * 2); g.beginPath(); g.arc(0, 12, 5, 0, 7); g.fill() } /* porta */]
  D.forEach((fai, i) => { g.save(); g.translate(64 + (i % 4) * 128, 64 + (i >> 2) * 128); g.lineWidth = 6; fai(); g.restore() }); FOGLIO = new THREE.CanvasTexture(c); FOGLIO.flipY = false; FOGLIO.anisotropy = 8; FOGLIO.colorSpace = THREE.NoColorSpace; return FOGLIO
}

/** Che pezzi vanno in una macchina, e dove. */
export const piano = (d) => [['specchio'], ['sensori'], ['schermo'], ['clima'], ['cambio'], ['cielo'], ['aletta'], ['aletta', 'alettaDestra'], ...[0, 1, 2, 3].map((n) => ['bocca', 'bocca', n])].map(([p, dov = p, n = 0]) => [p, posa(d, dov, n), dov === 'alettaDestra']).filter(([, M]) => M)

/** Tutto in una maglia sola, già al suo posto. */
export function monta(E, d) {
  const B = new Bozza(), v = new THREE.Vector3(), n = new THREE.Vector3(), R = new THREE.Matrix3()
  for (const [nome, M, specchiato] of piano(d)) { R.setFromMatrix4(M); const s = specchiato ? -1 : 1
    for (const q of E[nome]) { const [col, cosa] = STOFFE[q.m], da = B.P.length / 3
      for (let i = 0; i < q.v; i++) { v.set(q.V[i * 4] * 1e-5 * s, q.V[i * 4 + 1] * 1e-5, q.V[i * 4 + 2] * 1e-5).applyMatrix4(M); n.set(q.N[i * 4] * s, q.N[i * 4 + 1], q.N[i * 4 + 2]).applyMatrix3(R).normalize(); B.P.push(v.x, v.y, v.z); B.N.push(n.x, n.y, n.z); B.K.push(...col); const om = cosa[2] > 3 ? 1 : q.V[i * 4 + 3] / 32767; B.C.push(cosa[0], cosa[1], cosa[2] - (1 - om) * 0.49); B.U.push(q.U[i * 2], q.U[i * 2 + 1]) }
      for (let i = 0; i < q.I.length; i += 3) s > 0 ? B.I.push(da + q.I[i], da + q.I[i + 1], da + q.I[i + 2]) : B.I.push(da + q.I[i], da + q.I[i + 2], da + q.I[i + 1]) } }
  // il braccio dello specchietto: dallo snodo dietro il guscio alla presa sotto i sensori, con la sua ghiera e il filo
  const S = posa(d, 'specchio'), T = posa(d, 'sensori'); if (S && T) { const p = (M, ...a) => new THREE.Vector3(...a).applyMatrix4(M), a = p(S, 0, 0, 0.038), b = p(T, 0, -0.004, -0.030), a1 = p(S, 0, 0.004, 0.066), b1 = p(T, 0, -0.012, -0.056), C = new THREE.CubicBezierCurve3(a, a1, b1, b).getPoints(18).map((q) => q.toArray()); B.tubo(C, (t) => 0.0066 + 0.0030 * (2 * t - 1) ** 4, 20, { asse: [1, 0, 0], colore: STOFFE.morbida[0], cosa: COSA.morbida }); B.tubo(C.slice(1).map(([x, y, z], i) => [x + 0.0085, y + 0.0015 * Math.sin(i * 0.9), z]), 0.0016, 8, { asse: [1, 0, 0], colore: STOFFE.gomma[0], cosa: COSA.gomma }) }
  // la maniglia sopra la porta del passeggero: due attacchi coi tappini, l'arco schiacciato e la riga dei due gusci
  const A = posa(d, 'maniglia'); if (A) { const p = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(A).toArray(), [k, cosa] = STOFFE.chiara, o = { colore: k, cosa, asse: [1, 0, 0] }, arco = (t) => { const w = 2 * t - 1, e = 1 - Math.abs(w) ** 5; return [0.010 * e, -0.004 - 0.030 * e, w * (0.082 - 0.006 * e)] }
    B.tubo(Array.from({ length: 41 }, (_, i) => p(...arco(i / 40))), (t) => 0.0078 + 0.0022 * Math.sin(t * Math.PI), 18, { ...o, piatto: 0.72, tappi: true }); for (const s of [-1, 1]) { B.foglio((u, v) => { const w = u * 2 * Math.PI, c = Math.cos(w), f = Math.sin(w), r = v < 0.34 ? 1 : v < 0.67 ? 0.93 : 0; return p(Math.sign(c) * Math.abs(c) ** 0.6 * 0.0135 * r, v < 0.01 ? 0.006 : v < 0.34 ? -0.004 : -0.0062, s * 0.083 + Math.sign(f) * Math.abs(f) ** 0.6 * 0.0215 * r) }, 36, 3, { ...o, chiusa: [true, false] }) }
    for (const e of [-1, 1]) B.tubo(Array.from({ length: 37 }, (_, i) => { const [x, y, z] = arco(0.08 + i / 36 * 0.84); return p(x + e * 0.0094, y, z) }), 0.0005, 5, { colore: STOFFE.buio[0], cosa: STOFFE.buio[1], asse: [1, 0, 0] }) }
  return B
}
export async function interniVeri(d, luce) {
  const E = await caricaInterni(), B = monta(E, d), L = { ...luce, u: { ...luce.u, tStampe: { value: simboli() } } }, m = B.maglia(materiaFine(L)); m.name = 'interni-veri'
  return { g: m, togli() { m.removeFromParent(); m.geometry.dispose(); m.material.dispose() } }
}
