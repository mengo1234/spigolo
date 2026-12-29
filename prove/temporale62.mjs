// Fornisce al banco EGL i veri programmi, definizioni, pesi e scarti di
// Halton dell'ingranditore. Si avvia con python3 prove/temporale62.py
import { FATTORI, STRETTE } from '../src/risoluzione.js'
import { PerspectiveCamera } from 'three'
import { Nitidezza } from '../src/nitidezza.js'

if (!process.argv.includes('--shader')) {
  console.log('Per avviare le sequenze usa python3 prove/temporale62.py')
  process.exit(0)
}

const N = new Nitidezza({ getContext: () => ({ getExtension: () => true }),
  shadowMap: {}, info: {}, setRenderTarget() {}, render() {} })
const camera = new PerspectiveCamera()
const dati = {}
for (const nome of ['mPassi', 'mGuarda', 'mPrimo', 'mSecondo', 'mTempo', 'mTempoNativo', 'mFilo', 'mFiloRete']) {
  const m = N[nome]
  if (!m) continue
  const definizioni = Object.entries(m.defines).map(([k, v]) => '#define ' + k + ' ' + v)
  dati[nome] = [
    '#version 300 es', 'precision highp float; precision highp int; precision highp sampler2D;',
    '#define varying in', ...definizioni,
    m.glslVersion ? '' : 'layout(location=0) out vec4 colore;\n#define gl_FragColor colore',
    m.fragmentShader
  ].join('\n')
}
for (const scala of new Set([...Object.values(FATTORI), ...STRETTE].filter(Boolean))) {
  N.misura(Math.round(144 / scala), Math.round(96 / scala), 144, 96, true)
  dati['filtro'+scala] = [true, false].map(prima => {
    N.prima62 = prima
    camera.updateProjectionMatrix()
    N.sposta(camera)
    N.mostra(camera, N.foto.texture, N.foto.depthTexture)
    return { uFiltro:N.mTempo.uniforms.uFiltro.value.toArray(),uTratto:N.mFilo.uniforms.uTratto.value }
  })
  N.i = 0
  dati[scala] = Array.from({ length: 72 }, () => {
    camera.updateProjectionMatrix()
    N.sposta(camera)
    return N.mTempo.uniforms.uSposta.value.toArray()
  })
}
N.libera()
console.log(JSON.stringify(dati))
