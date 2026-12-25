// La pietra dei percorsi segreti: massi sfaccettati con la neve sopra, la stessa roccia del paesaggio.
import * as THREE from 'three'
import { GLSL_NEVE, tramaNeve } from './trame-neve.js'
import { NEVE_FINE } from './natura.js'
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

/** Un masso di raggio circa 1: una palla tagliata da piani a caso, poi scheggiata, con sopra una coperta di neve spessa.
 *  L'attributo «cappa» dice quanto si è sotto la neve (0–1): il bordo netto lo disegna il materiale. */
export function masso(seme, dettaglio = 7, alto = 1) {
  const base = new THREE.IcosahedronGeometry(1, dettaglio); base.deleteAttribute('uv'); base.deleteAttribute('normal')
  const g = mergeVertices(base, 1e-4), p = g.attributes.position, v = new THREE.Vector3(), piani = [], cappa = new Float32Array(p.count)
  for (let k = 0; k < 13; k++) { const y = 1 - 2 * (k + caso(seme, k)) / 13, a = k * 2.4 + caso(k, seme) * 2, r = Math.sqrt(1 - y * y); piani.push([new THREE.Vector3(r * Math.cos(a), y, r * Math.sin(a)), 0.6 + 0.28 * caso(seme + 3, k)]) }
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); for (const [n, h] of piani) { const d = v.dot(n) - h; if (d > 0) v.addScaledVector(n, -d * 0.95) }
    p.setXYZ(i, v.x * 1.15, v.y * alto, v.z * 1.1)
  }
  g.computeVertexNormals(); const n = g.attributes.normal
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const w = Math.min(1, Math.max(0, (n.getY(i) + 0.2 * (rumore3(v.x * 2.2 + seme, v.y * 2.2, v.z * 2.2) - 0.5) - 0.42) / 0.3)), k = 1 + (1 - w) * (0.2 * (aspro(v.x * 1.7 + seme, v.y * 1.7, v.z * 1.7) - 0.5) + 0.1 * (aspro(v.x * 5 + seme, v.y * 5, v.z * 5) - 0.5)), orlo = 1 + 0.16 * w * (1 - w)
    cappa[i] = w; p.setXYZ(i, v.x * k * orlo, v.y * k + (v.y > 0 ? 0.13 * Math.sqrt(w) : 0), v.z * k * orlo)
  }
  g.setAttribute('cappa', new THREE.BufferAttribute(cappa, 1)); g.computeVertexNormals(); return g
}

// ───────── Lo gneiss: strati sottili e ondulati, fratture, blocchi. Si ripete senza cuciture.
const casa = (i, j, s) => { const n = Math.sin(i * 127.1 + j * 311.7 + s * 74.7) * 43758.5453; return n - Math.floor(n) }
export function reticolo(px, py, seme) {
  const g = new Float32Array(px * py); for (let j = 0; j < py; j++) for (let i = 0; i < px; i++) g[j * px + i] = casa(i, j, seme)
  return (u, v) => { const x = (u - Math.floor(u)) * px, y = (v - Math.floor(v)) * py, i = x | 0, j = y | 0, a = x - i, b = y - j, s = a * a * (3 - 2 * a), t = b * b * (3 - 2 * b), k = (i + 1) % px, l = ((j + 1) % py) * px, m = j * px; return (g[m + i] * (1 - s) + g[m + k] * s) * (1 - t) + (g[l + i] * (1 - s) + g[l + k] * s) * t }
}
let gneiss = null
/** R: chiaro/scuro · G, B: pendenza (lungo e attraverso gli strati) · A: fessure (scuro) e ruggine (chiaro). */
export function tramaGneiss(n = 512) {
  if (gneiss) return gneiss
  const A = reticolo(3, 3, 1), B = reticolo(6, 5, 2), strati = reticolo(5, 34, 3), lame = reticolo(9, 90, 4), blocchi = reticolo(7, 9, 5), giunti = reticolo(3, 8, 6), tagli = reticolo(7, 3, 7), grana = reticolo(90, 90, 8), grana2 = reticolo(200, 200, 9), macchie = reticolo(6, 9, 10)
  const h = new Float32Array(n * n), tono = new Float32Array(n * n), crepa = new Float32Array(n * n), cresta = (x) => 1 - Math.abs(x * 2 - 1)
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = x / n, v = y / n, a = A(u, v) - 0.5, b = B(u, v) - 0.5, U = u + 0.06 * b, V = v + 0.10 * a + 0.045 * b, k = y * n + x
    const s = strati(U, V), l = lame(U, V), g1 = Math.max(0, (cresta(giunti(U, V + 0.02 * s)) - 0.93) / 0.07), g2 = Math.max(0, (cresta(tagli(u + 0.05 * s, v + 0.05 * b)) - 0.945) / 0.055), c = Math.max(g1, g2 * 0.9), bl = blocchi(U + 0.03 * s, V), g = grana(u, v), f = grana2(u, v)
    h[k] = 0.55 * s + 0.16 * l + 0.45 * Math.floor(bl * 4) / 4 + 0.10 * g + 0.05 * f - 0.5 * c
    crepa[k] = c; tono[k] = 0.46 + 0.42 * (s - 0.5) + 0.30 * (l - 0.5) + 0.26 * (bl - 0.5) + 0.22 * (g - 0.5) + 0.20 * (f - 0.5) - 0.34 * c
  }
  const d = new Uint8Array(n * n * 4), b8 = (x) => Math.max(0, Math.min(255, Math.round(x * 255)))
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const k = y * n + x, a = h[y * n + ((x + n - 1) % n)], b = h[y * n + ((x + 1) % n)], c = h[((y + n - 1) % n) * n + x], e = h[((y + 1) % n) * n + x], m = macchie(x / n, y / n); d[k * 4] = b8(tono[k]); d[k * 4 + 1] = b8(0.5 + (a - b) * 1.7); d[k * 4 + 2] = b8(0.5 + (c - e) * 1.7); d[k * 4 + 3] = b8(0.45 + (m - 0.5) * 1.1 - crepa[k] * 0.45) }
  const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true
  return (gneiss = t)
}
export const GLSL_GNEISS = /* glsl */`
  uniform sampler2D uGneiss;
  // la trama dai tre lati, con gli strati inclinati verso valle: x chiaro/scuro, y fessure e ruggine
  vec2 strato(vec3 p, vec3 n, float s, out vec3 dn){
    vec3 w=n*n; w*=w; w/=w.x+w.y+w.z+1e-5; float su=p.y+.34*p.x+.16*p.z;
    vec4 a=texture2D(uGneiss,vec2(p.z,su)*s), b=texture2D(uGneiss,vec2(p.x+p.z*.3,p.z*.8)*s+.37), c=texture2D(uGneiss,vec2(p.x,su)*s+.61);
    dn=w.x*vec3(0.,a.b-.5,a.g-.5)+w.y*vec3(b.g-.5,0.,b.b-.5)+w.z*vec3(c.g-.5,c.b-.5,0.);
    return a.ra*w.x+b.ra*w.y+c.ra*w.z; }
  vec3 tintaSasso(vec2 s, float m, float v){
    vec3 c=mix(vec3(.052,.045,.040),vec3(.36,.315,.262),smoothstep(.16,.86,s.x));
    c=mix(c,c*vec3(1.35,.98,.62),smoothstep(.50,.72,s.y)*.75);                          // ruggine lungo gli strati
    c=mix(c,vec3(.21,.225,.17)*(.5+s.x),smoothstep(.60,.80,v)*.45);                     // licheni
    c*=mix(.42,1.,smoothstep(.02,.30,s.y));                                             // fessure
    return mix(c,mix(vec3(.19,.19,.20),vec3(.58,.56,.51),smoothstep(.2,.78,s.x)),m); }`

/** Roccia con strati, crepe e neve dove si può posare. Va bene per maglie singole e a stampo.
 *  piano: le maglie a stampo portano l'attributo «suolo» (pendenza x, pendenza z, quota): la neve risale sul piede della pietra. */
export function materialePietra(mondo, { neve = 1, lato = THREE.FrontSide, piano = false } = {}) {
  const U = mondo.paesaggio.U, m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.93, metalness: 0, envMapIntensity: 0.5, side: lato }); if (lato === THREE.FrontSide) m.shadowSide = THREE.BackSide // le maglie chiuse non si ombreggiano da sole
  m.onBeforeCompile = (s) => {
    s.uniforms.uRoccia = U.uRoccia; s.uniforms.uRumore = U.uRumore; s.uniforms.uGneiss = { value: tramaGneiss() }; s.uniforms.uNeve = { value: tramaNeve() }; s.uniforms.uNeveFine = NEVE_FINE
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute float cappa; varying vec3 vM, vW; varying float vCap;${piano ? ' attribute vec3 suolo; varying float vSu; varying vec3 vPiano;' : ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        #ifdef USE_INSTANCING
          mat4 MM=modelMatrix*instanceMatrix;
        #else
          mat4 MM=modelMatrix;
        #endif
        vM=(MM*vec4(position,1.)).xyz; vW=normalize(mat3(MM)*normal); vCap=cappa;
        ${piano ? 'vPiano=normalize(vec3(-suolo.x,1.,-suolo.y)); vSu=(vM.y-suolo.z-dot(suolo.xy,vM.xz-(MM*vec4(0.,0.,0.,1.)).xz))*vPiano.y;' : ''}`)
    s.vertexShader = s.vertexShader.replace('#include <shadowmap_vertex>', '#if defined(USE_SHADOWMAP)\nworldPosition.xyz+=vW*.08;\n#endif\n#include <shadowmap_vertex>') // le facce radenti al sole non si rigano da sole
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vM, vW; varying float vCap;${piano ? ' varying float vSu; varying vec3 vPiano;' : ''}\n${GLSL_ROCCIA}\n${GLSL_GNEISS}\n${GLSL_NEVE}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 dn, d2; vec3 nw=normalize(vW); vec2 s=strato(vM,nw,1./3.4,dn), s2=strato(vM.zyx*vec3(1.,1.,-1.)+3.7,nw.zyx,1./1.1,d2);
        vec4 rr=texture2D(uRumore,vM.xz/7.+vM.y*.05), r3=texture2D(uRumore,(vM.xz+vM.y)/1.9);
        vec2 st=s*.68+s2*.32; float ruvido=(st.x-.5)*.35+(r3.b-.5)*.35;
        float nv=max(smoothstep(.40,.50,vCap+ruvido*.55), smoothstep(.62,.72,nw.y+ruvido*1.1));   // la coperta sopra, e la neve sulle cenge
        nv=max(nv, smoothstep(.70,.80,s.x*.5+max(0.,nw.y)*.75+(r3.r-.5)*.5));
        float piede=1.; vec2 pelle=neveTrama(vM.xz,13.,.8)*.4; vec3 nNeve=normalize(nw+vec3(-pelle.x,.9,-pelle.y));
        ${piano ? `{ float su=vSu+(r3.g-.5)*.16+(rr.r-.5)*.24; float sale=1.-smoothstep(.06,.20,su-.24*max(0.,dot(normalize(vec3(nw.x,.001,nw.z)),vec3(-.8,0.,.6))));
          nNeve=normalize(mix(nNeve,normalize(vPiano+nw*.35-vec3(pelle.x,0.,pelle.y)),sale)); nv=max(nv,sale); piede=mix(.55,1.,smoothstep(.05,.8,vSu)); }` : ''}
        nv*=${neve.toFixed(2)};
        diffuseColor.rgb=mix(tintaSasso(st,marmo(vM.xz),rr.b)*piede,vec3(.84,.885,.955)*(.95+.08*rr.r),nv);`)
      .replace('#include <normal_fragment_maps>', 'normal=normalize(mix(normal+(viewMatrix*vec4(dn*1.5+d2.zyx*vec3(-1.,1.,1.)*.9,0.)).xyz, (viewMatrix*vec4(nNeve,0.)).xyz, nv));')
  }
  m.customProgramCacheKey = () => `pietra${neve}${piano}`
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
