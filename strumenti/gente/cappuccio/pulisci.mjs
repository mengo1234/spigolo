// La tela uscita dalla simulazione diventa un guscio che si può disegnare: niente strati che si attraversano e posto per lo spessore. Usato da cappuccio.mjs.
const sot = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], pun = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cro = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], lun = (a) => Math.hypot(a[0], a[1], a[2])
/** Le coppie lato–triangolo che si attraversano in una maglia, con un filo di margine: P = punti, I = indici. */
export function incroci(P, I, L = .03) {
  const G = new Map(), C = (x) => Math.floor(x / L), ch = (a, b, c) => (a + 50) + 128 * ((b + 50) + 256 * (c + 50)), T = I.length / 3
  for (let t = 0; t < T; t++) { const q = [0, 1, 2].map((k) => P[I[t * 3 + k]]), lo = [0, 1, 2].map((a) => C(Math.min(q[0][a], q[1][a], q[2][a]))), hi = [0, 1, 2].map((a) => C(Math.max(q[0][a], q[1][a], q[2][a]))); for (let a = lo[0]; a <= hi[0]; a++) for (let b = lo[1]; b <= hi[1]; b++) for (let c = lo[2]; c <= hi[2]; c++) { const k = ch(a, b, c); G.has(k) ? G.get(k).push(t) : G.set(k, [t]) } }
  const fatti = new Set(), esce = []
  for (let i = 0; i < I.length; i += 3) for (let k = 0; k < 3; k++) {
    const u = I[i + k], v = I[i + (k + 1) % 3], id = Math.min(u, v) * P.length + Math.max(u, v); if (fatti.has(id)) continue; fatti.add(id)
    const A = P[u], B = P[v], d = sot(B, A), visti = new Set(), lo = [0, 1, 2].map((a) => C(Math.min(A[a], B[a]))), hi = [0, 1, 2].map((a) => C(Math.max(A[a], B[a])))
    for (let a = lo[0]; a <= hi[0]; a++) for (let b = lo[1]; b <= hi[1]; b++) for (let c = lo[2]; c <= hi[2]; c++) for (const t of G.get(ch(a, b, c)) ?? []) {
      if (visti.has(t)) continue; visti.add(t); const x = I[t * 3], y = I[t * 3 + 1], z = I[t * 3 + 2]; if (x === u || x === v || y === u || y === v || z === u || z === v) continue
      const e1 = sot(P[y], P[x]), e2 = sot(P[z], P[x]), h = cro(d, e2), de = pun(e1, h); if (Math.abs(de) < 1e-13) { /* sullo stesso piano, uno sull'altro: il conto è un caso, meglio scostarli */ if ([0, 1, 2].every((q) => Math.min(A[q], B[q]) <= Math.max(P[x][q], P[y][q], P[z][q]) && Math.max(A[q], B[q]) >= Math.min(P[x][q], P[y][q], P[z][q]))) esce.push([u, v, t]); continue } const s = sot(A, P[x]), uu = pun(s, h) / de; if (uu < -.003 || uu > 1.003) continue; const q = cro(s, e1), vv = pun(d, q) / de; if (vv < -.003 || uu + vv > 1.003) continue; const w = pun(e2, q) / de; if (w > -.003 && w < 1.003) esce.push([u, v, t]) } }
  for (let t = 0; t < T; t++) if (lun(cro(sot(P[I[t * 3 + 1]], P[I[t * 3]]), sot(P[I[t * 3 + 2]], P[I[t * 3]]))) < 1.3e-8) esce.push([I[t * 3], I[t * 3 + 1], t]) // schiacciati in una riga
  return esce
}
/** Il punto di un triangolo più vicino a p, coi suoi pesi. */
function vicino(p, a, b, c) {
  const ab = sot(b, a), ac = sot(c, a), ap = sot(p, a), d1 = pun(ab, ap), d2 = pun(ac, ap); if (d1 <= 0 && d2 <= 0) return [1, 0, 0]; const bp = sot(p, b), d3 = pun(ab, bp), d4 = pun(ac, bp); if (d3 >= 0 && d4 <= d3) return [0, 1, 0]
  const vc = d1 * d4 - d3 * d2; if (vc <= 0 && d1 >= 0 && d3 <= 0) { const v = d1 / (d1 - d3); return [1 - v, v, 0] } const cp = sot(p, c), d5 = pun(ab, cp), d6 = pun(ac, cp); if (d6 >= 0 && d5 <= d6) return [0, 0, 1]
  const vb = d5 * d2 - d1 * d6; if (vb <= 0 && d2 >= 0 && d6 <= 0) { const w = d2 / (d2 - d6); return [1 - w, 0, w] } const va = d3 * d6 - d5 * d4; if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const w = (d4 - d3) / (d4 - d3 + d5 - d6); return [0, 1 - w, w] } const n = 1 / (va + vb + vc); return [1 - vb * n - vc * n, vb * n, vc * n]
}
export const maglia = (m, n) => { const I = []; for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) { const a = j * (m + 1) + i, b = a + 1, c = a + m + 1, d = c + 1; I.push(a, c, b, b, c, d) } return I }
/** Spiana dove si attraversa e allarga dove due strati sono più vicini di `luce`. m, n = maglie della griglia; il bordo cucito (i = 0, i = m, j = n) non si muove. */
export function pulisci(P, m, n, luce, taglio, giri = 250) { // taglio = la stessa griglia stesa: due punti vicini sul taglio non sono due strati
  const presso = (a, b) => { const p = taglio[a], q = taglio[b]; return (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2 < (luce * 2.4) ** 2 }
  P = P.map((p) => [...p]); const W = m + 1, I = maglia(m, n), fermo = (k) => k % W === 0 || k % W === m || (k / W | 0) === n, vic = (k) => { const i = k % W, j = k / W | 0, L = []; if (i) L.push(k - 1); if (i < m) L.push(k + 1); if (j) L.push(k - W); if (j < n) L.push(k + W); return L }
  let g = 0, quanti = 0
  for (; g < giri; g++) {
    const X = incroci(P, I); quanti = X.length; const peso = new Map()
    for (const [u, v, t] of X) for (const k of [u, v, I[t * 3], I[t * 3 + 1], I[t * 3 + 2]]) { peso.set(k, 1); for (const h of vic(k)) if (!peso.has(h)) peso.set(h, .5) }
    // una piega più stretta della maglia non tiene lo spessore: si arrotonda
    const nf = []; for (let t = 0; t < I.length; t += 3) { const c = cro(sot(P[I[t + 1]], P[I[t]]), sot(P[I[t + 2]], P[I[t]])), l = lun(c) || 1; nf.push([c[0] / l, c[1] / l, c[2] / l]) }
    let secche = 0; for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) { const q = (j * m + i) * 2, a = j * W + i, L = [[q, q + 1, a + 1, a + W]]; if (i < m - 1) L.push([q + 1, q + 2, a + 1, a + W + 1]); if (j < n - 1) L.push([q + 1, q + 2 * m, a + W, a + W + 1]); for (const [x, y, u, v] of L) if (pun(nf[x], nf[y]) < (g < 40 ? .25 : 0)) { secche++; for (const k of [u, v]) { peso.set(k, Math.max(peso.get(k) ?? 0, .8)); for (const h of vic(k)) if (!peso.has(h)) peso.set(h, .3) } } }
    if (peso.size) { const R = P.map((p) => [...p]); for (const [k, w] of peso) { if (fermo(k) && g < 25) continue; const V = fermo(k) ? vic(k).filter(fermo) : vic(k); /* se gli incroci restano, cede anche la cucitura: è nascosta nel colletto */ for (let a = 0; a < 3; a++) P[k][a] += w * .6 * (V.reduce((s, h) => s + R[h][a], 0) / V.length - R[k][a]) } if (X.length && g % 4) { if (process.env.PARLA && g % 10 === 0) console.log(g, 'incroci', X.length, 'secche', secche); continue } }
    // due strati troppo vicini si scostano, ognuno la sua metà
    let mossi = 0, max = 0; const L = .035, G = new Map(), C = (x) => Math.floor(x / L), ch = (a, b, c) => (a + 50) + 128 * ((b + 50) + 256 * (c + 50)); for (let t = 0; t < I.length / 3; t++) { const q = [0, 1, 2].map((k) => P[I[t * 3 + k]]), lo = [0, 1, 2].map((a) => C(Math.min(q[0][a], q[1][a], q[2][a]) - luce)), hi = [0, 1, 2].map((a) => C(Math.max(q[0][a], q[1][a], q[2][a]) + luce)); for (let a = lo[0]; a <= hi[0]; a++) for (let b = lo[1]; b <= hi[1]; b++) for (let c = lo[2]; c <= hi[2]; c++) { const k = ch(a, b, c); G.has(k) ? G.get(k).push(t) : G.set(k, [t]) } }
    const D = P.map(() => [0, 0, 0, 0])
    for (let k = 0; k < P.length; k++) { const i = k % W, j = k / W | 0; for (const t of G.get(ch(C(P[k][0]), C(P[k][1]), C(P[k][2]))) ?? []) { const q = [I[t * 3], I[t * 3 + 1], I[t * 3 + 2]]; if (q.some((h) => Math.abs(h % W - i) < 3 && Math.abs((h / W | 0) - j) < 3 || presso(h, k))) continue; const w = vicino(P[k], P[q[0]], P[q[1]], P[q[2]]), c = [0, 1, 2].map((a) => w[0] * P[q[0]][a] + w[1] * P[q[1]][a] + w[2] * P[q[2]][a]), d = sot(P[k], c), l = lun(d); if (l >= luce || l < 1e-7) continue; mossi++; max = Math.max(max, luce - l); const f = (luce - l) / l * .5; for (let a = 0; a < 3; a++) { D[k][a] += d[a] * f; for (let e = 0; e < 3; e++) D[q[e]][a] -= d[a] * f * w[e] } D[k][3]++; for (let e = 0; e < 3; e++) D[q[e]][3] += w[e] } }
    for (let k = 0; k < P.length; k++) if (D[k][3] && !fermo(k)) for (let a = 0; a < 3; a++) P[k][a] += D[k][a] / Math.max(1, D[k][3])
    if (process.env.PARLA && g % 10 === 0) console.log(g, 'incroci', X.length, 'secche', secche, 'vicini', mossi, (max * 1000).toFixed(2))
    if (!X.length && (g > 70 || !secche && max < luce * .15)) break
  }
  return { P, giri: g, incroci: incroci(P, I).length }
}
/** Il ferro da stiro: toglie i denti di un punto solo e lascia le pieghe. */
export function stira(P, m, n, giri, f = .4) { const W = m + 1; for (let g = 0; g < giri * 2; g++) { const R = P.map((p) => [...p]), q = g % 2 ? -f * 1.04 : f; for (let j = 0; j < n; j++) for (let i = 1; i < m; i++) { const k = j * W + i, V = j ? [k - 1, k + 1, k - W, k + W] : [k - 1, k + 1]; for (let a = 0; a < 3; a++) P[k][a] = R[k][a] + q * (V.reduce((s, h) => s + R[h][a], 0) / V.length - R[k][a]) } } return P }
/** Lo stesso sul guscio finito: dove fuori e fodera si toccano la tela si assottiglia e si spiana ancora un filo, finché non si attraversa più niente. */
export function stringi(P, m, n, fai, giri = 120, forza = .45) {
  P = P.map((p) => [...p]); const W = m + 1, F = new Float64Array(P.length).fill(1), vic = (k) => { const i = k % W, j = k / W | 0, L = []; if (i) L.push(k - 1); if (i < m) L.push(k + 1); if (j) L.push(k - W); if (j < n) L.push(k + W); return L }
  let quanti = 0, g = 0, meglio = null; for (; g < giri; g++) {
    const s = fai(P, F), X = incroci(s.V, s.I); quanti = X.length; if (!meglio || quanti < meglio.incroci) meglio = { P: P.map((p) => [...p]), F: F.slice(), incroci: quanti }; if (!quanti) break; const chi = new Map(); for (const [u, v, t] of X) for (const q of [u, v, s.I[t * 3], s.I[t * 3 + 1], s.I[t * 3 + 2]]) { const k = s.K[q]; chi.set(k, 1); for (const h of vic(k)) if (!chi.has(h)) chi.set(h, .4) }
    if (g > 120) for (const k of [...chi.keys()]) for (const h of vic(k)) if (!chi.has(h)) chi.set(h, .4) // un nodo che non si scioglie: si tende più largo
    const R = P.map((p) => [...p]); for (const [k, w] of chi) { F[k] = Math.max(g > 60 ? .12 : .4, F[k] * (1 - .12 * w)); const bordo = k % W === 0 || k % W === m || (k / W | 0) === n, V = bordo && g < 15 ? vic(k).filter((h) => h % W === 0 || h % W === m || (h / W | 0) === n) : vic(k); for (let a = 0; a < 3; a++) P[k][a] += w * forza * (V.reduce((s, h) => s + R[h][a], 0) / V.length - R[k][a]) }
  }
  return { ...meglio, giri: g }
}
/** Per i dettagli lontani, con poche maglie: prima si distendono le grinze più strette della maglia. */
export function piana(P, m, n, giri) { P = P.map((p) => [...p]); const W = m + 1; for (let g = 0; g < giri; g++) { const R = P.map((p) => [...p]); for (let j = 0; j < n; j++) for (let i = 1; i < m; i++) { const k = j * W + i, V = j ? [k - 1, k + 1, k - W, k + W] : [k - 1, k + 1]; for (let a = 0; a < 3; a++) P[k][a] += .5 * (V.reduce((s, h) => s + R[h][a], 0) / V.length - R[k][a]) } } return P }
/** I dettagli lontani, con poche maglie: lisciarli li farebbe crollare. Si spostano a piccoli tentativi solo i punti che si attraversano; ogni millimetro lontano dalla forma vera costa. */
export function scuoti(P0, m, n, fai, prove, L, fermi = new Set(), seme = 7, scatola = null) { // fermi: gli estremi della sagoma
  const caso = () => { seme = (seme * 1664525 + 1013904223) >>> 0; return seme / 4294967296 }, dado = () => caso() + caso() + caso() - 1.5
  const P = P0.map((p) => [...p]), F = new Float64Array(P.length).fill(1), W = m + 1, via = P.map(() => 0), misura = () => { const s = fai(P, F), X = incroci(s.V, s.I, L), chi = new Set(); for (const [u, v, t] of X) for (const q of [u, v, s.I[t * 3], s.I[t * 3 + 1], s.I[t * 3 + 2]]) chi.add(s.K[q]); const liberi = [...chi].filter((k) => !fermi.has(k)); if (X.length && !liberi.length) for (const k of chi) for (const h of [k - 1, k + 1, k - W, k + W]) if (h >= 0 && h < P.length && !fermi.has(h)) liberi.push(h); return [X.length, liberi] }
  let [quanti, chi] = misura(), costo = quanti, meglio = null, g = 0
  const tieni = () => { const c = quanti * 1e3 + via.reduce((a, b) => a + b, 0); if (!meglio || c < meglio.c) meglio = { c, P: P.map((p) => [...p]), F: F.slice(), incroci: quanti } }; tieni()
  for (; g < prove && quanti; g++) {
    const caldo = .8 * (1 - g / prove) ** 2 + .02, k = chi[caso() * chi.length | 0], vecchio = [...P[k]], fv = F[k], vv = via[k], passo = .004 + .022 * caso() * caso() * (caldo + .3)
    for (let a = 0; a < 3; a++) { P[k][a] += dado() * passo; if (scatola) P[k][a] = Math.min(scatola[a][1], Math.max(scatola[a][0], P[k][a])) } /* mai fuori dalla sagoma del dettaglio pieno */ if (caso() < .3) F[k] = Math.max(.4, Math.min(1, F[k] + dado() * .4))
    via[k] = Math.hypot(P[k][0] - P0[k][0], P[k][1] - P0[k][1], P[k][2] - P0[k][2]) / .012; via[k] *= via[k]
    const [q, c] = misura(), nuovo = costo - vv * .4 + via[k] * .4 + (q - quanti)
    if (nuovo <= costo || caso() < Math.exp((costo - nuovo) / caldo)) { costo = nuovo; quanti = q; chi = c; tieni() } else { P[k] = vecchio; F[k] = fv; via[k] = vv }
  }
  return { ...meglio, giri: g }
}
