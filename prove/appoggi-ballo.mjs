// Scarpe cucite come nel gioco, impronta, allineamento e accento di cassa.
// Con --misura si può eseguire anche sulla precedente revisione.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { Vector3 } from 'three'
import { caricaCorpi,cuci } from '../src/persone-corpo.js'
import { Posa } from '../src/persone-ossa.js'
import { vesti } from '../src/persone-guardaroba.js'
import { calza } from '../src/scarpe-passo.js'
import { AZIONI,Corpo } from '../src/movimenti.js'
import { eHey,eCoro } from '../src/persone.js'
import { BPM } from '../src/schlager.js'

const rete=globalThis.fetch
try{
  globalThis.fetch=async f=>new Response(await readFile('public'+f))
  await caricaCorpi()
} finally {globalThis.fetch=rete}

const misura=process.argv.includes('--misura'),V=()=>new Vector3()
function battistrada(d,P,liv){
  const capi=d.capi.filter(e=>e.n==='scarponi'||e.n==='pedule')
  const g=cuci([{forma:d.forma,riga:0,capi}],liv)
  const {position:p,ossa4,pesi4}=g.attributes,paio=[[],[]],ossa=[]
  for(const i of new Set(g.index.array)){
    if(p.getY(i)>.04)continue
    const pesi=[]
    for(let j=4*i;j<4*i+4;j++){
      const peso=pesi4.array[j]/255
      if(!peso)continue
      const k=ossa4.array[j],v=V().fromBufferAttribute(p,i).sub(V().fromArray(P.r,k*3))
      pesi.push({peso,osso:ossa[k]??={k},v})
    }
    paio[p.getX(i)>0?0:1].push(pesi)
  }
  g.dispose()
  assert(paio.every(p=>p.length>8))
  const q=V(),assi=ossa.filter(Boolean)
  return i=>{
    // Per ogni quadro ricava una volta la quota e gli assi dell'osso.
    if(!i)for(const a of assi){
      a.h=P.punto(q,a.k).y
      a.x=P.punto(q,a.k,1,0,0).y-a.h
      a.y=P.punto(q,a.k,0,1,0).y-a.h
      a.z=P.punto(q,a.k,0,0,1).y-a.h
    }
    let min=Infinity
    for(const pesi of paio[i]){
      let h=0
      for(const {peso,osso:a,v} of pesi)h+=peso*(a.h+a.x*v.x+a.y*v.y+a.z*v.z)
      min=Math.min(min,h)
    }
    return min
  }
}

function balla(tipo,seme,hz,sul=false,liv=0){
  const d=vesti(tipo,seme),P=new Posa(d.forma,d.scala),c=new Corpo(P,seme,.85)
  calza(c,d,{})
  Object.assign(c,{x:2,z:-1.3,y:sul?.783:0,giro:1.2})
  const quota=battistrada(d,P,liv),prima=[null,null],interna=[],estesa=[]
  let sotto=0,deriva=0,sopra=0,passi=0,angolo=0,salto=0,passo=0,incrocio=5,piu=0,errore=0
  const ginocchio=V(),caviglia=V(),suola=V(),dt=1/hz
  const m={bicchiere:sul?1:-1,sul}
  for(let j=0;j<65*60/BPM*hz;j++){
    const t=j*dt,b=t*BPM/60
    m.b=b;m.coro=eCoro(b);m.hey=eHey(b)
    c.fermi=false;c.punte=0
    if(c.giroVoluto!==undefined){
      const q=c.giroVoluto-c.giro
      c.giro+=Math.atan2(Math.sin(q),Math.cos(q))*Math.min(1,dt*5)
    }
    AZIONI.balla(c,t,m)
    c.quadro(Math.min(dt,.12),-1)
    if(c.aria)salto++
    let appoggi=0
    for(const i of [0,1]){
      const f=c.piedi[i],lato=i?'R_':'L_'
      const h=quota(i)-c.y
      sotto=Math.min(sotto,h)
      if(c.aria||f.t<1){
        if(!c.aria){angolo=Math.max(angolo,Math.abs(f.punta));passo=Math.max(passo,h)}
        prima[i]=null
        continue
      }
      appoggi++
      P.punto(suola,lato+'Foot',0,-P.L.caviglia,0)
      P.punto(caviglia,lato+'Foot')
      P.punto(ginocchio,lato+'Calf').sub(caviglia)
      const g=f.g-f.s*.03
      const x=f.s*(ginocchio.x*Math.cos(g)-ginocchio.z*Math.sin(g))
      const z=ginocchio.x*Math.sin(g)+ginocchio.z*Math.cos(g)
      interna.push(x)
      estesa.push(Math.atan2(z,ginocchio.y)*180/Math.PI)
      if(prima[i])deriva=Math.max(deriva,prima[i].distanceTo(suola))
      else if(j&&!m.hey){passi++;errore=Math.max(errore,Math.abs(b-Math.round(b)))}
      prima[i]??=suola.clone()
      sopra=Math.max(sopra,h)
    }
    const a=c.piedi[0],r=c.piedi[1]
    incrocio=Math.min(incrocio,Math.hypot(a.x-r.x,a.z-r.z))
    if(!c.aria&&!appoggi)piu++
  }
  const mm=x=>+(x*1000).toFixed(2),p=x=>+x.toFixed(2)
  interna.sort((a,b)=>a-b); estesa.sort((a,b)=>a-b)
  if(!misura){
    const rigida=c.calzata.rigida
    assert(sotto>-.0002&&sopra<.0002&&deriva<.0002,'Battistrada a contatto o in volo '+tipo)
    assert(interna[0]>-.075&&interna[Math.floor(.05*interna.length)]>-.021,'Ginocchio troppo interno '+tipo)
    assert(angolo>(rigida?3:9)&&angolo<(rigida?5:14),'Inclinazione della suola '+tipo)
    assert(estesa.at(-1)<(rigida?34:48),'Inclinazione della tibia '+tipo)
    assert.equal(piu,0)
    assert(incrocio>.14&&passi>45&&passo>.05)
    assert(sul?!salto&&c.giroVoluto===undefined:salto>0)
    assert(errore<.11+BPM/(120*hz),'Accento lontano dalla cassa')
  }
  return {tipo,seme,hz,liv,angolo:p(angolo),sotto:mm(sotto),sopra:mm(sopra),deriva:mm(deriva),passo:mm(passo),entro:mm(interna[0]),p5:mm(interna[Math.floor(.05*interna.length)]),tibia:p(estesa.at(-1)),t95:p(estesa[Math.floor(.95*estesa.length)]),incrocio:mm(incrocio),piu,salto,passi,errore:p(errore)}
}
const casi=[['sciatrice',2,60],['tirolese',17,30],['leopardo',81,30],['anni80',11,30,true],['sciatore',17,30],['sciatrice',17,5,false,3],['dirndl',81,20,false,2],['sciatore',17,10,false,1]]
console.table(casi.map(c=>balla(...c)))

// Un saluto durante il passo non deve annullare in un quadro la guida del ginocchio.
for(const tipo of ['tirolese','sciatore']){
  const d=vesti(tipo,17),P=new Posa(d.forma,d.scala),c=new Corpo(P,17,.85)
  calza(c,d,{})
  Object.assign(c,{x:0,y:0,z:0,giro:0})
  const prima=[V(),V()],ora=V()
  let cambio=0,massimo=0
  for(let j=0;j<800;j++){
    const t=j/60,b=t*BPM/60
    c.fermi=false;c.punte=0
    if(c.giroVoluto!==undefined)c.giro+=(c.giroVoluto-c.giro)*5/60
    const fase=j%210
    if(fase>=148)AZIONI.accoglie(c,t,{fa:'saluta'})
    else AZIONI.balla(c,t,{b,coro:eCoro(b),hey:eHey(b)})
    c.quadro(1/60,-1)
    for(const i of [0,1]){
      P.punto(ora,i?'R_Calf':'L_Calf')
      if(j&&(fase>=148||fase<=16)){
        const mm=ora.distanceTo(prima[i])*1000
        if(fase===148||fase===0)cambio=Math.max(cambio,mm)
        massimo=Math.max(massimo,mm)
      }
      prima[i].copy(ora)
    }
  }
  console.log(tipo,'saluto a 60 Hz in mm', {cambio,massimo})
  if(!misura)assert(cambio<26&&massimo<44)
}
