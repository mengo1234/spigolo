// Node 24, un solo campionamento per processo. Confronta il rilascio a parità di neve e comandi.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { registerHooks } from 'node:module'
import { prova } from './mondo-puntali-accelerazione.mjs'
import { tu } from './giocatore-nodo.mjs'

const hz=Number(process.argv[2]??60)
assert([30,60,120,144,240].includes(hz))
const leggi=file=>execFileSync('git',['show','37565179:src/'+file],{encoding:'utf8',cwd:import.meta.dirname})
const hook=registerHooks({load(url,c,next){
  if(url.endsWith('/sciatore.js?prima'))return {format:'module',shortCircuit:true,
    source:leggi('sciatore.js').replace('./ik-puntali.js','./ik-puntali.js?prima')}
  if(url.endsWith('/ik-puntali.js?prima'))return {format:'module',shortCircuit:true,source:leggi('ik-puntali.js')}
  return next(url,c)
}})
const { Sciatore }=await import('../src/sciatore.js?prima')
hook.deregister()
const base=new Sciatore('tu')
await base.pronto

function misura(t,sci,segno,r){
  const precedenti={},ossa=[]
  const dati=prova(segno,sci,'s-'+sci,hz,t,a=>{
    const velocita={}
    ossa.push(velocita)
    for(const lato of ['L_','R_'])for(const osso of ['UpperArm','Forearm']){
      const k=lato+osso,q=a.atleta.W[k].D.clone().normalize(),p=precedenti[k]
      const v=p?q.angleTo(p.q)*hz*180/Math.PI:0
      r[osso]=Math.max(r[osso],v)
      if(p)r.salto=Math.max(r.salto,Math.abs(v-p.v))
      velocita[k]={v,salto:p?Math.abs(v-p.v):0}
      precedenti[k]={q,v}
    }
  })
  const colpi=dati.flatMap((d,f)=>d.impulso?[f]:[])
  assert.equal(colpi.length,4)
  for(const f of colpi)for(const i of [0,1]){
    const q=dati.slice(f,f+Math.ceil(hz/6)).map(d=>d.punte[i])
    assert(q[0].h<=1)
    r.contatti+=q.filter(t=>t.h<=1).length
    let strada=0
    for(let j=1;j<q.length;j++){
      const a=q[j-1],b=q[j]
      if(a.h>1 || b.h>1)continue
      if(Math.hypot(b.p.x-a.p.x,b.p.z-a.p.z)<1e-6)r.fermi++
      strada+=b.passo
      r.passo=Math.max(r.passo,b.passo)
    }
    r.cammino=Math.max(r.cammino,strada)
    r.totale+=strada
  }
  return {dati,colpi,ossa}
}

const vuoto=()=>({UpperArm:0,Forearm:0,salto:0,contatti:0,fermi:0,cammino:0,totale:0,passo:0})
const prima=vuoto(), dopo=vuoto(),errori=[]
const fmt=x=>x.toFixed(3)
for(const sci of ['cresta','fuorivia'])for(const segno of [1,-1]){
  const a=misura(base,sci,segno,prima),b=misura(tu,sci,segno,dopo)
  assert.deepEqual(b.colpi,a.colpi)
  for(const [f,d] of b.dati.entries())for(const [i,p] of d.punte.entries()){
    const q=a.dati[f].punte[i]
    assert.equal(d.v,a.dati[f].v)
    assert(p.h>=0 && (q.h>1 || p.h<=1),'neve '+[sci,segno,f,i,p.h,q.h])
    if(d.impulso || d.v>=7 || p.h<=1 || q.h<=1)assert(p.p.distanceTo(q.p)<1e-8,'puntale '+[hz,sci,segno,f,i])
    assert(Math.abs(p.rotazione-q.rotazione)<1e-5)
  }
  for(const [j,f] of a.colpi.entries())for(const lato of ['L_','R_'])for(const osso of ['UpperArm','Forearm']){
    const k=lato+osso
    const nome=[hz,sci,segno,j+1,k].join('/')
    const picco=(d,c)=>{
      let valore=-1,quadro
      for(let t=f-Math.floor(.09*hz);t<=f+Math.floor(.18*hz);t++){
        const w=d.ossa[t][k][c]
        if(w>valore){valore=w;quadro=t}
      }
      return {valore,quadro}
    }
    for(const c of ['v','salto']){
      const x=picco(a,c),y=picco(b,c)
      const riga=[nome,c,fmt(x.valore)+'@'+x.quadro,fmt(y.valore)+'@'+y.quadro].join(' ')
      if(j===3 && sci==='fuorivia' && segno===-1 && osso==='UpperArm' && c==='v' && hz>=120){
        const t=({120:308,144:370,240:615})[hz]
        console.log('FOCUS',k,t,fmt(a.ossa[t][k].v),fmt(b.ossa[t][k].v))
      }
      if(j===3 || process.argv.includes('--tutto'))console.log(riga)
      if(j===3 && c==='v'){
        const limite=osso==='UpperArm'?({30:470,60:445,120:510,144:525,240:570})[hz]:540
        if(y.valore>limite)errori.push('limite '+riga)
      }
      if(y.valore>x.valore+.00001)errori.push(riga)
    }
  }
}
console.log(hz,prima,dopo)
for(const r of errori)console.log('PEGGIO',r)
assert(dopo.cammino<=prima.cammino+1e-6 && dopo.passo<=prima.passo+1e-6)
assert(dopo.fermi>=prima.fermi && dopo.contatti>=prima.contatti)
assert(dopo.totale<=prima.totale+1e-6)
assert.deepEqual(errori,[])
if(hz===60)assert(dopo.contatti>=187 && dopo.fermi>=72 && dopo.cammino<=114.401)
