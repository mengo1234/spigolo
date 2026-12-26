// node prove/banco-apres.mjs
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import * as T from 'three'
import { Cantiere } from '../src/edile.js'
import { STRATI } from '../src/disegni-misure.js'
import { rifinisci } from '../src/officina-case.js'
import { bancoSaxner } from '../src/malghe-veranda.js'

// Stessi materiali e stessi richiami della festa.
const gancio=registerHooks({ load(url,c,next) {
  const r=next(url,c)
  // Le due operazioni che richiedono un canvas, fuori dal banco.
  if (url.endsWith('/fabbrica.js')) return {...r,source:r.source.toString().replace('export function posa(C, come) {','export function posa(C, come) { return new THREE.Group()\n')}
  if (url.endsWith('/terrazza.js')) return {...r,source:r.source.toString().replace('function acquaCalda(x, z, r) {','function acquaCalda(x, z, r) { return {}\n')+'\nexport {banco,bottiglia,legni,Copione};'}
  return r
}})
const {banco,bottiglia,legni,Copione,TEMI}=await import('../src/terrazza.js')
gancio.deregister()

const M=legni()
const festa=new Copione()
festa.suolo=()=>-.12
TEMI["Ratschingser Stub'n"].fai(new Cantiere(),M,festa,15.5,12.5,{})
const balla=festa.gente.find(p=>p.sul && p.cose?.some(([,nome])=>nome==='magnum'))
assert(balla)
const palco=festa.piani.find(p=>p.y===balla.y && Math.abs(p.x-balla.x)<p.w/2 && Math.abs(p.z-balla.z)<p.d/2)
const limite=festa.ostacoli.find(p=>p.x===palco.x && p.z===palco.z)
assert.equal(palco.y,1.08)
const C=new Cantiere()
banco(C,M,0,0)
assert.equal(C.n,71)
assert.equal(C.nc,2)
assert.equal(C.zitto,0)
assert.deepEqual(C.M4,new T.Matrix4())
assert.equal(C.commesse.length,0)
const dati=C.chiudi({lato:.6,voxel:.2,suolo:0}), maglie=dati.maglie
const N=new T.Vector3(), n=new T.Vector3(), box=new T.Box3()
const P=new T.Triangle(), punti=[P.a,P.b,P.c], facce=[], bottiglie=new Map(), strati=new Set()
const tri=[0,0]
const chiave=p=>Math.round(p.x*1000)+','+Math.round(p.z*1000)
for (const {v,g,tipo} of maglie) {
  assert(['muratura','lastra'].includes(tipo))
  assert(v.every(Number.isFinite))
  tri[g]+=v.length/39
  for (let k=0;k<v.length;k+=39) {
    punti.forEach((p,j)=>p.fromArray(v,k+j*13))
    assert(P.getArea()>1e-11)
    P.getNormal(N)
    const s=v[k+12]
    if (tipo==='muratura') strati.add(s)
    for (let j=0;j<3;j++) {
      const i=k+j*13, p=punti[j]
      n.fromArray(v,i+3)
      assert(Math.abs(n.length()-1)<1e-5)
      assert(N.dot(n)>0,'normale inversa '+p.toArray()+' '+s)
      box.expandByPoint(p)
      if (tipo==='lastra') assert(v[i+11]>.3 && v[i+11]<.75)
      if (s===STRATI.bevanda && (Math.abs(p.y-1.08)<1e-6 || Math.abs(p.y-.577)<1e-6)) {
        const f=[...bottiglie.values()].find(b=>p.distanceTo(b[0])<.09)
        if (f) f.push(p.clone())
        else bottiglie.set(chiave(p),[p.clone()])
      }
    }
    facce.push({t:P.clone(),s,tipo})
  }
}
assert.equal(bottiglie.size,13)
assert.equal(maglie.length,4)
for (const s of [STRATI.neve,STRATI.bevanda,STRATI.legno,STRATI.metallo]) assert(strati.has(s))
assert(box.min.x>=-limite.w/2 && box.max.x<=limite.w/2 && box.min.z>=-limite.d/2 && box.max.z<=limite.d/2)
assert(box.min.y<0 && box.min.y>=-.011)
assert(box.max.y>=1.6 && box.max.y<1.602)
const giu=new T.Vector3(0,-1,0), r=new T.Ray(new T.Vector3(),giu), p=new T.Vector3()
function sotto(x,y,z) {
  r.origin.set(x,y+.01,z)
  let Y=-Infinity
  for (const {t,s} of facce) if (s===STRATI.legno && r.intersectTriangle(t.a,t.b,t.c,false,p)) Y=Math.max(Y,p.y)
  return Y
}
let fila=0
for (const punti of bottiglie.values()) {
  const b=new T.Box3().setFromPoints(punti), {x,y,z}=b.getCenter(new T.Vector3())
  assert(Math.abs(sotto(x,y,z)-y)<1e-5, 'fondo sospeso '+[x,y,z])
  if(y>1) fila++
  else {
    const libero=new T.Box3(new T.Vector3(x-.047,y+.002,z-.047),new T.Vector3(x+.047,y+.288,z+.047))
    assert(facce.every(({s,t})=>s!==STRATI.neve || !libero.intersectsTriangle(t)), 'vetro nella neve')
  }
}
assert.equal(fila,9)
// Spazio dei piedi del bagnante che spruzza la magnum, anche di traverso.
const X=balla.x-palco.x, Z=balla.z-palco.z
const piedi=new T.Box3(new T.Vector3(X-.41,balla.y+.003,Z-.35),new T.Vector3(X+.41,balla.y+.555,Z+.35))
assert(!facce.some(({t})=>piedi.intersectsTriangle(t)))
for (let x=X-.40;x<X+.4;x+=.025) for (let z=Z-.34;z<Z+.35;z+=.025) assert(sotto(x,balla.y,z)>balla.y-.012)
for (const lato of [-1,1]) {
  const x=-1.04+lato*.108, z=.094+.161
  assert(Math.abs(sotto(x,1.08,z)-1.08)<1e-6)
  assert(facce.some(({t,s})=>s===STRATI.metallo && t.a.y>1.09 && t.a.y<1.1 && Math.abs(t.a.x-x)<.016 && Math.abs(t.a.z-z)<.1))
}
const finale=rifinisci(dati).maglie
console.log('Banco',tri,'triangoli. Ingombro',box.getSize(n).toArray().map(q=>Math.round(1000*q)),'mm. Dopo AO',finale.map(m=>[m.tipo,m.g,m.i.length/3]))
assert(tri[0]<=5100 && tri[1]<=4300)
assert(finale.filter(m=>m.g===0).reduce((s,m)=>s+m.i.length/3,0)<=6435)
assert(finale.length===3)
const A=new Cantiere()
bottiglia(A,M,.16,.79,.05,M.vetroV,.31)
assert.equal(A.n,5)
assert.equal(A.nc,0)
const b=new T.Box3()
for(const {v} of A.chiudi().maglie) for(let j=0;j<v.length;j+=13) b.expandByPoint(p.fromArray(v,j))
assert(Math.abs(b.min.y-.79)<1e-6 && b.max.y<1.107)
const S=new Cantiere()
bancoSaxner(S,M)
assert.equal(S.n,55)
assert.equal(S.nc,2)
