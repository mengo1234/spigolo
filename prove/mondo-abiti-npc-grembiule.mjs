// Node 24, nessuna compilazione o scena. Usa le formule scalari
// effettive del ricamo ed esamina i triangoli del capo indossato.
import assert from 'node:assert/strict'
import './figurante-pista.mjs'
import { DIRNDL } from '../src/dirndl.js'
import { vesti } from '../src/persone-guardaroba.js'
import { cuci } from '../src/persone-corpo.js'

const parte=DIRNDL.match(/float distanza = [^{}]+?float filo = [^;]+;/)?.[0]
assert(parte && parte.includes('float nastro ='))
const smoothstep=(a,b,x)=>{
  const t=Math.max(0,Math.min(1,(x-a)/(b-a)))
  return t*t*(3-2*t)
}
// Traduzione diretta delle sole assegnazioni scalari di questo modulo.
const valuta=new Function('smoothstep','p','y','px','dg','g',
  'const {abs,max,floor}=Math, fract=x=>x-floor(x);\n'+
  parte.replaceAll('float ','const ')+'\nreturn [nastro,filo]')
const misura=(x,y,px,dg=-.05,g=1)=>valuta(smoothstep,{x},y,px,dg,g)
const vicino=.0002
assert.deepEqual(misura(0,.578,vicino),[1,1])
assert.deepEqual(misura(0,.578,vicino,-.009),[0,0])
assert.deepEqual(misura(0,.578,vicino,-.05,0),[0,0])
assert.deepEqual(misura(0,.578,.0045),[1,0])
assert.deepEqual(misura(0,.578,.011),[0,0])
for (const px of [vicino,.001,.002,.0045,.008,.012]) {
  for(let i=-28;i<=28;i++) for(let j=-24;j<=24;j++) {
    const x=i*.0005,y=.578+j*.001
    const [n,f]=misura(x,y,px)
    assert(f>=0 && f<=n && n<=1)
    assert(.00032*n+.00048*f<=.000801)
    assert(Math.abs(f-misura(-x,y,px)[1])<1e-10)
    assert(Math.abs(f-misura(x+.028,y,px)[1])<1e-10)
    if(Math.abs(j)===24) assert.equal(n,0)
  }
}
for(const tipo of ['cameriera','dirndl']){
  const spec=vesti(tipo,19)
  const capi=spec.capi.filter(c=>c.n==='dirndl')
  assert.equal(capi.length,1)
  const numeri=[]
  for(let l=0;l<4;l++){
    const g=cuci([{...spec,riga:0,capi}],l)
    const A=g.attributes.position, ix=g.index.array
    let passaggi=0, min=Infinity, max=-Infinity
    for(let i=0;i<ix.length;i+=3){
      const ids=[ix[i],ix[i+1],ix[i+2]]
      const Y=ids.map(j=>A.getY(j))
      if(Math.min(...Y)>.578 || Math.max(...Y)<.578) continue
      // Intersezioni degli spigoli con la linea centrale della passamaneria.
      let interno=false
      for(let j=0;j<3;j++){
        const k=(j+1)%3
        if((Y[j]>.578)===(Y[k]>.578)) continue
        const t=(.578-Y[j])/(Y[k]-Y[j])
        const lerp=(a,b)=>a+(b-a)*t
        const x=lerp(A.getX(ids[j]),A.getX(ids[k]))
        const z=lerp(A.getZ(ids[j]),A.getZ(ids[k]))
        if(z<=0) continue
        const angolo=Math.abs(Math.atan2(x,z+.005))/1.5708
        const rg=.150+.215*((1.03-.578)/.53)**.72
        const dg=Math.max((angolo-(.235+.28*(1.035-.578)/.505))*1.5708*rg,.528-.578)
        if(misura(x,.578,vicino,dg)[0]>.99){
          interno=true
          min=Math.min(min,x)
          max=Math.max(max,x)
        }
      }
      if(interno) passaggi++
    }
    assert(passaggi>0 && min<-.056 && max>.056)
    numeri.push(passaggi)
  }
  console.log(tipo,'triangoli anteriori che attraversano il motivo',numeri)
}
