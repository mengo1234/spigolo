// node prove/tinozza.mjs
import assert from 'node:assert/strict'
import * as T from 'three'
import { Cantiere, materiali } from '../src/edile.js'
import { STRATI } from '../src/disegni-misure.js'
import { tinozza } from '../src/tinozza.js'
import { terrazza } from '../src/terrazza.js'
import { atletiPronti } from '../src/atleta.js'

// Costruttore reale della festa. Il lavoratore della luce e il disegno
// delle trame non servono alla misura della vasca.
await atletiPronti.catch(e=>{ if (!e.message.includes('BASE_URL')) throw e })
globalThis.Worker = class { postMessage() {} }
const dati = (w,h)=>({data:new Uint8ClampedArray(w*h*4)})
const ctx = new Proxy({
  measureText:()=>({width:200}), createImageData:dati, getImageData:(x,y,w,h)=>dati(w,h),
},{get:(o,k)=>o[k]??(()=>ctx)})
globalThis.document = {createElement:()=>({getContext:()=>ctx})}

const V = T.Vector3, xc = 5.95, zc = -4.45, giu = new V(0,-1,0), su = new V(0,1,0)
const uguale = (a,b)=>assert(Math.abs(a-b)<.000003,a+' invece di '+b)
const {S,G} = terrazza("Ratschingser Stub'n",15.5,12.5,()=>-.18)
const acqua = S.mobili.find(m=>m.o?.geometry?.type==='RingGeometry')
assert(G.children.includes(acqua.o))
assert.deepEqual(S.vapore,{x:xc,y:.95,z:zc,r:.8})
assert.deepEqual(S.ostacoli.filter(o=>o.x===xc&&o.z===zc),[{x:xc,z:zc,w:2.3,d:2.3}])
const persone = S.gente.filter(o=>o.fa==='bagno')
assert.equal(persone.length,3)
for (const [i,p] of persone.entries()) {
  const a=[.5,2.7,4.6][i]
  uguale(p.x,xc+Math.sin(a)*.68)
  uguale(p.z,zc+Math.cos(a)*.68)
  uguale(p.y,.12); uguale(p.giro,Math.PI+a)
  assert(p.fisso)
}
const m = acqua.o
uguale(m.position.x,xc); uguale(m.position.z,zc)
const {thetaSegments,outerRadius} = m.geometry.parameters, onda = m.geometry.attributes.position
assert.equal(thetaSegments,40)
uguale(outerRadius,1)
m.updateMatrixWorld()
for (let i=1;i<=240;i++) {
  const dt = 2*Math.PI/(240*1.7)
  acqua.passo(null,dt)
  uguale(m.position.y,.9+.006*Math.sin(i*dt*1.7))
  uguale(m.material.map.offset.y,.04*Math.sin(i*dt*.7))
  // Le onde muovono il centro. Il bordo resta alla quota del pelo dell'acqua, e nessuna cresta esce dal bagnato.
  for (let k=0;k<onda.count;k++) {
    const h=onda.getY(k)
    assert(Math.abs(h)<.013,'Onda troppo alta')
    if (Math.hypot(onda.getX(k),onda.getZ(k))>.999) uguale(h,0)
  }
}
const C = new Cantiere()
tinozza(C,materiali(),xc,zc)
assert.equal(C.commesse.length,0)
const {maglie,terra} = C.chiudi(), costi=[], gruppo = new T.Group()
assert.equal(terra.mobili?.length??0,0)
for (const {v,g,tipo} of maglie) {
  assert.equal(tipo,'muratura')
  assert(v.every(Number.isFinite))
  const pos = [], a=new V(), b=new V(), c=new V()
  for (let i=0;i<v.length;i+=13) {
    pos.push(v[i]-xc,v[i+1],v[i+2]-zc)
    if (i%39===0) {
      a.fromArray(v,i); b.fromArray(v,i+13).sub(a); c.fromArray(v,i+26).sub(a)
      assert(b.cross(c).lengthSq()>1e-18,'Triangolo degenere a '+a.toArray())
    }
  }
  costi[g]=v.length/39
  const geo=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(pos,3))
  const oggetto = new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide}))
  oggetto.userData.strato=j=>v[j*39+12]
  gruppo.add(oggetto)
}
assert(costi[0]<4850 && costi[1]<2300)
const limiti = new T.Box3().setFromObject(gruppo)
uguale(limiti.min.y,0); uguale(limiti.max.y,1.9)
assert(limiti.min.z>=-1.15 && limiti.min.x>=-1.15)
assert(limiti.max.x<=1.541 && limiti.max.z<=1.521)
const raggio = new T.Raycaster()
function sonda(p,d) {
  raggio.set(p,d)
  const [colpo] = raggio.intersectObject(gruppo.children[0],false)
  assert(colpo,'Raggio a vuoto da '+p.toArray())
  return colpo
}
let appoggi = 0
for (const x of [-.268,.268]) for (const d of [.429,.097]) {
  uguale(sonda(new V(x,-.1,1.05+d),su).point.y,0)
  appoggi++
}
for (const l of [-1,1]) for (const f of [-1,1]) {
  uguale(sonda(new V(1.33+l*.153,-.1,-.2+f*.153),su).point.y,0)
  appoggi++
}
for (const [z,y] of [[1.432,.245],[1.176,.465]]) uguale(sonda(new V(0,.8,z),giu).point.y,y)
const radiale = (r,a,y)=>new V(r*Math.sin(a),y,r*Math.cos(a))
for (let i=0;i<30;i++) {
  const a = i*Math.PI/15
  uguale(sonda(radiale(1.055,a,1.25),giu).point.y,1.04)
  for (const y of [.1825,.5425,.8825]) {
    if (i===28) uguale(sonda(radiale(1.14,a,y),radiale(-1,a,0)).distance,.022) // vite del tenditore
    const s = sonda(radiale(1.096,a,y),radiale(-1,a,0))
    assert.equal(s.object.userData.strato(s.faceIndex),STRATI.metallo)
    uguale(s.distance,.007)
  }
}
let margine = Infinity, rMax = -Infinity
const lati=thetaSegments, da=2*Math.PI/lati
for (let i=0;i<360;i++) {
  const a=(i+.13)*Math.PI/180
  // Distanza esatta alla corda del poligono dell’acqua.
  const r=outerRadius*Math.cos(da/2)/Math.cos(a%da-da/2)
  for (const h of [.894,.9,.906]) {
    const s = sonda(radiale(.91,a,h),radiale(1,a,0))
    const b = .91+s.distance
    rMax = Math.max(rMax,b)
    margine = Math.min(margine,r-b)
    assert(b>.987,'Rivestimento invadente')
    assert(s.object.userData.strato(s.faceIndex)===STRATI.legno)
  }
}
assert(margine>.0022,'Fessura lungo il pelo dell’acqua')
console.log({costi,appoggi,ospiti:persone.length,parete:rMax,margine})
