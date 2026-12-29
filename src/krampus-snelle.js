// Le copie leggere del villaggio dei Krampus, fatte una volta sola nel lavoratore (krampus.worker.js): dagli stessi vertici si ricavano elenchi di triangoli sempre più corti,
// ognuno con un errore garantito in millimetri che, da dove lo si usa, è circa un punto dello schermo. Un'asse piatta resta due triangoli, i trucioli lontani spariscono.
// La riduzione è di meshoptimizer (MIT, Arseny Kapoulkine), che sta dentro three.js. Le maglie grandi si dividono poi in riquadri: quello che sta alle spalle non si disegna.
import { MeshoptSimplifier as RIDUCI } from 'three/examples/jsm/libs/meshopt_simplifier.module.js'
import { INTERA, STANZE } from './krampus-maglie.js'

/** Di quanto può sbagliare ogni copia (metri); da dove vale lo dice DA, in krampus-maglie.js. */
export const ERRORE = [0.0022, 0.005, 0.012, 0.028, 0.07]
const LATO = 6.5, FOGLI = { piazza: 1.8, sentieri: 1.8, varco: 1.4, imbocco: 1.4 } // i fogli di neve battuta sono quasi piani: mezzo centimetro in più non si vede
export const pronta = RIDUCI.ready

/** Quali triangoli stanno tutti dentro la stanza { w, d, tonda, r }, sotto la gronda: [fuori, dentro]. */
function spartisci(p, I, c) {
  const X = (c.w ?? c.r * 1.7) / 2 - 0.14, Z = (c.d ?? c.r * 1.7) / 2 - 0.14, tondo = c.tonda || c.r, in_ = (v) => { const y = p[v * 3 + 1]; if (y < -0.05 || y > 1.72) return false; const x = p[v * 3], z = p[v * 3 + 2]; return tondo ? Math.hypot(x, z) < X : Math.abs(x) < X && Math.abs(z) < Z }, A = new Uint32Array(I.length), B = new Uint32Array(I.length); let a = 0, b = 0
  for (let i = 0; i < I.length; i += 3) if (in_(I[i]) && in_(I[i + 1]) && in_(I[i + 2])) { A[a++] = I[i]; A[a++] = I[i + 1]; A[a++] = I[i + 2] } else { B[b++] = I[i]; B[b++] = I[i + 1]; B[b++] = I[i + 2] } return [B.slice(0, b), A.slice(0, a)]
}
/** La copia vera e quelle leggere. Normali, ombra negli angoli e materia contano: uno spigolo resta uno spigolo e il legno non sfuma nella neve. */
function copie(m, I, larga, quante) {
  const n = m.p.length / 3, A = new Float32Array(n * 7), k = RIDUCI.getScale(m.p, 3), L = [I]; let J = I
  for (let v = 0; v < n; v++) { for (let j = 0; j < 3; j++) { A[v * 7 + j] = m.n[v * 4 + j] / 127; A[v * 7 + 3 + j] = m.c[v * 4 + j] / 255 } A[v * 7 + 6] = m.s[v * 4] }
  for (const e0 of ERRORE.slice(0, quante)) { const e = e0 * larga, w = e / k, [r] = RIDUCI.simplifyWithAttributes(J, m.p, 3, A, 7, [w * 2, w * 2, w * 2, w * 3, w * 3, w * 3, w * 20], null, 0, e, ['ErrorAbsolute', 'Prune', 'Permissive']); J = Uint32Array.from(r); L.push(J) } return L
}
/** Più elenchi in uno solo, e dove comincia ognuno: { T, V: [[da, quanti], …], box }. */
function fila(p, L, vertici) {
  const T = new (vertici > 65535 ? Uint32Array : Uint16Array)(L.reduce((s, x) => s + x.length, 0)), V = [], b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; let u = 0
  for (const x of L) { T.set(x, u); V.push([u, x.length]); u += x.length } for (let i = 0; i < T.length; i++) for (let j = 0; j < 3; j++) { const q = p[T[i] * 3 + j]; if (q < b[j]) b[j] = q; if (q > b[3 + j]) b[3 + j] = q } return { T, V, box: b }
}
/** Dà a ogni maglia di un pezzo le sue `parti` { T, V, box, dentro } e, se sono tante, la `lontana` che le disegna tutte insieme. */
export function snelle(maglie, id) {
  const stanza = STANZE.find((c) => c.id === id), larga = FOGLI[id] ?? 1
  for (const m of maglie) {
    if (m.tipo === 'vetro' || !m.i.length) continue; const n = m.p.length / 3, I = Uint32Array.from(m.i), minuzia = m.g === 1, [f, d] = stanza ? spartisci(m.p, I, stanza) : [I, I.subarray(0, 0)]; m.parti = []
    if (f.length) {
      const L = copie(m, f, larga, minuzia ? 3 : 5), b = fila(m.p, [f], 1e6).box, w = b[3] - b[0], z = b[5] - b[2], sola = Math.max(w, z) < LATO * 1.5, nx = sola ? 1 : Math.max(1, Math.round(w / LATO)), nz = sola ? 1 : Math.max(1, Math.round(z / LATO))
      if (nx * nz === 1) m.parti.push({ ...fila(m.p, L, n), dentro: false }); else {
        const per = Array.from({ length: nx * nz }, () => L.map(() => [])); L.forEach((J, l) => { for (let i = 0; i < J.length; i += 3) { const v = J[i] * 3; per[Math.min(nx - 1, Math.floor((m.p[v] - b[0]) / w * nx)) + nx * Math.min(nz - 1, Math.floor((m.p[v + 2] - b[2]) / z * nz))][l].push(J[i], J[i + 1], J[i + 2]) } })
        for (const Q of per) if (Q[0].length) m.parti.push({ ...fila(m.p, Q, n), dentro: false }); if (!minuzia && m.parti.length > 1) m.lontana = fila(m.p, L.slice(INTERA), n)
      }
    }
    if (d.length) m.parti.push({ ...fila(m.p, copie(m, d, larga, minuzia ? 3 : 5), n), dentro: true })
  } return maglie
}
