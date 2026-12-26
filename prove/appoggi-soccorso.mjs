// node prove/appoggi-soccorso.mjs — gli sci nascosti non trascinano il ferito nella neve.
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { sciatore } from './figurante-pista.mjs'
import { S } from '../src/figure-soccorso.js'

const v=new Vector3()
let massimo=0,appoggio=0
for(const tipo of ['sciatore','sciatrice']) {
  const {n,o,vai}=sciatore(6,1,false,tipo)
  const pesi=n.maglie[0].morphTargetInfluences
  const quota=i=>o.P.punto(v,i?'R_Foot':'L_Foot',0,-o.P.L.caviglia,0).y
  const prima=[0,0]
  Object.assign(n,{vc:0,stato:'fermo',forma:'ferma'})
  for(let f=0;f<60;f++)vai(1/60)
  for(const i of [0,1])prima[i]=quota(i)
  for(const forma of ['soccorso','ferma']){
    n.forma=forma
    for(let f=0;f<65;f++) {
      vai(1/60, f%5===0 ? 18 : 3)
      for(const i of [0,1]){
        const y=quota(i)
        massimo=Math.max(massimo,Math.abs(y-prima[i]))
        prima[i]=y
        assert(y>-.001&&y<.14,'Piede fuori dalla neve o dall’attacco')
        if(forma==='soccorso'){
          assert(o.sci.m[i].elements[13]<-.8,'Sci ancora ai piedi')
          if(f>45)appoggio=Math.max(appoggio,Math.abs(y))
        } else if(f>45)assert(y>.027,'Scarponi sotto la piastra')
      }
    }
  }
  n.forma='soccorso'
  for(const [posa,lato] of [[S.ginocchio,0],[S.seduto,1],[S.dolore,1],[S.croceA,0]]) {
    pesi.fill(0);pesi[posa-1]=1
    for(let j=0;j<52;j++)vai(1/60)
    appoggio=Math.max(appoggio,Math.abs(quota(lato)))
  }
}
console.log('Scarto in appoggio e massimo passo nel cambio degli sci in mm',appoggio*1000,massimo*1000)
assert(appoggio<.001&&massimo<.009)
