import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import * as T from 'three'
import { caricaCorpi } from '../src/persone-corpo.js'
import { vesti } from '../src/persone-guardaroba.js'
import { Posa } from '../src/persone-ossa.js'
import { Corpo } from '../src/movimenti.js'
import { coperta } from '../src/follie.js'
import { Persone } from '../src/persone.js'
import { Cose } from '../src/persone-cose.js'

const rete = globalThis.fetch
try {
  globalThis.fetch = async f => new Response(await readFile('public' + f))
  await caricaCorpi()
} finally { globalThis.fetch = rete }
const gancio = [4.45, 1.75]
let recita
coperta({ tondo() {}, scatola() {} }, {}, {
  ostacoli: [], uno(...a) { recita = a.at(-1).recita }
}, 4.35, -4.4, gancio)
const scena = new T.Scene(), cose = new Cose(scena, 3)
const eng = Object.assign(Object.create(Persone.prototype), { Q: { cose: 12, casco: 8 }, cose })
const h = cose.prendi('coperta'), mat = new T.Matrix4(), V = new T.Vector3()
const MM = new T.Matrix4(), U = new T.Vector3(), G = new T.Vector3()
const oggetto = { morphTargetInfluences: [0, 0, 0] }, Z = new T.Vector3()
function vertice(g, i) {
  const a = oggetto.morphTargetInfluences
  V.fromBufferAttribute(g.attributes.position, i).multiplyScalar(1 - a[0] - a[1] - a[2])
  for (let k = 0; k < 3; k++) if (a[k]) V.addScaledVector(Z.fromBufferAttribute(g.morphAttributes.position[k], i), a[k])
  return V.applyMatrix4(mat)
}
const mm = x => Math.round(x * 1000)
function valida(g) {
  assert(g.index.count / 3 <= 13000)
  for (const a of Object.values(g.attributes)) assert(a.array.every(Number.isFinite))
  for (const a of [g.attributes.normal, ...(g.morphAttributes.normal || [])]) {
    for (let i = 0; i < a.count; i++) assert(Math.abs(V.fromBufferAttribute(a, i).length() - 1) < .001)
  }
}
const triangolo = new T.Triangle()
function intercetta(g, posizione, m, min, max) {
  const box = new T.Box3(new T.Vector3(...min), new T.Vector3(...max))
  let intersezioni = 0
  for (let i = 0; i < g.index.count;) {
    for (const q of [triangolo.a, triangolo.b, triangolo.c]) q.fromBufferAttribute(posizione, g.index.getX(i++)).applyMatrix4(m)
    if (box.intersectsTriangle(triangolo)) intersezioni++
  }
  return intersezioni
}
const G0 = h.v.maglie[0].o.geometry
valida(G0)
let appoggio = Infinity
const appesa = G0.morphAttributes.position[0]
for (let i = 0; i < appesa.count; i++) {
  const { x, y, z } = V.fromBufferAttribute(appesa, i)
  assert(Math.hypot(x, z) > .035, 'palo')
  const d = Math.max(Math.abs(z) - .17, Math.abs(x) - .0175, Math.abs(y - .14) - .0175)
  appoggio = Math.min(appoggio, d)
}
const traversa = intercetta(G0, appesa, mat, [-.0175, .1225, -.17], [.0175, .1575, .17])
assert.equal(traversa, 0)
console.log('Coperta', G0.index.count / 3, 'triangoli, scarto traversa', (1000 * appoggio).toFixed(2), 'mm')
assert(appoggio >= 0 && appoggio < .003)

for (const [tipo, alta, orientamento, fine] of [
  ['giacca0', false, 1, .12], ['giacca1', false, -1, .15], ['giacca1L', true, 1, .18], ['giacca2', false, 1, .15],
]) {
  const h = cose.prendi(tipo)
  cose.posa(h, new T.Matrix4().makeRotationY(.12).setPosition(0, .474, 0))
  await cose.preparaVicino(h.v)
  cose.guarda(V.set(0,0,0), 4)
  const { o } = h.v.maglie.find(q => q.o.visible)
  o.getMatrixAt(h.i, mat)
  const g = o.geometry, P = g.attributes.position
  valida(g)
  let dentro = 0, tocca = 0, min = 1, gambe = 0
  for (let i = 0; i < P.count; i++) {
    const { x, y, z } = V.fromBufferAttribute(P, i).applyMatrix4(mat)
    const piano = alta ? .4725 : .466
    min = Math.min(min, y)
    if (x * orientamento < fine && z >= (alta ? -.18 : -.125) && z <= (alta ? .2 : .125)) {
      if (y < piano) dentro++
      if (Math.abs(y - piano) < .002) tocca++
    }
    const distanza = .3
    if (y < .44 && Math.abs(x * orientamento + distanza - fine) < .035 && (alta ? Math.abs(z - (.14 + .2 * y)) < .025 || Math.abs(z + .15 - .1 * y) < .035 : Math.abs(z) < .12)) gambe++
  }
  const larg = alta ? .18 : .125
  const panca = intercetta(g, P, mat, [orientamento > 0 ? -1 : -fine, .4, -larg], [orientamento > 0 ? fine : 1, alta ? .4725 : .466, alta ? .2 : .125])
  assert.equal(panca, 0)
  console.log(tipo, g.index.count / 3, { dentro, tocca, gambe, minimo: mm(min) })
  assert(!dentro && !gambe && tocca > 150 && min > .21 && min < .24)
  cose.guarda(V.set(20, 0, 0), 4)
  assert.equal(h.banda, 1)
  assert(!o.visible)
  cose.lascia(h)
}
for (const seme of [1, 53, 153]) {
  const v = vesti('bagnante', seme), c = new Corpo(new Posa(v.forma, v.scala), seme)
  Object.assign(c, { x: 4.35, z: -4.4, giro: -.4, suolo: () => 0 })
  c.pianta()
  const p = { riga: 0, corpo: c, m: {}, d: { giro: -.4 }, rif: { stato: 'festa' }, t: 0, dist: 1, gruppo: { G: { matrixWorld: new T.Matrix4() } }, cose: [{ lato: 'X', tipo: 'coperta', h }] }
  const fps = seme === 1 ? 60 : seme === 53 ? 30 : 20, dt = 1 / fps
  const distanze = { gancio: [], avvolta: [], passa: [] }
  const stati = new Set()
  let testa = Infinity, petto = Infinity, asse = Infinity
  const H = new T.Vector3(), L = new T.Vector3()
  let vmax = 0, spalla = Infinity, gomito = Infinity
  const ultima = new T.Vector3()
  for (let i = 0; i < fps * 38; i++) {
    p.t += dt
    c.fermi = false
    c.riposo()
    recita(p, dt, eng)
    c.quadro(dt, p.riga)
    stati.add(p.m.st)
    eng.posaCose(p, dt)
    const { o } = h.v.maglie.find(q => q.o.visible)
    o.getMatrixAt(h.i, mat)
    const g = o.geometry, peso = h.piega
    assert(c.posa.P.every(Number.isFinite) && mat.elements.every(Number.isFinite))
    V.setFromMatrixPosition(mat)
    if (i > 0) vmax = Math.max(vmax, V.distanceTo(ultima) * fps)
    ultima.copy(V)
    o.getMorphAt(h.i, oggetto)
    if (peso > 0 && peso < 1) {
      c.posa.punto(H, 'Head', 0, .085, .025)
      c.posa.punto(L, 'Spine2', 0, .055, 0)
      for (let j = 0; j < g.attributes.position.count; j++) {
        vertice(g, j)
        testa = Math.min(testa, V.distanceTo(H))
        petto = Math.min(petto, V.distanceTo(L))
        asse = Math.min(asse, Math.max(Math.abs(V.x - 4.45) - .17, Math.abs(V.z - 1.75) - .0175, Math.abs(V.y - 1.56) - .0175))
      }
    }
    if (p.m.st === 3 || p.m.st === 4 || p.m.st === 2 && p.m.f > .75 || p.m.st === 6 && p.m.f < 1.65) {
      const tipo = peso === 1 ? 'gancio' : peso === 0 ? 'avvolta' : 'passa'
      for (const lato of ['L', 'R']) {
        const indice = 16 * 97 + (lato === 'L' ? 0 : 96)
        vertice(g, indice)
        U.setFromMatrixPosition(eng.presa(p, lato, MM, .023, .079))
        distanze[tipo].push(V.distanceTo(U))
        if (tipo === 'avvolta') {
          MM.copy(mat).invert()
          c.posa.punto(G, lato + '_Forearm')
          G.applyMatrix4(MM)
          gomito = Math.min(gomito, (1 - Math.hypot(G.x/.401, G.z/.282)) * .34)
          c.posa.punto(G, lato + '_UpperArm')
          G.applyMatrix4(MM)
          spalla = Math.min(spalla, .012 - G.y)
        }
      }
    }
  }
  const decili = Object.fromEntries(Object.entries(distanze).map(([nome, valori]) => {
    assert(valori.length > 2 && valori.every(d => d < .001), nome)
    valori.sort((a, b) => a - b)
    return [nome, [.5, .95, 1].map(q => mm(valori[Math.floor(q * (valori.length - 1))]))]
  }))
  assert(testa > .10 && petto > .11 && asse >= 0)
  assert.equal(stati.size, 7)
  assert(vmax / fps < .12 && spalla > .075 && gomito > .03)
  p.dist = 11
  eng.posaCose(p, dt)
  assert.equal(h.banda, 1)
  assert(!h.v.maglie[0].o.visible)
  console.log(seme, fps, decili, { testa: mm(testa), petto: mm(petto), asse: mm(asse), vmax: vmax.toFixed(2), spalla: mm(spalla), gomito: mm(gomito) })
}
