// node prove/mondo-raccordo-piantata.mjs
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { registerHooks } from 'node:module'
import { Quaternion, Vector3 } from 'three'
import { arcoPista } from './arco-pista.mjs'

// Applica solo in memoria gli hunk unificati, senza ricerca approssimata.
const url = new URL('../src/pianta-pista.js',import.meta.url)
const leggi = file => readFileSync(file,'utf8').replaceAll('\r','')
const originale = leggi(url)
const righe = originale.split('\n')
const diff = leggi(new URL('./mondo-raccordo-piantata.diff',import.meta.url))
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
// Due URL distinti per la cache ESM. L'importazione ordinaria del gioco
// passa al modulo scelto, senza alterare gesti, ossa, camera o file sul disco.
const base = url.href+'?base', variante = url.href+'?raccordo'
const ingresso = registerHooks({load(nome,opzioni,next) {
  if (nome===base || nome===variante)
    return {format:'module',source:nome===base ? originale : righe.join('\n'),shortCircuit:true}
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

function serie(mod,v,hz,campioni) {
  globalThis.piantataProva = !campioni ? mod.piantaInCurva : (o,X,n,libero) => {
    const S=o.passo
    campioni.push({X:X.slice(),libero,presa:S.presa,punta:S.punta.map(p=>p.clone()),
      n:{liv:n.liv,vc:n.vc,alto:n.alto,g:{position:n.g.position.clone(),quaternion:n.g.quaternion.clone()},
        maglie:[{morphTargetInfluences:n.maglie[0].morphTargetInfluences.slice()}]},
      k:o.k,scala:o.P.scala,dt:o.dt})
    mod.piantaInCurva(o,X,n,libero)
  }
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
      const q=new Quaternion().fromArray(P.R,4*j).normalize()
      const punta=new Vector3(0,-1.113,0).applyMatrix4(o.aste.m[i])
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
      if (a) {
        const mm=p.distanceTo(a.p)*1000, gradi=q.angleTo(a.q)*180/Math.PI
        const dy=(punta.y-a.punta.y)*1000
        eventi.push({f,l,stato,da:a.stato,mm,gradi,dy})
      }
      prec[i]={p,q,punta,stato,mondo:punta.clone().applyQuaternion(n.g.quaternion).add(n.g.position)}
    }
  }
  return {eventi,ancore,deriva,slittamento}
}
// Facoltativo: percorso del dopo-polsi-npc.json della prova Mac 52418613689.
if (process.argv[2]) {
  const {stato,campioni:c}=JSON.parse(leggi(process.argv[2]))
  assert.equal(stato.id,43)
  for (const f of [51,123]) {
    const p=c.slice(f-1,f+3).map(x=>x.presa)
    assert.deepEqual(p.map(x=>x.fase),['porta','carico','carico','torna'])
    const mm=(a,b)=>new Vector3().fromArray(a).distanceTo(new Vector3().fromArray(b))*1000
    const passi=p.slice(1).map((x,i)=>mm(x.punti[2],p[i].punti[2]))
    console.log('Mac',f,'polso mm',passi,'salita mm',(p[3].punta[1]-p[2].punta[1])*1000,
      'deriva mm',mm(p[1].mondo,p[2].mondo))
  }
}
const campioni=[]
console.log('Hz m/s lato | ingresso mm, ultimo carico mm, distacco mm ° Δy, massimi intera curva mm ° | errore e slittamento mm')
for (const hz of [60,30,120]) for (const v of [10,6,8,12,14]) {
  const a=serie(prima,v,hz,hz===60 && v===10 ? campioni : null), b=serie(dopo,v,hz)
  for (const ancora of a.ancore) assert.deepEqual(ancora,b.ancore.find(x=>x[0]===ancora[0]))
  const nuove=b.ancore.filter(x=>!a.ancore.some(y=>x[0]===y[0]))
  assert.deepEqual(nuove.map(x=>x.slice(0,2)),hz===30 && v===12 ? [[62,'R']] : [])
  assert(b.deriva<.01 && b.slittamento<.01)
  for(const l of ['L','R']) {
    function valori(s) {
      const e=s.eventi.filter(x=>x.l===l), entrata=e.find(x=>x.stato==='carico')
      const uscita=e.find(x=>x.da==='carico' && x.stato==='torna')
      const max=k=>Math.max(...e.map(x=>Math.abs(x[k])))
      if (!entrata) return null
      return [entrata.mm,e[e.indexOf(uscita)-1].mm,uscita.mm,uscita.gradi,uscita.dy,max('mm'),max('gradi')]
    }
    const x=valori(a), y=valori(b)
    assert(y && y.every(Number.isFinite))
    if (x) {
      for (const i of [0,1,3,4,5,6]) assert(y[i]<x[i],JSON.stringify({hz,v,l,i,x,y}))
      assert(Math.abs(y[1]-y[2])<Math.abs(x[1]-x[2]),'raccordo del polso')
    } else assert(hz===30 && v===12 && l==='R')
    console.log(hz,v,l,x ? x.map(z=>z.toFixed(2)).join(' ') : 'carico assente','->',...y.map(z=>z.toFixed(2)),b.deriva.toFixed(4),b.slittamento.toFixed(4))
  }
}

// Ripeti gli ingressi reali a 60 Hz. Include il ripristino degli argomenti, esclude IK e rendering.
function ripeti(fn,n) {
  const {k,scala,dt}=campioni[0], X=new Float32Array(campioni[0].X.length)
  const S={punta:[new Vector3(),new Vector3()]}
  const o={k,P:{scala},dt,passo:S}
  const t=process.threadCpuUsage()
  for(let i=0;i<n;i++) {
    o.pianta=null
    for(const c of campioni) {
      X.set(c.X)
      S.presa=c.presa
      S.punta[0].copy(c.punta[0])
      S.punta[1].copy(c.punta[1])
      fn(o,X,c.n,c.libero)
    }
  }
  const {user,system}=process.threadCpuUsage(t)
  return (user+system)*1000/(n*campioni.length)
}
const tempi=[[],[]]
for(let i=0;i<9;i++) for(const j of (i%2 ? [1,0] : [0,1])) {
  const ns=ripeti([prima,dopo][j].piantaInCurva,8000)
  if(i>=2) tempi[j].push(Math.round(ns))
}
for (const [j,t] of tempi.entries()) console.log(j?'dopo':'prima','CPU ns/chiamata, mediana e serie',
  [...t].sort((a,b)=>a-b)[3], t.join(' '))
