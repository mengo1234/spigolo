// Le 64 persone lontane mantengono la loro frequenza. Conta le righe che three.js riceverebbe.
import assert from 'node:assert/strict'
import { DataTexture, RGBAFormat, FloatType } from 'three'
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
function giro() {
  const v = T.version
  for (const p of gente) {
    P.muovi(p, 1/60, 0, false, false)
    const i = RIGA*p.riga+860
    assert.deepEqual([...D.subarray(i,i+4)], [p.liv, p.prima, Math.fround(p.mix), 1])
  }
  const bytes = T.version === v ? 0 : T.updateRanges.length ? T.updateRanges.length * RIGA * 4 : D.byteLength
  T.clearUpdateRanges()
  T.onUpdate?.()
  return bytes
}
const piena = giro(), fermi = giro()
assert.equal(piena, D.byteLength)
Object.assign(gente[5], {liv:2, prima:3, mix:.3})
const inCambio = giro()
gente[5].mix = .7
gente[8].resto = .16
const inMoto = giro()
assert(D[RIGA*8+1] > 0)
gente[5].mix = 1
const fine = giro()
console.log('Byte richiesti a three.js', {piena, fermi, inCambio, inMoto, fine})
if (!misura) {
  assert.equal(fermi, 0)
  assert.equal(inCambio, 4*RIGA)
  assert.equal(inMoto, 8*RIGA)
  assert.equal(fine, 4*RIGA)
}
