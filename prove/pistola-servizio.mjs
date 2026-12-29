// node prove/pistola-servizio.mjs
// Si leggono dal file di gioco vertici, materiali e origine del lampo.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as T from 'three'
import { scarica } from '../src/armi-modelli.js'
import { vestePistola } from '../src/pistola-servizio.js'

const f=globalThis.fetch
let modello
try {
  globalThis.fetch=async p=>new Response(await readFile('public'+p))
  modello=await scarica('pistola')
} finally { globalThis.fetch=f }
const {parti,punti}=modello
const base=parti.map(([nome,g])=>{
  const o=new T.Mesh(g,new T.MeshStandardMaterial({color:0x151515}))
  o.name=nome; return o
})
async function nuova(militare){
  const arma=new T.Group(), lampo=new T.Object3D()
  arma.add(lampo)
  arma.userData.pronto=Promise.resolve().then(()=>{
    Object.assign(arma.userData,punti)
    for(const o of base) arma.add(o.clone())
  })
  vestePistola(arma,!militare,lampo)
  vestePistola(arma,militare,lampo)
  await arma.userData.pronto
  assert(lampo.position.distanceTo(punti.bocca)<.00001)
  assert(arma.position.lengthSq()===0 && arma.quaternion.w===1)
  assert.equal(arma.children.filter(o=>o.isLOD).length,1)
  return [arma,lampo,arma.children.find(o=>o.isLOD)]
}

const [a,fiamma,lod]=await nuova(false), [b]=await nuova(false), [c]=await nuova(true)
const inv=o=>o.getObjectByName('brunito').material
assert.equal(inv(a),inv(b))
assert.notEqual(inv(a),inv(c))
assert(base.every(o=>o.material.color.getHex()===0x151515))
const luce=o=>o.getObjectByName('luce-servizio')
assert.equal(luce(a).geometry,luce(b).geometry)
assert.notEqual(luce(a).geometry,luce(c).geometry)
const camera=new T.PerspectiveCamera()
for(const x of [3,20,3]) {
  camera.position.x=x
  camera.updateMatrixWorld()
  lod.update(camera)
  assert.equal(luce(a).visible,x<9)
}
for (const o of [a,c]) {
  const g=luce(o).geometry
  const p=g.attributes.position
  g.computeBoundingBox()
  assert(p.count/3<=900)
  assert(g.boundingBox.min.z>punti.bocca.z && g.boundingBox.max.z<-.06)
  assert(g.boundingBox.max.y>.027 && g.boundingBox.max.y<.034)
  const v=new T.Vector3(),n=v.clone(),tri=new T.Triangle()
  for(let i=0;i<p.count;i+=3){
    tri.setFromAttributeAndIndices(p,i,i+1,i+2)
    assert(tri.getArea()>1e-10)
    tri.getNormal(n)
    for(let k=i;k<i+3;k++) assert(n.dot(v.fromBufferAttribute(g.attributes.normal,k))>0)
  }
}
for(let i=0;i<30;i++) {
  vestePistola(a,!!(i%2),fiamma)
  const sua=i%2?c:b
  assert.equal(inv(a),inv(sua))
  assert.equal(luce(a).geometry,luce(sua).geometry)
}
assert.equal(a.children.length,b.children.length)
console.log('Pistola di servizio, lampada',luce(a).geometry.attributes.position.count/3,'triangoli, due livree, 30 riusi e 3 distanze, origine del lampo',fiamma.position.toArray())
