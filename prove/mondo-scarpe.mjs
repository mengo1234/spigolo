// node prove/mondo-scarpe.mjs · maglie del giocatore senza renderer
import assert from 'node:assert/strict'
import * as T from 'three'
import { geometriaScarpone, SUOLA_SCI } from '../src/scarponi.js'
import { Officina, COSA } from '../src/attrezzi-forme.js'
import { battistrada } from '../src/suole-scarponi.js'
import { fibbia } from '../src/fibbie-scarponi.js'

const materiale = new T.MeshBasicMaterial({side:T.DoubleSide})
const raggi = new T.Raycaster(new T.Vector3(),new T.Vector3(0,1,0))
for (const morbido of [false,true]) for (const livello of [0,1,2]) {
  const id = morbido ? 'm-duna':'s-cresta', y = morbido ? 0 : SUOLA_SCI
  const g = geometriaScarpone(id,1,livello), p = g.attributes.position
  let minimo = Infinity
  for (const i of g.index.array) minimo=Math.min(minimo,p.getY(i))
  assert(Math.abs(minimo-y)<1e-7,id+' quota '+minimo)
  if (livello===2) continue

  const o = new Officina(livello)
  battistrada(o,morbido,1,y,0xffffff)
  const n = morbido ? 30 : 15
  assert.equal(o.I.length/3,44*n)
  const da = Array.from({length:p.count},(_,i)=>i).find(i=>
    p.getX(i)===Math.fround(o.P[0]) && p.getY(i)===Math.fround(y) && p.getZ(i)===Math.fround(o.P[2]))
  assert.notEqual(da,undefined)
  const fine = da+o.P.length/3
  const sotto = new T.BufferGeometry().setAttribute('position',p)
  sotto.setIndex(Array.from(g.index.array).filter(i=>i<da || i>=fine))
  assert.equal(sotto.index.count,g.index.count-o.I.length)
  const corpo = new T.Mesh(sotto,materiale)
  let minimoInnesto=Infinity
  for(let k=da;k<fine;k+=24) {
    // Alla radice controlla il centro e i due fianchi sotto carico.
    const centro = new T.Vector3().fromBufferAttribute(p,k+16)
      .add(new T.Vector3().fromBufferAttribute(p,k+20)).multiplyScalar(.5)
    for(const i of [0,2,6]) {
      const q = centro.clone()
      if (i) q.lerp(new T.Vector3().fromBufferAttribute(p,k+16+i),.72)
      raggi.ray.origin.set(q.x,y-.01,q.z)
      const urto=raggi.intersectObject(corpo)[0]
      assert(urto && urto.point.y<q.y,id+' tassello staccato '+(k-da)/24+' lato '+i)
      minimoInnesto=Math.min(minimoInnesto,q.y-urto.point.y)
    }
    for(let i=k;i<k+8;i++) {
      assert(Math.abs(p.getY(i)-y)<1e-7)
      assert.equal(g.attributes.strato.getX(i),COSA.gomma)
      assert.equal(g.attributes.normal.getY(i),-1)
      assert.equal(g.attributes.skinWeight.getX(i),1)
    }
  }
  console.log(id,livello,n,'tasselli, innesto minimo mm',+(1000*minimoInnesto).toFixed(3))
}

for(const livello of [0,1]) {
  const o = new Officina(livello)
  const punti = Array.from({length:9},(_,i)=>[i*.0054,0,0])
  fibbia(o,punti,.021,new T.Vector3(0,0,1),0xc9ced4,0xee7d14)
  const leva = new T.Mesh(o.geometria(),materiale)
  // Il raggio attraversa il vuoto della finestra e incontra una parete
  // con normale trasversale, anche appena sotto lo smusso superiore.
  for(const lato of [-1,1]) {
    raggi.ray.origin.set(.018,.00055,0)
    raggi.ray.direction.set(0,0,lato)
    const colpo = raggi.intersectObject(leva)[0]
    assert(colpo.distance>.002 && colpo.distance<.004)
    assert(Math.abs(colpo.normal.z)>.94 && Math.abs(colpo.normal.y)<.01)
  }
  const g=geometriaScarpone('s-cresta',1,livello)
  const {position:p,normal:n,strato:s}=g.attributes, m=g.morphAttributes.position[0]
  const noti=new Map()
  let giunti=0
  for(let i=0;i<p.count;i++) {
    if(s.getX(i)!==COSA.metallo || Math.hypot(m.getX(i),m.getY(i),m.getZ(i))<.002)continue
    const chiave=new T.Vector3().fromBufferAttribute(p,i).toArray().join()
    const j=noti.get(chiave)
    noti.set(chiave,i)
    if(j===undefined || new T.Vector3().fromBufferAttribute(n,i).dot(new T.Vector3().fromBufferAttribute(n,j))>.85)continue
    assert.deepEqual(new T.Vector3().fromBufferAttribute(m,i),new T.Vector3().fromBufferAttribute(m,j))
    giunti++
  }
  assert(giunti>=40,'Spigoli solidali alla leva')
  console.log('Fibbie',livello,giunti,'vertici coincidenti lungo tutta l’apertura')
}
