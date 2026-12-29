import assert from 'node:assert/strict'
import { ShaderLib } from 'three'
import { materia } from '../src/luce.js'
import { officina, panniPista } from '../src/folla.js'

// Le sagome in pista sono deformate dalle pose, non da uno scheletro.
// La scelta del programma deve funzionare anche con skinning disattivato.
for(const i of [43,3,4,0,1,2,5,6,9]) {
  const m=officina.materialePersona(panniPista(i))
  const s={...ShaderLib.standard,uniforms:{...ShaderLib.standard.uniforms},skinning:false}
  m.onBeforeCompile(s)
  assert.equal(s.uniforms.uMateria,materia(m))
  assert.deepEqual(s.uniforms.uMateria.value.toArray(),[1,0,1])
  for(const programma of [s.vertexShader,s.fragmentShader]) assert.match(programma,/#define MOSSO\b/)
  assert.match(s.fragmentShader,/ferite\(vRiposo\)/)
  assert.match(s.fragmentShader,/luceStoffa\(reflectedLight/)
  m.dispose()
}
console.log('Nove completi mobili, tinta e neve meteorologica conservate')
