// Punti di scambio fra la maglia in movimento sulla banchina e quella sul veicolo.
// Usiamo la geometria vera, senza caricare l'atlante di immagini o l'avatar del giocatore.
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { Group, Matrix4, ShaderLib, Vector3 } from 'three'

const gancio = registerHooks({ load(url, contesto, poi) {
  const file = poi(url, contesto)
  if (url.endsWith('/folla.js')) return { ...file, source: file.source.toString().replace('banca ??= atlante().then', 'banca ??= Promise.resolve().then') }
  if (url.endsWith('/tavola-scena.js')) return { ...file, source: 'export const inTavolaAPiedi = null, siedi = null' }
  if (url.endsWith('/sciatore.js')) return { ...file, source: 'export const BRACCIA = null, posaIdeale = null' }
  return file
} })
const { Figuranti } = await import('../src/figuranti.js')
const { folla } = await import('../src/folla.js')
const { genteSeduta, genteCabina, POSTI_CABINA } = await import('../src/veicoli.js')
const { allaPorta } = await import('../src/imbarco-npc.js')
gancio.deregister()
const F = await folla()
const L = 150, fune = 3.62
function linea(nome, posti, da, a, cabina = false) {
  const passo = cabina ? .9 : posti === 2 ? 2.3 : 1.2
  return {
    sempre: true, // qui si misura la maglia: tutti i posti pieni (chi sale davvero lo decide chi-sale.js)
    nome, posti, tipo: cabina ? 'cabinovia' : 'seggiovia', L,
    punto: s => [0, s], giro: () => 0, suolo: () => 0, quota: () => fune,
    valle0: [0, 0], monte0: [0, L], nastro: { y: 0, zN: 7.4 },
    corsa: { T: 360, n: 40, ogni: 9, da, a, quando: d => d / passo, passo: () => passo },
  }
}
const vicino = (x, y, tolleranza = .00002) => assert.ok(Math.abs(x - y) < tolleranza, x + ' ≠ ' + y)
const righe = new Matrix4()
for (const [nome, n, da, a] of [['Blosegg', 2, 3.4, L - 3.4], ['Malga Calice', 4, .6, L + 2.6], ['Saxner', 6, -2.2, L + 2.2], ['Enzian', 8, -2.6, L + 2.6]]) {
  const imp = linea(nome, n, da, a), K = imp.corsa
  const fig = new Figuranti(imp, new Group(), F)
  const [fila] = fig.gente, { seduta, chi } = fila.geometry.attributes
  const arrivo = genteSeduta(F, n).attributes.position
  const vertice = (p, j) => [p.getX(j), p.getY(j), p.getZ(j)].join()
  const tutti = new Set(Array.from({ length: seduta.count }, (_, j) => vertice(seduta, j)))
  for (let j = 0; j < arrivo.count; j++) assert.ok(tutti.has(vertice(arrivo, j)), nome + ' vertice ' + j)
  assert.equal(chi.count, seduta.count)
  assert.ok(chi.array.every(Number.isFinite))
  assert.equal(chi.getW(0), Math.fround(imp.nastro.zN))
  for (const [m, base] of [[fila.material, ShaderLib.standard], [fila.customDepthMaterial, ShaderLib.depth]]) {
    const shader = { ...base }
    m.onBeforeCompile(shader)
    assert.match(shader.vertexShader, /transformed=mix\(transformed,seduta/)
    if (base === ShaderLib.standard) assert.match(shader.vertexShader, /objectNormal=mix\(objectNormal,ns/)
  }
  for (const valle of [true, false]) {
    const s = valle ? Math.max(da, .5) : Math.min(a, L - .5)
    const tempo = K.quando(s - da) - K.ogni
    fig.muovi(0, valle ? 0 : L, tempo + (valle ? -1e-6 : 1e-6), 0)
    assert.ok(fila.count > 0)
    const indice = Array.from({ length: fila.count }, (_, k) => k).find(k => valle ? fig.mosse.getX(k) > .9999 : fig.mosse.getZ(k) % 64 < 1e-4) // sopra i 64 c’è il numero della squadra
    assert.notEqual(indice, undefined)
    fila.getMatrixAt(indice, righe)
    vicino(righe.elements[12], 2.5)
    vicino(righe.elements[13] + fig.mosse.getW(indice), fune)
    vicino(righe.elements[14], s)
    vicino(righe.elements[10], 1)
  }
  fig.muovi(1e4, 0, 0, 0)
  assert.equal(fila.visible, false)
  console.log(nome, arrivo.count, 'vertici sul sedile, entrambe le stazioni verificate')
}
const imp = linea('Racines-Giovo', 8, -6.4, L + 6.4, true), K = imp.corsa
const fig = new Figuranti(imp, new Group(), F)
await fig.pronti
assert.equal(fig.piedi.length, 8)
const cabina = genteCabina(F).attributes.position, v = new Vector3(), q = new Vector3()
for (const valle of [true, false]) {
  const s = valle ? -.2 : L - 1.2, tempo = K.quando(s - K.da)
  fig.muovi(0, valle ? 0 : L, tempo + (valle ? -1e-6 : 1e-6), 0)
  let a = 0
  for (let k = 0; k < 4; k++) {
    const o = fig.piedi[k], posto = POSTI_CABINA[k], vero = F.persona('cabina', posto.giacca, 1)
    assert.ok(o.visible)
    assert.equal(o.geometry, o.userData.senza)
    assert.equal(o.geometry.index.count, vero.index.count)
    vicino(o.morphTargetInfluences[6], 1)
    o.updateMatrixWorld()
    for (let j = 0; j < vero.attributes.position.count; j++) {
      o.getVertexPosition(j, v).applyMatrix4(o.matrixWorld)
      q.fromBufferAttribute(cabina, a++).add(new Vector3(2.5, fune, s))
      vicino(q.distanceTo(v), 0)
      for (let c = 0; c < 3; c++) vicino(o.geometry.attributes.color.array[j * 3 + c], vero.attributes.color.array[j * 3 + c])
    }
  }
  assert.equal(a, cabina.count)
  let persone = Infinity, colonne = Infinity
  for (let f = 0; f < (valle ? 18 : 13) * 60; f++) {
    const tempo = f / 60
    const fila = [3, 1, 2, 0].map((k, j) => allaPorta(POSTI_CABINA[k], j, valle, tempo, .9))
    for (const [j, p] of fila.entries()) {
      for (let k = 0; k < j; k++) persone = Math.min(persone, Math.hypot(p.x - fila[k].x, p.z - fila[k].z))
      for (const z of [3, 10.4]) colonne = Math.min(colonne, Math.hypot(Math.abs(p.x) - 4.55, p.z - z))
    }
  }
  assert.ok(persone > .68 && colonne > .62)
  console.log('Cabina a', valle ? 'valle' : 'monte', a, 'vertici sulle panche, distanze minime in m', { persone, colonne })
}
