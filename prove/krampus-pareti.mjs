// Da lontano le case hanno ancora le pareti? Ogni copia leggera si dipinge da quattro lati, otto centimetri il punto, e si conta la parte dove si vede attraverso.
// Prima: node prove/krampus-cotto.mjs 0/4 … 3/4. Poi: node prove/krampus-pareti.mjs [pezzi]
import { readFileSync } from 'node:fs'
import { cotti } from './krampus-cotto.mjs'
const TT = { Float32Array, Int8Array, Uint8Array, Uint8ClampedArray, Uint16Array, Int16Array, Uint32Array, Int32Array }, kk = cotti(), male = []; if (!kk) { console.log('mancano i pezzi pronti: node prove/krampus-cotto.mjs'); process.exit(1) }
const apri = (id) => { const F = readFileSync(`prove/uscite/cotti/${kk}-${id}.bin`), B = F.buffer.slice(F.byteOffset, F.byteOffset + F.length), n = new DataView(B).getUint32(4, true); return JSON.parse(new TextDecoder().decode(new Uint8Array(B, 8, n)), (k, v) => (v && v.$ ? new TT[v.$](B, 8 + n + v.da, v.n) : v)) }
const PX = 0.08
function dipingi(L, due, a) { // L: [p, c, s, I]
  const c = Math.cos(a), s = Math.sin(a), W = 340, H = 220, D = new Float32Array(W * H).fill(-1e9), K = new Int32Array(W * H).fill(-1); let nm = 0
  for (const [p, col, st, I] of L) for (let i = 0; i < I.length; i += 3) { const q = []; for (let j = 0; j < 3; j++) { const v = I[i + j] * 3, x = p[v], y = p[v + 1], z = p[v + 2], d = s * x + c * z; q.push([(c * x - s * z) / PX + W / 2, (y * 0.97 - d * 0.25) / PX + 50, d * 0.97 + y * 0.25]) }
    const ar = (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[1][1] - q[0][1]) * (q[2][0] - q[0][0]); if (!due && ar <= 0 || Math.abs(ar) < 1e-9) continue
    const v = I[i], k = (col[v * 4] << 16) | (col[v * 4 + 1] << 8) | col[v * 4 + 2]
    for (let y = Math.max(0, Math.ceil(Math.min(q[0][1], q[1][1], q[2][1]))); y <= Math.min(H - 1, Math.max(q[0][1], q[1][1], q[2][1])); y++) for (let x = Math.max(0, Math.ceil(Math.min(q[0][0], q[1][0], q[2][0]))); x <= Math.min(W - 1, Math.max(q[0][0], q[1][0], q[2][0])); x++) { const w0 = ((q[1][0] - x) * (q[2][1] - y) - (q[1][1] - y) * (q[2][0] - x)) / ar, w1 = ((q[2][0] - x) * (q[0][1] - y) - (q[2][1] - y) * (q[0][0] - x)) / ar, w2 = 1 - w0 - w1; if (w0 < 0 || w1 < 0 || w2 < 0) continue; const d = w0 * q[0][2] + w1 * q[1][2] + w2 * q[2][2], o = y * W + x; if (d > D[o]) { D[o] = d; K[o] = k } } }
  return { D, K } }
function giudica(V, L, due) { let tot = 0, buchi = 0, dietro = 0; for (let g = 0; g < 4; g++) { const A = V[g], B = dipingi(L, due, g * Math.PI / 2 + 0.35); for (let i = 0; i < A.D.length; i++) if (A.D[i] > -1e8) { tot++; if (B.D[i] < -1e8) buchi++; else if (B.D[i] < A.D[i] - 0.6) dietro++ } } return (buchi + dietro) / tot * 100 }
const vera = (L) => [0, 1, 2, 3].map((g) => dipingi(L, false, g * Math.PI / 2 + 0.35))
const tagli = (m, j) => { const V = m.lontana ? m.lontana : null, out = []; if (V && j >= 3) { const [a, n] = V.V[Math.min(V.V.length - 1, j - 3)]; out.push(V.T.subarray(a, a + n)) } else for (const q of m.parti) if (!q.dentro) { const [a, n] = q.V[Math.min(q.V.length - 1, j)]; out.push(q.T.subarray(a, a + n)) } return out }
for (const id of process.argv.length > 2 ? process.argv.slice(2) : ['capo', 'lunga', 'cucina', 'doppia', 'bottega', 'gerla']) {
  const M = apri(id).maglie.filter((m) => m.tipo === 'muratura' && m.parti && m.g !== 1), T = (f) => M.flatMap((m) => f(m).map((I) => [m.p, m.c, m.s, I])), conta = (L) => Math.round(L.reduce((a, l) => a + l[3].length / 3, 0)), V = vera(T((m) => tagli(m, 0))), quanto = (L) => [conta(L), giudica(V, L, false)]
  const [a, A] = quanto(T((m) => tagli(m, 4))), [b, B] = quanto(T((m) => tagli(m, 5))), [c, C] = quanto(T((m) => (m.parti[0].remota ? [m.parti[0].remota] : []))), ok = A < 6 && B < A + 1.5 && C < A + 12
  console.log(ok ? 'ok  ' : 'NO  ', id.padEnd(9), `si vede attraverso: vicina ${A.toFixed(1)}% (${a}) · guscio ${B.toFixed(1)}% (${b}) · oltre 115 m ${C.toFixed(1)}% (${c})`); if (!ok) male.push(id)
} console.log(male.length ? male.length + ' da rifare' : 'tutto bene'); process.exit(male.length ? 1 : 0)
