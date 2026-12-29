// Node 24, stessa pista, stesso equipaggiamento e stessa simulazione del banco di accelerazione.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { registerHooks } from 'node:module'
import { prova } from './mondo-puntali-accelerazione.mjs'
import { tu, posaIdeale } from './giocatore-nodo.mjs'
import { Vector3 } from 'three'

const src=execFileSync('git',['show','09ec1d6e:src/sciatore.js'],{cwd:import.meta.dirname,encoding:'utf8'})
const hook=registerHooks({load(url,c,next){
  if(url.endsWith('/sciatore.js?base')) return {format:'module',source:src,shortCircuit:true}
  return next(url,c)
}})
const { Sciatore }=await import('../src/sciatore.js?base')
hook.deregister()
const prima=new Sciatore('tu')
await prima.pronto
const fmt=x=>x.toFixed(2)

function serie(atleta,segno,sci){
  const stati=[]
  const dati=prova(segno,sci,'s-'+sci,60,atleta,(t,p,d)=>{
    stati.push([d.v,d.rincorsa,d.racchette.rema,d.racchette.forza,d.racchette.passi,
      p.tempo,p.quotaAsta,...[t.gruppo,...t.piedi,...t.piedi.map(o=>o.userData.sci)].flatMap(o=>o.matrixWorld.toArray())])
  })
  return {dati,stati}
}
function misura(D,f,i){
  const q=D.slice(f-8,f+14).map(t=>t.punte[i])
  const passi=q.filter((t,j)=>t.h<=1 && q[j-1]?.h<=1)
  return [Math.min(...q.map(t=>t.h)),q.filter(t=>t.h<=1).length,
    passi.reduce((x,t)=>x+t.passo,0),Math.max(0,...passi.map(t=>t.passo)),
    q[8].h,q[8].passo,q[8].angolo,Math.max(q[8].rotazione,q[9].rotazione)]
}
const numeri=()=>({sotto:0,senza:0,min:Infinity,picco:0,cammino:0,polso:0})
const base=numeri(), dopo=numeri()
function bilancio(z,m){
  z.senza+=Number(m[1]===0)
  z.picco=Math.max(z.picco,m[3])
  z.cammino=Math.max(z.cammino,m[2])
  z.polso=Math.max(z.polso,m[7])
}
console.log('set profilo f lato | prima e dopo: minimo / campioni entro 1 mm / cammino / picco / quota e passo impulso / flessione / rotazione massima adiacente')
for(const segno of [1,-1])for(const sci of ['cresta','fuorivia']){
  const a=serie(prima,segno,sci), b=serie(tu,segno,sci)
  assert.deepEqual(b.stati,a.stati,'sci o comandi spostati')
  const impulsi=b.dati.filter(p=>p.impulso).map(p=>p.f)
  assert.deepEqual(impulsi,[23,66,110,155])
  // Quarto impulso in dissolvenza. Inclusi gli otto quadri precedenti e i tredici successivi.
  // Il quarto colpo ora si avvicina alla neve. Identità fuori dalla
  // correzione di quota, con margini espliciti per il tratto attivo.
  for(let f=147;f<=168;f++)for(const i of [0,1]){
    const x=a.dati[f].punte[i],y=b.dati[f].punte[i]
    if(!(b.stati[f][6]<.027)) {
      assert.deepEqual(y.p,x.p)
      assert.deepEqual(y.relativo,x.relativo)
    }
    assert(Math.abs(y.h-x.h)<1.6 && y.p.distanceTo(x.p)<.012)
    assert(y.relativo.angleTo(x.relativo)<.012)
  }
  for(const [z,d] of [[base,a.dati],[dopo,b.dati]]){
    const h=d.flatMap(p=>p.punte.map(t=>t.h))
    z.sotto+=h.filter(x=>x<0).length
    z.min=Math.min(z.min,...h)
  }
  for(const f of impulsi) for(const i of [0,1]){
    const x=misura(a.dati,f,i), y=misura(b.dati,f,i)
    bilancio(base,x)
    bilancio(dopo,y)
    if(f<155) assert(y[4]>=0 && y[4]<=1)
    console.log(sci,segno,f,i,x.map(fmt).join('/'),y.map(fmt).join('/'))
  }
}
console.log({base,dopo})
assert.equal(base.sotto,53)
assert(Math.abs(base.min+8.43)<.01)
assert.equal(dopo.sotto,0)
assert.equal(dopo.senza,8)
for(const k of ['picco','cammino','polso']) assert(dopo[k]<=base[k]+1e-6,k)

// A parità di terreno curvo una posa esclusa deve coincidere con quella
// storica anche al primo quadro dopo la disattivazione della leva.
const { Anima }=await import('../src/anima.js')
const { Racchette }=await import('../src/racchette.js')
const M={altezza:(x,z)=>.08*z+.023*z*z,normale:(x,z)=>new Vector3(0,1,-.08-.046*z).normalize()}
const a=new Anima(),r=new Racchette()
function fotografia(t,p){
  t.applica(p)
  t.colloca(0,0,M,0)
  return [0,1].flatMap(i=>[t.punti.punte[i].toArray(),t.punti.manine[i].toArray(),
    ...[t.bastoni[i],t.guanti[i].mano,t.guanti[i].polso].map(o=>o.matrixWorld.toArray())])
}
let esclusi=0, attivi=0
for(let f=0;f<120;f++){
  if(f%30===0) r.accoda(1)
  r.passo(null,1/60)
  const k=f%10, p={...posaIdeale(0),leva:k!==1}
  if(!p.leva) {
    p.braccia=structuredClone(p.braccia)
    p.braccia.sopraS[1]=-.45-.2*Math.sin(f)
  }
  a.gioco=k!==2
  const d={attrezzo:k===3?'tavola':k===4?'piedi':'sci',gradi:5,spigolo:0,mondo:true,
    v:k===5?9:3,raccolto:k===6?1:0,aria:k===7 ? .13 : 0,caduta:k===8,vy:0,racchette:r}
  const posa=a.passo(p,d,1/60)
  const x=fotografia(prima,structuredClone(posa)), y=fotografia(tu,structuredClone(posa))
  if(k!==0 && k!==9 || !r.rema) {
    assert.deepEqual(y,x,'esclusione '+f)
    esclusi++
  } else if(posa.quotaAsta<.015) attivi++
}
assert(esclusi>=96 && attivi>0)
console.log({esclusi,attivi})
