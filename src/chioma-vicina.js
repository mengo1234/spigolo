// La chioma da vicino (chioma-donna.js) sulla persona: la maglia, il materiale e l'ombra. Segue le ossa della folla (la stessa trama dei corpi) e prende solo la luce della scena.
//   const c = await ChiomaVicina.nasce({ spec, riga, testa, vestito, taglio, seme }); maglia.add(c.o)    c.via()
import * as THREE from 'three'
import * as K from './persone-corpo.js'
import { cresce, taglioDonna } from './chioma-donna.js'

const lineare = (h) => [h >> 16, h >> 8 & 255, h & 255].map((x) => { x /= 255; return x < .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4 })
let trama = null, mat = null, buio = null
const caricaTrama = () => trama ??= new THREE.TextureLoader().loadAsync(K.cartella() + 'teste/ciocche.png').then((t) => { t.flipY = false; t.anisotropy = 8; t.colorSpace = THREE.NoColorSpace; return t })
const VERT = () => /* glsl */`
attribute vec4 ext; attribute vec3 tan3; attribute vec2 lungo; attribute float riga; attribute vec3 tintaA, tintaB;
uniform highp sampler2D ossaT; uniform float ora; uniform vec3 vento; varying vec4 vE; varying vec2 vU; varying vec3 vTg; flat varying vec3 vA, vB; varying float vRad;
vec3 gP, gN, gT;
void chioma(){
  int y = int(riga + .5); float k = lungo.x, h = 1. - k; vec3 w = vec3(h * h, 2. * h * k, k * k); vec4 a = vec4(0.), b = a, c = a; // testa, collo, petto: girandosi i capelli restano sulle spalle
  ivec3 o = ivec3(${K.INDICE.Head}, ${K.INDICE.Neck ?? 12}, ${K.INDICE.Spine2 ?? 11}) * 3; for (int i = 0; i < 3; i++) { a += w[i] * texelFetch(ossaT, ivec2(o[i], y), 0); b += w[i] * texelFetch(ossaT, ivec2(o[i] + 1, y), 0); c += w[i] * texelFetch(ossaT, ivec2(o[i] + 2, y), 0); }
  vec3 v = vento * mat3(modelMatrix) + texelFetch(ossaT, ivec2(207, y), 0).xyz; float f = length(v) + .001, q = ext.x * ext.x * .055 * (1. - exp(-f * .10)), se = ext.z * 6.3 + position.y * 9.; vec3 p = position + v / f * q * (1. + .3 * sin(ora * (2. + f * .7) + se)) + vec3(sin(ora * 1.1 + se), 0., cos(ora * .9 + se)) * ext.x * ext.x * .0022;
  vec4 P = vec4(p, 1.); gP = vec3(dot(a, P), dot(b, P), dot(c, P)); gN = vec3(dot(a.xyz, normal), dot(b.xyz, normal), dot(c.xyz, normal)); gT = vec3(dot(a.xyz, tan3), dot(b.xyz, tan3), dot(c.xyz, tan3));
  vE = ext; vU = uv; vA = tintaA; vB = tintaB; vRad = lungo.y;
}
`
const COPRE = /* glsl */`
uniform sampler2D ciocche; varying vec4 vE; varying vec2 vU; varying vec3 vTg; flat varying vec3 vA, vB; varying float vRad;
float copre(vec4 t){ float lod = max(0., log2(max(length(dFdx(vU * 1024.)), length(dFdy(vU * 1024.))))); return t.a * (1. + lod * .28) * smoothstep(0., .5, vRad + .10 + (t.r - .7) * .30); }
`
function materiale(t) {
  const U = { ossaT: K.comune.ossaT, ora: K.comune.ora, vento: K.comune.vento, ciocche: { value: t } }, vert = (s, norma) => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VERT()).replace('#include <begin_vertex>', (norma ? '' : 'chioma(); ') + 'vec3 transformed = gP;'); if (norma) s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', 'chioma(); vec3 objectNormal = normalize(gN);').replace('#include <fog_vertex>', '#include <fog_vertex>\nvTg = normalize(normalMatrix * gT);') }
  mat = new THREE.MeshPhysicalMaterial({ side: THREE.DoubleSide, roughness: .55, alphaToCoverage: true }); mat.name = 'chioma-vicina'; mat.shadowSide = THREE.DoubleSide; mat.customProgramCacheKey = () => 'chioma-vicina'
  mat.onBeforeCompile = (s) => {
    vert(s, true)
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + COPRE).replace('#include <map_fragment>', `vec4 tt = texture2D(ciocche, vU); diffuseColor.a = clamp((copre(tt) - .20) * 1.7 + (fract(vE.y * 7.31 + vE.z * 3.7) - .5) * .20, 0., 1.); if (diffuseColor.a < .06) discard;
      // radici più scure, punte più chiare; ogni ciuffo ha il suo tono, ogni capello il suo
      float fondo = clamp(vE.w, 0., 1.), punta = smoothstep(.35, 1., vE.x); vec3 cc = mix(vA, vB, clamp(tt.r * .62 + (vE.y - .5) * .24 + (vE.z - .5) * .42 + punta * .26 - .14, 0., 1.)); cc *= mix(.60, 1.1, tt.g) * mix(.66, 1., smoothstep(.0, .16, vE.x)); diffuseColor.rgb = cc;`)
      .replace('#include <lights_physical_pars_fragment>', `#include <lights_physical_pars_fragment>
float gT_ = 0., gO_ = 1.; vec3 gC_ = vec3(0.);
void Mia(const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight){
  vec3 T = normalize(vTg + geometryNormal * gT_), L = directLight.direction, V = geometryViewDir, H = normalize(L + V); float tl = dot(T, L), s_ = sqrt(max(0., 1. - tl * tl)), nl = dot(geometryNormal, L), avvolto = clamp((nl + .45) / 1.45, 0., 1.);
  reflectedLight.directDiffuse += directLight.color * BRDF_Lambert(material.diffuseColor) * mix(s_, 1., .3) * avvolto * gO_;
  // due bande morbide che seguono la curva della testa: una stretta e chiara, una larga del colore del capello, un poco più in basso
  float a1 = dot(normalize(T + geometryNormal * .10), H), a2 = dot(normalize(T - geometryNormal * .16), H), p1 = pow(max(0., 1. - a1 * a1), 48.), p2 = pow(max(0., 1. - a2 * a2), 12.);
  reflectedLight.directSpecular += directLight.color * gO_ * smoothstep(-.1, .45, nl) * (vec3(.050) * p1 + (gC_ * .34 + .005) * p2);
  reflectedLight.directDiffuse += directLight.color * gC_ * .12 * pow(saturate(dot(-V, L)), 5.) * gO_; } // il bordo si accende solo dove il sole arriva davvero da dietro
#undef RE_Direct
#define RE_Direct Mia`)
      .replace('#include <lights_fragment_begin>', 'gT_ = (tt.r - .7) * .25; gO_ = mix(.64, 1., smoothstep(0., .7, fondo)) * mix(.65, 1., vRad); gC_ = diffuseColor.rgb;\n#include <lights_fragment_begin>')
      .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= mix(.85, 1.25, gO_); reflectedLight.indirectSpecular *= gO_ * .20;')
  }
  buio = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); buio.customProgramCacheKey = () => 'chioma-vicina-ombra'
  buio.onBeforeCompile = (s) => { vert(s, false); s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', ''); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + COPRE).replace('#include <map_fragment>', 'if (vU.x > .5 || copre(texture2D(ciocche, vU)) < .5) discard; // i pochi fili di sopra non fanno ombra: sul viso sembravano graffi') }
}
/** I colori della persona: scuro alla radice e in fondo, chiaro sulle punte e sulle mèches. */
export function tinteDi(spec) { const T = (n) => spec.tinte.find((t) => t[0] === K.POSTO.capelli + n)?.[1], calda = (v) => { const [r, g, b] = v, k = Math.max(1, .030 / Math.max(r, 1e-4)), c = [r * k, Math.min(g * k, r * k * .60), b * k]; return [c[0], Math.max(c[1], c[0] * .40), Math.min(Math.max(c[2], c[0] * .24), c[1] * .75)] } /* un biondo non è mai verde, un moro non è mai nero pieno */, a = calda(lineare(T(0) ?? 0x4a3322)), m = calda(lineare(T(2) ?? T(0) ?? 0x6a4a30)); return { scuro: a.map((x) => x * .42), chiaro: a.map((x, i) => Math.min(.75, (x * 1.5 + m[i] * .6))) } }
export class ChiomaVicina {
  static async nasce({ spec, riga, testa, vestito, taglio = 'lungomosso', seme = 0, tinte = tinteDi(spec) }) {
    const t = await caricaTrama(); if (!mat) materiale(t); const g = cresce({ testa, vestito, forma: spec.forma, taglio: taglioDonna(taglio), seme }); let r; do { r = g.next() } while (!r.done); return new ChiomaVicina(r.value, riga, tinte)
  }
  constructor(Z, riga, { scuro, chiaro }) {
    const g = new THREE.InstancedBufferGeometry(), B = (a, n) => new THREE.BufferAttribute(a, n), corti = (a, n) => { const o = new Int8Array(a.length / n * 4); for (let i = 0; i < a.length / n; i++) for (let k = 0; k < 3; k++) o[i * 4 + k] = a[i * n + k] * 127; return new THREE.BufferAttribute(o, 4, true) }, uno = (a) => { const o = new Uint16Array(a.length); for (let i = 0; i < a.length; i++) o[i] = a[i] * 65535; return o }
    g.instanceCount = 1; g.setAttribute('position', B(Z.pos, 3)); g.setAttribute('normal', corti(Z.nor, 3)); g.setAttribute('tan3', corti(Z.tan, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uno(Z.uv), 2, true)); g.setAttribute('ext', new THREE.BufferAttribute(uno(Z.ext), 4, true)); g.setAttribute('lungo', new THREE.BufferAttribute(uno(Z.op), 2, true)); g.setIndex(B(Z.pos.length / 3 > 65535 ? Z.idx : new Uint16Array(Z.idx), 1))
    for (const [n, v] of [['riga', [riga]], ['tintaA', scuro], ['tintaB', chiaro]]) g.setAttribute(n, new THREE.InstancedBufferAttribute(new Float32Array(v), v.length))
    const o = this.o = new THREE.Mesh(g, mat); o.name = 'chioma-vicina'; o.customDepthMaterial = buio; o.castShadow = o.receiveShadow = true; o.frustumCulled = false; this.triangoli = Z.idx.length / 3; this.ciocche = Z.ciocche
  }
  via() { this.o.removeFromParent(); this.o.geometry.dispose() }
}
