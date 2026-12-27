// La carne vera sotto i vestiti: monconi, torace e ventre aperti, brandelli. Le forme le scolpisce strumenti/carne.py; qui si caricano e si bagnano.
// Una sola pelle per tutte: colore, incavo, lucido e mollezza stanno nei vertici, la grana fine nasce nello shader. Il molle cede verso il basso e trema.
import * as THREE from 'three'
import { senzaPiede } from './luce.js'

export const PEZZI = ['braccio', 'gamba', 'torace', 'ventre', 'lembo']
const FORME = new Map(), radice = () => import.meta.env?.BASE_URL ?? '/'
export const battito = { value: 0 }
let pelle = null

/** La forma: subito vuota, piena appena arriva. */
export function forma(nome) {
  let g = FORME.get(nome); if (g) return g; g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0], 3)); FORME.set(nome, g)
  g.userData.pronta = fetch(`${radice()}carne/${nome}.bin`).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer() }).then((q) => {
    const [n, m] = new Uint32Array(q, 0, 2), r = new Float32Array(q, 8, 1)[0], B = new Int16Array(q, 16, n * 10), C = new Uint8Array(q, 16, n * 20), P = new Float32Array(n * 3), N = new Int8Array(n * 4), K = new Uint8Array(n * 4), E = new Uint8Array(n * 4), S = new Int8Array(q, 16, n * 20)
    for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) P[i * 3 + k] = B[i * 10 + k] / 32767 * r; for (let k = 0; k < 4; k++) { N[i * 4 + k] = S[i * 20 + 8 + k]; K[i * 4 + k] = C[i * 20 + 12 + k]; E[i * 4 + k] = C[i * 20 + 16 + k] } }
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 4, true)); g.setAttribute('tinta', new THREE.BufferAttribute(K, 4, true)); g.setAttribute('modo', new THREE.BufferAttribute(E, 4, true)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(q.slice(16 + n * 20, 16 + n * 20 + m * 2)), 1)); g.computeBoundingSphere(); g.userData.piena = true
  }).catch((e) => { console.warn('carne', nome, e.message); FORME.delete(nome) })
  return g
}

export function carnale() {
  if (pelle) return pelle; const m = pelle = senzaPiede(new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0, side: THREE.DoubleSide, envMapIntensity: 1.3 }), 0)
  m.onBeforeCompile = (s) => {
    s.uniforms.uBatte = battito
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 tinta, modo; varying vec4 vTin, vMod; varying vec3 vP; uniform float uBatte;')
      .replace('#include <begin_vertex>', `vTin = vec4(tinta.rgb * tinta.rgb, tinta.a); vMod = modo; vP = position; vec3 giu = normalize(vec3(0., -1., 0.) * mat3(modelMatrix));
  vec3 transformed = position + modo.y * (giu * .075 + normal.xyz * .014 * sin(uBatte * 5.2 + position.x * 5. + position.z * 7.) + giu * .012 * sin(uBatte * 2.1 + position.z * 3.));`)
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec4 vTin, vMod; varying vec3 vP; uniform mat3 normalMatrix; float cUmido;
vec3 cH(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx) * 2. - 1.; }
float cG(vec3 x){ vec3 i=floor(x),f=fract(x),u=f*f*f*(f*(f*6.-15.)+10.); // a gradiente: non fa i quadretti
#define G_(a,b,c) dot(cH(i+vec3(a,b,c)),f-vec3(a,b,c))
  return mix(mix(mix(G_(0,0,0),G_(1,0,0),u.x),mix(G_(0,1,0),G_(1,1,0),u.x),u.y),mix(mix(G_(0,0,1),G_(1,0,1),u.x),mix(G_(0,1,1),G_(1,1,1),u.x),u.y),u.z); }
float cN(vec3 x){ x = mat3(.80,.36,-.48,-.60,.48,-.64,0.,.80,.60) * x; return .5 + .85 * cG(x); }`)
      .replace('#include <color_fragment>', `{ float dc = length(vViewPosition); if (dc < .5 && dc < .3 + .2 * fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584))))) discard; } // svanisce addosso alla camera, come la persona
  float cA = cN(vP * 9.), cB = cN(vP * 34. + 7.), cAo = pow(vTin.a, .62), cVel = smoothstep(.46, .78, cA * .7 + cB * .3 + (1. - vTin.a) * .20); // il velo di sangue: più spesso negli incavi
  vec3 cc = vTin.rgb * (.82 + .36 * cB); cc = mix(cc, cc * vec3(.72, .16, .13) + vec3(.045, .0006, .0014), cVel * .74); diffuseColor.rgb = cc * mix(vec3(.30, .08, .07), vec3(.80, .50, .45), cAo); cUmido = clamp(vMod.x * .75 + cVel * .45, 0., 1.);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(.58, .17, cUmido) + (cB - .5) * .12;')
      .replace('#include <normal_fragment_maps>', `{ float pix = max(length(dFdx(vP)), length(dFdy(vP))), ga = .030 * (1. - smoothstep(.02, .07, pix)), gb = .0060 * (1. - smoothstep(.006, .020, pix)); if (ga > .0005) {
  vec3 q = vP * 11., g = (vec3(cN(q + vec3(.12, 0, 0)), cN(q + vec3(0, .12, 0)), cN(q + vec3(0, 0, .12))) - cN(q)) / .12 * 11. * ga; if (gb > .0002) { q = vP * 46.; g += (vec3(cN(q + vec3(.15, 0, 0)), cN(q + vec3(0, .15, 0)), cN(q + vec3(0, 0, .15))) - cN(q)) / .15 * 46. * gb; }
  normal = normalize(normal - normalMatrix * g * inversesqrt(max(1e-12, dot(normalMatrix[0], normalMatrix[0])))); } }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += diffuseColor.rgb * vec3(.16, .020, .016) * cAo; // la luce che passa nella carne')
      .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= cAo; reflectedLight.indirectSpecular *= vTin.a * .8; reflectedLight.directSpecular *= smoothstep(.05, .6, vTin.a) * 1.3;')
  }
  m.customProgramCacheKey = () => 'carne'; return m
}
export function pezzo(nome) { const o = new THREE.Mesh(forma(nome), carnale()); o.castShadow = nome !== 'torace' && nome !== 'ventre'; o.receiveShadow = true; o.frustumCulled = false; return o }
