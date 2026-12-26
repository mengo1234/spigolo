// Posizioni dalle maglie di gioco, anche nel mezzo di due passi. Quote in m.
import { Vector3 } from 'three'
import { modella, sarto } from '../src/folla.js'
import assert from 'node:assert/strict'
const V=()=>new Vector3()
let appoggi=0, passi=0, scarto=0, minimo=10, massimo=0
for(const [tipo,id,l,indici] of [
  ['fermo',0,0,[0,1,2,3,4,5,8,9,10,11]], ['scia',0,0,[12,13]],
  ['fila-imbottita',9,'coda',[0]], ['fila-imbottita',1,'coda',[0]], ['fila-imbottita',2,'coda',[0]],
  ['imbarco',1,'vicino',[0,1,2,3,4,5,0,6]],
]){
  const g=modella(tipo,id,l), fila=tipo==='fila-imbottita', marcia=tipo==='imbarco'
  const I=g.index.array.filter(i=>g.userData.zone[i]>>6===sarto.PARTE.bastone)
  const n=l?3:5, settori=l?5:7
  assert.equal(I.length/6,l?77:187)
  for(const [k,a] of indici.entries())for(let j=0;j<(marcia?30:1);j++){
    const b=indici[k+1]??a
    const punto=(i,m)=>{
      const p=V().fromBufferAttribute(g.attributes.position,i)
      if(m)p.add(V().fromBufferAttribute(g.morphAttributes.position[m-1],i))
      return p
    }
    const centro=(inizio,N,h=0)=>{
      const p=V()
      for(let u=0;u<N;u++){
        const i=I[inizio+6*u+h]
        p.add(punto(i,a).lerp(punto(i,b),j/30))
      }
      return p.divideScalar(N)
    }
    for(const i of [0,1]){
      const da=i*I.length/2, inizio=da+12*n+6*settori*(l?1:2)
      const punta=centro(da+6*n,n)
      const presa=centro(inizio,settori).lerp(centro(inizio,settori,1),.5)
      const delta=Math.abs(presa.distanceTo(punta)-1.10)
      if(!j)assert(delta<1e-6)
      scarto=Math.max(scarto,delta)
      if(marcia){
        passi++
        minimo=Math.min(minimo,punta.y)
        massimo=Math.max(massimo,punta.y)
      } else if(fila||sarto.giunti(sarto.mosse(false,tipo==='fermo')[a]).bastoni[i].piantato) {
        appoggi++
        assert(punta.y<0 && punta.y>-.025)
      }
    }
  }
  g.dispose()
}
console.log({appoggi,passi,scarto,minimo,massimo})
assert(appoggi>=24 && passi>=420 && minimo>.01 && massimo<.065 && scarto<.001)
