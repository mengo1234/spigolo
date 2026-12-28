import assert from 'node:assert/strict'
import {tornaPista} from '../src/torna-pista.js'
let b, via
globalThis.document = {createElement:()=>({style:{}}),getElementById:()=>({append:x=>b=x})}
const scena={trAp:{azzera(){}},ap:{prepara(){}}}
const pad={tipo:'xbox'}
const d={v:0,x:17,z:22,dove:{i:0,margine:2,tx:0,tz:-1},mondo:{altezza:(x,z)=>z}}
const S={fase:'scia',leva:true,d,giro:{vai:(...q)=>via=q},R:{extra:{gare:{},giochi:{percorsi:{}}}}}
const passa=(n,dx=0)=>{for(let i=0;i<n;i++){d.x+=dx;tornaPista(S,1/60,pad,scena)}}
passa(1200)
assert.equal(b,undefined)
d.dove.margine=-6;d.v=3
passa(1800,.05)
assert.equal(b,undefined)
d.v=0
passa(350)
assert.equal(b,undefined)
passa(1200)
assert.ok(!b.hidden && pad.torna)
assert.equal(via,undefined)
d.aria=1;passa(1);assert.ok(b.hidden)
d.aria=0;passa(370);assert.ok(!b.hidden)
S.fermati=true;pad.torna();passa(1);assert.ok(b.hidden)
S.fermati=false;passa(400);assert.equal(via,undefined)
d.v=7;passa(10,.12);assert.ok(b.hidden)
d.v=0;passa(400);b.onclick();passa(1)
assert.deepEqual(via,[17,22,0])
assert.ok(b.hidden && !pad.torna)
d.x=180;d.dove.margine=4;passa(1)
d.dove.margine=-99;d.x=230;d.v=2.8;passa(600);pad.torna();passa(1)
assert.deepEqual(via,[180,22,0])
console.log('Nessun rientro automatico, due uscite distinte, sosta, ripartenza, salto, menu, ostacolo, pad e tocco OK')
