// node prove/gazebi.mjs [arredo …] — ogni gazebo si costruisce, resta nelle misure, tiene libero il posto di chi serve e cede ancora come deve (chiosco-rotto.js).
import assert from 'node:assert/strict'
import { STILI, costruisci } from '../src/chiosco.js'
import { arredoDi } from '../src/gazebi.js'
import { CARTE } from '../src/dispensa.js'
const chiesti = process.argv.slice(2).map(Number)
for (const [n, S] of STILI.entries()) {
  if (chiesti.length && !chiesti.includes(n)) continue
  const U = {}, t = performance.now(); let peggio = 0, p = t; for (const _ of costruisci(n, U, 0.7)) { const q = performance.now(); peggio = Math.max(peggio, q - p); p = q }
  const tri = {}; for (const k of ['casa', 'neve', 'dentro', 'vetri', 'carte', 'luci']) { const g = U[k]; assert(g, `${S.nome}: manca ${k}`); for (const a of Object.values(g.attributes)) assert(a.array.every(Number.isFinite), `${S.nome}: numeri rotti in ${k}`); g.computeBoundingBox(); tri[k] = Math.round(g.index.count / 3) }
  const b = U.dentro.boundingBox; assert(b.min.x > -2.3 && b.max.x < 2.3 && b.min.z > -2.2 && b.max.z < (S.tetto === 'tenda' ? 1.65 : 1.5), `${S.nome}: merce fuori dal gazebo ${JSON.stringify(b)}`)
  // davanti alla faccia di chi serve e nel punto dove si posa il piatto non c'è niente
  const P = U.dentro.attributes.position; let viso = 0, piatto = 0; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); if (Math.abs(x) < 0.3 && y > 1.4 && y < 1.9 && z > -0.95 && z < 0.4) viso++; if (Math.abs(x - 0.12) < 0.2 && y > 1.07 && y < 1.35 && Math.abs(z - 0.07) < 0.15) piatto++ }
  assert.equal(viso, 0, `${S.nome}: roba davanti al viso dell'oste`); assert.equal(piatto, 0, `${S.nome}: roba dove si serve`)
  console.log(n, S.nome, `${Math.round(p - t)} ms, fettina più lunga ${Math.round(peggio)}`, JSON.stringify(tri))
}
const dove = Object.keys(CARTE).map((q) => arredoDi(q)); assert.equal(new Set(dove).size, 14, 'due rifugi con lo stesso gazebo'); console.log('gazebi a posto')
