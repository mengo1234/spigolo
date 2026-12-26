// node prove/luce-stoffa.mjs — materiali effettivi della tuta e delle divise.
import assert from 'node:assert/strict'
import { ShaderLib } from 'three'
import { tu } from './giocatore-nodo.mjs'
import { ARMADIO } from '../src/progressi.js'
const { Atleta } = await import('../src/atleta.js')
import { LUCE_STOFFA } from '../src/luce-stoffa.js'
import { materiale, POSTO, DISEGNO, carica } from '../src/persone-corpo.js'
import { divisa } from '../src/corpo-vero.js'
import { DIVISA } from '../src/figure-azione.js'
import { officina, materialeGente } from '../src/folla.js'
import { vesti } from '../src/persone-guardaroba.js'

function programma(m){
  const q={...ShaderLib.standard, uniforms:{}}
  m.onBeforeCompile(q)
  const f=q.fragmentShader
  assert.ok(f.includes(LUCE_STOFFA))
  assert.equal(f.split('luceStoffa(reflectedLight,').length,2)
  assert.ok(f.indexOf('luceStoffa(reflectedLight,')>f.indexOf('#include <lights_fragment_end>'))
  return q
}
for(const a of [tu.atleta,new Atleta('maestro',ARMADIO.tuta[0].c)]){
  assert.equal(a.lungaManica.value,.457)
  a.manica(.5) // si entra al banco prima di disegnare la giacca
  const {uniforms:u,fragmentShader:f}=programma(a.maglia.material)
  assert.equal(u.uManica.value,.5)
  a.manica(.457)
  assert.equal(u.uManica.value,.457)
  assert.equal(programma(a.maglia.material).uniforms.uManica,u.uManica)
  for(const {id,c} of ARMADIO.tuta){
    a.colora(c)
    for(const [k,col] of Object.entries({cG:'giacca',cS:'spalle',cL:'filo',cP:'pantaloni'}))
      assert.equal(u[k].value.getHex(),c[col],id+' '+col)
  }
  assert.ok(f.indexOf('vec3 fer=ferite')<f.indexOf('stoffa *= (1. - neve)'))
  assert.ok(f.includes('metalnessFactor=.67*(1.-neve)'))
  assert.ok(!f.includes('outgoingLight+=diffuseColor.rgb*('))
}
assert(ARMADIO.tuta.some(q=>q.id==='soccorso'))
await carica()
for(const seme of [5,12,23]){
  const spec=divisa(seme)()
  for(const posto of [POSTO.sopra,POSTO.gambe])assert.ok(spec.capi.some(p=>p.posto===posto&&p.disegno===DISEGNO.banda))
}
for(const tipo of ['sciatore','sciatrice','piumino','dj','cameriera','anni80']){
  const spec=vesti(tipo,31)
  assert.ok(spec.capi.some(p=>p.posto===POSTO.sopra||p.posto===POSTO.sotto),tipo)
}
const f=programma(materiale().m).fragmentShader
assert.ok(f.indexOf('float fondoTela')<f.indexOf('gRuvido = mix(gRuvido, .34, ca)'))
assert.ok(f.includes('gStoffa *= 1. - ca'))
for(const p of [officina.vestito(32),{...officina.vestito(5),divisa:DIVISA}]){
  const {fragmentShader:s}=programma(officina.materialePersona(p))
  assert.ok(s.includes('ferite(vRiposo)'))
}
programma(materialeGente)
console.log(ARMADIO.tuta.length,'tute, giocatore e maestro, tre divise, sei figuranti e sagome lontane')
