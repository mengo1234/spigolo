import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Group,Matrix4 } from 'three'
import { Caccia,LIVELLI } from '../src/inseguimento.js'
import { Traffico } from '../src/traffico.js'
import { invia,uscita,sgombero,colonna } from '../src/rinforzi.js'
import { haPistola,libero } from '../src/risposta-pista.js'
const M={altezza:()=>0,coperto:()=>0,urto:()=>null}
const bersaglio={x:266,z:-1356,v:1,rotta:0,stelle:4}
for(let stelle=1;stelle<=5;stelle++){
  const C=new Caccia(M,()=>.32)
  Object.assign(C,{stelle,ultimo:bersaglio})
  for(let i=0;i<12;i++) C.organico(10,bersaglio,LIVELLI[stelle])
  const esercito=C.unita.filter(u=>u.esercito)
  assert.deepEqual(esercito.map(u=>u.tipo),stelle<4?[]:['moto','eli'])
  assert(!C.unita[0].esercito)
  if(stelle===4){
    const u=C.unita[1]
    C.unita.forEach(a=>a.f={})
    const p={rif:{stato:'festa'},corpo:{x:u.x,z:u.z},m:{riparo:{via:[[u.x,u.z],[u.x+15,u.z]]}}}
    let frase
    const forza={caccia:C,d:bersaglio,suoni:{fischietto(){}},parla(q,s){frase=s}}
    sgombero(forza,{gente:{ox:0,oz:0,gruppo:{pronto:true,gente:[p]}}})
    assert.match(frase,/est!$/);assert(C.guida.varco)
    C.t+=6;sgombero(forza,null);assert(!C.guida);assert(!u.varco)
  }
}
const n={vivo:true,i:4,x:250,z:-1356}
assert(haPistola(n))
for(const q of [{bimbo:true},{bambino:true},{ruolo:'allievo'},{ruolo:'maestro'},{classe:2},{servizio:true}]) assert(!haPistola({...n,...q}))
assert(libero(M,n,bersaglio,[]))
assert(!libero({...M,urto:x=>x>256},n,bersaglio,[]))
assert(!libero(M,n,bersaglio,[{...n,x:261,z:-1354,bimbo:true}]))
assert(!libero(M,n,bersaglio,[{...n,x:259}]))
const vie={ovest:[[10,0],[1,0],[-100,0]],est:[[10,0],[15,0],[30,0]]}
assert.equal(uscita({P:{via:k=>vie[k]}},{seme:.5,d:{}},{x:0,z:0},10,0),vie.est)
const p=Array.from({length:190},(_,i)=>[-110+i*4,-1356])
const T=new Traffico([{p,largo:7,y:p.map(()=>0),ok:p.map(()=>true)}])
const modelli=JSON.parse(readFileSync('public/auto/macchine.json'))
const auto={modelli,gruppo:new Group(),nuova:(s,a)=>({m:new Matrix4(),moto:[],modello:modelli[a.k]}),muovi(){}}
globalThis.document={createElement:()=>({getContext:()=>({fillText(){},fillRect(){}})})}
T.allarme=bersaglio
for(let i=0;i<3;i++) colonna(T,auto,266,-1356,i*4)
assert.deepEqual(T.auto.map(c=>c.servizio),['pattuglia','furgone','camion'])
assert.equal(auto.gruppo.children.length,3)
const A=T.auto.slice()
T.spavento(266,-1356,400)
for(const c of A) assert(!c.paura && Math.abs(c.x-266)>80)
T.px=[266,-1356];T.pausa=500;T.vx=T.vz=0
for(let i=0;i<900;i++) T.muovi(8+i/30,266,-1356,auto,'leggera')
for(const c of A) assert(Math.abs(c.x-266)>8 && Math.abs(c.x-266)<65 && c.v<1)
T.allarme=null
for(let i=0;i<100;i++) T.muovi(38+i/30,266,-1380,auto,'leggera')
assert(A.some(c=>c.v>1))
T.auto=[];colonna(T,auto,266,-1356,45);assert.equal(auto.gruppo.children.length,0)
console.log('OK · livelli 1–5, uscita protetta, civili, ostacoli, tre mezzi con arresto e ripartenza')
