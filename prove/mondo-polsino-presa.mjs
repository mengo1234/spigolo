// Node 24, una coppia di geometrie alla volta. Nessuna scena o render.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { registerHooks } from 'node:module'
import { PerspectiveCamera, Ray, Triangle, Vector3 } from 'three'
import { modella, sarto } from '../src/folla.js'
const src=execFileSync('git',['show','901e2db0:src/guanti-sagome.js'],{encoding:'utf8',cwd:import.meta.dirname})
const hook=registerHooks({load(url,c,next){
  const m=next(url,c)
  if(url.endsWith('/folla.js?prima')) m.source=String(m.source).replace("'./guanti-sagome.js'","'./guanti-sagome.js?prima'")
  if(url.endsWith('/guanti-sagome.js?prima')) m.source=src
  return m
}})
const {modella:base}=await import('../src/folla.js?prima')
hook.deregister()

const V=()=>new Vector3()
const centro=a=>a.reduce((s,v)=>s.add(v),V()).divideScalar(a.length)
function punti(g,I,f,peso=1){
  const cache=new Map()
  return j=>{
    const i=I[j]
    if(!cache.has(i)){
      const p=V().fromBufferAttribute(g.attributes.position,i)
      if(f) p.addScaledVector(V().fromBufferAttribute(g.morphAttributes.position[f-1],i),peso)
      cache.set(i,p.multiplyScalar(1000))
    }
    return cache.get(i)
  }
}
const anello=(p,k,n)=>Array.from({length:n},(_,j)=>p(k+6*j))
// Sezione poligonale del manicotto alla quota del campione, sul vero
// avambraccio. Distanza in mm dalla parete e dal piano d'uscita.
function copertura(p,n){
  const fine=centro(anello(p,12*n+1,n))
  const asse=fine.clone().sub(centro(anello(p,0,n))).normalize()
  const quote=[0,1,2].map(k=>centro(anello(p,6*n*k,n)).sub(fine).dot(asse))
  quote.push(0)
  return v=>{
    const z=v.clone().sub(fine).dot(asse), k=z>=quote[2]?2:z>=quote[1]?1:0
    assert(z>=quote[0])
    const t=(z-quote[k])/(quote[k+1]-quote[k])
    const a=anello(p,6*n*k,n).map((w,j)=>w.clone().lerp(p(6*n*k+6*j+1),t))
    return Math.min(-z,z-quote[0],...a.map((w,j)=>{
      const b=a[(j+1)%n].clone().sub(w).cross(asse).normalize()
      return Math.sign(b.dot(fine.clone().sub(w)))*b.dot(v.clone().sub(w))
    }))
  }
}
// Proiezioni di controllo. Misura l'inviluppo esterno in 32 direzioni.
function profilo(p,I,az,tavola){
  const d=tavola?3.8:az===15?2:1.65, y=tavola ? .66 : 1.06, a=az*Math.PI/180
  const camera=new PerspectiveCamera(tavola?34:az===15?32:38,1,.04,100)
  camera.position.set(d*Math.sin(a),y,.1+d*Math.cos(a))
  camera.lookAt(0,y,.1)
  camera.updateMatrixWorld()
  const xy=I.map((_,j)=>p(j).clone().multiplyScalar(.001).project(camera))
  return Array.from({length:32},(_,i)=>{
    const t=i*Math.PI/16
    return 540*Math.max(...xy.map(v=>v.x*Math.cos(t)+v.y*Math.sin(t)))
  })
}
function pince(p){
  const dito=anello(p,8*18+40*6+12*6+1,6)
  let minimo=Infinity
  for(let k=8*18+32*6;k<8*18+40*6;k+=3){
    const tri=new Triangle(p(k),p(k+1),p(k+2))
    for(const v of dito) minimo=Math.min(minimo,tri.closestPointToPoint(v,V()).distanceTo(v))
  }
  return minimo
}
const risultati=[0,1,2].map(lod=>({lod,mani:0,fuoriPrima:0,fuoriDopo:0,minimo:Infinity,deltaPx:0}))
// Mano libera. Cerca un'intersezione di superficie del pollice con
// manicotto o palmo, anche quando il primo anello sporge dal manicotto.
function unito(p){
  const fine=8*18+40*6
  const raggio=new Ray(), d=V(), punto=V()
  function attraversa(i,j){
    for(let k=0;k<3;k++){
      const a=p(i+k), b=p(i+(k+1)%3)
      raggio.set(a,d.subVectors(b,a).normalize())
      if(raggio.intersectTriangle(p(j),p(j+1),p(j+2),false,punto) &&
        punto.distanceToSquared(a)<=a.distanceToSquared(b)) return true
    }
    return false
  }
  for(let i=fine;i<fine+18*6;i+=3) for(let j=0;j<fine;j+=3)
    if(attraversa(i,j)||attraversa(j,i)) return true
  return false
}
let libere=0, separate=0, facce=0
const pinze=[]
for(const [serie,id] of [['scia',0],['scia',2],['scia',6],['fermo',2],['fermo',8]]) for(const lod of [0,1,2]){
  const a=base(serie,id,lod), b=modella(serie,id,lod)
  assert.deepEqual(b.index.array,a.index.array)
  assert.deepEqual(b.userData.zone,a.userData.zone)
  for(const k of ['uv','lucido']) assert.deepEqual(b.attributes[k].array,a.attributes[k].array)
  const guanto=i=>b.userData.zone[i]>>6===sarto.PARTE.guanto
  const tutti=Array.from(b.index.array).filter(guanto)
  const n=[8,6,4][lod], r=risultati[lod]
  assert.equal(tutti.length,6*[164,72,40][lod])
  const mobili=new Set()
  const mani=[0,1].map(i=>tutti.slice(i*tutti.length/2,(i+1)*tutti.length/2))
  for(const I of mani){
    const an=(k,j)=>I[k+6*j]
    if(id!==8 || lod===2)
      for(let j=0;j<=n;j++) mobili.add(j===n?I[n*18+6*(n-1)+2]:an(n*18,j))
    if(!lod && id!==8){
      for(const j of [5,6,7]) mobili.add(an(8*18+48,j))
      mobili.add(an(8*18+4*48,6))
      for(let j=0;j<=6;j++) mobili.add(j===6?I[8*18+240+32]:an(8*18+240,j))
    }
  }
  const pos=g=>[g.attributes.position,...g.morphAttributes.position]
  const prima=pos(a), dopo=pos(b)
  assert.equal(prima.length,dopo.length)
  for(const [f,v] of dopo.entries()){
    for(let j=0;j<v.array.length;j++) if(!mobili.has(Math.floor(j/3)))
      assert.equal(v.array[j],prima[f].array[j],'Fuori '+[serie,id,lod,f,Math.floor(j/3)])
    for(const I of mani){
      const p=punti(a,I,f), q=punti(b,I,f)
      const margine=copertura(q,n)
      const misura=h=>Math.min(...anello(h,n*18,n).map(margine))
      const x=misura(p), y=misura(q)
      r.mani++
      r.minimo=Math.min(r.minimo,y)
      if(x<0) r.fuoriPrima++
      if(y<0) r.fuoriDopo++
      assert(y>.8,'Innesto '+[serie,id,lod,f,y])
      if(!lod && p(8*18+240).distanceTo(q(8*18+240))<1){
        libere++
        if(!unito(q)) {
          separate++
          assert(!unito(p),'Distacco nuovo '+[serie,id,f])
          console.log('Nessuna intersezione',serie,id,f)
        }
      } else if(!lod){
        const m=Math.min(...anello(q,8*18+240,6).map(margine))
        assert(m>0,'Pollice '+[serie,id,f,m])
        const u=pince(p), w=pince(q)
        assert(w<u && w<1.6,'Pince '+[serie,id,f,u,w])
        pinze.push([u,w])
      }
    }
  }
  // Controllo degli anelli spostati in spinta e sosta. Sul lontano
  // si controlla anche la transizione fra le due pose di allaccio.
  const archi=id===8?[[5,6],[6,7]]:serie==='scia'?[[0,1],[0,2],[0,3],[1,12],[2,13],[0,14]]:[[0,1],[0,4],[4,5]]
  for(const I of mani) for(const [u,v] of archi) for(const t of [.25,.5,.75]){
    function leggi(k,i){
      const h=V().fromBufferAttribute(b.attributes[k],i)
      const delta=f=>V().fromBufferAttribute(b.morphAttributes[k][f-1],i)
      if(u) h.addScaledVector(delta(u),1-t)
      return h.addScaledVector(delta(v),t)
    }
    for(let j=0;j<I.length;j+=3){
      const ind=I.slice(j,j+3)
      if(!ind.some(i=>mobili.has(i))) continue
      const tri=new Triangle(...ind.map(i=>leggi('position',i)))
      const normale=centro(ind.map(i=>leggi('normal',i)))
      assert(tri.getArea()>1e-10 && tri.getNormal(V()).dot(normale)>0,'Faccia '+[serie,id,lod,u,v,t,j])
      facce++
    }
  }
  for(const I of mani) for(const az of id===8?[-65,65,155]:[-55,15,55]){
    const proietta=g=>profilo(punti(g,I,id===8?6:3,id===8?1:.35),I,az,id===8)
    const x=proietta(a), y=proietta(b)
    r.deltaPx=Math.max(r.deltaPx,...x.map((v,j)=>Math.abs(v-y[j])))
  }
  a.dispose()
  b.dispose()
}
console.table(risultati)
console.log({libere,separate,facce})
assert.equal(pinze.length,173)
assert.equal(libere,61)
assert.equal(separate,0)
console.log('Pince',pinze.length,'intervalli mm',...[0,1].map(j=>[Math.min(...pinze.map(p=>p[j])),Math.max(...pinze.map(p=>p[j]))]))
for(const r of risultati) assert(r.fuoriPrima>0 && !r.fuoriDopo && r.deltaPx<2)
