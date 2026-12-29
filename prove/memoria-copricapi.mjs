// Tre disegni grandi quanto i copricapi effettivi. Confronta ogni canale con la vecchia formula su ImageData.
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { caso } from '../src/banco.js'
import { trameDa } from '../src/copricapi.js'

let tele = 0
globalThis.document = { createElement() {
  tele++
  return { width: 0, height: 0, getContext() { return this }, getImageData() { return { data: this.data } } }
} }
assert.match(THREE.ShaderChunk.bumpmap_pars_fragment, /texture2D\( bumpMap, vBumpMapUv \)\.x/)
assert.match(THREE.ShaderChunk.roughnessmap_fragment, /texelRoughness\.g/)
const fondo = [38, 26, 18], cima = [168, 134, 98], ruvido = [.85,.42], macchie = .12
const byte = new Uint8ClampedArray(4)
let n = 0
for (const [w,h] of [[512,512],[1024,768],[512,2048]]) {
  let tela
  const { map, bumpMap, roughnessMap } = trameDa(w,h, x => {
    tela = x
    x.data = new Uint8ClampedArray(w*h*4)
    for (let i=0;i<w*h;i++) x.data[i*4] = i%256
  }, { fondo, cima, ruvido, macchie })
  assert.equal(tela.width, 0)
  assert.equal(tela.height, 0)
  assert.equal(bumpMap, roughnessMap)
  assert.equal(map.colorSpace, THREE.SRGBColorSpace)
  assert.equal(bumpMap.format, THREE.RGFormat)
  for (const t of [map, bumpMap]) {
    assert(t.flipY && t.generateMipmaps)
    assert.equal(t.minFilter, THREE.LinearMipmapLinearFilter)
    assert.equal(t.magFilter, THREE.LinearFilter)
    assert.equal(t.anisotropy, 8)
    assert(t.wrapS === THREE.RepeatWrapping && t.wrapT === t.wrapS)
    assert.equal(t.image.width, w)
    assert.equal(t.image.height, h)
    n += t.image.data.byteLength
  }
  const c = map.image.data, rg = bumpMap.image.data
  for (let i=0;i<w*h;i++) {
    const a = i%256, m = macchie * (caso(Math.floor(i%w/37),Math.floor(i/w/31))-.5)
    const t = Math.max(0,Math.min(1,a/255*1.15-.08+m))
    for (let k=0;k<3;k++) byte[k] = fondo[k]+(cima[k]-fondo[k])*t
    byte[3] = 255*(ruvido[0]+(ruvido[1]-ruvido[0])*t)
    if (rg[2*i]!==a || rg[2*i+1]!==byte[3] || c[4*i]!==byte[0] || c[4*i+1]!==byte[1] ||
      c[4*i+2]!==byte[2] || c[4*i+3]!==255) assert.fail('Canale diverso al pixel '+i+' della trama '+w+'×'+h)
  }
}
assert.equal(tele, 3)
assert.equal(n, 12*1024*1024)
console.log('Copricapi, 2.097.152 punti identici. Tre trame insieme, da 24 a 12 MiB di dati base.')
