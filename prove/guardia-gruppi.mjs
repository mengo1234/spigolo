// La guardia ricorda tutti i materiali di un oggetto che ne ha più d'uno, e li ricontrolla solo se cambiano forma o materiale. node prove/guardia-gruppi.mjs
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { Guardia } from '../src/guardia.js'
let disegni = 0, controlli = 0; const nulla = new WeakMap()
const r = { renderBufferDirect() { disegni++ }, getRenderTarget: () => null, setRenderTarget() {}, compile() {}, getContext: () => ({ fenceSync: () => 1, getSyncParameter: () => 1, SIGNALED: 1, deleteSync() {} }), properties: { get: (m) => nulla.get(m) ?? nulla.set(m, { programs: new Map([['p', { isReady: () => true, getUniforms() {}, getAttributes() {} }]]) }).get(m) } }
const G = new Guardia(r), vede = G.vede; G.vede = function (...a) { controlli++; return vede.apply(this, a) }
const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(), M = [0, 1, 2].map(() => new THREE.MeshStandardMaterial()), tanti = new THREE.Mesh(new THREE.BoxGeometry(), M), uno = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial())
G.ora = S; G.viva = true
const quadro = () => { disegni = controlli = 0; G.finisci(9); for (const m of tanti.material) r.renderBufferDirect(cam, S, tanti.geometry, m, tanti, null); r.renderBufferDirect(cam, S, uno.geometry, uno.material, uno, null); G.passo(9); return [disegni, controlli] }
assert.deepEqual(quadro(), [0, 4]) // niente è pronto: non si disegna niente
quadro(); quadro(); assert.deepEqual(quadro(), [4, 0]) // tutto pronto: si disegna senza ricontrollare
tanti.geometry = new THREE.BoxGeometry(2); assert.equal(quadro()[1], 3); assert.deepEqual(quadro(), [4, 0]) // forma nuova: si ricontrollano tutti e tre
tanti.material = [M[0], new THREE.MeshStandardMaterial(), M[2]]; assert.deepEqual(quadro(), [3, 1]); quadro(); quadro(); assert.deepEqual(quadro(), [4, 0]) // materiale nuovo: aspetta solo lui
M[2].needsUpdate = true; assert.equal(quadro()[1], 1)
console.log('guardia: più materiali ricordati, ricontrollati solo se cambiano')
