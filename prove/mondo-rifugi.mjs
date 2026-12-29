import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { caricaCorpi } from '../src/persone-corpo.js'
import { vesti } from '../src/persone-guardaroba.js'
import { Posa } from '../src/persone-ossa.js'
import { Corpo, AZIONI } from '../src/movimenti.js'
import { turno } from '../src/gesti-vivi.js'

const rete = globalThis.fetch
try {
  globalThis.fetch = async f => new Response(await readFile('public' + f))
  await caricaCorpi()
} finally { globalThis.fetch = rete }

// Due posti speculari con identico respiro e identici gesti. Isola la
// rotazione verso il centro dalle oscillazioni spontanee della persona.
function misura(hz, seme, u, v, d) {
  const spec = vesti('sciatrice', seme)
  const c = new Corpo(new Posa(spec.forma, spec.scala), seme)
  c.suolo = () => 0
  c.x = u
  c.z = v * (d - .02)
  c.giro = v > 0 ? Math.PI : 0
  const m = { fa:'parla', bicchiere:-1, quota:.472, tavolo:.783,
    panca:{u,v,d}, centro:{x:0,y:1.25,z:0} }
  // I turni non durano più tutti uguale: si parte da quando questa persona prende la parola.
  let inizio = 60
  const parte = Math.ceil(turno(inizio, c.s, .09))
  while (turno(inizio, c.s, .09) < parte) inizio += 1/240
  let piedi, deriva = 0, somma = 0, n = 0, velocita = 0, prima
  for (let i = -hz; i <= 7*hz; i++) {
    AZIONI.siede(c, inizio + i/hz, m)
    c.quadro(1/hz, -1)
    const punto = osso => c.posa.punto({}, osso)
    const l = punto('L_UpperArm'), r = punto('R_UpperArm')
    const angolo = Math.atan2(v*(l.z-r.z), -v*(l.x-r.x))*180/Math.PI
    if (i >= 0) {
      velocita = Math.max(velocita, Math.abs(angolo-prima)*hz)
      const ora = [punto('L_Foot'), punto('R_Foot')]
      piedi ??= ora
      ora.forEach(({x,y,z},j) => {
        const p = piedi[j]
        deriva = Math.max(deriva, Math.hypot(x-p.x,y-p.y,z-p.z))
      })
    }
    if (i >= 2*hz && i <= 4*hz) { somma += angolo; n++ }
    prima = angolo
  }
  return { angolo:somma/n, deriva, velocita }
}

let minimo = Infinity, massimo = 0, mm = 0, picco = 0
for (const hz of [30,60]) for (const [v,d,seme] of [[1,.78,8],[-1,.55,5]]) {
  const a = misura(hz,seme,.5,v,d), b = misura(hz,seme,-.5,v,d)
  const torsione = v*(a.angolo-b.angolo)/2
  minimo = Math.min(minimo,torsione)
  massimo = Math.max(massimo,torsione)
  mm = Math.max(mm,1000*a.deriva,1000*b.deriva)
  picco = Math.max(picco,a.velocita,b.velocita)
}
console.log({minimo, massimo, mm, picco})
assert.ok(mm < 1, 'caviglie in movimento')
assert.ok(picco < 90, 'scatto delle spalle')
assert.ok(minimo > 6 && massimo < 18, 'torsione delle spalle verso il centro')
