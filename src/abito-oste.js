// I vestiti veri di chi serve al banco: camicetta a sbuffo, corpetto allacciato e grembiule; per gli osti colletto, abbottonatura, bretelle di cuoio, grembiule blu e polsini.
// La stoffa è tagliata sul corpo di ciascuno a riposo (già con la sua corporatura), poi segue le stesse ossa della sua maglia: si attacca dove si attacca un vestito.
//   const A = new Abito(spec, ABITI[n]); for (const _ of A.cuce()) await …   → lo cuce a fettine, prima che la persona nasca
//   A.indossa(p) appena nasce (prima della sua maglia da vicino), A.passo() a ogni quadro, A.via()
import * as THREE from 'three'
import { LUCE_STOFFA } from './luce-stoffa.js'
import { GIUNTI, PANNO } from './abito-taglio.js'
import { tagliaFuori } from './abito-fuori.js'
import { gradino } from './gradini-armi.js'
import { cuci, scheletro, comune, tingi, INDICE, POSTO } from './persone-corpo.js'

const SEGUE = /* glsl */`
attribute vec4 ossa4; attribute vec4 pesi4; uniform highp sampler2D ossaT; uniform int uRiga; vec4 oA, oB, oC;
void ossi(){ oA = oB = oC = vec4(0.); for (int k = 0; k < 4; k++) if (pesi4[k] > .003) { int o = int(ossa4[k] * 255. + .5) * 3; /* normalizzate: interi() in persone-corpo.js */ oA += pesi4[k] * texelFetch(ossaT, ivec2(o, uRiga), 0); oB += pesi4[k] * texelFetch(ossaT, ivec2(o + 1, uRiga), 0); oC += pesi4[k] * texelFetch(ossaT, ivec2(o + 2, uRiga), 0); } }
`
function panno(riga) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, side: THREE.DoubleSide, envMapIntensity: 1 }), u = { value: riga }; m.userData.riga = u
  m.onBeforeCompile = (s) => {
    s.uniforms.ossaT = comune.ossaT; s.uniforms.uRiga = u
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${SEGUE}attribute vec4 grana; varying vec4 vGr;`).replace('#include <beginnormal_vertex>', 'ossi(); vGr = grana; vec3 objectNormal = vec3(dot(oA.xyz, normal), dot(oB.xyz, normal), dot(oC.xyz, normal));').replace('#include <begin_vertex>', 'vec4 q4 = vec4(position, 1.); vec3 transformed = vec3(dot(oA, q4), dot(oB, q4), dot(oC, q4));')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${LUCE_STOFFA}\nvarying vec4 vGr; float gT;
      float hc(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); } float on(vec2 p){ vec2 i = floor(p), f = fract(p); f *= f * (3. - 2. * f); return mix(mix(hc(i), hc(i + vec2(1, 0)), f.x), mix(hc(i + vec2(0, 1)), hc(i + 1.), f.x), f.y); }
      // l'altezza della trama: tela a fili incrociati, loden infeltrito, cuoio a pori, velluto
      float alto(vec2 p){ float t = vGr.z; if (t < .5) { vec2 q = p * 1150.; float a = sin(q.x * 3.14159) * sin(q.y * 3.14159); return .5 + .32 * a + .3 * on(p * vec2(1150., 90.)) ; } if (t < 1.5) return on(p * vec2(900., 420.)) * .55 + on(p * 230.) * .45; if (t < 2.5) return .4 + .6 * smoothstep(.2, .7, on(p * 700.)) * on(p * 170.); if (t < 3.5) return on(p * vec2(1500., 260.)); return .5; }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      { float fit = max(length(dFdx(vGr.xy)), length(dFdy(vGr.xy))) * 1150.; gT = (1. - smoothstep(.35, 1.1, fit)) * step(vGr.z, 3.5); float a = alto(vGr.xy); diffuseColor.rgb *= mix(1., .74 + .42 * a, gT * (vGr.z < .5 ? .5 : 1.)) * (vGr.z < .5 ? .97 + .05 * on(vGr.xy * 30.) : .88 + .2 * on(vGr.xy * 46.)); if (!gl_FrontFacing) diffuseColor.rgb *= .55; }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vGr.w;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = step(3.5, vGr.z);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      vec2 gx = dFdx(vGr.xy), gy = dFdy(vGr.xy); vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition);
      if (gT > .01) { float k = (vGr.z < .5 ? .00016 : vGr.z < 1.5 ? .00045 : .0004) * gT, h0 = alto(vGr.xy), hx = (alto(vGr.xy + gx) - h0) * k, hy = (alto(vGr.xy + gy) - h0) * k; vec3 r1 = cross(py, normal), r2 = cross(normal, px); float det = dot(px, r1) * faceDirection; normal = normalize(abs(det) * normal - sign(det) * (hx * r1 + hy * r2)); }`)
      // La lana e il velluto raccolgono la luce laterale. In ombra la
      // trama resta leggibile senza un alone fisso al girare della camera.
      // Cuoio, bottoni e catenine conservano la risposta dei propri materiali.
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      {
        float loden = step(.5,vGr.z) * step(vGr.z,1.5);
        float velluto = step(2.5,vGr.z) * step(vGr.z,3.5);
        float copertura = step(vGr.z,.5) + loden + velluto;
        luceStoffa(reflectedLight,normal,vViewPosition,copertura,roughnessFactor,.1 + .68*loden + 1.24*velluto);
      }`)
  }
  m.customProgramCacheKey = () => 'panno-oste-2'; return m
}
function buio(riga) { const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }), u = { value: riga }; m.userData.riga = u; m.onBeforeCompile = (s) => { s.uniforms.ossaT = comune.ossaT; s.uniforms.uRiga = u; s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${SEGUE}`).replace('#include <begin_vertex>', 'ossi(); vec4 q4 = vec4(position, 1.); vec3 transformed = vec3(dot(oA, q4), dot(oB, q4), dot(oC, q4));') }; m.customProgramCacheKey = () => 'panno-oste-ombra'; return m }

export { PANNO }

// ───────── I vestiti
const pezzo1 = (n, f, extra = {}) => cuci([{ capi: [{ n, posto: 0, disegno: 0, ...extra }], forma: f, riga: 0 }], 0)

/** I guardaroba, uno per chi serve: stesso ordine di CHI in oste.js. */
export const ABITI = [
  { camicia: '#e6dfd0', grembiule: '#6b1d22', fiocco: -0.7, seme: 2 },
  { corpo: '#1f4a37', pettorina: '#7a1c22', filo: '#8e1f2c', grembiule: '#e4d9c0', righe: '#8e1f2c', fiocco: 0.62, collo: 'nastro', seme: 1 },
  { camicia: '#a9ad8c', bretelle: '#4a2c18', traversa: true, seme: 4 },
  { corpo: '#a8394a', pettorina: '#f0e4d6', filo: '#f0dfc0', grembiule: '#f4ece0', righe: '#c2475a', fiocco: 0.6, collo: 'catenina', scollo: 1.39, corpetto: 1.342, manica: 0.19, seme: 6 },
  { camicia: '#efe9dc', grembiule: '#a8621c', fiocco: 0.7, seme: 7 },
  { corpo: '#1d3557', pettorina: '#d8cfb8', filo: '#b9c6d6', grembiule: '#7d2f2a', righe: '#ecdcc0', fiocco: -0.62, collo: 'catenina', panno: 'velluto', scollo: 1.39, corpetto: 1.342, manica: 0.2, seme: 3 },
  { corpo: '#5f7488', pettorina: '#eef0f2', filo: '#e6ebf0', grembiule: '#e9edf0', righe: '#5f7488', fiocco: -0.6, collo: 'nastro', manica: 0.17, seme: 8 },
  { corpo: '#46305e', pettorina: '#e2d6c4', filo: '#d9b25a', grembiule: '#c9a25a', righe: '#46305e', fiocco: 0.62, collo: 'catenina', panno: 'velluto', scollo: 1.385, corpetto: 1.338, manica: 0.18, seme: 9 },
  { camicia: '#8c3630', bretelle: '#1f1a17', seme: 10 },
  { camicia: '#2b3038', grembiule: '#7c4c2c', fiocco: -0.65, seme: 11 },
  { camicia: '#d9cfb6', bretelle: '#2c4a34', traversa: true, seme: 12 },
  { camicia: '#ddd6c8', grembiule: '#a3242a', righe: '#f0ebe0', fiocco: 0.7, seme: 13 },
  { corpo: '#33472c', pettorina: '#b9a27a', filo: '#c9a86a', grembiule: '#8a6a45', righe: '#e0cfa6', fiocco: -0.62, collo: 'nastro', manica: 0.2, seme: 14 },
  { corpo: '#5a1a2c', pettorina: '#2a2226', filo: '#d8b25a', grembiule: '#4f6b57', righe: '#d8cfae', fiocco: 0.6, collo: 'catenina', scollo: 1.385, corpetto: 1.338, manica: 0.16, seme: 5 },
]

/** Le versioni sfoltite dell'abito (abito-leggero.js): a ogni disegno quella il cui errore sta sotto mezzo punto dello schermo. Le ombre guardano la grana della loro mappa. */
const OCCHIO = new THREE.Vector3(), CHI_E = new THREE.Vector3()
function leggero(A) {
  const o = A.mesh, g = o.geometry, G = g.userData.gradini; if (!G) return; const metti = (k) => g.setDrawRange(...G[k])
  o.onBeforeRender = (r, s, c) => { const q = A.p?.corpo, d = c.isPerspectiveCamera ? Math.max(0.05, OCCHIO.setFromMatrixPosition(c.matrixWorld).distanceTo(CHI_E.set(q?.x ?? 0, (q?.y ?? 0) + 1.2, q?.z ?? 0).applyMatrix4(o.matrixWorld)) - 0.65) : 1; /* meno il braccio teso */ metti(gradino(2 * d / (c.projectionMatrix.elements[5] * r.domElement.height))) }
  o.onBeforeShadow = (r, q, c, luce) => { const k = gradino(2 / (luce.projectionMatrix.elements[5] * (r.getRenderTarget()?.height ?? 2048))); metti(k === 3 ? 4 : k) }
  o.onAfterRender = o.onAfterShadow = () => metti(0)
}

export class Abito {
  /** spec: quella che darà vesti() alla stessa persona. Si cuce prima che nasca, così nessuno la vede mai mezza svestita. */
  constructor(spec, st) { this.spec = spec; this.st = st; this.p = null; this.mesh = null }
  *cuce() {
    const { forma: f, capi, donna } = this.spec, pezzi = [], sk = scheletro(f), giunti = Object.fromEntries(GIUNTI.map((n) => [n, [...sk.slice(INDICE[n] * 3, INDICE[n] * 3 + 3)]]))
    for (const [n, extra] of [['busto'], ['braccia'], [capi.find((c) => c.n.startsWith('testa')).n], donna ? ['dirndl'] : ['cuoio', { ...capi.find((c) => c.n === 'cuoio'), posto: 0, disegno: 0 }]]) { pezzi.push(pezzo1(n, f, extra)); yield }
    const g = yield* tagliaFuori({ donna: !!donna, st: this.st, giunti, pezzi }); yield
    this.mesh = new THREE.Mesh(g, panno(0)); this.mesh.customDepthMaterial = buio(0); this.mesh.frustumCulled = false; this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.name = 'abito'; this.mesh.userData.primo = true /* passa avanti subito: aspettava di avere chi lo porta, e intanto era già in fondo alla coda dietro a tutta la montagna */; leggero(this)
  }
  /** La persona è nata: da vicino il vestito è questo. Del vecchio resta la gonna, e la pelle non porta i laccetti del costume da bagno. */
  indossa(p) {
    this.p = p; p.veste = this.mesh; this.mesh.userData.corpi = () => (p.liv < 2 ? p.maglie : p.gruppo.maglia); /* la guardia non lo disegna finché non c'è chi lo porta */ for (const m of [this.mesh.material, this.mesh.customDepthMaterial]) m.userData.riga.value = p.riga
    if (p.spec.donna) { for (const c of p.spec.capi) { if (c.n === 'dirndl') c.taglia = 1.018; if (c.n === 'busto') c.sfila = 1.3 } for (let k = 0; k < 2; k++) tingi(p.riga, POSTO.costume + k, 0, 0); const g = parseInt((this.st.gonna ?? this.st.corpo).slice(1), 16); for (let k = 0; k < 3; k++) tingi(p.riga, POSTO.sopra + k, g, 0.85) } else { tingi(p.riga, POSTO.sopra + 3, 0, 0) }
  }
  /** Una volta per quadro: segue la persona a ogni distanza, non solo la maglia da vicino. Sotto non c'è altro vestito: senza, da qualche metro si vedeva il corpo nudo. */
  passo() { const P = this.p, m = this.mesh, G = P?.gruppo?.G; if (!G || !m) return; if (m.parent !== G) G.add(m); m.visible = P.davanti && P.riga >= 0; for (const o of P.gruppo.maglia) if (o) o.userData.veste = m.visible ? m : null /* anche la figura semplice di chi è lontano lo aspetta: se no si vedeva la testa da sola. È una maglia sola con chi sta al banco: se chi serve non c'è non si aspetta niente */ }
  via() { const m = this.mesh; if (this.p) { this.p.veste = null; for (const o of this.p.gruppo?.maglia ?? []) if (o) o.userData.veste = null } if (m) { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); m.customDepthMaterial.dispose() } this.mesh = this.p = null }
}
