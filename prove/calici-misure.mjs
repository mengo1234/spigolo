// node prove/calici-misure.mjs
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { Cose, FORME } from '../src/persone-cose.js'

const scena = new THREE.Scene(), cose = new Cose(scena, 16), I = new THREE.Matrix4()
const misure = {
  // quote di gesto-sorso, meridiani della parete e piano del fondo (mm)
  boccale: [78, 41, 62, 40, -50],
  grappino: [32, 18.5, 30, 36, -20],
  vino: [85, 30, 90, 40, 4],
  bombardino: [45, 31, 50, 32, -44],
}
const tri = g => (g.index?.count ?? g.attributes.position.count) / 3
const di = (h, banda) => h.v.maglie.filter(q => q.banda === banda)
const punto = new THREE.Vector3(), M = new THREE.Matrix4()

// La parete interna è la seconda metà del profilo al tornio. Fra due
// meridiani il raggio disponibile scende fino all'apotema del poligono.
function profilo(g, altezza, lati) {
  const p = g.attributes.position, anelli = []
  for (let i = 0; i < p.count; i += lati + 1) {
    const y = p.getY(i) * 1000, r = p.getX(i) * 1000
    if (!anelli.length && y < altezza - .01) continue
    anelli.push([r, y])
    if (r < .1) break
  }
  return y => {
    for (let j = 1; j < anelli.length; j++) {
      const [r, a] = anelli[j - 1], [R, b] = anelli[j]
      if (y >= b - 1e-5 && a > b) return (r + (R - r) * (a - y) / (a - b)) * Math.cos(Math.PI / lati)
    }
    return 0
  }
}
function misura(h, nome) {
  const [bordo, r, base, n, fondo] = misure[nome], parti = di(h, 0)
  const vetro = parti.find(q => q.o.material.transparent).o
  assert.ok(!vetro.material.depthWrite)
  const { position: P } = vetro.geometry.attributes
  const dentro = nome === 'boccale' ? null : profilo(vetro.geometry, bordo, n)
  let minimo = Infinity, maxY = -Infinity, labbro = 0
  for (let i = 0; i < P.count; i++) {
    const y = P.getY(i) * 1000
    minimo = Math.min(minimo, y)
    maxY = Math.max(maxY, y)
    if (y >= bordo - .05) labbro = Math.max(labbro, Math.hypot(P.getX(i), P.getZ(i)) * 1000)
  }
  // Il boccale con le lenti non è un tornio solo e la birra la mette in piano lo shader:
  // qui contano orlo, piede e raggio, entro un millimetro da quelli usati nel sorso.
  if (nome === 'boccale') {
    assert.ok(Math.abs(minimo + base) < 1 && Math.abs(maxY - bordo) < 1 && Math.abs(labbro - r) < 1, `${minimo} ${maxY} ${labbro}`)
    assert.equal(parti.filter(q => q.pieno).length, 2)
    return
  }
  assert.ok(Math.abs(minimo + base) < .001 && Math.abs(maxY - bordo) < .001 && Math.abs(labbro - r) < .01)
  const liquido = parti.find(q => q.pieno).o
  const p = liquido.geometry.attributes.position
  let oltre = -Infinity, altezza = -Infinity, fuori = null
  for (let livello = 4; livello <= 100; livello++) {
    cose.metti(h, I, livello / 100)
    vetro.getMatrixAt(h.i, M)
    assert.ok(M.equals(I))
    liquido.getMatrixAt(h.i, M)
    let cima = -Infinity
    for (let i = 0; i < p.count; i++) {
      punto.fromBufferAttribute(p, i).applyMatrix4(M).multiplyScalar(1000)
      const {x, y, z} = punto
      assert.ok(y >= fondo - .001)
      cima = Math.max(cima, y)
      if (y >= bordo) continue
      const d = Math.hypot(x, z) - dentro(y)
      if (d > oltre) { oltre = d; fuori = [livello, i, x, y, z] }
    }
    assert.ok(cima + 1e-5 >= altezza)
    altezza = cima
  }
  assert.ok(oltre < -.05, `${nome} oltre parete di ${oltre} mm in ${fuori}`)
  console.log(nome, 'margine parete', (-oltre).toFixed(2), 'mm')
  if (nome === 'bombardino') {
    const canna = parti.find(q => !q.pieno && !q.o.material.transparent).o.geometry.attributes.position
    const bocca = new THREE.Vector3(.012 - .07 * Math.sin(.28), .05 + .07 * Math.cos(.28), .006)
    let distanza = Infinity
    for (let i = 0; i < canna.count; i++) {
      punto.fromBufferAttribute(canna, i)
      distanza = Math.min(distanza, punto.distanceTo(bocca))
      if (punto.y < .045) assert.ok(Math.hypot(punto.x, punto.z) * 1000 < dentro(punto.y * 1000))
    }
    assert.ok(distanza < .002)
  }
}

function servizio(h) {
  const g = di(h, 0).find(q => q.o.material.transparent).o.geometry
  const p = g.attributes.position
  for (const [x, y] of [[100, 20], [-80, 90], [-30, -100], [70, -120], [-130, -30]]) {
    let minimo = Infinity
    for (let i = 0; i < p.count; i++) {
      if (Math.hypot(p.getX(i) * 1000 - x, p.getY(i) * 1000 - y) < 43)
        minimo = Math.min(minimo, p.getZ(i) * 1000)
    }
    assert.ok(Math.abs(minimo - 8) < .001)
  }
}

function cambio(h, nome) {
  const fisso = cose.prendi(nome)
  const tavolo = new THREE.Matrix4().compose(new THREE.Vector3(1, 2, 3),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(.2, 1, -.4)), new THREE.Vector3(.9, 1.1, 1))
  const fondo = (misure[nome]?.[4] ?? 0) * .001
  const centro = new THREE.Vector3(0, fondo, 0).applyMatrix4(tavolo)
  const cp = new THREE.Vector3()
  cose.metti(h, I)
  cose.posa(fisso, tavolo, .23)
  for (let i = 0; i < 16; i++) {
    const b = i % 2
    cose.guarda(cp.set(1, 2, 3 + b * 14), 8)
    assert.equal(fisso.banda, b)
    assert.deepEqual(h.v.bande, [2 - b, b])
    for (const q of h.v.maglie) {
      q.o.getMatrixAt(fisso.i, M)
      if (q.banda !== b) {
        assert.equal(punto.setFromMatrixColumn(M, 1).length(), 0)
        continue
      }
      assert.ok(q.o.visible)
      assert.ok(punto.set(0, fondo, 0).applyMatrix4(M).distanceTo(centro) < 1e-6)
      const k = q.pieno ? .23 : 1
      assert.ok(Math.abs(punto.setFromMatrixColumn(M, 1).length() - 1.1 * k) < 1e-6)
    }
  }
  cose.lascia(fisso)
  assert.equal(cose.fermi.length, 0)
}
for (const nome of [...Object.keys(misure), 'magnum', 'vassoio']) {
  const h = cose.prendi(nome)
  const prima = FORME[nome]().reduce((s, [g]) => s + tri(g), 0)
  const ora = [0, 1].map(b => di(h, b).reduce((s, {o}) => s + tri(o.geometry), 0))
  console.log(nome, ora, prima)
  assert.equal(ora[1], prima)
  for (const {o} of di(h, 0)) {
    const g = o.geometry
    for (const a of Object.values(g.attributes)) assert.ok(a.array.every(Number.isFinite))
    assert.ok(g.index.array.every(i => i < g.attributes.position.count))
  }
  if (misure[nome]) misura(h, nome)
  if (nome === 'vassoio') servizio(h)
  cambio(h, nome)
  cose.lascia(h)
  assert.deepEqual(h.v.bande, [0, 0])
}
cose.togli()
assert.equal(scena.children.length, 0)
