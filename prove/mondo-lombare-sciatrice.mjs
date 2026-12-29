import {registerHooks} from 'node:module'
import {Vector3} from 'three'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
const hook=registerHooks({load(url,c,next){
 const m=next(url,c)
 if(url.endsWith('/dorso-sagome.js?base'))m.source=execFileSync('git',['show','9851413d:src/dorso-sagome.js'],{encoding:'utf8'})
 if(url.endsWith('/folla.js'))m.source+='\nexport {tab,tubo,nuovoBanco,tagliBusto,BANDE_BUSTO,lineaBusto,busto}'
 return m
}})
const {sarto,officina,tab,tubo,nuovoBanco,tagliBusto,BANDE_BUSTO,lineaBusto,busto:giacca}=await import('../src/folla.js')
const base=await import('../src/dorso-sagome.js?base')
hook.deregister()
const {sezioniGiacca}=await import('../src/dorso-sagome.js')
const {orloGiacca}=await import('../src/bacino-sagome.js')
const C=officina.CORPI[2],mosse=sarto.mosse(false,false)
const {SERIE}=await import('../src/figure-azione.js')
const V=()=>new Vector3()
function busto(c,m,lod,prima){
  const J=sarto.giunti(m),L=lineaBusto(J,c),g=nuovoBanco()
  const {tagli,bande}=sezioniGiacca(tagliBusto(lod),BANDE_BUSTO[lod],lod)
  const raggi=prima?base.dorsoSagoma(J,c,tab):L.raggi
  const lati=[18,10,6][lod]
  tubo(g,{tagli,lati,centro:L.centro,assi:L.assi,raggi,
    zona:(i,j)=>2*bande[i]+Number(Math.abs(Math.sin((j+.5)*2*Math.PI/lati))>.86),
    uv:(u,t)=>[u,t],posa:(t,a,v,p)=>orloGiacca(J,c,t,a,v,p)})
  return g
}
function miscela(gs,pesi){
  const g={...gs[0]}
  for(const a of ['P','N'])g[a]=g[a].map((_,i)=>gs.reduce((s,q,j)=>s+pesi[j]*q[a][i],0))
  return g
}
function misura(a,b,segno){
  for(const k of ['I','Z','U'])assert.deepEqual(a[k],b[k])
  const prima=[],dopo=[]
  let stira=1,luce=0,spinta=0,opposto=0
  for(let i=0;i<a.Z.length;i++){
    const u=a.U[i*2],t=a.U[i*2+1],angolo=(u-.25)*Math.PI*2
    const p=V().fromArray(a.P,3*i),q=V().fromArray(b.P,3*i),d=p.distanceTo(q)
    prima.push(p);dopo.push(q)
    assert(Number.isFinite(d))
    if(t<=.21||t>=.55||Math.sin(angolo)>=0)assert(d<1e-10)
    if(t>.21&&t<.55&&Math.sin(angolo)<0){
      const gradi=V().fromArray(a.N,3*i).angleTo(V().fromArray(b.N,3*i))*180/Math.PI
      luce=Math.max(luce,gradi)
      if(Math.cos(angolo)*segno>.25)spinta=Math.max(spinta,d)
      if(Math.cos(angolo)*segno<-.25)opposto=Math.max(opposto,d)
    }
  }
  for(let j=0;j<a.I.length;j+=3){
    const [x,y,z]=a.I.slice(j,j+3)
    const normale=p=>V().subVectors(p[y],p[x]).cross(V().subVectors(p[z],p[x]))
    if(normale(prima).lengthSq()>1e-14)assert(normale(prima).dot(normale(dopo))>0)
    for(const [m,n] of [[x,y],[y,z],[x,z]]){
      const d=prima[m].distanceTo(prima[n])
      if(d>.004)stira=Math.max(stira,dopo[m].distanceTo(dopo[n])/d)
    }
  }
  return {spinta,opposto,luce,stira}
}
for(const lod of [0,1,2]){
  const vecchi=[],nuovi=[]
  let massimo=1,attive=[]
  for(const [k,m] of mosse.entries()){
    const a=busto(C,m,lod,true),b=busto(C,m,lod,false)
    if(k===1||k===2){
      const reale=nuovoBanco()
      giacca(reale,sarto.giunti(m),C,lod)
      for(const f of ['P','N','I'])assert.deepEqual(reale[f].slice(0,b[f].length),b[f])
    }
    vecchi.push(a);nuovi.push(b)
    const v=misura(a,b,1)
    if(v.spinta||v.opposto)attive.push(k)
    massimo=Math.max(massimo,v.stira)
  }
  for(const k of [0,3,4,5,6,7,8,9])assert.deepEqual(vecchi[k],nuovi[k])
  // Pesi di 52458583440, fotogrammi 045 e 135.
  for(const k of [2,1]){
    const posa=serie=>miscela([serie[0],serie[k],serie[3]],[.135,.7,.165])
    const v=misura(posa(vecchi),posa(nuovi),k===1?1:-1)
    assert(v.spinta>[.006,.005,.002][lod]&&v.spinta>1.8*v.opposto)
    assert(v.luce>[6,.8,.4][lod])
    console.log(lod,k,v)
  }
  for(let i=0;i<=12;i++){
    const t=i/6-1, s=Math.abs(t)*.7
    const posa=serie=>miscela(serie.slice(0,4),[.45-.45*s,t>0?s:0,t<0?s:0,.55*(1-s)])
    massimo=Math.max(massimo,misura(posa(vecchi),posa(nuovi),Math.sign(t)).stira)
  }
  assert(massimo<1.10)
  assert.deepEqual(attive,[1,2,15,16,22,23])
  console.log({lod,massimo,attive})
  for(const m of SERIE.soccorso(C))assert.deepEqual(busto(C,m,lod,true),busto(C,m,lod,false))
  // Agenti ed esercito usano i tre tagli di servizio senza zaino.
  for(const i of [0,2,1]){
    const c={...officina.CORPI[i],zaino:false}
    for(const m of SERIE.servizio())assert.deepEqual(busto(c,m,lod,true),busto(c,m,lod,false))
  }
  // Pattuglia e soccorritori su pista usano 4 e 0. Tutti gli altri
  // tagli sportivi devono restare identici, incluse tavola e imbottiti.
  for(const c of officina.CORPI)if(c!==C){
    for(const m of sarto.mosse(c.tavola,false))
      assert.deepEqual(busto(c,m,lod,true),busto(c,m,lod,false))
  }
}
