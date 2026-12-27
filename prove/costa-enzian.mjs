// node prove/costa-enzian.mjs — stesso rilievo, ricucitura e strada della partita.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { Aperto, Piste } from '../src/aperto.js'
import { Paesaggio } from '../src/paesaggio.js'
import { posaRifugi, tracciati } from '../src/paese.js'
import { atletiPronti } from '../src/atleta.js'
import { costruisci } from '../src/officina-case.js'
import { CIGLIO, SALTO } from '../src/costa-enzian.js'

await atletiPronti.catch(e => { if (!e.message.includes('BASE_URL')) throw e })
const file = nome => readFileSync(new URL('../public/racines/' + nome, import.meta.url))
const M = JSON.parse(file('mappa.json')), J = JSON.parse(file('paesaggio.json'))
const q = new Float32Array(M.w * M.h), d = gunzipSync(file('rilievo.dat')), b = gunzipSync(file('paesaggio.dat'))
for (let j = 0; j < M.h; j++) for (let i = 0, s = 0; i < M.w; i++) {
  const k = j * M.w + i
  s = (s + d.readUInt16LE(k * 2)) & 65535
  q[k] = s / 10 + 500 - M.h0
}
const L = J.lontano.w, n = J.fine.w * J.fine.h, A = new Uint16Array(L * L)
for (let j = 0; j < L; j++) for (let i = 0, s = 0; i < L; i++) {
  const k = j * L + i
  s = (s + b.readUInt16LE((n + k) * 2)) & 65535
  A[k] = s + (j ? A[k - L] : 0)
}
const ap = Object.assign(Object.create(Aperto.prototype), { M, q, piste: new Piste(M.piste), _p: {}, mossa: { quanto: () => 0 } })
const paesaggio = ap.paesaggio = Object.assign(Object.create(Paesaggio.prototype), {
  ap, LW: L, L0: J.lontano.x0, LP: J.lontano.passo, lon: Float32Array.from(A, h => h + 500 - M.h0),
  x0: M.x0, z0: M.z0, w: J.fine.w, h: J.fine.h, p: J.fine.passo,
  res: new Int8Array(b.buffer, b.byteOffset, n), roc: new Uint8Array(b.buffer, b.byteOffset + n, n)
})
ap.impianti = M.impianti.map(d => {
  const ux = d.monte[0] - d.valle[0], uz = d.monte[1] - d.valle[1], L = Math.hypot(ux, uz)
  return { ...d, L, ux: ux / L, uz: uz / L }
})
ap.piazzaAnnessi(); posaRifugi(M.rifugi)
const e = M.rifugi.find(k => k.n === 'Enzianhütte')
const w = (x, z) => [e.p[0] + x * Math.cos(e.rot) + z * Math.sin(e.rot), e.p[1] - x * Math.sin(e.rot) + z * Math.cos(e.rot)]
const grezzo = ap.grezza(...w(-2, -5))
paesaggio.liscia(paesaggio.lon, L)
for (const _ of paesaggio.ricuci()) void _
ap.spiana()
const costa = ap.costaEnzian
assert.equal(typeof costa, 'function')
const misura = (x, z) => ap.altezza(...w(x, z))
function pendenza(da, a) {
  let massimo = 0
  for (let u = -10; u <= 10; u += 0.5) for (let v = da; v <= a; v += 0.5) {
    const dv = misura(u, v + 1) - misura(u, v - 1), du = misura(u + 1, v) - misura(u - 1, v)
    massimo = Math.max(massimo, Math.hypot(dv, du) / 2)
  }
  return Math.round(Math.atan(massimo) * 180 / Math.PI)
}
ap.costaEnzian = null
const prima = misura(0, 0), davanti = pendenza(12, 23), dietro = pendenza(-50, -12)
ap.costaEnzian = costa
assert.equal(misura(0, 0), prima)
const ora = pendenza(12, 23), retro = pendenza(-50, -12)
console.log('Quota DEM centro edificio', grezzo + M.h0, 'quota rifugio invariata', prima + M.h0, { davanti, ora, dietro, retro })
assert(ora < davanti && retro < dietro)
let controlli = 0
const intatto = (x, z) => { assert.equal(costa(x, z, 42), 42); controlli++ }
for (const { p, largo } of tracciati()) for (let j = 0; j < p.length; j++) {
  const [x, z] = p[j], [a, b] = p[j - 1] ?? p[j], [c, d] = p[j + 1] ?? p[j]
  const l = Math.hypot(c - a, d - b) || 1
  // Gli stessi cinque campioni usati da strade.js per alzare l'asfalto, più i cigli.
  for (const s of [-1, -0.95, -0.5, 0, 0.5, 0.95, 1]) intatto(x - largo / 2 * s * (d - b) / l, z + largo / 2 * s * (c - a) / l)
}
for (const p of M.piste) for (const punto of p.p) intatto(...punto)
for (const i of ap.impianti) { intatto(...i.monte); intatto(...i.valle); for (const a of i.annessi) intatto(a.x, a.z) }
for (const casa of ap.improntePaese) intatto(casa.x, casa.z)
for (const r of M.rifugi) if (r !== e) intatto(...r.p)
const modello = costruisci({ tipo: 'rifugio', nome: e.n })
for (const m of modello.maglie) assert(m.v.every(Number.isFinite))
console.log('Controlli invariati', controlli, 'maglie', modello.maglie.length)
for (const g of modello.gente) assert(misura(g.x, g.z) - prima < 0.08)
for (const a of modello.attrezzi) assert(Math.abs(misura(a.m[12], a.m[14]) - prima) < 0.15)
// Il bastione curvo: il terreno resta sotto le lastre su tutto il ventaglio, il muro
// si vede da valle per almeno due metri e mezzo e il suo piede è sempre interrato.
const quota = (x, z) => misura(x, z) - (prima - 0.15), piede = 0.57 - SALTO - 2.4
let sostegni = 0
for (let i = 0; i < CIGLIO.length - 1; i++) for (const t of [0, 0.5]) {
  const [ax, az] = CIGLIO[i], [bx, bz] = CIGLIO[i + 1], x = ax + (bx - ax) * t, z = az + (bz - az) * t, L = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / L, nz = (bx - ax) / L
  for (let v = -1.9; v < z; v += 0.5) assert(quota(x, v) < 0.5, `neve sopra le lastre in ${x}, ${v}`)
  assert(quota(x + nx * 0.3, z + nz * 0.3) > piede, `muro sospeso in ${x}`)
  if (x > -18 && x < 7) { assert(quota(x + nx * 0.3, z + nz * 0.3) < 0.57 - 2.5, `muro sepolto in ${x}`); sostegni++ }
}
assert(sostegni > 18)
for (let u = -35.9; u < 43; u += 0.7) for (let v = -61; v < 30; v += 1.3) assert(Number.isFinite(misura(u, v)), `buco in ${u}, ${v}`)
console.log('Bastione curvo: tratti controllati', sostegni)
