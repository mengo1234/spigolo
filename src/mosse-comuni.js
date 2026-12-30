// Le mosse del viso stanno una volta sola sulla scheda, in due trame da 1,3 MB (posizioni e normali), e le leggono tutte le teste. Prima three.js ne faceva una copia per testa: 6,3 MB l'una.
// Un punto della pelle si trova da sé (gl_VertexID); ciglia e peli dicono di quale punto di pelle sono figli (attributo `figlio`).
import * as THREE from 'three'
const LARGA = 1024
const riga = (M, per) => { const n = M[0].length / 3, H = Math.ceil(n * M.length / LARGA), d = new Uint16Array(LARGA * H * 4), f = THREE.DataUtils.toHalfFloat; M.forEach((m, k) => { for (let i = 0; i < n; i++) for (let e = 0; e < 3; e++) d[(k * n + i) * 4 + e] = f(m[i * 3 + e] * per) }); const t = new THREE.DataTexture(d, LARGA, H, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; t.name = 'mosse'; return t }
/** p: un pezzo di comune (testa-nuova.js) con le sue mosse. Le posizioni sono in centimetri: è la stessa trama che usano le barbe. */
export const trame = (p) => p.trame ??= { value: riga(p.mosse, 100), norme: p.mosseN && { value: riga(p.mosseN, 1) }, n: p.mosse[0].length / 3, quante: p.mosse.length }
/** Aggiunge le mosse a un programma. T: trame(); pesi: { value: Float32Array }, lo stesso per tutta la testa. */
export function muovi(sh, T, pesi, { figlio = false, norme = false } = {}) {
  norme = norme && T.norme; Object.assign(sh.uniforms, { uMosse: { value: T.value }, uPesi: pesi }, norme ? { uNorme: T.norme } : {})
  sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
uniform highp sampler2D uMosse; uniform float uPesi[${T.quante}]; ${norme ? 'uniform highp sampler2D uNorme;' : ''} ${figlio ? 'attribute float figlio;' : ''}
vec3 mossa_(highp sampler2D t){ vec3 d = vec3(0.); int v = ${figlio ? 'int(figlio + .5)' : 'gl_VertexID'}; for (int k = 0; k < ${T.quante}; k++) { float w = uPesi[k]; if (abs(w) < .002) continue; int i = k * ${T.n} + v; d += texelFetch(t, ivec2(i % ${LARGA}, i / ${LARGA}), 0).xyz * w; } return d; }`)
    .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += mossa_(uMosse) * .01;')
  if (norme) sh.vertexShader = sh.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nobjectNormal += mossa_(uNorme);')
}
