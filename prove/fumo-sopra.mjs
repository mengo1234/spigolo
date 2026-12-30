// Il fumo unito nell'ultima passata: chi sta davanti si salta nella foto e si disegna dopo, una volta sola; senza fumo, o senza passate, tutto resta com'era. Uso: node prove/fumo-sopra.mjs
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { FONDO, SOPRA, davanti, disegnaDopo, spegniSopra } from '../src/fumo-sopra.js'
import { Mirino } from '../src/mirino.js'
const scena = new THREE.Scene(), sole = new THREE.DirectionalLight(), spento = new THREE.Group(); spento.visible = false; spento.add(new THREE.PointLight()); scena.add(sole, spento); scena.fog = new THREE.Fog(0xffffff)
const g = new THREE.BufferGeometry(); g.setDrawRange(0, 6); let chiamate = 0; const o = davanti(Object.assign(new THREE.Mesh(g), { onBeforeRender() { chiamate++ } })); scena.add(o)
const disegna = () => { o.onBeforeRender(null, scena, null, g, null, null); const n = g.drawRange.count; o.onAfterRender(null, scena, null, g, null, null); assert.equal(g.drawRange.count, 6, 'la geometria torna intera'); return n }
const foto = { width: 1920, height: 1080, depthTexture: new THREE.Texture() }; let dipinti = []
const r = { autoClear: true, setRenderTarget(d) { this.dove = d }, render(s) { dipinti.push([...s.children]); assert.equal(this.autoClear, false); assert.equal(FONDO.uFondoQui.value.z, 1); assert.equal(FONDO.tFondoQui.value, foto.depthTexture) } }
assert.equal(disegna(), 6, 'senza passate si disegna'); SOPRA.chi = true; assert.equal(disegna(), 6, 'senza fumo si disegna'); SOPRA.chi = false; disegnaDopo(r, scena, null, foto, null); assert.equal(dipinti.length, 0, 'senza fumo nessun giro in più')
SOPRA.chi = true; SOPRA.u.uFumo.value.x = 3; assert.equal(disegna(), 0, 'col fumo si salta nella foto'); disegna(); SOPRA.chi = false; assert.equal(disegna(), 6); disegnaDopo(r, scena, null, foto, 'schermo')
assert.deepEqual(dipinti, [[sole, o]], 'una volta sola, con le luci accese della scena'); assert.equal(r.dove, 'schermo'); assert.equal(r.autoClear, true); assert.equal(o.parent, scena, 'resta al suo posto'); assert.equal(FONDO.uFondoQui.value.z, 0); assert.notEqual(FONDO.tFondoQui.value, foto.depthTexture, 'mai la distanza della foto mentre la si disegna'); assert.equal(chiamate, 5)
disegnaDopo(r, scena, null, foto, null); assert.equal(dipinti.length, 1); SOPRA.chi = true; disegna(); spegniSopra(); SOPRA.chi = false; disegnaDopo(r, scena, null, foto, null); assert.equal(dipinti.length, 1, 'il quadro dopo riparte da zero'); assert.equal(SOPRA.u.uFumo.value.x, 0)
const m = new Mirino(), q = m.geometry.drawRange.count; SOPRA.chi = true; SOPRA.u.uFumo.value.x = 3; m.onBeforeRender(null, null, null, m.geometry); assert.equal(m.geometry.drawRange.count, 0); m.onAfterRender(null, null, null, m.geometry); assert.equal(m.geometry.drawRange.count, q); console.log('tutto giusto')
