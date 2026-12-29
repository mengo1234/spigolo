// Node 24, senza renderer. Riusa la sequenza del film 53d8facd.
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { execFileSync } from 'node:child_process'
import { Vector3 } from 'three'

function cambia(src,da,a) {
  assert.equal(src.split(da).length,2,da)
  return src.replace(da,a)
}
// L'animatore storico rimane il riferimento delle due proposte in memoria.
// Sciatore e presa ora ricevono la quota opzionale nel gioco, 30 mm di default.
const storico=execFileSync('git',['show','2e5bea22:src/anima.js'],{cwd:import.meta.dirname,encoding:'utf8'})
// La quota viaggia con la posa del singolo atleta. Nessun filtro, aggancio
// persistente al terreno o modifica della lettura fisica della racchettata.
const hook=registerHooks({load(url,c,next){
  const m=next(url,c)
  if(/\/anima\.js\?(base|corsa|quota)$/.test(url)) m.source=storico
  if(url.endsWith('/anima.js?corsa') || url.endsWith('/anima.js?quota')){
    let s=cambia(String(m.source),'const onda = Math.sin(this.fase)',`
    const lenta = this.gioco && posa.leva && d.attrezzo==='sci' && faseTasto && !d.aria && !d.caduta
      ? (1-uovo)*(1-sfuma(3,7,d.v)) : 0
    const onda = Math.sin(this.fase)`)
    // Modifica solo l'arco comandato, lasciando intatti tasto.dietro e pali.
    s=cambia(s,'remare(braccia, l, tasto.dietro,',
      'remare(braccia, l, misto(tasto.dietro,1,.25*lenta),')
    if(url.endsWith('?quota')) s=cambia(s,'...posa, braccia, paliAutomatici,',`...posa, braccia, paliAutomatici,
      ...(lenta ? {quotaAsta:.03-.027*lenta*sfuma(0,.15,faseTasto)*(1-sfuma(.45,.62,faseTasto))} : {}),`)
    m.source=s
  }
  if(url.endsWith('/mondo-spinta-gioco-film.mjs?banco')){
    const src=String(m.source), inizio=src.indexOf('async function installa('), fine=src.indexOf('function verifica(')
    assert(inizio>0 && fine>inizio)
    let film=cambia(src.slice(inizio,fine),'installa(secco)','installa(secco,hz,velocita)')
    film=cambia(film,'1/60','1/hz')
    film=cambia(film,'d.v = 3','d.v = velocita')
    m.source='export '+cambia(film,'f === 12 || f === 40','f === Math.round(hz/5) || f === Math.round(2*hz/3)')
  }
  return m
}})
const { tu, posaIdeale }=await import('./giocatore-nodo.mjs')
const { installa }=await import('./mondo-spinta-gioco-film.mjs?banco')
export async function avvia(modo,hz=60,v=3) {
  const h=registerHooks({resolve(n,c,next){
    return next(modo!=='gioco' && n==='../src/anima.js'?n+'?'+modo:n,c)
  }})
  await installa(true,hz,v)
  h.deregister()
}
export function serie(gradi,hz=60) {
  const rad=gradi*Math.PI/180, c=Math.cos(rad), s=Math.sin(rad)
  const mondo={altezza:(x,z)=>z*Math.tan(rad),normale:()=>new Vector3(0,c,-s)}
  const dati=[]
  for(let f=0;f<=Math.round(1.75*hz);f++){
    const p=globalThis.passoSpinta(true,f)
    tu.colloca(0,-p.metri,mondo,0)
    const prima=dati.at(-1)?.punte
    const punte=globalThis.appoggiSpinta(mondo,prima)
    for(const [i,t] of punte.entries()){
      const [x,y,z]=t.xyz
      const delta=new Vector3(x,y,z).sub(new Vector3(...(prima?.[i].xyz??t.xyz)))
      const obj=tu.bastoni[i].children[0]
      assert(obj.visible)
      const pos=obj.geometry.attributes.position
      assert(pos.count>0)
      const w=new Vector3()
      t.mesh=Infinity
      for(let j=0;j<pos.count;j++) {
        w.fromBufferAttribute(pos,j).applyMatrix4(obj.matrixWorld)
        t.mesh=Math.min(t.mesh,(w.y*c-w.z*s)*1000)
      }
      // Distanza normale e componenti nel piano. Avanti positivo verso valle.
      assert(Number.isFinite(t.mesh) && t.mesh>0)
      t.h=t.neveMm*c
      t.dx=delta.x*1000
      t.avanti=-(s*delta.y+c*delta.z)*1000
      t.passo=Math.hypot(t.avanti,t.dx)
      assert(Math.abs(t.h-t.localeMm)<1e-4)
    }
    const {braccia,quotaAsta=.03,...resto}=tu.posa
    dati.push({...p,punte,quota:quotaAsta*1000,resto:structuredClone(resto)})
  }
  return dati
}

export function misura(dati,i,inizio,fine) {
  const campioni=dati.slice(inizio,fine).filter(p=>p.punte[i].h<p.quota+1)
  assert(campioni.length>=2)
  const primo=campioni[0].f, ultimo=campioni.at(-1).f
  assert.equal(ultimo-primo+1,campioni.length)
  // Escludere il passo di arrivo. Entrambi gli estremi devono essere in fascia.
  const entrambi=campioni.slice(1).map(p=>p.punte[i])
  return {primo,ultimo,totale:entrambi.reduce((x,t)=>x+t.passo,0),
    max:Math.max(...entrambi.map(t=>t.passo)),min:Math.min(...campioni.map(p=>p.punte[i].mesh)),
    arretra:-entrambi.reduce((x,t)=>x+t.avanti,0)}
}
function stampa(dati,modo) {
  console.log('modo inizio lato intervallo cammino picco minimoMaglia arretramentoNetto (mm)')
  for(const [a,b] of [[12,40],[56,84]]) for(const i of [0,1]){
    const q=misura(dati,i,a,b)
    console.log(modo,a,i,q.primo+'-'+q.ultimo,...[q.totale,q.max,q.min,q.arretra].map(x=>x.toFixed(2)))
  }
  console.log('modo f | per lato: quotaNominale/minimoMaglia/passo/avanti/laterale (mm)')
  for(const p of dati)if((p.f>=21&&p.f<=25)||(p.f>=64&&p.f<=67)||process.argv.includes('--tutti'))
    console.log(modo,p.f,...p.punte.map(t=>[t.h,t.mesh,t.passo,t.avanti,t.dx].map(x=>x.toFixed(2)).join('/')))
}
await avvia('base')
const piano=serie(0)
console.log('Piano',piano[23].punte.map(t=>t.passoXZmm))
for(const [i,x] of [222.8,134.6].entries()) assert(Math.abs(piano[23].punte[i].passoXZmm-x)<.06)
export const base=serie(5)
export let quota
assert.deepEqual(base.filter(p=>p.impulso).map(p=>p.f),[23,66])
assert.deepEqual(base.filter(p=>p.premuto).map(p=>p.f),[12,40])
assert.equal(base.find(p=>p.passi===2).f,56)
stampa(base,'base')
for(const modo of ['corsa','quota']){
  await avvia(modo)
  const dati=serie(5)
  if(modo==='quota') quota=dati
  stampa(dati,modo)
  for(const [a,b,u,v] of [[12,40,24,29],[56,84,66,71]]) for(const i of [0,1]){
    const prima=misura(base,i,a,b), dopo=misura(dati,i,a,b)
    assert(dopo.max<prima.max && dopo.totale<prima.totale)
    assert(prima.min>27 && (modo!=='quota' || dopo.min<1))
    const comuni=D=>D.slice(u+1,v+1).reduce((x,p)=>x+p.punte[i].passo,0)
    assert(comuni(dati)<comuni(base))
    const vicini=dati.slice(a,b).filter(p=>p.punte[i].mesh<=1).map(p=>p.f)
    console.log('comuni',modo,i,u,v,comuni(base).toFixed(1),comuni(dati).toFixed(1),'entro 1 mm',vicini.join(','))
  }
  for(const [f,{punte,quota,...p}] of dati.entries()){
    const {punte:a,quota:b,...prima}=base[f]
    assert.deepEqual(p,prima,'stato '+f)
  }
}
// Sequenza alternata con remata attiva anche al cambio di comando.
const { Anima }=await import('../src/anima.js?base')
const { Anima: Variante }=await import('../src/anima.js?quota')
const { Racchette }=await import('../src/racchette.js')
const a=new Anima(), b=new Variante(), r=new Racchette()
let esclusi=0
for(let f=0;f<96;f++){
  if(f%30===0) r.accoda(1)
  r.passo(null,1/60)
  const k=f%8, p={...posaIdeale(0),leva:k!==1}
  if(!p.leva) {
    p.braccia=structuredClone(p.braccia)
    p.braccia.sopraS[1]=-.45-.2*Math.sin(f)
  }
  a.gioco=b.gioco=k!==2
  const d={attrezzo:k===3?'tavola':k===4?'piedi':'sci',gradi:5,spigolo:0,mondo:true,
    v:k===5?9:3,raccolto:k===6?1:0,racchette:r}
  const x=a.passo(p,d,1/60), y=b.passo(p,d,1/60)
  assert.deepEqual({...a},{...b})
  if(k!==0 && k!==7){assert.deepEqual(y,x);esclusi++}
}
console.log('Pose escluse identiche',esclusi)
hook.deregister()
