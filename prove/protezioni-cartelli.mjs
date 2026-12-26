// node prove/protezioni-cartelli.mjs — geometria dei cartelli reali, senza server o browser.
import assert from 'node:assert/strict'
import { Ray, Vector3, Scene } from 'three'
import { Banco } from '../src/banco.js'
import { provaCartello, piantaCartelli, bollo, avviso, cartellone, AVVISI, COLORI } from '../src/cartelli.js'
import { SOSTANZE, STAMPA, TINTA, SUOLO } from '../src/sostanze.js'

// La tela ha le dimensioni dell'atlante di gioco. Il test misura le UV, non il testo.
const tela = new Proxy({}, { get: () => () => tela })
globalThis.document = { createElement: () => ({ getContext: () => tela }) }

const a = new Vector3(), b = new Vector3(), c = new Vector3(), p = new Vector3()
function modello(nome, grado, max) {
  const B = new Banco(grado)
  for (const _ of provaCartello(B, nome)) {}
  assert.equal(B.pila.length, 0)
  assert(B.tri3 <= max, nome + ' supera il limite di triangoli')
  const g = B.forma(), ind = g.index.array, { position, grana, uv } = g.attributes
  for (const { array } of Object.values(g.attributes)) assert(array.every(Number.isFinite))
  assert(ind.every(i => i < position.count))
  const stampa = new Set()
  let pelle = 0
  for (let i = 0; i < position.count; i++) {
    const m = grana.getZ(i) % 16, segni = grana.getZ(i) >> 4
    if (segni & STAMPA) stampa.add(uv.getX(i))
    if (m === SOSTANZE.materasso) {
      pelle++
      assert.equal(!!(segni & TINTA), nome === 'bollo', 'tinta della pista')
    }
    const aderisce = m === SOSTANZE.materasso || m === SOSTANZE.tessuto ||
      (position.getY(i) < 1.8 && (m === SOSTANZE.neve || m === SOSTANZE.gomma))
    if (nome === 'cartellone' && aderisce) assert(segni & SUOLO, 'supporto fuori dal pendio')
  }
  assert(pelle > 0)
  if (nome !== 'led') assert(stampa.size > 1, nome + ' senza pellicola stampata')
  console.log(nome, grado, B.tri3, 'triangoli')
  return (origine, direzione, fino = Infinity) => {
    const r = new Ray(new Vector3(...origine), new Vector3(...direzione))
    let primo = null
    for (let k = 0; k < ind.length; k += 3) {
      a.fromBufferAttribute(position, ind[k])
      b.fromBufferAttribute(position, ind[k + 1])
      c.fromBufferAttribute(position, ind[k + 2])
      if (r.intersectTriangle(a, b, c, false, p)) {
        const d = p.distanceTo(r.origin)
        if (d < fino) {
          fino = d
          primo = { p: p.clone(), m: grana.getZ(ind[k]) % 16, segni: grana.getZ(ind[k]) >> 4 }
        }
      }
    }
    return primo
  }
}

const pali = [
  { nome: 'avviso', r: 0.028, alto: 1.1, lato: 0.098, guide: [1.50, 1.87, 2.18], max: [300, 1468, 4600] },
  { nome: 'bollo', r: 0.03, alto: 1.45, lato: 0.1, guide: [1.965, 2.38, 2.72], max: [326, 1402, 4950] },
  { nome: 'cartellone', r: 0.057, alto: 1.7, lato: 0.17, guide: [2.59, 2.95, 3.31], max: [476, 2800, 9200] },
  { nome: 'led', r: 0.09, alto: 1.7, lato: 0.2, guide: [], max: [380, 1000, 2850] }
]
for (const { nome, r, alto, lato, guide, max } of pali) for (const grado of [0, 1, 2]) {
  const colpisci = modello(nome, grado, max[grado]), quadro = nome === 'led', z = quadro ? -0.16 : 0
  const doppio = nome === 'cartellone'
  for (const x of doppio ? [-1.78, 1.78] : [0]) {
    // Gli spazi vuoti fra tubo e fodera si vedono guardando in verticale.
    for (let i = 0; i < 32; i++) {
      const t = i * Math.PI / 16, dx = Math.sin(t), dz = Math.cos(t)
      const d = r * 1.03 / (quadro ? Math.max(Math.abs(dx), Math.abs(dz)) : 1)
      const contatto = colpisci([x + dx * d, alto + 0.13, z + dz * d], [0, -1, 0], 0.17)
      assert.equal(contatto?.m, grado ? SOSTANZE.neve : SOSTANZE.materasso, nome + ' apertura al collo ' + i)
    }
    if (!grado) continue
    for (const h of [0.22 * alto, 0.78 * alto]) {
      const nastro = colpisci([x, h, z + 0.4], [0, 0, -1])
      assert.equal(nastro?.m, SOSTANZE.tessuto)
      const bordo = colpisci([x, h + 0.062, z + 0.4], [0, 0, -1])
      assert.equal(bordo?.m, SOSTANZE.materasso)
      assert(Math.abs(bordo.p.z - z - lato) < 0.018)
      if (grado === 2) {
        const fibbia = colpisci([x - 0.029, h, z - lato - 0.04], [0, 0, 1], 0.05)
        assert.equal(fibbia?.m, SOSTANZE.zinco)
        assert.equal(!!(fibbia.segni & SUOLO), doppio)
      }
    }
    for (const y of guide) {
      // La guida deve arrivare al collare. Verifica le due alette oltre il tubo.
      for (const l of [-1, 1]) {
        const retro = colpisci([x + l * (r + 0.047), y, -0.13], [0, 0, 1])
        assert.equal(retro?.m, SOSTANZE.zinco)
        assert(Math.abs(retro.p.z - r - 0.003) < 0.0001)
        const staffa = colpisci([x + l * (r + 0.012), y + 0.065, (0.019 + retro.p.z) / 2], [0, -1, 0], 0.06)
        assert.equal(staffa?.m, SOSTANZE.zinco, 'fascetta sospesa')
      }
    }
  }
}

// Verifica anche le serie che usa il mondo aperto su una pista con pendenza trasversale.
const altezza = (x, z) => 0.18 * x - 0.23 * z
const { posti, avvisa } = piantaCartelli({
  scena: new Scene(), altezza, impianti: [], vicina: () => ({ margine: -2 }),
  libero: () => true, occupato: () => false,
  piste: [{ n: 'Enzian I', r: '11', c: 'rossa', w: 40, p: [[0, 0], [8, 320]] }]
})
for (const [k, tipo] of Object.keys(AVVISI).entries()) avvisa(tipo, 100, 25 * k, 0)
assert.equal(new Set(posti.avviso.map(q => q.es.stampa)).size, Object.keys(AVVISI).length)
assert.equal(posti.bollo[0].es.colore, COLORI.rossa)
for (const [nome, modello] of Object.entries({ bollo, cartellone, avviso })) {
  assert(posti[nome].length > 0)
  for (const { es } of posti[nome]) {
    assert.equal(es.s.fa, modello)
    assert.equal(es.ost.length, nome === 'cartellone' ? 2 : 1)
    for (const { x, z, r } of es.ost) {
      assert.equal(r, nome === 'cartellone' ? 0.4 : 0.3)
      const appoggio = es.y + (x - es.x) * es.gx + (z - es.z) * es.gz
      assert(Math.abs(appoggio - altezza(x, z)) < 1e-6)
    }
  }
}
