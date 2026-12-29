// Controllo CPU del materiale, senza compilazione GLSL o render.
import assert from 'node:assert/strict'
import './figurante-pista.mjs'
import { DIRNDL } from '../src/dirndl.js'
import { vesti } from '../src/persone-guardaroba.js'
import { cuci } from '../src/persone-corpo.js'

const bordo=DIRNDL.match(/float risvolto = [^;]+;/)[0]
const nastro=DIRNDL.match(/float distanza = [^{}]+?col = mix\(col, t3, [^;]*centro\);/)[0]
const valuta=new Function('p','y','px','pg','dg','col','gonna','t3',`
  const {abs,max,floor}=Math, fract=x=>x-floor(x)
  const smoothstep=(a,b,x)=>{
    if(!(a<b))throw Error('intervallo')
    const t=max(0,Math.min(1,(x-a)/(b-a)))
    return t*t*(3-2*t)
  }
  const mix=(a,b,t)=>a+(b-a)*t
  const g=1-smoothstep(-pg,pg,dg)
  ${(bordo+nastro).replaceAll('float ','const ')}
  return [risvolto,filo,fondo,centro,col]
`)
const misura=(px,dg=-.05,y=.578,x=0)=>valuta({x},y,px,Math.max(px,.0003),dg,1,0,1).slice(0,4)
assert.deepEqual(misura(.0002),[0,1,0,0])
assert.deepEqual(misura(.012,-.005),[0,0,0,0])
for(const dist of [3.66457672291512,3.74437365221857]){
  // panca 11, passo 120, stima frontale. Le pieghe cambiano fwidth.
  const px=2*dist*Math.tan(53*Math.PI/360)/900
  const [,filo,fondo,centro]=misura(px)
  assert(filo<.06 && fondo>.94 && centro>.94)
  assert(misura(px,-.005)[0]>.99)
  assert(misura(px,-.05,.588)[3]===0)
  assert(misura(px*1.6)[3]>.6)
  // Canale verde lineare approssimato per la palette prugna.
  const canal=y=>valuta({x:0},y,px,px,-.05,.275,.014,.847)[4]
  const contrasto=canal(.578)-canal(.586)
  assert(contrasto>.15)
  console.log({dist,px,filo,fondo,centro,contrasto})
}
for(let i=1;i<=70;i++){
  const px=i*.0002
  for(let j=-50;j<=20;j++){
    const [r,f,b,c]=misura(px,j*.001,.578+j*.0005,j*.001)
    assert(r>=0 && r<=1 && f>=0 && c>=0 && c<=b && b+f<=1.000001)
    if(j>=12 || px>=.012)assert.equal(r+b+c+f,0)
    if(j>=-13)assert(b+c+f<1e-14)
  }
}
for(const tipo of ['cameriera','dirndl']){
  const spec=vesti(tipo,10396)
  const capi=spec.capi.filter(c=>c.n==='dirndl')
  assert.equal(capi.length,1)
  for(let l=0;l<4;l++){
    const g=cuci([{...spec,riga:69,capi}],l)
    const p=g.attributes.position
    let tagli=0
    for(let i=0;i<g.index.count;i+=3){
      const ids=[0,1,2].map(j=>g.index.getX(i+j))
      const y=ids.map(j=>p.getY(j))
      if(ids.every(j=>p.getZ(j)>0) && Math.min(...y)<.578 && Math.max(...y)>=.578)tagli++
    }
    assert(tagli>0)
    console.log(tipo,l,g.index.count/3,tagli)
    g.dispose()
  }
}
