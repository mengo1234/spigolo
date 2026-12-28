// node prove/contatti-pedone.mjs
import assert from 'node:assert/strict'
import * as T from 'three'
import './giocatore-nodo.mjs'
const { Pedone }=await import('../src/a-piedi.js')
const { Persone }=await import('../src/persone.js')
const { Barriere }=await import('../src/barriere.js')
const { contattiPedone }=await import('../src/contatti-pedone.js')

function percorso(hz,tipo) {
  const M={altezza:()=>1880,urto:()=>null,piste:{vicina:()=>({margine:12})},gelo:()=>0}
  const dt=1/hz,fermo=['compare','stesso posto'].includes(tipo)
  const d={attrezzo:'sci',x:0,z:fermo?0:2,rotta:0}
  const P=new Pedone(M,{d}),pista=tipo==='strada' || tipo==='sotto'
  const q={x:tipo==='compare' ? .015 : tipo==='stretti' ? .32 : tipo==='di taglio' ? .20 : 0,
    z:0,y:1880+(tipo==='balcone'?4:tipo==='sotto'?-3:0),alto:1.75,stato:tipo==='a terra'?'giu':'festa'}
  const g={pronto:true,gente:[{rif:q}]}
  M.persone=Object.assign(Object.create(Persone.prototype),{gruppi:pista || tipo==='libera'?[]:[g]})
  if(tipo==='stretti')g.gente.push({rif:{...q,x:-q.x}})
  P.scendi()
  P.gente={lista:pista?[{...q,vivo:true}]:[]}
  let scatto=0,dist=99,orme=0
  for(let i=0;i<4*hz;i++) {
    const x=d.x,z=d.z
    P.passo({passo:{x:0,y:fermo?0:.68}},dt)
    if(i===3*hz)orme=P.toccati||0
    for(const {rif} of g.gente)dist=Math.min(dist,Math.hypot(d.x-rif.x,d.z-rif.z))
    scatto=Math.max(scatto,Math.hypot(x-d.x,z-d.z))
  }
  return {x:d.x,z:d.z,v:d.v,dist,scatto,orme:(P.toccati||0)-orme}
}
for(const hz of [30,60,120]) {
  const libera=percorso(hz,'libera')
  for(const tipo of ['balcone','sotto','a terra'])assert.deepEqual(percorso(hz,tipo),libera)
  for(const tipo of ['terrazza','strada','stretti']) {
    const p=percorso(hz,tipo)
    assert(p.v<.03 && p.z>0 && !p.orme,JSON.stringify({tipo,hz,p}))
    assert(p.dist>(tipo==='strada' ? .559 : .499),JSON.stringify({tipo,hz,p}))
  }
  const bordo=percorso(hz,'di taglio')
  assert(bordo.dist>.499 && bordo.x<-.29 && bordo.z<-2 && bordo.v>1.3)
  for(const tipo of ['compare','stesso posto']) {
    const p=percorso(hz,tipo)
    assert(p.scatto<=1.6/hz+1e-8 && Math.abs(p.x)>=.484 && p.v===0 && !p.orme)
  }
  console.log(hz,'Hz, massimo spostamento da fermo (mm)',(percorso(hz,'compare').scatto*1000).toFixed(1),', velocità contro il cliente',percorso(hz,'terrazza').v)
}

// Un fotogramma molto lungo non deve consentire un attraversamento.
// Il recupero non può spostare il pedone dentro la rete alle sue spalle.
const M={altezza:()=>1880,urto:()=>null}
const P=new Pedone(M,{d:{x:0,z:-1,y:1880,rotta:0}})
P.gente={lista:[{x:0,z:0,y:1880,vivo:true}]}
P.vz=-5
contattiPedone(P,0,1,.4)
assert(Math.abs(P.d.z-.56)<1e-8 && Math.abs(P.vz)<1e-8)
const scena=new T.Scene()
scena.userData.muri=[{p:[[-5,.54],[5,.54]],tipo:'rete'}]
M.barriere=new Barriere(scena,M.altezza)
P.d.z=.02
for(let i=0;i<60;i++)contattiPedone(P,0,P.d.z,1/60)
assert(P.d.z>.12 && P.d.z<.161)
console.log('Passo lungo intercettato, separazione fermata dalla rete a',P.d.z.toFixed(3),'m')
