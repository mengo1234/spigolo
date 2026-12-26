// node prove/freni-appaiati.mjs — il binario del freno sinistro deve passare all'interno del destro.
import { tu, posaIdeale } from './giocatore-nodo.mjs'
import { Vector3, Matrix4, Box3, Ray } from 'three'
import assert from 'node:assert/strict'
import { geometriaAttrezzo } from '../src/attacchi.js'
import { SCI } from '../src/attrezzi-grafiche.js'

const { vestiStacco } = await import('../src/stacco.js')
const { sedutoSu, dallaCabina } = await import('../src/salita.js')
const scena={tu,d:null}
const p=new Vector3(), r=new Ray()
const mm=d=>(d*1000).toFixed(2)
function coppia() {
  tu.gruppo.updateMatrixWorld(true)
  const [a,b]=tu.piedi.map(P=>P.userData.lama)
  assert.equal(a.morphTargetInfluences[2],b.morphTargetInfluences[2])
  return {m:new Matrix4().copy(a.matrixWorld).invert().multiply(b.matrixWorld),aperto:a.morphTargetInfluences[2]}
}
function misure(g,{m,aperto},transito=false) {
  const pos=g.attributes.position,M=g.morphAttributes.position[2],I=g.index.array
  const sin=[],des=[]
  const vert=i=>new Vector3().fromBufferAttribute(pos,i).addScaledVector(p.fromBufferAttribute(M,i),aperto)
  for(let i=0;i<I.length;i+=3) {
    if(M.getY(I[i])>=0 || pos.getZ(I[i])<.11 || pos.getY(I[i])>.053) continue
    const a=vert(I[i]),b=vert(I[i+1]),c=vert(I[i+2])
    if(Math.max(Math.abs(a.x),Math.abs(b.x),Math.abs(c.x))<.021) continue
    const lato=[a,b,c]
    sin.push({lato,box:new Box3().setFromPoints(lato)})
    const opposto=lato.map(v=>v.clone().applyMatrix4(m))
    des.push({lato:opposto,box:new Box3().setFromPoints(opposto)})
  }
  assert(sin.length>20)
  let minimo=Infinity,tocchi=0
  for(const a of sin) for(const b of des) {
    const A=a.box,B=b.box
    if(transito && !A.intersectsBox(B)) continue
    const dist=Math.max(B.min.x-A.max.x,A.min.x-B.max.x,B.min.y-A.max.y,A.min.y-B.max.y,B.min.z-A.max.z,A.min.z-B.max.z)
    minimo=Math.min(minimo,Math.max(0,dist))
    if(dist<=0 && (interseca(a.lato,b.lato)||interseca(b.lato,a.lato))) tocchi++
  }
  // A freni aperti guardiamo la sezione delle aste nel piano comune delle due solette.
  if(aperto && !transito) {
    const x0=sezione(sin),x1=sezione(des)
    minimo=Math.max(Math.min(...x1)-Math.max(...x0),Math.min(...x0)-Math.max(...x1))
  }
  return {minimo,tocchi}
}
function sezione(facce) {
  const x=[]
  for(const {lato} of facce) for(let i=0;i<3;i++) {
    const a=lato[i],b=lato[(i+1)%3]
    if(a.x>0 && a.y*b.y<=0 && a.y!==b.y) x.push(a.x+(b.x-a.x)*a.y/(a.y-b.y))
  }
  assert(x.length)
  return x
}
function interseca(lato,[a,b,c]) {
  for(let i=0;i<3;i++) {
    r.origin.copy(lato[i])
    const d=r.direction.copy(lato[(i+1)%3]).sub(r.origin).length()
    r.direction.normalize()
    if(r.intersectTriangle(a,b,c,false,p) && p.distanceTo(r.origin)<d) return true
  }
  return false
}
const st={}
const transiti=[]
for(let i=0;i<=200;i++) {
  if(i<104 || i>134) {
    if(i%10) continue
  }
  vestiStacco(scena,i/200,null,1,st)
  if(i>=108 && i<=133) transiti.push({u:i/200,posa:coppia()})
}
const spalla=coppia()
sedutoSu(scena,posaIdeale(0),0,true)
const cabina=coppia()
dallaCabina(scena,posaIdeale,{q:1},1)
const passo=coppia()
const pose=Object.entries({spalla,cabina,passo}).map(([nome,posa])=>({nome,posa,n:0,d:1}))
for(const id of Object.keys(SCI)) for(const l of [0,1,2]) {
  const g=geometriaAttrezzo(id,l)
  for(const {u,posa} of transiti) {
    const {tocchi}=misure(g,posa,true)
    assert.equal(tocchi,0,id+' L'+l+' attraversamento a '+u)
  }
  for(const stato of pose) {
    const {minimo,tocchi}=misure(g,stato.posa)
    stato.n+=tocchi
    stato.d=Math.min(stato.d,minimo)
  }
}
for(const {nome,posa,d,n} of pose) {
  console.log(nome,'apertura',posa.aperto,posa.aperto ? 'luce sul piano comune' : 'margine fra scatole',mm(d),'mm, coppie di facce intersecate',n)
  assert.equal(n,0,nome)
  assert(d>.0005,nome)
}
