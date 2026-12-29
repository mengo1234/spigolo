// Misura la rotazione relativa alle ossa genitrici, anche quando il punto
// del polso resta fermo e l'avambraccio gira di colpo attorno al proprio asse.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { caricaCorpi, INDICE } from '../src/persone-corpo.js'
import { vesti } from '../src/persone-guardaroba.js'
import { Posa } from '../src/persone-ossa.js'
import { Corpo, AZIONI } from '../src/movimenti.js'
const rete=globalThis.fetch
try{
  globalThis.fetch=async f=>new Response(await readFile('public'+f))
  await caricaCorpi()
} finally { globalThis.fetch=rete }
const snodi=['L','R'].flatMap(l=>['Clavicle','UpperArm','Forearm','Hand','Thigh','Calf','Foot'].map(n=>l+'_'+n))
const nomi=Object.keys(AZIONI)
const prove=process.argv.slice(2)
const frequenze=process.env.HZ?[+process.env.HZ]:[30,60,90]
function persona(seme,x=0,z=0){
  const d=vesti(seme%2?'sciatore':'sciatrice',seme)
  const c=new Corpo(new Posa(d.forma,d.scala),seme)
  return Object.assign(c,{x,z,y:0,giro:0,suolo:()=>0})
}
function angolo(a,b,k) {
  let dot=0,aa=0,bb=0
  for(let i=k;i<k+4;i++){ dot+=a[i]*b[i]; aa+=a[i]*a[i]; bb+=b[i]*b[i] }
  return 360/Math.PI*Math.acos(Math.min(1,Math.abs(dot)/Math.sqrt(aa*bb)))
}
const righe=[]
for(const nome of prove.length?prove:nomi) {
  const max={nome,gradi:0}
  for(const hz of frequenze) for (const seme of [11,28]) {
    const dt=1/hz,c=persona(seme),vicini=[persona(15,.49),persona(16,-.49)], davanti=persona(22,0,.62)
    const m={x0:0,y0:0,z0:0,dx:.45,dz:.15,verso:1,bicchiere:1,quota:.46,tavolo:nome==='dj'?1.03:.76,
      punto:{x:-.19,y:1.41,z:.49},fase:0,come:'copre',fa:nome==='gioca'?'neve':nome==='siede'?'mangia':'saluta',vicini,davanti}
    const durata=nome==='instabile'?32:nome==='balla'?18:5
    let prima=null, velocita=0
    for(let i=-hz; i<=(durata+1)*hz;i++) {
      const t=i/hz, ascolta=t<0||t>=durata, az=ascolta?'sta':nome
      m.b=(t+1)*2.1
      m.ang=m.fase=Math.min(1,Math.max(0,t/durata))
      const v=az==='corre'?3.45:az==='cammina'?1.35:az==='vassoio'?1:0
      velocita+=Math.min(5*dt,Math.max(-5*dt,v-velocita))
      c.vz=velocita
      c.z+=c.vz*dt
      if(az==='abbraccio'||az==='trenino')for(const v of az==='abbraccio'?vicini:[davanti]){
        AZIONI.sta(v,t+1,{})
        v.quadro(dt,-1)
      }
      AZIONI[az](c,t+1,m)
      c.quadro(dt,-1)
      const q=c.posa.q
      if(prima&&t>=0)for(const osso of snodi){
        const gradi=angolo(q,prima,INDICE[osso]*4)*hz/60
        assert(Number.isFinite(gradi),[nome,seme,hz,t,osso].join(' '))
        if(gradi>max.gradi)Object.assign(max,{gradi,osso,seme,hz,t,az})
      }
      if(!prima)prima=q.slice()
      else prima.set(q)
    }
  }
  righe.push(max)
  console.log(nome,max.gradi.toFixed(2),max.osso,max.seme,max.hz,max.t.toFixed(3),max.az)
}
console.log('Scatti più ampi in gradi per 1/60 s')
console.table(righe.sort((a,b)=>b.gradi-a.gradi).slice(0,8))
const limiti={siede:16,sdraio:24,angelo:25,bagno:16,casca:17,balla:21,male:12,instabile:57,paura:34,cammina:40,corre:32,vassoio:26}
for(const {nome,gradi,osso} of righe)if(limiti[nome])assert(gradi<=limiti[nome],nome+' '+osso+' '+gradi)
