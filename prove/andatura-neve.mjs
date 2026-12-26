// node prove/andatura-neve.mjs — dal tavolato alla neve, con i corpi dei rifugi.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { caricaCorpi } from '../src/persone-corpo.js'
import { vesti } from '../src/persone-guardaroba.js'
import { Posa } from '../src/persone-ossa.js'
import { Corpo, AZIONI } from '../src/movimenti.js'
import { calza } from '../src/scarpe-passo.js'

const rete = globalThis.fetch
try {
  globalThis.fetch = async f => new Response(await readFile('public' + f))
  await caricaCorpi()
} finally { globalThis.fetch = rete }

function prepara(tipo, seme, gruppo) {
  const d = vesti(tipo, seme), c = new Corpo(new Posa(d.forma, d.scala), seme)
  calza(c,d,gruppo)
  c.suolo = () => 0
  return c
}

// Otto secondi dopo l'assestamento. Le velocità di avanzamento sono uguali.
function linea(tipo, seme, neve, v = .85) {
  const c = prepara(tipo,seme,{pedana:{w:14,d:60}})
  c.x = neve ? 9 : 0
  let alza=0, angolo=0, passi=0
  for (let i=0; i<600; i++) {
    c.vz=v
    c.z+=v/60
    const a = c.piedi.map(f=>f.t)
    AZIONI.cammina(c,i/60,{})
    c.quadro(1/60,-1)
    if (i<120) continue
    for (const [j,f] of c.piedi.entries()) {
      if (f.t===1 && a[j]<1) passi++
      alza = Math.max(alza,f.y)
      angolo = Math.max(angolo,Math.abs(f.punta))
    }
  }
  return {passi, mm:Math.round(alza*1000), gradi:+angolo.toFixed(2)}
}

const pelle = linea('cameriera',12,false), sci = linea('sciatore',8,false)
const pelleNeve = linea('cameriera',12,true), sciNeve = linea('sciatore',8,true)
assert(sci.passi > pelle.passi && sci.gradi < pelle.gradi*.6)
assert(sciNeve.mm > sci.mm+10 && pelleNeve.mm > pelle.mm+10)
assert(sci.mm > pelle.mm+5 && sciNeve.mm > pelleNeve.mm+5)
for (const [tipo,n] of [['cameriera',12],['sciatore',8]]) {
  assert.deepEqual(linea(tipo,n,false,2.4),linea(tipo,n,true,2.4), 'La corsa ha un ritmo proprio')
}
console.table({pelle,sci,pelleNeve,sciNeve})

// Seduta in partenza, risalita sulla pedana, discesa, sosta, nuova seduta.
// Il bordo è quello usato da suoloDi. Il terreno esterno digrada del 4%.
let piantati=0, alzate=0, scivola=0, salto=0, errore=0
for (const fps of [12,30,60]) for (const [tipo, seme, rigida] of [
  ['cameriera',12,0], ['cameriere',39,0], ['nonno',11,0], ['montanaro',23,0],
  ['maestro',5,1], ['piumino',17,1], ['sciatore',8,1], ['sciatrice',26,1]
]) {
  const gruppo = {}, c = prepara(tipo,seme,gruppo), dt = 1/fps
  assert.equal(c.calzata.rigida,rigida)
  gruppo.pedana = { w: 12, d: 4 }
  c.suolo = (x,z) => -.04*Math.min(1,Math.max(0,Math.abs(z)-2.02))
  c.z = -4
  let fascia='', sequenza='', prima=null, salita=false, seduta=false
  for (let i=0; i<16*fps; i++) {
    const t=i*dt
    const ieri=c.piedi.map(f => [f.t,f.x,f.y,f.z])
    c.vz=.85*Math.max(0,Math.min(1,(t-2)*2,(12.5-t)*2))
    c.z+=c.vz*dt
    c.y=c.suolo(c.x,c.z)
    if (t<1 || t>14) AZIONI.siede(c,t,{fa:'parla',quota:.472})
    else if (t<2 || t>13) AZIONI.sta(c,t,{})
    else AZIONI.cammina(c,t,{})
    c.quadro(dt,-1)
    assert(c.posa.P.every(Number.isFinite))
    if (t>=1 && t<2) {
      if (c.seduta) salita=true
      if (t>1.8) assert(!c.seduta)
    }
    if (t>14 && c.seduta) seduta=true
    if (t<2 || t>12 || c.seduta) continue
    for (const [j,f] of c.piedi.entries()) if (f.t===1) {
      const [u,x,y,z]=ieri[j]
      if (u===1) {
        piantati++
        scivola=Math.max(scivola,Math.hypot(f.x-x,f.y-y,f.z-z))
      }
      errore=Math.max(errore,Math.abs(f.y-c.suolo(f.x,f.z)))
    }
    if (t<2.6) continue
    const q=c.calzata.quota
    if (prima!==null) salto=Math.max(salto,Math.abs(prima-q)/dt)
    prima=q
    const settore = q < .016*rigida+.0001 ? 'L' : q > .016*rigida+.0239 ? 'N' : '-'
    if (settore!==fascia) { fascia=settore; sequenza+=settore }
  }
  assert.equal(sequenza,'N-L-N')
  assert(salita && seduta && !c.seduta)
  alzate++
}
assert(piantati>6000 && scivola<1e-8 && errore<1e-8)
assert(salto<.095,'L’alzata cambia troppo in fretta al bordo')
console.log({alzate,piantati,scivola,errore,salto})
