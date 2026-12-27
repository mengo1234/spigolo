// node prove/malghe.mjs — geometria della fabbrica prima della compattazione.
import assert from 'node:assert/strict'
import { Ray, Vector3 } from 'three'
import { costruisci, rifinisci } from '../src/officina-case.js'
import { Cantiere, materiali } from '../src/edile.js'
import { bancoSaxner, verandaSaxner } from '../src/malghe-veranda.js'
import { STRATI } from '../src/disegni-misure.js'
import { porticoMidls } from '../src/malghe-portico.js'
import { portaleBelvedere } from '../src/malghe-belvedere.js'

const A = new Vector3(), B = new Vector3(), C = new Vector3()
function triangoli(maglie, prova) {
  for (const { v, tipo, g } of maglie) for (let i = 0; i < v.length; i += 39) {
    A.fromArray(v, i); B.fromArray(v, i + 13); C.fromArray(v, i + 26)
    prova(A, B, C, tipo, g)
  }
}
function pezzo(fai) {
  const c = new Cantiere()
  fai(c, materiali())
  const { maglie } = c.chiudi()
  const v = new Vector3(), u = new Vector3()
  for (const m of maglie) assert.ok(m.v.every(Number.isFinite), 'numeri guasti in ' + m.tipo)
  triangoli(maglie, (a, b, c) => {
    if (a.distanceTo(b) < 1e-5 || b.distanceTo(c) < 1e-5 || c.distanceTo(a) < 1e-5) return // la punta di una calotta di neve: non si vede, basta che i numeri siano buoni
    const area = v.subVectors(b, a).cross(u.subVectors(c, a)).length() / 2
    assert.ok(area > 1e-10, 'triangolo degenere a ' + a.toArray())
  })
  return maglie
}
function quote(maglie, x, z, tipo, g) {
  const r = new Ray(new Vector3(x, 0, z), new Vector3(0, 1, 0)), p = new Vector3(), ys = []
  triangoli(maglie, (a, b, c, t, gruppo) => {
    if ((!tipo || t === tipo) && (g === undefined || g === gruppo) && r.intersectTriangle(a, b, c, false, p)) ys.push(p.y)
  })
  return ys.sort((a, b) => a - b)
}

const portico = pezzo(porticoMidls)
for (const x of [3 - 0.92, 3 + 0.92]) {
  const appoggi = quote(portico, x, 2.225, 'muratura', 0)
  assert.ok(Math.abs(appoggi[0] - 0.8) < 0.005, 'base sul tavolato')
  assert.ok(appoggi.some(y => Math.abs(y - 2.894) < 0.001), 'palo fino alla trave')
}
let minimo = Infinity
for (const z of [0.07, 0.35, 0.59, 1.7, 2.21, 2.48]) for (const x of [2.54, 2.78, 3, 3.2, 3.46]) {
  const [primo] = quote(portico, x, z)
  assert.ok(primo > 2.86 && primo < 3.5, 'tetto continuo e luce di passaggio a ' + [x, z, primo])
  minimo = Math.min(minimo, primo - 0.8)
}
const veranda = pezzo(verandaSaxner)
for (let i = 0; i < 12; i++) {
  const z = 2.95 * ((i + 0.5) / 6 - 1)
  for (const x of [-2.49, 0.22, 2.47]) {
    const vetri = quote(veranda, x, z, 'lastra')
    assert.equal(vetri.length, 2, 'vetro visibile da entrambi i lati')
    assert.ok(vetri.every(y => Math.abs(y - (3.166 - 0.073 * x)) < 0.001), 'falda in discesa verso il fianco')
  }
}
for (const x of [-2.55, -0.85, 0.85, 2.55]) for (const z of [-2.95, 2.95]) {
  const giunti = quote(veranda, x + 0.008, z + 0.006, 'muratura', 0)
  assert.ok(giunti.some(y => Math.abs(y - (3.12 - 0.073 * x)) < 0.001), 'montante a contatto col tetto')
}
console.log('Passaggio minimo', minimo.toFixed(3), 'm, 12 campi vetrati, 8 appoggi verificati.')

// Il boccale e le due birre alte appoggiano sul larice. Il terzo
// bicchiere è un calice col gambo e il piede di vetro trasparente.
const chiosco = pezzo(bancoSaxner)
for (const [x, z, calice] of [[-0.897, 1.747], [-0.306, 1.71], [0.311, 1.796, true], [0.911, 1.74]]) {
  const piano = quote(chiosco, x, z, 'muratura', 0).at(-1)
  let base = Infinity, schiuma = 0, piede = Infinity
  for (const { v, tipo } of chiosco) for (let i = 0; i < v.length; i += 13) {
    if (Math.hypot(v[i] - x, v[i + 2] - z) > 0.058) continue
    if (tipo === 'lastra') piede = Math.min(piede, v[i + 1])
    if (v[i + 12] === STRATI.bevanda) base = Math.min(base, v[i + 1])
    if (v[i + 12] === STRATI.schiuma) schiuma = Math.max(schiuma, v[i + 1])
  }
  if (calice) assert.ok(Math.abs(piede - piano) < 0.002 && Math.abs(base - piede - 0.085) < 0.001, 'appoggio calice')
  else assert.ok(Math.abs(base - piano) < 0.001 && schiuma > base + 0.1, 'appoggio bicchiere a ' + x)
}

const portale = pezzo(portaleBelvedere)
for (const x of [-1.62, 0, 1.62]) {
  for (const z of [-0.541, -0.07, 0.41, 0.77])
    assert.ok(quote(portale, x, z).some(y => Math.abs(y - 4.52) < 0.001), 'tetto continuo sopra la soglia')
  let quota = 0.096
  for (const z of [0.89, 0.531, 0.172]) {
    const alzata = quote(portale, x, z, 'muratura', 0).filter(y => y < 1).at(-1)
    assert.ok(Math.abs(alzata - quota - 0.159) < 0.001, 'alzata irregolare a ' + [x, z, alzata])
    quota = alzata
  }
}
const edel = costruisci({ tipo: 'rifugio', nome: 'Edelweisshütte' })
for (const [x, z] of [[-7.75, 2.35], [-3.85, -0.75], [0.1, -4.05], [4.1, -4.85]]) {
  const ys = quote(edel.maglie, x, z)
  assert.ok(ys.some(y => Math.abs(y - 0.57) < 0.01) && ys.some(y => Math.abs(y - 4.05) < 0.01) && ys.some(y => Math.abs(y - 4.55) < 0.02), 'colonna fra terrazza e ponte a ' + [x, z])
}
for (const [x, z] of [[-13.5, 0], [-7.5, 2.5], [0, -4], [7, -5.2], [12, -7]])
  assert.ok(quote(edel.maglie, x, z, 'muratura').some(y => Math.abs(y - 4.55) < 0.02), 'tavolato del ponte a ' + [x, z])

for (const [nome, ospiti, attrezzi, impronte, soglia] of [
  ['Midls Kostn', 13, 9, 4, [3.6, 8.5]],
  ['Saxnerhütte', 31, 19, 5, [-2.6, -0.56]],
  ['Edelweisshütte', 43, 13, 11, [-10.9, 2]],
]) {
  const d = costruisci({ tipo: 'rifugio', nome })
  assert.equal(d.gente.length, ospiti)
  assert.equal(d.attrezzi.length, attrezzi)
  assert.equal(d.terra.muri.length, impronte)
  if (soglia.length) assert.ok(soglia.every((q, i) => Math.abs(d.terra.soglie[0][i] - q) < 1e-4))
  else assert.equal(d.terra.soglie.length, 0)
  assert.ok(d.maglie.every(m => m.v.length % 39 === 0 && m.v.every(Number.isFinite)))
  const n = [0, 1, 2].map(g => d.maglie.reduce((tot, m) => tot + (m.g === g ? m.v.length / 39 : 0), 0))
  console.log(nome, n.join(' + '), 'triangoli,', d.maglie.length, 'maglie,', d.commesse.length, 'commesse')
  if (process.argv.includes('--dettaglio')) {
    const { pezzi } = await import('../src/pezzi.js')
    const { maglie, vol } = rifinisci(d)
    const celle = pezzi(d.commesse, vol.cielo, { x0: 0, z0: 0, P: 1, nx: 1, nz: 1, h: [0.095] })
    assert.ok(celle.every(m => m.p.every(Number.isFinite) && m.u.every(Number.isFinite)))
    const conta = mm => mm.reduce((a, m) => a + m.i.length / 3, 0)
    console.log('Fabbrica', maglie.length, 'maglie,', conta(maglie), 'triangoli +', conta(celle), 'in', celle.length, 'celle')
  }
}
