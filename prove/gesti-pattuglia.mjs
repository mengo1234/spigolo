import assert from 'node:assert/strict'
import { Object3D } from 'three'
import { impugna,allontana } from '../src/gesti-pattuglia.js'
import { cassone } from '../src/telone.js'
import { puntiDi } from '../src/corpo-vero.js'
import { P,mosseServizio } from '../src/figure-azione.js'

const F=puntiDi(mosseServizio()),arma=new Object3D()
for(const [a,b] of [[P.fermo,P.mira],[P.mira,P.rincula],[P.guida,P.passeggero],[P.filmaA,P.filmaB],[P.miraSci,P.mira]]) {
  for(let i=0;i<=120;i++) {
    const w=Array(F.length).fill(0)
    w[a]=i/120;w[b]=1-i/120
    impugna(arma,F,w,w[b])
    for(let j=0;j<3;j++) assert(Math.abs(arma.position.getComponent(j)-F[a][12+j]*w[a]-F[b][12+j]*w[b])<1e-6)
    assert(Math.abs(arma.quaternion.length()-1)<1e-5)
  }
}
for(let i=0;i<300;i++) {
  const T=Array(F.length).fill(0);allontana(T,i/60)
  assert(T.every(v=>v>=-1e-6 && v<=1));assert(Math.abs(T.reduce((s,v)=>s+v)-1)<1e-6)
}
const g=cassone().geometry
for(const a of Object.values(g.attributes)) assert(a.array.every(Number.isFinite))
g.computeBoundingBox()
assert(g.boundingBox.min.y>.05 && g.boundingBox.max.y<2.3)
assert(g.attributes.normal.getY(3*80*6+39*6)>.9)
console.log('605 prese, 300 gesti, cassone',g.attributes.position.count/3,'triangoli e una chiamata')
