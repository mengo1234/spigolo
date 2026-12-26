// node prove/angolazione-sci.mjs — stesso AltriSciatori e stessa IK, con e senza la fase dell'arco.
import assert from 'node:assert/strict'
import { Vector3, Quaternion } from 'three'
import { INDICE as I } from '../src/persone-corpo.js'
import { AltriSciatori } from '../src/gente-pista.js'
import { ANGOLI } from '../src/angoli-registrati.js'
import { sciatore } from './figurante-pista.mjs'
import { centroPresa } from './centro-presa.mjs'
import { arcoPista } from './arco-pista.mjs'

const gr = 180/Math.PI, A = AltriSciatori.prototype
function nuovo(i, liv, tipo, tavola = false) {
  const fig = sciatore(i, liv, tavola, tipo)
  fig.n.maglie.push({morphTargetInfluences:[]},{morphTargetInfluences:[]})
  fig.n.g.rotation.x = .27
  fig.n.g.position.y = .03
  return fig
}
function avanza({n, vai}, {n: stato, mosse}, dt, prima) {
  Object.assign(n, stato)
  A.muovi(n,...mosse)
  if (prima) n.onda = 0 // tolto soltanto il riferimento della nuova angolazione
  vai(dt)
}
function angoli(P) {
  const z = i => new Vector3().fromArray(P.P,I[i]*3)
  const q = i => new Quaternion().fromArray(P.R,I[i]*4)
  const su = new Vector3(0,1,0).applyQuaternion(q('Spine2')).applyQuaternion(q('Pelvis').invert())
  const ginocchio = l => z(l+'_Calf').sub(z(l+'_Thigh')).angleTo(z(l+'_Foot').sub(z(l+'_Calf')))*gr
  return [Math.atan2(su.z,su.y)*gr, Math.asin(su.x)*gr, ginocchio('R'), ginocchio('L')]
}
const V = () => new Vector3(), v = V(), p = V()
let presa = 0, attacco = 0, puntale = 0, polso = 0, gomito = 0, velocita = 0, min = 180, max = 0, campioni = 0
function contatti(o, ultime, dt) {
  const {P, k} = o, punto = b => P.punto(V(),I[b])
  for (let h=0;h<2;h++) {
    const l = h?'R_':'L_', mano = punto(l+'Hand'), e = punto(l+'Forearm')
    const av = mano.clone().sub(e)
    gomito = Math.max(gomito,gr*av.angleTo(e.clone().sub(punto(l+'UpperArm'))))
    polso = Math.max(polso,gr*av.angleTo(punto(l+'Finger2').sub(mano)))
    if (ultime[h]) velocita = Math.max(velocita,e.distanceTo(ultime[h])/dt)
    ultime[h] = e
    presa = Math.max(presa, v.setFromMatrixPosition(o.aste.m[h]).distanceTo(centroPresa(P,k,h,p)))
    puntale = Math.min(puntale,v.set(0,-1.113,0).applyMatrix4(o.aste.m[h]).y)
    attacco = Math.max(attacco, punto(l+'Foot').distanceTo(v.set(0,P.L.caviglia*P.scala + o.quotaSuola,-.03).applyMatrix4(o.sci.m[h])))
    campioni++
  }
}
function prova(i, liv, tipo, fps, intensita = 1) {
  const prima = nuovo(i,liv,tipo), dopo = nuovo(i,liv,tipo)
  const durata = liv === 2 ? 2.4 : 4, n = Math.round(durata*fps), ultime = []
  const errori = [[0,0,0,0],[0,0,0,0]]
  let apice
  for (let j=-n/2; j<n; j++) {
    const passo = arcoPista(liv,j/fps,intensita)
    avanza(prima,passo,1/fps,true)
    avanza(dopo,passo,1/fps,false)
    if (j<0) continue
    const a = angoli(prima.o.P), b = angoli(dopo.o.P)
    assert.deepEqual(prima.o.X,dopo.o.X,'modificati comandi o appoggi della figura')
    contatti(dopo.o,ultime,1/fps)
    min=Math.min(min,b[2],b[3]); max=Math.max(max,b[2],b[3])
    const dx = j<n/2, u = (j*16/n)%8, k = Math.floor(u)*4
    for (let h=0;h<4;h++) {
      const dato = (dx||h<2?h:5-h)+k
      const bersaglio = (ANGOLI[dato]+(u%1)*(ANGOLI[dato+4]-ANGOLI[dato])) * (h===1&&!dx?-1:1)
      errori[0][h] += Math.abs(a[h]-bersaglio)/n
      errori[1][h] += Math.abs(b[h]-bersaglio)/n
    }
    if(j===n/4) apice = b
  }
  const dec = q => q.map(x=>+x.toFixed(2))
  console.log(i,liv,fps,intensita,'errore medio prima e dopo (°)',...errori.map(dec),'apice',dec(apice))
  if (intensita === 1) {
    for(let i=0;i<4;i++)assert(errori[1][i]<errori[0][i]*.7, 'scarto eccessivo nel canale '+i)
    assert(apice[2]-apice[3]>18 && apice[1]>10,'manca l’angolazione verso la gamba esterna')
  }
}
for(const [i,tipo] of [[4,'sciatore'],[13,'sciatrice'],[21,'sciatrice']]) {
  for(const liv of [1,2]) prova(i,liv,tipo,i===4?30:i===13?60:90)
}
prova(8,2,'sciatore',60,.5)
console.log({campioni,presa,attacco,puntale,polso,gomito,velocita,min,max})
assert(presa<.00005 && attacco<.001 && puntale>-.018)
assert(polso<51 && gomito<140 && velocita<5)
assert(min>8 && max<110)
for(const extra of [{liv:0},{tavola:true},{bimbo:true},{amp:0,curva:0},{vc:0},{stato:'fermo'},{stato:'frena'},{giu:.35},{plow:1},{molla:1}]) {
  const coppia = [0,1].map(()=>nuovo(8,extra.liv??2,'sciatore',extra.tavola))
  for(let f=0;f<18;f++) {
    const passo = arcoPista(extra.liv??2,f/60,extra.amp===0?0:1)
    Object.assign(passo.n,extra)
    coppia.forEach((fig,h)=>avanza(fig,passo,1/60,!h))
    for(const k of ['P','R'])assert.deepEqual(coppia[0].o.P[k],coppia[1].o.P[k],'cambiata posa esclusa '+JSON.stringify(extra))
  }
}
for(const modo of ['sosta','salto']) {
  const fig = nuovo(4,2,'sciatore')
  let prima = 0
  for(let j=0;j<90;j++) {
    const passo = arcoPista(2,j/60)
    if(j>=36 && j<60) {
      if(modo==='sosta') passo.n.stato='arriva'
      else passo.n.salto={t:(j-36)/60}
    } else Object.assign(passo.n,{stato:'scia',salto:null})
    avanza(fig,passo,1/60,false)
    const w=fig.o.passo.arco
    assert(Math.abs(w-prima)<.084 && w>=0 && w<=1)
    if(j===55)assert.equal(w,0)
    if(j===35||j===89)assert.equal(w,1)
    prima=w
  }
}
