// node prove/partenze-corsa.mjs
// Con --gioco prova anche gli ingressi di Persone.scappa.
import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { caricaCorpi } from '../src/persone-corpo.js'
import { vesti } from '../src/persone-guardaroba.js'
import { Posa } from '../src/persone-ossa.js'
import { Persone } from '../src/persone.js'
import { Corpo, AZIONI, B } from '../src/movimenti.js'
import { raccordaCorsa, velocitaArrivo } from '../src/partenze-corsa.js'
import { CORSE } from '../src/partenze-registrate.js'

const rete=globalThis.fetch
try{
  globalThis.fetch=async f=>new Response(await readFile('public'+f))
  await caricaCorpi()
}finally{ globalThis.fetch=rete }
assert.equal(CORSE.length,4)
for(const v of CORSE)assert.equal(v.length,25*28)
for(const v of [0,.9,1.4,1.8])assert.equal(velocitaArrivo(v,0),v)
// Entrare nell'inquadratura in piena corsa non è una partenza da fermo.
const inCorsa={vx:0,vz:3.4,T:new Float32Array(57).fill(1),moto:{w:0,az:0}}
const T=inCorsa.T.slice()
for(const t of [0,.05,.10,.15,.20,1.6])raccordaCorsa(inCorsa,t,B)
assert.deepEqual(inCorsa.T,T)

const arti=['L_Hand','R_Hand','L_Forearm','R_Forearm','L_UpperArm','R_UpperArm','Pelvis','Head']
const gioco=process.argv.includes('--gioco')
let appoggio=0,contatti=0,campioni=0,arrivo=0,mani=0,gomiti=0,pettoAvanti=0,pettoIndietro=0
let partenze=0,arresti=0
function corsa(hz,v,seme){
  const soccorso=v===2.6
  const spec=vesti(seme===9?'sciatrice':'sciatore',seme)
  const c=new Corpo(new Posa(spec.forma,spec.scala),seme)
  c.suolo=()=>0
  const dt=1/hz, soglia=soccorso?.75:1,meta={x:0,z:8}
  const p={corpo:c,gruppo:{ostacoli:[],calma:1},rif:{stato:soccorso?'paura':'fugge'},meta,
    seme,t:0,tf:0,m:{},vf:v,reaz:soccorso?'aiuta':'fugge',amico:{corpo:meta,rif:{stato:'giu'}}}
  const pratica=Persone.prototype
  AZIONI.sta(c,0,p.m)
  c.quadro(dt,-1)
  let fermi=null,prima=null,v0=0,finito=false,spinta=false,stop=false
  for(let j=1;j<=hz*6;j++){
    const t=p.t=j*dt
    const resto=meta.z-c.z-soglia
    if(gioco) pratica.scappa(p,dt)
    else {
      c.fretta=1.25
      pratica.versoPunto(p,meta.x,meta.z,velocitaArrivo(v,resto),dt)
      AZIONI.corre(c,t,p.m)
    }
    if(t-c.partito<.5)spinta=true
    if(t-c.frenata<.5)stop=true
    c.quadro(dt,-1)
    const punti=arti.map(n=>{const p={};c.posa.punto(p,n);return p})
    if(prima)for(let i=0;i<arti.length;i++){
      const a=punti[i],b=prima[i]
      const s=Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)*hz
      assert(Number.isFinite(s))
      if(i<2)mani=Math.max(mani,s)
      else if(i<4)gomiti=Math.max(gomiti,s)
      campioni++
    }
    if(t<=.8)pettoAvanti=Math.max(pettoAvanti,c.X[B.sx])
    if(resto<1.6)pettoIndietro=Math.min(pettoIndietro,c.X[B.sx])
    for(let i=0;i<2;i++){
      const a=c.piedi[i],b=fermi?.[i]
      if(a.t===1&&b?.t===1){
        appoggio=Math.max(appoggio,Math.hypot(a.x-b.x,a.z-b.z))
        contatti++
      }
    }
    if(resto<=0){
      arrivo=Math.max(arrivo,v0)
      finito=true
      break
    }
    v0=Math.hypot(c.vx,c.vz)
    prima=punti
    fermi=c.piedi.map(({x,z,t})=>({x,z,t}))
  }
  assert(finito)
  if(spinta)partenze++
  if(stop)arresti++
}
for(const hz of [30,60,90])for(const v of [2.6,2.9,3.8,4.1])for(const seme of [9,15,2])corsa(hz,v,seme)
console.log({gioco,partenze,arresti,contatti,campioni,arrivo,appoggio,mani,gomiti,pettoAvanti,pettoIndietro})
assert.equal(partenze,36)
assert.equal(arresti,36)
assert(contatti>1000&&campioni>35000)
assert(appoggio<1e-5)
assert(mani<10&&gomiti<8.5)
assert(pettoAvanti<30&&pettoIndietro< -3&&pettoIndietro> -15)
assert(arrivo<.8)
