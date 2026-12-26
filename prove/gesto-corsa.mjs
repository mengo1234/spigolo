// node prove/gesto-corsa.mjs — saluti interrotti e partenza da un soccorso.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { Vector3, Quaternion } from 'three'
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

const snodi = ['L_Hand','R_Hand','L_Forearm','R_Forearm','L_UpperArm','R_UpperArm','L_Clavicle','R_Clavicle']
const misure = {}
for (const fa of ['acclama','soccorre','saluta']) {
  const max = misure[fa] = { polso:0, gomito:0, spalla:0, gradi:0 }
  for (const hz of [30,60,90]) for (const seme of [1,9,15,2]) for (const durata of [.5,1.4]) {
    const spec = vesti(seme%2===0 ? 'sciatrice' : 'sciatore', seme)
    const c = new Corpo(new Posa(spec.forma,spec.scala),seme), dt = 1/hz
    const p = { corpo:c, gruppo:{ ostacoli:[], calma:1 }, rif:{ stato:'fugge' },
      meta:{x:0,z:13}, seme, t:0, tf:0, m:{fa,verso:{x:0,y:1,z:2}}, vf:3.7, reaz:'fugge', d:{giro:0} }
    c.suolo = () => 0
    c.pianta()
    let prec
    for (let j = -Math.round(hz*durata); j < hz; j++) {
      p.t = j/hz + 9
      c.fermi = false; c.aria = 0; c.fretta = 1; p.m.b = p.t*2
      if (j<0) AZIONI[fa==='soccorre' ? 'soccorre' : 'accoglie'](c,p.t,p.m)
      else Persone.prototype.scappa(p,dt)
      c.quadro(dt,-1)
      const punti = snodi.map(l => new Vector3().fromArray(c.posa.P,3*INDICE[l]))
      const rot = snodi.map(l => new Quaternion().fromArray(c.posa.q,4*INDICE[l]).normalize())
      if (j>=0) for (let i=0; i<punti.length; i++) {
        const nome = i<2 ? 'polso' : i<4 ? 'gomito' : 'spalla'
        max[nome] = Math.max(max[nome], punti[i].distanceTo(prec.punti[i])*spec.scala*hz)
        max.gradi = Math.max(max.gradi, rot[i].angleTo(prec.rot[i])*180/Math.PI*hz/60)
      }
      prec = { punti, rot }
    }
    assert(c.partito===9 && Math.hypot(c.vx,c.vz)>3.5)
  }
}
console.table(misure)
for(const [fa,m] of Object.entries(misure)){
  assert(m.polso<5 && m.gomito<5 && m.spalla<5, fa+' avvio del braccio in m/s')
  assert(m.gradi<(fa==='soccorre'?24:18), fa+' rotazione locale riportata a 60 Hz')
}
