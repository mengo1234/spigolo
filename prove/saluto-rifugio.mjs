import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {caricaCorpi,INDICE} from '../src/persone-corpo.js'
import {vesti} from '../src/persone-guardaroba.js'
import {Posa} from '../src/persone-ossa.js'
import {Corpo,AZIONI,B} from '../src/movimenti.js'
const rete=globalThis.fetch
try{
  globalThis.fetch=async f=>new Response(await readFile('public'+f))
  await caricaCorpi()
}finally{globalThis.fetch=rete}
let prove=0,stacco=0,picco=0,distanza=1
const ritmi=new Set(),gesti=new Set()
for(const hz of [30,60,90])for(const seme of [1,3,5,7,9,13,15,19]){
  const d=vesti(seme%3?'sciatore':'sciatrice',seme)
  const c=new Corpo(new Posa(d.forma,d.scala),seme)
  Object.assign(c,{x:0,z:0,y:0,giro:0,suolo:()=>0})
  const m={fa:'saluta',verso:{x:.5,y:1.55,z:2}}
  let prima,alto=0,basso=0,cambi=0,lato=0,fermo
  const p=c.posa.P,r=INDICE.R_Hand*3,a=INDICE.R_UpperArm*3
  for(let i=-hz;i<4*hz;i++){
    const t=i/hz
    if(t<0||t>=3.2)AZIONI.sta(c,t+21,{})
    else AZIONI.accoglie(c,t+21,m)
    c.quadro(1/hz,-1)
    if(i===0)fermo=c.piedi.map(f=>[f.x,f.z])
    if(i>=0)c.piedi.forEach((f,j)=>{stacco=Math.max(stacco,Math.hypot(f.x-fermo[j][0],f.z-fermo[j][1]))})
    if(prima)picco=Math.max(picco,Math.hypot(p[r]-prima[0],p[r+1]-prima[1],p[r+2]-prima[2])*hz)
    prima=[p[r],p[r+1],p[r+2]]
    if(i>=0){
      alto=Math.max(alto,p[r+1])
      if(t>3.1)basso=Math.max(basso,p[r+1])
      distanza=Math.min(distanza,Math.hypot(p[r]-p[a],p[r+1]-p[a+1],p[r+2]-p[a+2]))
      if(c.T[B.ditaR]>.99){
        const l=Math.sign(c.T[B.R+6]-.06)
        if(l!==lato)cambi++
        lato=l
        if(t===1)ritmi.add(c.T[B.R])
      }
    }
  }
  gesti.add(cambi)
  assert(alto>1.65&&basso<1.17&&cambi>=4,[hz,seme,alto,basso,cambi].join(' '))
  AZIONI.accoglie(c,60,m)
  assert.equal(c.cenno.da,60)
  prove++
}
console.log({prove,picco,distanza,stacco,ritmi:ritmi.size,gesti:[...gesti]})
assert(ritmi.size>=6&&gesti.size>=2&&stacco<1e-5&&distanza>.16&&picco<6.5)
