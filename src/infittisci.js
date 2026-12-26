// Spalle e maniche senza spigoli: la maglia della tuta lì ha triangoli grandi, e da vicino il colmo della spalla faceva un angolo.
// Una volta sola, quando la tuta si carica: si liscia la spalla, poi si dividono i lati lunghi mettendo il punto nuovo sulla superficie
// curva (come fa la tassellazione di Phong), non sulla corda. I doppioni lungo le cuciture restano attaccati: si decide per posizione.
import { BufferAttribute, Vector3 } from 'three'

const BRACCIA = new Set([5, 6, 7, 9, 10, 11]) // clavicola, braccio, avambraccio: l'ordine delle ossa di tuta.json

/** g: la geometria della tuta. perni: i centri delle due spalle a riposo; raggio: dove lisciare; lato: il lato più lungo ammesso (m). */
const SPALLE = [-1, 1].map((l) => new Vector3(l * 0.21, 1.428, -0.025)) // i perni della tuta di tuta.json, a riposo
export function infittisci(g, { perni = SPALLE, raggio = 0.13, lato = 0.0115, giri = 2 } = {}) {
  const A = Object.fromEntries(Object.entries(g.attributes).map(([n, a]) => [n, { n: a.itemSize, v: Array.from(a.array), T: a.array.constructor, pieno: a.normalized }])); let I = Array.from(g.index.array)
  const P = A.position.v, quanti = () => P.length / 3, chi = [], posti = new Map(), nodo = (i) => { const k = `${Math.round(P[i * 3] * 2e4)},${Math.round(P[i * 3 + 1] * 2e4)},${Math.round(P[i * 3 + 2] * 2e4)}`; let q = posti.get(k); if (q === undefined) posti.set(k, q = posti.size); return q }
  const braccio = (i) => { let s = 0; for (let k = 0; k < 4; k++) if (BRACCIA.has(A.skinIndex.v[i * 4 + k])) s += A.skinWeight.v[i * 4 + k]; return s }
  for (let i = 0; i < quanti(); i++) chi.push(nodo(i))
  const giacca = (i) => A.disegno.v[i * 4 + 3] > 0.5 && A.disegno.v[i * 4 + 3] < 1.5
  // 1. la spalla: qualche giro di liscio, più forte sul colmo
  const vicini = Array.from({ length: posti.size }, () => new Set()), forza = new Float32Array(posti.size), M = new Float32Array(posti.size * 3)
  for (let i = 0; i < quanti(); i++) { const c = chi[i]; for (let k = 0; k < 3; k++) M[c * 3 + k] = P[i * 3 + k]; if (giacca(i)) for (const q of perni) { const d = Math.hypot(P[i * 3] - q.x, P[i * 3 + 1] - q.y, P[i * 3 + 2] - q.z), f = Math.max(0, 1 - d / raggio); forza[c] = Math.max(forza[c], Math.min(1, f * 1.8)) } }
  for (let t = 0; t < I.length; t += 3) for (let k = 0; k < 3; k++) { const a = chi[I[t + k]], b = chi[I[t + (k + 1) % 3]]; vicini[a].add(b); vicini[b].add(a) }
  for (let giro = 0; giro < 8; giro++) for (const u of [0.5, -0.47]) { const D = new Float32Array(M.length); vicini.forEach((V, c) => { if (!forza[c] || !V.size) return; for (let k = 0; k < 3; k++) { let s = 0; for (const v of V) s += M[v * 3 + k]; D[c * 3 + k] = (s / V.size - M[c * 3 + k]) * u * forza[c] } }); for (let k = 0; k < M.length; k++) M[k] += D[k] }
  for (let i = 0; i < quanti(); i++) for (let k = 0; k < 3; k++) P[i * 3 + k] = M[chi[i] * 3 + k]
  // 2. le normali per posizione: servono a curvare, e sulla spalla lisciata sostituiscono le vecchie
  const N = new Float32Array(posti.size * 3), a = new Vector3(), b = new Vector3(), c = new Vector3()
  for (let t = 0; t < I.length; t += 3) { a.fromArray(P, I[t] * 3); b.fromArray(P, I[t + 1] * 3).sub(a); c.fromArray(P, I[t + 2] * 3).sub(a); b.cross(c); for (let k = 0; k < 3; k++) { const q = chi[I[t + k]] * 3; N[q] += b.x; N[q + 1] += b.y; N[q + 2] += b.z } }
  for (let q = 0; q < N.length; q += 3) { const l = Math.hypot(N[q], N[q + 1], N[q + 2]) || 1; N[q] /= l; N[q + 1] /= l; N[q + 2] /= l }
  const W = A.normal.v; for (let i = 0; i < quanti(); i++) { const f = forza[chi[i]]; if (f <= 0) continue; const q = chi[i] * 3; a.fromArray(W, i * 3); b.set(N[q], N[q + 1], N[q + 2]); if (a.dot(b) < 0) b.negate(); a.lerp(b, Math.min(1, f * 1.5)).normalize().toArray(W, i * 3) }
  const nn = Array.from({ length: quanti() }, (_, i) => { const q = chi[i] * 3; return [N[q], N[q + 1], N[q + 2]] })
  // 3. i lati lunghi si dividono
  for (let giro = 0; giro < giri; giro++) {
    const mezzi = new Map(), lungo = (i, j) => giacca(i) && giacca(j) && (braccio(i) > 0.12 || braccio(j) > 0.12) && Math.hypot(P[i * 3] - P[j * 3], P[i * 3 + 1] - P[j * 3 + 1], P[i * 3 + 2] - P[j * 3 + 2]) > lato
    const mezzo = (i, j) => {
      if (!lungo(i, j)) return -1; const k = i < j ? i * 1e6 + j : j * 1e6 + i; let m = mezzi.get(k); if (m !== undefined) return m; m = quanti(); mezzi.set(k, m)
      const pi = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], pj = [P[j * 3], P[j * 3 + 1], P[j * 3 + 2]], h = pi.map((x, q) => (x + pj[q]) / 2), piano = (p, n) => { const d = (h[0] - p[0]) * n[0] + (h[1] - p[1]) * n[1] + (h[2] - p[2]) * n[2]; return h.map((x, q) => x - n[q] * d) }, ni = nn[i], nj = nn[j], A1 = piano(pi, ni), A2 = piano(pj, nj), liscio = ni[0] * nj[0] + ni[1] * nj[1] + ni[2] * nj[2] > 0.35 ? 0.7 : 0
      for (const [nome, q] of Object.entries(A)) {
        if (nome === 'position') for (let x = 0; x < 3; x++) q.v.push(h[x] + ((A1[x] + A2[x]) / 2 - h[x]) * liscio)
        else if (nome === 'skinIndex' || nome === 'skinWeight') continue
        else { const r = []; for (let x = 0; x < q.n; x++) r.push((q.v[i * q.n + x] + q.v[j * q.n + x]) / 2); if (nome === 'normal') { const l = Math.hypot(...r) || 1; r.forEach((x, y) => { r[y] = x / l }) } q.v.push(...r) }
      }
      const w = new Map(); for (const v of [i, j]) for (let x = 0; x < 4; x++) { const o = A.skinIndex.v[v * 4 + x], z = A.skinWeight.v[v * 4 + x]; if (z > 0) w.set(o, (w.get(o) ?? 0) + z / 2) }
      const L = [...w].sort((x, y) => y[1] - x[1] || x[0] - y[0]).slice(0, 4), tot = L.reduce((s, x) => s + x[1], 0) || 1; for (let x = 0; x < 4; x++) { A.skinIndex.v.push(L[x]?.[0] ?? 0); A.skinWeight.v.push((L[x]?.[1] ?? 0) / tot) }
      const n = ni.map((x, q) => x + nj[q]), l = Math.hypot(...n) || 1; nn.push(n.map((x) => x / l)); return m
    }
    const J = []
    for (let t = 0; t < I.length; t += 3) {
      const x = I[t], y = I[t + 1], z = I[t + 2], p = mezzo(x, y), q = mezzo(y, z), r = mezzo(z, x), n = (p >= 0) + (q >= 0) + (r >= 0)
      if (!n) J.push(x, y, z)
      else if (n === 3) J.push(x, p, r, p, y, q, r, q, z, p, q, r)
      else { const giro_ = [x, p, y, q, z, r].filter((v) => v >= 0), da = p >= 0 ? 1 : giro_.indexOf(q >= 0 ? q : r); for (let k = 1; k < giro_.length - 1; k++) { const u = giro_[da], v = giro_[(da + k) % giro_.length], w = giro_[(da + k + 1) % giro_.length]; J.push(u, v, w) } } // un ventaglio dal primo punto nuovo
    }
    I = J; if (!mezzi.size) break
  }
  for (const [n, q] of Object.entries(A)) g.setAttribute(n, new BufferAttribute(new q.T(q.v), q.n, q.pieno)); g.setIndex(new BufferAttribute(quanti() > 65535 ? new Uint32Array(I) : new Uint16Array(I), 1)); return g
}
