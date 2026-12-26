// node prove/guanti-posati.mjs
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import { carica, Mano } from '../src/mani.js'
import { guantiPosati } from '../src/guanti-posati.js'

// Come in una partita, le mani vere sono già in memoria.
const fetchIniziale = globalThis.fetch
try {
  globalThis.fetch = async p => new Response(await readFile(new URL('../public' + p, import.meta.url)))
  await carica()
} finally {
  globalThis.fetch = fetchIniziale
}
const originale = new Mano(1, 'guanto', null, 1)
const prima = originale.maglia.geometry.attributes.position.array.slice()
const colori = new Set(), pose = new Set(), v = new THREE.Vector3()

// Centro, angolo, semilati e ingombri sul piano dei tavoli di terrazza.js.
// I caschi sono racchiusi in un cerchio di raggio 18 cm, i piatti in 13,4 cm.
const tavoli = [
  [-.48, .065, .6, 1.1, .26, [[-.88, .1, .18], [-.1, 0, .09]]],
  [.195, .065, 2.4, 1.1, .26, [[.55, -.08, .18], [.5, -.21, .134], [-.3, .21, .134], [-.15, -.05, .09]]],
  [-.805, .20, .8, 1, .41, [[-.45, -.21, .134], [0, .21, .134], [.82, .12, .18]]],
]
for (const [k, [x, z, giro, w, d, oggetti]] of tavoli.entries()) {
  const tipo = 'guanti' + k, paio = await guantiPosati(tipo)
  assert.equal(paio.length, 1)
  assert.equal(await guantiPosati(tipo), paio)
  const [[g, m, pieno, intera]] = paio
  assert(intera && !pieno && g.index && g.index.count / 3 < 21000)
  colori.add(m.color.getHex())
  const { position: p, cuci, normal, ombra, taglio } = g.attributes
  assert(!g.attributes.skinWeight && !g.attributes.skinIndex)
  for (const a of Object.values(g.attributes)) assert(a.count === p.count && a.array.every(Number.isFinite))
  const shader = { ...THREE.ShaderLib.standard, uniforms: {} }
  m.onBeforeCompile(shader)
  assert(shader.vertexShader.includes('vPz=taglio*.2;') && shader.vertexShader.includes('vNoR=versoTrama;'))
  assert(shader.fragmentShader.includes('CUCI(') && shader.uniforms.uAccento)
  let bordo = Infinity, vicino = Infinity
  for (const lato of [-1, 1]) {
    const contatti = new Set(), volume = new THREE.Box3()
    const inizio = lato < 0 ? 0 : p.count / 2
    for (let i = inizio; i < inizio + p.count / 2; i++) {
      assert(Math.abs(v.fromBufferAttribute(normal, i).length() - 1) < .001)
      volume.expandByPoint(v.fromBufferAttribute(p, i))
      assert(v.x * lato > .001 && Math.sign(ombra.getY(i) - .5) === lato, 'Guanti sovrapposti')
      if (v.y < .001) contatti.add(cuci.getX(i))
      const u = x + v.x * Math.cos(giro) + v.z * Math.sin(giro)
      const t = z + v.z * Math.cos(giro) - v.x * Math.sin(giro)
      bordo = Math.min(bordo, w - Math.abs(u), d - Math.abs(t))
      for (const [a, b, r] of oggetti) vicino = Math.min(vicino, Math.hypot(u - a, t - b) - r)
    }
    assert.equal(volume.min.y, 0)
    assert(volume.max.y > .035 && volume.max.y < .054)
    for (const t of [2, 3, 4, 5, 6, 10, 14]) assert(contatti.has(t), 'Appoggio mancante ' + t)
    pose.add(volume.min.z)
  }
  assert(bordo > .01 && vicino > .01, 'Ingombro sul tavolo')
  // Il punto di riposo della mano destra è lo stesso delle cuciture originali.
  for (let i = 0; i < prima.length; i++) assert(Math.abs(taglio.getComponent(p.count / 2 + Math.floor(i / 3), i % 3) * .2 - prima[i]) < .000004)
  console.log(tipo, g.index.count / 3, 'triangoli, bordo e vicini a', Math.round(bordo * 1000), 'e', Math.round(vicino * 1000), 'mm')
}
assert.equal(colori.size, 3)
assert.equal(pose.size, 6)
assert.deepEqual(originale.maglia.geometry.attributes.position.array, prima)
