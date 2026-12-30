// Controllo sulla maglia effettivamente inviata alla GPU, incluse le pose intermedie.
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { modella, officina, sarto } from '../src/folla.js'
const breve = process.argv.includes('--breve')
const a = new Vector3(), b = a.clone(), c = a.clone(), d = a.clone()
let pose = 0, facce = 0, minimo = Infinity, apertura = 0
for (const n of breve ? [2] : officina.CORPI.keys()) {
  for (const serie of breve ? ['scia'] : ['scia','fermo']) for (const lod of [0,1,2]) {
    const g = modella(serie,n,lod)
    const p = g.attributes.position, m = g.morphAttributes.position
    const lati = [18,10,6][lod], righe = [16,7,5][lod]
    const ind = g.index.array.filter(i => g.userData.zone[i] >> 6 === sarto.PARTE.busto)
    assert.equal(ind.length, 6*lati*righe)
    for (let k = -1; k < m.length; k++) for (const w of k < 0 ? [0] : [.5,1]) {
      const punto = (v,i) => {
        v.fromBufferAttribute(p,i)
        if (w) v.addScaledVector(d.fromBufferAttribute(m[k],i),w)
        return v
      }
      for (let r = 0; r < righe; r++) {
        const i = r*lati*6, j = i+(lati-1)*6
        for (const [s,t] of [[i,j+2],[i+1,j+4]]) {
          apertura = Math.max(apertura,punto(a,ind[s]).distanceTo(punto(b,ind[t])))
        }
      }
      for (let i=0; i<ind.length; i+=3) {
        punto(a,ind[i]); punto(b,ind[i+1]); punto(c,ind[i+2])
        const area = b.sub(a).cross(c.sub(a)).length()*.5
        minimo = Math.min(minimo,area)
        assert(area > 1e-9, [serie,n,lod,k,w,i,area].join(' '))
        facce++
      }
      pose++
    }
    g.dispose()
  }
}
assert(apertura < .00001)
console.log({pose,facce,minimoMm2:minimo*1e6,aperturaMm:apertura*1000})
