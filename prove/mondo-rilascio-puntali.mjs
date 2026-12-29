// Node 24. Riusa le misure e le interruzioni del revisore senza scrivere sulla sua prova.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { registerHooks } from 'node:module'

const leggi=path=>execFileSync('git',['show',path],{cwd:import.meta.dirname,encoding:'utf8'})
const pascal=leggi('e20e868e:prove/mondo-recupero-ik.mjs')
const fine=pascal.indexOf('for(const hz of [30,60,120])')
assert(fine>0)
const sorgente=pascal.slice(0,fine)+'\nexport {confronto, interruzioni, serie}'
const hook=registerHooks({load(url,c,next){
  if(url.endsWith('/mondo-rilascio-puntali.mjs?pascal'))return {format:'module',source:sorgente,shortCircuit:true}
  if(url.endsWith('/sciatore.js?vecchio'))return {format:'module',shortCircuit:true,
    source:leggi('7f73e8e1:src/sciatore.js').replace('./ik-puntali.js','./ik-puntali.js?vecchio')}
  if(url.endsWith('/ik-puntali.js?vecchio'))return {format:'module',shortCircuit:true,source:leggi('7f73e8e1:src/ik-puntali.js')}
  return next(url,c)
}})
const {confronto,interruzioni,serie}=await import('./mondo-rilascio-puntali.mjs?pascal')
const {Sciatore}=await import('../src/sciatore.js?vecchio')
hook.deregister()
const vecchio=new Sciatore('tu')
await vecchio.pronto
const hz=Number(process.argv[2]??60)
assert([30,60,120].includes(hz))
interruzioni(hz)
const casi=[]
for(const sci of ['cresta','fuorivia'])for(const segno of [1,-1]){
  const ik=serie(hz,sci,segno,vecchio)
  const dati=confronto(hz,sci,segno)
  for(const [j,r] of dati.entries()){
    const {a,b}=r
    r.ik=ik[j]
    assert.equal(b.f,r.ik.f)
    assert(b.h>=0)
    if(b.impulso)assert(b.h<=1,'contatto '+[hz,sci,segno,b.f,b.i,b.h])
    if(hz===60 && r.ik.h<=1)assert(b.h<=1,'appoggio perso '+[sci,segno,b.f,b.i,b.h])
    assert(Math.abs(a.om.length()-b.om.length())<1e-8 && Math.abs(a.av.length()-b.av.length())<1e-8)
    casi.push(r)
  }
}
function massimo(dati,versione,k){
  return dati.reduce((x,y)=>x[versione][k]>y[versione][k]?x:y)
}
for(const [nome,filtro] of [['intero',()=>true],['secondo',r=>r.colpo===2],['quarto',r=>r.colpo===4]]){
  const righe=casi.filter(filtro)
  for(const k of ['U','R']){
    const estremi=['a','ik','b'].map(v=>{
      const r=massimo(righe,v,k)
      return [r[v][k],r.sci,r.segno,r.b.f,r.b.i]
    })
    const [,prima,dopo]=estremi
    console.log(hz,nome,k,...estremi.map(([x,...p])=>x.toFixed(2)+'@'+p.join('/')))
    if(nome==='intero'){
      assert(dopo[0]<prima[0],k)
      const limiti={30:{U:490,R:490},60:{U:480,R:535},120:{U:525,R:540}}
      assert(dopo[0]<limiti[hz][k],k)
    }
    if(nome==='secondo' && k==='U')assert(dopo[0]<prima[0] && dopo[0]<475)
  }
}
for(const k of ['P','G','A'])console.log(hz,k,...['a','ik','b'].map(v=>Math.min(...casi.map(r=>r[v][k])).toFixed(3)))
for(const r of casi){
  assert(r.b.P>=318.6 && r.b.G>=576.9 && r.b.A>=318.6)
}
for(const [segno,f] of ({30:[[1,38]],60:[[1,75],[1,159]],120:[[1,150],[-1,316]]})[hz]){
  const r=casi.find(r=>r.sci==='fuorivia' && r.segno===segno && !r.b.i && r.b.f===f)
  const k=f>2*hz?'R':'U'
  console.log('Fuorivia',segno,f,k,r.ik[k].toFixed(2),r.b[k].toFixed(2))
  assert(r.b[k]<r.ik[k])
}
