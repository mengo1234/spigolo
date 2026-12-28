import { Guida } from '../src/guida.js'
import assert from 'node:assert/strict'
const rete={X:[0,20,40],Z:[0,0,0],P:[0,0,-1],vicino:x=>x>12?1:0}
const g=new Guida({rete,piste:[]})
g.campo={dopo:[1,2,-1]};g.chiave='rifugio'
const d={x:0,z:0}, f={margine:0}
for(let i=0;i<20;i++) assert.equal(g.perso(1,d,{...f,frena:true}),null)
function rientra() {
  let via
  for(let i=0;i<13;i++) via=g.perso(1,d,f)
  return via[0]
}
assert.equal(rientra(),0)
assert.equal(rientra(),20)
d.x=20;assert.equal(rientra(),20)
g.chiave='gara';d.x=0;assert.equal(rientra(),0)
console.log('Rientro ripetuto e limite di stazione ok')
