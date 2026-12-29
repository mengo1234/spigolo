// node prove/mondo-raccordo-piantata-2.mjs
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { registerHooks } from 'node:module'
import { Vector3 } from 'three'
import { arcoPista } from './arco-pista.mjs'

// Applica solo in memoria gli hunk unificati, senza ricerca approssimata.
const url = new URL('../src/pianta-pista.js',import.meta.url)
const leggi = file => readFileSync(file,'utf8').replaceAll('\r','')
const originale = leggi(url)
function applica(nome) {
  const righe = originale.split('\n')
  const diff = leggi(new URL(nome,import.meta.url))
  const blocchi = diff.trimEnd().split(/^@@ /m)
  assert.equal(blocchi.shift(),'--- a/src/pianta-pista.js\n+++ b/src/pianta-pista.js\n')
  for (const blocco of blocchi.reverse()) {
    const [titolo,...linee] = blocco.replace(/\n$/,'').split('\n')
    const [,inizio,n,,m] = /^-(\d+),(\d+) \+(\d+),(\d+) @@$/.exec(titolo)
    const da = linee.filter(s=>s[0]!=='+').map(s=>s.slice(1))
    const a = linee.filter(s=>s[0]!=='-').map(s=>s.slice(1))
    assert.equal(da.length,+n)
    assert.equal(a.length,+m)
    assert.deepEqual(righe.splice(inizio-1,+n,...a),da)
  }
  return righe.join('\n')
}
const v1=applica('./mondo-raccordo-piantata.diff')
const v2=applica('./mondo-raccordo-piantata-2.diff')
// Due URL distinti per la cache ESM. L'importazione ordinaria del gioco
// passa al modulo scelto, senza alterare gesti, ossa, camera o file sul disco.
const base = url.href+'?base', variante = url.href+'?raccordo'
const ingresso = registerHooks({load(nome,opzioni,next) {
  if (nome===base || nome===variante)
    return {format:'module',source:nome===base ? v1 : v2,shortCircuit:true}
  if (nome===url.href) return {format:'module',shortCircuit:true,source:
    "export { puntaleAlto } from './pianta-pista.js?base'; export function piantaInCurva(o,X,n,l){globalThis.piantataProva(o,X,n,l)}"}
  return next(nome,opzioni)
}})
const prima = await import(base), dopo = await import(variante)
const { sciatore } = await import('./figurante-pista.mjs')
const { AltriSciatori } = await import('../src/gente-pista.js')
const { QUALITA_PISTA } = await import('../src/corpi-pista.js')
const { Posa } = await import('../src/persone-ossa.js')
const { vesti } = await import('../src/persone-guardaroba.js')
const { INDICE } = await import('../src/persone-corpo.js')
const { metti } = await import('../src/qualita.js')
ingresso.deregister()
metti('ultra')

function serie(mod,v,hz) {
  globalThis.piantataProva=mod.piantaInCurva
  const spec = vesti('sciatrice',43*7+3,{cappello:true,casco:true})
  const {n,o,vai} = sciatore(43,2,false,'sciatrice')
  const P = o.P = new Posa(spec.forma,spec.scala*.96)
  const A = Object.assign(Object.create(AltriSciatori.prototype),{corpi:{Q:QUALITA_PISTA.ultra}})
  Object.assign(n,{corpoVero:o,basso:0,vc:v,v,spinta:0,blend:0})
  n.maglie.push(...[1,2].map(()=>({morphTargetInfluences:[]})))
  const dt=1/hz, prec=[], eventi=[], ancore=[]
  let deriva=0, slittamento=0
  for (let f=1-hz/2; f<=3*hz; f++) {
    const t=Math.max(0,f)*dt, tempo=t+.3, fase=6.283*tempo/2.4
    const arco=arcoPista(2,tempo,.7)
    A.t=f*dt+1
    n.curva=arco.n.curva
    n.s=200+v*t
    n.g.position.set(-1.4*Math.sin(fase),0,n.s-v*dt)
    n.g.rotation.y=Math.atan(-1.4*6.283/(2.4*v)*Math.cos(fase))
    A.muovi(n,...arco.mosse)
    vai(dt,12)
    if (f<0) continue
    const F=o.pianta
    for (const [i,l] of ['L','R'].entries()) {
      const j=INDICE[l+'_Hand'], p=P.punto(new Vector3(),j)
      const presa=new Vector3().setFromMatrixPosition(o.aste.m[i])
      const punta=new Vector3(0,-1.113,0).applyMatrix4(o.aste.m[i])
      const asse=punta.clone().sub(presa).normalize()
      const stato=F.lato===i ? F.fase : ''
      if (stato==='carico') {
        const mondo=punta.clone().applyQuaternion(n.g.quaternion).add(n.g.position)
        if (prec[i]?.stato==='carico') {
          assert.deepEqual(F.terra.toArray(),ancore.at(-1).slice(2))
          slittamento=Math.max(slittamento,mondo.distanceTo(prec[i].mondo)*1000)
        }
        deriva=Math.max(deriva,mondo.distanceTo(F.terra)*1000)
        ancore.push([f,l,...F.terra.toArray()])
      }
      const a=prec[i]
      let passo,angolo,spostamento
      if (a) {
        passo=asse.clone().sub(a.asse)
        angolo=asse.angleTo(a.asse)*180/Math.PI
        spostamento=p.clone().sub(a.p).multiplyScalar(1000)
        const mm=spostamento.length()
        const curva=a.passo ? passo.distanceTo(a.passo)*180/Math.PI : 0
        const salto=a.passo ? Math.abs(angolo-a.angolo) : 0
        const polso=a.passo ? spostamento.distanceTo(a.spostamento) : 0
        const dy=(punta.y-a.punta.y)*1000
        eventi.push({f,l,stato,da:a.stato,mm,angolo,dy,curva,salto,polso})
      }
      prec[i]={p,asse,passo,angolo,spostamento,punta,stato,mondo:punta.clone().applyQuaternion(n.g.quaternion).add(n.g.position)}
    }
  }
  return {eventi,ancore,deriva,slittamento}
}
// Stessa direzione punta-presa calcolata in stacco.log, nel riferimento del corpo.
// La differenza fra vettori passo rileva anche inversioni a modulo costante.
function misure(s,l) {
  const e=s.eventi.filter(x=>x.l===l)
  const u=e.find(x=>x.da==='carico' && x.stato==='torna')
  const picco=e.reduce((a,b)=>a.angolo>=b.angolo ? a : b)
  const max=k=>Math.max(...e.map(x=>Math.abs(x[k])))
  const rms=k=>Math.hypot(...e.map(x=>x[k]))/Math.sqrt(e.length)
  return {f:picco.f,asta:picco.angolo,salto:max('salto'),cambio:max('curva'),
    polso:max('mm'),cambioPolso:max('polso'),rmsAsta:rms('curva'),rmsPolso:rms('polso'),
    uscita:u.angolo,salita:Math.abs(u.dy),passo:u.mm}
}

const errori=[]
let deriva=0,slittamento=0
for (const hz of [60,30,120]) for (const v of [6,8,10,12,14]) {
  const a=serie(prima,v,hz), b=serie(dopo,v,hz)
  assert.deepEqual(b.ancore,a.ancore)
  deriva=Math.max(deriva,b.deriva)
  slittamento=Math.max(slittamento,b.slittamento)
  for (const l of ['L','R']) {
    const x=misure(a,l), y=misure(b,l)
    for (const k of Object.keys(x)) {
      if (k==='f') continue
      assert(Number.isFinite(x[k]) && Number.isFinite(y[k]))
      if (y[k]>x[k]+1e-6) errori.push({hz,v,l,k,prima:x[k],dopo:y[k]})
    }
    const coppia=k=>x[k].toFixed(3)+'→'+y[k].toFixed(3)
    console.log(hz,v,l,'asta',coppia('asta'),'f',x.f,y.f,'salto',coppia('salto'),
      'cambio',coppia('cambio'),'polso',coppia('polso'),'uscita',coppia('uscita'),'salita',coppia('salita'))
    if (hz===60 && v===10) {
      const f=l==='L'?52:124
      assert.equal(x.f,f)
      assert(y.asta<x.asta && y.cambio<x.cambio)
      for (const s of [a,b]) console.log('tratto',s.eventi.filter(p=>p.l===l && Math.abs(p.f-f)<=3)
        .map(p=>p.f+'='+p.angolo.toFixed(3)).join(' '))
    }
  }
}
console.log('Errore massimo e slittamento in mm',deriva,slittamento)
assert(deriva<.005 && slittamento<.005)
assert.deepEqual(errori,[],'Variante da scartare. '+JSON.stringify(errori))
