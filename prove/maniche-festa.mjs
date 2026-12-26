// node prove/maniche-festa.mjs [--misura] sul codice nuovo o precedente.
// Applica le stesse matrici delle ossa inviate alla GPU, prima delle pieghe fini.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { Vector3, Ray } from 'three'
import { carica,cuci,INDICE as I,datiOssa as D,scheletro } from '../src/persone-corpo.js'
import { vesti } from '../src/persone-guardaroba.js'
import { Corpo,AZIONI } from '../src/movimenti.js'
import { Posa } from '../src/persone-ossa.js'
import { BPM } from '../src/schlager.js'

const rete=globalThis.fetch
try{
  globalThis.fetch=async f=>new Response(await readFile('public'+f))
  await carica()
} finally { globalThis.fetch=rete }

const misura=process.argv.includes('--misura'),V=()=>new Vector3()
const riga=(j,p)=> p.x*D[j] + p.y*D[j+1] + p.z*D[j+2] + D[j+3]
function muovi(v,id,p) {
  const j=id*12
  return v.set(riga(j,p),riga(j+4,p),riga(j+8,p))
}

const a=V(),b=V(),raggio=new Ray()
function attaccato(nastro,tessuto) {
  // Cerca il punto in cui il risvolto incontra l'altra maglia. I due
  // materiali devono unirsi, anche quando il polso si torce nel brindisi.
  for(const [p,q] of nastro.lati) {
    const d=p.distanceTo(q)
    raggio.origin.copy(p)
    raggio.direction.subVectors(q,p).normalize()
    for(const [x,y,z] of tessuto.facce)
      if(raggio.intersectTriangle(x,y,z,false,a)&&p.distanceTo(a)<=d)return true
  }
  return false
}

function zona(g,polso,braccio,mano,nastro) {
  const { position,ossa4,pesi4 }=g.attributes
  const origine=[],vivi=[],facce=[],lati=[],inZona=[]
  const asse=polso.clone().sub(braccio).normalize()
  for(let i=0;i<position.count;i++){
    const p=V().fromBufferAttribute(position,i)
    if(Math.sign(p.x)!==Math.sign(polso.x))continue
    const u=a.subVectors(p,polso).dot(asse)
    if(!nastro&&(u<-.165||u>.080||a.length()>.185))continue
    inZona[i]=u>-.103
    origine[i]=p
    vivi[i]=V()
    assert.equal(pesi4.array.slice(i*4,i*4+4).reduce((x,y)=>x+y),255)
  }
  const idx=g.index.array
  for(let j=0;j<idx.length;j+=3) {
    const i=idx[j],k=idx[j+1],l=idx[j+2]
    if(!vivi[i]||!vivi[k]||!vivi[l])continue
    facce.push([vivi[i],vivi[k],vivi[l]])
    for(const [m,n] of [[i,k],[k,l],[l,i]]){
      const d=origine[m].distanceTo(origine[n])
      if(d>.002&&inZona[m]&&inZona[n]) lati.push([vivi[m],vivi[n],d])
    }
  }
  function posa(m) {
    origine.forEach((v,i)=>{
      const p=vivi[i].setScalar(0)
      for(let j=4*i;j<4*i+4;j++){
        const f=pesi4.array[j]/255,id=ossa4.array[j]
        if(!f)continue
        p.addScaledVector(muovi(a,id,v),f)
        if(m&&inZona[i]&&id!==mano&&id!==mano-1)
          m.estraneoMm=Math.max(m.estraneoMm,f*a.distanceTo(muovi(b,mano-1,v))*1000)
      }
    })
    if(m)for(const [x,y,d] of lati) {
      const rapporto=x.distanceTo(y)/d
      m.allungo=Math.max(m.allungo,rapporto)
      if(rapporto>1.5)m.stirati++
      m.lati++
    }
  }
  return {facce,lati,posa}
}

const esiti=[0,1,2,3].map(()=>({estraneoMm:0,allungo:0,stirati:0,lati:0,triangoli:0,prese:0,persi:0}))
for(const [tipo,seme] of [['sciatore',91],['maestro',7],['montanaro',13],['piumino',4]]) {
  const spec=vesti(tipo,seme),rest=scheletro(spec.forma)
  const misure=esiti.map((m,liv)=>{
    const capo=nomi=>{
      const c=spec.capi.find(c=>nomi.includes(c.n))
      return c&&cuci([{...spec,capi:[c],riga:0}],liv)
    }
    const manica=capo(['giacca','maglione','piumino']), mano=capo(['mani','guanti'])
    const inserto=capo(['sottoManica','sottoGuanto','sottoTrapunta'])
    if(inserto) m.triangoli=inserto.index.count/3
    return ['L','R'].map(lato=>{
      const id=I[lato+'_Hand']
      const polso=V().fromArray(rest,3*id),gomito=V().fromArray(rest,3*(id-1))
      const corpo=zona(manica,polso,gomito,id)
      const pelle=zona(mano,polso,gomito,id)
      const bordo=m.triangoli?zona(inserto,polso,gomito,id,true):null
      return ()=>{
        corpo.posa(m)
        if(!bordo)return
        pelle.posa()
        bordo.posa(m)
        m.prese++
        const esterno=attaccato(bordo,corpo),interno=attaccato(bordo,pelle)
        if(!esterno||!interno) m.persi++
      }
    })
  }).flat()
  for(const modo of ['brinda','balla']) {
    const c=new Corpo(new Posa(spec.forma,spec.scala),seme,.85)
    const m={punto:{x:-.16,y:1.55,z:.61},bicchiere:modo==='brinda'?1:-1}
    for(let j=0;j<=182;j++){
      const t=(j+1)/60
      m.b=t*BPM/60
      m.fase=t/5
      AZIONI[modo](c,t,m)
      c.quadro(1/60,0)
      if([18,40,67,117,147,182].includes(j))for(const misura of misure)misura()
    }
  }
}
console.table(esiti)
if(!misura)for(const [l,m] of esiti.entries()){
  assert(m.estraneoMm<.01,'il polso segue altre ossa')
  assert(m.lati>100)
  assert(m.allungo<1.70&&m.stirati/m.lati<.001,'stiramento del polsino')
  assert(m.triangoli<=[520,110,0,0][l])
  if(l<2)assert(m.prese===96&&!m.persi,'bordo staccato dalla maglia o dalla mano')
}
