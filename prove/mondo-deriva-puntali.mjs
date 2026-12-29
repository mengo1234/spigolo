// Node 24. Isola il cambio di traiettoria a parità di presa, terreno e simulazione.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { registerHooks } from 'node:module'
import { prova } from './mondo-puntali-accelerazione.mjs'
import { tu } from './giocatore-nodo.mjs'
const source=execFileSync('git',['show','1f250acb:src/sciatore.js'],{cwd:import.meta.dirname,encoding:'utf8'})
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
      const suolo=t.gruppo.localToWorld(punta.clone())
      suolo.y=d.mondo.altezza(suolo.x,suolo.z)
      ossa.push(braccio,avambraccio,asta)
      return {suolo,spalla:t.gruppo.localToWorld(spalla.clone()),polso:t.gruppo.localToWorld(polso.clone()),
        r:polso.distanceTo(punta), braccio,avambraccio,asta}
    }))
  })
  return {dati,stati,ossa,articolazioni}
}
const mm=x=>x.toFixed(2)
function misura({dati,articolazioni},f,i){
  const q=dati.slice(f-8,f+14).map(t=>t.punte[i])
  const contatti=q.filter(t=>t.h<=1)
  const passi=q.filter((t,j)=>t.h<=1 && q[j-1]?.h<=1).map(t=>t.passo)
  const comune=q.slice(9,15).reduce((s,t)=>s+t.passo,0)
  const rot=Math.max(q[8].rotazione,q[9].rotazione)
  // Se il puntale restasse al primo punto, quale sarebbe la distanza
  // mancante col polso attuale? E col braccio completamente disteso?
  const fisso=articolazioni[f][i].suolo
  const scarti=articolazioni.slice(f,f+7).map(a=>{
    const {polso,spalla,r,braccio,avambraccio}=a[i]
    return [1000*Math.abs(polso.distanceTo(fisso)-r),
      1000*(spalla.distanceTo(fisso)-braccio-avambraccio-r)]
  })
  return [q[8].h,contatti.length,Math.max(0,...passi),passi.reduce((x,y)=>x+y,0),comune,rot,
    ...[0,1].map(k=>Math.max(...scarti.map(a=>a[k])))]
}
console.log('quota, campioni, picco, cammino, cammino 6 passi, polso, errore polso fermando punta, eccesso catena')
const totali=()=>({passo:0,cammino:0,comune:0,polso:0,intera:0,errore:0,eccesso:-Infinity,quarto:0,contatti:0})
const prima=totali(),dopo=totali()
function somma(z,m,f){
  z.passo=Math.max(z.passo,m[2])
  z.cammino=Math.max(z.cammino,m[3])
  z.polso=Math.max(z.polso,m[5])
  z.errore=Math.max(z.errore,m[6])
  z.eccesso=Math.max(z.eccesso,m[7])
  if(f===155)z.quarto+=m[0]
  else z.comune+=m[4]
  z.contatti+=m[1]
}
for(const segno of [1,-1])for(const sci of ['cresta','fuorivia']){
  const a=serie(segno,sci,Base),b=serie(segno,sci)
  assert.deepEqual(b.stati,a.stati)
  console.log(sci,segno,'lunghezze',...b.ossa.slice(0,3))
  const impulsi=b.dati.filter(p=>p.impulso).map(p=>p.f)
  assert.deepEqual(impulsi,[23,66,110,155])
  assert(b.ossa.every((x,j)=>Math.abs(x-a.ossa[j])<1e-10))
  for(const [z,s] of [[prima,a],[dopo,b]]){
    const q=s.dati.flatMap(d=>d.punte)
    assert(q.every(t=>t.h>=0))
    z.intera=Math.max(z.intera,...q.map(t=>t.rotazione))
  }
  for(const f of impulsi)for(const i of [0,1]){
    const x=misura(a,f,i),y=misura(b,f,i)
    somma(prima,x,f)
    somma(dopo,y,f)
    if(f<155)assert(y[0]<=1 && y[1]>=x[1])
    else assert(y[0]<=x[0]+1e-6)
    console.log(f,i,x.map(mm).join('/'),y.map(mm).join('/'))
  }
}
console.log({prima,dopo})
assert(dopo.contatti>=prima.contatti)
assert(dopo.quarto<prima.quarto && dopo.comune<prima.comune)
for(const k of ['passo','cammino','polso','intera'])assert(dopo[k]<=prima[k]+1e-6,k)
