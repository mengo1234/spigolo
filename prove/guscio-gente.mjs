// node prove/guscio-gente.mjs — chi viaggia seduto si appoggia al guscio senza entrarci: la maglia vera della folla contro quella vera dei sedili.
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
const gancio = registerHooks({ load(url, c, poi) {
  const f = poi(url, c)
  if (url.endsWith('/folla.js')) return { ...f, source: f.source.toString().replace('banca ??= atlante().then', 'banca ??= Promise.resolve().then') }
  if (url.endsWith('/tavola-scena.js')) return { ...f, source: 'export const inTavolaAPiedi = null, siedi = null' }
  if (url.endsWith('/sciatore.js')) return { ...f, source: 'export const BRACCIA = null, posaIdeale = null' }
  return f
} })
const { folla } = await import('../src/folla.js'), { inCabina, seduti } = await import('../src/chi-sale.js'), { cabina, seggiola } = await import('../src/veicoli.js')
gancio.deregister()
const P = 0.01, N = 240, F = await folla(), mm = (x) => +(x * 1000).toFixed(0)
/** Fin dove arriva la superficie dei sedili guardata lungo un asse: per ogni cella la più vicina a chi siede. */
function campo(g, [a, b, c], segno, vale) {
  const q = g.index ? g.toNonIndexed() : g, A = q.attributes.position.array, M = new Float32Array(N * N).fill(NaN), T = [0, 3, 6]
  for (let i = 0; i < A.length; i += 9) {
    const t = T.map((k) => [A[i + k], A[i + k + 1], A[i + k + 2]]); if (!t.every(vale)) continue
    const [p, r, s] = t.map((v) => [v[a], v[b], v[c] * segno]), d = (r[1] - s[1]) * (p[0] - s[0]) + (s[0] - r[0]) * (p[1] - s[1]); if (Math.abs(d) < 1e-9) continue
    const da = (k) => Math.ceil((Math.min(p[k], r[k], s[k]) + (k ? 4 : 1.2) * 1) / P), al = (k) => Math.floor((Math.max(p[k], r[k], s[k]) + (k ? 4 : 1.2)) / P)
    for (let u = da(0); u <= al(0); u++) for (let w = da(1); w <= al(1); w++) { const x = u * P - 1.2, y = w * P - 4, l = ((r[1] - s[1]) * (x - s[0]) + (s[0] - r[0]) * (y - s[1])) / d, m = ((s[1] - p[1]) * (x - s[0]) + (p[0] - s[0]) * (y - s[1])) / d, n = 1 - l - m; if (l < -1e-6 || m < -1e-6 || n < -1e-6) continue; const h = l * p[2] + m * r[2] + n * s[2], k = u * N + w; if (!(M[k] <= h)) M[k] = h }
  }
  return (x, y) => M[Math.round((x + 1.2) / P) * N + Math.round((y + 4) / P)]
}
let male = 0; const dice = (chi, si, o) => { if (!si) male++; console.log(si ? 'ok ' : 'NO ', chi, o) }
const nero = cabina().nero, dorso = [1, -1].map((v) => campo(nero, [0, 1, 2], v, ([, y, z]) => z * v > 0.42 && y > -3.3 && y < -2.5))
for (const squadra of [2, 4]) {
  const g = inCabina(F, squadra), p = g.attributes.position, o = {}
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), v = z > 0 ? 1 : -1, chi = (v > 0 ? 'dietro ' : 'davanti ') + (x > -0.2 ? 'porta' : 'fondo'), q = o[chi] ??= { entra: 0, dove: null, aria: 9, x: [9, -9], larga: 0 }
    q.x = [Math.min(q.x[0], x), Math.max(q.x[1], x)]; if (y > -3.02 && y < -2.52) { const d = dorso[v > 0 ? 0 : 1](x, y); if (d === d) { const e = z * v - d; if (e > q.entra) { q.entra = e; q.dove = [x, y, z].map((k) => +k.toFixed(2)) } if (y > -2.85) q.aria = Math.min(q.aria, -e) } } }
  for (const [chi, q] of Object.entries(o)) dice(`cabina ${squadra} ${chi}`, q.entra < 0.03 && q.aria < 0.09, `entra ${mm(q.entra)} mm in ${q.dove} · aria ${mm(q.aria)} · largo ${q.x.map((k) => k.toFixed(2))}`)
}
for (const [nome, posti] of [['Malga Calice', 4], ['Saxner', 6], ['Enzian', 8]]) {
  const S = campo(seggiola(posti, nome).sedili, [0, 1, 2], -1, ([x, y]) => Math.abs(x) < 1.15 && y > -2.87 && y < -2), g = seduti(F, posti, 4), p = g.attributes.position; let entra = 0, dove, aria = 9
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (y < -2.84 || y > -2.3 || Math.abs(x) > 1.1) continue; const d = S(x, y); if (d === d) { const e = -z - d; if (e > entra) { entra = e; dove = [x, y, z].map((k) => +k.toFixed(2)) } aria = Math.min(aria, -e) } }
  dice(`${nome} ${posti}`, entra < 0.04, `entra ${mm(entra)} mm in ${dove} · aria ${mm(aria)}`)
}
assert.equal(male, 0, male + ' da guardare')
