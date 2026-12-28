// La pietra dei percorsi segreti: massi sfaccettati con la neve sopra, la stessa roccia del paesaggio.
import * as THREE from 'three'
import { orloDelManto } from './natura-massi.js'
import { nitida } from './aspetto.js'
import { GLSL_NEVE, tramaNeve } from './trame-neve.js'
import { GLSL_SCARTO, GLSL_PENDENZE, GLSL_PENDENZE_QUI, pari, sfuma } from './sfumature.js'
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

/** Un masso di montagna, largo circa 1: blocco di gneiss rotto lungo gli strati, con spigoli smussati dal gelo, gradini, una spaccatura e la neve a cuscino sopra. */
export function roccione(seme, dettaglio = 9, alto = 1) {
  // Riserviamo una parte delle facce al bordo del manto vicino.
  const orlo = dettaglio >= 8
  const base = new THREE.IcosahedronGeometry(1, orlo ? dettaglio - 2 : dettaglio); base.deleteAttribute('uv'); base.deleteAttribute('normal')
  const g = mergeVertices(base, 1e-4), p = g.attributes.position, v = new THREE.Vector3(), n = p.count, cappa = new Float32Array(n), piani = [], c = (k) => caso(seme * 1.7 + 0.3, k * 3.1 + 1)
  for (let k = 0; k < 9; k++) { const y = 0.95 - 1.7 * (k + c(k)) / 9, a = k * 2.4 + c(k + 20) * 2.2, r = Math.sqrt(Math.max(0, 1 - y * y)); piani.push([new THREE.Vector3(r * Math.cos(a), y, r * Math.sin(a)), 0.55 + 0.33 * c(k + 40)]) }
  const inclina = [0.35 * (c(1) - 0.5), 0.45 * (c(2) - 0.5)], taglio = c(3) * 3.1, tx = Math.cos(taglio), tz = Math.sin(taglio), allunga = 0.86 + 0.34 * c(5), S = seme * 4.7
  for (let i = 0; i < n; i++) {
    v.fromBufferAttribute(p, i); let r = 1; const dx = v.x, dy = v.y, dz = v.z // quanto è lontana la superficie in questa direzione: minimo morbido fra i piani, così gli spigoli sono smussati
    let s = Math.exp(-9 * 1); for (const [q, h] of piani) { const d = dx * q.x + dy * q.y + dz * q.z; if (d > 0.05) s += Math.exp(-9 * Math.min(3, h / d)) } r = -Math.log(s) / 9
    r *= 1 + 0.16 * (rumore3(dx * 1.6 + S, dy * 1.6, dz * 1.6) - 0.5)
    const x = dx * r, y = dy * r, z = dz * r, strato = (y + inclina[0] * x + inclina[1] * z + 0.10 * rumore3(x * 2 + S, y * 2, z * 2)) * 5.2, f = strato - Math.floor(strato), sporge = caso(Math.floor(strato), seme) - 0.5
    const lato = 1 - Math.abs(dy) ** 2, gradino = lato * (0.10 * sporge * Math.min(1, Math.min(f, 1 - f) * 7) - 0.045 * Math.max(0, 1 - Math.min(f, 1 - f) * 9)) // strati che sporgono e rientrano, con la fessura in mezzo
    const spacca = -0.13 * Math.exp(-(((x * tx + z * tz + 0.25 * (c(7) - 0.5) + 0.10 * (rumore3(x * 3 + S, y * 3, z * 3) - 0.5)) / 0.055) ** 2)) * Math.max(0, 0.3 + dy)
    const k = r * (1 + gradino + spacca + 0.09 * (aspro(x * 2.4 + S, y * 2.4, z * 2.4) - 0.5) + 0.045 * (aspro(x * 6 + S, y * 6, z * 6) - 0.5))
    p.setXYZ(i, dx * k * 1.18 * allunga, dy * k * alto * 0.92, dz * k * 1.12 / allunga)
  }
  g.computeVertexNormals(); const N = g.attributes.normal
  for (let i = 0; i < n; i++) { // la neve: spessa in alto e sui ripiani, più dal lato del vento, col bordo tondo
    v.fromBufferAttribute(p, i); const vento = -0.8 * N.getX(i) + 0.6 * N.getZ(i), w = Math.min(1, Math.max(0, (N.getY(i) + 0.14 * vento + 0.30 * (rumore3(v.x * 1.7 + S, v.y * 1.7, v.z * 1.7 + 4) - 0.5) - 0.50) / 0.30))
    cappa[i] = w
  }
  const I = g.index, vicini = Array.from({ length: n }, () => new Set()); for (let k = 0; k < I.count; k += 3) { const a = I.getX(k), b = I.getX(k + 1), c2 = I.getX(k + 2); vicini[a].add(b).add(c2); vicini[b].add(a).add(c2); vicini[c2].add(a).add(b) }
  const visto = new Uint8Array(n); for (let i = 0; i < n; i++) if (!visto[i] && cappa[i] > 0.38) { // una chiazza piccola staccata dalla coperta sembrava una scaglia appesa: si toglie
    const isola = [i]; visto[i] = 1; for (let k = 0; k < isola.length; k++) for (const q of vicini[isola[k]]) if (!visto[q] && cappa[q] > 0.38) { visto[q] = 1; isola.push(q) }
    if (isola.length < n * 0.06) for (const k of isola) cappa[k] = 0.1
  }
  for (let i = 0; i < n; i++) {
    v.fromBufferAttribute(p, i); const w = cappa[i], q = w * w * (3 - 2 * w); if (v.y > -0.1) p.setXYZ(i, v.x * (1 + 0.05 * q), v.y + 0.17 * Math.sqrt(q) * (0.7 + 0.6 * rumore3(v.x * 2.2, S, v.z * 2.2)), v.z * (1 + 0.05 * q))
  }
  // la neve non ha spigoli: dove copre la pietra la superficie si distende, quattro passate fra vicini
  for (let giro = 0; giro < 4 && dettaglio > 1; giro++) { const q = p.array.slice(); for (let i = 0; i < n; i++) { const w = 0.75 * Math.min(1, cappa[i] * 1.6); if (w < 0.02) continue; for (let a = 0; a < 3; a++) { let m = 0; for (const k of vicini[i]) m += q[k * 3 + a]; p.array[i * 3 + a] += (m / vicini[i].size - q[i * 3 + a]) * w } } }
  g.setAttribute('cappa', new THREE.BufferAttribute(cappa, 1))
  if (orlo) orloDelManto(g)
  g.computeVertexNormals(); return g
}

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
  const A = reticolo(3, 3, 1), B = reticolo(6, 5, 2), strati = reticolo(7, 22, 3), lame = reticolo(16, 72, 4), blocchi = reticolo(7, 9, 5), giunti = reticolo(3, 8, 6), tagli = reticolo(7, 3, 7), grana = reticolo(90, 90, 8), grana2 = reticolo(200, 200, 9), macchie = reticolo(6, 9, 10)
  const h = new Float32Array(n * n), tono = new Float32Array(n * n), crepa = new Float32Array(n * n), cresta = (x) => 1 - Math.abs(x * 2 - 1)
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = x / n, v = y / n, a = A(u, v) - 0.5, b = B(u, v) - 0.5, U = u + 0.06 * b, V = v + 0.10 * a + 0.045 * b, k = y * n + x
    const s = strati(U, V), l = lame(U, V), g1 = Math.max(0, (cresta(giunti(U, V + 0.02 * s)) - 0.93) / 0.07), g2 = Math.max(0, (cresta(tagli(u + 0.05 * s, v + 0.05 * b)) - 0.945) / 0.055), c = Math.max(g1, g2 * 0.9), bl = blocchi(U + 0.03 * s, V), g = grana(u, v), f = grana2(u, v)
    h[k] = 0.50 * s + 0.09 * l + 0.45 * Math.floor(bl * 4) / 4 + 0.10 * g + 0.05 * f - 0.5 * c
    crepa[k] = c; tono[k] = 0.46 + 0.42 * (s - 0.5) + 0.14 * (l - 0.5) + 0.34 * (bl - 0.5) + 0.32 * (g - 0.5) + 0.34 * (f - 0.5) - 0.34 * c
  }
  const d = new Uint8Array(n * n * 4), b8 = (x) => Math.max(0, Math.min(255, Math.round(x * 255)))
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const k = y * n + x, a = h[y * n + ((x + n - 1) % n)], b = h[y * n + ((x + 1) % n)], c = h[((y + n - 1) % n) * n + x], e = h[((y + 1) % n) * n + x], m = macchie(x / n, y / n); d[k * 4] = b8(tono[k]); d[k * 4 + 1] = b8(0.5 + (a - b) * 1.7); d[k * 4 + 2] = b8(0.5 + (c - e) * 1.7); d[k * 4 + 3] = b8(0.45 + (m - 0.5) * 1.1 - crepa[k] * 0.45) }
  const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; nitida(t); t.needsUpdate = true
  return (gneiss = t)
}
export const GLSL_GNEISS = GLSL_SCARTO + /* glsl */`
  uniform sampler2D uGneiss;
  // la trama dai tre lati, con gli strati inclinati verso valle: x chiaro/scuro, y fessure e ruggine
  vec2 strato(vec3 p, vec3 n, float s, out vec3 dn, vec3 pX, vec3 pY){
    vec3 w=n*n; w*=w; w/=w.x+w.y+w.z+1e-5; const vec3 SU=vec3(.34,1.,.16); float su=p.y+.34*p.x+.16*p.z, sX=dot(pX,SU), sY=dot(pY,SU);
    vec4 a=textureGrad(uGneiss,vec2(p.z,su)*s,vec2(pX.z,sX)*s,vec2(pY.z,sY)*s), b=textureGrad(uGneiss,vec2(p.x+p.z*.3,p.z*.8)*s+.37,vec2(pX.x+pX.z*.3,pX.z*.8)*s,vec2(pY.x+pY.z*.3,pY.z*.8)*s), c=textureGrad(uGneiss,vec2(p.x,su)*s+.61,vec2(pX.x,sX)*s,vec2(pY.x,sY)*s);
    dn=w.x*vec3(0.,a.b-.5,a.g-.5)+w.y*vec3(b.g-.5,0.,b.b-.5)+w.z*vec3(c.g-.5,c.b-.5,0.);
    return a.ra*w.x+b.ra*w.y+c.ra*w.z; }
  vec2 strato(vec3 p, vec3 n, float s, out vec3 dn){ return strato(p,n,s,dn,${pari('p')}); }
  vec3 tintaSasso(vec2 s, float m, float v){
    vec3 c=mix(vec3(.058,.056,.056),vec3(.37,.350,.322),smoothstep(.16,.86,s.x));        // gneiss: grigio con un filo di caldo; lamelle fitte e brune sembravano corteccia
    c=mix(c,c*vec3(1.35,.98,.62),smoothstep(.56,.76,s.y)*.42);                          // ruggine lungo gli strati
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
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vM, vW; varying float vCap;${piano ? ' varying float vSu; varying vec3 vPiano;' : ''}\n${GLSL_PENDENZE}${GLSL_ROCCIA}\n${GLSL_GNEISS}\n${GLSL_NEVE}`)
      .replace('#include <color_fragment>', `#include <color_fragment>${GLSL_PENDENZE_QUI}        vec3 dn, d2; vec3 nw=normalize(vW); vec2 s=strato(vM,nw,1./3.4,dn), s2=strato(vM.zyx*vec3(1.,1.,-1.)+3.7,nw.zyx,1./1.1,d2);
        vec4 rr=texture2D(uRumore,vM.xz/7.+vM.y*.05), r3=texture2D(uRumore,(vM.xz+vM.y)/1.9);
        vec2 st=s*.68+s2*.32; float presso=1.-smoothstep(6.,20.,length(vViewPosition)); vec3 d3=vec3(0.);
        if(presso>0. && uNeveFine>.5){ vec2 s3=strato(vM.zyx*vec3(-1.,1.,1.)+1.9,nw.zyx*vec3(-1.,1.,1.),1./.38,d3); st+=(s3-.5)*vec2(.42,.30)*presso; d3*=presso; } // a un passo si vedono i cristalli e le scaglie
        float ruvido=(st.x-.5)*.35+(r3.b-.5)*.35;
        float nv=max(smoothstep(.36,.50,vCap+ruvido*.8), smoothstep(.72,.94,nw.y+ruvido*1.7)*.92);   // la coperta sopra, e sulle cenge una spolverata che si sfrangia
        nv=max(nv, smoothstep(.70,.80,s.x*.5+max(0.,nw.y)*.75+(r3.r-.5)*.5)); nv=max(nv, smoothstep(.86,1.,nw.y*.7+.12*max(0.,dot(nw.xz,vec2(-.8,.6)))+ruvido*.8+uFresca.x*.62)*step(.004,uFresca.x));   // e quella appena caduta
        float piede=1.; vec2 pelle=neveTrama(vM.xz,13.,.8)*.4; vec3 nNeve=normalize(nw+vec3(-pelle.x,.9,-pelle.y));
        ${piano ? `{ float su=vSu+(r3.g-.5)*.16+(rr.r-.5)*.24; float sale=1.-smoothstep(.03,.13,su-.20*max(0.,dot(normalize(vec3(nw.x,.001,nw.z)),vec3(-.8,0.,.6))));
          nNeve=normalize(mix(nNeve,normalize(vPiano+nw*.35-vec3(pelle.x,0.,pelle.y)),sale)); nv=max(nv,sale); piede=mix(.55,1.,smoothstep(.05,.8,vSu)); }` : ''}
        nv*=${neve.toFixed(2)}; float orlo_=smoothstep(.02,.30,vCap+ruvido*.8)*(1.-nv); // sotto il bordo della neve la pietra è bagnata e in ombra
        diffuseColor.rgb=mix(tintaSasso(st,marmo(vM.xz),rr.b)*piede*(1.-.45*orlo_),vec3(.87,.885,.912)*(.96+.07*rr.r),nv);`)
      .replace('#include <normal_fragment_maps>', 'normal=normalize(mix(normal+(viewMatrix*vec4(dn*1.5+d2.zyx*vec3(-1.,1.,1.)*.9+d3.zyx*vec3(-1.,1.,1.)*1.2,0.)).xyz, (viewMatrix*vec4(nNeve,0.)).xyz, nv));')
    s.fragmentShader = sfuma(s.fragmentShader)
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
