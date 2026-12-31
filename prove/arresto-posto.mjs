// L'arresto fra ostacoli messi a caso: node prove/arresto-posto.mjs [quanti]. Nessuno dentro le cose, le manette solo quando lui è arrivato, la camera che vede.
import assert from 'node:assert/strict'
import { DIETRO, GUARDIA, PostoArresto, punto } from '../src/arresto-posto.js'
let seme = 7; const R = () => ((seme = (seme * 16807) % 2147483647) - 1) / 2147483646, fra = (a, b) => a + (b - a) * R()
const N = +process.argv[2] || 400, conti = { cubi: [0, 0, 0, 0], muro: [0, 0, 0, 0], libero: [0, 0, 0, 0] }; let dentroV = 0, dentroN = 0, t0 = Date.now(), scelta = 0, peggio = 0
for (let k = 0; k < N; k++) {
  const tipo = ['cubi', 'muro', 'libero'][k % 3], O = [], pende = fra(-0.25, 0.25), alt = (x, z) => x * pende
  if (tipo === 'cubi') for (let i = 0; i < 9; i++) { const x = fra(-6, 6), z = fra(-6, 6); if (Math.hypot(x, z) > 1.35) O.push([x, z, 1, 1]) }
  if (tipo === 'muro') { O.push([0, -1.9 - fra(0, 1), 3, 0.8]); if (R() < 0.5) O.push([2.1 + fra(0, 1.5), 3, 0.7, 6]) }
  const solido = (x, z) => O.some(([a, b, w, d]) => Math.abs(x - a) < w && Math.abs(z - b) < d), H = new PostoArresto({ altezza: alt, solido })
  const c = { x: 0, z: 0, r: fra(-3.1, 3.1) }, s0 = performance.now(), q = H.scegli(c, R() < 0.5 ? -1 : 1), ms = performance.now() - s0; scelta += ms; peggio = Math.max(peggio, ms)
  if (tipo === 'libero') assert.ok(q.x === 0 && q.z === 0 && q.r === c.r, 'al largo non deve cambiare niente')
  const nasce = () => { for (;;) { const a = fra(0, 6.28), r = fra(3, 8), u = { x: Math.sin(a) * r, z: Math.cos(a) * r, yaw: a + Math.PI, v: 2, curva: 0 }; if (H.sta(u.x, u.z, 0.35)) return u } }
  const A = nasce(), G = nasce(), [ax, az] = punto(q, -DIETRO, 0), [gx, gz] = punto(q, GUARDIA[0], GUARDIA[1] * q.lato), v = Math.atan2(Math.sin(q.r), -Math.cos(q.r)), C = conti[tipo]; let t = 0, salto = 0
  for (; t < 6.5; t += 1 / 60) {
    H.passo(1 / 60); const io = { x: q.x, z: q.z, r: 0.6 }; const p = [[A.x, A.z], [G.x, G.z]]
    H.cammina(A, ax, az, v, 1 / 60, [io, { x: G.x, z: G.z, r: 0.6 }], 9); H.cammina(G, gx, gz, v + 3, 1 / 60, [io, { x: A.x, z: A.z, r: 0.6 }], 7)
    for (const [i, u] of [A, G].entries()) { dentroN++; if (solido(u.x, u.z)) dentroV++; salto = Math.max(salto, Math.hypot(u.x - p[i][0], u.z - p[i][1]) * 60) }
    if (A.arrivato) break
  }
  assert.ok(salto < 9.6, `scatto ${salto}`); C[0]++; if (A.arrivato) C[1]++; for (const n of [0, 1, 2]) { const T = H.taglio(q, n, alt(q.x, q.z), R); if (T.k > 0.99) C[2]++; if (T.k < 0.55) C[3]++ }
}
for (const [n, [q, a, v, m]] of Object.entries(conti)) console.log(n.padEnd(7), `arresti ${q} · arrivato ${(100 * a / q).toFixed(1)}% · inquadrature libere ${(100 * v / q / 3).toFixed(1)}% · coperte ${(100 * m / q / 3).toFixed(1)}%`)
console.log(`carabinieri dentro le cose: ${dentroV} fotogrammi su ${dentroN} · scelta del posto ${(scelta / N).toFixed(1)} ms in media, ${peggio.toFixed(1)} la peggiore · ${((Date.now() - t0) / 1000).toFixed(1)} s`)
assert.equal(dentroV, 0); for (const [q, a, v] of Object.values(conti)) { assert.ok(a / q > 0.93, 'il carabiniere non arriva'); assert.ok(v / q / 3 > 0.9, 'inquadrature coperte') }
