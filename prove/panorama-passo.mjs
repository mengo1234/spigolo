// La faccia scritta deve stare davanti al legno. Un raggio per vetro e
// nove per iscrizione, anche ai margini e sugli angoli di ogni scritta.
import assert from 'node:assert/strict'
import { Vector3, Matrix4, Ray } from 'three'
import { Cantiere, materiali } from '../src/edile.js'
import { frontePanorama, segnaleGiovo } from '../src/panorama-passo.js'
import { costruisci } from '../src/officina-case.js'

const a = new Vector3(), b = new Vector3(), c = new Vector3(), u = new Vector3(), v = new Vector3()
function triangoli(maglie, controlla) {
  for (const { v: dati } of maglie) {
    assert.ok(dati.every(Number.isFinite))
    // Attributi del Cantiere, 13 numeri per vertice.
    assert.equal(dati.length % 39, 0)
    for (let i = 0; i < dati.length; i += 39) {
      a.fromArray(dati, i)
      b.fromArray(dati, i + 13)
      c.fromArray(dati, i + 26)
      controlla(i)
    }
  }
}

const M = materiali()
for (const modulo of [frontePanorama, segnaleGiovo]) {
  const lavoro = new Cantiere()
  modulo(lavoro, M, M.miele)
  triangoli(lavoro.chiudi().maglie, i => {
    const area = u.subVectors(b, a).cross(v.subVectors(c, a)).length() / 2
    assert.ok(area > 1e-10, 'Triangolo degenere ' + i)
  })
}

const d = costruisci({ tipo: 'rifugio', nome: 'Panorama-Hütte' })
const raggi = []
function misura(nome, m, x, y, z, atteso) {
  const origine = new Vector3(x, y, z).applyMatrix4(m)
  const direzione = new Vector3(0, 0, -1).transformDirection(m)
  raggi.push({ nome, r: new Ray(origine, direzione), distanza: Infinity, atteso })
}
assert.equal(d.cartelli.length, 6)
for (const [testo, w, mat, opt] of d.cartelli) {
  const m = new Matrix4().fromArray(mat)
  const spessore = mat[12] < -5 ? .015 : .0095
  for (const tx of [-.445, 0, .445]) for (const ty of [-.34, 0, .34])
    misura(testo, m, tx * w, ty * opt.alto * w, 1.3, 1.3 + spessore)
}
const muro = new Matrix4().makeRotationY(-.33).setPosition(.4, 0, -1.6)
for (const x of [-.56, 1.49]) for (const dx of [-.36, -.125, .125, .36]) for (const y of [1.435, 1.96])
  misura('Vetro ' + x, muro, x + dx, y, 6.1, 1.44)
triangoli(d.maglie, () => {
  for (const q of raggi) if (q.r.intersectTriangle(a, b, c, true, v))
    q.distanza = Math.min(q.distanza, v.distanceTo(q.r.origin))
})
for (const { nome, distanza, atteso } of raggi)
  assert.ok(Math.abs(distanza - atteso) < 1e-4, [nome, distanza, atteso].join(' '))
console.log(raggi.length, 'raggi sulle sei iscrizioni e sui sedici vetri')
