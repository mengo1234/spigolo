// node prove/contatto-sci.mjs — pose effettive, nessuna finestra.
import assert from 'node:assert/strict'
import { Group, Scene, Mesh, InstancedMesh, Vector3 } from 'three'
import { Effetti } from '../src/effetti.js'
import { fineDissolvenza } from '../src/cambio-presa.js'
import { Scie } from '../src/scie.js'
import { sarto,officina } from '../src/folla.js'
import { metti,qualita } from '../src/qualita.js'
import { sciatore } from './figurante-pista.mjs'
const v=(x,y,z)=>new Vector3(x,y,z), occhio=v(0,1.7,-4), sole=v(.4,.6,-.3).normalize()
const scena=new Scene(), mondo={altezza:(x,z)=>.16*x-.31*z}
const fx=new Effetti(scena,mondo,sole), scie=new Scie(scena,mondo,sole)
mondo.spruzzi=fx.sp
const dt=1/60, contatto=fx.sp.contatto, O=contatto.ombre
function avanti(){
  fx.sp.aggiorna(dt,occhio)
  assert.equal(O.m.visible,O.n>0)
  assert.equal(O.g.instanceCount,O.n)
  for(const a of [O.A,O.B,O.C])assert(a.array.every(Number.isFinite))
  return O.n
}
assert.equal(avanti(),0)
assert.equal(scena.children.filter(m=>m.name==='contatto sci').length,1)
assert(!O.m.castShadow&&!O.m.material.depthWrite)
const vecchio=qualita.nome
const tu={gruppo:new Group(),piedi:[new Group(),new Group()],posa:{}}
for(const [i,p] of tu.piedi.entries()){
  const x=i ? .135 : -.135
  p.position.set(x,mondo.altezza(x,0),0)
  tu.gruppo.add(p)
  p.add(p.userData.sci=new Group())
}
const chi=({aria=0,caduta=null}={})=>{
  fx.scrolla(dt,{aria,caduta},tu)
  return avanti()
}
assert.equal(chi(),2)
for(let i=0;i<2;i++){
  assert(Math.abs(O.A.getX(i)-tu.piedi[i].position.x)<1e-6)
  assert(Math.abs(O.A.getY(i)+.015-tu.piedi[i].position.y)<1e-6)
  assert(Math.abs(O.B.getZ(i)-.16)<1e-6 && Math.abs(O.B.getW(i)+.31)<1e-6)
}
assert.equal(chi({aria:.21}),0)
assert.equal(chi({caduta:{}}),0)
tu.piedi[0].userData.sci.position.y=.38
assert.equal(chi(),1)
tu.piedi[0].userData.sci.position.y=0
tu.posa.scalzo=.25
assert.equal(chi(),2,'ombra doppia nello sgancio')
for(const p of tu.piedi)p.userData.lama={visible:false}
assert.equal(chi(),2)
assert(O.B.getY(0)<.31,'scarpa senza sci')
for(const p of tu.piedi)p.userData.lama.visible=true
tu.posa.scalzo=0
tu.tavola3d={addosso:true,gruppo:new Group()}
tu.gruppo.add(tu.tavola3d.gruppo)
assert.equal(chi(),1)
assert(O.B.getX(0)>.28)
tu.tavola3d.addosso=false
tu.gruppo.visible=false
assert.equal(chi(),0)
tu.gruppo.visible=true
assert.equal(chi(),2)
assert.equal(avanti(),0,'passaggio in salita o su un mezzo')
const piano=mondo.altezza
mondo.pianoValle=()=>0
assert.equal(chi(),0,'ponte')
delete mondo.pianoValle
mondo.altezza=(x,z)=>z>.25?-4:piano(x,z)
assert.equal(chi(),0,'strapiombo')
mondo.altezza=(x,z)=>z>.25 ? NaN : piano(x,z)
assert.equal(chi(),0,'buco di fianco')
mondo.altezza=()=>NaN
assert.equal(chi(),0,'vuoto')
mondo.altezza=piano
let alta,leggera
for(const q of ['leggera','media','alta','ultra']){
  metti(q)
  assert.equal(chi(),2)
  if(q==='alta')alta=O.C.getX(0)
  if(q==='leggera')leggera=O.C.getX(0)
}
assert(alta<leggera,'manca riduzione per occlusione ambientale')
metti(vecchio)

let prove=0, scarto=0
for(const tavola of [false,true]){
  const i=tavola?3:0
  const {n,o,vai}=sciatore(i,2,tavola)
  const F=officina.CORPI[tavola?8:0], g=officina.conMosse(F,sarto.mosse(tavola,false).slice(0,3),0)
  const m=new Mesh(g)
  const assi=new InstancedMesh(undefined,undefined,tavola?1:2)
  n.g.add(m,o.g);o.g.add(assi)
  n.vivo=true
  n.g.quaternion.setFromUnitVectors(v(0,1,0),v(-.16,1,.31).normalize())
  const aggiorna=(dist,aria=false)=>{
    scie.segna(n,dt,0,0,0,{dist,aria,tavola})
    return avanti()
  }
  for(const curva of [-.7,-.2,0,.2,.7]){
    const w=n.maglie[0].morphTargetInfluences
    w[0]=m.morphTargetInfluences[0]=Math.max(0,curva)
    w[1]=m.morphTargetInfluences[1]=Math.max(0,-curva)
    vai(dt)
    n.g.position.set(0,tavola ? .065 : .035,0)
    n.maglie[0].geometry=m.geometry
    const dati=tavola?o.tavola:o.sci
    for(let k=0;k<assi.count;k++)assi.setMatrixAt(k,dati.m[k])
    const maglie=n.maglie
    n.maglie=[m]
    n.corpoVero=null
    assert.equal(aggiorna(4),assi.count,'manca una soletta nella sagoma')
    const leggeri=O.A.array.slice(0,assi.count*4)
    n.corpoVero={g:o.g,mix:1,...(tavola?{tavola:assi}:{sci:assi})}
    assert.equal(aggiorna(4),assi.count,'manca una soletta sulla posa')
    for(let k=0;k<assi.count;k++){
      const d=Math.hypot(O.A.getX(k)-leggeri[4*k],O.A.getZ(k)-leggeri[4*k+2])
      scarto=Math.max(scarto,d)
    }
    const veri=O.A.array.slice(0,assi.count*4)
    for(const stato of ['scia','fermo']) {
      n.stato=stato
      const fine=stato==='scia'?fineDissolvenza:1
      for(const w of [.1,.25,.5,.75,.9,1]){
        n.corpoVero.mix=w*fine
        scie.segna(n,dt,0,0,0,{dist:4,tavola})
        assert.equal(aggiorna(4),assi.count,'doppia proiezione nel passaggio')
        for(let k=0;k<assi.count;k++)for(const c of [0,2]){
          const j=k*4+c
          assert(Math.abs(O.A.array[j]-(veri[j]*w+leggeri[j]*(1-w)))<1e-5)
        }
      }
    }
    n.stato='scia'
    assert.equal(aggiorna(4,true),0)
    assert.equal(aggiorna(62),0)
    n.maglie=maglie
    n.corpoVero=null
    prove++
  }
}
console.log('Pose fra sagoma e corpo',prove,'scarto massimo centri',Math.round(scarto*1000),'mm')
assert(scarto<.24,'gli assi cambiano posizione nel passaggio')
scie.via?.()
