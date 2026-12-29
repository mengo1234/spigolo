// Node 24. Solo la copia di anima.js con la query riceve la proposta.
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { Vector3 } from 'three'
import { tu, posaIdeale } from './giocatore-nodo.mjs'

// Claude a1f3fbf8, src/postura.js, specializzata per la sola leva.
// Nessun filtro, memoria o intervento sui comandi.
function postura(posa, d, uovo) {
  const x = Math.min(1, Math.max(0, ((d.v ?? 0) - 3) / 13))
  const forte = x*x*(3-2*x)
  const curva = Math.min(1, Math.abs(d.spigolo ?? 0) / 45)
  const chiesto = Math.max(0, (posa.bustoAvanti ?? 28) - 28)
  return {
    busto: 15 + 10*forte + 5*curva + chiesto,
    piega: Math.max(33, posa.piega - (1-uovo)*7*(1-forte)*(1-curva))
  }
}

function proposta(src) {
  const p = 'const piega = posa.piega + cima'
  const b = 'Math.max(posa.bustoAvanti, this.gioco ? 20 + posa.piega * 0.22 : 0)'
  assert.equal(src.split(p).length,2)
  assert.equal(src.split(b).length,2)
  return postura.toString() + '\n' + src
    .replace(p, 'const sta = this.gioco && posa.leva ? postura(posa, d, uovo) : null\n    const piega = (sta ? sta.piega : posa.piega) + cima')
    .replace(b, '(sta ? sta.busto : ' + b + ')')
}

const { Anima } = await import('../src/anima.js')
const { misura } = await import('../src/comandi.js')
const { Racchette } = await import('../src/racchette.js')
const hook = registerHooks({load(url, ctx, next) {
  const m = next(url,ctx)
  if (url.endsWith('/src/anima.js?postura')) m.source = proposta(String(m.source))
  return m
}})
const { Anima: Nuova } = await import('../src/anima.js?postura')
hook.deregister()

const inverti=process.argv.includes('--inverti')
const dt = 1/30
const piano = { altezza:()=>0, normale:()=>new Vector3(0,1,0) }
const animatore = (Classe,gioco)=>Object.assign(new Classe(),{gioco})
let identici=0
// Cambi bruschi, compreso il primo quadro dopo la disattivazione.
for (const gioco of [false,true]) {
  const a=animatore(Anima,gioco), b=animatore(Nuova,gioco)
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
    if(!gioco || !p.leva){
      assert.deepEqual(dopo,prima)
      identici++
    }
  }
}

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

function serie(azione,v) {
  const a=animatore(Anima,true), b=animatore(Nuova,true), r=new Racchette()
  const ang=[[],[]], contatti=[0,0], errore=[0,0]
  let quadro=-1, spinta=0, molla=0, raccolta=0, cambio=0, impulsi=0
  for(let f=0; f<=45; f++){
    if(azione==='spinta' && (f===3 || f===15)) r.accoda(1)
    if(r.passo(null,dt)) impulsi++
    const t=f*dt, salto=azione==='salto', volo=salto && f>6 && f<30
    const aria=volo ? (f-6)*dt : 0
    const x=azione==='curva' ? (f<22 ? -.8 : .8) : 0
    const uovo=+(azione==='uovo')
    const d={v,attrezzo:'sci',gradi:azione==='spinta'?5:15,mondo:true,racchette:r,
      raccolto:uovo,aria,terreno:()=>0,y:4.9*aria*(.8-aria),vy:volo?3.92-9.8*aria:0,
      spigolo:45*x}
    const m=misura({x,y:uovo},d,{t,uovo,carica:salto && f<=6 ? f/6 : 0})
    const p={...posaIdeale(d.spigolo),leva:m.leva,piega:(m.piegaS+m.piegaD)/2,
      bustoAvanti:m.bustoAvanti,angolazione:m.angolazione,braccia:m.braccia}
    const A=a.passo(p,d,dt), B=b.passo(p,d,dt)
    assert.deepEqual({...a},{...b})
    assert.deepEqual({...B,piega:A.piega,bustoAvanti:A.bustoAvanti},A)
    const base=postura(p,d,B.uovo)
    if(!uovo){
      const db=base.busto-Math.max(p.bustoAvanti,20+p.piega*.22)
      assert(Math.abs(B.bustoAvanti-A.bustoAvanti-db)<1e-9)
      if(A.piega>11 && A.piega<105) assert(Math.abs(B.piega-A.piega-base.piega+p.piega)<1e-9)
    } else assert.deepEqual(B,A)
    cambio=Math.max(cambio,Math.abs(A.bustoAvanti-B.bustoAvanti))
    molla=Math.max(molla,b.molla)
    raccolta=Math.max(raccolta,B.raccolta)
    spinta=Math.max(spinta,B.spinge)
    if(f%3 && !['spinta','curva','salto'].includes(azione)) continue
    const coppia=inverti ? [corpo(B),corpo(A)].reverse() : [corpo(A),corpo(B)]
    for(const [j,c] of coppia.entries()){
      assert(Number.isFinite(c.busto))
      ang[j].push(c.busto)
      for(const [i,piede] of c.piedi.entries()){
        assert(piede.attacco.distanceTo(coppia[0].piedi[i].attacco)<1e-7)
        assert(Number.isFinite(piede.scarto) && Number.isFinite(piede.punta))
        if(j===1 && piede.scarto>errore[j]) quadro=f
        errore[j]=Math.max(errore[j],piede.scarto)
        if(azione==='spinta' && B.spinge>.74 && piede.punta<.031) contatti[j]++
      }
    }
  }
  if(azione==='spinta') assert(impulsi===2 && spinta>.74 && contatti.every(x=>x>0))
  assert(errore.every(x=>x<10), 'scarto di almeno un centimetro')
  if(azione==='salto') assert(molla>1 && raccolta>.9)
  if(azione==='dritto') assert(cambio>4)
  const media=l=>+(l.reduce((s,x)=>s+x,0)/l.length).toFixed(1)
  console.log(azione,v,ang.map(media),errore.map(x=>+x.toFixed(2)),contatti,errore[1]>.01 ? quadro : '-')
}
console.log('Quadri identici senza leva o fuori gioco',identici)
console.log('Azione, m/s, busto medio °, errore massimo caviglia mm, campioni punte (prima e dopo), quadro massimo dopo')
for(const v of [3,7,11,16]) for(const azione of ['dritto','curva','spinta','uovo','salto']) serie(azione,v)
