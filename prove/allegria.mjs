import assert from 'node:assert/strict'
import { VociVicine } from '../src/voci-vicine.js'
import { parlata } from '../src/parlata.js'
const c = { currentTime:0 }
const banco = {suono:{c},pronte:new Map([['allegri26',true]])}
const v = new VociVicine(banco,{})
const m = {vivo:true}, b = {ruolo:'allievo',bimbo:true,vivo:true,x:2,z:5,vc:3}
b.classe = {maestro:m,allievi:[b],stato:'scende'}
const q = {x:3,z:2,nome:'Test'}
const S = {giro:{},d:{x:0,z:0},gente:{lista:[b]},R:{extra:{festa:{posti:[q]}}}}
let sentito
v.dici = (p,taglio)=>{sentito = taglio; v.inVoce = {p,fonte:{ferma(){}}}; return true}
assert.ok(v.allegria(S))
const primo=sentito[1]
v.ferma()
assert.equal(v.allegria(S),false)
c.currentTime=32
parlata.allarme=3
assert.equal(v.allegria(S),false)
parlata.allarme=0
for(const stato of ['parla','raduna','aspetta']){
  b.classe.stato=stato
  assert.equal(v.allegria(S),false)
}
b.classe.stato='scende'
for(const k of ['giu','guaio','staccato','azione','parla']){
  b[k]=1
  assert.equal(v.allegria(S),false)
  b[k]=0
}
m.parla=2
assert.equal(v.allegria(S),false)
m.parla=0
b.x=29
assert.equal(v.allegria(S),false)
b.x=3
assert.ok(v.allegria(S))
assert.notEqual(primo,sentito[1])
v.ferma()
v.tifo={nome:q.nome,fino:33}
assert.ok(v.allegria(S))
assert.equal(v.inVoce.p,q)
assert.equal(sentito[1],5.1)
console.log('OK · distanza, turni, silenzio della classe, tifo della festa')
