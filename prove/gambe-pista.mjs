// Taglio reale degli NPC sui quattro livelli e controllo delle normali con
// tangenti indipendenti. Nessuna scena o texture di rete.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { Vector3 } from 'three'
import { sagomaGamba } from '../src/taglio-gambe.js'
import { cuci, caricaCorpi, POSTO, RIPOSO } from '../src/persone-corpo.js'

const rete = globalThis.fetch
try {
  globalThis.fetch = async f => new Response(await readFile('public' + f))
  await caricaCorpi()
} finally { globalThis.fetch = rete }
const punto = v => {
  const p = v.toArray()
  sagomaGamba(p, [0,0,127], 0)
  return new Vector3(...p)
}
assert.ok(Math.abs(RIPOSO[3][1]-.497) < .001)
const a = new Vector3(.173,.15,.06)
assert.deepEqual(punto(a),a)
assert.ok(punto(a.clone().setY(.46)).x < .168)
assert.ok(punto(a.clone().setY(.70)).x > .175)
assert.ok(punto(a.clone().setY(.5)).z > .067)

let contati = 0, errore = 0
for (let l = 0; l <= 3; l++) {
  for (const forma of [{},{ donna:1 },{ robusto:1 },{ bambino:1 }]) {
    const capi = [{ n:'calzoni', posto: POSTO.gambe, cavallo: .17 }]
    const g = cuci([{forma,riga:0,capi}],l)
    const {position:p,normal:n} = g.attributes
    assert.ok(p.count > 40)
    for (let i=0; i<p.count; i++) {
      const v = new Vector3().fromBufferAttribute(p,i)
      assert.ok(Number.isFinite(v.length()))
      const m = new Vector3().fromBufferAttribute(n,i)
      assert.ok(Math.abs(m.length()-1) < .03)
      if (v.y<.18 || v.y>.823 || (i%7)) continue
      // Entrambe le tangenti devono restare ortogonali alla normale.
      const u = new Vector3(1,.3,0).cross(m).normalize()
      const j = m.clone().cross(u).normalize()
      const nn = m.clone().multiplyScalar(127).toArray()
      sagomaGamba(v.toArray(),nn,0)
      for (const d of [u,j]) {
        const tang = punto(v.clone().addScaledVector(d,1e-6)).sub(punto(v.clone().addScaledVector(d,-1e-6))).normalize()
        errore = Math.max(errore,Math.abs(tang.dot(new Vector3(...nn).normalize())))
        contati++
      }
    }
    g.dispose()
  }
}
assert.ok(errore < .012 && contati > 100)
console.log(contati, 'tangenti, massimo errore ortogonale',errore)
