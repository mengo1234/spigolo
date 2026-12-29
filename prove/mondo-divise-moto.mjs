// node prove/mondo-divise-moto.mjs
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as T from 'three'
import { indici } from '../src/ordine-triangoli.js'
import { execFileSync } from 'node:child_process'
import { registerHooks } from 'node:module'
import { persona } from '../strumenti/tute-officina.mjs'
import { dotazione } from '../src/divisa.js'
const hook=registerHooks({load(url,c,next){
  const m=next(url,c)
  if(url.endsWith('/divisa.js?base'))m.source=execFileSync('git',['show','5a04b414:src/divisa.js'],{encoding:'utf8'})
  if(url.endsWith('/persone-corpo.js'))m.source+='\nexport {VICINI,NUOVI,prendi1}'
  return m
}})
const K=await import('../src/persone-corpo.js')
const {dotazione:prima}=await import('../src/divisa.js?base')
hook.deregister()
const { divisa, CorpiVeri, puntiDi, COLORI_DIVISA }=await import( '../src/corpo-vero.js')
const {Posa}=await import('../src/persone-ossa.js')
const {P,mosseServizio}=await import('../src/figure-azione.js')

const rete=globalThis.fetch, base=[]
try {
  globalThis.fetch=async f=>new Response(await readFile('public'+f))
  await K.caricaCorpi()
  K.VICINI.giacca=persona('giacca')
  K.NUOVI.dotazione=[]
  for(const [l,z] of [K.VICINI.giacca,K.prendi1({n:'giacca'},1)].entries()){
    base[l]=prima(z,l)
    K.NUOVI.dotazione[l]=dotazione(z,l)
  }
} finally { globalThis.fetch=rete }
const c=new CorpiVeri({}), mosse=puntiDi(mosseServizio())
const G=()=>new T.Group(), V=()=>new T.Vector3()

function pelle(g) {
  const {position,ossa4,pesi4}=g.attributes, D=K.datiOssa
  const v=Array.from({length:position.count},V)
  return ()=>{
    for (let i=0;i<position.count;i++) {
      const x=position.getX(i), y=position.getY(i), z=position.getZ(i), a=v[i]
      a.set(0,0,0)
      for (let j=0;j<4;j++) {
        const s=pesi4.array[4*i+j]/255
        if (!s) continue
        const k=12*ossa4.array[4*i+j]
        a.x+=s*(D[k]*x+D[k+1]*y+D[k+2]*z+D[k+3])
        a.y+=s*(D[k+4]*x+D[k+5]*y+D[k+6]*z+D[k+7])
        a.z+=s*(D[k+8]*x+D[k+9]*y+D[k+10]*z+D[k+11])
      }
    }
    return v
  }
}

// Intersezioni proprie, senza contare i risvolti che entrano nella stoffa.
const raggio=new T.Ray(),hit=V()
function taglia(a,b,c,d,e){
  raggio.origin.copy(a)
  raggio.direction.subVectors(b,a)
  const len=raggio.direction.length()
  if(len<1e-8)return false
  raggio.direction.divideScalar(len)
  if(!raggio.intersectTriangle(c,d,e,false,hit))return false
  const t=a.distanceTo(hit)
  return t>1e-7&&t<len-1e-7
}
function attraversa([a,b,c],[d,e,f]){
  return taglia(a,b,d,e,f)||taglia(b,c,d,e,f)||taglia(c,a,d,e,f)||
    taglia(d,e,a,b,c)||taglia(e,f,a,b,c)||taglia(f,d,a,b,c)
}
function facce(g,accetta){
  const ix=indici(g),elenco=[]
  for(let i=0;i<ix.length;i+=3){
    const ids=[ix[i],ix[i+1],ix[i+2]]
    if(accetta(ids))elenco.push({ids,box:new T.Box3()})
  }
  assert(elenco.length)
  return v=>{
    for(const f of elenco){
      f.p=f.ids.map(i=>v[i])
      f.box.setFromPoints(f.p)
    }
    return elenco
  }
}
function banco(g,l,smusso=true){
  const n=l?26:52
  const bordo=smusso?1:2
  const A=pelle(g),faccia=facce(g,ids=>ids.every(i=>i<7*(n+1)&&i%7>=bordo&&i%7<=6-bordo))
  return giacca=>{
    const f=faccia(A()),settori=new Set()
    assert.equal(f.length,n*(smusso?8:4))
    const zona=new T.Box3()
    for(const a of f)zona.union(a.box)
    for(const b of giacca)if(zona.intersectsBox(b.box))for(const a of f){
      if(a.box.intersectsBox(b.box)&&attraversa(a.p,b.p))settori.add(Math.floor(Math.min(...a.ids)/7))
    }
    return [...settori].sort((a,b)=>a-b)
  }
}
for(const seme of [5,12,23]) {
  const spec=divisa(seme)(),o={spec,mosse,X:new Float32Array(mosse[0].length),P:new Posa(spec.forma,spec.scala),riga:0,
    g:G(),mix:1,L:1,maglie:[{},{}],sci:[G(),G()],aste:[G(),G()]}
  const w=new Float32Array(mosse.length), n={ossuto:o,maglie:[{parent:{}}]}
  const capo=(nome,l)=>K.cuci([{...spec,capi:spec.capi.filter(c=>c.n===nome),riga:0}],l)
  for(const l of [0,1]) {
    const g=capo('dotazione',l), giacca=capo('giacca',l)
    const nuova=K.NUOVI.dotazione[l]
    K.NUOVI.dotazione[l]=base[l]
    const vecchia=capo('dotazione',l)
    K.NUOVI.dotazione[l]=nuova
    const p=g.attributes.position

    const posa=pelle(g),rif=pelle(vecchia)
    const triangolo=new T.Triangle(),N=V(),M0=V()
    let larghezza=0,chiusura=0
    const ix=indici(g)
    assert.deepEqual(indici(g),indici(vecchia))
    for(const k of ['chi','uvp','normal'])assert.deepEqual(g.attributes[k].array,vecchia.attributes[k].array)
    const limite=(l?27:53)*7
    if(!l)for(const k of ['ossa4','pesi4'])assert.deepEqual(g.attributes[k].array,vecchia.attributes[k].array)
    for(let i=0;i<ix.length;i+=3){
      if(ix[i]>=limite)continue
      triangolo.setFromAttributeAndIndices(p,ix[i],ix[i+1],ix[i+2]).getNormal(N)
      for(let j=i;j<i+3;j++)assert(N.dot(M0.fromBufferAttribute(g.attributes.normal,ix[j]))>0,'normale della cintura')
    }
    for(let i=0;i<p.count;i++){
      const d=V().fromBufferAttribute(p,i).distanceTo(V().fromBufferAttribute(vecchia.attributes.position,i))
      if(i>=limite||i%7===0||i%7===6)assert.equal(d,0)
      if(i>=limite)for(const k of ['ossa4','pesi4']){
        const dati=q=>q.attributes[k].array.subarray(i*4,i*4+4)
        assert(dati(g).every((v,j)=>v===dati(vecchia)[j]))
      }
      assert(d<.017)
      assert.equal(g.attributes.pesi4.array.slice(i*4,i*4+4).reduce((a,b)=>a+b),255)
    }
    // Controllo radiale di prove/divisa.mjs con gli indici a piena risoluzione.
    const P0=giacca.attributes.position
    const ix0=indici(giacca),r=new T.Ray(),tri=new T.Triangle(),punto=V()
    let max=0,min=Infinity
    for(let i=0;i<limite-7;i++)if(i%7>=2&&i%7<=4){
      const v=V().fromBufferAttribute(p,i)
      r.origin.set(0,v.y,0)
      r.direction.set(v.x,0,v.z).normalize()
      let fuori=0
      for(let j=0;j<ix0.length;j+=3){
        tri.setFromAttributeAndIndices(P0,ix0[j],ix0[j+1],ix0[j+2])
        if(!r.intersectTriangle(tri.a,tri.b,tri.c,false,punto))continue
        const distanza=r.origin.distanceTo(punto)
        if(distanza<.30)fuori=Math.max(fuori,distanza)
      }
      const d=Math.hypot(v.x,v.z)-fuori
      max=Math.max(max,d);min=Math.min(min,d)
    }
    assert(min>0&&max<(l ? .020 : .011))
    console.log('Riposo, mm',min*1000,max*1000)
    const tessuto=facce(giacca,ids=>ids.every(i=>Math.abs(P0.getX(i))<.30))
    const maniche=facce(giacca,ids=>ids.some(i=>Math.abs(P0.getX(i))>=.30))
    const confronti=[0,0,0,0]
    const busta=pelle(giacca),leggi=banco(g,l),iniziale=banco(vecchia,l)
    const solaFascia=banco(vecchia,l,false)
    let centrale=0
    const sequenza=['fermo','radio','alt','indicaD','indicaS','destra','sinistra','fermo','fugaA','fugaB','alt']
    for(let i=0;i<sequenza.length*2-1;i++){
      const a=sequenza[Math.floor(i/2)],b=sequenza[Math.ceil(i/2)]
      w.fill(0);w[P[a]]+=.5;w[P[b]]+=.5
      c.veste(n,{colori:COLORI_DIVISA},w,l?9:2,1/60)
      assert.equal(o.L,l)
      const A=posa(),B=rif()
      for(let j=0;j<7;j++)chiusura=Math.max(chiusura,A[j].distanceTo(A[limite-7+j]))
      for(let j=0;j<limite-7;j+=7){
        const d=A[j+2].distanceTo(A[j+4])/B[j+2].distanceTo(B[j+4])
        larghezza=Math.max(larghezza,Math.abs(1-d))
      }
      for(let j=0;j<ix.length;j+=3){
        const u=ix[j],v=ix[j+1],w=ix[j+2]
        if(u>=limite)continue
        triangolo.set(A[u],A[v],A[w]).getNormal(N)
        triangolo.set(B[u],B[v],B[w]).getNormal(M0)
        assert(N.dot(M0)>0,'inversione della fascia')
      }
      const v=busta(),J=tessuto(v),M=maniche(v)
      if(solaFascia(J).length)centrale++
      const prima=iniziale(J),dopo=leggi(J),braccia=iniziale(M),ora=leggi(M)
      for(const [k,q] of [prima,dopo,braccia,ora].entries())if(q.length)confronti[k]++
      assert.equal(dopo.length,0,'busto '+seme+' livello '+l+' '+a+'/'+b+' settori '+dopo)
      assert(!ora.length||braccia.length,'nuova interferenza con la manica')
    }
    assert(confronti[0]>0 && confronti[3]<=confronti[2])
    assert(chiusura<1e-6&&larghezza<.03)
    console.log({larghezza,chiusura,centrale})
    console.log('profilo',seme,'livello',l,'busto e maniche prima/dopo',confronti)
  }
}
