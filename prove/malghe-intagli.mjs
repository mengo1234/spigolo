// node prove/malghe-intagli.mjs
// Controlli nelle coordinate locali della singola insegna. Non serve WebGL.
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { Cantiere, materiali } from '../src/edile.js'
import { abeteWald, fioriKalcher, genziana, tavolaWasser } from '../src/malghe-intagli.js'
import { costruisci } from '../src/officina-case.js'

const M = materiali(), a = new Vector3(), b = new Vector3(), c = new Vector3()
function rilievo(fai, misura) {
  const C = new Cantiere()
  fai(C)
  const { maglie, commesse } = C.chiudi()
  assert.equal(commesse.length, 0)
  assert.equal(maglie.length, 1)
  const [{ v, g }] = maglie
  assert.equal(g, 1)
  assert.ok(v.every(Number.isFinite) && v.length)
  for (let i = 0; i < v.length; i += 39) {
    a.fromArray(v, i)
    b.fromArray(v, i + 13)
    c.fromArray(v, i + 26)
    for (const p of [a, b, c]) misura(p)
    assert.ok(b.sub(a).cross(c.sub(a)).lengthSq() > 1e-14)
  }
  return v.length / 39
}

for (const w of [2.7, 3.6]) {
  const lati = new Set()
  rilievo(C => fioriKalcher(C, M, w, 0, 0, 0), ({ x, y, z }) => {
    lati.add(Math.sign(x))
    // Lettere entro il 69% della larghezza, fiori nel legno ai lati.
    assert.ok(Math.abs(x) > 0.345 * w && Math.abs(x) < 0.45 * w)
    assert.ok(Math.abs(y) < 0.045 * w && z >= 0)
  })
  assert.equal(lati.size, 2)
}
let punta = 0, radice = Infinity, sommo = 0, chioma = Infinity
const pino = rilievo(C => abeteWald(C, M, 0), ({ x, y, z }) => {
  assert.ok(x > 0.8 && x < 1.83 && z >= 0 && z < 0.085)
  if (y < 3.13) assert.ok(x > 1.16)
  if (Math.abs(x - 1.28) < 0.06) {
    if (Math.abs(z - 0.024) < 1e-5) sommo = Math.max(sommo, y)
    if (z > 0.027) chioma = Math.min(chioma, y)
  }
  punta = Math.max(punta, y)
  radice = Math.min(radice, y)
})
assert.ok(punta > 4.4 && radice < 2.64 && radice > 2.58)
assert.ok(sommo > chioma, 'il tronco si deve innestare sotto la chioma')
const fiore = rilievo(C => genziana(C, M, 0, 0), ({ x, y, z }) => {
  assert.ok(Math.abs(x) < 0.31 && Math.abs(y) < 0.65 && z >= 0)
})
const { terra, scolpite } = costruisci({ tipo: 'rifugio', nome: 'Enzianhütte' })
// Casa girata come nel satellite: la porta sotto le lettere guarda a ponente, l'altra è quella dell'annesso.
assert.equal(terra.soglie.length, 2)
terra.soglie[0].forEach((q, k) => assert.ok(Math.abs(q - [-8.143, -0.302, -0.959, 0.284, 0.575][k]) < 1e-3))
assert.deepEqual(terra.muri.slice(0, 2).map(({ x, z, w, d, g }) => [x, z, w, d, g].map(q => +q.toFixed(2))),
  [[-4.46, -3.01, 4.3, 6.45, 0.29], [-10.95, -4.68, 3.1, 1.45, -1.28]])
assert.ok(terra.muri.slice(2).every(q => q.y === -6)) // il ventaglio non riporta neve oltre il ciglio
const [nome, w, matrice, o] = scolpite[0]
assert.equal(nome, 'ENZIANHÜTTE')
assert.equal(o.sotto, '2.000 M')
assert.ok(matrice[13] + w * o.alto / 2 < 3.98 - 0.32) // sotto la genziana
assert.ok(matrice[13] - w * o.alto / 2 > 2.72) // sopra la porta

const tabella = new Cantiere()
tavolaWasser(tabella, M)
const dati = tabella.chiudi()
const [[nomeTavola, lunghezza, posa]] = dati.scolpite
assert.equal(nomeTavola, 'Wasserfalleralm')
assert.ok(lunghezza * 0.93 / 2 < 1.59 - 0.029) // non tocca le viti
let alto = 0, basso = Infinity
for (const { v } of dati.maglie) {
  assert.ok(v.every(Number.isFinite))
  for (let j = 0; j < v.length; j += 13) {
    alto = Math.max(alto, v[j + 1])
    basso = Math.min(basso, v[j + 1])
  }
}
// La tavola da sola resta tutta dietro al piano delle lettere, e le lettere sporgono davvero da lì: niente le copre.
const nuda = new Cantiere(); nuda.scritta = () => {}
tavolaWasser(nuda, M)
const davanti = (D) => { let m = -Infinity; for (const { v } of D.maglie) for (let j = 0; j < v.length; j += 13) if (Math.abs(v[j]) < 1.53) m = Math.max(m, v[j + 2]); return m }
assert.ok(davanti(nuda.chiudi()) < posa[14])
assert.ok(davanti(dati) > posa[14] + 0.001) // incise: escono di un millimetro e mezzo
assert.ok(alto < 4.2 && basso > 3.4) // fra cassetta dei fiori e tavolato
console.log('Rilievi integri. Abete', pino, 'triangoli, genziana', fiore, 'triangoli. Insegna tra le finestre, muri e soglia invariati.')
