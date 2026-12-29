// La mongolfiera, pezzo per pezzo: il pallone a ventiquattro spicchi cuciti a pannelli, la gonna, il cesto di vimini intrecciato, il bruciatore e i sacchi di sabbia.
// L'origine è il fondo del cesto, +y il cielo. La bocca del pallone sta a BOCCA metri, la cima a CIMA.
import * as THREE from 'three'
import { anelloDi, asta, cordone, cuci, di, forma, giro, GRANA, n, palla, pezzo, scatola, tondo, vestita } from './aereo-materia.js'
const { PI, sin, cos, abs, max, min, hypot, floor, sqrt } = Math
export const BOCCA = 4.5, CIMA = 20.2, LARGO = 7.0, SPICCHI = 24
const CREMA = '#efe6cf', OTTANIO = '#17606b', ARANCIO = '#e8762a', GIALLO = '#f0b92f', ROSSO = '#b8432c', VIMINI = '#b98a4e', CUOIO = '#6b3f24', CORDA = '#e6dcc2'
/** Il fianco del pallone: raggio e quota per v da 0 (bocca) a 1 (cima). Una goccia rovesciata, come la fa l'aria calda. */
export function fianco(v) { const a = v * PI * 0.94 + 0.06 * PI, r = LARGO * sin(a) ** 0.92 * (0.60 + 0.40 * liscio(0.02, 0.62, v)) + 0.45 * (1 - v) ** 7, y = BOCCA + (CIMA - BOCCA) * (0.5 - 0.5 * cos(min(1, v ** 0.94) * PI * 0.985)) / (0.5 - 0.5 * cos(PI * 0.985)); return [v > 0.997 ? 0.02 : r, y] }
const liscio = (a, b, v) => { const t = min(1, max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
const FILE = 18
/** I colori fanno una punta che sale e scende attorno al pallone, come le creste qui sopra. Ogni spicchio è tagliato di sbieco lungo la punta: il bordo è una linea sola, senza gradini. [da dove, quanti pannelli, colore] */
const punta = (s) => abs(s % 8 - 4) * 0.9
const FASCE = [[() => 0, 1, ROSSO], [() => 1, 4, OTTANIO], [(s) => punta(s) + 3.2, 1, GIALLO], [(s) => punta(s) + 4.4, 3, ARANCIO], [(s) => punta(s) + 7.4, 1, ROSSO], [(s) => punta(s) + 8.6, 6, CREMA], [() => 16, 2, OTTANIO], [() => FILE]]
/** Un punto della tela: s spicchi (anche a metà), v altezza. Fra una cucitura e l'altra l'aria la gonfia. */
export function tela(s, v, giuV, o) { const [r, y] = fianco(v), u = s % 1, gonfia = 4 * u * (1 - u), w = 4 * giuV * (1 - giuV), a = s / SPICCHI * 2 * PI, R = r * (1 + 0.026 * gonfia * liscio(0, 0.14, v)) + 0.035 * w * gonfia; o[0] = R * sin(a); o[1] = y; o[2] = R * cos(a); return o }
export const pallone = forma('pallone', function* () {
  const L = [], a = n(6, 2), b = n(4, 1), o = [0, 0, 0]; di('tessuto')
  for (let f = 0; f < FASCE.length - 1; f++) { const [giu, righe, colore] = FASCE[f], su = FASCE[f + 1][0]
    for (let r = 0; r < righe; r++) { yield; for (let s = 0; s < SPICCHI; s++) {
      const g = new THREE.PlaneGeometry(1, 1, a, b), P = g.attributes.position, N = g.attributes.normal, e = 1e-3, A = [0, 0, 0], B = [0, 0, 0], C = [0, 0, 0], D = [0, 0, 0], q1 = (q) => min(1, max(0, q))
      const qui = (u, q, o) => { const x = s + u, d = giu(x), k = su(x) - d; return tela(x, (d + k * (r + q) / righe) / FILE, q, o) } // un punto di questo pannello
      for (let j = 0, i = 0; j <= b; j++) for (let k = 0; k <= a; k++, i++) { const u = min(0.9999, k / a), q = 1 - j / b; qui(u, q, o); P.setXYZ(i, ...o); qui(max(0, u - e), q, A); qui(min(0.99999, u + e), q, B); qui(u, q1(q - e * 9), C); qui(u, q1(q + e * 9), D); const x = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], y = [D[0] - C[0], D[1] - C[1], D[2] - C[2]], m = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]], l = hypot(...m), an = (s + u) / SPICCHI * 2 * PI, v = giu(s + u) / FILE; if (l < 1e-9) N.setXYZ(i, 0, 1, 0); else { const z = m[0] * sin(an) + m[2] * cos(an) + m[1] * (v > 0.6 ? 0.5 : 0) < 0 ? -1 : 1; N.setXYZ(i, m[0] / l * z, m[1] / l * z, m[2] / l * z) } }
      L.push(pezzo(g, colore))
    } } }
  // le fettucce che portano il peso, dalla gonna alla corona; e l'anello di cima
  yield; di('corda'); if (GRANA.k > 0.3) for (let s = 0; s < SPICCHI; s++) L.push(cordone(Array.from({ length: 14 }, (_, i) => { const v = 0.001 + 0.985 * i / 13, [r, y] = fianco(v), an = s / SPICCHI * 2 * PI; return [(r + 0.012) * sin(an), y, (r + 0.012) * cos(an)] }), 0.016, s % 8 === 4 ? OTTANIO : '#d9cba6', 40, 5))
  di('alluminio'); L.push(anelloDi(0.34, 0.03, '#c9ced4', [0, CIMA - 0.02, 0], [PI / 2, 0, 0], 24), anelloDi(fianco(0)[0], 0.022, '#c9ced4', [0, BOCCA, 0], [PI / 2, 0, 0], 48)); return cuci(L)
}, 3)
/** La gonna sotto la bocca: ripara la fiamma, e il vento la muove. */
export const gonna = forma('gonna', () => { di('tessuto'); const r = fianco(0)[0], g = new THREE.CylinderGeometry(r, r * 0.86, 1.05, n(96, 24), n(8, 2), true), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const a = Math.atan2(P.getX(i), P.getZ(i)), giu = 0.5 - P.getY(i) / 1.05, k = 1 + 0.045 * giu * cos(a * 12); P.setX(i, P.getX(i) * k); P.setZ(i, P.getZ(i) * k) } g.computeVertexNormals(); const L = [pezzo(g, ROSSO, [0, BOCCA - 0.52, 0])]; di('corda'); L.push(anelloDi(r * 0.86, 0.014, CORDA, [0, BOCCA - 1.05, 0], [PI / 2, 0, 0], 48)); return cuci(L) })
const A = 0.68, B = 0.56, ALTO = 1.12
/** Il contorno del cesto, un rettangolo dagli angoli tondi: t da 0 a 1 gli gira attorno. */
const contorno = (t, k = 0) => { const a = t * 2 * PI, c = cos(a), s = sin(a), q = (Math.abs(c) ** 5 + Math.abs(s) ** 5) ** -0.2; return [(A + k) * c * q, (B + k) * s * q] }
export const cesto = forma('cesto', function* () {
  const L = [], ritti = 44, file = n(30, 9), giri = n(176, 60); di('corda')
  // vimini veri: ogni giro passa davanti a un ritto e dietro al successivo, il giro sopra fa il contrario
  for (let f = 0; f < file; f++) { if (f % 4 === 0) yield; const y = 0.10 + (ALTO - 0.16) * (f + 0.5) / file, r = (ALTO - 0.16) / file * 0.56, P = []; for (let i = 0; i <= giri; i++) { const t = i / giri, w = (f % 2 ? 1 : -1) * cos(t * ritti * PI) * 0.014 * (GRANA.k > 0.4 ? 1 : 0.3), svaso = 0.03 * (y / ALTO) ** 2 - 0.012 * sin(PI * y / ALTO); P.push([...contorno(t, w + svaso)]) } const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.slice(0, -1).map(([x, z]) => new THREE.Vector3(x, y, z)), true), giri, r, n(7, 4), true); L.push(pezzo(g, ['#b98a4e', '#a97a42', '#c4965a', '#b08048'][(f * 7) % 4])) }
  yield; di('legno'); for (let i = 0; i < ritti; i++) { const [x, z] = contorno((i + 0.5) / ritti, 0); L.push(asta([x, 0.05, z], [x * 1.035, ALTO, z * 1.035], 0.011, '#8c6238', 1, 7)) } L.push(scatola(A * 2 - 0.02, 0.05, B * 2 - 0.02, '#a8733f', [0, 0.06, 0])); for (const z of [-0.36, 0, 0.36]) L.push(scatola(A * 2 + 0.06, 0.07, 0.09, '#8c6238', [0, 0.0, z], [0, 0, 0], 0.02))
  // l'orlo imbottito di cuoio, coi suoi punti; gli scarponi non rovinano il fondo perché c'è il cuoio anche lì
  yield; di('gomma'); const orlo = (y, r, k, c) => L.push(pezzo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 48 }, (_, i) => { const [x, z] = contorno(i / 48, k); return new THREE.Vector3(x, y, z) }), true), n(150, 48), r, n(16, 6), true), c)); orlo(ALTO + 0.01, 0.052, 0.022, CUOIO); orlo(0.09, 0.034, 0.006, '#54321d'); di('corda'); if (GRANA.k > 0.4) for (let i = 0; i < 92; i++) { const [x, z] = contorno(i / 92, 0.022), a = Math.atan2(x, z); L.push(anelloDi(0.054, 0.0035, CORDA, [x, ALTO + 0.01, z], [0, a + PI / 2 + PI / 2, 0], 10)) }
  // quattro pali foderati, il telaio del bruciatore, i due fornelli con la serpentina
  yield; const su = BOCCA - 1.75; for (const [i, j] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { di('gomma'); L.push(asta([i * A * 0.93, ALTO, j * B * 0.93], [i * 0.42, su, j * 0.34], 0.030, CUOIO, 1, 12)); di('corda'); const r = fianco(0)[0] * 0.72; L.push(asta([i * 0.42, su, j * 0.34], [i * r, BOCCA, j * r], 0.009, '#8f979d', 1, 6), asta([i * 0.42, su, j * 0.34], [i * r * 1.2, BOCCA, j * r * 0.55], 0.007, '#8f979d', 1, 5)) }
  di('alluminio'); for (const j of [-1, 1]) L.push(asta([-0.42, su, j * 0.34], [0.42, su, j * 0.34], 0.018, '#c9ced4', 1, 10), asta([j * 0.42, su, -0.34], [j * 0.42, su, 0.34], 0.018, '#c9ced4', 1, 10), asta([j * 0.19, su, -0.34], [j * 0.19, su, 0.34], 0.013, '#c9ced4', 1, 8))
  di('zinco'); for (const x of [-0.19, 0.19]) { L.push(giro([[0.001, 0.0], [0.05, 0.0], [0.06, 0.03], [0.045, 0.08], [0.10, 0.12], [0.135, 0.16], [0.14, 0.38], [0.13, 0.385], [0.122, 0.17], [0.09, 0.14], [0.001, 0.13]], '#aab1b7', [x, su, 0], [0, 0, 0], 32)); for (let k = 0; k < 6; k++) L.push(anelloDi(0.148, 0.010, '#8a5a3a', [x, su + 0.17 + k * 0.036, 0], [PI / 2, 0, 0], 28)); L.push(cordone([[x, su + 0.02, 0.04], [x * 1.6, su - 0.12, 0.2], [x * 2.1, su - 0.6, 0.30], [x * 2.6, ALTO - 0.1, 0.34]], 0.012, '#22272d', 20, 8)) }
  // le bombole col loro sacco, l'estintore, i sacchi di sabbia fuori, la fune arrotolata
  yield; for (const [x, z] of [[0.46, 0.34], [-0.46, 0.34], [0.46, -0.34]]) { di('alluminio'); L.push(giro([[0.001, 0.1], [0.12, 0.1], [0.135, 0.13], [0.135, 0.68], [0.11, 0.76], [0.05, 0.79], [0.05, 0.86], [0.001, 0.86]], '#c9ced4', [x, 0, z], [0, 0, 0], 28)); di('tessuto'); L.push(giro([[0.138, 0.14], [0.145, 0.16], [0.145, 0.60], [0.138, 0.62]], OTTANIO, [x, 0, z], [0, 0, 0], 28)) }
  for (const [x, z, g] of [[0, B + 0.12, 0], [0.42, B + 0.11, 0.1], [-0.42, B + 0.11, -0.1], [A + 0.13, 0, PI / 2], [-A - 0.13, 0.1, PI / 2]]) L.push(...sacchetto(x, 0.52, z, g)); di('corda'); for (let k = 0; k < 5; k++) L.push(anelloDi(0.16 + 0.006 * k, 0.016, CORDA, [0.3 - 0.004 * k, 0.60, -B - 0.05 - 0.02 * k], [0.1, 0.1, 0], 30)); return cuci(L)
}, 3)
function sacchetto(x, y, z, g) {
  const L = [], q = new THREE.LatheGeometry([[0.001, -0.165], [0.06, -0.168], [0.10, -0.150], [0.118, -0.105], [0.120, -0.05], [0.112, 0.01], [0.094, 0.06], [0.062, 0.098], [0.036, 0.118], [0.030, 0.130], [0.040, 0.146], [0.058, 0.172], [0.052, 0.175], [0.026, 0.140], [0.001, 0.136]].map((v) => new THREE.Vector2(...v)), n(48, 10)), P = q.attributes.position; di('tessuto')
  for (let i = 0; i < P.count; i++) { const v = P.getY(i), a = Math.atan2(P.getX(i), P.getZ(i)), k = 1 + 0.10 * liscio(-0.02, 0.12, v) * cos(a * 9 + x * 5) + 0.05 * sin(a * 3 + x * 9) * sin(v * 25), giu = v < 0 ? 1 + 0.06 * cos(a * 2) : 1; P.setXYZ(i, P.getX(i) * k * giu, v, P.getZ(i) * k * 0.78) } q.computeVertexNormals(); L.push(pezzo(q, '#c3a873', [x, y, z], [0, g, 0])); di('corda')
  L.push(anelloDi(0.034, 0.008, '#8c6238', [x, y + 0.127, z], [PI / 2, 0, 0], 16), anelloDi(0.033, 0.007, '#8c6238', [x, y + 0.139, z], [PI / 2, 0.1, 0], 16), asta([x, y + 0.14, z], [x * 0.92, ALTO, z * 0.92], 0.006, CORDA, 1, 5)); return L
}
export const sacco = forma('sacco', () => cuci(sacchetto(0, 0.12, 0, 0).slice(0, 3)))
/** Due lingue di fuoco: quella azzurra corta e quella gialla che entra nel pallone. */
export function fiamma() { const g = new THREE.LatheGeometry(Array.from({ length: 16 }, (_, i) => { const u = i / 15; return new THREE.Vector2(max(0.001, 0.15 * sin(PI * min(1, u * 0.93 + 0.07)) ** 0.8 * (1 - 0.35 * u)), u) }), 20), C = new Float32Array(g.attributes.position.count * 3); for (let i = 0; i < C.length / 3; i++) { const u = g.attributes.position.getY(i), c = new THREE.Color().setRGB(0.25 + 1.1 * liscio(0.05, 0.4, u), 0.42 + 0.35 * liscio(0.05, 0.3, u) - 0.35 * u, 1.0 - 0.9 * liscio(0, 0.35, u)).multiplyScalar(1 - 0.8 * liscio(0.55, 1, u)); C.set([c.r, c.g, c.b], i * 3) } g.setAttribute('color', new THREE.BufferAttribute(C, 3)); return g }
