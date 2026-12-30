// Node 24, da 9851413d con f6f33d3b disponibile in Git. Nessun hook.
import {misura} from './mondo-allaccio-tavola.mjs'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {Box3, Ray, Vector3} from 'three'
import {FERMO as F,modella,sarto} from '../src/folla.js'
import {AltriSciatori} from '../src/gente-pista.js'

// Moduli isolati, import assoluti solo nella copia in memoria.
function leggi(testo) {
  const js=testo.replace(/from '(\.\/[^']+|three)'/g,(_,p)=>
    "from '"+(p==='three'?import.meta.resolve(p):new URL(p,new URL('../src/',import.meta.url)).href)+"'")
  return import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'))
}
const {preparaBraccia}=await leggi(execFileSync('git',['show','f6f33d3b:src/braccia-seduta.js'],{encoding:'utf8'}))
const {braccio,nuovoBanco,CORPI}=await leggi(readFileSync(new URL('../src/folla.js',import.meta.url),'utf8')+
  '\nexport {braccio,nuovoBanco,CORPI}')
const pose=sarto.mosse(true,true).map(m=>sarto.giunti(m))
const P=sarto.PARTE
const v=()=>new Vector3(),ray=new Ray(),hit=v(),d=v()
function taglia(a,b){
  for(let i=0;i<3;i++){
    const u=a[i],len=d.subVectors(a[(i+1)%3],u).length()
    if(len>1e-8 && ray.set(u,d.normalize()).intersectTriangle(...b,false,hit) && hit.distanceTo(u)<len)return true
  }
  return false
}
function banco(g){
  const z=g.userData.zone,I=g.index.array,vert=z.map(v),usati=new Set(),arti=[],resto=[]
  for(let i=0;i<I.length;i+=3){
    const zona=z[I[i]]>>6,banda=z[I[i]]&63
    const nome=zona===P.guanto?'guanto':zona===P.braccio?'manica':
      zona===P.gamba?'gamba':zona===P.busto && banda<4?(banda?'busto':'orlo'):
      [P.scarpa,P.tavola,P.casco,P.viso,P.maschera].includes(zona)?'altro':null
    if(!nome)continue
    const punti=[I[i],I[i+1],I[i+2]].map(j=>{usati.add(j);return vert[j]})
    const t={nome,punti,b:new Box3()}
    if(zona===P.braccio || zona===P.guanto)arti.push(t)
    else resto.push(t)
  }
  const gruppi=[]
  for(let i=0;i<resto.length;i+=24)gruppi.push({b:new Box3(),f:resto.slice(i,i+24)})
  const tutti=arti.concat(resto)
  return (attr,w)=>{
    const attivi=Array.from(w.keys()).filter(k=>w[k])
    for(const i of usati){
      vert[i].fromBufferAttribute(attr.position,i)
      for(const k of attivi)vert[i].addScaledVector(d.fromBufferAttribute(g.morphAttributes.position[k],i),w[k])
    }
    for(const t of tutti)t.b.setFromPoints(t.punti)
    for(const {b,f} of gruppi){ b.makeEmpty(); for(const t of f)b.union(t.b) }
    const conti={}
    for(const a of arti)for(const {b,f} of gruppi)if(b.intersectsBox(a.b))
      for(const t of f)if(a.b.intersectsBox(t.b) && (taglia(a.punti,t.punti)||taglia(t.punti,a.punti))){
        const k=a.nome+'-'+t.nome
        conti[k]=(conti[k]??0)+1
      }
    return conti
  }
}
function* sequenza(i,hz,fine){
  const A=Object.create(AltriSciatori.prototype)
  A.gesti=()=>{}
  const n={i,liv:1,tavola:true,stato:'fermo',pesi:new Float32Array(15),
    maglie:[0,1,2].map(()=>({morphTargetInfluences:new Float32Array(14)}))}
  if(i===45)n.pesi[F.seduto]=1
  for(const [fai,tempo] of [['seduto',1],['allaccia',2],[fine,3]]){
    if(i===87 && tempo===1)continue
    n.fai=fai
    const durata=fai==='guarda'?10:tempo
    for(let k=1;k<=durata*hz;k++){
      A.muoviFermo(n,1/hz)
      if(fai==='allaccia')assert.equal(n.pose.nome,'scarponi',i+'/'+k+' '+n.pose.nome)
      if(tempo===1)continue
      const w=n.maglie[0].morphTargetInfluences
      assert.deepEqual(w,n.maglie[2].morphTargetInfluences)
      if(k>3*hz && k%hz)continue
      if(k<=hz/2 || fai==='guarda' || k%Math.floor(hz/6)===0 || k===tempo*hz)
        yield [fai,k,w.slice(),fai==='guarda']
    }
  }
}
for(const id of [8,9])for(const lod of [0,1,2]){
  const g=modella('fermo',id,lod),misuraIncroci=banco(g)
  const {attributi,aggiorna}=preparaBraccia(g,lod,F,P,pose,(J,l)=>{
    const b=nuovoBanco()
    for(const i of [0,1])braccio(b,J,CORPI[id],i,l)
    return b
  })()
  const risultati={}
  const esterni=g.userData.zone.flatMap((z,i)=>[P.braccio,P.guanto].includes(z>>6)?[]:[i])
  function prova(nome,k,w,r=false){
    const copia=w.slice()
    aggiorna(w,r)
    assert.deepEqual(w,copia)
    for(const key of ['position','normal'])for(const i of esterni)for(let j=3*i;j<3*i+3;j++)
      assert.equal(attributi[key].array[j],g.attributes[key].array[j])
    const a=misuraIncroci(g.attributes,w),b=misuraIncroci(attributi,w)
    // Contatori per gruppo: quadri con incroci prima, dopo, peggiorati, primo peggiorato.
    if(nome!=='87-guarda')assert.deepEqual(b,{},[id,lod,nome,k].join('/'))
    else for(const key of ['guanto-gamba','manica-gamba','guanto-altro','manica-altro'])assert(!b[key])
    const q=risultati[nome]??={n:0}
    q.n++
    for(const key of new Set([...Object.keys(a),...Object.keys(b)])){
      const u=q[key]??=[0,0,0,0]
      if(a[key])u[0]++
      if(b[key])u[1]++
      if((b[key]??0)>(a[key]??0)){u[2]++;u[3] ||= k}
    }
  }
  for(const verso of [1,-1])for(let k=0;k<=32;k++){
    const w=new Float32Array(14)
    w[F.allaccia-1]=verso===1?k/32:1-k/32
    w[F.seduto-1]=1-w[F.allaccia-1]
    prova(verso===1?'7-6':'6-7',k,w)
    if(!k || k===32)for(const key of ['position','normal'])assert.deepEqual(attributi[key].array,g.attributes[key].array)
  }
  for(const [i,fine] of [[45,'seduto'],[87,'guarda']]){
    for(const [fase,k,w,r] of sequenza(i,30,fine)){
      if(k>90){
        if(!lod && id===8){
          aggiorna(w,true)
          const attiva=misuraIncroci(attributi,w)
          aggiorna(w,false)
          console.log('87 a',2+k/30,'s, attiva e spenta',JSON.stringify([attiva,misuraIncroci(attributi,w)]))
        }
        continue
      }
      prova(i+'-'+fase,k,w,r)
      if(!lod && fase==='allaccia' && [45,60].includes(k)){
        const m=misura({...g,attributes:attributi},w,lod)
        assert(m.contatti.length===2 && m.contatti.every(x=>x<5))
        risultati[i+'-cinghia-'+k]=m.contatti.map(x=>+x.toFixed(3))
      }
      if(r && k===90){
        risultati.fineAttiva=misuraIncroci(attributi,w)
        const x=attributi.position.array.slice()
        aggiorna(w,false)
        risultati.fineSpenta=misuraIncroci(attributi,w)
        let salto=0
        for(let j=0;j<x.length;j++)salto=Math.max(salto,Math.abs(x[j]-attributi.position.array[j]))
        risultati.saltoMm=+(salto*1000).toFixed(3)
      }
    }
  }
  for(const [nome,x] of Object.entries(risultati))console.log(id,lod,nome,JSON.stringify(x))
  g.dispose()
}
