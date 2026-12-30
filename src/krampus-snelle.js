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
/** La copia vera e quelle leggere di un gruppo di triangoli. Normali, ombra negli angoli e materia contano: uno spigolo resta uno spigolo e il legno non sfuma nella neve.
 *  `fermi`: i punti sul confine con un altro riquadro, che non si spostano: due riquadri vicini possono stare a livelli diversi e la neve non si apre. */
function copie(m, I, larga, errori, fermi = null) {
  const N = new Int32Array(m.p.length / 3).fill(-1), O = [], J0 = new Uint32Array(I.length); for (let i = 0; i < I.length; i++) { let v = N[I[i]]; if (v < 0) { N[I[i]] = v = O.length; O.push(I[i]) } J0[i] = v }
  const n = O.length, P = new Float32Array(n * 3), A = new Float32Array(n * 7), F = fermi && new Uint8Array(n), L = [I]; let J = J0
  for (let v = 0; v < n; v++) { const o = O[v]; for (let j = 0; j < 3; j++) { P[v * 3 + j] = m.p[o * 3 + j]; A[v * 7 + j] = m.n[o * 4 + j] / 127; A[v * 7 + 3 + j] = m.c[o * 4 + j] / 255 } A[v * 7 + 6] = m.s[o * 4]; if (F) F[v] = fermi[o] }
  const k = RIDUCI.getScale(P, 3)
  for (const e0 of errori) { const e = e0 * larga, w = e / k, [r] = RIDUCI.simplifyWithAttributes(J, P, 3, A, 7, [w * 2, w * 2, w * 2, w * 3, w * 3, w * 3, w * 20], F, 0, e, ['ErrorAbsolute', 'Prune', 'Permissive']); J = Uint32Array.from(r); L.push(J.map((v) => O[v])) } return L
}
/** Com'è da oltre cento metri: sedici centimetri d'errore, che da lì sono meno di un punto. Le facce si possono fondere, neve e legno no. */
const REMOTO = 0.16
function remota(m, J0) {
  const N = new Map(), O = [], J = J0.map((v) => { let k = N.get(v); if (k === undefined) { N.set(v, (k = O.length)); O.push(v) } return k }), P = new Float32Array(O.length * 3), A = new Float32Array(O.length * 4)
  O.forEach((o, v) => { for (let j = 0; j < 3; j++) { P[v * 3 + j] = m.p[o * 3 + j]; A[v * 4 + j] = m.c[o * 4 + j] / 255 } A[v * 4 + 3] = m.s[o * 4] }); const e = REMOTO, w = e / RIDUCI.getScale(P, 3), [r] = RIDUCI.simplifyWithAttributes(Uint32Array.from(J), P, 3, A, 4, [w, w, w, w * 20], null, 0, e, ['ErrorAbsolute', 'Prune', 'Permissive']); return Uint32Array.from(r, (v) => O[v])
}
/** I punti toccati da più di un gruppo di triangoli, contando insieme quelli che stanno nello stesso posto. */
function confine(p, gruppi) {
  const n = p.length / 3, F = new Uint8Array(n), chi = new Int32Array(n).fill(-1), primo = new Int32Array(n).fill(-1), M = (1 << Math.ceil(Math.log2(n * 2 + 2))) - 1, T = new Int32Array(M + 1).fill(-1), B = new Int32Array(p.buffer, p.byteOffset, p.length)
  const posto = (v) => { const x = B[v * 3], y = B[v * 3 + 1], z = B[v * 3 + 2]; let h = Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791); h = (h ^ (h >>> 15)) & M; for (;;) { const o = T[h]; if (o < 0) return T[h] = v; if (B[o * 3] === x && B[o * 3 + 1] === y && B[o * 3 + 2] === z) return o; h = (h + 1) & M } }
  gruppi.forEach((I, g) => { for (const v of I) { if (primo[v] < 0) primo[v] = posto(v); const o = primo[v]; if (chi[o] === -1) chi[o] = g; else if (chi[o] !== g) chi[o] = -2 } })
  for (let v = 0; v < n; v++) if (primo[v] >= 0 && chi[primo[v]] === -2) F[v] = 1; return F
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
    const errori = ERRORE.slice(0, minuzia ? 3 : 5), Q = []
    if (f.length) {
      const b = fila(m.p, [f], 1e6).box, w = b[3] - b[0], z = b[5] - b[2], sola = Math.max(w, z) < LATO * 1.5, nx = sola ? 1 : Math.max(1, Math.round(w / LATO)), nz = sola ? 1 : Math.max(1, Math.round(z / LATO)), per = Array.from({ length: nx * nz }, () => [])
      for (let i = 0; i < f.length; i += 3) { const v = f[i] * 3; per[Math.min(nx - 1, Math.floor((m.p[v] - b[0]) / w * nx)) + nx * Math.min(nz - 1, Math.floor((m.p[v + 2] - b[2]) / z * nz))].push(f[i], f[i + 1], f[i + 2]) } for (const q of per) if (q.length) Q.push(Uint32Array.from(q))
    }
    const F = Q.length + (d.length ? 1 : 0) > 1 ? confine(m.p, d.length ? [...Q, d] : Q) : null, C = Q.map((q) => copie(m, q, larga, errori, F)); for (const L of C) m.parti.push({ ...fila(m.p, L, n), dentro: false })
    if (!minuzia && C.length > 1) { const J = new Uint32Array(C.reduce((a, L) => a + L[INTERA - 1].length, 0)); let u = 0; for (const L of C) { J.set(L[INTERA - 1], u); u += L[INTERA - 1].length } m.lontana = fila(m.p, copie(m, J, larga, ERRORE.slice(INTERA - 1), d.length ? confine(m.p, [f, d]) : null).slice(1), n) } // da lontano si disegna tutta insieme: qui i confini fra riquadri non servono
    if (!minuzia && m.tipo === 'muratura' && C.length) m.parti[0].remota = remota(m, m.lontana ? Uint32Array.from(m.lontana.T.subarray(m.lontana.V.at(-1)[0], m.lontana.V.at(-1)[0] + m.lontana.V.at(-1)[1])) : C[0].at(-1)) // la legge solo la copia fusa
    if (d.length) m.parti.push({ ...fila(m.p, copie(m, d, larga, errori, F), n), dentro: true })
  } return maglie
}
