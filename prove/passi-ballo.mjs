// Un giro di strofa e ritornello. Misura il piede sullo scheletro dopo le molle e la cinematica inversa.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { caricaCorpi } from '../src/persone-corpo.js'
import { vesti } from '../src/persone-guardaroba.js'
import { Posa } from '../src/persone-ossa.js'
import { Corpo, AZIONI, B } from '../src/movimenti.js'
import { eHey, eCoro } from '../src/persone.js'
import { BPM } from '../src/schlager.js'

const rete = globalThis.fetch
try {
  globalThis.fetch = async f => new Response(await readFile('public' + f))
  await caricaCorpi()
} finally { globalThis.fetch = rete }

const distanza = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)
for (const hz of [60, 30, 20, 10, 5, 'variabile']) {
  const inizi = new Set()
  let deriva = 0, errore = 0, passi = 0, sollevati = 0, sulTavolo = 0, salti = 0
  for (const [tipo, seme, energia, sul] of [['sciatrice', 2, .38, false], ['tirolese', 17, .81, false], ['leopardo', 81, .7, false], ['anni80', 11, .85, true]]) {
    const d = vesti(tipo, seme), c = new Corpo(new Posa(d.forma, d.scala), seme, energia)
    Object.assign(c, { x: 2, y: sul ? .783 : 0, z: -1.3, giro: 1.2 })
    const appoggio = [null, null], m = { bicchiere: sul ? 1 : -1, sul }
    let impronta = '', contatti = 0
    for (let j = 0, t = 0; t < 65 * 60 / BPM; j++) {
      const frequenza = hz === 'variabile' ? [60, 5, 20, 30, 10][Math.floor(j / 7) % 5] : hz
      const b = t * BPM / 60, dt = Math.min(.12, 1 / frequenza)
      m.b = b; m.hey = eHey(b); m.coro = eCoro(b)
      c.fermi = false; c.punte = 0
      if (c.giroVoluto !== undefined) {
        const q = c.giroVoluto - c.giro
        c.giro += Math.atan2(Math.sin(q), Math.cos(q)) * Math.min(1, dt * 5)
      }
      AZIONI.balla(c, t, m)
      c.quadro(dt, -1)
      assert(c.posa.P.every(Number.isFinite) && c.posa.R.every(Number.isFinite))
      if (sul) {
        assert.equal(c.giroVoluto, undefined)
        assert.equal(c.aria, 0)
        assert(Math.abs(c.T[B.R] + .30) < .001 && Math.abs(c.T[B.R + 12] - .62) < .001)
      }
      if (c.aria) salti++
      let n = 0
      for (let i = 0; i < 2; i++) {
        const f = c.piedi[i]
        if (sul) sulTavolo = Math.max(sulTavolo, Math.hypot(c.x - f.x, c.z - f.z))
        if (c.aria || f.t < 1) {
          if (f.t < 1 && appoggio[i]) impronta += i
          appoggio[i] = null
          continue
        }
        n++
        const p = c.posa.punto({}, i ? 'R_Foot' : 'L_Foot', 0, -c.posa.L.caviglia, 0)
        if (appoggio[i]) deriva = Math.max(deriva, distanza(appoggio[i], p))
        else if (j && !m.hey) {
          passi++; contatti++
          errore = Math.max(errore, Math.abs(b - Math.round(b)))
        }
        appoggio[i] ??= p
      }
      if (!n && !c.aria) sollevati++
      t += 1 / frequenza
    }
    inizi.add(impronta.slice(0, 10))
    assert(contatti > 40)
  }
  console.log(hz + ' Hz', { passi, salti, sollevati, deriva, errore, sulTavolo })
  assert(salti > 0 && inizi.size >= 2)
  assert.equal(sollevati, 0)
  assert(sulTavolo < .23)
  assert(deriva < .003)
  const minimo = hz === 'variabile' ? 5 : hz
  assert(errore < .10 + BPM / (120 * minimo) + .01)
}
