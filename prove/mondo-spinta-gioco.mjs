// Node 24, con aa689c19 disponibile in Git. Il giocatore in prova è quello su disco.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { registerHooks } from 'node:module'
import { posaIdeale } from './giocatore-nodo.mjs'
const { Anima } = await import('../src/anima.js')
const { Racchette } = await import('../src/racchette.js')
const { misura } = await import('../src/comandi.js')

const base = execFileSync('git',['show','aa689c1999e4e7c0e1185bc99ffed41f115479a7:src/anima.js'],
  {cwd:import.meta.dirname,encoding:'utf8'}).replaceAll('\r','')
// Riusa le serie e le soglie originali. Nel banco storico il riferimento e la
// proposta Claude partono dalla base, la terza colonna punta al vero Anima.
const banco = new URL('./mondo-spinta-lenta.mjs',import.meta.url).href
const file = new URL('../src/anima.js',import.meta.url).href
const ingressi = new Set()
const hook = registerHooks({
  resolve(nome,ctx,next) {
    if(ctx.parentURL===banco) {
      if(nome==='../src/anima.js') return next(file+'?base',ctx)
      if(nome==='../src/anima.js?lenta') {
        ingressi.add('gioco')
        return next(file,ctx)
      }
    }
    return next(nome,ctx)
  },
  load(url,ctx,next) {
    if(url===file+'?base' || url===file+'?claude') {
      ingressi.add(url.split('?')[1])
      return {format:'module',source:base,shortCircuit:true}
    }
    return next(url,ctx)
  }
})
const { Anima: Prima } = await import('../src/anima.js?base')
const prima = new Prima(), dopo = new Anima(), r = new Racchette()
const dt = 1/60
let f=0, entrate=0, uscite=0, attiva=false
function quadro(gioco,leva,attrezzo,extra={}) {
  if(f<90 && f%40===0) r.accoda(1)
  r.passo(null,dt)
  const d={attrezzo,v:3,spigolo:0,gradi:5,mondo:true,racchette:r,raccolto:0,...extra}
  const m=misura({x:0,y:0},d,{t:f*dt,uovo:d.raccolto,carica:0})
  const p={...posaIdeale(0),leva,piega:m.piegaS,bustoAvanti:m.bustoAvanti,braccia:m.braccia}
  if(!leva) {
    p.braccia=structuredClone(p.braccia)
    p.braccia.sopraS[1]=-.45-.2*Math.sin(f)
    p.bustoAvanti=33+5*Math.sin(f)
  }
  prima.gioco=dopo.gioco=gioco
  const stato=structuredClone({...prima})
  const a=prima.passo(p,d,dt), b=dopo.passo(p,d,dt)
  assert.deepEqual({...prima},{...dopo},'stato al quadro '+f)
  const {quotaAsta,...corpo}=b
  if(r.rema && gioco && leva && attrezzo==='sci' && !d.caduta && !d.raccolto) corpo.braccia=a.braccia
  assert.deepEqual({...corpo,piega:a.piega,bustoAvanti:a.bustoAvanti},a)
  const ora=!!(gioco && leva && attrezzo==='sci' && !d.caduta && !d.raccolto)
  if(!ora) assert.deepEqual(b,a,'uscita o comando escluso al quadro '+f)
  if(ora!==attiva) {
    if(ora) {
      // Rientrare con una nuova istanza allo stesso stato fisico deve dare la
      // stessa posa di chi ha appena lasciato la webcam o cambiato attrezzo.
      assert.deepEqual(b,Object.assign(new Anima(),stato).passo(p,d,dt))
      entrate++
    }
    else uscite++
    attiva=ora
  }
  f++
  return [a,b]
}
// Primo quadro in entrambi i versi, anche con una racchettata in corso.
for(const esclusa of [[false,true,'sci'],[true,undefined,'sci'],[true,false,'sci'],
  [true,true,'tavola'],[true,true,'slitta'],[true,true,'piedi'],[true,true,undefined],
  [true,true,'sci',{caduta:true}],[true,true,'sci',{raccolto:1}]]) {
  quadro(...esclusa)
  for(let i=0;i<8;i++) quadro(true,true,'sci')
  quadro(...esclusa)
}
// A riposo il cambiamento deve essere già visibile nel primo quadro attivo.
for(let i=0;i<120;i++) {
  quadro(true,false,'sci')
}
const [a,b]=quadro(true,true,'sci')
assert(Math.abs(a.bustoAvanti-b.bustoAvanti)>10)
quadro(true,false,'sci')
assert.equal(entrate,10)
assert.equal(uscite,10)
console.log({entrate,uscite,quadri:f})
await import(banco)
hook.deregister()
assert.deepEqual(ingressi,new Set(['base','claude','gioco']))
