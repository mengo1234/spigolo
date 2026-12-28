// node prove/ritorno-cabina.mjs
// Il ramo di ritorno usa il convoglio reale, comprese curve e accelerazioni.
// Si isolano il caricamento dell'atlante e i moduli dell'avatar del giocatore.
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { Group, Matrix4, Vector3, Triangle } from 'three'
import { OBB } from 'three/addons/math/OBB.js'
import { metti } from '../src/qualita.js'
import { caricoRitorno } from '../src/ritorno-cabina.js'

const gancio = registerHooks({ load(url, contesto, poi) {
  const file = poi(url, contesto)
  if (url.endsWith('/impianti.js')) return { ...file, source: file.source.toString() + '\nexport { corsa }' }
  if (url.endsWith('/folla.js')) return { ...file, source: file.source.toString().replace('banca ??= atlante().then', 'banca ??= Promise.resolve().then') }
  if (url.endsWith('/tavola-scena.js')) return { ...file, source: 'export const inTavolaAPiedi = null, siedi = null' }
  if (url.endsWith('/sciatore.js')) return { ...file, source: 'export const BRACCIA = null, posaIdeale = null' }
  return file
} })
const { Figuranti } = await import('../src/figuranti.js')
const { folla, modella, chiModella } = await import('../src/folla.js')
const { corsa } = await import('../src/impianti.js')
const { inCabina, ORDINE_CABINA } = await import('../src/chi-sale.js')
const { antaAperta, POSTI_CABINA } = await import('../src/veicoli.js')
const { allaPorta } = await import('../src/imbarco-npc.js')
gancio.deregister()

const L = 150, imp = {
  tipo: 'cabinovia', nome: 'Racines-Giovo', posti: 8, L, valle0: [0, 0], monte0: [0, L],
  suolo: () => 0, punto: s => [0, s], giro: () => 0, quota: () => 3.85,
}
const K = imp.corsa = corsa(imp), F = await folla(), fig = new Figuranti(imp, new Group(), F)
await fig.pronti
const rack = fig.portasci, posti = ORDINE_CABINA.slice(0, 2), seduti = inCabina(F, 2).attributes.position
assert.equal(fig.piedi.length, 8)
assert.deepEqual(fig.ritorno.flatMap((o, i) => o ? [i] : []), [1, 3])
assert.deepEqual(Array.from({ length: 12 }, (_, i) => caricoRitorno(i)), [0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 2])
const p = new Vector3(), q = new Vector3(), paio = new Matrix4(), inversa = new Matrix4(), triangolo = new Triangle()
const stazione = valle => valle ? 0 : L
const soglia = valle => valle ? 1.2 : L + .2
const istante = valle => K.quando(K.lungo + K.semi + K.a - soglia(valle)) - 2 * K.ogni
const indici = new Map()
const veicolo = new Matrix4(), anta = new Matrix4(), lato = new Matrix4().makeRotationY(Math.PI)
function passa(valle, u, pieno = 0, giri = 0, camera) {
  const t = istante(valle) + (valle ? u : -u) + giri * K.T
  const [d] = K.dove(t + 2 * K.ogni)
  const s = K.a - (d - K.lungo - K.semi)
  const oscillazione = valle ? -.08556 * Math.exp(-.42 * u) * Math.cos(1.9 * u) : 0
  veicolo.copy(lato).multiply(new Matrix4().makeRotationX(oscillazione)).setPosition(-2.5, 3.85, s)
  rack.inizia(camera)
  if (Math.abs(s - soglia(valle)) < 5 && !imp.persi?.has(2)) {
    fig.oscillazione(2, veicolo, Math.PI, t, pieno)
    if (pieno) rack.pieni(veicolo, 1, pieno)
  }
  fig.muovi(0, stazione(valle), t, 0)
  rack.fine()
}

// Misura il guanto sulla superficie effettiva del paio durante il gesto.
function contatto(o, c) {
  const presa = c.ritorno.presa
  assert.equal(presa.attiva, o.geometry.attributes)
  o.getVertexPosition(presa.fine - 27, p).lerp(o.getVertexPosition(presa.fine, q), .5)
  p.applyMatrix4(o.matrix).applyMatrix4(inversa.copy(paio).invert())
  const { index, attributes } = c.o.geometry
  let d = Infinity
  for (let j = 0; j < index.count; j += 3) {
    triangolo.setFromAttributeAndIndices(attributes.position, index.getX(j), index.getX(j + 1), index.getX(j + 2))
    d = Math.min(d, p.distanceTo(triangolo.closestPointToPoint(p, q)))
  }
  return d
}

for (const valle of [true, false]) {
  // Se l'arrotondamento del tempo lascia ancora l'equipaggio sulla panca,
  // non ci deve essere un secondo corpo e un secondo paio alla stessa porta.
  for (const giri of [-1, 0, 2]) {
    passa(valle, 0, 2, giri)
    for (const i of posti) {
      assert(!fig.ritorno[i].visible)
      assert.equal(rack.coppie[i].o.count, 1)
    }
    passa(valle, 0, 0, giri)
    let a = 0
    for (const i of [1, 3]) {
      const o = fig.ritorno[i], c = rack.coppie[i]
      assert(o.visible)
      assert.equal(o.morphTargetInfluences[6], 1)
      o.updateMatrix()
      for (let k = 0; k < F.persona('cabina', POSTI_CABINA[i].giacca, 1).attributes.position.count; k++) {
        o.getVertexPosition(k, p).applyMatrix4(o.matrix)
        q.fromBufferAttribute(seduti, a++).applyMatrix4(veicolo)
        assert(p.distanceTo(q) < .00002, 'Discontinuità sulla panca')
      }
      assert.equal(c.o.count, 1)
      c.o.getMatrixAt(0, paio)
      const vero = antaAperta(anta, 1, 1).multiply(c.su).premultiply(veicolo)
      assert(paio.elements.every((x, k) => Math.abs(x - vero.elements[k]) < .00002), 'Vano o anta errata')
    }
    assert.equal(a, seduti.count)
  }

  let persone = Infinity, colonna = Infinity, rete = Infinity, sci = Infinity, guanto = 0, prese = 0, sulTappeto = 0
  const scatole = [new OBB(), new OBB()]
  for (let frame = 0; frame < 2 * K.ogni * 60; frame++) {
    const u = frame / 60
    passa(valle, u)
    const [prima, seconda] = posti.map(i => fig.ritorno[i])
    if (prima.visible && seconda.visible) persone = Math.min(persone, prima.position.distanceTo(seconda.position))
    for (const [j, i] of posti.entries()) {
      const o = fig.ritorno[i], c = rack.coppie[i]
      if (!o.visible) { assert(valle && u > 12); continue }
      const m = allaPorta(POSTI_CABINA[i], j, !valle, u, .9)
      assert.equal(o.geometry === o.userData.con, m.sci)
      assert.equal(c.o.count, m.sci ? 0 : 1, 'Paio mancante o doppio')
      o.updateMatrix()
      if (valle && o.position.z < -13.36) {
        assert(Math.abs(o.position.y - .16) < .001)
        sulTappeto |= 1 << j
      }
      // Per misurare anche il tratto in spalla ricaviamo la posa del paio
      // con lo stesso ancoraggio usato per il passaggio al dettaglio vicino.
      if (m.sci) rack.scambio(i, o, veicolo, 1, 0, true)
      c.o.getMatrixAt(0, paio)
      if (!m.sci && m.trasporto > 0) { guanto = Math.max(guanto, contatto(o, c)); prese++ }
      scatole[j].fromBox3(c.o.geometry.boundingBox).applyMatrix4(paio)
      if (j && prima.visible) assert(!scatole[0].intersectsOBB(scatole[1]), 'Paia sovrapposte a ' + u)
      if (frame % (u < 4.5 ? 2 : 8)) continue
      for (const g of [o.userData.senza, c.o.geometry]) {
        if (!indici.has(g)) indici.set(g, Array.from(new Set(g.index.array)))
        for (const k of indici.get(g)) {
          if (g === c.o.geometry) p.fromBufferAttribute(g.attributes.position, k).applyMatrix4(paio)
          else o.getVertexPosition(k, p).applyMatrix4(o.matrix)
          const x = -p.x, z = valle ? -p.z : p.z - L
          if (valle && z < 14) {
            if (g === c.o.geometry) sci = Math.min(sci, 5.98 - x)
            else rete = Math.min(rete, 5.98 - x)
          }
          for (const centro of [3, 10.4]) {
            const dx = Math.abs(x - 4.55), dz = Math.abs(z - centro)
            colonna = Math.min(colonna, p.y < .39 ? Math.max(dx, dz) - .4 : Math.hypot(dx, dz) - .17)
          }
        }
      }
    }
  }
  console.log(valle ? 'Valle' : 'Monte', { persone, colonna, guanto, prese, ...(valle && { rete, sci, sulTappeto }) })
  assert(guanto < .030 && prese > 90)
  assert(persone > .68 && colonna > .07 && rete > .07 && sci > .07)
  if (valle) assert.equal(sulTappeto, 3)
  imp.persi = new Set([2])
  for (const u of [0, 1, 6, 12]) {
    passa(valle, u)
    for (const i of posti) {
      assert(!fig.ritorno[i].visible)
      assert.equal(rack.coppie[i].o.count, 0)
    }
  }
  imp.persi.clear()
}

// Con la marcia reale della linea di prova il posto 1 è contemporaneamente
// alle due porte. La stessa giacca ha due pose del braccio indipendenti.
metti('ultra')
globalThis.document = { body: { dataset: {} }, fonts: { load: () => new Promise(() => {}) }, createElement: () => ({ getContext: () => ({ fillRect() {} }) }) }
chiModella(async (serie, giacca, livello) => modella(serie, giacca, livello))
imp.sempre = true
const tau = 2.84, t = istante(true) + tau
const sale = K.quando(-.2 - K.da), n = Math.ceil((t - sale) / K.ogni)
const indice = (K.n - n % K.n) % K.n
const salita = new Matrix4().makeTranslation(2.5, 3.85, -.2 - .9 * (sale + n * K.ogni - t))
const occhio = new Vector3(-4.4, 1.25, -1.6)
fig.oscillazione(indice, salita, 0, t, 0)
passa(true, tau)
const c = rack.coppie[1], andata = fig.piedi[1], ritorno = fig.ritorno[1]
assert(ritorno.visible && andata.visible)
assert.notEqual(andata.geometry.attributes.position, ritorno.geometry.attributes.position)
assert.notEqual(andata.geometry.attributes.normal, ritorno.geometry.attributes.normal)
assert.equal(c.o.count, 2)
for (const [j, mano] of [c.presa, c.ritorno.presa].entries()) {
  assert.equal(mano.attiva, (j ? ritorno : andata).geometry.attributes)
  c.o.getMatrixAt(j, paio)
  assert((j ? -1 : 1) * paio.elements[12] > 3.5)
}
passa(true, tau, 0, 0, occhio)
await Promise.all(posti.flatMap(i => {
  const c = rack.coppie[i]
  return [c.vicini.vicino.pronto, c.ritorno.abito.pronto]
}))
passa(true, tau, 0, 0, occhio)
assert(c.primo.visible && c.primo.matrix.elements[12] < -3.5)
assert.equal(c.o.count, 1)
c.o.getMatrixAt(0, paio)
assert(paio.elements[12] > 3.5)
assert.equal(ritorno.userData, c.ritorno.abito.dettaglio)
assert.equal(c.ritorno.presa.attiva, ritorno.geometry.attributes)
assert.equal(c.presa.attiva, andata.geometry.attributes)
fig.muovi(1e4, 0, 0, 0)
assert(!fig.ritorno.some(o => o.visible) && !fig.piedi.some(o => o.visible))
console.log('Due banchine, quattro sci sullo stesso posto, prese indipendenti anche in Ultra')
