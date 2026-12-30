// Node 24. Modulo privato sulla base a2f0be21, senza hook o interventi sulla regia.
import {misura} from './mondo-allaccio-tavola.mjs'
import assert from 'node:assert/strict'
import {preparaBraccia} from '../src/braccia-seduta.js'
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
    if(i!==45 && tempo===1)continue
    n.fai=fai
    const durata=fai==='guarda'?10:tempo
    for(let k=1;k<=durata*hz;k++){
      A.muoviFermo(n,1/hz)
      if(fai==='allaccia')assert.equal(n.pose.nome,'scarponi',i+'/'+k+' '+n.pose.nome)
      if(tempo===1)continue
      const w=n.maglie[0].morphTargetInfluences
      assert.deepEqual(w,n.maglie[2].morphTargetInfluences)
      if(k>3*hz && k%Math.floor(hz/6))continue
      if(k<=hz/2 || fai==='guarda' || k%Math.floor(hz/6)===0 || k===tempo*hz)
        yield [fai,k,w.slice(),fai==='guarda']
    }
  }
}
for(const id of [8,9])for(const lod of [0,1,2]){
  const g=modella('fermo',id,lod),misuraIncroci=banco(g)
  const crea=preparaBraccia(g,lod,F,P,pose,(J,l)=>{
    const b=nuovoBanco()
    for(const i of [0,1])braccio(b,J,CORPI[id],i,l)
    return b
  })
  const {attributi,aggiorna,azzera}=crea()
  const altra=crea()
  const esterni=g.userData.zone.flatMap((z,i)=>[P.braccio,P.guanto].includes(z>>6)?[]:[i])
  const arti=g.attributes.position.count-esterni.length
  const privati=attributi.position.array.byteLength+attributi.normal.array.byteLength
  const tabelle=arti*(8*2*3+3+2)*4
  let prove=0,scritture=0,contatto=0,salto=0
  function base(attr=attributi){
    for(const key of ['position','normal'])assert.deepEqual(attr[key].array,g.attributes[key].array)
  }
  function prova(nome,k,w,r=false){
    const copia=w.slice()
    if(aggiorna(w,r))scritture++
    assert.deepEqual(w,copia)
    if(k%15===0)for(const key of ['position','normal'])for(const i of esterni)for(let j=3*i;j<3*i+3;j++)
      assert.equal(attributi[key].array[j],g.attributes[key].array[j])
    const c=misuraIncroci(attributi,w)
    assert.deepEqual(c,{},[id,lod,nome,k,JSON.stringify(c)].join('/'))
    prove++
  }
  for(const verso of [1,-1])for(let k=0;k<=32;k++){
    const w=new Float32Array(14)
    w[F.allaccia-1]=verso===1?k/32:1-k/32
    w[F.seduto-1]=1-w[F.allaccia-1]
    prova(verso===1?'7-6':'6-7',k,w)
    if(!k || k===32)base()
  }
  // Il segnale termina a cinque secondi. Il gesto prosegue fino a dodici.
  const casi=[[45,'seduto',30],[87,'guarda',30]]
  if(id===8)casi.push([3,'guarda',30],[45,'guarda',30],[87,'guarda',60])
  for(const [i,fine,hz] of casi){
    azzera()
    base()
    for(const [fase,k,w,r] of sequenza(i,hz,fine)){
      prova([i,hz,fase].join('-'),k,w,r && k<=3*hz)
      if(!lod && fase==='allaccia' && [1.5*hz,2*hz].includes(k)){
        const m=misura({...g,attributes:attributi},w,lod)
        assert(m.contatti.length===2 && m.contatti.every(x=>x<5))
        contatto=Math.max(contatto,...m.contatti)
      }
      if(r && k===3*hz){
        const x=attributi.position.array.slice(),n=attributi.normal.array.slice()
        assert.equal(aggiorna(w,false),false)
        for(let j=0;j<x.length;j++)salto=Math.max(salto,Math.abs(x[j]-attributi.position.array[j]))
        assert.equal(salto,0)
        assert.deepEqual(n,attributi.normal.array)
        base(altra.attributi)
      }
    }
  }
  for(const target of [F.allaccia,F.seduto]){
    const w=new Float32Array(14)
    aggiorna(w,true)
    for(let k=0;k<=96;k++){
      w[target-1]=k/96
      prova('guarda-'+target,k,w)
    }
    base()
    w.fill(0)
    assert.equal(aggiorna(w,false),false)
    base()
  }
  aggiorna(new Float32Array(14),true)
  azzera()
  base()
  console.log({id,lod,prove,scritture,privati,tabelle,salto,contatto})
  g.dispose()
}
