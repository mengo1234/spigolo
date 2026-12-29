// Node 24, una maglia alla volta. Nessuna sostituzione del ciclo o dei pesi.
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { Box3, Ray, Triangle, Vector3 } from 'three'
import {modella,sarto,FERMO as F} from '../src/folla.js'
import {AltriSciatori} from '../src/gente-pista.js'
import {preparaBraccia} from '../src/braccia-seduta.js'
import {misura} from './mondo-allaccio-tavola.mjs'

// Seconda istanza in memoria, solo per leggere il modellatore privato.
// Nessuna funzione modificata. La regia usa l'importazione ordinaria.
const hook=registerHooks({load(url,c,next){
  const m=next(url,c)
  if(url.endsWith('/folla.js?banco'))m.source=String(m.source)+'\nexport { nuovoBanco, braccio, CORPI }'
  return m
}})
const {nuovoBanco,braccio,CORPI}=await import('../src/folla.js?banco')
hook.deregister()
const pose=sarto.mosse(true,true).map(f=>sarto.giunti(f))
const {braccio:manica,guanto,gamba,scarpa,tavola,casco,viso,maschera}=sarto.PARTE
const arto=z=>z===manica || z===guanto
function sequenza(i,hz,seduto=false){
  const regia=Object.create(AltriSciatori.prototype)
  regia.gesti=()=>{}
  const n={i,liv:1,fai:'allaccia',tavola:true,stato:'fermo',pesi:new Float32Array(15),
    maglie:[0,1,2].map(()=>({morphTargetInfluences:new Float32Array(14)}))}
  if(seduto){
    n.fai='seduto'
    n.pesi[F.seduto]=1
    for(let k=0;k<hz;k++) regia.muoviFermo(n,1/hz)
    n.fai='allaccia'
  }
  const passi=[]
  for(let f=1;f<=(seduto?hz/2:hz*5);f++){
    if(f===2*hz+1)n.fai='guarda'
    regia.muoviFermo(n,1/hz)
    if(f<=2*hz && n.pose.nome!=='scarponi')throw Error('Gesto inatteso')
    passi.push(n.maglie[0].morphTargetInfluences.slice())
  }
  return passi
}
const regie=[3,45,87].flatMap(i=>[30,60].map(hz=>({i,hz,passi:sequenza(i,hz)})))
for(const hz of [30,60])regie.push({i:45,hz,passi:sequenza(45,hz,true)})
function tratto(k,seduta=1){
  const w=new Float32Array(14)
  w[F.allaccia-1]=k/32
  w[F.seduto-1]=seduta*(1-k/32)
  return w
}

// Stessi triangoli delle maglie vere. Riutilizza vettori e scatole e
// scarta le coppie distanti prima di intersecare spigoli e facce.
function esamina(g,privati) {
  const z=g.userData.zone.map(v=>v>>6)
  const punti=z.map(()=>new Vector3()), normali=z.map(()=>new Vector3())
  const arti=[], ostacoli=[], usati=new Set(), I=g.index.array
  for(let j=0;j<I.length;j+=3){
    const zona=z[I[j]]
    if(!arto(zona) && ![gamba,scarpa,tavola,casco,viso,maschera].includes(zona))continue
    const ind=[I[j],I[j+1],I[j+2]]
    for(const i of ind)usati.add(i)
    const tri=new Triangle(...ind.map(i=>punti[i]))
    const f={tri,ind,box:new Box3(),zona}
    ;(arto(zona)?arti:ostacoli).push(f)
  }
  const blocchi=[]
  for(let i=0;i<ostacoli.length;i+=24)blocchi.push({box:new Box3(),gruppo:ostacoli.slice(i,i+24)})
  const facce=arti.concat(ostacoli), ray=new Ray(), p=new Vector3()
  function attraversa(a,b){
    for(const [u,v] of [[a.a,a.b],[a.b,a.c],[a.c,a.a]]){
      const len=ray.direction.subVectors(v,u).length()
      if(len<1e-8)continue
      ray.origin.copy(u)
      ray.direction.divideScalar(len)
      if(ray.intersectTriangle(b.a,b.b,b.c,false,p) && p.distanceTo(u)<len)return true
    }
    return false
  }
  let controllate=0,minimo=1
  const delta=new Vector3(), media=new Vector3(), normale=new Vector3()
  return {stat:()=>({controllate,minimo}),conta(w,prima=false,orientamento=false){
    const attributi=prima?g.attributes:privati
    const attivi=Array.from(w.keys()).filter(i=>w[i]!==0)
    function leggi(k,i,v){
      v.fromBufferAttribute(attributi[k],i)
      for(const m of attivi)v.addScaledVector(delta.fromBufferAttribute(g.morphAttributes[k][m],i),w[m])
    }
    for(const i of usati){
      leggi('position',i,punti[i])
      if(orientamento && arto(z[i]))leggi('normal',i,normali[i])
    }
    for(const {box,tri} of facce)
      box.makeEmpty().expandByPoint(tri.a).expandByPoint(tri.b).expandByPoint(tri.c)
    for(const {box,gruppo} of blocchi){
      box.makeEmpty()
      for(const f of gruppo)box.union(f.box)
    }
    let coppie=0
    for(const a of arti){
      if(orientamento && a.tri.getArea()>1e-10){
        media.setScalar(0)
        for(const i of a.ind)media.add(normali[i])
        const dot=a.tri.getNormal(normale).dot(media.normalize())
        assert(dot>0,'Faccia rovesciata '+a.ind)
        minimo=Math.min(minimo,dot)
        controllate++
      }
      for(const {box,gruppo} of blocchi)if(a.box.intersectsBox(box))for(const b of gruppo)if(a.box.intersectsBox(b.box) &&
        (attraversa(a.tri,b.tri)||attraversa(b.tri,a.tri)))coppie++
    }
    return coppie
  }}
}

for(const id of [8,9])for(const lod of [0,1,2]){
  const g=modella('fermo',id,lod)
  function cuci(J,l){
    const b=nuovoBanco()
    for(const i of [0,1]) braccio(b,J,CORPI[id],i,l)
    return b
  }
  const istanza=preparaBraccia(g,lod,F,sarto.PARTE,pose,cuci)
  const {attributi,aggiorna}=istanza(), altra=istanza()
  const t=esamina(g,attributi)
  const h={...g,attributes:{...g.attributes,...attributi}}
  const originali={}, esterni=[]
  for(const k of ['position','normal'])originali[k]=g.attributes[k].array.slice()
  for(let i=0;i<g.userData.zone.length;i++) if(!arto(g.userData.zone[i]>>6))
    esterni.push(3*i,3*i+1,3*i+2)
  function invarianti(tutto=false){
    for(const k of ['position','normal']){
      const x=attributi[k].array, y=originali[k]
      if(tutto)assert.deepEqual(x,y)
      else for(const i of esterni)if(!Object.is(x[i],y[i]))assert.fail('Fuori dal braccio '+i)
    }
  }
  function verifica(w,nome,orientamento=false,rientro=false){
    const copia=w.slice()
    aggiorna(w,rientro)
    assert.deepEqual(w,copia)
    invarianti()
    assert.equal(t.conta(w,false,orientamento),0,nome+' '+id+'/'+lod)
  }
  const prima=t.conta(tratto(16),true)
  assert(prima>0)
  for(const seduta of [1,.87,.93,.99])for(let k=0;k<=32;k++){
    const w=tratto(k,seduta)
    verifica(w,'seduta '+seduta+' '+k,seduta===1)
    if(!k || k===32)invarianti(true)
  }
  // Nessuna memoria del verso. Ripercorre le stesse pose in ordine inverso.
  for(let k=32;k>=0;k--)verifica(tratto(k),'inverso '+k)
  let rientro=0,quadri=0,contatto=0,oltre=0
  if(id===8)for(const {i,hz,passi} of regie){
    for(const [k,w] of passi.entries()){
      verifica(w,[i,hz,k+1].join('/'),false,k>=2*hz)
      if(i===87 && k+1===5*hz)oltre+=t.conta(w,true)
      if(i===87 && k+1===3*hz)rientro+=t.conta(w,true)
      if(!lod && (k+1===1.5*hz || k+1===2*hz)){
        const m=misura(h,w,0)
        assert(m.contatti.length===2 && m.contatti.every(x=>x<5))
        contatto=Math.max(contatto,...m.contatti)
      }
      quadri++
    }
  }
  if(id===8 && !lod) assert(rientro===16 && oltre>0)
  const guardia=regie[4].passi.at(-1)
  aggiorna(guardia,false)
  invarianti(true)
  aggiorna(tratto(16))
  const meta=attributi.position.array.slice()
  altra.aggiorna(tratto(7))
  assert.deepEqual(attributi.position.array,meta)
  aggiorna(tratto(0))
  invarianti(true)
  for(const k of ['position','normal'])assert.deepEqual(g.attributes[k].array,originali[k])
  console.log({id,lod,prima,rientro,oltre,quadri,contatto,...t.stat()})
  g.dispose()
}
