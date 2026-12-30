// Ripresa POLSI_NPC di mondo-turchese.mjs a 60 Hz. Misure sui punti
// dello scheletro, non sulla proiezione della camera che cambia al quadro 90.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const diff = (a,b) => a.map((v,i)=>v-b[i])
const len = a => Math.hypot(...a)
const dist = (a,b) => len(diff(a,b))
const asse = p => diff(p.punta,p.punti[3])
const angolo = (a,b) => {
  assert(len(a)>0 && len(b)>0)
  return Math.acos(Math.max(-1,Math.min(1,a.reduce((s,v,i)=>s+v*b[i],0)/(len(a)*len(b))))) * 180/Math.PI
}
const leggi = v => JSON.parse(readFileSync(join(process.argv[2]||'prove/uscite/mondo',v+'-polsi-npc.json'),'utf8'))
const prima=leggi('prima'), dopo=leggi('dopo')
assert.deepEqual(prima.stato,dopo.stato)
for(const v of [prima,dopo]) {
  assert.equal(v.campioni.length,181)
  v.campioni.forEach(({presa:p,vista},f)=>{
    assert.equal(p.lato,Number(f>=90))
    assert.deepEqual(vista,prima.campioni[f].vista)
    for (const k of ['camera','mira']) assert.deepEqual(p[k],prima.campioni[f].presa[k])
    assert.equal(p.punti.length,4)
    for(const xyz of [...p.punti,p.punta,p.mondo]) assert(xyz.length===3 && xyz.every(Number.isFinite))
  })
}
const mm = n => +(n*1000).toFixed(2)
for (const lato of [0,1]) {
  const carico = dopo.campioni.flatMap(({presa:p},f)=>p.lato===lato && p.fase==='carico'?[f]:[])
  assert(carico.length>=2)
  const inizio=carico[0], fine=carico.at(-1)
  assert.equal(fine-inizio+1,carico.length)
  for(const [nome,v] of Object.entries({prima,dopo})) {
    const p=v.campioni.map(c=>c.presa)
    const passi=[]
    for(let f=1;f<p.length;f++){
      const a=p[f-1], b=p[f]
      if(a.lato!==lato || b.lato!==lato) continue
      passi.push({f,fase:b.fase||'-',polsoMM:mm(dist(a.punti[2],b.punti[2])),
        gomitoMM:mm(dist(a.punti[1],b.punti[1])),presaMM:mm(dist(a.punti[3],b.punti[3])),
        astaGradi:+angolo(asse(a),asse(b)).toFixed(2),puntaYmm:mm(b.punta[1]-a.punta[1])})
    }
    const picco = k => passi.reduce((a,b)=>a[k]>=b[k]?a:b)
    const deriva = Math.max(...carico.map(f=>dist(p[f].mondo,p[inizio].mondo)))
    console.log(nome,{lato,inizio,fine,deriva3Dmm:mm(deriva),polso:picco('polsoMM'),asta:picco('astaGradi')})
    console.table(passi.filter(x=>x.f>=inizio-2 && x.f<=fine+3))
  }
}
