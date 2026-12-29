// node prove/spalline.mjs
import * as T from 'three'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as K from '../src/persone-corpo.js'
import { divisa } from '../src/corpo-vero.js'
import { alpino } from '../src/gesti-pattuglia.js'

const rete=globalThis.fetch
try {
  globalThis.fetch=async f=>new Response(await readFile('public'+f))
  await K.carica()
} finally { globalThis.fetch=rete }
const r=new T.Ray(new T.Vector3(),new T.Vector3(0,-1,0))
const t=new T.Triangle(), p=new T.Vector3(), d=new T.Vector3()
function dislivello(g,q) {
  const P=g.attributes.position, I=g.index.array
  r.origin.set(q.x,2,q.z)
  let h=0
  for(let i=0;i<I.length;i+=3){
    if(P.getY(I[i])<1.28) continue
    t.setFromAttributeAndIndices(P,I[i],I[i+1],I[i+2])
    if(r.intersectTriangle(t.a,t.b,t.c,false,p))h=Math.max(h,p.y)
  }
  return q.y-h
}
for(const seme of [5,12,23,'alpino']) {
  const spec = seme==='alpino' ? alpino([]).spec() : divisa(seme)()
  for(const l of [0,1]) {
    const capo=n=>K.cuci([{...spec,capi:spec.capi.filter(c=>c.n===n),riga:0}],l)
    const giacca=capo('giacca'), dot=capo('dotazione'), {position:P,chi}=dot.attributes
    const lati=[new Map(),new Map()]
    for(let i=0;i<P.count;i++) {
      d.fromBufferAttribute(P,i)
      if(d.y<1.30 || Math.abs(d.x)<.11 || Math.abs(d.z)>.04) continue
      const lato=lati[+(d.x>0)], k=d.toArray().join(',')
      if(!lato.has(k))lato.set(k,{h:dislivello(giacca,d),argento:false})
      if (chi.getX(i)===K.POSTO.costume+1) lato.get(k).argento=true
    }
    let min=0,max=0
    for(const lato of lati) {
      const v=[...lato.values()]
      assert.equal(v.length,l?50:70)
      const a=v.filter(p=>p.argento)
      assert(a.length>=12)
      min=Math.min(min,...v.map(p=>p.h));max=Math.max(max,...v.map(p=>p.h))
      assert(a.every(p=>p.h>.001 && p.h<.018))
      assert(v.filter(p=>p.h<0).length>=20)
    }
    console.log(seme,l,dot.index.count/3,'triangoli, spalline sulla giacca in mm',(1000*min).toFixed(1),(1000*max).toFixed(1))
    assert(min>-.02 && max<.018)
  }
}
