// Node 24, confronto con il solo modulo dei guanti di 31238c81.
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { execFileSync } from 'node:child_process'
import { Vector3, Triangle } from 'three'
import { modella, sarto } from '../src/folla.js'
import { appoggiaAste } from '../src/aste-folla.js'
import { presaSagoma } from '../src/guanti-sagome.js'
const src=execFileSync('git',['show','31238c81:src/guanti-sagome.js'],{encoding:'utf8',cwd:import.meta.dirname})
const hook=registerHooks({load(url,c,next){
  const m=next(url,c)
  if(url.endsWith('/folla.js?prima')) m.source=String(m.source).replace("'./guanti-sagome.js'","'./guanti-sagome.js?prima'")
  if(url.endsWith('/guanti-sagome.js?prima')) m.source=src
  return m
}})
const {modella:base}=await import('../src/folla.js?prima')
hook.deregister()

let massimo=0, pose=0, transizioni=0, facce=0
for (const [serie,id,lod] of [['scia',2,0],['fermo',2,0],['scia',0,0],['scia',2,1],['scia',2,2]]) {
  const a=base(serie,id,lod), b=modella(serie,id,lod)
  const Z=b.userData.zone, guanti=Z.map((_,i)=>i).filter(i=>Z[i]>>6===sarto.PARTE.guanto)
  const L=b.attributes.lucido.array, I=b.index.array
  assert.deepEqual(I,a.index.array)
  assert.deepEqual(b.attributes.uv.array,a.attributes.uv.array)
  const mobili=new Map(), colori=new Set(), cuciture=[]
  if(!lod) for(const lato of [0,1]) {
    const mano=guanti.slice(127*lato+45,127*lato+127)
    assert.equal(mano.length,82)
    // La griglia emette la prima coppia di anelli alternando i due vertici.
    for(const [offset,n,m] of [[0,5,8],[54,3,6]]) for(let k=0;k<=n;k++){
      const indice=j=>mano[offset+(k<2 ? 2*j+k : k*(m+1)+j)]
      cuciture.push([indice(0),indice(m)])
      for(let j=0;j<=m;j++){
        const i=indice(j)
        colori.add(i)
        const rinforzo=!offset && (k>=4 || (k>0 && j>=1 && j<=3))
        assert.equal(Z[i],a.userData.zone[i]+Number(rinforzo))
        assert.equal(L[i],Math.fround(offset ? .45 : .25))
        if(offset && k===2 && j%6<=3) mobili.set(i,lato)
      }
    }
  }
  for(let i=0;i<Z.length;i++) if(!colori.has(i)){
    assert.equal(Z[i],a.userData.zone[i])
    assert.equal(L[i],a.attributes.lucido.array[i])
  }
  const pos=g=>[g.attributes.position,...g.morphAttributes.position]
  const prima=pos(a), dopo=pos(b)
  assert.equal(prima.length,dopo.length)
  for(const [f,p] of dopo.entries()){
    pose++
    for(let i=0;i<p.array.length;i++) if(!mobili.has(Math.floor(i/3)))
      assert.equal(p.array[i],prima[f].array[i],'spostamento fuori imbottitura')
    for(const [u,v] of cuciture){
      assert.equal(Z[u],Z[v])
      assert.equal(L[u],L[v])
      assert(new Vector3().fromBufferAttribute(p,u).distanceTo(new Vector3().fromBufferAttribute(p,v))<1e-6)
    }
    // Nei morph di caduta il guanto può aprirsi e lasciare il bastone.
    if(!mobili.size) continue
    const J=sarto.giunti(sarto.mosse(false,serie==='fermo')[f])
    appoggiaAste(J)
    const prese=[presaSagoma(J,0),presaSagoma(J,1)]
    for(const [i,lato] of mobili){
      const punto=P=>{
        const v=new Vector3().fromBufferAttribute(P[0],i)
        if(f) v.add(new Vector3().fromBufferAttribute(P[f],i))
        return v
      }
      const mm=punto(prima).distanceTo(punto(dopo))*1000
      assert(prese[lato] ? mm>2.49 && mm<3.59 : mm<.001, [serie,id,f,lato,mm].join(' '))
      massimo=Math.max(massimo,mm)
    }
  }
  // Facce del pollice interpolate nelle curve, nelle due spinte e nelle soste.
  const pollici=Array.from(I).filter(i=>colori.has(i) && L[i]>.4)
  const archi=serie==='scia'?[[0,1],[0,2],[0,3],[1,12],[2,13],[0,14]]:[[0,1],[0,4],[4,5]]
  if(!lod) for(const [u,v] of archi) for(let j=1;j<12;j++){
    transizioni++
    const leggi=(nome,i)=>{
      const p=new Vector3().fromBufferAttribute(b.attributes[nome],i)
      const delta=f=>new Vector3().fromBufferAttribute(b.morphAttributes[nome][f-1],i)
      if(u) p.addScaledVector(delta(u),1-j/12)
      return p.addScaledVector(delta(v),j/12)
    }
    for(let h=0;h<pollici.length;h+=3){
      const t=pollici.slice(h,h+3)
      const tri=new Triangle(...t.map(i=>leggi('position',i)))
      const N=t.reduce((n,i)=>n.add(leggi('normal',i)),new Vector3())
      assert(tri.getArea()>1e-10 && tri.getNormal(new Vector3()).dot(N)>0)
      facce++
    }
  }
  a.dispose()
  b.dispose()
}
assert(facce===transizioni*72 && massimo>3.57)
console.log({pose,transizioni,facce,massimo})
