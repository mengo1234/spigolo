// node prove/mondo-bacino-tavola.mjs — confronto in memoria contro il giro Mac.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { registerHooks } from 'node:module'
import { Ray, Triangle, Vector3 } from 'three'

const sorgenti=new Map(['bacino-sagome','pantaloni-sagome'].map(nome=>{
  const file='src/'+nome+'.js'
  const codice=execFileSync('git',['show','6a9b2a08:'+file],{encoding:'utf8'})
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
  const F=mod.fianchi(J,C), campo=F.campo
  let chiamate=0
  F.campo=(...args)=>{chiamate++; return campo(...args)}
  mod.bacino(B,J,C,lod,mod.griglia,0)
  for(const i of [0,1]) mod.gamba(G,J,C,i,lod)
  mod.busto(T,J,C,lod)
  return {B,G,T,chiamate}
}
const V=()=>new Vector3()
function facce(B){
  const pos=B.Z.map((_,j)=>V().fromArray(B.P,j*3))
  const norm=B.Z.map((_,j)=>V().fromArray(B.N,j*3))
  const f=[]
  for(let k=0;k<B.I.length;k+=3){
    const ind=B.I.slice(k,k+3)
    const t=new Triangle(...ind.map(i=>pos[i]))
    if(t.getArea()<1e-10) continue
    const [a,b,c]=ind.map(i=>norm[i])
    f.push({t,vert:[t.a,t.b,t.c],normale(p){
      const w=t.getBarycoord(p,V())
      return V().addScaledVector(a,w.x).addScaledVector(b,w.y).addScaledVector(c,w.z).normalize()
    }})
  }
  return f
}

// Lungo la linea in cui le due superfici cucite si incontrano, confronta
// le normali interpolate nello stesso punto, da entrambi i lati della cucitura.
function cucitura({B,G,T}){
  const bacino=facce(B), gambe=facce(G)
  for(const f of [...bacino,...gambe]) {
    const n=f.normale(f.t.getMidpoint(V()))
    assert(f.t.getNormal(V()).dot(n)>0,'normale entrante al centro della faccia')
  }
  const r=new Ray(), p=V(), salti=[], visibili=[]
  // Vista -35 di mondo-varianti. Considera solo busto e pantaloni, prima delle deformazioni GPU.
  const ang=-35*Math.PI/180
  const camera=new Vector3(Math.sin(ang),.78,-Math.cos(ang)).setLength(1.18).add(new Vector3(.04,.43,0))
  const vista=new Ray(camera), hit=V(), scena=[...bacino,...gambe,...facce(T)]
  function taglia(a,b){
    for(let i=0;i<3;i++){
      r.origin.copy(a.vert[i])
      const len=r.direction.subVectors(a.vert[(i+1)%3],r.origin).length()
      if(len<1e-8) continue
      r.direction.divideScalar(len)
      if(!r.intersectTriangle(...b.vert,false,p) || p.distanceTo(r.origin)>len+1e-8) continue
      const angolo=a.normale(p).angleTo(b.normale(p))*180/Math.PI
      salti.push(angolo)
      vista.direction.subVectors(p,camera).normalize()
      const distanza=p.distanceTo(camera)-1e-5
      if(!scena.some(f=>vista.intersectTriangle(...f.vert,false,hit) && hit.distanceTo(camera)<distanza))
        visibili.push(angolo)
    }
  }
  for(const a of bacino)for(const b of gambe){taglia(a,b);taglia(b,a)}
  assert(salti.length && salti.every(Number.isFinite))
  salti.sort((x,y)=>x-y)
  return [salti.length,salti.reduce((x,y)=>x+y)/salti.length,salti[Math.floor(.95*salti.length)],salti.at(-1),visibili.length,visibili.reduce((x,y)=>x+y,0)/visibili.length,Math.max(...visibili)]
}

let casi=0
for(const id of [2,8,9]){
  const C=nuova.officina.CORPI[id]
  const pose=nuova.sarto.mosse(C.tavola,false)
  for(const [k,posa] of pose.entries()){
    if(id===2 && ![0,2,25].includes(k)) continue
    for(const lod of [0,1,2]){
      const a=superfici(base,base.sarto.giunti(posa),C,lod)
      const b=superfici(nuova,nuova.sarto.giunti(posa),C,lod)
      const cambia=C.tavola && k===25 && lod>0
      // Stessi triangoli, posizioni, UV e zone anche nei morph.
      // L'orlo della giacca deve rimanere identico, comprese le normali.
      assert.deepEqual(b.T,a.T)
      for(const nome of ['B','G']){
        for(const campo of ['I','P','U','Z','L']) assert.deepEqual(b[nome][campo],a[nome][campo])
        if(!cambia) assert.deepEqual(b[nome].N,a[nome].N)
        else for(let j=0;j<b[nome].N.length;j+=3)
          assert(Math.abs(V().fromArray(b[nome].N,j).length()-1)<1e-6)
      }
      assert(b.chiamate<=a.chiamate)
      if(cambia){
        const x=cucitura(a), y=cucitura(b)
        assert.equal(x[0],y[0])
        assert.equal(x[4],y[4])
        assert(y[4]>0 && y[5]<x[5]*.5 && y[6]<x[6]*.6)
        assert(y[1]<x[1]*.6 && y[2]<x[2]*.65 && y[3]<x[3]*.65)
        console.log(id,lod,'n/media/p95/max, visibili n/media/max (gradi)',
          ...[x,y].map(s=>s.map(z=>+z.toFixed(2)).join(' ')),'campo',a.chiamate,b.chiamate)
      }
      casi++
    }
  }
}
assert.equal(casi,183)
console.log('Pose e livelli controllati',casi)
