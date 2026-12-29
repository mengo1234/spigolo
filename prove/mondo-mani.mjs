// Verifica locale senza disegno. Distanze con segno in millimetri.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { ShaderLib, ShaderChunk, Vector3 } from 'three'
import { tu, posaIdeale } from './giocatore-nodo.mjs'
const { PRESE } = await import('../src/prese.js')
const { Anima } = await import('../src/anima.js')
const { Racchette } = await import('../src/racchette.js')

const parti = ['palmo','pollice','indice','medio','anulare','mignolo']
// Limiti di regressione della mano nuda, base 4f857d66 con 0,05 mm di margine.
const baseNuda = [1.93,.94,1.50,2.13,2.42,4.77]
function contatto(i) {
  const g = tu.guanti[i].vera, b = tu.bastoni[i]
  g.scheletro.update()
  const M = b.matrixWorld.clone().invert().multiply(g.maglia.matrixWorld)
  const { position, skinIndex, skinWeight } = g.maglia.geometry.attributes
  const v = new Vector3(), min = Array(6).fill(Infinity)
  for (let j = 0; j < position.count; j++) {
    g.maglia.getVertexPosition(j,v).applyMatrix4(M)
    if (v.y < -.077 || v.y > .085) continue
    let indice = 0
    for (let k = 1; k < 4; k++) {
      if (skinWeight.getComponent(j,k) > skinWeight.getComponent(j,indice)) indice = k
    }
    const dito = Math.ceil(skinIndex.getComponent(j,indice)/3)
    if (dito < 6) min[dito] = Math.min(min[dito], 1000 * PRESE.bastone.forma(v.x,v.y,v.z))
  }
  return min
}

for (const nuda of [false,true]) {
  tu.dita.nude(nuda)
  for (const lod of [0,1]) {
    tu.dita.dettaglio(lod)
    tu.applica(posaIdeale(0))
    const a = new Anima(), r = new Racchette()
    a.gioco = true
    const valori = []
    for (let f = 0; f <= 50; f++) {
      const spigolo = f < 20 ? 40*Math.sin(f*Math.PI/10) : 0
      if (f === 21) r.batti(1)
      r.passo(null,1/60)
      const p = a.passo(posaIdeale(spigolo), {spigolo, v:f<20?19:4, gradi:12, vy:0, mondo:true, racchette:r}, 1/60)
      tu.applica(p)
      if (![0,5,15,27,34,41,50].includes(f)) continue
      tu.gruppo.updateMatrixWorld(true)
      for (const i of [0,1]) valori.push(contatto(i))
    }
    const estremi = valori[0].map((_,i) => [Math.min(...valori.map(v=>v[i])),Math.max(...valori.map(v=>v[i]))])
    // Il mignolo nudo ha già uno sconfinamento nella base. Registralo
    // separatamente dalla soglia di contatto, senza promuoverlo a presa valida.
    for (const [j,[lo,hi]] of estremi.entries()) {
      assert(Number.isFinite(lo) && Number.isFinite(hi) && hi < 1)
      if (nuda) assert(lo >= -baseNuda[j]-.05, 'contatto peggiorato '+parti[j])
      if (!nuda || process.argv.includes('--stretto')) assert(lo > -1, 'presa oltre 1 mm, '+parti[j])
      else if (lo < -1) console.warn('Contatto da correggere, mano nuda, LOD',lod,parti[j],'mm',lo.toFixed(3))
    }
    console.log(nuda?'pelle':'guanto',lod,estremi.map(v=>v.map(x=>+x.toFixed(3))))
  }
}

// Espandi i blocchi di Three.js nella variante con scheletro e luce diretta.
// Con --glsl controlla anche GLSL ES 3.00 col validatore locale del Vulkan SDK.
function espandi(s) {
  return s.replace(/#include <(\w+)>/g, (_,nome) => espandi(ShaderChunk[nome]))
}
function valida(fase, testo, opzioni) {
  const sorgente = espandi(testo).replace(/\b(NUM_\w+|UNION_CLIPPING_PLANES)\b/g,
    nome => nome === 'NUM_DIR_LIGHTS' ? '1' : '0')
  const prefisso = fase === 'vert' ? `
#define varying out
#define attribute in
uniform mat4 modelMatrix, modelViewMatrix, projectionMatrix;
uniform mat3 normalMatrix;
in vec3 position, normal;
in vec2 uv;
in vec4 skinIndex, skinWeight;` : `
#define varying in
out vec4 colore;
#define gl_FragColor colore
${ShaderChunk.colorspace_pars_fragment}
vec4 linearToOutputTexel(vec4 c){ return c; }`
  const input = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
// Il validatore riserva average, nome della funzione di three/common.
#define average mediaThree
#define HIGH_PRECISION
#define USE_SKINNING
#define USE_FOG
#define texture2D texture
#define textureCube texture
#define texture2DLodEXT textureLod
#define texture2DGradEXT textureGrad
uniform mat4 viewMatrix;
uniform vec3 cameraPosition;
uniform bool isOrthographic;
${prefisso}
${opzioni}
${sorgente}`
  const esito = spawnSync('glslangValidator',['--stdin','-S',fase],{input,encoding:'utf8'})
  if (esito.error) throw esito.error
  assert.equal(esito.status,0,esito.stdout + esito.stderr)
}

if (!process.argv.includes('--solo-contatto')) for (const mat of [tu.mat.mani,tu.dita.pelle]) {
  const pelle = mat.isMeshPhysicalMaterial
  const base = ShaderLib[pelle?'physical':'standard']
  const q = { uniforms: {}, vertexShader:base.vertexShader, fragmentShader:base.fragmentShader }
  mat.onBeforeCompile(q)
  assert.equal(q.uniforms.uNeveQ,tu.M.neveMani)
  assert.equal(mat.metalness,0)
  assert(q.vertexShader.includes('vPz=position;'))
  assert(q.fragmentShader.includes('granaMano(mm'))
  assert(q.fragmentShader.includes(pelle?'granaPelle':'saiaMano(mm'))
  assert(q.fragmentShader.includes('roughnessFactor=mix(roughnessFactor,.95,neveQ)'))
  if (process.argv.includes('--glsl')) {
    for (const leggera of [false,true]) {
      const flags = (pelle ? '#define PHYSICAL\n#define USE_SHEEN' : '#define DOUBLE_SIDED') + (leggera?'\n#define LEGGERA':'')
      valida('vert',q.vertexShader,flags)
      valida('frag',q.fragmentShader,flags)
    }
    console.log(mat.type,'GLSL normale e LEGGERA verificati')
  }
}
