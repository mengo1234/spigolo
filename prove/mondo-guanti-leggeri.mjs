// Node 24, un confronto alla volta. Le prove storiche su presa e polsino
// restano separate. Qui si confrontano anche le normali durante i morph.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { registerHooks } from 'node:module'
import { Triangle, Vector3 } from 'three'
import { modella, sarto } from '../src/folla.js'

const src=execFileSync('git',['show','9851413d:src/guanti-sagome.js'],{encoding:'utf8',cwd:import.meta.dirname})
const hook=registerHooks({load(url,c,next){
  const r=next(url,c)
  if(url.endsWith('/folla.js?origine')) r.source=String(r.source).replace("'./guanti-sagome.js'","'./guanti-sagome.js?origine'")
  if(url.endsWith('/guanti-sagome.js?origine')) r.source=src
  return r
}})
const {modella:base}=await import('../src/folla.js?origine')
hook.deregister()

const V=()=>new Vector3(), tri=new Triangle(), N=V(), somma=V(), delta=V()
function stato(g,indici){
  const pos=[], nor=[]
  for(const i of indici){pos[i]=V(); nor[i]=V()}
  return {
    pos,nor,
    leggi(u,v,t){
      for(const i of indici) for(const key of ['position','normal']){
        const a=(key==='position'?pos:nor)[i].fromBufferAttribute(g.attributes[key],i)
        const d=g.morphAttributes[key]
        if(u)a.addScaledVector(delta.fromBufferAttribute(d[u-1],i),1-t)
        if(v)a.addScaledVector(delta.fromBufferAttribute(d[v-1],i),t)
      }
    },
    verso(i,j,k){
      tri.set(pos[i],pos[j],pos[k])
      if(tri.getArea()<=1e-10)return 0
      return tri.getNormal(N).dot(somma.copy(nor[i]).add(nor[j]).add(nor[k]).normalize())
    }
  }
}

const esiti=[0,1,2].map(lod=>({lod,pose:0,passaggi:0,facce:0,preesistenti:0,mm:0,gradi:0}))
for(const [serie,id] of [['scia',0],['scia',2],['scia',6],['fermo',2],['fermo',8],['scia',8]]) for(const e of esiti){
  const {lod}=e, a=base(serie,id,lod), b=modella(serie,id,lod)
  assert.deepEqual(b.index.array,a.index.array)
  assert.deepEqual(b.userData.zone,a.userData.zone)
  for(const k of ['uv','lucido'])assert.deepEqual(b.attributes[k].array,a.attributes[k].array)
  const guanto=i=>b.userData.zone[i]>>6===sarto.PARTE.guanto
  const I=Array.from(b.index.array).filter(guanto), indici=[...new Set(I)]
  assert.equal(indici.length,2*[127,63,40][lod])
  const prima=stato(a,indici), dopo=stato(b,indici)
  const n=[8,6,4][lod], cambiabili=new Set(), cuciture=[]
  for(const lato of [0,1]){
    const mano=I.slice(lato*I.length/2,(lato+1)*I.length/2)
    function griglia(inizio,righe,m,pollice){
      for(let k=0;k<=righe;k++){
        const vert=j=>mano[inizio+6*(Math.min(k,righe-1)*m+Math.min(j,m-1))+(k===righe?(j===m?4:1):(j===m?2:0))]
        cuciture.push([vert(0),vert(m)])
        for(let j=0;j<=m;j++){
          if(k===0 && (pollice || (lod===2 && j>0 && j<4)) ||
            (!lod && !pollice && k===1 && j>=5 && j<=7))cambiabili.add(vert(j))
        }
      }
    }
    griglia(18*n,[5,3,2][lod],n,false)
    if(!lod)griglia(18*n+240,3,6,true)
  }
  for(const k of ['position','normal']){
    const serie=g=>[g.attributes[k],...g.morphAttributes[k]]
    const x=serie(a), y=serie(b)
    assert.equal(x.length,y.length)
    for(const [f,v] of y.entries())for(let j=0;j<v.array.length;j++){
      if(v.array[j]!==x[f].array[j])assert(k==='position'?cambiabili.has(Math.floor(j/3)):guanto(Math.floor(j/3)))
    }
  }
  function confronta(u,v,t){
    prima.leggi(u,v,t); dopo.leggi(u,v,t)
    if(u===v)e.pose++; else e.passaggi++
    for(const i of indici){
      const mm=prima.pos[i].distanceTo(dopo.pos[i])*1000
      const gradi=prima.nor[i].angleTo(dopo.nor[i])*180/Math.PI
      assert(mm<=[2.001,0,9.3][lod])
      assert(Number.isFinite(gradi))
      e.mm=Math.max(e.mm,mm)
      e.gradi=Math.max(e.gradi,gradi)
    }
    for(const [i,j] of cuciture){
      assert(dopo.pos[i].distanceTo(dopo.pos[j])<1e-6)
      assert(dopo.nor[i].distanceTo(dopo.nor[j])<1e-6)
    }
    for(let h=0;h<I.length;h+=3){
      const i=I[h],j=I[h+1],k=I[h+2]
      const x=prima.verso(i,j,k),y=dopo.verso(i,j,k)
      e.facce++
      if(x<=0){
        e.preesistenti++
        // Le posizioni sono somme di base e delta Float32. Nelle facce
        // già critiche ammettiamo soltanto l'arrotondamento del morph.
        for(const z of [i,j,k])assert(prima.pos[z].distanceTo(dopo.pos[z])<1e-7)
        assert(y>=x-1e-5)
      }
      if(y<=0)assert(x<=0,[serie,id,lod,u,v,t,h,x,y].join(' '))
    }
  }
  for(let f=0;f<=b.morphAttributes.position.length;f++)confronta(f,f,1)
  const archi=serie==='fermo' ? (id===8?[[5,6],[6,7],[7,6]]:[[0,1],[0,4],[4,5]]) :
    [[0,1],[0,2],[0,3],[1,12],[2,13],[0,14],[4,5],[5,6],[6,7],[7,8],[7,6],[8,9],[24,25],[25,26],[26,27],[27,28]]
  for(const [u,v] of archi)for(let t=1;t<12;t++)confronta(u,v,t/12)
  a.dispose(); b.dispose()
}
console.table(esiti)
for(const e of esiti) {
  assert(e.gradi>[12,15,6][e.lod] && e.gradi<18)
  assert(e.mm>=[1.99,0,9.2][e.lod])
}
