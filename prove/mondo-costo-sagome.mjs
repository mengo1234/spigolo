// Mac, nei due checkout, prima e dopo. Misura il lavoro del modellatore su Node.
// Non sono FPS. Le viste condivise dello stesso buffer contano una volta sola.
import assert from 'node:assert/strict'
import { writeFileSync,readFileSync } from 'node:fs'
import { modella,officina } from '../src/folla.js'
const [versione, cartella] = process.argv.slice(2)
assert(['prima','dopo'].includes(versione) && cartella)
const campioni = []
function misura(taglia,lod,serie) {
  const inizio=performance.now()
  const g=modella(serie,taglia,lod)
  const ms=performance.now()-inizio
  const buffer=new Set()
  function conta(attributo) {
    const b=attributo.array.buffer
    if(buffer.has(b)) return 0
    buffer.add(b)
    return b.byteLength
  }
  const base=[g.index,...Object.values(g.attributes)].reduce((s,a)=>s+conta(a),0)
  const pose=Object.values(g.morphAttributes).flat().reduce((s,a)=>s+conta(a),0)
  const dati={serie,taglia,lod,ms,base,pose,n:g.morphAttributes.position.length,
    triangoli:g.index.count/3,vertici:g.attributes.position.count}
  assert(dati.n > 0 && dati.triangoli > 0 && dati.pose > 0 && dati.base > 0)
  g.dispose()
  return dati
}
misura(2,0,'scia')
for(const serie of ['scia','fermo']) for(const taglia of officina.CORPI.keys()) {
  for(const lod of [0,1,2]) campioni.push(misura(taglia,lod,serie))
}
const file = nome => cartella+'/'+nome+'-sagome.json'
writeFileSync(file(versione), JSON.stringify(campioni,null,2))
const somma=(righe,k)=>righe.reduce((s,r)=>s+r[k],0)
const riepilogo = righe => Object.fromEntries(['ms','base','pose','triangoli','vertici'].map(k=>[k,somma(righe,k)]))
console.log(versione,riepilogo(campioni))
if(versione==='dopo'){
  const prima=JSON.parse(readFileSync(file('prima'),'utf8'))
  const chiavi=righe=>righe.map(({serie,taglia,lod,n})=>[serie,taglia,lod,n])
  assert.deepEqual(chiavi(campioni),chiavi(prima))
  for(const lod of [0,1,2]) {
    const livello=r=>r.lod===lod
    console.log(lod,riepilogo(prima.filter(livello)),riepilogo(campioni.filter(livello)))
  }
}
