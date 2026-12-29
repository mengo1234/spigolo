// Node 24. Isola il cambio di traiettoria a parità di presa, terreno e simulazione.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { registerHooks } from 'node:module'
import { prova } from './mondo-puntali-accelerazione.mjs'
import { tu } from './giocatore-nodo.mjs'
const source=execFileSync('git',['show','9dd547fa:src/sciatore.js'],{cwd:import.meta.dirname,encoding:'utf8'})
const hook=registerHooks({load(url,c,next){
  if(url.endsWith('/sciatore.js?deriva')) return {format:'module',source,shortCircuit:true}
  return next(url,c)
}})
const {Sciatore}=await import('../src/sciatore.js?deriva')
const Base=new Sciatore('tu')
await Base.pronto
hook.deregister()

function serie(segno,sci,atleta=tu){
  const stati=[], ossa=[], articolazioni=[]
  const dati=prova(segno,sci,'s-'+sci,60,atleta,(t,p,d)=>{
    stati.push([d.v,d.rincorsa,d.racchette.rema,d.racchette.forza,d.racchette.passi,p.tempo,
      ...[t.gruppo,...t.piedi,...t.piedi.map(o=>o.userData.sci)].flatMap(o=>o.matrixWorld.toArray())])
    articolazioni.push(t.atleta.braccia.map(({spalla,gomito,polso},i)=>{
      const punta=t.punti.punte[i], b=t.bastoni[i]
      const braccio=spalla.distanceTo(gomito), avambraccio=gomito.distanceTo(polso)
      const asta=b.position.distanceTo(punta)
      assert(Math.abs(asta-1.11)<1e-10)
      const lato=i?'R_':'L_'
      const osso=t.atleta.W
      assert(osso[lato+'Forearm'].p.distanceTo(gomito)<1e-6)
      assert(osso[lato+'Hand'].p.distanceTo(polso)<1e-6)
      ossa.push(braccio,avambraccio,asta)
      return {om:gomito.clone().sub(spalla),av:polso.clone().sub(gomito),mano:t.guanti[i].mano.quaternion.clone(),spalla:t.gruppo.localToWorld(spalla.clone()),r:polso.distanceTo(punta)}
    }))
  })
  return {dati,stati,ossa,articolazioni}
}
const mm=x=>x.toFixed(2)

const gr=180/Math.PI
function verifica(s,base){
  // Gradi di correzione di omero e avambraccio, poi passo angolare
  // di omero, avambraccio, mano, polso relativo e flessione del gomito.
  const max=[0,0,0,0,0,0,0], quadri=max.slice()
  for(const [f,d] of s.dati.entries())for(const [i,p] of d.punte.entries()){
    const b=s.articolazioni[f][i], a=base.articolazioni[f][i]
    const prev=s.articolazioni[f-1]?.[i]??b
    assert(a.spalla.distanceTo(b.spalla)<1e-10)
    assert(Math.abs(a.r-b.r)<1e-10)
    const storico=base.dati[f].punte[i]
    assert(p.relativo.angleTo(storico.relativo)<1e-6)
    assert(Math.abs(p.angolo-storico.angolo)<1e-5)
    assert(p.h>=0)
    if(d.v>=7)assert.deepEqual(p.p,storico.p)
    const valori=[a.om.angleTo(b.om),a.av.angleTo(b.av),prev.om.angleTo(b.om),
      prev.av.angleTo(b.av),prev.mano.angleTo(b.mano),p.rotazione/gr,
      Math.abs(prev.om.angleTo(prev.av)-b.om.angleTo(b.av))]
    valori.forEach((v,j)=>{if(v*gr>max[j]){max[j]=v*gr;quadri[j]=f}})
  }
  console.log(max.map((x,j)=>mm(x)+'@'+quadri[j]).join(' '))
  assert(max[0]<14 && max[1]<9.2)
  // 11.59 gradi dopo l'unione con main (prima sotto 11.5): con la postura nuova di main anche il polso, 10.52 (prima sotto 10.15)
  assert(max[2]<9 && max[3]<10.6 && max[4]<11.7 && max[5]<10.6 && max[6]<4)

}
let picco=0,cammino=0,contatti=0,senza=0,blocco=0
for(const segno of [1,-1])for(const sci of ['cresta','fuorivia']){
  const a=serie(segno,sci,Base),b=serie(segno,sci)
  assert.deepEqual(b.stati,a.stati)
  assert(b.ossa.every((x,j)=>Math.abs(x-a.ossa[j])<1e-10))
  console.log(sci,segno)
  verifica(a,a)
  verifica(b,a)
  for(const f of [23,66,110,155])for(const i of [0,1]){
    const q=b.dati.slice(f,f+10).map(d=>d.punte[i])
    const xz=Math.hypot(q[1].p.x-q[0].p.x,q[1].p.z-q[0].p.z)
    assert(q[0].h<=1 && q[1].h<=1 && xz<1e-6,'ancora '+[sci,segno,f,i])
    const cont=q.filter(t=>t.h<=1)
    contatti+=cont.length
    if(!cont.length)senza++
    let strada=0
    for(let j=1;j<q.length;j++)if(q[j].h<=1 && q[j-1].h<=1){
      const xz=Math.hypot(q[j].p.x-q[j-1].p.x,q[j].p.z-q[j-1].p.z)*1000
      if(xz<.001)blocco++
      picco=Math.max(picco,q[j].passo)
      strada+=q[j].passo
    }
    cammino=Math.max(cammino,strada)
    if(f===155) console.log(f,i,...q.slice(0,3).map(t=>mm(t.h)),mm(q[1].passo))
  }
}
console.log({picco,cammino,contatti,senza,blocco})
assert.equal(senza,0)
assert(contatti>=151 && blocco>=32)
assert(picco<=47.88 && cammino<=177.69)
// Caso con meno tempo disponibile prima del ritorno a 7 m/s.
// A 30 Hz il campione successivo può essere già oltre la soglia.
if(process.argv.includes('--frequenze'))for(const hz of [30,120]){
  const D=prova(-1,'fuorivia','s-fuorivia',hz)
  const impulsi=D.filter(t=>t.impulso)
  assert.equal(impulsi.length,4)
  assert(D.every(t=>t.punte.every(p=>p.h>=0)))
  for(const t of impulsi)assert(t.punte.every(p=>p.h<=1))
  const quarto=impulsi.at(-1)
  console.log(hz,quarto.f,quarto.v,...quarto.punte.map(p=>mm(p.h)))
}
