import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { caricaCorpi } from '../src/persone-corpo.js'
import { vesti } from '../src/persone-guardaroba.js'
import { Posa } from '../src/persone-ossa.js'
import { Corpo, AZIONI, B } from '../src/movimenti.js'
import { corsaInCurva,talloneInCurva } from '../src/corsa-in-curva.js'

const rete=globalThis.fetch
try{
  globalThis.fetch=async f=>new Response(await readFile('public'+f))
  await caricaCorpi()
}finally{ globalThis.fetch=rete }
const c0={moto:{w:0},va:1,T:new Float32Array(57).fill(1)}
const inizio=c0.T.slice()
for(const w of [-2,-.4,0,.4,2]){
  c0.moto.w=w
  for(const i of [0,1]) for(const t of [0,1]) assert.equal(talloneInCurva(c0,i,{t},3.7),0)
  corsaInCurva(c0,B,.95,.1)
  if(w===0)corsaInCurva(c0,B,4,.9)
  assert.deepEqual(c0.T,inizio)
}
const arti=['L_Hand','R_Hand','L_Forearm','R_Forearm','L_Calf','R_Calf','L_Foot','R_Foot']
let picco=0,appoggio=0,contatti=0,campioni=0,alta=0
for(const hz of [30,60,90])for(const v of [2.4,2.9,3.8])for(const lato of [-1,1]){
  const d=vesti(lato<0?'sciatore':'sciatrice',15), c=new Corpo(new Posa(d.forma,d.scala),15),dt=1/hz
  Object.assign(c,{x:0,z:0,y:0,giro:0,suolo:()=>0})
  let prima=null,primaPiedi=null
  for(let j=0;j<hz*5;j++){
    const t=j*dt
    c.giro+=dt*lato*1.35*Math.sin(1.7*t)
    c.vx=v*Math.sin(c.giro)
    c.vz=v*Math.cos(c.giro)
    c.x+=c.vx*dt
    c.z+=c.vz*dt
    AZIONI.cammina(c,t,{})
    c.quadro(dt,-1)
    const punti=arti.map(n=>{const p={};c.posa.punto(p,n);return p})
    const piedi=c.piedi.map(f=>({...f}))
    for(let i=0;i<2;i++){
      const f=piedi[i],p=primaPiedi?.[i]
      alta=Math.max(alta,talloneInCurva({...c,va:1},i,f,v))
      if(p?.t===1&&f.t===1){
        contatti++
        appoggio=Math.max(appoggio,Math.hypot(f.x-p.x,f.z-p.z))
      }
    }
    if(prima&&t>.6)for(let i=0;i<punti.length;i++){
      const p=punti[i],q=prima[i],s=Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z)
      assert(Number.isFinite(s))
      if(i<4)picco=Math.max(picco,s*hz)
      campioni++
    }
    prima=punti
    primaPiedi=piedi
  }
}
console.log({picco,appoggio,contatti,campioni,alta})
assert(alta>.02&&alta<=.058)
assert(contatti>600)
assert(appoggio<1e-5)
assert(picco<12)
