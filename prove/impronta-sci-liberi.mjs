// node prove/impronta-sci-liberi.mjs
// Contatto e profondità sulla griglia vera, senza caricare la montagna.
import assert from 'node:assert/strict'
import { Group, Scene, MeshBasicMaterial, Vector3 } from 'three'
import { ContattoSci } from '../src/contatto-sci.js'
import { Impronta } from '../src/impronta.js'
import { formaInScala, FORME_SCI, FLETTE } from '../src/attrezzi-forme.js'

const scena=new Scene(), quota=()=>0
const I=new Impronta(scena,new MeshBasicMaterial(),quota,()=>18,24)
const C=new ContattoSci(scena,{quota,mondo:{}}), O=C.ombre
const alto=new Vector3(0,4,0), coppia=[alto,alto]
const caduto={sganci:[1,1],sciVia:[{libero:true},{libero:true}]}
const tu={gruppo:new Group(),piedi:[],attrezzi:{},posa:{caduto},
  punti:{anche:alto,petto:alto,testa:alto,ank:coppia,ginocchia:coppia,cav:coppia,gomiti:coppia,manine:coppia}}
const d={caduta:{},aria:0,fresca:0}
for(let i=0;i<2;i++){
  const P=tu.piedi[i]=new Group()
  const sci=P.userData.sci=new Group()
  P.userData.lama={visible:true,morphTargetInfluences:[0,0,1]}
  tu.gruppo.add(P)
  P.add(sci)
  sci.position.x=i?1.12:-1.12
  sci.position.z=2.24
}
const [sin,dex]=tu.piedi.map(p=>p.userData.sci)
function ombre(n){
  C.giocatore(d,tu)
  C.aggiorna(alto)
  assert.equal(O.n,n)
  assert.equal(O.g.instanceCount,n)
  for(const a of [O.A,O.B,O.C])assert(a.array.every(Number.isFinite))
}
function premi(){
  I.alza()
  I.svuota()
  I.corpo(tu,d,.85)
}
for(const forma of Object.values(FORME_SCI)){
  const F=tu.attrezzi.F=formaInScala(forma)
  for(const P of tu.piedi){
    P.userData.sci.position.y=F.ponte
    const m=P.userData.lama.morphTargetInfluences
    m[0]=m[1]=-F.ponte/FLETTE
  }
  ombre(4)
  premi()
  for(let i=0;i<2;i++){
    const {x,z}=tu.piedi[i].userData.sci.position
    for(let j=0;j<2;j++){
      const dz=(j?1:-1)*F.tocca[j]
      assert(Math.abs(O.A.getZ(2*i+j)-z-dz*.46)<1e-5)
      assert(Math.abs(I.prima[13+3*i+2*j][2]-z-dz)<1e-5)
      assert(Math.abs(I.prima[13+3*i+2*j][1]-F.larghi[1]*.5+.003)<1e-5)
      assert(I.fondo(x,z+dz*.85)>.001, 'fondo sotto la lamina')
    }
    assert(I.fondo(x,z-F.avanti-.055)===0,'impronta oltre la punta')
    assert(I.fondo(x,z+F.dietro+.055)===0,'impronta oltre la coda')
  }
}
sin.position.y=.6
ombre(2)
premi()
assert(I.fondo(sin.position.x,sin.position.z)===0,'solco in aria')
sin.position.y=.002
dex.visible=false
ombre(2)
// La coda appoggia e la spatola è ancora alta. Non deve esserci
// un’unica macchia piena sotto tutto lo sci in volo.
const intensita=O.C.getX(1)
sin.rotation.x=.4
sin.position.y=.002+tu.attrezzi.F.tocca[1]*Math.sin(.4)
ombre(1)
assert(O.A.getZ(0)>sin.position.z && O.C.getX(0)<intensita)
sin.rotation.x=0
sin.position.y=.002
premi()
assert(I.fondo(dex.position.x,dex.position.z)===0,'solco invisibile')
const leggero=I.fondo(sin.position.x,sin.position.z)
caduto.sganci[0]=0
ombre(0)
premi()
assert(I.fondo(sin.position.x,sin.position.z)>leggero)
caduto.sganci[0]=1
dex.visible=true
tu.tavola3d={addosso:true}
ombre(0)
premi()
assert.equal(I.dove.size,0,'impronta di sci in tavola')
tu.tavola3d.addosso=false
d.aria=.4
ombre(0)
d.aria=0
d.caduta=null
ombre(2)
console.log(Object.keys(FORME_SCI).length,'forme, peso, aria, sci nascosto, tavola e ripresa')
