// node prove/pedule.mjs. Le pedule nel guardaroba del bar e della festa.
import assert from 'node:assert/strict'
import { Vector3, Triangle } from 'three'
import { vesti } from '../src/persone-guardaroba.js'
import { scarpe } from '../src/scarpe-gente.js'
import { PASSO, SCALA } from '../src/capelli.js'

for(const tipo of ['cameriere','cameriera','tirolese','dirndl','montanaro','nonno','nonna','dj']){
  assert(vesti(tipo,19).capi.some(c=>c.n==='pedule'),tipo)
}
for(let l=0;l<4;l++){
  const g=scarpe('pedule',l)
  assert.equal(g,scarpe('pedule',l))
  assert(g.m/3<=[8100,1580,376,178][l])
  const p=[],normali=[],materiali=[],occhielli=[],lacci=[]
  let dita=0
  for(let i=0;i<g.n;i++){
    const o=i*PASSO
    const a=new Vector3().fromArray(g.i16,o/2).multiplyScalar(SCALA)
    assert(a.y>=0)
    if(i>=g.n/2)assert(a.distanceTo(p[i-g.n/2].clone().multiply(new Vector3(-1,1,1)))<1e-8)
    p.push(a)
    normali.push(new Vector3().fromArray(g.i8,o+6).divideScalar(127))
    materiali.push(g.u8[o+9])
    if(materiali[i]===4)occhielli.push(a)
    if(materiali[i]===2)lacci.push(a)
    assert.equal(g.u8[o+18]+g.u8[o+19]+g.u8[o+20],255)
    if(g.u8[o+19]>200)dita++
  }
  assert(dita>0)
  const tr=new Triangle(), n=new Vector3(), media=new Vector3()
  for(let i=0;i<g.m;i+=3){
    const a=g.i[i],b=g.i[i+1],c=g.i[i+2]
    assert(materiali[a]===materiali[b]&&materiali[a]===materiali[c])
    tr.set(p[a],p[b],p[c])
    assert(tr.getArea()>1e-10)
    if(l<2)assert(tr.getNormal(n).dot(media.copy(normali[a]).add(normali[b]).add(normali[c]))>0)
  }
  // Nessun occhiello metallico resta senza laccio, nemmeno sul livello medio.
  if(l<2){
    assert(occhielli.length && lacci.length)
    const scarto=Math.max(...occhielli.map(a=>Math.min(...lacci.map(b=>a.distanceTo(b)))))
    console.log(l,g.m/3,'triangoli, bordo occhiello entro',(1000*scarto).toFixed(2),'mm dal laccio')
    assert(scarto<.0085)
  } else assert(!occhielli.length && !lacci.length)
}
