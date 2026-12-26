// node prove/cavalletto.mjs
import assert from 'node:assert/strict'
import * as T from 'three'
import { Cantiere, materiali, rastrelliera } from '../src/edile.js'
import { STRATI } from '../src/disegni-misure.js'
import { terrazza } from '../src/terrazza.js'
import { atletiPronti } from '../src/atleta.js'
import { Cose } from '../src/persone-cose.js'
import { Mobili } from '../src/mobili.js'
import { portata } from '../src/attrezzi-gente.js'

await atletiPronti.catch(e=>{ if (!e.message.includes('BASE_URL')) throw e })
globalThis.Worker = class { postMessage() {} }
const dati = (w,h)=>({data:new Uint8ClampedArray(w*h*4)})
const ctx = new Proxy({
  measureText:()=>({width:200}), createImageData:dati, getImageData:(x,y,w,h)=>dati(w,h),
},{get:(o,k)=>o[k]??(()=>ctx)})
globalThis.document = {createElement:()=>({getContext:()=>ctx})}

const V = T.Vector3, M = materiali(), scena = new T.Scene()
const misure = new Map()
// Distanza tra il tronco e il punto più vicino di ogni spigolo della maglia,
// anche in mezzo alle facce lunghe delle versioni semplificate. Il piano
// delle sezioni ortogonali alla traversa è yz, con origine sull'asse.
function sonda(geometrie, matrice, z, y, suolo, famiglia, sezioni) {
  let neve=Infinity, legno=Infinity
  const p = new V(), giri = []
  for (const g of geometrie) {
    const P = g.attributes.position, J = g.index?.array, U = new Float32Array(3*P.count)
    for (let k=0;k<P.count;k++) {
      p.fromBufferAttribute(P,k).applyMatrix4(matrice)
      neve = Math.min(neve,p.y-suolo(p.x,p.z))
      U[k*3]=p.x; U[k*3+1]=p.y-y; U[k*3+2]=p.z-z
    }
    const n = J?.length??P.count
    for (let j=0;j<n;j+=3) for (let l=0;l<3;l++) {
      const i=j+l, k=j+(l+1)%3, a=3*(J?J[i]:i), b=3*(J?J[k]:k)
      const Y=U[a+1], Z=U[a+2], dy=U[b+1]-Y, dz=U[b+2]-Z
      const t = Math.max(0,Math.min(1,-(dy*Y+dz*Z)/(dy*dy+dz*dz||1)))
      legno = Math.min(legno,(Y+t*dy)**2+(Z+t*dz)**2)
      if (!sezioni || !dy) continue
      for(let m=Math.max(0,Math.ceil(Math.min(Y,Y+dy)*250));m<=Math.max(Y,Y+dy)*250;m++) {
        const h=giri[m]??=[Infinity,-Infinity,Infinity,-Infinity]
        const q=(m/250-Y)/dy, x=U[a]+(U[b]-U[a])*q, z0=Z+dz*q
        h[0]=Math.min(h[0],x); h[1]=Math.max(h[1],x)
        h[2]=Math.min(h[2],z0); h[3]=Math.max(h[3],z0)
      }
    }
  }
  legno = Math.sqrt(legno)-.065
  if (!misure.has(famiglia)) misure.set(famiglia,{n:0,neveMin:Infinity,neveMax:-Infinity,legnoMin:Infinity,legnoMax:-Infinity})
  const q = misure.get(famiglia)
  q.n++
  for (const [k,v] of Object.entries({neve,legno})) {
    q[k+'Min']=Math.min(q[k+'Min'],v)
    q[k+'Max']=Math.max(q[k+'Max'],v)
  }
  return giri
}

function mobile(L,seme) {
  const C=new Cantiere(), R=new T.Group()
  rastrelliera(C,M,1,-1,L,seme,.34)
  const {maglie,terra}=C.chiudi()
  assert.equal(terra.mobili[0].L,L)
  assert.equal(C.piedi.length,4)
  assert.equal(C.commesse.length,0)
  assert.equal(maglie.length,1)
  const {v,tipo,g}=maglie[0]
  assert.equal(tipo,'muratura')
  assert.equal(g,2)
  assert(v.every(Number.isFinite))
  const geo=new T.BufferGeometry(), I=new T.InterleavedBuffer(v,13)
  for(const [nome,n,da] of [['position',3,0],['normal',3,3],['uv',2,6]])
    geo.setAttribute(nome,new T.InterleavedBufferAttribute(I,n,da))
  geo.setIndex(Array.from({length:v.length/13},(_,i)=>i))
  const strati=new Set(), a=new V(), b=new V(), c=new V(), n=new V()
  for(let k=0;k<v.length;k+=39) {
    a.fromArray(v,k); b.fromArray(v,k+13).sub(a); c.fromArray(v,k+26).sub(a)
    n.fromArray(v,k+3)
    assert(b.cross(c).normalize().dot(n)>.25,'Normale rivolta verso il legno')
    strati.add(v[k+12])
  }
  for(const s of [STRATI.metallo,STRATI.trave,STRATI.testa]) assert(strati.has(s))
  assert(v.length/39<600)
  R.userData.terra=terra
  R.add(new T.Mesh(geo,new T.MeshBasicMaterial()))
  const m=new Mobili({scena})
  m.aggiungi(R)
  const [q]=m.gruppi[0].pezzi
  const {pezzi,giri}=m.estrai(q,null)
  assert.equal(pezzi.length,1)
  assert.equal(giri.reduce((s,[,p])=>s+p.length/5,0),v.length/39)
  assert(geo.index.array.every(k=>k===0))
  const mat=new T.Matrix4().fromArray(terra.mobili[0].e).invert()
  for(const o of C.attrezzi) {
    const posa=new T.Matrix4().multiplyMatrices(mat,o.m)
    sonda([portata(o.id,o)],posa,0,.98,()=>0,'rifugi',false)
  }
}
for(const [L,seme] of [[4,3],[4,4],[4,6],[4.5,2],[4.6,4],[4.6,7],[5,3],[5,6],[3.4,5],[4.4,3]]) mobile(L,seme)

const attrezzi=new Cose(scena,64)
// Il laccio semplificato si avvolge dal lato esterno di ciascuna manopola.
// Controlliamo anche la seconda asta, il cui laccio è speculare.
for (const tipo of ['bastoncini0','bastoncini1','bastoncini2']) {
  const h=attrezzi.prendi(tipo), laccio=new T.Color(0x22252b)
  for(const s of [-1,1]) {
    const punti=[]
    for(const {o} of h.v.maglie) {
      const {color,position}=o.geometry.attributes
      if(!color) continue
      for(let j=0;j<position.count;j++) {
        const p=new V().fromBufferAttribute(position,j)
        if(s*p.x>0 && Math.abs(color.getX(j)-laccio.r)<.00001) punti.push(p)
      }
    }
    assert.equal(punti.length,16*5*6)
    assert(Math.max(...punti.map(p=>s*p.z))>.037)
    assert(Math.max(...punti.map(p=>s*p.x))>.073)
    assert(Math.min(...punti.map(p=>p.y))<.98)
    const locale=punti.map(p=>p.sub(new V(s*.035,0,s*.012)).applyAxisAngle(new V(0,0,1),-s*.022))
    assert(locale.some(p=>p.y>1.10 && p.y<1.23 && Math.hypot(p.x,p.z)<.013),'Laccio staccato dalla manopola')
  }
  attrezzi.lascia(h)
}
let margine=Infinity, confronti=0
async function festa(i,suolo) {
  const nome=["Ratschingser Stub'n",'Saxnerhütte','Kalcheralm'][i]
  const {S}=terrazza(nome,i?10.5:15.5,i?8.5:12.5,suolo)
  const file = [[[-4.4,7.45,5],[4.6,7.55,4]],[[-2.6,5.45,4]],[[-2.4,5.45,4]]][i]
  const fermi=S.fermi.filter(f=>/^(snow|sci[0-7]|tavola[0-3]|bastoncini[0-2])$/.test(f.tipo) && f.z>4.5)
  let assegnati = 0
  for (const [x,z,L] of file) {
    const y=suolo(x,z+.2)+.98
    const presenti=fermi.filter(f=>Math.abs(f.x-x)<L/2 && Math.abs(f.z-z)<.7)
    assegnati += presenti.length
    const dietro=presenti.filter(f=>f.tipo==='snow')
    assert.equal(dietro.length,L>4?2:1)
    const lista=presenti.map(f=>{
      const h=attrezzi.prendi(f.tipo)
      const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(f.su,f.giro,f.rollio,'YXZ')).setPosition(f.x,f.y,f.z)
      attrezzi.apparecchia(h,m)
      return {f,h,m}
    })
    for (const vicino of [0,5]) {
      const occhio=new V(x,y,z)
      attrezzi.guarda(occhio,vicino)
      await Promise.all(lista.map(({h})=>h.v.pronta))
      attrezzi.guarda(occhio,vicino)
      for (const q of lista) {
        const {f,h,m}=q
        assert.equal(h.banda,vicino?0:1)
        const g=h.v.maglie.filter(p=>p.banda===h.banda).map(p=>p.o.geometry)
        const s=dietro.some(t=>Math.abs(f.x-t.x)<.34)
        const gruppo=f.tipo.startsWith('bastoncini')?'pali':f.tipo==='snow'?'tavole':'sci'
        q.sezioni=sonda(g,m,z,y,suolo,gruppo+(vicino?'-vicino':'-leggero'),s)
      }
      // Le sagome possono sovrapporsi in larghezza. Al di sopra del
      // cavalletto, ogni quattro millimetri, devono restare separate in z.
      for (const a of lista) if (a.f.tipo==='snow') {
        for (const b of lista) if (b.f.tipo!=='snow') {
          a.sezioni.forEach((f,j)=>{
            const g=b.sezioni[j]
            if (!g||f[0]>=g[1]||g[0]>=f[1]) return
            margine=Math.min(margine,g[2]-f[3])
            confronti++
          })
        }
      }
    }
    for(const {h} of lista) attrezzi.lascia(h)
    assert.equal(attrezzi.fermi.length,0)
  }
  assert.equal(assegnati,fermi.length,'Oggetto senza rastrelliera o contato due volte')
}
for (const suolo of [(x,z)=>-.36+.012*x-.015*z,(x,z)=>-.51-.027*x+.036*z]) {
  for (const i of [0,1,2]) await festa(i,suolo)
}
attrezzi.togli()
for (const [tipo,q] of misure) console.log(tipo,q.n,'coda e legno (mm)',[q.neveMin,q.neveMax,q.legnoMin,q.legnoMax].map(x=>(x*1000).toFixed(2)))
console.log(confronti,'sezioni, margine (mm)',margine*1000)

assert.equal(misure.size,7)
for(const [tipo,q] of misure) {
  assert.equal(q.n, tipo==='rifugi'?94:tipo.startsWith('tavole')?10:tipo.startsWith('sci')?140:18)
  assert(q.neveMin > (tipo==='rifugi'?-.036:-.016) && q.neveMax<0,tipo+' coda fuori dalla neve')
  assert(q.legnoMin>-.005 && q.legnoMax<.005,tipo+' contatto con la traversa')
}
assert(confronti>4000 && margine>.025,'Punte sovrapposte sulla traversa')
