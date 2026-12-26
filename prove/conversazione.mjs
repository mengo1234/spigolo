// node prove/conversazione.mjs — fase, gesti, prese, occhi e bocca degli NPC
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { Quaternion, Vector3 } from 'three'
import { caricaCorpi, INDICE } from '../src/persone-corpo.js'
import { vesti } from '../src/persone-guardaroba.js'
import { Posa } from '../src/persone-ossa.js'
import { Corpo, AZIONI, B } from '../src/movimenti.js'
import { conversazione, maniInAscolto } from '../src/conversazione.js'
import { gestoSorso } from '../src/gesto-sorso.js'

const rete=globalThis.fetch
try{
  globalThis.fetch=async f=>new Response(await readFile('public'+f))
  await caricaCorpi()
}finally{globalThis.fetch=rete}

// Tutti i canali esterni al braccio libero restano identici anche con presa a sinistra.
for(const bicchiere of [0,1])for(const tav of [0,.783])for(let n=0;n<36;n++){
  const c={T:Float32Array.from({length:57},(_,i)=>i/50),seme:8,s:4.7}
  maniInAscolto(c,B)
  const prima=c.T.slice(),o=bicchiere?B.L:B.R
  conversazione(c,B,{bicchiere},n/12,tav)
  for(let i=0;i<prima.length;i++)if(i<o||i>=o+14)assert.equal(c.T[i],prima[i], 'canale '+i)
}

const snodi=['L_Hand','R_Hand','L_Forearm','R_Forearm','L_UpperArm','R_UpperArm']
const misure={}
for(const seduto of [false,true]){
  const max=misure[seduto?'seduto':'in piedi']={prove:0,polso:0,gomito:0,velBordo:0,angolo:0,angBordo:0,stacco:1,distanza:1}
  const gesti=new Set()
  for(const [seme,bicchiere,mani,libere] of [[1,-1,'conserte'],[5,-1,'tasche'],[3,1],[8,0],[6,-1,undefined,true],[7,-1]])for(const tipo of [0,1,2]){
    const hz=[30,60,90][(seme+tipo)%3]
    const spec=vesti(seme%2===0?'sciatrice':'sciatore',seme)
    const c=new Corpo(new Posa(spec.forma,spec.scala),seme)
    c.suolo=()=>0
    const m={fa:'parla',quota:.472,tavolo:.783,centro:{x:.8,y:1.3,z:1.4},bicchiere,mani,libere,b:0}
    const p={cose:bicchiere<0?[]:[{lato:bicchiere?'R':'L',tipo:bicchiere?'boccale':'vino'}],pieno:.8}
    const avvio=6+tipo-seme%3, ritmo=seduto?.09:.11, tempo=.5/ritmo
    let prec
    for(let i=-hz;i<=Math.ceil((tempo+.85)*hz);i++){
      const u=i/hz,t=(avvio-c.s*(seduto?.40:.31))/ritmo+u
      if(seduto)gestoSorso(c,t,m,p)
      else {AZIONI.parla(c,t,m);if(bicchiere>=0)gestoSorso(c,t,m,p,'parla')}
      c.quadro(1/hz,-1)
      const punti=snodi.map(l=>new Vector3().fromArray(c.posa.P,3*INDICE[l]))
      const rot=snodi.map(l=>new Quaternion().fromArray(c.posa.q,4*INDICE[l]).normalize())
      if(i===Math.round(tempo*hz*.5)&&seme===3)gesti.add(punti[0].toArray().map(x=>x.toFixed(2)).join(','))
      const bordo=Math.abs(u)<.45||Math.abs(u-tempo)<.45
      if(seduto&&u>-.5)for(let l=0;l<2;l++)if(l!==bicchiere)max.stacco=Math.min(max.stacco,punti[l].y*spec.scala-m.tavolo)
      if(prec&&u>-.5){
        for(let l=0;l<snodi.length;l++)if(l%2!==bicchiere){
          const nome=l<2?'polso':'gomito', angolo=rot[l].angleTo(prec.rot[l])*180/Math.PI*hz/60
          const v=punti[l].distanceTo(prec.punti[l])*spec.scala*hz
          max[nome]=Math.max(max[nome],v)
          if(angolo>max.angolo){max.angolo=angolo;max.caso=[seme,tipo,u.toFixed(2),snodi[l]].join(' ')}
          if(bordo){
            max.velBordo=Math.max(max.velBordo,v)
            max.angBordo=Math.max(max.angBordo,angolo)
          }
        }
        if(punti[0].distanceTo(punti[1])*spec.scala<max.distanza)max.dove=[seme,tipo,u.toFixed(2),...punti.slice(0,2).flatMap(v=>v.toArray().map(x=>x.toFixed(2)))].join(" ")
        max.distanza=Math.min(max.distanza,punti[0].distanceTo(punti[1])*spec.scala)
      }
      prec={punti,rot}
    }
    max.prove++
  }
  assert.equal(gesti.size,3)
}
console.table(misure)
for(const m of Object.values(misure)){
  assert(m.velBordo<1.6&&m.angBordo<11,m.caso)
  assert(m.angolo<13&&m.polso<1.6&&m.gomito<1.1,m.caso)
  assert(m.distanza>.078,m.dove)
}
assert(misure.seduto.stacco>.028)
assert(misure.seduto.velBordo<.75)
