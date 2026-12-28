// node prove/lupi-finale.mjs
import assert from 'node:assert/strict'
import * as T from 'three'
import { officina } from './animali-officina.mjs'
import { Animali } from '../src/animali.js'
import { Corpo3 } from '../src/pose-vita.js'
import { Stretta } from '../src/lupi-finale.js'
import { Finale } from '../src/finale.js'
import { Sfinimento } from '../src/sfinimento.js'
import { Barriere } from '../src/barriere.js'

const giocatore=process.argv.includes('--tuta') ? await import('./giocatore-nodo.mjs') : null
// Il caricamento dell'immagine richiede il DOM. Simula solo il trasporto,
// mantenendo la geometria, il materiale e la simulazione di Sangue reali.
let richieste=0, gocce=0, macchie=0
const caricaImmagine=T.TextureLoader.prototype.load
T.TextureLoader.prototype.load=function(url,...args){
  if(!url.endsWith('sangue.webp'))return caricaImmagine.call(this,url,...args)
  richieste++
  return new T.Texture({width:1024,height:1024})
}
const {carica}=await officina(), lupo=await carica('lupo')
function sequenza(j,hz,rete=false) {
  const gx=Math.sin(j*1.7)*.4, gz=Math.cos(j*.8)*.35
  const M={altezza:(x,z)=>2000+gx*x+gz*z,normale:()=>new T.Vector3(-gx,1,-gz).normalize(),
    urto:()=>null,coperto:()=>.1,paesaggio:null}
  M.scena=new T.Scene()
  const effetto=Object.assign(Object.create(Finale.prototype),{mondo:M,t:6,io:{sangue:false}})
  effetto.neveRossa(1/hz)
  assert(!effetto.tracce)
  effetto.io.sangue=true
  M.grezza=M.altezza
  const d={x:316,z:270,v:3+(j*13)%24,rotta:j*.4,attrezzo:j%2?'tavola':'sci',piega:j%2?-6:1,fresca:(j%4)/5}
  const dt=1/hz, slitta=new Sfinimento(d),corpo=new Corpo3()
  corpo.posa('neve');corpo.vai(d.attrezzo==='tavola'?'piegato':'sfinito',.01)
  let t=0,B,prima=0,nB=0,max=0,allunga=0,r=0,vel=slitta.v,collisioni=0
  const A=Object.assign(Object.create(Animali.prototype),{
    mondo:M,me:d,branchi:[],vivi:[],voci:{ululato(){},ringhio(){}},
    disegno:{specie:new Map([['lupo',lupo]])},
    suolo:M.altezza,affonda:()=>A.fondoOra,sgombro:()=>true,margine:()=>1,
    tracce:{metti(){}},sp:{lancia(){}},t:0
  })
  let stato=j+13445
  const primaR=Math.random
  try {
    Math.random=()=>((stato=Math.imul(stato,1664525)+1013904223>>>0)/4294967296)
    while(t<12.62) {
      t+=dt
      slitta.scivola(d,M,t,dt)
      slitta.posa(corpo,t,dt)
      if(t>1.55+dt)assert(slitta.v<=vel+1e-8)
      vel=slitta.v
      if(t<1.9) continue
      if(rete && !B) {
        const scena=new T.Scene()
        const r=d.z + (j%2 ? 1 : -1)*3
        scena.userData.muri=[{p:[[d.x-65,r],[d.x+65,r]],tipo:'rete'}]
        M.barriere=new Barriere(scena,M.altezza)
      }
      B??=A.branco({x:d.x,z:d.z,quanti:5,da:26})
      if(t<3.7 || t>7.6 && t<7.7) B.corre(d.x,d.z)
      if(t>=8.7 && !B.stretta){B.attacca();B.stretta=new Stretta(M,d,B)}
      B.stretta?.posa(corpo.ora,dt)
      const primaRete=rete && B.lupi.map(b=>[b.x,b.z])
      B.passo(dt)
      if(rete)for(const b of B.lupi) {
        const [x,z]=primaRete[b.i]
        assert(!M.barriere.tocca(x,z,b.x,b.z), 'attraversamento della rete')
      }
      effetto.t=t; effetto.rif=d; effetto.lupi=B
      effetto.neveRossa(dt)
      if(!B.stretta) {
        assert(!effetto.rosso?.parent && !effetto.tracce?.k)
        continue
      }
      const s=effetto.tracce
      if(s.k) {
        assert(effetto.rosso.parent===M.scena && s.m.visible)
        assert(B.lupi.some(b=>b.presa.macchia))
        gocce=Math.max(gocce,s.goccia.count)
        macchie=Math.max(macchie,s.k)
      }
      if(giocatore && t>10) {
        const {tu,posaIdeale}=giocatore
        tu.applica({...posaIdeale(0),caduto:corpo.caduto(1),tempo:t})
        tu.colloca(d.x,d.z,M,d.rotta,d.y-d.affondo)
        B.stretta.stoffa(tu)
      }
      assert.equal(B.x,d.x); assert.equal(B.z,d.z)
      assert(corpo.ora.a[1]<.2)
      if(!prima && B.lupi.filter(b=>b.stato==='addosso').length>=2) {
        prima=t
        assert(prima<11.3 || effetto.rosso.parent)
      }
      allunga=Math.max(allunga,B.stretta.spinta.length())
      for(const b of B.lupi) {
        const a=b.presa
        for(const q of B.lupi) if(q.i>b.i && Math.hypot(b.x-q.x,b.z-q.z)<.33)collisioni++
        if (!a || a.k<.999)continue
        if(giocatore) {
          assert(a.vertice!==undefined)
          const o=B.stretta.abito
          const p=o.getVertexPosition(a.vertice,new T.Vector3()).applyMatrix4(o.matrixWorld)
          assert(a.p.distanceTo(p)<.0001)
        }
        // Verifica la presa ricalcolata dalle matrici effettivamente inviate al disegno.
        const w=new Float32Array(384)
        b.C.scrivi(w,0,b.x,b.y,b.z)
        const m=new T.Vector3(...[60,64,68].map(i=>w[i+1]*.718+w[i+2]*.688+w[i+3]))
        m.add(new T.Vector3(b.x,b.y,b.z))
        assert(m.distanceTo(a.dente)<.001)
        max=Math.max(max,a.scarto)
        nB+=a.scarto<.025
        r++
      }
    }
  } finally {Math.random=primaR}
  const fine=B.lupi.filter(b=>b.stato==='addosso').length
  assert(effetto.tracce.k>=2)
  if(j%2)effetto.pulisciNeve()
  else { effetto.io.sangue=false; effetto.neveRossa(dt) }
  assert(!effetto.rosso.parent && !effetto.tracce.acceso && !effetto.tracce.volo.length)
  assert(!effetto.tracce.goccia.count && !effetto.tracce.g.instanceCount && !effetto.tracce.m.visible)
  B.togli(); assert(!A.vivi.length && !A.branchi.length)
  return {prima:+prima.toFixed(2),nB,r,buoni:+(100*nB/r).toFixed(1),max:Math.round(max*1000),fine,allunga:+allunga.toFixed(2),collisioni}
}
for(const hz of giocatore?[30]:[24,30,60]) {
  const prove=Array.from({length:giocatore?4:24},(_,j)=>sequenza(j,hz))
  const somma=k=>prove.reduce((v,p)=>v+p[k],0)
  const tempi=prove.map(p=>p.prima)
  console.log(hz,'Hz,',prove.length,'discese, secondo lupo fra',Math.min(...tempi),'e',Math.max(...tempi),'s, prese entro 25 mm',somma('nB'),'di',somma('r'),'massimo mm',Math.max(...prove.map(p=>p.max)))
  for(const p of prove) {
    assert(p.prima>9 && p.prima<13 && p.fine>=2)
    assert(p.allunga>.35 && p.nB>0 && p.max<50)
    assert.equal(p.collisioni,0)
  }
}

// Ostacoli reali di Barriere. Anche saltando quadri il corpo non attraversa
// la rete, il masso o il muro. Dopo l'arresto rimane dov'è.
for(const hz of [10,24,30,60,120])for(const tipo of ['rete','masso','muro']) {
  const M={altezza:(x,z)=>-z*.32,normale:()=>new T.Vector3(0,1,.32).normalize(),urto:()=>null}
  if(tipo==='rete') {
    const scena=new T.Scene()
    scena.userData.muri=[{p:[[-5,6],[5,6]],tipo:'rete'}]
    M.barriere=new Barriere(scena,M.altezza)
  } else if(tipo==='muro') M.urto=(x,z)=>z>=6 && z<=6.16 ? [0,6] : null
  else M.paesaggio={sagome:{prepara(){},dentro:(x,z)=>Math.hypot(x,z-7)<=1}}
  const d={x:0,z:0,v:27,rotta:Math.PI-.4,moto:Math.PI,attrezzo:'tavola'}
  const c=new Sfinimento(d)
  let fermo=null
  for(let i=1;i<=4*hz;i++) {
    c.scivola(d,M,i/hz,1/hz)
    assert(d.z<5.12 && d.trattieni)
    assert(Math.abs(d.x)<1e-5)
    if(fermo!=null)assert.equal(d.z,fermo)
    if(!d.v)fermo=d.z
  }
  assert(c.urto>0 && fermo>4.4 && fermo<5.12)
}
console.log('15 arresti su rete, masso e muro')


// Sotto la soglia d'attrito il corpo resta fermo. Su pendenza forte
// scivola a valle anche partendo di traverso e senza velocità iniziale.
for(const hz of [10,24,30,60,120])for(const tipo of ['piano','ripido','dirupo','lanciato']) {
  const p=tipo==='piano' ? .1 : .77
  const M={altezza:(x,z)=>-z*p-(tipo==='dirupo' && z>=3 ? 15 : 0),
    normale:()=>new T.Vector3(0,1,p).normalize(),urto:()=>null}
  const d={x:0,z:0,v:tipo==='lanciato'?5:0,rotta:tipo==='lanciato'?Math.PI:Math.PI*.5}
  const c=new Sfinimento(d)
  const partenza=d.v
  let massimo=0,fermo=null
  for(let i=1;i<=5*hz;i++) {
    const v=c.v
    c.scivola(d,M,i/hz,1/hz)
    massimo=Math.max(massimo,d.v)
    if(i>1.55*hz+1) assert(d.v<=v)
    if(i>=3.55*hz)assert.equal(d.v,0)
    if(fermo!=null)assert.equal(d.z,fermo)
    if(!d.v && massimo)fermo=d.z
    assert(Math.abs(d.x)<1e-5)
    if(tipo==='dirupo')assert(d.z<2.1)
  }
  if(tipo==='piano'){assert.equal(d.z,0); assert.equal(massimo,0)}
  else {
    assert(massimo>partenza+2)
    if(tipo==='dirupo')assert(c.urto>0 && d.z>1.91)
    else assert(c.urto===null && d.z>4)
  }
  if(hz===60)console.log(tipo,'massimo',massimo.toFixed(2),'m/s, arresto a',d.z.toFixed(2),'m')
}

if(!giocatore)for(let j=0;j<12;j++) {
  const p=sequenza(j,30,true)
  assert(p.prima>9 && p.prima<13 && p.fine>=2)
}

// Continuità dei raccordi fra esaurimento, ginocchia, guanto e corpo steso.
// Distanze per componente in metri, orientamento della testa in gradi.
for(const inizio of ['sfinito','piegato']) {
  const d=new Sfinimento({v:0}),c=new Corpo3(),massimi={}
  c.vai(inizio,.01)
  for(let i=1;i<=240;i++) {
    const p=c.ora,prev=structuredClone(p)
    d.posa(c,i/60,1/60)
    for(const n of ['a','m','su','fr','te','p']) {
      const q=prev[n].flat()
      for(const [j,x] of p[n].flat().entries())massimi[n]=Math.max(massimi[n]||0,Math.abs(x-q[j]))
    }
  }
  assert(massimi.a<.012 && massimi.m<.04 && massimi.te<2.5)
  assert(massimi.p<.02 && massimi.su<.03 && massimi.fr<.03)
}

assert.equal(richieste,1)
assert(macchie<=50 && gocce<=10 && gocce>0)
console.log('Atlante richiesto una sola volta. Picco', macchie,'segni e',gocce,'gocce')
T.TextureLoader.prototype.load=caricaImmagine
