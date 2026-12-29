// node prove/muri-liberi.mjs [nomi, virgola]   Dove ci sta una rastrelliera (1,6 × 0,9 m) sui muri veri dei rifugi: niente porte, finestre, panche o ringhiere davanti.
import { costruisci } from '../src/officina-case.js'
import { VERI } from '../src/rifugi-veri.js'
/** Solo i triangoli all'altezza di chi passa: il resto non può coprire una rastrelliera. */
export const bassi = (maglie) => maglie.map(({ tipo, v }) => { const o = new Float32Array(v.length / 13 * 3); let n = 0; for (let k = 0; k < v.length; k += 39) { const a = v[k + 1], b = v[k + 14], c = v[k + 27]; if (Math.min(a, b, c) > 2.8 || Math.max(a, b, c) < .05) continue; for (const i of [0, 13, 26]) { o[n++] = v[k + i]; o[n++] = v[k + i + 1]; o[n++] = v[k + i + 2] } } return { tipo, v: o.slice(0, n) } })
export const PASSO = .05, LARGO = 1.62, FUORI = 1.5
/** I triangoli dell'edificio visti da un muro: quanto sporge la cosa più in fuori, casella per casella, e di che è fatta. */
export function rilievo(maglie, { x, z, n, da, a, y0 = .1, y1 = 2.2 }) {
  const W = Math.round((a - da) / PASSO), H = Math.round((y1 - y0) / PASSO), F = new Float32Array(W * H).fill(-9), T = new Array(W * H), s = Math.sin(n), c = Math.cos(n)
  for (const { tipo, v } of maglie) for (let k = 0; k < v.length; k += 9) {
    const P = [0, 3, 6].map((i) => { const px = v[k + i] - x, pz = v[k + i + 2] - z; return [(px * c - pz * s - da) / PASSO - .5, (v[k + i + 1] - y0) / PASSO - .5, px * s + pz * c] })
    const D = P.map((p) => p[2]); if (Math.min(...D) > FUORI || Math.max(...D) < -.4) continue
    const [A, B, C] = P, det = (B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1]); if (Math.abs(det) < 1e-7) continue
    const U = P.map((p) => p[0]), V = P.map((p) => p[1])
    for (let i = Math.max(0, Math.ceil(Math.min(...U))); i <= Math.min(W - 1, Math.max(...U)); i++) for (let j = Math.max(0, Math.ceil(Math.min(...V))); j <= Math.min(H - 1, Math.max(...V)); j++) {
      const p = ((i - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (j - A[1])) / det, q = ((B[0] - A[0]) * (j - A[1]) - (i - A[0]) * (B[1] - A[1])) / det; if (p < -1e-6 || q < -1e-6 || p + q > 1 + 1e-6) continue
      const d = A[2] + p * (B[2] - A[2]) + q * (C[2] - A[2]); if (d > FUORI) continue; const o = i * H + j; if (d > F[o]) { F[o] = d; T[o] = tipo }
    }
  }
  return { W, H, F, T, da, y0 }
}
/** Ci sta la rastrelliera col centro in u, sul pavimento `piano`? Torna quanto sporge il muro, o null e il perché. */
export function ciSta(R, u, piano, largo = LARGO) {
  const i0 = Math.round((u - largo / 2 - R.da) / PASSO), i1 = Math.round((u + largo / 2 - R.da) / PASSO), riga = (y) => Math.round((y - R.y0) / PASSO)
  if (i0 < 0 || i1 > R.W) return { no: 'fuori dal muro' }
  let min = 9, max = -9
  for (let i = i0; i < i1; i++) for (let j = Math.max(0, riga(piano + .3)); j < Math.min(R.H, riga(piano + 1.98)); j++) {
    const d = R.F[i * R.H + j], t = R.T[i * R.H + j], y = R.y0 + j * PASSO
    if (y > piano + .95) { if (t !== 'muratura') return { no: `${t ?? 'vuoto'} a ${y.toFixed(1)}` }; min = Math.min(min, d); max = Math.max(max, d) } else if (d > .3) return { no: `qualcosa davanti, ${d.toFixed(2)}` }
  }
  return max - min < .075 ? { d: max } : { no: `muro mosso ${(max - min).toFixed(2)}` }
}
if (process.argv[1].endsWith('muri-liberi.mjs')) for (const nome of Object.keys(VERI)) {
  if (nome === 'capanna' || process.argv[2] && !process.argv[2].split(',').some((q) => nome.startsWith(q))) continue
  const E = costruisci({ tipo: 'rifugio', nome }), B = bassi(E.maglie), T = E.terra.muri.filter((m) => m.terrazza); console.log(`\n${nome}`)
  for (const m of E.terra.muri.filter((m) => !m.terrazza && Math.max(m.w, m.d) > 1.2)) for (const [k, g, L, f] of [['f', 0, m.w, m.d], ['d', Math.PI / 2, m.d, m.w], ['r', Math.PI, m.w, m.d], ['s', -Math.PI / 2, m.d, m.w]]) {
    const n = m.g + g, x = m.x + Math.sin(n) * f, z = m.z + Math.cos(n) * f, R = rilievo(B, { x, z, n, da: -L, a: L }); let da = null, S = []
    const chiudi = (u) => { if (da) { S.push([da[0], u, da[1], da[2]]); da = null } }
    for (let u = -L + LARGO / 2; u <= L - LARGO / 2 + .001; u += .1) {
      const px = x + Math.cos(n) * u + Math.sin(n), pz = z - Math.sin(n) * u + Math.cos(n), su = T.find((t) => { const a = px - t.x, b = pz - t.z, c = Math.cos(t.g), s = Math.sin(t.g); return Math.abs(a * c - b * s) < t.w && Math.abs(a * s + b * c) < t.d }), piano = su ? .57 : .1, q = ciSta(R, u, piano)
      if (q.d === undefined) chiudi(u - .1); else if (!da) da = [u, piano, q.d]; else if (da[1] !== piano) { chiudi(u - .1); da = [u, piano, q.d] }
    } chiudi(L - LARGO / 2)
    for (const [a, b, piano, d] of S) { const u = (a + b) / 2; console.log(`  muro ${m.x.toFixed(1)},${m.z.toFixed(1)} ${k}: libero ${(b - a + LARGO).toFixed(1)} m  centro [${(x + Math.cos(n) * u + Math.sin(n) * d).toFixed(2)}, ${(z - Math.sin(n) * u + Math.cos(n) * d).toFixed(2)}, ${n.toFixed(3)}] piano ${piano}`) }
  }
}
