// Esegue la regia degli NPC, compresa la convergenza di muoviFermo.
import './figurante-pista.mjs'
import {AltriSciatori} from '../src/gente-pista.js'
import {FERMO,modella} from '../src/folla.js'
import assert from 'node:assert/strict'
import {misura} from './mondo-allaccio-tavola.mjs'

const A=Object.create(AltriSciatori.prototype)
A.gesti=()=>{}
function sequenza(i,hz){
  const n={i,liv:1,fai:'allaccia',tavola:true,stato:'fermo',pesi:new Float32Array(Object.keys(FERMO).length),
    maglie:Array.from({length:3},()=>({morphTargetInfluences:new Float32Array(Object.keys(FERMO).length-1)}))}
  const campioni=[]
  for(let f=0;f<3*hz;f++){
    if(f===2*hz)n.fai='guarda'
    A.muoviFermo(n,1/hz)
    if([.5,1,1.5,2,2.5,3].includes((f+1)/hz)){
      const w=n.maglie[0].morphTargetInfluences
      assert.deepEqual(w,n.maglie[2].morphTargetInfluences)
      campioni.push({t:(f+1)/hz,azione:n.pose.nome,w:w.slice()})
    }
  }
  return campioni
}
const g=modella('fermo',8,0)
for(const i of [3,45,87])for(const hz of [30,60]){
  const righe=[]
  for(const {t,azione,w} of sequenza(i,hz)){
    const m=misura(g,w,0)
    if(t<=2){
      assert.equal(azione,'scarponi')
      for(const k of ['gambe','scarpe','attacchi','testa','mani']) assert.equal(m[k],0,[i,hz,t,k].join('/'))
      if(t>=1.5){
        assert(Math.abs(m.tavola)<3 && Math.abs(m.seduta)<10)
        assert(m.contatti.length===2 && m.contatti.every(x=>x<5), [i,hz,t,m.contatti].join('/'))
      }
    }
    if(t===3)assert(w[FERMO.allaccia-1]<.04)
    righe.push([t,azione,+w[FERMO.allaccia-1].toFixed(3),...['tavola','seduta','gambe'].map(k=>Math.round(m[k])),...m.contatti.map(Math.round)])
  }
  console.log(i,hz,righe)
}
g.dispose()
import {execFileSync} from 'node:child_process'
import {registerHooks} from 'node:module'
import {fermo} from '../src/tecnica.js'
const fonte=execFileSync('git',['show','a6c8e232:src/tecnica.js'],{encoding:'utf8'})
const hook=registerHooks({load(url,c,next){
  if(url.endsWith('/src/tecnica.js?originale'))return {source:fonte,format:'module',shortCircuit:true}
  return next(url,c)
}})
const {fermo:prima}=await import('../src/tecnica.js?originale')
hook.deregister()
let identici=0,chiusure=0
for(const tavola of [false,true])for(const fai of ['guarda','allaccia','seduto','riposa','rialzato','stira']){
  for(let i=0;i<32;i++){
    const a={i,tavola,fai,liv:1}, b={...a}
    for(let k=0;k<8;k++){
      const x=new Float32Array(15),y=new Float32Array(15)
      prima(a,1/30,x,FERMO);fermo(b,1/30,y,FERMO)
      assert.deepEqual(a.pose,b.pose)
      if(tavola && fai==='allaccia' && b.pose.nome==='scarponi'){
        assert(Math.abs(y[6]+y[7]-1)<1e-6 && y[6]>.998)
        chiusure++
      }else{
        assert.deepEqual(x,y)
        identici++
      }
    }
  }
}
assert(identici>2800 && chiusure>0)
console.log({identici,chiusure})
