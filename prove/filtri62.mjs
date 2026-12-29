import assert from 'node:assert/strict'
import { Nitidezza } from '../src/nitidezza.js'
import { Finitura } from '../src/finitura.js'
import { tratto62 } from './tratto62.js'
const r = { getContext:()=>({getExtension:()=>null}) }
const s = { nitida:new Nitidezza(r), finitura:new Finitura(r) }
const filtri = () => [s.finitura.mFine, s.nitida.mFilo, s.nitida.mFiloRete,s.nitida.mTempo]
const dopo = filtri()
tratto62(s,true)
const prima = filtri()
for (const [k,m] of prima.entries()) {
  assert.notEqual(m,dopo[k])
  assert.equal(m.uniforms,dopo[k].uniforms)
  assert.deepEqual(m.defines,dopo[k].defines)
  if (k === 3) {
    assert.equal(m.fragmentShader.replace('const vec4 uFiltro=vec4(.5,0.,0.,0.);','uniform vec4 uFiltro;'),dopo[k].fragmentShader)
    assert.equal(m.uniforms.uFiltro,s.nitida.mFiloRete.uniforms.uFiltro)
    continue
  }
  assert.match(m.fragmentShader,/const float uTratto=0\.;/)
  assert.equal(m.fragmentShader.replace('; const float uTratto=0.;',',uTratto;'),dopo[k].fragmentShader)
}
for (const a of [false,true,false]) {
  tratto62(s,a)
  filtri().forEach((m,k)=>assert.equal(m,(a?prima:dopo)[k]))
}
console.log('Quattro materiali A/B, storia e parametri comuni, ripristino riuscito')
