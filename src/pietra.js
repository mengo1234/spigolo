// La pietra dei percorsi segreti: massi sfaccettati con la neve sopra, la stessa roccia del paesaggio.
import * as THREE from 'three'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { GLSL_ROCCIA } from './paesaggio.js'

export const caso = (a, b = 0) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v) }
function rumore3(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = x - i, v = y - j, w = z - k, f = (t) => t * t * (3 - 2 * t), a = f(u), b = f(v), c = f(w)
  const n = (p, q, r) => caso(p + r * 57.3, q + r * 13.7), m = (p, q, t) => p + (q - p) * t
  return m(m(m(n(i, j, k), n(i + 1, j, k), a), m(n(i, j + 1, k), n(i + 1, j + 1, k), a), b), m(m(n(i, j, k + 1), n(i + 1, j, k + 1), a), m(n(i, j + 1, k + 1), n(i + 1, j + 1, k + 1), a), b), c)
}
/** Creste e spaccature: 0–1. */
export const aspro = (x, y, z) => { const a = 1 - Math.abs(rumore3(x, y, z) * 2 - 1), b = 1 - Math.abs(rumore3(x * 2.3 + 5, y * 2.3, z * 2.3 + 9) * 2 - 1); return a * a * 0.68 + b * 0.32 }

/** Un masso di raggio circa 1: una palla tagliata da piani a caso, poi scheggiata. */
export function masso(seme, dettaglio = 7, alto = 1) {
  const base = new THREE.IcosahedronGeometry(1, dettaglio); base.deleteAttribute('uv'); base.deleteAttribute('normal')
  const g = mergeVertices(base, 1e-4), p = g.attributes.position, v = new THREE.Vector3(), piani = []
  for (let k = 0; k < 13; k++) { const y = 1 - 2 * (k + caso(seme, k)) / 13, a = k * 2.4 + caso(k, seme) * 2, r = Math.sqrt(1 - y * y); piani.push([new THREE.Vector3(r * Math.cos(a), y, r * Math.sin(a)), 0.62 + 0.26 * caso(seme + 3, k)]) }
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i)
    for (const [n, h] of piani) { const d = v.dot(n) - h; if (d > 0) v.addScaledVector(n, -d * 0.93) }
    v.multiplyScalar(1 + 0.2 * (aspro(v.x * 1.7 + seme, v.y * 1.7, v.z * 1.7) - 0.5) + 0.07 * (aspro(v.x * 5 + seme, v.y * 5, v.z * 5) - 0.5)); p.setXYZ(i, v.x * 1.15, v.y * alto, v.z * 1.1)
  }
  g.computeVertexNormals(); return g
}

/** Roccia con trama, crepe e neve dove si può posare. Va bene per maglie singole e a stampo. */
export function materialePietra(mondo, { neve = 1, lato = THREE.FrontSide } = {}) {
  const U = mondo.paesaggio.U, m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, metalness: 0, envMapIntensity: 0.5, side: lato })
  m.onBeforeCompile = (s) => {
    s.uniforms.uRoccia = U.uRoccia; s.uniforms.uRumore = U.uRumore
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vM, vW;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        #ifdef USE_INSTANCING
          mat4 MM=modelMatrix*instanceMatrix;
        #else
          mat4 MM=modelMatrix;
        #endif
        vM=(MM*vec4(position,1.)).xyz; vW=normalize(mat3(MM)*normal);`)
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vM, vW;\n${GLSL_ROCCIA}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 dn, d2; vec3 nw=normalize(vW); vec2 s=sasso(vM,nw,1./6.,dn), s2=sasso(vM,nw,1./1.7,d2);
        vec4 rr=texture2D(uRumore,vM.xz/7.);
        float nv=${neve.toFixed(2)}*smoothstep(.52,.74,nw.y+(s.y-.5)*.7+(rr.g-.5)*.5);
        diffuseColor.rgb=mix(pietra(s.x*.7+s2.x*.3,marmo(vM.xz),rr.b)*1.15,vec3(.82,.87,.95)*(.94+.1*rr.r),nv);`)
      .replace('#include <normal_fragment_maps>', 'normal=normalize(mix(normal+(viewMatrix*vec4(dn*1.0+d2*.6,0.)).xyz, normalize(normal+(viewMatrix*vec4(0.,.6,0.,0.)).xyz), nv*.8));')
  }
  m.customProgramCacheKey = () => `pietra${neve}`
  return m
}

/** Un arco naturale di roccia sopra la via: un tubo grosso e irregolare, piantato ai due lati. */
export function arcoRoccia({ mezzo, alto, spesso, seme = 1, piede = [0, 0], fondo = 1 }) {
  const NU = 40, NV = 18, pos = [], idx = []
  for (let i = 0; i <= NU; i++) {
    const t = i / NU, a = Math.PI * (1 - t), x = Math.cos(a) * mezzo, base = piede[0] + (piede[1] - piede[0]) * t, y = Math.sin(a) ** 0.8 * alto + base - (Math.abs(Math.cos(a)) > 0.98 ? 1.6 : 0)
    const nx = Math.cos(a), ny = Math.sin(a), r = spesso * (1 + 0.75 * Math.abs(Math.cos(a)) ** 2)
    for (let j = 0; j < NV; j++) {
      const b = j / NV * Math.PI * 2, c = Math.cos(b) * r, z = Math.sin(b) * r * fondo * 1.25, X = x + nx * c, Y = y + ny * c, k = 1 + 0.75 * (aspro(X * 0.42 + seme * 9, Y * 0.42, z * 0.42) - 0.5) + 0.25 * (aspro(X * 1.3, Y * 1.3 + seme, z * 1.3) - 0.5)
      pos.push(x + nx * c * k, y + ny * c * k, z * k)
    }
  }
  for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = i * NV + j, b = i * NV + (j + 1) % NV, c = a + NV, d = b + NV; idx.push(a, b, c, b, d, c) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals()
  return g
}
