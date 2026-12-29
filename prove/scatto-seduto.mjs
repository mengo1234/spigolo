// node prove/scatto-seduto.mjs — 72 fughe a partire da due posture al tavolo.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { Vector3 } from 'three'
import { caricaCorpi, INDICE } from '../src/persone-corpo.js'
import { vesti } from '../src/persone-guardaroba.js'
import { Posa } from '../src/persone-ossa.js'
import { Persone } from '../src/persone.js'
import { Corpo, AZIONI } from '../src/movimenti.js'

const rete = globalThis.fetch
try {
  globalThis.fetch = async f => new Response(await readFile('public' + f))
  await caricaCorpi()
} finally { globalThis.fetch = rete }

let primoPasso = 0, distanza = 0, partenze = 0
const snodi = ['L_Hand','R_Hand','L_Forearm','R_Forearm','L_UpperArm','R_UpperArm','L_Thigh','R_Thigh']
const massimi = { mano: 0, gomito: 0, spalla: 0, anca: 0 }
for (const fa of ['dorme','mangia']) for (const a of [0,Math.PI/2,Math.PI]) {
  for (const hz of [30,60,90]) for (const seme of [1,9,15,2]) {
    const spec = vesti(seme%2===0 ? 'sciatrice' : 'sciatore', seme)
    const c = new Corpo(new Posa(spec.forma,spec.scala),seme), dt = 1/hz
    const meta = { x: 12*Math.sin(a), z: 12*Math.cos(a) }
    const p = { corpo:c, gruppo:{ gente:[], ostacoli:[], calma:1 }, rif:{ stato:'fugge' },
      meta, seme, t:0, tf:0, m:{fa}, vf:3.7, reaz:'fugge', d:{giro:0} }
    // La seconda fuga può avere ancora la velocità del rientro.
    if (seme===15) p.vero = 1.7
    c.suolo = () => 0
    c.pianta()
    let prec, via = false
    for (let j = -hz/2; j < hz; j++) {
      p.t = j/hz + 9
      c.fermi = false; c.aria = 0; c.fretta = 1; p.m.b = p.t*2
      if (j<0) AZIONI.siede(c,p.t,p.m)
      else {
        c.siede = 0
        Persone.prototype.scappa(p,dt)
        if (p.t-c.partito < .5) via = true
      }
      c.quadro(dt,-1)
      const punti = snodi.map(l => new Vector3().fromArray(c.posa.P,3*INDICE[l]))
      const piedi = c.piedi.map(f => new Vector3(f.x,f.y,f.z))
      if (j>=0) {
        for (let i=0; i<punti.length; i++) {
          const nome = ['mano','gomito','spalla','anca'][i>>1]
          massimi[nome] = Math.max(massimi[nome], punti[i].distanceTo(prec.punti[i])*spec.scala*hz)
        }
        for (let i=0; i<2; i++) {
          if (!j) primoPasso = Math.max(primoPasso, piedi[i].distanceTo(prec.piedi[i]))
          distanza = Math.max(distanza, Math.hypot(piedi[i].x-c.x,piedi[i].z-c.z))
        }
      }
      prec = { punti, piedi }
    }
    assert(Math.hypot(c.vx,c.vz)>3.2 && !c.seduta, 'non conclude il passaggio alla corsa')
    if (via) partenze++
  }
}
console.log({partenze,primoPasso,distanza,...massimi})
assert.equal(partenze,72)
assert(primoPasso<.015 && distanza<.65)
assert(massimi.mano<8 && massimi.gomito<8 && massimi.spalla<5 && massimi.anca<5)
