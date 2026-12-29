// Prende la giacca del gioco e ne fa la tela da simulare: liscia, tagliata dritta, aperta in fondo, al collo e ai polsi. Tiene da parte il risultato.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { gunzipSync, gzipSync } from 'node:zlib'
import { tela, snodi, scala, zainoVicino } from './scena.mjs'
import { cercatore, forbici, liscia, pulisci, ricuci, taglio } from './maglia.mjs'
const BR = [6, 7, 8, 10, 11, 12], braccio = (p) => p.reduce((s, [o, w]) => s + (BR.includes(o) ? w : 0), 0)
/** Dove si è lungo il braccio: t dalla spalla sull'omero, u dal gomito sull'avambraccio (metri a riposo). */
export function lungo(x, y, z) { const l = x > 0 ? 'L' : 'R', { S, E, H, k, h } = snodi[l], p = [x, y, z], d = (a, v) => (p[0] - a.x) * v.x + (p[1] - a.y) * v.y + (p[2] - a.z) * v.z; return { l, t: d(S, k), u: d(E, h), k, h } }
export function giacca(L = .014, { manica = 1.045, busto = 1.03 } = {}) {
  const file = `strumenti/sarto-nedo/forme/tela-${Math.round(L * 1000)}.json.gz`, t = tela(); let Q
  if (existsSync(file)) Q = JSON.parse(gunzipSync(readFileSync(file))); else {
    let F = pulisci(t.F, t.pos.length / 3), P = liscia(taglio(liscia(t.pos, F, 60), (i) => braccio(t.pesi[i])), F, 25)
    // i pesi per punto servono anche dopo i tagli: si cercano sulla tela liscia intera
    let c = forbici(P, F, (x, y, z) => { const q = lungo(x, y, z); return Math.min(y - .843, 1.512 - y, Math.abs(x) > .36 ? .228 - q.u : 1) }); F = pulisci(c.F, c.pos.length / 3); const R = ricuci(c.pos, F, L), cerca = cercatore(P, t.F), pesi = []
    for (let i = 0; i < R.pos.length / 3; i++) { const h = cerca(R.pos[i * 3], R.pos[i * 3 + 1], R.pos[i * 3 + 2]), w = new Map(); t.F[h.f].forEach((v, j) => { for (const [o, a] of t.pesi[v]) if (a) w.set(o, (w.get(o) ?? 0) + a * [h.u, h.v, h.w][j]) }); const tot = [...w.values()].reduce((a, b) => a + b, 0); pesi.push([...w].map(([o, a]) => [o, a / tot])) }
    const v = (A, k) => Array.from(A, (x) => +x.toFixed(k)); Q = { pos: v(R.pos, 5), F: R.F, pesi: pesi.map((p) => p.map(([o, a]) => [o, +a.toFixed(4)])), liscia: v(P, 5) }; writeFileSync(file, gzipSync(JSON.stringify(Q))) }
  const n = Q.pos.length / 3, rip = new Float32Array(n * 3), fermi = new Uint8Array(n)
  for (let i = 0; i < n; i++) { const [x, y, z] = [0, 1, 2].map((k) => Q.pos[i * 3 + k]), q = lungo(x, y, z), b = braccio(Q.pesi[i]), du = Math.max(0, q.u) * (manica - 1), dt = Math.max(0, Math.min(q.t, .285)) * (manica - 1); rip[i * 3] = (x + b * (q.k.x * dt + q.h.x * du)) * scala; rip[i * 3 + 1] = (y + b * (q.k.y * dt + q.h.y * du) - (1 - b) * Math.max(0, 1.30 - y) * (busto - 1)) * scala; rip[i * 3 + 2] = (z + b * (q.k.z * dt + q.h.z * du)) * scala
    if (y > 1.478 || b < .06 && zainoVicino(x, y, z) < .014 || Math.abs(x) > .36 && q.u > .212) fermi[i] = 1 }
  return { ...Q, n, rip, fermi, tela: t }
}
