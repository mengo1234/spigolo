import assert from 'node:assert/strict'
import {squadra,passaggioLibero} from '../src/squadra-pista.js'
const unit=(tipo,x,z)=>({tipo,x,z,v:2,vede:true})
const a=unit('sci',1,5),b=unit('sci',-1,12),c=unit('sci',4,15),m=unit('moto',-2,14),e=unit('eli',0,1)
const C={unita:[a,b,c,m,e],ultimo:{x:0,z:0},t:0,stato:'insegue'}
c.taglia=true;m.vede=false
squadra(C)
assert.equal(C.primo,a);assert.equal(a.ruolo,'segue')
assert.equal(b.ruolo,'fianco');assert.equal(c.ruolo,'anticipa')
assert.equal(m.ruolo,'staffetta');assert(m.anticipo>0)
assert.equal(e.ruolo,'osserva')
assert(b.radioFino>0)
assert(b.scarto*c.scarto<0)
C.t=.4;a.varco={};a.carica=.3;squadra(C)
assert.equal(a.carica,0);assert.equal(a.ruolo,'sgombera');assert.equal(C.primo,b)
C.t=.8;b.terra=true;squadra(C);assert.equal(C.primo,c)
C.stato='cerca';c.carica=1
squadra(C)
assert.equal(c.ruolo,'cerca');assert.equal(c.carica,0)
assert.notEqual(m.settore,c.settore)
assert(passaggioLibero({unita:[e]},b,C.ultimo))
assert(!passaggioLibero({unita:[unit('sci',-.5,6)]},b,C.ultimo))
assert(passaggioLibero({unita:[unit('sci',-.5,17)]},b,C.ultimo))
console.log('Passaggio di consegne, settori, sgombero e verifica compagni OK')
