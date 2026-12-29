import assert from 'node:assert/strict'
import {passaggio} from '../src/passaggio-fauna.js'
import {Animali} from '../src/animali.js'
import {SPECIE} from '../src/animali-specie.js'

import {montagna} from './montagna.mjs'
import {Aperto,Piste} from '../src/aperto.js'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
const S={d:{},giro:{}}, M={altezza:()=>0,grezza:()=>0,coperto:()=>.1,urto:()=>null,
  piste:new Piste([{p:[[0,220],[0,-220]],w:24}]),paesaggio:{centro:[1e9,0],roccia:()=>0}}
function prepara(nome,lato=1) {
  const g={lista:[],n:3,x:lato*31,z:0,verso:0,s:nome}
  const A=Object.assign(Object.create(Animali.prototype),{t:0,mondo:M,vivi:g.lista,me:{x:0,z:138,rotta:0,v:11},libero:()=>true,occupa:()=>false,grida(){}})
  for(let i=0;i<3;i++) g.lista.push({x:g.x,z:i*3,rotta:lato*Math.PI*.5,v:0,rx:0,vivo:true,k:1,fondo:.05,attesa:0,affanno:0,base:.8,stato:'pascola',t:0,dura:20,nome,g,S:SPECIE[nome],X:{O:{anca:.65}},C:{O:{anca:.65}}})
  return A
}
let n=0
for(const nome of ['lepre','cervo','capriolo','stambecco','camoscio','volpe'])for(const lato of [-1,1])for(const hz of [20,30,60]){
  const A=prepara(nome,lato)
  assert.ok(passaggio(A,S,()=>0)>0)
  const L=A.vivi.filter(b=>b.passaggio)
  assert.equal(new Set(L.map(b=>b.passaggio.attesa)).size,L.length)
  for(const b of L) {
    const dt=1/hz;let entrato=false,dist=Infinity
    for(let i=0;i<18*hz&&b.passaggio;i++){
      A.me.z=138-11*i*dt;A.t=i*dt
      const x=b.x,z=b.z,D=b.D=Math.hypot(x,z-A.me.z)
      A.pensa(b,dt,D);A.cammina(b,dt)
      if(Math.abs(b.x)<12){entrato=true;dist=Math.min(dist,D)}
      assert.ok(Math.hypot(b.x-x,b.z-z)<=b.S.corre*1.1*dt)
    }
    assert.ok(entrato && b.x*lato < -16 && dist>5,[nome,lato,hz,b.x,dist].join())
    n++
  }
}
console.log(n,'attraversamenti a 20, 30 e 60 Hz')
for(const blocco of [{quieto:true},{me:{x:0,z:48,v:25,rotta:0}},{me:{x:0,z:-100,v:8,rotta:0}},{notte:1}]){
  const A=Object.assign(prepara('cervo'),blocco)
  assert.ok(!passaggio(A,S,()=>0))
}
for(const mondo of [{barriere:{tocca:()=>true}},{urto:x=>Math.abs(x)<.8},{altezza:x=>x>0?0:8}]){
  const A=prepara('camoscio');A.mondo={...M,...mondo};assert.ok(!passaggio(A,S,()=>0))
}
{
  const A=prepara('capriolo'), b=A.vivi[0]
  passaggio(A,S,()=>0);A.me.z=10;A.pensa(b,1/60,32)
  assert.equal(b.stato,'fugge');assert.equal(b.passaggio,null)
  assert.ok(!passaggio(A,S,()=>0))
}
{
  const A=prepara('cervo'), b=A.vivi[0]
  passaggio(A,S,()=>0)
  b.x=0; b.rotta=-Math.PI/2; b.passaggio.eta=3; A.me.z=14
  A.pensa(b,1/60,14)
  assert.equal(b.stato,'fugge')
  assert.ok(b.passaggio && b.vuole===b.S.corre && Math.sin(b.verso)<-.9)
}
console.log('Reti, muri, dirupo, pericolo, velocità, alle spalle, tregua e notte OK')
// Stesso rilievo, bosco e larghezze delle piste del gioco. Non carica né arredi né reti.
const {mondo}=montagna()
Object.assign(mondo,{selva:gunzipSync(readFileSync(new URL('../public/racines/bosco.dat',import.meta.url))),coperto:Aperto.prototype.coperto,case:mondo.M.rifugi,impianti:mondo.M.impianti,paesaggio:{centro:[1e9,0],roccia:()=>0}})
const A=Object.assign(prepara('cervo'),{mondo,gruppi:[],feste:[]})
A.semina()
const piste=new Set(),tipi=new Set()
for(const p of mondo.M.piste){
  A.vivi=A.gruppi.filter(g=>!g.casa&&SPECIE[g.s].fugge).map(g=>{
    const b={...prepara(g.s).vivi[0],x:g.x,z:g.z,g}
    g.lista=[b];return b
  })
  for(let i=1;i<p.p.length;i++){
    const [x,z]=p.p[i-1],[u,w]=p.p[i]
    A.t+=1;Object.assign(A.me,{x,z,v:10,rotta:Math.atan2(u-x,z-w)})
    if(passaggio(A,S,()=>0)){piste.add(p);tipi.add(A.vivi.find(b=>b.passaggio).nome);break}
  }
}
console.log('Piste con almeno una possibilità',piste.size,'specie',...tipi)
assert.ok(piste.size>=4 && tipi.size>=2)
// Come radure.mjs, qui il caricamento browser degli atleti non viene usato.
process.exit(0)
