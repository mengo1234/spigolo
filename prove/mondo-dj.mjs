// node prove/mondo-dj.mjs [--prima] · persistenza del contatto sulle ossa animate.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { Vector3 } from 'three'
import { caricaCorpi } from '../src/persone-corpo.js'
import { Posa } from '../src/persone-ossa.js'
import { vesti } from '../src/persone-guardaroba.js'
import { Corpo, AZIONI } from '../src/movimenti.js'
import { misuraCapo, Persone, eCoro, eHey } from '../src/persone.js'
import { preparaGiubbotto } from '../src/al-riparo.js'
import { BPM } from '../src/schlager.js'
const prima=process.argv.includes('--prima')
const recita=prima ? p=>AZIONI.dj(p.corpo,p.t,p.m) : (await import('../src/gesto-dj.js')).gestoDJ
const rete=globalThis.fetch
try {
  globalThis.fetch=async f=>new Response(await readFile('public'+f))
  await caricaCorpi()
} finally { globalThis.fetch=rete }

function palmo(c,l){
  const {d,n}=c.posa.M[l]
  const v=new Vector3().fromArray(d).normalize().multiplyScalar(.085)
  v.addScaledVector(new Vector3().fromArray(n).normalize(),.022)
  return c.posa.punto(new Vector3(),l+'_Hand',v.x,v.y,v.z)
}
const contatti=[0,0]
const misure={cuffia:0,tasti:0,vinile:0,bordo:0,sotto:0,vel:0}
const max=(chiave,d)=>{misure[chiave]=Math.max(misure[chiave],d)}
for(const seme of ["Ratschingser Stub'n".length*7*131+3,4,19]) for(const hz of [30,60]){
  const spec=vesti('dj',seme), c=new Corpo(new Posa(spec.forma,spec.scala),seme)
  assert.ok(preparaGiubbotto(spec,seme,{fa:'dj',recita}).portato)
  const p={corpo:c,spec,d:{fa:'dj',recita},m:{tavolo:1.03}}, [,scala]=misuraCapo(spec.forma)
  c.x=-1.3; c.y=.55; c.z=-4.83
  c.suolo=()=>.55
  const prec=[]
  for(let i=-hz;i<Math.ceil(65*60*hz/BPM);i++){
    const ciclo=i/hz*BPM/60, u=ciclo%32
    p.m.b=96-8*c.s+ciclo
    p.m.coro=eCoro(p.m.b)
    p.m.hey=eHey(p.m.b)
    p.t=p.m.b*60/BPM
    Persone.prototype.vive(p,1/hz)
    c.quadro(1/hz,-1)
    if(i<0)continue
    for(const [j,l] of ['L','R'].entries()){
      const a=palmo(c,l), x=a.x-c.x, y=a.y-c.y, z=a.z-c.z, s=j?-1:1
      if(prec[j])max('vel',a.distanceTo(prec[j])*hz)
      prec[j]=a
      if(!j && u>2.6 && u<6.2) {
        const h=c.posa.punto(new Vector3(),'Head',.128*scala,.09+.015*scala,.01*scala)
        max('cuffia',a.distanceTo(h))
      }
      const r=Math.hypot(x-s*.55,z-.55)
      if((j || !p.m.coro && !eCoro(p.m.b-1)) && (j ? (u>3.9&&u<5.6 || u>20&&u<21) : (u>11&&u<13.8 || u>27&&u<29))){
        contatti[j]++
        max('vinile',Math.abs(y-1.035))
        max('bordo',r-.153)
      }
      if(u>31&&u<31.95 && !p.m.coro && !eCoro(p.m.b-1)) max('tasti',Math.hypot(y-1.037,z-.42,x-s*((j ? .24 : .26)+.0165)))
      if(z>.35 && z<.72 && Math.abs(x)<.76)max('sotto',1.03-y)
    }
  }
}
console.log(misure)
if(!prima){
  assert.ok(contatti.every(n=>n>0),'piatto non campionato')
  assert.ok(misure.cuffia<.020,'palmo fuori dal padiglione')
  assert.ok(misure.tasti<.012,'mano fuori dal tasto')
  assert.ok(misure.vinile<.008 && misure.bordo===0,'palmo fuori dal disco')
  assert.ok(misure.sotto<.004,'mano sotto il piano')
  assert.ok(misure.vel<2.8,'scatto al cambio gesto')
}
