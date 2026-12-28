import assert from 'node:assert/strict'
import {Group,Vector2} from 'three'
import {segnalatori,portaruota,cestaAlpina,assetto,sequenza} from '../src/equipaggiamento-mezzi.js'
import {P,SERVIZIO,mosseServizio} from '../src/figure-azione.js'
import {allontana,recupero} from '../src/gesti-pattuglia.js'
import {puntiDi} from '../src/corpo-vero.js'
import {guardati} from '../src/sgombero-gesti.js'
import {B} from '../src/movimenti.js'
const g=new Group()
segnalatori(g,1.74,.16,false);g.add(portaruota(),cestaAlpina())
for(const o of g.children){
  const G=o.geometry
  for(const a of Object.values(G.attributes)) assert(a.array.every(Number.isFinite))
  G.computeBoundingBox();const b=G.boundingBox
  assert(b.min.y>0 && b.max.y<2.6)
  console.log(o.name,G.attributes.position.count/3)
}
assert.equal(g.children.length,5)
assert.equal(sequenza(.03),-1)
assert.equal(sequenza(.32),1)
assert.equal(sequenza(.23),0)
const pose=puntiDi(mosseServizio())
assert.equal(pose.length,SERVIZIO)
assert(pose[P.indicaS][9]>.56 && pose[P.indicaD][12]<-.56)
assert(recupero(.022)>.98 && recupero(-.25)<.04)
const esiti=[]
for(const hz of [30,60,120]){
  const e={incl:new Vector2()}
  for(let i=0;i<5*hz;i++) {
    const t=i/hz
    assetto(e,{yaw:0,vz:Math.max(0,10-t*4),vx:Math.min(t,2)*4},1/hz)
    if(i===hz) {assert(e.incl.x<-.14 && e.incl.y<-.18);esiti.push(e.incl.x)}
    for(const s of [-1,1]){
      const w=new Float32Array(SERVIZIO)
      allontana(w,t,{x:0,z:0,yaw:0,varco:{uscita:[s*5,4]}})
      assert(Math.abs(w.reduce((a,b)=>a+b)-1)<1e-5)
      if(i===2*hz)assert(w[s===1?P.indicaS:P.indicaD]>.99)
    }
  }
  assert(Math.abs(e.incl.x)<.001)
}
assert(Math.max(...esiti)-Math.min(...esiti)<.005)
for(const sci of [true,false]){
  const c={T:new Float32Array(100),vx:0,vz:0,giro:0},p={corpo:c,seme:3,d:{sci}},r={x:1,z:2}
  for(let i=0;i<300;i++){
    c.T.fill(0);c.vz=i<12?0:3
    guardati(p,r,1/60,B,0,i*.05)
    assert(c.T.every(Number.isFinite))
    if(i===7)assert(sci?c.T[B.L+1]===0:c.T[B.L+1]>1.35)
  }
}
console.log('Assetto in frenata e virata, direzione delle braccia, riparo dei civili e segnalatori OK')
const {alpino,espressione}=await import('../src/gesti-pattuglia.js')
const {POSTI_ATLANTE}=await import('../src/marche.js')
const base=alpino(pose), distintivo=base.spec().num.at(-1)
assert.equal(POSTI_ATLANTE[Math.round(distintivo[1]*255)-1],'esercito')
assert(POSTI_ATLANTE.length<=32)
const w=new Float32Array(SERVIZIO);w[P.mira]=1
const n1={i:1,t:3},n2={i:2,t:3}
const q1=espressione(n1,base,w,.02)
w[P.mira]=0;w[P.indicaD]=1
const q2=espressione(n2,base,w,.02)
assert(q1.pugno>.6 && q2.pugno===0 && q2.viso.sx<0)
assert.notEqual(q1.viso,q2.viso)
