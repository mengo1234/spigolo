// node prove/rigidi-medi.mjs. Confronta la superficie visibile dello
// scarpone medio con quella vicina, in mm², nelle stesse sei viste.
import assert from 'node:assert/strict'
import { scarpe, PIEDE } from '../src/scarpe-gente.js'
import { PASSO, SCALA } from '../src/capelli.js'
const lato=420, si=Math.sin(PIEDE.gira), co=Math.cos(PIEDE.gira)
function vista(l,angolo) {
  const g=scarpe('scarponi',l), p=[], colore=new Uint8Array(lato*lato)
  const z=new Float32Array(lato*lato).fill(-Infinity)
  const s=Math.sin(angolo*Math.PI/180), c=Math.cos(angolo*Math.PI/180)
  for(let i=0;i<g.n/2;i++) {
    const o=i*PASSO, h=o/2
    const x=g.i16[h]*SCALA-PIEDE.x, y=g.i16[h+1]*SCALA, w=g.i16[h+2]*SCALA-PIEDE.z
    const u=x*co-w*si, v=x*si+w*co
    // Senza prospettiva, un pixel per millimetro. Il punto di vista
    // è circa undici gradi sopra il piano degli sci.
    const d=u*s+v*c
    p.push([lato/2+1000*(u*c-v*s),80+1000*(y*.98-d*.2),d*.98+y*.2,y,g.u8[o+9]+1])
  }
  for(let j=0;j<g.m/2;j+=3) {
    const a=p[g.i[j]], b=p[g.i[j+1]], c=p[g.i[j+2]]
    const x=b[0]-a[0], y=b[1]-a[1], X=c[0]-a[0], Y=c[1]-a[1]
    const det=x*Y-y*X
    if(det<=0)continue
    for(let i=Math.ceil(Math.min(a[0],b[0],c[0]));i<=Math.max(a[0],b[0],c[0]);i++) {
      for(let k=Math.ceil(Math.min(a[1],b[1],c[1]));k<=Math.max(a[1],b[1],c[1]);k++) {
        const u=((i-a[0])*Y-(k-a[1])*X)/det, v=(x*(k-a[1])-y*(i-a[0]))/det
        if(u<0 || v<0 || u+v>1)continue
        const d=(1-u-v)*a[2]+u*b[2]+v*c[2], q=k*lato+i
        if(d<=z[q])continue
        z[q]=d
        // Sopra l’orlo dello sciatore si vede il pantalone.
        colore[q]=(1-u-v)*a[3]+u*b[3]+v*c[3]>.112 ? 0 : a[4]
      }
    }
  }
  return colore
}
for(const angolo of [-75,-35,0,35,75,125]) {
  const a=vista(0,angolo), b=vista(1,angolo)
  let sagoma=0,cambio=0,unione=0,metallo=0,profilo=0
  for(let i=0;i<a.length;i++) {
    if(!a[i]&&!b[i])continue
    unione++
    if(!a[i]||!b[i])sagoma++
    if(a[i]!==b[i])cambio++
    if(b[i]===5)metallo++
    if(b[i]===2)profilo++
  }
  console.log(angolo,'° sagoma', (100*sagoma/unione).toFixed(2), '%, tinta', (100*cambio/unione).toFixed(2),'%, metallo',metallo,'mm², riporti',profilo,'mm²')
  assert(sagoma/unione<.04 && cambio/unione<.27, `scarto tra i due livelli a ${angolo}°`)
  // Da dietro resta in vista un capo solo delle leve: lo snodo sta sotto l’orlo.
  assert(metallo>(angolo>90 ? 450 : 700) && profilo>2500, `leve e nervature poco visibili a ${angolo}°`)
}
