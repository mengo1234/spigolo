// node prove/patina-mobile.mjs · il corpo in vista e la vera trama a livello base.
import assert from 'node:assert/strict'
import * as T from 'three'
import { senzaPiede } from '../src/luce.js'
import { tramaRumore } from '../src/paesaggio-trame.js'
const { tu } = await import('./giocatore-nodo.mjs')

function provaMateriale(m, o) {
  const tipo = m.isMeshPhysicalMaterial ? 'physical' : 'standard'
  const shader = T.ShaderLib[tipo]
  const s = { ...shader, uniforms: { ...shader.uniforms }, skinning: !!o.isSkinnedMesh }
  m.onBeforeCompile(s)
  assert(s.fragmentShader.includes('#include <lights_physical_fragment>'))
  return s
}
const materiali = new Map()
tu.gruppo.traverseVisible(o => {
  if (o.isMesh) for (const m of [o.material].flat()) if (m.fog && m.isMeshStandardMaterial) materiali.set(m, o)
})
senzaPiede(tu.gruppo)
const nomi = new Set()
for (const [m, o] of materiali) {
  const s = provaMateriale(m, o)
  assert(s.vertexShader.includes('#define MOSSO') && s.fragmentShader.includes('#define MOSSO'))
  assert(s.uniforms.uMateria.value.x > 0 && !s.uniforms.uMateria.value.y)
  nomi.add(m.name || m.customProgramCacheKey().split(':')[0].slice(0,20))
}
assert(materiali.size && nomi.has('corpo') && nomi.has('attrezzi') && nomi.has('zaino'))
const fisso = provaMateriale(new T.MeshStandardMaterial(), {})
assert(!fisso.fragmentShader.includes('#define MOSSO'))
console.log('Materiali illuminati visibili con patina solidale', materiali.size, [...nomi].join(', '))

const { fog_vertex, fog_pars_fragment } = T.ShaderChunk
assert(fog_vertex.includes('vPosa = position * length( modelMatrix[ 0 ].xyz )'))
const obliqua = fog_pars_fragment.match(/vec2 q = vPosa\.xy \+ vPosa\.z \* vec2\( ([.\d]+), ([-.\d]+) \);/)
assert(obliqua)
const a = Number(obliqua[1]), b = Number(obliqua[2])
assert(Math.abs(Math.hypot(a, b) - 1) < 1e-6)
assert(fog_pars_fragment.includes('vec2 q = abs( N.y ) > .7 ? P.xz : vec2( abs( N.x ) > abs( N.z ) ? P.z : P.x, P.y );'))
const t = tramaRumore(), { width: n, data } = t.image
assert.equal(t.wrapS, T.RepeatWrapping)
assert.equal(t.wrapT, T.RepeatWrapping)
assert.equal(t.magFilter, T.LinearFilter)
function leggi(u, v, canale) {
  const x = n*u - .5, y = n*v - .5, X = Math.floor(x), Y = Math.floor(y), p = x-X, q = y-Y
  const indice = i => (i % n + n) % n
  const campione = (i,j) => data[(indice(j)*n + indice(i))*4 + canale]/255
  return (campione(X,Y)*(1-p) + campione(X+1,Y)*p)*(1-q)
       + (campione(X,Y+1)*(1-p) + campione(X+1,Y+1)*p)*q
}
// Superficie piatta orizzontale, nessuna neve, normale costante e distanza < 60 m.
// A ruvidità .62 un piccolo scarto può cambiare il tipo di riflesso calcolato.
function punto(x,y) {
  const c = i => leggi(x*.37, y*.37, i)
  return [1 + (c(0)-.5)*.10 + (c(2)-.5)*.07, .62 + (c(3)-.5)*.16]
}
for (const hz of [30,60]) {
  const movimento = Array.from({length: 2*hz+1}, (_,i) => -20*i/hz)
  const prima = movimento.map(z => punto(1,z))
  const dopo = movimento.map(() => punto(1,0))
  const cambi = L => L.filter((p,i) => i && (p[1]>.62) !== (L[i-1][1]>.62)).length
  assert(cambi(prima) > 0)
  assert.equal(cambi(dopo),0)
  const ampiezza = (L,i) => Math.max(...L.map(p=>p[i])) - Math.min(...L.map(p=>p[i]))
  assert.equal(ampiezza(dopo,0) + ampiezza(dopo,1),0)
  console.log(hz + ' Hz, cambi a .62', cambi(prima), '→', cambi(dopo), 'escursione ruvidità', ampiezza(prima,1).toFixed(4), '→ 0')
}
// Si muove il campione sulla stoffa, invece dell'intera persona. Nessun asse è piatto.
for (const [x,y] of [[1,0],[0,1],[a,b]]) {
  const valori = new Set(Array.from({length:65}, (_,i) => punto(x*i/64,y*i/64)[1]))
  assert(valori.size > 32)
}
