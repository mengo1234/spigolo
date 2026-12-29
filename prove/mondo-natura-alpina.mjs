// Solo Node, nessuna rasterizzazione. Dati di riferimento da 01fb7b9e.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { Vector3 } from 'three'
import { officina } from './animali-officina.mjs'

const { carica } = await officina()
const { F, posa } = await carica('lupo')
const A = F.attributi, P = A.position.array, V = A.verso.array, B = A.pelo.array
function firma(...attributi) {
  const h = createHash('sha256')
  for (const a of attributi) h.update(a.array)
  return h.digest('hex')
}
assert.equal(F.n, 18235)
assert.equal(firma(A.uv, A.osso, A.peso, A.pelo, ...F.indici),
  'deebc08638ecfa09a2103d206fde160a958f79d056b3f98d4c229696f0884821')

const ciuffi = [], lati = [[], []]
for (let i = 0; i < F.n; i++) {
  const b = 4 * i
  if (B[b+1] === 220 && A.osso.array[b] === 5) ciuffi.push(i)
  if (B[b+1] || !B[b] || A.osso.array[b] > 5) continue
  const [x,y,z] = F.da.map((a,k) => a + P[3*i+k] * F.scala / 65535)
  if (z > .30 && z < .42 && y > .58 && y < .77 && Math.abs(x) > .075) {
    const dir = new Vector3().fromArray(V,b).divideScalar(127)
    assert(Math.abs(dir.length()-1) < .008)
    lati[+(x>0)].push(dir)
  }
}
assert.deepEqual(lati.map(l => l.length), [81,126])
for (const [i,lato] of lati.entries()) {
  const media = lato.reduce((a,b) => a.add(b), new Vector3()).divideScalar(lato.length)
  console.log('Collo', i, media.toArray())
  assert(media.y < -.74 && media.z < -.35 && media.x * (2*i-1) > .25)
}

// 46 ciuffi di 3 × 5 punti. La punta torna verso la pelle senza
// rovesciare le facce e rimane più sottile della radice.
assert.equal(ciuffi.length, 46 * 15)
const punto = i => new Vector3().fromArray(P,3*i).multiplyScalar(F.scala/65535).add(new Vector3(...F.da))
let facce = 0
for (let q = 0; q < ciuffi.length; q += 15) {
  const p = ciuffi.slice(q,q+15).map(punto)
  assert(p[1].z - p[13].z > .21 * (F.giunti.muso[2]-F.giunti.testa[2]))
  assert(p[12].distanceTo(p[14]) < .12 * p[0].distanceTo(p[2]))
  for (let j = 0; j < 12; j++) if (j%3 !== 2) {
    for (const [a,b,c] of [[j,j+1,j+3],[j+1,j+4,j+3]]) {
      const n = p[b].clone().sub(p[a]).cross(p[c].clone().sub(p[a]))
      assert(n.length() > 1e-8 && n.x * p[a].x > 0, 'faccia invertita '+q+'/'+j)
      facce++
    }
  }
}
assert.equal(facce,736)
for (const stato of [{},{ulula:1},{ringhio:1,bocca:.42},{v:13,fase:.36,andatura:'galoppo'}])
  assert(posa(stato).ossa.every(Number.isFinite))
for (const [nome, attesa] of [
  ['volpe','1424c78b5793f43616c223c74236b04f3aabd8f0afe4e719c4deacf98c36d571'],
  ['cane','50e363ec6617e0fcb8474761ddb75b31f7314694904086c1122e4904b9930e6f']
]) {
  const { F: { attributi: a } } = await carica(nome)
  assert.equal(firma(a.position,a.verso,a.normal), attesa)
}
console.log('Lupo, 46 ciuffi,', facce, 'facce, 4 pose. Cane e volpe invariati.')
