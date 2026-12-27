// Misure tra gli estremi reali dello sci nelle due istanze in movimento.
import assert from 'node:assert/strict'
import { Box3, Vector3 } from 'three'
import { sciatore } from './figurante-pista.mjs'
import { Posa } from '../src/persone-ossa.js'
import { vesti } from '../src/persone-guardaroba.js'
import { geometriaAttrezzo } from '../src/attacchi.js'
import { geometriaPista, geometriaGente, sceltaGente } from '../src/attrezzi-gente.js'
import { formaSci } from '../src/attrezzi-grafiche.js'

const punta = new Vector3(), coda = new Vector3()
function lunghezza(g,m) {
  const box = new Box3().setFromBufferAttribute(g.attributes.position)
  punta.set(0,0,box.max.z)
  coda.set(0,0,box.min.z)
  if (m) { punta.applyMatrix4(m); coda.applyMatrix4(m) }
  return punta.distanceTo(coda)
}
const uguale = (a,b) => assert.ok(Math.abs(a-b)<.0001, a+' contro '+b)
for (const l of [0,1,2]) {
  const libero = geometriaAttrezzo('folletto',l), calzato = geometriaAttrezzo('folletto',l,true)
  uguale(lunghezza(libero),1.22)
  uguale(lunghezza(calzato),1.55)
  assert.equal(calzato.morphAttributes.position.length,3)
  libero.dispose(); calzato.dispose()
}
const adulti=[], piccoli=[]
for (let i=0;i<36;i++) {
  const bimbo=i>=18, tipo=bimbo?(i%2?'bambino':'bambina'):(i%2?'sciatore':'sciatrice')
  const {o,vai}=sciatore(i,1,false,tipo)
  const spec=vesti(tipo,i*7+3,{cappello:true,casco:true})
  const scala=spec.scala*(bimbo?1:.96)
  o.P=new Posa(spec.forma,scala)
  o.k=bimbo?.73:1
  o.C.bimbo=bimbo
  const id=sceltaGente(i*5+2,bimbo).sci, f=formaSci(id)
  const attesa=scala*(bimbo?1.55:f.avanti+f.dietro)
  o.sci.userData.forme=['vicino','medio'].map(l=>geometriaPista(id,l))
  o.ferri.push(o.sci)
  for(const d of [2,22,2]) {
    vai(1/60,d)
    assert.equal(o.sci.geometry,geometriaPista(id,d===2?'vicino':'medio'))
    for(const m of o.sci.m) uguale(lunghezza(o.sci.geometry,m),attesa)
  }
  if(bimbo) uguale(lunghezza(geometriaGente(id,'vicino')),1.22)
  ;(bimbo?piccoli:adulti).push(attesa)
}
for(const [tipo,l] of [['adulti',adulti],['bambini',piccoli]])
  console.log(tipo,Math.round(100*Math.min(...l)),Math.round(100*Math.max(...l)),'cm')
