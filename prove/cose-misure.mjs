// I clienti continuano ad afferrare gli oggetti nello stesso punto della versione
// 2a2b8a8. Il manico attraversa l'origine e la punta arriva fino alla bocca.
import { strict as assert } from 'node:assert'
import { Box3, Matrix4, Scene, Vector3 } from 'three'
import { Cose } from '../src/persone-cose.js'

// Estremi locali in mm. La forchetta è lunga 199 mm, il cucchiaio 159 mm.
const ingombri = {
  forchetta: [-88, -10, -1, 111, 10, 1],
  coltello: [-70, -5, -3, 128, 9, 3],
  cucchiaio: [-80, -16, -6, 79, 16, 6],
  telefono: [-76, -37, -6, 76, 37, 5],
  boccale: [-42, -62, -42, 80, 79, 42], // il boccale rifatto il 26 dicembre: un filo più largo, orlo più basso
  bombardino: [-30, -50, -31, 56, 118, 31],
  grappino: [-19, -30, -19, 19, 32, 19],
  vino: [-33, -90, -34, 33, 85, 34],
  piatto: [-134, -2, -134, 134, 58, 134],
  vassoio: [-210, -210, -8, 210, 210, 155],
  cuffie: [-129, -27, -42, 129, 157, 42],
  sci: [-1350, -8, -50, 1350, 80, 50]
}
const scena = new Scene(), cose = new Cose(scena, 2)
const mano = new Matrix4().makeRotationY(.52).setPosition(1, 1.2, 0)
const seconda = new Matrix4().makeTranslation(0, 2, 3)
for (const [nome, riferimento] of Object.entries(ingombri)) {
  const uno = cose.prendi(nome), due = cose.prendi(nome)
  assert(uno && due && uno.i !== due.i && uno.v === due.v, nome)
  cose.metti(uno, mano)
  cose.metti(due, seconda)
  const b = new Box3(), letta = new Matrix4()
  let triangoli = 0
  for (const {o} of uno.v.maglie) {
    if (!o.visible) continue
    const g = o.geometry, {position, normal} = g.attributes
    assert(position.count && position.count === normal.count, nome)
    for (const a of Object.values(g.attributes)) assert(a.array.every(Number.isFinite), nome)
    if (g.index) assert(g.index.array.every(i => i < position.count), nome)
    triangoli += (g.index?.count ?? position.count) / 3
    g.computeBoundingBox()
    b.union(g.boundingBox)
    for (const [h, m] of [[uno, mano], [due, seconda]]) {
      o.getMatrixAt(h.i, letta)
      assert(letta.elements.every((v, k) => Math.abs(m.elements[k] - v) < 1e-6), nome)
    }
  }
  assert(Number.isInteger(triangoli) && triangoli > 0, nome)
  const mm = [...b.min, ...b.max].map(v => Math.round(v * 1000))
  const posata = ['forchetta','coltello','cucchiaio'].includes(nome)
  if (posata) assert(b.containsPoint(new Vector3()), nome + ' fuori dal palmo')
  mm.forEach((v, k) => {
    const tolleranza = posata && k % 3 === 2 ? 8 : 3
    assert(Math.abs(v - riferimento[k]) <= tolleranza, nome + ' fuori misura ' + mm)
  })
  cose.lascia(uno)
  assert(due.v.maglie.some(({o}) => o.visible), nome)
  const riuso = cose.prendi(nome)
  assert.equal(riuso.i, uno.i, nome)
  cose.lascia(riuso)
  cose.lascia(due)
  assert(due.v.maglie.every(({o}) => !o.visible), nome)
  console.log('ok', nome, triangoli, 'triangoli', mm.join(' '), 'mm')
}
cose.togli()
assert.equal(scena.children.length, 0)

// Il cambio di distanza di una persona non deve mostrare due volte la sua
// posata, né far sparire quella del vicino. Anche quando il posto viene riusato.
const fila = new Cose(scena, 64)
for (const tipo of ['telefono','coltello','cucchiaio','forchetta']) {
  const oggetti = Array.from({length: 48}, () => fila.prendi(tipo))
  const v = oggetti[0].v
  for (let giro = 0; giro < 4; giro++) {
    for (const [i,h] of oggetti.entries()) fila.metti(h, mano, 1, !!((i + giro) % 2))
    assert.deepEqual(v.bande, [24,24])
    const letta = new Matrix4()
    for (const {o,banda} of v.maglie) for (const h of oggetti) {
      o.getMatrixAt(h.i, letta)
      assert.equal(o.visible, true)
      assert.equal(letta.elements[12], h.banda === banda ? 1 : 0)
    }
    for (const h of oggetti) if (h.banda) fila.nascondi(h)
    assert.deepEqual(v.bande, [24,0])
    assert(v.maglie.every(({o,banda})=>o.visible === (banda === 0)))
  }
  for(const h of oggetti) fila.lascia(h)
  assert.deepEqual(v.bande, [0,0])
}
fila.togli()
assert.equal(scena.children.length, 0)
console.log('ok 48 istanze per tipo, passaggi ravvicinati e a distanza')

const { readFile } = await import('node:fs/promises')
const rete = globalThis.fetch
let richieste = 0
try {
  globalThis.fetch = async f => {
    richieste++
    return new Response(await readFile('public' + f))
  }
  globalThis.document = {createElement:()=>({getContext:()=>({measureText:()=>({width:200}),fillText(){}})})}
  const scarpe = new Cose(scena, 4), h = scarpe.prendi('scarpone')
  scarpe.posa(h,mano)
  const qui = new Vector3().setFromMatrixPosition(mano)
  scarpe.guarda(qui,0)
  scarpe.guarda(new Vector3(20,0,0),4)
  assert.equal(richieste,0)
  for(let i=0;i<5;i++) scarpe.guarda(qui,4)
  assert.equal(richieste,1)
  assert.equal(h.banda,1)
  await h.v.pronta
  scarpe.guarda(qui,4)
  assert.equal(h.banda,0)
  assert.equal(h.v.maglie.filter(q=>q.o.visible).length,1)
  qui.z+=4.2
  scarpe.guarda(qui,4)
  assert.equal(h.banda,0)
  qui.z+=.6
  scarpe.guarda(qui,4)
  assert.equal(h.banda,1)
  scarpe.lascia(h)
  assert.equal(scarpe.fermi.length,0)
  scarpe.togli()
  const tardi = new Cose(scena, 1), a = tardi.prendi('scarpone')
  tardi.posa(a,mano)
  tardi.guarda(qui,5)
  tardi.togli()
  await a.v.pronta
  assert.equal(scena.children.length, 0)
  console.log('ok scarponi, una richiesta soltanto avvicinandosi e nessuna maglia dopo l’uscita')
} finally { globalThis.fetch = rete; delete globalThis.document }
