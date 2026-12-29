// node prove/partenza-coperta.mjs — recita di Terrazza, corsa e presa del gancio.
import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { caricaCorpi } from '../src/persone-corpo.js'
import { vesti } from '../src/persone-guardaroba.js'
import { Posa } from '../src/persone-ossa.js'
import { Corpo } from '../src/movimenti.js'
import { coperta } from '../src/follie.js'

const rete = globalThis.fetch
try {
  globalThis.fetch = async f => new Response(await readFile('public' + f))
  await caricaCorpi()
} finally { globalThis.fetch = rete }
let recita
coperta({ tondo() {}, scatola() {} }, {}, {
  ostacoli: [], uno(...a) { recita = a.at(-1).recita }
}, 4.35, -4.4, [4.45, 1.75])

let partenze = 0, arresti = 0, accelerazione = 0, ultimi = 0, gomito = 0, mano = 0
const arti = ['L_Hand','R_Hand','L_Forearm','R_Forearm']
for (const hz of [30,60,90]) for (const seme of [1,9,15,2]) {
  const v = vesti('bagnante', seme), c = new Corpo(new Posa(v.forma, v.scala), seme)
  Object.assign(c, { x: 4.35, z: -4.4, giro: -.4, suolo: () => 0 })
  c.pianta()
  const p = { corpo: c, m: { st: 0, f: 8.5 }, d: { giro: -.4 }, t: 8.5 }
  const dt = 1/hz
  let via = false, freno = false, prima = null, vel = 0, piena = 0
  for (let j = 0; j < hz*5; j++) {
    p.t += dt
    c.fermi = false
    recita(p, dt)
    c.quadro(dt, -1)
    if (p.t-c.partito < .5) via = true
    if (p.t-c.frenata < .5) freno = true
    const u = Math.hypot(c.vx, c.vz)
    piena = Math.max(piena, u)
    accelerazione = Math.max(accelerazione, Math.abs(u-vel)*hz)
    if (p.m.st === 2) ultimi = Math.max(ultimi, u)
    const punti = arti.map(osso => c.posa.punto(new Vector3(),osso))
    if (prima) for (let i=0; i<4; i++) {
      const velocita = punti[i].distanceTo(prima[i])*hz
      if (i<2) mano = Math.max(mano, velocita)
      else gomito = Math.max(gomito, velocita)
    }
    prima = punti
    vel = u
    if (p.m.stringe > .99) break
  }
  assert(p.m.st === 2 && p.m.stringe > .99 && Math.hypot(c.x-4.03,c.z-1.75)<.06)
  assert(Math.abs(piena-2.7)<1e-6)
  if (via) partenze++
  if (freno) arresti++
}
console.log({partenze,arresti,accelerazione,ultimi,gomito,mano})
assert.equal(partenze,12)
assert.equal(arresti,12)
assert(accelerazione < 7.01 && ultimi < .071)
assert(gomito < 8 && mano < 8)
