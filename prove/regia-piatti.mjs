// node prove/regia-piatti.mjs
import assert from 'node:assert/strict'
import { regiaPiatti } from '../src/regia-piatti.js'
import { BPM } from '../src/schlager.js'
const regia=regiaPiatti(-1.3,.55,-4.3)
const {o}=regia, {position:p,color:c}=o.geometry.attributes
const g={visto:2}, festa={tace:0}, persone={mondo:{festa}}
const vai=b=>regia.passo(g,1/60,persone,b)
const periodo=BPM/(100/3)
assert.equal(o.geometry.index.count/3,180)
assert.equal(p.count,360)
assert.equal(c.count,p.count)
const fase=()=>[p.getX(0),p.getZ(0)]
const angolo=()=>Math.atan2(p.getZ(0)-.02,p.getX(0)+.55)
const a=angolo(), iniziale=fase()
const r0=Math.hypot(iniziale[0]+.55,iniziale[1]-.02)
const colori=c.array.slice()
for(let i=0;i<240;i++){
  const t=i/240
  vai(periodo*t)
  const [x,z]=fase()
  assert.ok(Math.abs(Math.hypot(x+.55,z-.02)-r0)<1e-6)
  assert.ok(Math.cos(angolo()-a-2*Math.PI*t)>.99999999)
  assert.ok(p.array.every(Number.isFinite)&&c.array.every(Number.isFinite))
}
vai(periodo)
assert.deepEqual(fase(),iniziale)
assert.notDeepEqual(c.array,colori)
festa.tace=1
vai(.3)
const muto=c.array.slice()
vai(.57)
assert.deepEqual(c.array,muto)
g.visto=50
const versione=p.version
vai(.8)
assert.equal(o.visible,false)
assert.equal(p.version,versione)
g.visto=4;festa.tace=0
vai(0)
assert.deepEqual(c.array,colori)
assert.equal(o.visible,true)
console.log('240 fasi, giro completo, pausa e allontanamento verificati')
