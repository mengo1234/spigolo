// Chi non serve scende dalla scheda, chi serve torna, e chi non si può rifare non si tocca. node prove/magazzino.mjs
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { Magazzino, posePiccole, REGOLE, peso, rifacibile } from '../src/magazzino.js'
let ora = 1000; performance.now = () => ora
const props = new WeakMap(), r = { properties: { get: (o) => { let q = props.get(o); if (!q) props.set(o, (q = {})); return q }, has: (o) => props.has(o) }, renderBufferDirect() {}, initTexture(t) { this.properties.get(t).__webglTexture = {}; salite.push(t) } }, salite = []
const guardia = { quando: (f) => { f(); return Promise.resolve() } }, strizza = { ok: true, passo() {}, stretta: (t) => !!r.properties.get(t).__webglTexture?.stretta, adatta: (t) => t.colorSpace === THREE.SRGBColorSpace, metti: (t) => strette.push(t) }, strette = [], M = new Magazzino(r, guardia, strizza)
const tela = (n) => ({ width: n, height: n, complete: true }), T = (im, x = {}) => { const t = new THREE.Texture(im); Object.assign(t, x); t.addEventListener('dispose', () => { delete r.properties.get(t).__webglTexture; via.push(t) }); r.initTexture(t); return t }, via = []
const scena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(), G = new THREE.SphereGeometry(1, 8, 6); G.computeBoundingSphere()
const cosa = (t, x, resto = {}) => { const o = new THREE.Mesh(G, new THREE.MeshStandardMaterial({ map: t, ...resto })); o.position.x = x; scena.add(o); return o }
const lupo = T(tela(1024)), vicino = T(tela(1024)), visto = T(tela(1024)), piccola = T(tela(128)), chiusa = T({ width: 1024, height: 1024, data: null }), muta = T(tela(1024)); muta.userData.resta = true
const oLupo = cosa(lupo, 500), oV = cosa(vicino, -30), oVisto = cosa(visto, 900); cosa(piccola, 500); cosa(chiusa, 500); cosa(muta, 500)
// una pila a fogli come quelle dei muri: per risalire chiede tutti i fogli
const pila = new THREE.DataArrayTexture({ BYTES_PER_ELEMENT: 1, subarray: () => null }, 1024, 1024, 3); pila.userData.strati = [1, 2, 3]; pila.addEventListener('dispose', () => { delete r.properties.get(pila).__webglTexture; via.push(pila) }); r.initTexture(pila); cosa(pila, 500); pila.clearLayerUpdates()
scena.updateMatrixWorld(true)
const gira = async (sec) => { for (let i = 0; i < sec * 20; i++) { ora += 50; r.renderBufferDirect(cam, scena, G, oVisto.material, oVisto); M.passo(scena, cam); await null; await null } }
await gira(3); assert.equal(via.length, 0, 'troppo presto')
await gira(5); assert.deepEqual(new Set(via), new Set([lupo, pila]), 'scendono solo le lontane mai viste'); assert.equal(pila.layerUpdates.size, 3)
await gira(40); assert.equal(via.length, 2, 'chi è vicino o si disegna resta'); assert(M.sulla(vicino) && M.sulla(visto) && M.sulla(chiusa) && M.sulla(muta) && M.sulla(piccola))
salite.length = 0; oLupo.position.x = 50; oLupo.updateMatrixWorld(true); await gira(2); assert.deepEqual(salite, [lupo], 'ci si avvicina: torna da sola'); assert(M.sulla(lupo))
oLupo.visible = false; await gira(15); assert(M.sulla(lupo), 'non sale e scende di continuo'); await gira(12); assert(!M.sulla(lupo)); oLupo.visible = true; await gira(2); assert(M.sulla(lupo))
{ const t = T(tela(512)), o = cosa(t, 500); o.updateMatrixWorld(true); await gira(8); assert(!M.sulla(t)); r.initTexture(t); r.renderBufferDirect(cam, scena, G, o.material, o); salite.length = 0; await gira(2); assert.equal(salite.length, 0, 'disegnata prima che tornasse: non sale due volte') }
{ // le forme: finché c'è posto restano, oltre il tetto scendono le lontane che non si vedono da più tempo, e poche per volta risalgono
  const forma = (n) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1); g.addEventListener('dispose', () => giu.push(g)); return g }, giu = [], mat = new THREE.MeshStandardMaterial()
  const L = [500, 600, -20, 700].map((x, i) => { const o = new THREE.Mesh(forma(400000), mat); o.position.x = x; o.updateMatrixWorld(true); scena.add(o); ora += 100 * i; r.renderBufferDirect(cam, scena, o.geometry, mat, o); return o }), viva = L[3], mossa = L[1].geometry; mossa.attributes.position.usage = THREE.DynamicDrawUsage; M.F.delete(mossa); r.renderBufferDirect(cam, scena, mossa, mat, L[1])
  const vai = async (s) => { for (let i = 0; i < s * 20; i++) { ora += 50; r.renderBufferDirect(cam, scena, viva.geometry, mat, viva); M.passo(scena, cam); await null } }
  await vai(15); assert.equal(giu.length, 0, 'c’è posto: non scende niente'); const era = REGOLE.tetto; REGOLE.tetto = 1; await vai(12); assert.deepEqual(giu, [L[0].geometry], 'solo la lontana ferma: non la vicina, non chi si vede, non chi si muove'); await vai(30); assert(giu.includes(L[2].geometry), 'la vicina scende solo dopo tanto'); REGOLE.tetto = era
  assert(!L[0].geometry.userData.scende); let n = 0; r.renderBufferDirect = ((v) => function (...q) { return v.apply(this, q) })(r.renderBufferDirect); M.risale = 9e6; const f = M.F.get(L[0].geometry); r.renderBufferDirect(cam, scena, L[0].geometry, mat, L[0]); assert(!f.su, 'questo fotogramma è pieno: aspetta'); M.risale = 0; r.renderBufferDirect(cam, scena, L[0].geometry, mat, L[0]); assert(f.su) }
{ const via = [], g = { RGBA32F: 1, RGBA16F: 2, texStorage3D: (...q) => via.push(q) }; posePiccole({ getContext: () => g }); g.texStorage3D(9, 1, 1, 5, 1, 28); g.texStorage3D(9, 1, 7, 5, 1, 28); assert.deepEqual(via, [[9, 1, 2, 5, 1, 28], [9, 1, 7, 5, 1, 28]]) }
{ // si stringe solo un colore fermo, senza buchi e che serve; se cambia, risale intero
  const c = T(tela(1024), { colorSpace: THREE.SRGBColorSpace }), f = T(tela(1024), { colorSpace: THREE.SRGBColorSpace }), o = cosa(c, -5), o2 = cosa(f, -5, { alphaTest: 0.5 }); o.updateMatrixWorld(true); o2.updateMatrixWorld(true); strette.length = 0
  await gira(3); assert(!strette.includes(c)); await gira(8); assert(strette.includes(c) && !strette.includes(f) && !strette.includes(vicino)); const g = r.properties.get(c).__webglTexture; g.stretta = {}; g.versioneStretta = c.version; await gira(2); assert(M.strette.has(c)); const n = via.length; c.version++; ora += 50; M.passo(scena, cam); assert.equal(via[n], c) }
assert(!rifacibile(new THREE.VideoTexture({ videoWidth: 2 }))); assert.equal(Math.round(peso(lupo) / 1048576 * 10) / 10, 5.3); assert(REGOLE.fermo > 10000)
console.log(`scese ${M.scesi} (${M.mb.toFixed(0)} MB), tornate ${M.saliti}\ntutto ok`)
