// node prove/scarpe-gente.mjs. Leve, normali e spazio sotto la ghetta.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { Matrix4, Vector3, Triangle, Ray, Group } from 'three'
import { scarpe, PIEDE } from '../src/scarpe-gente.js'
import { SCALA, PASSO } from '../src/capelli.js'
import { CorpiVeri, puntiDi } from '../src/corpo-vero.js'
import { Posa } from '../src/persone-ossa.js'
import { mosseServizio, P } from '../src/figure-azione.js'
import * as K from '../src/persone-corpo.js'
import { vesti } from '../src/persone-guardaroba.js'

const V=()=>new Vector3(), G=()=>new Group(), tr=new Triangle(), N=V(), u=V(), p=V()
const si=Math.sin(PIEDE.gira), co=Math.cos(PIEDE.gira)
for (let l=0;l<4;l++) {
  const g=scarpe('scarponi',l)
  assert.equal(g,scarpe('scarponi',l))
  assert(g.m/3<=[7800,1776,416,150][l])
  const punti=[], normali=[], sedi=[], legami=[]
  for(let i=0;i<g.n;i++) {
    const o=i*PASSO, h=o/2
    const a=V().fromArray(g.i16,h).multiplyScalar(SCALA), s=i>=g.n/2?-1:1
    assert(a.y>=0)
    if(a.y<.021) assert.equal(g.u8[o+18],255)
    assert.equal(g.u8[o+18]+g.u8[o+19]+g.u8[o+20],255)
    assert.equal(g.u8[o+14],s>0?4:8)
    if(s<0) assert(a.distanceTo(p.copy(punti[i-g.n/2]).multiply(new Vector3(-1,1,1)))<1e-8)
    punti.push(a)
    normali.push(V().fromArray(g.i8,o+6).divideScalar(127))
    sedi.push(g.u8[o+9])
    const w=si*(s*a.x-PIEDE.x)+co*(a.z-PIEDE.z)
    if(a.y<.0001) legami.push(w)
  }
  assert(Math.max(...legami)>.17 && Math.min(...legami)<-.125)
  let frontale=0, ganci=0
  for(let i=0;i<g.m;i+=3) {
    const a=g.i[i],b=g.i[i+1],c=g.i[i+2]
    tr.set(punti[a],punti[b],punti[c])
    assert(tr.getArea()>1e-10)
    if(l>=2)continue
    for(const j of [a,b,c]) assert(Math.abs(normali[j].length()-1)<.01)
    tr.getNormal(N)
    assert(N.dot(u.copy(normali[a]).add(normali[b]).add(normali[c]))>0)
    tr.getMidpoint(p)
    const s=p.x<0?-1:1, w=si*(s*p.x-PIEDE.x)+co*(p.z-PIEDE.z)
    if(p.y<.055 || p.y>.115 || w<.10)continue
    // Le superfici superiori dei due ponti devono prendere luce da fuori.
    if(sedi[a]===2)frontale+=tr.getArea()*(N.y+si*s*N.x+co*N.z)
    if(sedi[a]===4)ganci+=tr.getArea()*(N.y+si*s*N.x+co*N.z)
  }
  if(l<2)assert(frontale>0 && ganci>0)
  console.log('livello',l,'triangoli',g.m/3,'vertici',g.n)
}

const rete=globalThis.fetch
try {
  globalThis.fetch=async f=>new Response(await readFile('public'+f))
  await K.carica()
} finally { globalThis.fetch=rete }
const c=new CorpiVeri({}), mosse=puntiDi(mosseServizio())
const direzioni=Array.from({length:96},(_,i)=>{
  const a=2*Math.PI*i/96+PIEDE.gira
  return new Vector3(Math.sin(a),0,Math.cos(a))
})
// Misura nella sezione del polpaccio sinistro. In flessione profonda la
// punta del piede risale oltre il bordo dei pantaloni. Tenere solo gambetto,
// perni e fibbie alte evita che il raggio incontri anche la punta libera.
function profilo(g,y,ossa,gambetto) {
  const {position,ossa4,pesi4}=g.attributes, ix=g.index.array
  const p=V(), q=V(), r=new Ray(new Vector3(PIEDE.x,y,PIEDE.z),V())
  const raggi=direzioni.map(()=>0)
  function pos(v,i) {
    v.fromBufferAttribute(position,i)
    if (!ossa) return
    p.copy(v)
    v.setScalar(0)
    for(let k=4*i;k<4*i+4;k++) if(pesi4.array[k]) {
      v.addScaledVector(q.copy(p).applyMatrix4(ossa[ossa4.array[k]]),pesi4.array[k]/255)
    }
  }
  for(let i=0;i<ix.length;i+=3){
    const j=ix[i], base=position.getY(j)
    if(position.getX(j)<0 || base>.34 || (gambetto && base<=.124)) continue
    pos(tr.a,j); pos(tr.b,ix[i+1]); pos(tr.c,ix[i+2])
    if(Math.min(tr.a.y,tr.b.y,tr.c.y)>y || Math.max(tr.a.y,tr.b.y,tr.c.y)<y) continue
    for(let k=0;k<direzioni.length;k++){
      r.direction.copy(direzioni[k])
      if(r.intersectTriangle(tr.a,tr.b,tr.c,false,p)) raggi[k]=Math.max(raggi[k],p.distanceTo(r.origin))
    }
  }
  return raggi
}

let misure=0
for(const [tipo,seme] of [['sciatore',2],['sciatrice',2],['bambina',23],['sciatore',7]]) {
  const spec=vesti(tipo,seme), capo=(n,l)=>K.cuci([{...spec,capi:spec.capi.filter(c=>c.n===n),riga:0}],l)
  const o={spec,mosse,X:new Float32Array(mosse[0].length),P:new Posa(spec.forma,spec.scala),riga:0,
    g:G(),mix:1,L:1,maglie:[{},{}],sci:[G(),G()],aste:[G(),G()]}
  for(const l of [0,1]) {
    const calzoni=capo('calzoni',l), scarpone=capo('scarponi',l)
    function spazio(y,ossa) {
      const bordo=profilo(calzoni,y,ossa,false)
      const scarpa=profilo(scarpone,y,ossa,!!ossa)
      assert(bordo.every(x=>x>0) && scarpa.every(x=>x>0))
      misure+=bordo.length
      return Math.min(...bordo.map((d,i)=>d-scarpa[i]))
    }
<<<<<<< HEAD
    // L'orlo ondeggia di qualche millimetro come una stoffa vera: a 112 un raggio su tre gli passava sotto. Si misura appena sopra l'onda.
    const orlo=spazio(.118)
=======
    const orlo=spazio(.116) // il filo dell'orlo ondeggia fra .112 e .115: subito sopra la stoffa c'è tutt'intorno
>>>>>>> origin/main
    assert(orlo>0)
    let minimo=Infinity
    for(const posa of [P.fermo,P.sci,P.destra,P.sinistra,P.uovo]) {
      const w=new Float32Array(mosse.length)
      w[posa]=1
      c.veste({ossuto:o,maglie:[{parent:{}}]},{colori:{sci:'nerofumo'}},w,l ? 9 : 2,1/60)
      const ossa=Array.from({length:K.NOSSA+2},(_,i)=>new Matrix4().set(...K.datiOssa.subarray(i*12,i*12+12),0,0,0,1))
      const inversa=ossa[K.INDICE.L_Calf].clone().invert()
      for(const m of ossa)m.premultiply(inversa)
      for(const y of [.156,.160,.164,.167,.170,.204,.209,.212,.216,.236]) minimo=Math.min(minimo,spazio(y,ossa))
    }
    console.log(tipo,seme,l,'spazio minimo in mm, orlo e gambetto in movimento',(orlo*1000).toFixed(2),(minimo*1000).toFixed(2))
    assert(minimo>0)
  }
}
console.log(misure,'raggi')
