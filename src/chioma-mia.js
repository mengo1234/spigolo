// I capelli di chi gioca, quando il casco non c'è (volato in una caduta o in una rissa): ciocche vere, gli stessi tagli della gente (capelli.js), schiacciate da una mattina di casco.
// Nascono la prima volta che servono, a fettine, e stanno nel gruppo della testa come il casco. Il materiale è suo e leggero: non tocca il programma dei corpi.
import * as THREE from 'three'
import { taglioPiano, gonfia, PASSO, SCALA } from './capelli.js'
import { FIBRA } from './fibra-capelli.js'

const MIEI = { tu: { taglio: 'spettinato', testa: 'tu', seme: 2, tinta: 0x4a3120 }, maestro: { taglio: 'scalato', testa: 'maestro', seme: 1, tinta: 0x3a2a20 } }, Z0 = .018
let M = null
/** Il materiale delle ciocche, uno per tutti: il colore viene dai vertici. */
export function materiaChioma() {
  if (M) return M; M = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .62, vertexColors: true, alphaToCoverage: true }); M.name = 'chioma-mia'; M.customProgramCacheKey = () => 'chioma-mia'
  M.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 uvp; attribute vec3 tan3; varying vec2 vUvp; varying vec3 vTan;').replace('#include <fog_vertex>', '#include <fog_vertex>\nvUvp = uvp; vTan = normalize(normalMatrix * tan3);')
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vUvp; varying vec3 vTan; float gLu_ = 0.; ${FIBRA}\nfloat caso_(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      float qx = vUvp.x * 32., se = floor(qx), a = clamp((fract(qx) - .02) / .96, 0., .999), v = clamp((fract(vUvp.y * 16.) - .01) / .98, 0., 1.), cls = floor(se / 8.), nf = cls < .5 ? 5. : cls < 1.5 ? 12. : 34.;
      float fil = a * nf, id = floor(fil), r1 = caso_(vec2(id, se)), px = max(fwidth(fil), .001), dett = 1. - smoothstep(.5, 1.4, px), fv = max(fwidth(v), .004);
      float al = clamp((.66 + .34 * r1 - v) / fv + .5, 0., 1.), mez = .56 - .42 * smoothstep(.5, 1., v) * r1; al *= mix(min(1., 2. * mez), clamp((mez - abs(fract(fil) - .5)) / px + .5, 0., 1.), dett); if (al < .12) discard; diffuseColor.a = smoothstep(.12, .75, al);
      vec3 fi = fibraCapelli(a, v, se, dett, 0., nf); diffuseColor.rgb *= fi.x * mix(.62, 1., smoothstep(0., .45, v)) * mix(1., .66 + .68 * r1, .3 + .7 * dett); gLu_ = smoothstep(.02, .35, v) * (.6 + .8 * r1);`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      { float fondo = mix(.42, 1., smoothstep(.12, .55, v)); reflectedLight.indirectDiffuse = mix(reflectedLight.indirectDiffuse, diffuseColor.rgb * dot(reflectedLight.indirectDiffuse / (diffuseColor.rgb + .004), vec3(.333)), .55) * fondo; reflectedLight.indirectSpecular *= .12 * fondo; } // fra le ciocche arriva poco cielo, e non è blu
      #if NUM_DIR_LIGHTS > 0
      { vec3 V = normalize(vViewPosition), L = directionalLights[0].direction, H = normalize(L + V), T = normalize(vTan + normal * fi.y * .18); float t1 = dot(T, H), t2 = dot(normalize(T - normal * .16), H), om = clamp(dot(reflectedLight.directDiffuse, vec3(.33)) / max(1e-4, dot(diffuseColor.rgb * directionalLights[0].color, vec3(.33)) * RECIPROCAL_PI), 0., 1.);
        reflectedLight.directSpecular *= .3; reflectedLight.directSpecular += directionalLights[0].color * gLu_ * (om * (.040 * pow(max(0., 1. - t1 * t1), 46.) + diffuseColor.rgb * .55 * pow(max(0., 1. - t2 * t2), 12.))) + directionalLights[0].color * gLu_ * diffuseColor.rgb * .30 * min(1., om / max(.06, dot(normal, L))) * pow(clamp(dot(-V, L), 0., 1.), 4.); } // controluce: om / (n·L) è l'ombra vera, quindi si accende solo il bordo dove il sole arriva
      #endif`)
  }
  return M
}
/** Dal pezzo di capelli.js (spazio del corpo a riposo) al gruppo della testa: origine al centro, il viso guarda −z, come i caschi. */
function geometria(z, C) {
  const n = z.n, P = new Float32Array(n * 3), N = new Float32Array(n * 3), T = new Float32Array(n * 3), U = new Float32Array(n * 2), F = new Float32Array(n * 3), base = new THREE.Color(C.tinta), luci = [base, base, base.clone().multiplyScalar(.70), base.clone().multiplyScalar(1.28), base], p = [0, 0, 0]
  for (let i = 0; i < n; i++) { const o = i * PASSO, h = o >> 1; for (let a = 0; a < 3; a++) p[a] = z.i16[h + a] * SCALA; gonfia(p, C.taglio, C.testa, C.seme, .6); P.set([-p[0], p[1] - 1.706, -(p[2] - Z0)], i * 3); N.set([-z.i8[o + 6] / 127, z.i8[o + 7] / 127, -z.i8[o + 8] / 127], i * 3); const u = new Uint16Array(z.i16.buffer, z.i16.byteOffset + (h + 5) * 2, 2); U[i * 2] = u[0] / 65535; U[i * 2 + 1] = u[1] / 65535; luci[z.u8[o + 9]].toArray(F, i * 3) }
  for (let k = 0; k < z.i.length; k += 6) { const a = z.i[k], b = z.i[k + 5]; for (const j of [a, a + 1, b, b + 1]) for (let e = 0; e < 3; e++) T[j * 3 + e] += P[b * 3 + e] - P[a * 3 + e] }
  const g = new THREE.BufferGeometry(); for (const [k, A, s] of [['position', P, 3], ['normal', N, 3], ['tan3', T, 3], ['uvp', U, 2], ['color', F, 3]]) g.setAttribute(k, new THREE.BufferAttribute(A, s)); g.setIndex(new THREE.BufferAttribute(z.i, 1)); return g
}
/** Si chiama a ogni quadro col casco in testa o no: la prima volta che manca pettina, poi mostra e nasconde. s: lo Sciatore. */
export function chiomaMia(s, nuda, tipo = 'tu') {
  const Q = s.chioma_; if (!Q && !nuda) return
  if (!Q) { const C = MIEI[tipo] ?? MIEI.tu; s.chioma_ = { C, g: taglioPiano(C.taglio, 0, C.testa, C.seme), m: null }; return }
  if (!Q.m) { const t = performance.now(); let r; while (!(r = Q.g.next()).done) if (performance.now() - t > 3) return; Q.m = new THREE.Mesh(geometria(r.value, Q.C), materiaChioma()); Q.m.name = 'chioma'; Q.m.castShadow = Q.m.receiveShadow = true; Q.m.userData.finito = true; s.testa.add(Q.m) }
  Q.m.visible = nuda
}
