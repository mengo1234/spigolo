// Gli elenchi corti di un pezzo di chi scia: solo conti, li fa tu-leggero.worker.js fuori dal filo del gioco (e le prove in Node).
// d: { I indici, n vertici, P posizioni in metri, Q normali, stoffa: ha etichette e scritte a filo, U posto sulla stoffa, M: [altre forme, in metri di scarto da P] }: sci che si flette, scaldacollo che scende. Un elenco vale solo se va bene per tutte.
import { MeshoptSimplifier as S } from 'three/examples/jsm/libs/meshopt_simplifier.module.js'
import { FASCE_MM, ordina } from './ordine-triangoli.js'
/** Etichette, scritte, molle: pezzettini quasi a filo di un altro. Se la superficie sotto si muove di un millimetro li mangia. Loro e i punti lì sotto restano fermi: 1 = non si tocca. */
export function fermi(I, n, P, filo = .003, attorno = .008) {
  const p = Int32Array.from({ length: n }, (_, i) => i), f = (i) => { while (p[i] !== i) i = p[i] = p[p[i]]; return i }, K = new Map(), F = new Uint8Array(n), C = .012, cella = (x, y, z) => (Math.floor(x / C) + 512) * 1048576 + (Math.floor(y / C) + 512) * 1024 + Math.floor(z / C) + 512
  for (let i = 0; i < n; i++) { const k = `${Math.round(P[i * 3] * 2e4)},${Math.round(P[i * 3 + 1] * 2e4)},${Math.round(P[i * 3 + 2] * 2e4)}`, j = K.get(k); if (j === undefined) K.set(k, i); else p[f(i)] = f(j) } for (let i = 0; i < I.length; i += 3) { p[f(I[i])] = f(I[i + 1]); p[f(I[i + 1])] = f(I[i + 2]) }
  const T = new Map(), D = new Map(); for (let i = 0; i < I.length; i += 3) { const k = f(I[i]); T.set(k, (T.get(k) ?? 0) + 1) } if (T.size < 2) return F
  // le superfici, a cellette
  for (let i = 0; i < I.length; i += 3) { const v = [I[i] * 3, I[i + 1] * 3, I[i + 2] * 3], a = [0, 1, 2].map((c) => Math.floor(Math.min(P[v[0] + c], P[v[1] + c], P[v[2] + c]) / C)), b = [0, 1, 2].map((c) => Math.floor(Math.max(P[v[0] + c], P[v[1] + c], P[v[2] + c]) / C)); if ((b[0] - a[0] + 1) * (b[1] - a[1] + 1) * (b[2] - a[2] + 1) > 400) continue; for (let x = a[0]; x <= b[0]; x++) for (let y = a[1]; y <= b[1]; y++) for (let z = a[2]; z <= b[2]; z++) { const k = (x + 512) * 1048576 + (y + 512) * 1024 + z + 512, l = D.get(k); if (l) l.push(i); else D.set(k, [i]) } }
  const piano = (o, i) => { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], wx = P[o] - P[a], wy = P[o + 1] - P[a + 1], wz = P[o + 2] - P[a + 2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l2 = nx * nx + ny * ny + nz * nz; if (l2 < 1e-24) return 9; const s = ((wy * vz - wz * vy) * nx + (wz * vx - wx * vz) * ny + (wx * vy - wy * vx) * nz) / l2, t = ((uy * wz - uz * wy) * nx + (uz * wx - ux * wz) * ny + (ux * wy - uy * wx) * nz) / l2; return s < -.05 || t < -.05 || s + t > 1.05 ? 9 : Math.abs(wx * nx + wy * ny + wz * nz) / Math.sqrt(l2) }
  const M = new Map(); for (let i = 0; i < n; i++) { const k = f(i); if ((T.get(k) ?? 1e9) <= 600) (M.get(k) ?? M.set(k, []).get(k)).push(i) }
  const G = new Map(); for (let i = 0; i < n; i++) { const k = cella(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]), l = G.get(k); if (l) l.push(i); else G.set(k, [i]) }
  for (const [k, v] of M) { let vicini = 0; for (const i of v) { const o = i * 3; for (const t of D.get(cella(P[o], P[o + 1], P[o + 2])) ?? []) if (f(I[t]) !== k && piano(o, t) < filo) { vicini++; break } } if (vicini < v.length * .5) continue
    for (const i of v) { F[i] = 1; const o = i * 3; for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) for (const j of G.get(cella(P[o] + x * C, P[o + 1] + y * C, P[o + 2] + z * C)) ?? []) if (!F[j] && Math.hypot(P[j * 3] - P[o], P[j * 3 + 1] - P[o + 1], P[j * 3 + 2] - P[o + 2]) < attorno) F[j] = 1 } }
  return F
}
export async function elenchi({ I, n, P, Q, U, M = [], stoffa = false }) {
  await S.ready; const scala = S.getScale(P, 3) || 1, k = 5 + M.length * 3, A = new Float32Array(n * k), L = stoffa ? fermi(I, n, P) : null /* sugli attacchi degli sci fermerebbe quasi tutto */, N = stoffa ? .9 : .3 /* con .3 una piega della manica se ne andava di colpo */, pesi = [N, N, N, .5, .5, ...M.flatMap(() => [1, 1, 1])], ombra = pesi.map((x, i) => (i < 5 ? 0 : x))
  for (let i = 0; i < n; i++) { const o = i * k; if (Q) for (let c = 0; c < 3; c++) A[o + c] = Q[i * 3 + c]; if (U) { A[o + 3] = U[i * 2]; A[o + 4] = U[i * 2 + 1] } M.forEach((m, j) => { for (let c = 0; c < 3; c++) A[o + 5 + j * 3 + c] = m[i * 3 + c] / scala }) }
  const pieno = ordina(I, 0, I.length, n), T = [pieno]; let ora = Uint32Array.from(pieno)
  const corto = (da, w, mm) => { const [r] = S.simplifyWithAttributes(da, P, 3, A, k, w, w === pesi ? L : null, 0, mm / 1000 / scala, []); return r.length < da.length ? Uint32Array.from(ordina(r, 0, r.length, n)) : da }
  for (const mm of FASCE_MM) T.push(ora = corto(Uint32Array.from(pieno), pesi, mm)); T.push(corto(ora, ombra, 2.5))
  const F = [], tutti = new (n > 65535 ? Uint32Array : Uint16Array)(T.reduce((s, x) => s + x.length, 0)); let o = 0
  T.forEach((x, i) => { tutti.set(x, o); F.push([o, x.length, i ? FASCE_MM[i - 1] ?? Infinity : 0]); o += x.length }); return { tutti, F }
}
