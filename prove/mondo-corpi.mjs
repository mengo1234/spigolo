// node prove/mondo-corpi.mjs [--misura] dalla radice. Matrici CPU prima delle pieghe GPU.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { Vector3 } from 'three'
import { carica, cuci, datiOssa as D } from '../src/persone-corpo.js'
import { TIPI, vesti } from '../src/persone-guardaroba.js'
import { sciatore } from './figurante-pista.mjs'
import { Corpo, AZIONI } from '../src/movimenti.js'
import { Posa } from '../src/persone-ossa.js'

const rete = globalThis.fetch
try {
  globalThis.fetch = async f => new Response(await readFile('public' + f))
  await carica()
} finally { globalThis.fetch = rete }

// Orlo piumino in ddf5d562. Per ogni tipo, curva negativa, positiva e ballo.
// Lati sotto il 45% e picco di stiramento arrotondato per eccesso al millesimo.
const prima = {
  sciatrice: [[265, 2.110], [275, 2.104], [15, 1.598]],
  sciatore: [[169, 1.839], [153, 1.819], [11, 1.482]],
  bambina: [[229, 1.929], [238, 1.933], [13, 1.510]]
}
const esiti = {}, orli = []
function misura(g, nome, scala) {
  const { position: A, ossa4: O, pesi4: W, chi: H } = g.attributes
  const punti = [], zone = []
  const orlo = { corti: 0, max: 0 }
  if (nome === 'piumino') orli.push(orlo)
  for (let i = 0; i < A.count; i++) {
    if ((H.getZ(i) & 15) === 13) continue
    const x = Math.abs(A.getX(i)), y = A.getY(i), z = A.getZ(i)
    const zona = x < .25 && y < .93 && y > .74 ? 'orlo'
      : x > .12 && x < .30 && y > 1.19 && y < 1.52 ? 'spalla' : ''
    if (!zona) continue
    const v = punti[i] = new Vector3()
    zone[i] = nome + '/' + zona
    let somma = 0
    for (let j = 0; j < 4; j++) {
      const o = 12 * O.getComponent(i, j), w = W.getComponent(i, j)
      somma += w
      for (let k = 0; k < 3; k++) {
        const a = o + k * 4
        v.setComponent(k, v.getComponent(k) + w * (A.getX(i)*D[a] + y*D[a+1] + z*D[a+2] + D[a+3]))
      }
    }
    assert(Math.abs(somma - 1) < .001 && Number.isFinite(v.length()))
  }
  const I = g.index.array
  for (let k = 0; k < I.length; k++) {
    const i = I[k], j = I[k % 3 === 2 ? k - 2 : k + 1]
    if (!punti[i] || zone[i] !== zone[j] || i >= j) continue
    const d = Math.hypot(A.getX(i)-A.getX(j), A.getY(i)-A.getY(j), A.getZ(i)-A.getZ(j))
    if (d < .005 || d > .03) continue
    const r = punti[i].distanceTo(punti[j]) / (d * scala)
    const m = esiti[zone[i]] ??= { lati: 0, doppi: 0, max: 0, corti: 0 }
    if (zone[i] === 'piumino/orlo') {
      if (r < .45) orlo.corti++
      orlo.max = Math.max(orlo.max, r)
    }
    m.lati++
    if (r > 2) m.doppi++
    if (r < .45) m.corti++
    m.max = Math.max(m.max, r)
  }
}

for (const tipo of TIPI) {
  const spec = vesti(tipo, 6)
  const c = new Corpo(new Posa(spec.forma, spec.scala), 6, .85)
  AZIONI.balla(c, 1, { b: 2, fase: .2 })
  c.quadro(1/60, 0)
  const g = cuci([{ ...spec, riga: 0 }], 0)
  assert(g.index.count && D.slice(0, 64*12).every(Number.isFinite), tipo)
  const { position, ossa4, pesi4 } = g.attributes
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), y = position.getY(i), z = position.getZ(i)
    let somma = 0
    for (let j = 0; j < 4; j++) {
      const w = pesi4.getComponent(i, j)
      if (!w) continue
      const a = ossa4.getComponent(i, j) * 12
      assert(a < 64*12 && Number.isFinite(x*D[a] + y*D[a+1] + z*D[a+2] + D[a+3]), tipo)
      somma += w
    }
    assert(Math.abs(somma - 1) < .001, tipo + ' ' + i + ' ' + somma)
  }
  g.dispose()
}
for (const n of ['giacca', 'piumino', 'maglione']) {
  for (const tipo of ['sciatrice','sciatore','bambina']) {
    const spec = vesti(tipo, 6)
    const g = cuci([{ ...spec, riga: 0, capi: [{ n, posto: 1, disegno: 0 }] }], 0)
    const { vai, n: npc } = sciatore(6, 2, tipo === 'sciatore', tipo)
    npc.vc = 11
    for (const curva of [-.8, .8]) {
      npc.curva = curva
      for (let i = 0; i < 20; i++) vai(1/60)
      misura(g, n, spec.scala * .96)
    }
    const c = new Corpo(new Posa(spec.forma, spec.scala), 6, .85)
    for (let i = 1; i <= 45; i++) {
      AZIONI.balla(c, i/60, { b: i/30, fase: i/300 })
      c.quadro(1/60, 0)
    }
    misura(g, n, spec.scala)
    g.dispose()
  }
}
console.table(esiti)
assert.equal(Object.keys(esiti).length, 6)
if (!process.argv.includes('--misura')) {
  assert.equal(orli.length, 9)
  let i = 0
  for (const [tipo, pose] of Object.entries(prima)) {
    for (const [corti, max] of pose) {
      const o = orli[i++]
      assert(o.corti < corti && o.max > 0 && o.max <= max, tipo + ' orlo piumino, campione ' + i)
    }
  }
  assert.equal(esiti['piumino/orlo'].doppi, 0)
  for (const [zona, m] of Object.entries(esiti)) {
    const orlo = zona.endsWith('/orlo')
    assert(m.lati > 50000, zona)
    if (zona === 'piumino/spalla') assert(m.corti / m.lati < .006, 'compressione del piumino sotto il braccio')
    assert(m.max < (orlo ? 2.4 : 4.2), zona + ' picco')
    assert(m.doppi / m.lati < (orlo ? .0003 : .025), zona + ' trazione')
    assert(m.corti / m.lati < (orlo ? .016 : .010), zona + ' compressione')
  }
}
