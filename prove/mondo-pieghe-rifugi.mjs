import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { Vector3 } from 'three'
import { persona } from '../strumenti/tute-officina.mjs'
// Rende leggibile la cache dei capi vicini nel solo processo di prova.
const hook=registerHooks({load(url,c,next){
  const m=next(url,c)
  if(url.endsWith('/persone-corpo.js')) m.source+='\nexport { VICINI }'
  return m
}})
await import('./figurante-pista.mjs')
const {Persona}=await import('../src/persone.js')
const {AZIONI}=await import('../src/movimenti.js')
const {VICINI,cuci,datiOssa:D}=await import('../src/persone-corpo.js')
hook.deregister()
const { PERSONALE } = await import('../src/abiti-npc-personale.js')
const { ORLI } = await import('../src/orli.js')
assert(ORLI.includes(PERSONALE))
// Esegui le espressioni scalari del capo con le celle reali di posa.
function smoothstep(a,b,x){
  const t=Math.max(0,Math.min(1,(x-a)/(b-a)))
  return t*t*(3-2*t)
}
const blocco=PERSONALE.match(/float seduta = [^{}]+?dp = vec3\(([^;]+)\);/)
assert(blocco)
const calcola=Function('flessione','gomito','davanti','x','y','strato','tipo','smoothstep','abs','position',
  blocco[0].split('dp =')[0].replaceAll('float ','const ')+'return ['+blocco[1]+']')
const V=()=>new Vector3()
VICINI.maglione=persona('maglione')
function delta(q,strato,tipo){
  const x=Math.abs(q.x),y=q.y,lato=+(q.x<0)
  if(x<=.035||x>=.24||y<=1.045||y>=1.285)return V()
  return new Vector3(...calcola(D[851+4*lato],D[771+4*lato],q.z,x,y,strato,tipo,smoothstep,Math.abs,q))
}
// Confronto a parità di skinning lineare. Esclude vento, snoda e materiale.
const gruppo={suolo:()=>0, nome:'Saxnerhütte'}
for(const [tipo,seme,fa,u] of [['nonna',10107,'siede',.45],['nonno',10090,'siede',-.5],['nonna',4,'siede',.15],['dirndl',1,'siede',.30],['dirndl',19,'siede',-.3],['cameriere',123,'parla',0],['cameriere',123,'vassoio',0],['cameriera',10396,'vassoio',0]]){
  const m={fa:'mangia',quota:.472,tavolo:.783,panca:{u,v:-1,d:.78},centro:{x:0,y:1.25,z:0}}
  const p=new Persona(gruppo,{tipo,fa,x:0,z:0,m},seme)
  const {spec,corpo:c}=p
  const mesh=nome=>cuci([{...spec,riga:0,capi:spec.capi.map(q=>q.n===nome?q:{...q,da:1})}],0)
  const corpetto=tipo==='cameriera'||tipo==='dirndl'
  const g=mesh(corpetto?'dirndl':'maglione')
  const {position:P,ossa4:O,pesi4:W,chi}=g.attributes
  const rest=i=>V().fromBufferAttribute(P,i)
  function pelle(i,{position:P,ossa4:O,pesi4:W}=g.attributes,dp=V()){
    const v=V(),{x,y,z}=V().fromBufferAttribute(P,i).add(dp)
    for(let j=0;j<4;j++){
      const k=12*O.getComponent(i,j), f=a=>x*D[k+a]+y*D[k+a+1]+z*D[k+a+2]+D[k+a+3]
      v.addScaledVector(new Vector3(f(0),f(4),f(8)),W.getComponent(i,j))
    }
    return v
  }
  if(seme===4)assert.equal(chi.getW(0),1)
  if(seme===1)assert.equal(chi.getW(0),12)
  const precedenti=new Map()
  let variazione=0
  for(let f=0;f<=120;f++){
    AZIONI[fa](c,p.t+f/60,p.m)
    c.quadro(1/60,0)
    if(f%60)continue
    c.posa.scrivi(0)
    const prima=[],dopo=[],picco=[0,0]
    for(let i=0;i<P.count;i++){
      const q=rest(i),strato=chi.getZ(i)%16,tipoT=chi.getW(i)
      assert.equal(strato,corpetto?5:2)
      assert(chi.getX(i)===15 && tipoT<31.5)
      const d=delta(q,strato,tipoT)
      assert(d.length()<.009)
      if(Math.abs(q.x)<=.035 || q.y<=1.045 || q.y>=1.285)assert.equal(d.length(),0)
      const lato=+(q.x<0)
      picco[lato]=Math.max(picco[lato],d.length())
      if(f)variazione=Math.max(variazione,d.distanceTo(precedenti.get(i)))
      precedenti.set(i,d)
      prima.push(pelle(i))
      dopo.push(pelle(i,g.attributes,d))
    }
    const normale=(v,a,b,c)=>v[b].clone().sub(v[a]).cross(v[c].clone().sub(v[a]))
    let inverse=0
    for(let j=0;j<g.index.count;j+=3){
      const ids=[0,1,2].map(k=>g.index.getX(j+k))
      const n=normale(prima,...ids)
      if(n.lengthSq()>1e-14 && n.dot(normale(dopo,...ids))<=0)inverse++
    }
    console.log(tipo,seme,chi.getW(0),fa,f,'mm per lato',picco.map(v=>(v*1000).toFixed(2)),'inverse',inverse)
    assert(inverse<=1) // un triangolo solo, sul nonno seduto a 60 fotogrammi, dopo l'orlo dritto del maglione
    if(fa==='siede')assert(Math.min(...picco)>(corpetto ? .0015 : .003))
    if(fa==='vassoio')assert(picco[0]>.0009 && picco[0]>2*picco[1])
  }
  console.log('variazione mm',variazione*1000)
  assert(variazione>1e-6)
}
