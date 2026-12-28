// Le 64 persone lontane mantengono la loro frequenza. Conta le righe passate da Three.js a texSubImage2D.
import assert from 'node:assert/strict'
import { DataTexture, RGBAFormat, FloatType } from 'three'
import { WebGLTextures } from 'three/src/renderers/webgl/WebGLTextures.js'
import { WebGLProperties } from 'three/src/renderers/webgl/WebGLProperties.js'
import { Persone, QUALITA } from '../src/persone.js'
import { manda } from '../src/persone-ossa.js'
import { RIGA, comune, datiOssa as D } from '../src/persone-corpo.js'

const misura = process.argv.includes('--misura'), no = () => {}
const P = Object.assign(Object.create(Persone.prototype), {
  Q: QUALITA.ultra, riparo: { pensa: () => true, gesto: no }, aggiornaRif: no, posaCose: no
})
const gente = Array.from({length:64}, (_,riga) => ({
  riga, gruppo: {}, rif: { stato: 'festa' }, liv: 3, prima: 3, mix: 1, davanti: false,
  corpo: { quadro(h, i) { D[i*RIGA+1] += h; manda(i) } }, m: {}, d: {}, t: 0, resto: 0, maglie: []
}))
const T = comune.ossaT.value = new DataTexture(D, RIGA/4, D.length/RIGA, RGBAFormat, FloatType)
// È simulata solo la chiamata al driver. Accorpamento e caricamento sono quelli del gioco.
const righe = []
const stato = {
  bindTexture: no, activeTexture: no, pixelStorei: no, texStorage2D: no, getParameter: () => 0,
  texSubImage2D(dest, livello, x, y, w, h, formato, tipo, dati) {
    assert.equal(x, 0)
    assert.equal(w, RIGA/4)
    assert.equal(dati, D)
    for (let j = 0; j < h; ++j) righe.push(y + j)
  }
}
const gl = { createTexture: () => ({}), texParameteri: no, RGBA: RGBAFormat, FLOAT: FloatType, RGBA32F: 34836 }
const scheda = new WebGLTextures(gl, {has: () => false, get: no}, stato, WebGLProperties(),
  {maxTextureSize: 4096}, {convert: v => v}, {memory: {textures: 0}})

function giro(attese) {
  for (const p of gente) {
    P.muovi(p, 1/60, 0, false, false)
    const i = RIGA*p.riga+860
    assert.deepEqual([...D.subarray(i,i+4)], [p.liv, p.prima, Math.fround(p.mix), 1])
  }
  righe.length = 0
  scheda.setTexture2D(T, 0)
  if (attese && !misura) assert.deepEqual(righe, attese)
  return righe.length * RIGA * 4
}
const piena = giro(), fermi = giro([])
assert.equal(piena, D.byteLength)
Object.assign(gente[5], {liv:2, prima:3, mix:.3})
const inCambio = giro([5])
gente[5].mix = .7
gente[8].resto = .16
const inMoto = giro([5,8])
assert(D[RIGA*8+1] > 0)
gente[5].mix = 1
const fine = giro([5])
console.log('Byte caricati da Three.js', {piena, fermi, inCambio, inMoto, fine})
if (!misura) {
  assert.equal(fermi, 0)
  assert.equal(inCambio, 4*RIGA)
  assert.equal(inMoto, 8*RIGA)
  assert.equal(fine, 4*RIGA)
}
