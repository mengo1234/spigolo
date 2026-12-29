// La tavola dietro al sipario: nasce coi pezzi montati, entra in fila dalla guardia una volta sola e per l'immagine giusta, e al primo uso non manca niente.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as THREE from 'three'
import { Guardia } from '../src/guardia.js'
const fila = [], r = { renderBufferDirect() { fila.push('disegnato') }, getRenderTarget: () => hdr, properties: { get: () => ({}) } }, hdr = { texture: {} }
const G = new Guardia(r), m = new THREE.MeshStandardMaterial(), maglie = [new THREE.Mesh(new THREE.BoxGeometry(), m), new THREE.SkinnedMesh(new THREE.BoxGeometry(), m)], cam = new THREE.PerspectiveCamera(), scena = new THREE.Scene()
G.viva = true; G.ora = scena
r.renderBufferDirect(cam, scena, null, new THREE.MeshBasicMaterial(), new THREE.Mesh(new THREE.BoxGeometry()), null); assert.equal(G.camera, cam); assert.equal(G.dove, hdr); G.fila.length = 0
G.prepara(maglie, scena, G.camera); assert.equal(G.fila.length, 2, 'una maglia semplice e una con le ossa vogliono due programmi'); assert(G.fila.every((q) => q.dove === hdr), 'preparate per l’immagine che si usa in partita')
for (const q of G.fila) G.stato(q.m).set(q.k, 2); G.fila.length = fila.length = 0
for (const o of maglie) r.renderBufferDirect(cam, scena, o.geometry, m, o, null); assert.equal(fila.length, 2, 'al primo uso si disegnano subito'); assert.equal(G.fila.length, 0)
const S = readFileSync('src/scena.js', 'utf8'); assert(/sipario && libero && !this\.tavolaPronta/.test(S) && /arreda\(mondo, x, z\) \{\s*if \(!this\.macchina\.telefono\) posaDi\(this\)/.test(S), 'scena.js la prepara dietro al sipario')
console.log('tavola pronta prima del sipario: bene')
