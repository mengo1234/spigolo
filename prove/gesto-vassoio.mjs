// Controllo sullo scheletro vero con svolte e soste della cameriera di terrazza.js.
import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { Matrix4, Vector3 } from 'three'
import { caricaCorpi } from '../src/persone-corpo.js'
import { vesti } from '../src/persone-guardaroba.js'
import { Posa } from '../src/persone-ossa.js'
import { Corpo, AZIONI } from '../src/movimenti.js'
import { FORME } from '../src/persone-cose.js'
import { Persone, Via } from '../src/persone.js'

const rete = globalThis.fetch
try {
  globalThis.fetch = async f => new Response(await readFile('public' + f))
  await caricaCorpi()
} finally { globalThis.fetch = rete }

// La faccia superiore del vassoio e il fondo di ogni bicchiere sono sullo stesso piano.
const pezzi = FORME.vassoio().map(([g]) => { g.computeBoundingBox(); return g.boundingBox })
const scarto = pezzi.slice(2).filter((_, i) => i % 3 === 0).map(g => g.min.z - pezzi[0].max.z)
console.log('Scarto sul piano in mm', scarto.map(z => Math.round(z * 1000)))
assert(scarto.length === 5 && scarto.every(z => Math.abs(z) < 1e-6))
const vassoio = new Matrix4(), scena = Object.assign(Object.create(Persone.prototype), {
  Q: { cose: 14, casco: 8 },
  cose: { metti(h, M) { vassoio.copy(M) } }
})
const gradi = 180 / Math.PI
const caso = Math.random
Math.random = () => .5 // stessa durata delle due soste per ogni frequenza
function verifica(hz) {
  const dt = Math.min(.12, 1 / hz)
  let polso = 0, inclinazione = 0, appoggio = 0, punta = -Infinity, massima = 0, soste = 0, svolte = 0
  for (const [tipo, seme] of [['cameriera', 12], ['cameriere', 39]]) {
    const d = vesti(tipo, seme), c = new Corpo(new Posa(d.forma, d.scala), seme)
    const via = new Via([[-3.80, -2.9], [-3.80, 2.6], [-3.75, 5.4], [-3.05, 5.4], [-3.05, 2.6], [-3.62, 2.2], [-3.62, -2.9]])
    const p = {
      corpo: c, seme, dist: 1, m: { bicchiere: -1 }, t: 0, s: 0, fermo: 0,
      d: { via, v: .85, soste: [[8.2, 3], [16, 4]] },
      gruppo: { G: { matrixWorld: new Matrix4() }, eroe: { x: 100, z: 100 } },
      rif: { stato: 'festa' }, cose: [{ lato: 'L', tipo: 'vassoio', h: { v: {} } }]
    }
    const da = {}; via.a(0, da); Object.assign(c, { x: da.x, z: da.z, giro: da.g, suolo: () => 0 })
    const mano = new Vector3(), gomito = new Vector3(), dita = new Vector3(), su = new Vector3()
    const posto = new Vector3(), prima = new Vector3()
    for (let j = 0; j * dt < 96; j++) {
      const giro = c.giro
      p.t += 1 / hz
      scena.cammina(p, dt)
      AZIONI.vassoio(c, p.t, p.m)
      c.quadro(dt, -1)
      scena.posaCose(p, dt)
      if (p.fermo > 0) soste++
      if (Math.abs(c.giro - giro) > dt) svolte++
      assert(c.posa.P.every(Number.isFinite) && c.posa.R.every(Number.isFinite))
      c.posa.punto(mano, 'L_Hand')
      c.posa.punto(gomito, 'L_Forearm')
      su.setFromMatrixColumn(vassoio, 2).normalize()
      dita.setFromMatrixColumn(vassoio, 0).normalize()
      posto.setFromMatrixPosition(vassoio)
      polso = Math.max(polso, dita.angleTo(gomito.subVectors(mano, gomito)) * gradi)
      inclinazione = Math.max(inclinazione, Math.acos(Math.min(1, su.y)) * gradi)
      appoggio = Math.max(appoggio, mano.addScaledVector(dita, .10 * c.k).addScaledVector(su, .030 * c.k).distanceTo(posto))
      for (let f = 0; f < 5; f++) for (const falange of ['', '1', '2']) {
        c.posa.punto(mano, 'L_Finger' + f + falange)
        punta = Math.max(punta, mano.sub(posto).dot(su) / c.k + .008)
      }
      if (j) massima = Math.max(massima, posto.distanceTo(prima) / dt)
      prima.copy(posto)
    }
  }
  console.log(hz + ' Hz', { polso, inclinazione, appoggio, punta, massima, soste, svolte })
  assert(soste > 0 && svolte > 0)
  assert(polso < 82)
  assert(inclinazione < 1.6)
  assert(appoggio < .00001)
  assert(punta < 0)
  assert(massima < 3)
}
try {
  for (const hz of [60, 20, 5]) verifica(hz)
} finally { Math.random = caso }
