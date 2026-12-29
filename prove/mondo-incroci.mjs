// node prove/mondo-incroci.mjs — solo busto e pantaloni, confronto con 390d9e29.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { registerHooks } from 'node:module'
import { Box3, Ray, Triangle, Vector3 } from 'three'

const sorgenti=new Map(['bacino-sagome','pantaloni-sagome'].map(nome=>{
  const file='src/'+nome+'.js'
  const codice=execFileSync('git',['show','390d9e29:'+file],{encoding:'utf8'})
  return [new URL('../'+file+'?base',import.meta.url).href,codice.replace("'./bacino-sagome.js'","'./bacino-sagome.js?base'")]
}))
const hook=registerHooks({load(url,c,next) {
  if(sorgenti.has(url)) return {format:'module',source:sorgenti.get(url),shortCircuit:true}
  const m=next(url,c)
  if(url.endsWith('/folla.js?base') || url.endsWith('/folla.js')){
    let source=m.source.toString()
    if(url.endsWith('?base')) source=source.replace("'./bacino-sagome.js'","'./bacino-sagome.js?base'")
      .replace("'./pantaloni-sagome.js'","'./pantaloni-sagome.js?base'")
    return {...m,source:source+'\nexport { griglia,nuovoBanco,busto,gamba,bacino }'}
  }
  return m
}})
const base={...await import('../src/folla.js?base'),...await import('../src/bacino-sagome.js?base')}
const nuova={...await import('../src/folla.js'),...await import('../src/bacino-sagome.js')}
hook.deregister()

function superfici(mod,J,C,lod){
  const B=mod.nuovoBanco(), G=mod.nuovoBanco(), T=mod.nuovoBanco()
  mod.busto(T,J,C,lod)
  mod.bacino(B,J,C,lod,mod.griglia,0)
  for(const i of [0,1]) mod.gamba(G,J,C,i,lod)
  const F=mod.fianchi(J,C)
  return {B,G,T,F}
}
const V=()=>new Vector3()
function facce(B,filtro=()=>true){
  const pos=B.Z.map((_,j)=>V().fromArray(B.P,j*3))
  const f=[]
  for(let k=0;k<B.I.length;k+=3){
    if(!filtro(B.Z[B.I[k]])) continue
    const q=B.I.slice(k,k+3).map(i=>pos[i])
    q.box=new Box3().setFromPoints(q)
    f.push(q)
  }
  return f
}
const r=new Ray(), p=V()
function inter(a,b){
  for(let i=0;i<3;i++){
    r.origin.copy(a[i])
    const len=r.direction.subVectors(a[(i+1)%3],r.origin).length()
    if(len<1e-7) continue
    r.direction.divideScalar(len)
    if(r.intersectTriangle(...b,false,p)&&p.distanceTo(r.origin)<len)return true
  }
  return false
}
// Distanza necessaria per separare i due triangoli lungo la più favorevole
// delle loro normali. Misura locale delle coppie tagliate, non spessore del capo.
function profondita(a,b){
  const n=new Triangle(...a).getNormal(V())
  const d=b.map(x=>x.clone().sub(a[0]).dot(n))
  return Math.max(0,Math.min(Math.max(...d),-Math.min(...d)))
}
function misura({B,G,T},parte){
  const orlo=facce(T,z=>(z>>6)===parte && (z&63)<4)
  const sotto=[...facce(B),...facce(G)]
  let coppie=0,mm=0
  for(const a of orlo)for(const b of sotto){
    if(!a.box.intersectsBox(b.box) || !(inter(a,b)||inter(b,a))) continue
    coppie++
    mm=Math.max(mm,1000*Math.min(profondita(a,b),profondita(b,a)))
  }
  return {coppie,mm}
}
function faccia(m,j){
  const ind=m.I.slice(j,j+3)
  const t=new Triangle(...ind.map(i=>V().fromArray(m.P,3*i)))
  const n=ind.reduce((v,i)=>v.add(V().fromArray(m.N,3*i)),V())
  return {area:t.getArea(),luce:t.getNormal(V()).dot(n)}
}
// Sonda radiale dal bordo verso l'asse del busto. Un rialzo che scopre
// la vita può azzerare gli incroci lasciando il vuoto fra i due capi.
function scoperti({F,T,B,G},lod){
  const sotto=[...facce(B),...facce(G)]
  let fuori=0
  for(let i=0;i<[18,10,6][lod];i++){
    r.origin.fromArray(T.P,T.I[6*i]*3)
    r.direction.subVectors(F.O,r.origin)
    r.direction.addScaledVector(F.su,-r.direction.dot(F.su)).normalize()
    if(!sotto.some(q=>r.intersectTriangle(...q,false,p))) fuori++
  }
  return fuori
}
function integrita(a,b){
  for(const k of ['B','T','G']){
    const x=a[k],y=b[k]
    for(const nome of ['I','Z','U','L']) assert.deepEqual(y[nome],x[nome])
    assert.equal(x.P.length,y.P.length)
    assert(y.N.every(Number.isFinite) && y.P.every(Number.isFinite))
    for(let j=0;j<x.I.length;j+=3){
      const da=faccia(x,j),a=faccia(y,j)
      if(da.area>1e-8) assert(a.area>1e-8)
      if(da.luce>1e-6) assert(a.luce>0,'nuova faccia rovesciata '+k+' '+j/3)
    }
  }
}

const esiti=[]
let casi=0
for(const id of [8,0,2,5]) for(const fermo of [false,true]){
  const C=nuova.officina.CORPI[id]
  const pose=nuova.sarto.mosse(C.tavola,fermo)
  for(const [k,posa] of pose.entries()) for(const lod of [0,1,2]){
    const a=superfici(base,base.sarto.giunti(posa),C,lod)
    const b=superfici(nuova,nuova.sarto.giunti(posa),C,lod)
    const parte=nuova.sarto.PARTE.busto
    const prima=misura(a,parte), dopo=misura(b,parte)
    const nome=[id,fermo?'fermo':'scia',k,lod].join('/')
    assert.equal(dopo.coppie,0,nome)
    assert.equal(dopo.mm,0,nome)
    if(!prima.coppie || (id===8 && !fermo && k===25)) {
      for(const capo of ['B','G','T']) assert.deepEqual(b[capo],a[capo],nome+' '+capo)
    } else {
      integrita(a,b)
      assert(scoperti(b,lod)<=scoperti(a,lod),nome+' cintura scoperta')
      esiti.push({nome,...prima})
    }
    casi++
  }
}
assert.equal(casi,528)
assert.equal(esiti.length,28)
assert.equal(esiti.reduce((tot,x)=>tot+x.coppie,0),824)
for(const k of ['coppie','mm'])console.log(k,esiti.sort((a,b)=>b[k]-a[k]).slice(0,3))
console.log({casi,corretti:esiti.length,coppie:0,mm:0})
