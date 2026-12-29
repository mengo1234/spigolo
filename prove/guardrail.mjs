import assert from 'node:assert/strict'
import * as T from 'three'
import { registerHooks } from 'node:module'
import { readFile } from 'node:fs/promises'
import { panorama } from './guardrail-mondo.mjs'

const gancio = registerHooks({ load(url, contesto, poi) {
  const r = poi(url, contesto)
  if (url.endsWith('/atleta.js')) return { ...r, source: r.source.toString().replace(/^export const atletiPronti = .*$/m, 'export const atletiPronti = Promise.resolve()') }
  if (url.endsWith('/aperto.js')) return { ...r, source: r.source.toString().replaceAll('import.meta.env.BASE_URL', "''") }
  return r
} })
const fetchPrima = globalThis.fetch
globalThis.fetch = async nome => new Response(await readFile(new URL('../public/' + nome, import.meta.url)))
const { p, altezza, guardrail, h0 } = await panorama()
const { scorta } = await import('../src/scorta.js')
const { Barriere } = await import('../src/barriere.js')
const { metti, qualita } = await import('../src/qualita.js')
const { ARREDO, SOSTANZE } = await import('../src/sostanze.js')
globalThis.fetch = fetchPrima
gancio.deregister()
console.log('Quote dei montanti in metri', p.map(v => +(h0 + altezza(...v)).toFixed(3)))
const penna = new Proxy({}, { get: () => () => {} })
globalThis.document = { createElement: () => ({ getContext: () => penna }) }
const scena = new T.Scene(), S = scorta(scena)
const o = guardrail(p, -1, altezza, scena)
scena.add(o)
assert.deepEqual(o.userData.muri, [{ p, tipo: 'ferro', alto: .8 }])
assert.equal(S.unici.length, 1)
const [modello] = S.unici
assert(modello.livelli[0] && !modello.livelli[1] && !modello.livelli[2])
const barriere = new Barriere(scena, altezza)
assert.equal(barriere.lista.length, 9)
for (let i = 1; i < p.length; i++) {
  const [a, b] = p[i - 1], [c, d] = p[i], x = (a + c) / 2, z = (b + d) / 2
  const dx = (d - b) / 3.4, dz = (a - c) / 3.4
  const attraversa = h => barriere.tocca(x + dx, z + dz, x - dx, z - dz, altezza(x, z) + h)
  assert.equal(attraversa(.799)?.s.tipo, 'ferro')
  assert.equal(attraversa(.801), null)
}
for (const nome of ['ultra', 'alta', 'media', 'leggera']) {
  metti(nome)
  for (const f of qualita.avvisi()) f()
  assert(ARREDO.pezziLontani > 260 * qualita.ora.impianti + 20 + 10)
  const valori = []
  for (const d of [2, 8, 40, 52, 160, 2]) {
    const x = modello.x + d, z = modello.z
    S.ultimo = null
    for (let k = 0; k < 100; k++) { S.passo(x, z); if (!S.coda) break }
    const visibili = modello.livelli.filter(o => o.visible)
    assert.equal(visibili.length, 1)
    assert.equal(modello.ora, d < 10 || (d === 40 && nome === 'ultra') ? 2 : d <= 52 ? 1 : 0)
    valori.push(visibili[0].geometry.index.count / 3)
  }
  console.log(nome, 'triangoli a 2, 8, 40, 52, 160 e 2 metri', valori)
}
scena.updateMatrixWorld()
for (const [k, m] of modello.livelli.entries()) {
  const g = m.geometry, { position, normal } = g.attributes
  assert(g.index.array.every(i => i < position.count))
  assert(g.index.count / 3 <= [420, 1600, 9100][k])
  for (const a of Object.values(g.attributes)) assert(a.array.every(Number.isFinite))
  const n = new T.Vector3(), tri = new T.Triangle()
  for (let i = 0; i < normal.count; i++) assert(Math.abs(n.fromBufferAttribute(normal, i).length() - 1) < .02)
  for (let i = 0; i < g.index.count; i += 3) {
    tri.setFromAttributeAndIndices(position, g.index.getX(i), g.index.getX(i + 1), g.index.getX(i + 2))
    assert(tri.getArea() > 1e-10, 'Triangolo nullo ' + i)
  }
  const superfici = new Set()
  for (let i = 0; i < position.count; i++) superfici.add(g.attributes.grana.getZ(i) % 16)
  for (const nome of (k === 2 ? ['zinco', 'rifrangente', 'gomma', 'neve', 'alluminio'] : ['zinco', 'rifrangente'])) {
    assert(superfici.has(SOSTANZE[nome]))
  }
  if (!k) continue
  // Il guscio chiuso comprende le due facce, i due labbri e le due testate.
  // Ciascun lato, compresi quelli curvi, compare due volte in versi opposti.
  const largo = 2 * p.length + 6 - 1, alto = k === 2 ? 31 : 11
  const numero = (largo * alto + largo + alto) * 4
  const lati = new Map(), punto = i => n.fromBufferAttribute(position, g.index.getX(i)).toArray().join()
  for (let i = 0; i < numero * 3; i += 3) for (let j = 0; j < 3; j++) {
    const a = punto(i + j), b = punto(i + (j + 1) % 3), chiave = a < b ? a + '/' + b : b + '/' + a
    const l = lati.get(chiave) ?? { n: 0, verso: 0 }
    l.n++
    l.verso += a < b ? 1 : -1
    lati.set(chiave, l)
  }
  for (const [chiave, l] of lati) assert(l.n === 2 && !l.verso, 'Discontinuità nella lamiera ' + chiave)
  // Lungo il labbro inferiore si interpola anche fra le sezioni, dove
  // la neve e il guardrail non hanno necessariamente la stessa pendenza.
  const punto3 = j => new T.Vector3().fromBufferAttribute(position, j).applyMatrix4(m.matrixWorld)
  let luce = Infinity
  for (let i = 0; i < largo; i++) {
    const j = (k === 2 ? 3 : 1) * (largo + 1) + i, a = punto3(j), b = punto3(j + 1)
    for (let t = 0; t <= 8; t++) {
      const v = n.lerpVectors(a, b, t / 8)
      luce = Math.min(luce, v.y - altezza(v.x, v.z))
    }
  }
  console.log('Grado', k, numero, 'triangoli della lamiera chiusa, luce minima sulla neve in mm', (luce * 1000).toFixed(2))
  assert(luce > 0)
}

const fine = modello.livelli[2]
const raggio = new T.Raycaster(), colpi = [], scarto = []
for (const [i, [x, z]] of p.entries()) {
  const y = altezza(x, z), h = i && i < p.length - 1 ? .56 : .26
  const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)]
  const m = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (a[1] - b[1]) / m, nz = (b[0] - a[0]) / m
  const punto = (u, v, q) => new T.Vector3(x + nz * u + nx * q, y + v, z - nx * u + nz * q)
  const tagli = (u, v, q, direzione) => {
    colpi.length = 0
    raggio.set(punto(u, v, q), direzione)
    raggio.intersectObject(fine, false, colpi)
    return colpi.map(c => c.distance)
  }
  const verso = new T.Vector3(nx, 0, nz), su = new T.Vector3(0, 1, 0)
  const misura = (intersezioni, atteso) => {
    const d = Math.min(...intersezioni.map(f => Math.abs(f - atteso)))
    assert(d < .00025, 'Palo ' + i + ', atteso ' + atteso + ', ottenuto ' + intersezioni)
    scarto.push(d)
  }
  const q = tagli(.035, h + .006, 0, verso)
  // Attraversa la parete del palo, il piede del distanziatore, un fianco,
  // la piastra e le due superfici zincate. Ogni pezzo tocca il successivo.
  for (const f of [.024, .03, .029, .037, .035, .091, .089, .097, .0965, .100]) misura(q, f)
  const opposto = tagli(-.035, h - .006, 0, verso)
  for (const f of [.024, .03, .029, .037, .035, .091, .089, .097, .0965, .100]) misura(opposto, f)
  const daSotto = tagli(.013, -.55, .027, su)
  misura(daSotto, .085)
  if (i % 3 === 1) {
    // Piede della staffa nel cappello, tratto verticale nella guarnizione
    // e vetro incassato. La lente termina a 186 mm dall'asse del montante.
    const verticale = tagli(.015, h + .19, .013, su)
    for (const f of [.035, .034, .042]) misura(verticale, f)
    const orizzontale = tagli(.015, h + .25, 0, verso)
    for (const f of [.151, .157, .1545, .1775, .174, .186]) misura(orizzontale, f)
  }
}
console.log(scarto.length, 'sezioni verificate, massimo scarto in mm', (Math.max(...scarto) * 1000).toFixed(3))
