// Confronto in millimetri nel riferimento della manopola, senza renderer.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { Vector3 } from 'three'
import { guantoSagoma } from '../src/guanti-sagome.js'

const base=execFileSync('git',['show','0eae5bc4:src/guanti-sagome.js'],{encoding:'utf8'})
const codice=base.replace("'three'",JSON.stringify(import.meta.resolve('three')))
const prima=await import('data:text/javascript;base64,'+Buffer.from(codice).toString('base64'))
function campiona(guanto,lato,radice,doppio,lod) {
  const parti=[]
  guanto(null,{lato,radice,doppio,punto:(v,x,y,z)=>v.set(x,y,z)},(_,n,m,punto)=>{
    const anelli=Array.from({length:n+1},(_,k)=>Array.from({length:m+1},(_,j)=>{
      const v=new Vector3()
      punto(k,j,v)
      assert(Number.isFinite(v.lengthSq()))
      return v
    }))
    for(const a of anelli) assert(a[0].distanceTo(a[m])<1e-8)
    parti.push(anelli)
  },0,lod)
  return parti
}

const r=v=>Math.hypot(v.y,v.z)
const larghezza=a=>a[0].x-a[4].x
const centro=a=>a.slice(0,-1).reduce((s,v)=>s.add(v),new Vector3()).divideScalar(a.length-1)
const piega=p=>{
  const [,a,b,c]=p.map(centro)
  return b.clone().sub(a).angleTo(c.clone().sub(b))*180/Math.PI
}
for(const lato of [-1,1]) for(const radice of [-55,0,55]) for(const doppio of [0,32]) {
  const dati=[lato,radice,doppio]
  assert.deepEqual(campiona(guantoSagoma,...dati,1),campiona(prima.guantoSagoma,...dati,1))
  const [m,p]=campiona(guantoSagoma,...dati,0)
  const [a,b]=campiona(prima.guantoSagoma,...dati,0)
  assert.deepEqual([m.length,m[0].length,p.length,p[0].length],[6,9,4,7])
  for(const k of [0,5]) assert.deepEqual(m[k],a[k])
  for(let k=1;k<=4;k++) for(const j of [1,2,3]) assert.deepEqual(m[k][j],a[k][j])
  assert.deepEqual(p.slice(0,2),b.slice(0,2))
  assert.equal(Math.min(...p.flat().map(r)),Math.min(...b.flat().map(r)))
  if(doppio || radice) continue
  const rilievo=u=>Math.min(r(u[5]),r(u[7]))-r(u[6])
  assert(rilievo(m[3])>=4.9 && rilievo(m[3])>rilievo(a[3]))
  assert(larghezza(m[2])-larghezza(m[4])>=14)
  assert(larghezza(m[1])<larghezza(m[2]))
  assert(piega(p)>piega(b)+10 && piega(p)<60)
  // Scambiando la mano si inverte la quota, il mignolo resta dal suo lato.
  const [specchio]=campiona(guantoSagoma,-lato,0,0,0)
  for(const [k,anello] of m.entries()) for(const [j,v] of anello.entries()) {
    const opposto=specchio[k][(12-j)%8]
    assert(v.clone().setX(-v.x).distanceTo(opposto)<1e-8)
  }
  console.log({lato,larghezze:m.map(larghezza),rilievo:[rilievo(a[3]),rilievo(m[3])],
    piegaPollice:[piega(b),piega(p)]})
}
