// Un solo ciclo reale dopo l'avanzamento, anche quando il tempo di
// elaborazione è lungo. unPasso poi blocca anche i callback già in coda.
import assert from 'node:assert/strict'
import {runInNewContext} from 'node:vm'
import {OROLOGIO} from './orologio.js'
let ora=400
const coda=[], tempi=[], disegna=()=>{}
const w={performance:{now:()=>ora},__s:{S:{d:{}},scena:{disegna}},
  requestAnimationFrame:f=>coda.push(f)}
w.window=w
runInNewContext('('+OROLOGIO.toString()+')()',w)
function ciclo(t) {
  tempi.push(t)
  w.requestAnimationFrame(ciclo)
  ora+=70
}
w.requestAnimationFrame(ciclo)
coda.shift()(ora)
assert.equal(w.corri(1),1)
assert.equal(coda.length,1)
assert.equal(w.__s.scena.disegna,disegna)
assert.equal(tempi.length,61)
const vicini=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' e '+b)
vicini(tempi.at(-1),1400)
coda.shift()(ora)
vicini(tempi.at(-1),ora+1000-70)
const t=tempi.at(-1)
w.unPasso()
vicini(w.performance.now(),t+1000/60)
coda.shift()(ora)
assert.equal(coda.length,0)
assert.equal(tempi.length,63)
w.corri(1)
vicini(w.performance.now(),t+1000/60+1000)
assert.equal(coda.length,0)
assert.equal(w.__fermo,true)
console.log('Passo fisso, ripresa e avanzamento fotografico superati')
