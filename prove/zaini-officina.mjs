// node prove/zaini-officina.mjs
// Controlli geometrici senza browser sulle superfici effettive.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { BufferAttribute, BufferGeometry } from 'three'
import { geometriaZaino, ZAINI, COLORI_ZAINI as colori } from '../src/zaini.js'
import { carica, cuci } from '../src/persone-corpo.js'

async function tuta() {
  const d = JSON.parse(await readFile('public/atleti/tuta.json'))
  const b = await readFile('public/atleti/tuta.bin'), g = new BufferGeometry()
  let o = b.byteOffset
  for (const [k, v, t = Float32Array] of [['position', 3], ['normal', 3], ['disegno', 4], ['skinWeight', 4], ['skinIndex', 4, Uint16Array]]) {
    const a = new t(b.buffer, o, d.vertici * v)
    g.setAttribute(k, new BufferAttribute(a, v))
    o += 4 * Math.ceil(a.byteLength / 4)
  }
  return g
}

async function altraGiacca() {
  const rete = globalThis.fetch
  try {
    globalThis.fetch = async f => new Response(await readFile('public' + f))
    await carica()
  } finally { globalThis.fetch = rete }
  const g = cuci([{ capi: [{ n: 'giacca', posto: 15 }], forma: {}, riga: 0 }], 0)
  g.setAttribute('skinWeight', g.attributes.pesi4)
  g.setAttribute('skinIndex', g.attributes.ossa4)
  return g
}

// Le estremità della rete portacasco devono cadere all'interno
// della bordatura, a ogni carico e anche sui modelli ridotti.
function bordoRete(A) {
  const bordo = [], nastri = []
  for (let i = 0; i < A.tipo.count; i++) {
    if (A.tipo.getX(i) === 8) {
      const u = A.metri.getX(i), v = A.metri.getY(i)
      if (u < .0001 || v < .0001 || u > .2499 || v > .1149) bordo.push(i)
    } else if (A.tipo.getX(i) === 1 && A.position.getY(i) < 1.24 && A.position.getZ(i) < -.13) nastri.push(i)
  }
  assert.ok(bordo.length >= 30 && nastri.length > 30)
  const p = A.position.array, d = A.vuotoP.array
  let max = 0
  for (const t of [0, .35, 1]) for (const i of bordo) {
    const x = p[3 * i] + t * d[3 * i], y = p[3 * i + 1] + t * d[3 * i + 1], z = p[3 * i + 2] + t * d[3 * i + 2]
    let min = Infinity
    for (const j of nastri) {
      const dx = x - p[3 * j] - t * d[3 * j], dy = y - p[3 * j + 1] - t * d[3 * j + 1], dz = z - p[3 * j + 2] - t * d[3 * j + 2]
      min = Math.min(min, dx * dx + dy * dy + dz * dz)
    }
    max = Math.max(max, Math.sqrt(min))
  }
  assert.ok(max < .0045, 'bordo separato di ' + (max * 1000).toFixed(2) + ' mm')
  return (max * 1000).toFixed(2)
}

const cpu = () => { const { user, system } = process.cpuUsage(); return (user + system) / 1000 }
const risultati = []
function misura(giacca, modello, lod, gente = false) {
  const partenza = cpu()
  const z = geometriaZaino(giacca, modello, colori.tu, lod)
  const prima = cpu()
  const c = geometriaZaino(giacca, modello, colori.bosco, lod)
  const fine = cpu()
  const { g, solo } = z, A = g.attributes, n = A.position.count
  assert.ok(n > 3000 && n < 30000 && g.index.count / 3 < 43000)
  assert.ok(solo.drawRange.count < g.index.count && solo.drawRange.count > 0)
  assert.equal(c.g.attributes.position, A.position)
  assert.equal(c.g.index, g.index)
  assert.equal(c.solo.attributes.color, c.g.attributes.color)
  assert.notDeepEqual(c.g.attributes.color.array, A.color.array)
  assert.equal(geometriaZaino(giacca, modello, colori.tu, lod), z)
  assert.ok(g.index.array.every(i => i < n))
  for (const a of Object.values(A)) {
    assert.equal(a.count, n)
    assert.ok(a.array.every(Number.isFinite))
  }
  for (let i = 0; i < n; i++) {
    const w = A.skinWeight, peso = w.getX(i) + w.getY(i) + w.getZ(i) + w.getW(i)
    assert.ok(Math.abs(peso - 1) < .0001, 'pesi ossa ' + modello + ' ' + i)
    const p = A.normal.array, d = A.vuotoN.array, j = 3 * i
    for (const t of [0, 1]) {
      const l = Math.hypot(p[j] + d[j] * t, p[j + 1] + d[j + 1] * t, p[j + 2] + d[j + 2] * t)
      assert.ok(Math.abs(l - 1) < .001, 'normale ' + modello + ' ' + i)
    }
  }
  const bordoMM = modello === 'cresta' ? bordoRete(A) : ''
  risultati.push({ modello: modello + (gente ? ' NPC' : ''), lod, vertici: n, triangoli: g.index.count / 3,
    bordoMM, cpuMs: (prima - partenza).toFixed(1), coloreMs: (fine - prima).toFixed(1) })
  return z
}
const base = await tuta()
for (const modello of Object.keys(ZAINI)) for (const livello of [0, 1, 2]) misura(base, modello, livello)
const giacca = await altraGiacca()
for (const modello of ['cresta', 'vetta', 'lampo', 'rullo']) misura(giacca, modello, 0, true)
console.table(risultati)

// Se due stoffe hanno la stessa tinta nella prima variante, vanno
// comunque tenute separate quando si passa a una nuova combinazione.
const doppia = { ...colori.bosco, nastri: colori.bosco.base, vivo: colori.bosco.secondo }
const condiviso = geometriaZaino(base, 'cresta', doppia, 0).g.attributes.color.array
const diretto = geometriaZaino(await tuta(), 'cresta', doppia, 0).g.attributes.color.array
assert.ok(diretto.every((x, i) => Math.abs(x - condiviso[i]) < .000001))
console.log('Colori delle superfici condivise verificati sul taglio diretto.')
