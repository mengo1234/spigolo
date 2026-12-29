// Node 24, solo in memoria. Tre animatori sullo stesso scheletro, nessun renderer.
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { Vector3 } from 'three'
import { tu, posaIdeale } from './giocatore-nodo.mjs'
const { Anima } = await import('../src/anima.js')
const { misura } = await import('../src/comandi.js')
const { Racchette } = await import('../src/racchette.js')

// Usa la proposta esatta di d82beff5 senza avviare il suo banco completo.
const estrai = registerHooks({load(url,c,next) {
  const m=next(url,c)
  if(!url.endsWith('/mondo-postura-prova.mjs?funzioni')) return m
  const src=String(m.source), fine=src.indexOf('const { Anima }')
  assert(fine>0)
  return {...m,source:src.slice(0,fine)+'export { proposta }'}
}})
const { proposta }=await import('./mondo-postura-prova.mjs?funzioni')
estrai.deregister()

// Inserimento dopo il calcolo di sta, già protetto da this.gioco && posa.leva.
const raccordo = `
    if (sta && !d.caduta) {
      const lento = paliAutomatici ? 1 - sfuma(7.5,10,d.v ?? 0) : 0
      const tiro = lento * sfuma(.15,.78,spinge)
      const passo = lento * sfuma(0,.35,patt)
      sta.busto = misto(sta.busto, Math.max(posa.bustoAvanti,20+posa.piega*.22), Math.max(tiro,uovo))
      sta.piega = misto(sta.piega, posa.piega, Math.max(tiro,passo,uovo,sfuma(10,32,Math.abs(d.spigolo ?? 0))))
      // Resta un margine di flessione nelle due estensioni, allo stacco e in cerca della neve.
      sta.piega += (1-uovo) * (22*pop + 7*cerca)
    }
    `
const hook=registerHooks({load(url,c,next){
  const m=next(url,c)
  if(!/\/anima\.js\?(claude|lenta)$/.test(url))return m
  const src=proposta(String(m.source)), punto='const piega = (sta ?'
  assert.equal(src.split(punto).length,2)
  return {...m,source:url.endsWith('?lenta') ? src.replace(punto,raccordo+punto) : src}
}})
const { Anima: Claude }=await import('../src/anima.js?claude')
const { Anima: Lenta }=await import('../src/anima.js?lenta')
hook.deregister()

const inverti=process.argv.includes('--inverti')
const piano={altezza:()=>0,normale:()=>new Vector3(0,1,0)}
const animatore=(Classe,gioco)=>Object.assign(new Classe(),{gioco})
const dt=1/30
let identici=0
// Cambi bruschi, compreso il primo quadro dopo la disattivazione.
for (const gioco of [false,true]) {
  const a=animatore(Anima,gioco), b=animatore(Lenta,gioco)
  const r=new Racchette()
  r.batti()
  for(let f=0;f<90;f++){
    r.passo(null,dt)
    const p=posaIdeale(f%2 ? 31 : -22)
    if(f%3!==0) p.leva=f%3===1
    if(f%2) p.braccia=structuredClone(p.braccia)
    p.bustoAvanti=[-5,0,15,28,62][f%5]
    p.piega=[24,43,91,36][f%4]
    const d={v:f%19,spigolo:p.spigolo,gradi:5,vy:f%7-3,mondo:true,racchette:r,
      onda:{h:.16,su:3},fresca:.4,raccolto:f%4*.2}
    const prima=a.passo(p,d,dt), dopo=b.passo(p,d,dt)
    assert.deepEqual({...a},{...b})
    if(!gioco || !p.leva || d.raccolto*1.8>=1){
      assert.deepEqual(dopo,prima)
      identici++
    }
  }
}

console.log('Pose identiche al gioco',identici)
function corpo(p) {
  tu.applica({...p,rotta:0,spazza:0})
  tu.colloca(0,0,piano,0)
  const W=tu.atleta.W, bacino=W.Pelvis.p, collo=W.Neck.p
  const busto=Math.atan2(bacino.z-collo.z,collo.y-bacino.y)*180/Math.PI
  const piedi=tu.piedi.map((s,i)=>{
    const attacco=new Vector3(0,.13,.055).applyQuaternion(s.quaternion).add(s.position)
    const scarto=attacco.distanceTo(tu.atleta.gambe[i].caviglia)*1000
    return {attacco,scarto,punta:tu.punti.punte[i].y}
  })
  return {busto,piedi}
}


function serie(azione,v,hz=30,ritmo=1) {
  const dt=1/hz, anim=[Anima,Claude,Lenta].map(C=>animatore(C,true)),r=new Racchette()
  const esiti=anim.map(()=>({contatti:[0,0],errore:0,busto:0,frame:-1}))
  let impulsi=0
  for(let f=0;f<=1.5*hz;f++){
    if(azione==='spinta' && (f===hz*.1 || f===hz*.5))r.accoda(ritmo)
    if(r.passo(null,dt)) impulsi++
    const t=f*dt, salto=azione==='salto', volo=salto && f>hz/5 && f<hz
    const aria=volo ? (f-hz/5)*dt : 0
    const x=azione==='curva' ? (f<22*hz/30 ? -.8 : .8) : 0
    const uovo=+(azione==='uovo')
    const d={v,attrezzo:'sci',gradi:azione==='spinta'?5:15,mondo:true,racchette:r,
      raccolto:uovo,aria,terreno:()=>0,y:4.9*aria*(.8-aria),vy:volo?3.92-9.8*aria:0,
      spigolo:45*x}
    const m=misura({x,y:uovo},d,{t,uovo,carica:salto && f<=hz/5 ? f*5/hz : 0})
    const p={...posaIdeale(d.spigolo),leva:m.leva,piega:(m.piegaS+m.piegaD)/2,
      bustoAvanti:m.bustoAvanti,angolazione:m.angolazione,braccia:m.braccia}
    const q=anim.map(a=>a.passo(p,d,dt))
    const [A,B,C]=q
    assert.deepEqual({...anim[2]},{...anim[0]})
    // Durante il colpo lento anche l'arco delle braccia e la quota sono
    // intenzionali. I vincoli di contatto, stato e caviglie restano gli stessi.
    const {quotaAsta,...resto}=C
    if(azione==='spinta' && r.rema && v<7) resto.braccia=A.braccia
    else assert.equal(quotaAsta,undefined)
    assert.deepEqual({...resto,piega:A.piega,bustoAvanti:A.bustoAvanti},A)
    if(uovo)assert.deepEqual(C,A)
    if(azione==='dritto' || (azione==='spinta' && v>=10))assert.deepEqual(C,B)
    let riferimento
    for(const j of inverti?[2,1,0]:[0,1,2]){
      const c=corpo(q[j]),e=esiti[j]
      riferimento??=c
      e.busto+=c.busto/(1.5*hz+1)
      for(const [i,piede] of c.piedi.entries()){
        assert(piede.attacco.distanceTo(riferimento.piedi[i].attacco)<1e-7)
        assert(Number.isFinite(piede.scarto) && Number.isFinite(piede.punta))
        if(piede.scarto>e.errore) {e.errore=piede.scarto;e.frame=f}
        if(azione==='spinta' && C.spinge>.74 && piede.punta<.031)e.contatti[i]++
      }
    }
  }
  if(azione==='spinta') assert.equal(impulsi,2)
  console.log(azione,v,hz,ritmo,...esiti.map(e=>e.contatti.join('+')+' / '+e.errore.toFixed(2)+'@'+e.frame+' / '+e.busto.toFixed(1)))
  const [gioco,claude,prova]=esiti
  if(azione==='spinta'){
    for(let i=0;i<2;i++)assert(prova.contatti[i]>=gioco.contatti[i])
    if(v===3 && hz===30 && ritmo===1){
      assert.deepEqual(gioco.contatti,[5,6])
      assert.deepEqual(claude.contatti,[4,4])
    }
  }
  assert(prova.errore<.01,azione+' '+v+' scarto mm '+prova.errore)
  return esiti
}

console.log('azione m/s Hz ritmo | gioco, Claude, raccordo (campioni S+D / mm@quadro / busto medio)')
serie('spinta',3,30,0)
for(const v of [3,7,11,16])for(const a of ['spinta','curva','salto','dritto','uovo'])serie(a,v)
for(const hz of [60,120])for(const a of ['spinta','salto'])serie(a,3,hz)
