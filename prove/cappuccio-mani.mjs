// Le mani che tirano su il cappuccio tengono davvero l'orlo, e non scattano: node prove/cappuccio-mani.mjs
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as K from '../src/persone-corpo.js'
import { Posa } from '../src/persone-ossa.js'
import { Corpo, liscio } from '../src/movimenti.js'
import { vesti } from '../src/persone-guardaroba.js'
import { gestoCappuccio, DURA, segue } from '../src/al-riparo.js'
import { orlo } from '../src/cappuccio-su.js'
globalThis.fetch = async (f) => new Response(await readFile('public' + f)); await K.carica()
const P = { x: 0, y: 0, z: 0 }, O = { x: 0, y: 0, z: 0 }, H = { x: 0, y: 0, z: 0 }; let peggio = 0, salto = 0, scatto = 0
for (const [tipo, seme, testa] of [['sciatore', 0, 0], ['sciatore', 3, 1], ['sciatrice', 9, 0], ['piumino', 17, 0]]) for (const giu of [false, true]) {
  const spec = vesti(tipo, seme, {}), forma = tipo === 'piumino' ? 'piumino' : 'guscio', c = new Corpo(new Posa(spec.forma, spec.scala), seme, .6); c.suolo = () => 0; const base = Float64Array.from(c.T); for (let i = 0; i < 90; i++) c.quadro(1 / 60, 0)
  const dura = (giu ? DURA.giu : DURA.cappuccio) * 60, riga = [], prima = [null, null], T0 = Float64Array.from(c.T); let lontana = 0, su = giu ? 1 : 0
  for (let n = 0; n <= dura + 30; n++) { const f = Math.min(1, n / dura); c.T.set(T0); if (n <= dura) gestoCappuccio(c, f, [true, true], giu, forma, testa); c.quadro(1 / 60, 0)
    const era = su; su = segue(c, su, f, giu, 1 / 60, [true, true], forma, testa); scatto = Math.max(scatto, Math.abs(su - era)); const wt = liscio(.05, .7, su), P_ = c.posa, D = []
    for (const i of [0, 1]) { const l = i ? 'R' : 'L', p = orlo(forma, su, i ? .20 : .78, testa); P_.punto(O, 'Spine2', ...[0, 1, 2].map((a) => p[a] - P_.r[K.INDICE.Spine2 * 3 + a])); P_.punto(H, 'Head', ...[0, 1, 2].map((a) => p[a] - P_.r[K.INDICE.Head * 3 + a])); for (const a of 'xyz') O[a] += (H[a] - O[a]) * wt
      // dove stringono: a metà fra le punte di pollice e medio e la loro base
      let d = 9; for (const q of ['Finger1', 'Finger2', 'Finger21', 'Finger0', 'Finger01']) { P_.punto(P, `${l}_${q}`); d = Math.min(d, Math.hypot(P.x - O.x, P.y - O.y, P.z - O.z)) } D.push(d); P_.punto(P, `${l}_Hand`); if (prima[i]) salto = Math.max(salto, Math.hypot(P.x - prima[i][0], P.y - prima[i][1], P.z - prima[i][2])); prima[i] = [P.x, P.y, P.z] }
    if (su > .02 && su < .70) lontana = Math.max(lontana, ...D); if (process.env.PARLA && n % 8 === 0) riga.push(f.toFixed(2) + ':' + D.map((d) => (d * 100).toFixed(0)).join('/')) }
  assert.equal(su, giu ? 0 : 1, 'il cappuccio non arriva in fondo'); peggio = Math.max(peggio, lontana); console.log(tipo, seme, giu ? 'giù' : 'su', 'mano–orlo al massimo cm', (lontana * 100).toFixed(1), riga.join(' '))
}
console.log('peggio cm', (peggio * 100).toFixed(1), 'passo più lungo della mano in un quadro cm', (salto * 100).toFixed(1), 'salita più svelta in un quadro', scatto.toFixed(3))
assert(peggio < .05, 'la mano non tiene la stoffa'); assert(salto < .06, 'la mano scatta'); assert(scatto < .045, 'la stoffa scatta')
