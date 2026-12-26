// node prove/gara-misure.mjs — il banco, le quote e i due snodi reali, senza WebGL.
import assert from 'node:assert/strict'
import * as T from 'three'
import { GareAperte } from '../src/gare-aperte.js'
import { Banco } from '../src/banco.js'
import { SOSTANZE, tipografia, TINTA, SUOLO } from '../src/sostanze.js'
import { modelloPorta, MEZZA, PorteGara } from '../src/porte-gara.js'
import { cancelletto, bacchetta, fotocellula, partenzaIntera, arrivoIntero } from '../src/archi.js'

const penna = new Proxy({
  measureText: () => ({ width: 80 }),
  createLinearGradient: () => ({ addColorStop() {} }),
}, { get: (o, k) => o[k] ?? (() => {}) })
globalThis.document = { createElement: () => ({ getContext: () => penna }) }
globalThis.Path2D = class {}

const forme = {
  porta: B => { for (const _ of modelloPorta(B)) {} },
  partenza: B => { for (const _ of cancelletto(B, .4)) {} },
  asta: bacchetta,
  arrivo: B => fotocellula(B, 0, .75, 1),
}
const limiti = { porta: [72, 700, 7500], partenza: [364, 638, 2750], asta: [20, 44, 280], arrivo: [90, 184, 1590] }
const vicini = {}
for (const [nome, crea] of Object.entries(forme)) for (const grado of [0, 1, 2]) {
  const B = new Banco(grado)
  crea(B)
  assert.equal(B.pila.length, 0)
  const g = B.forma()
  for (const { array } of Object.values(g.attributes)) assert(array.every(Number.isFinite))
  const { position: P, grana: A } = g.attributes
  assert(g.index.array.every(i => i < P.count))
  const tris = g.index.count / 3
  assert(tris <= limiti[nome][grado])
  if (grado === 2) vicini[nome] = g
  if (nome === 'porta') controllaPorta(g, grado)
  console.log(nome, grado, tris, 'triangoli', P.count, 'vertici')
}

function controllaPorta(g, grado) {
  const { position: P, grana: A, vento: W, uv } = g.attributes
  const zona = tipografia().zone.get('telo')
  assert(zona && tipografia().zone.has('graffi') === (grado !== 0))
  const estremi = [Infinity, Infinity], bordi = [0, 0]
  let vento = 0, fascia = 0, tinte = 0, cucitura = 0
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), y = P.getY(i), z = P.getZ(i), lato = +(x > 0)
    const segni = A.getZ(i) >> 4, materia = A.getZ(i) % 16
    const peso = A.getW(i)
    assert(peso >= 0 && peso <= 1)
    if (materia === SOSTANZE.neve) assert.equal(segni, SUOLO)
    if (materia !== SOSTANZE.tessuto) {
      assert.equal(peso, lato)
      if (materia !== SOSTANZE.neve) estremi[lato] = Math.min(estremi[lato], y)
      continue
    }
    const u = uv.getX(i), v = uv.getY(i)
    const stampato = u >= zona.u0 && u <= zona.u1 && v >= zona.v0 && v <= zona.v1
    if (stampato) {
      if (segni & TINTA) tinte++
      else {
        fascia++
        assert(y > 1.18 && y < 1.37)
      }
    }
    if (W.getZ(i) > .02) vento++
    if (grado !== 2) continue
    // Gli orli del tessuto devono restare immersi nelle guaine, anche
    // quando il peso delle due estremità passa alla piega dei singoli pali.
    if (Math.abs(Math.abs(x) - (MEZZA - .0165)) < 1e-6) {
      assert(Math.abs(peso - lato) < .000001)
      assert.equal(W.getZ(i), 0)
      assert(Math.hypot(Math.abs(x) - MEZZA, z) < .0207)
      bordi[lato]++
    }
    if (!stampato && Math.abs(x) < .376) cucitura++
  }
  assert(estremi.every(y => y < -.1))
  assert(fascia && tinte && vento)
  if (grado === 2) assert(bordi.every(n => n >= 24) && cucitura > 140)
}

// Attraversamento vero di una porta e ritorno dei due pali a riposo.
for (const v of [4, 12, 20]) for (const lato of [-1, 0, 1]) {
  const gara = new PorteGara(new T.Scene(), (x, z) => .04 * x - .26 * z)
  const q = gara.pianta(0, 0, 0, lato ? '#b0201a' : '#1746a8')
  assert.equal(q.acceso, true)
  assert.deepEqual(gara.serie.quanti, [10, 26, 70])
  const picchi = [0, 0]
  let frusta = 0, colpi = 0
  gara.suColpo = () => colpi++
  for (let i = 0; i < 60 * 6; i++) {
    gara.passo(1/60, { x: lato * MEZZA, z: -1 + i * v / 60 })
    for (let j = 0; j < 2; j++) picchi[j] = Math.max(picchi[j], Math.abs(q.piega[2 * j + 1]))
    frusta = Math.max(frusta, Math.hypot(...q.frusta))
  }
  assert.equal(colpi, 1)
  assert(picchi[lato > 0 ? 1 : 0] > .75 && frusta > .01)
  if (!lato) assert(picchi[1] > .75)
  assert.equal(gara.mosse.size, 0)
  assert.equal(Math.hypot(...q.piega, ...q.frusta), 0)
}

const pos = new T.Vector3(), P = vicini.asta.attributes.position
for (const suolo of [() => 0, (x, z) => -.33 * z + .08 * x, (x, z) => .25 * z - .12 * x]) {
  const g = { arco: new T.Group() }
  const gara = Object.assign(Object.create(GareAperte.prototype), { lista: [g], forma: new T.Mesh(vicini.asta) })
  gara.bacchette(g, g.arco, suolo)
  let angolo = 0
  for (let i = 0; i < 360; i++) {
    if (i) gara.muoviBacchette(1/60, { x: i < 18 ? 0 : 7, z: 0 })
    angolo = Math.max(angolo, g.apre.a)
    for (const [j, o] of g.aste.entries()) {
      o.updateMatrix()
      const l = j * 2 - 1
      assert.equal(o.position.x, .45 * l)
      assert.equal(o.position.y, suolo(.45 * l, .46) + .5)
      const sensore = new T.Box3(
        new T.Vector3(.477, o.position.y - .043, .424),
        new T.Vector3(.545, o.position.y + .078, .513),
      )
      for (let k = 0; k < P.count; k++) {
        pos.fromBufferAttribute(P, k).applyMatrix4(o.matrix)
        pos.x *= l
        assert(pos.x > .005, 'le due punte si toccano')
        assert(!sensore.containsPoint(pos), 'corpo del sensore')
        assert(Math.hypot(pos.x - .5, pos.z - .4) > .055, 'palo')
        assert(Math.abs(pos.y - o.position.y) <= .03001, 'altezza tra i supporti')
      }
    }
  }
  assert(angolo >= 1.45 && g.apre.a === 0)
  for (const lato of [-1, 1]) {
    const B = new Banco(2, suolo)
    fotocellula(B, 0, .75, lato)
    const { position, grana } = B.forma().attributes
    const h = suolo(0, .75) + .98
    let lente = 0, piedi = 0
    for (let i = 0; i < position.count; i++) {
      const { x, y, z } = pos.fromBufferAttribute(position, i)
      if (grana.getZ(i) === SOSTANZE.vetro) {
        assert(-lato * x >= .126 && Math.hypot(y - h, z - .75) <= .03301)
        lente++
      }
      if (grana.getZ(i) === SOSTANZE.pvc && y < suolo(x, z)) piedi++
    }
    assert(lente >= 60 && piedi >= 30)
  }
}
// Le due versioni di ciascun arco con le attrezzature sull'inclinazione.
for (const discesa of [false, true]) for (const crea of [partenzaIntera, arrivoIntero]) {
  const B = new Banco(2, (x, z) => .06 * x - .21 * z)
  for (const _ of crea(B, { mezzo: 5, nome: 'RACINES', discesa })) {}
  assert.equal(B.pila.length, 0)
  const g = B.forma()
  assert(g.attributes.position.count < 65536 && g.index.array instanceof Uint16Array)
  for (const a of Object.values(g.attributes)) assert(a.array.every(Number.isFinite))
  console.log(crea.name, discesa ? 'traliccio' : 'gonfiabile', g.index.count / 3, 'triangoli')
}
console.log('Porte, urti, chiusura del cancelletto e treppiedi verificati.')
