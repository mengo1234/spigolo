import assert from 'node:assert/strict'
import {Group,Mesh,BoxGeometry} from 'three'
import {Armi,ARMI} from '../src/armi.js'
import {Azione} from '../src/azione.js'
import {disarmo} from '../src/disarmo.js'
import {mostraArma,elencoArmi} from '../src/zaino-armi.js'
import {haPistola} from '../src/risposta-pista.js'
const A=new Armi({})
A.modello=id=>A.modelli[id]??=new Group().add(new Mesh(new BoxGeometry(.1,.1,.2)))
const C={vale:true,armi:A,carabinieri:{caccia:{unita:[]},reato(){this.n=(this.n??0)+1}},granate:{},posaArmi(){},riquadro:{arma(){}},scambia:Azione.prototype.scambia}
function tasto(giu=true){Azione.prototype.comando.call(C,{che:'cambia',giu})}
A.dai('caccia');const a=A.arma;a.colpi=2
A.dai('doppietta');const b=A.arma;b.colpi=3;b.canna=1
tasto(false);assert.equal(A.arma,b)
tasto();assert.equal(A.arma,a);assert.equal(a.colpi,2)
tasto();assert.equal(A.arma,b);assert.equal(b.canna,1)
C.granate.ho={id:'botti'}
tasto();assert.equal(A.uso,'lancio')
tasto();assert.equal(A.arma,a);assert.equal(A.uso,'arma')
A.dai('caccia');assert.equal(A.zaino.length,2)
assert.equal(a.colpi,ARMI.caccia.colpi)
const n={vivo:true,stato:'fermo',x:1,z:0,i:4}
Object.assign(C,{panico:{comincia(n,fa){n.azione={fa}}},suoni:{ricarica(){}},crea(){},A:{avviso(){}}})
const q={az:C,S:{d:{x:0,z:0}},giro:{M:{altezza:()=>0},X:{gente:{lista:[n]}}},disponibile:()=>true,carica:async()=>{}}
for(const prop of ['bimbo','bambino','classe','servizio']){
 n[prop]=true;assert.equal(disarmo(q),null);delete n[prop]
}
q.giro.M.urto=()=>true;assert.equal(disarmo(q),null);delete q.giro.M.urto
const o=disarmo(q)
n.x=3;await o.fai();assert.equal(A.zaino.length,2);n.x=1
await Promise.all([o.fai(),o.fai()])
assert.equal(C.carabinieri.n,1);assert(!haPistola(n));assert.equal(disarmo(q),null)
const prima=A.arma;prima.colpi=3
const u={x:.8,z:0,tipo:'sci',f:{}}
C.carabinieri.caccia.unita.push(u);assert.equal(disarmo(q),null)
u.terra=true;await disarmo(q).fai();assert.equal(A.zaino.length,4)
assert.equal(A.arma.id,'pistola');assert.notEqual(A.arma,prima)
assert.equal(A.arma.colpi,ARMI.pistola.colpi);assert.equal(prima.colpi,3)
const s={S:{R:{extra:{azione:C}}},box:{querySelector:()=>({})},bSi:{firstElementChild:{}},G:new Group(),voci:elencoArmi(A),i:2}
assert(mostraArma(s,s.voci[2],ARMI));assert.equal(s.anteprima.children.length,1)
A.arma.colpi=0;A.esaurita();assert.equal(A.arma,a);assert.equal(A.zaino.length,3)
A.via();assert(!A.arma);assert.equal(A.zaino.length,0)
console.log('Cambio, granata, doppia pistola, disarmo, ricarica, anteprima e confisca OK')
