// Quello che si infila sopra il casco: corona, berretto col pompon, cresta di gomma, corna di stambecco.
// Li porta solo il giocatore, sempre in primo piano: qui ogni materiale è suo (oro cesellato, velluto, pelo a ciocche, pietre tagliate, maglia a punti, corno).
// copricapo(id, dettaglio) → THREE.Group, con l'origine del casco (src/caschi.js); la base segue la forma del guscio, senza fessure.
import * as THREE from 'three'
import { caso } from './banco.js'
import { FUORI, RUMORE, SOLE, forma } from './caschi.js'

const PI = Math.PI, PI2 = PI * 2, lim = (x, a, b) => Math.min(b, Math.max(a, x)), sfuma = (a, b, x) => { const t = lim((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), F = () => forma('monte')

// ───────── Attrezzi
/** Tante superfici in una geometria sola: pelle(nu, nv, p(u, v) → [x, y, z], uv(u, v), tinta(u, v)). Le normali vengono dalla forma. */
export class Pelle {
  constructor() { this.P = []; this.U = []; this.C = []; this.N = []; this.I = [] }
  stendi(...a) { const g = this.stendiPiano(...a); while (!g.next().done); return this }
  /** Lo stesso a passi, per chi veste la gente mentre si gioca: si ferma ogni duemila punti circa. */
  * stendiPiano(nu, nv, p, uv = (u, v) => [u, v], tinta = null, { giro = false, rovescia = false } = {}) {
    const ogni = Math.max(1, Math.floor(2000 / (nu + 1)))
    const da = this.P.length / 3, W = nu + 1, Q = []; for (let j = 0; j <= nv; j++) { if (j && j % ogni === 0) yield; for (let i = 0; i <= nu; i++) Q.push(p(i / nu, j / nv)) }
    const s = rovescia ? -1 : 1, a = V(), b = V()
    for (let j = 0; j <= nv; j++) { if (j % ogni === 0) yield; for (let i = 0; i <= nu; i++) {
      const q = Q[j * W + i], l = Q[j * W + (i ? i - 1 : giro ? nu - 1 : 0)], r = Q[j * W + (i < nu ? i + 1 : giro ? 1 : nu)], g = Q[Math.max(0, j - 1) * W + i], h = Q[Math.min(nv, j + 1) * W + i]
      a.set(r[0] - l[0], r[1] - l[1], r[2] - l[2]); if (a.lengthSq() < 1e-13) { const m = (j < nv ? j + 1 : j - 1) * W, l1 = Q[m + (i ? i - 1 : giro ? nu - 1 : 0)], r1 = Q[m + (i < nu ? i + 1 : giro ? 1 : nu)]; a.set(r1[0] - l1[0], r1[1] - l1[1], r1[2] - l1[2]) }
      b.set(h[0] - g[0], h[1] - g[1], h[2] - g[2]); a.cross(b).normalize().multiplyScalar(s); this.P.push(...q); this.N.push(a.x, a.y, a.z); this.U.push(...uv(i / nu, j / nv)); this.C.push(...(tinta ? tinta(i / nu, j / nv) : [1, 1, 1]))
    } }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = da + j * W + i; rovescia ? this.I.push(k, k + W, k + W + 1, k, k + W + 1, k + 1) : this.I.push(k, k + 1, k + W + 1, k, k + W + 1, k + W) }
    return this
  }
  tubo(pt, r, lati = 8, uv = (u, v) => [u, v], tinta = null) {
    const n = pt.length - 1, C = new THREE.CatmullRomCurve3(pt.map((p) => V(...p))), f = C.computeFrenetFrames(n), q = pt.map((_, i) => C.getPoint(i / n)); return this.stendi(lati, n, (u, v) => { const i = Math.round(v * n), g = u * PI2, R = typeof r === 'function' ? r(v, g) : r, o = q[i].clone().addScaledVector(f.normals[i], Math.cos(g) * R).addScaledVector(f.binormals[i], Math.sin(g) * R); return [o.x, o.y, o.z] }, uv, tinta, { giro: true })
  }
  palla([x, y, z], r, n = 14, uv = () => [0, 0]) { const [a, b, c] = Array.isArray(r) ? r : [r, r, r]; return this.stendi(n, n >> 1, (u, v) => [x + Math.cos(u * PI2) * Math.sin(v * PI) * a, y + Math.cos(v * PI) * b, z + Math.sin(u * PI2) * Math.sin(v * PI) * c], uv, null, { giro: true }) }
  /** Sposta in un posto (matrice) tutto quello che f aggiunge. */
  in(M, f) { const n = this.P.length; f(); const v = V(), R = new THREE.Matrix3().getNormalMatrix(M); for (let i = n; i < this.P.length; i += 3) { v.set(this.P[i], this.P[i + 1], this.P[i + 2]).applyMatrix4(M); this.P[i] = v.x; this.P[i + 1] = v.y; this.P[i + 2] = v.z; v.set(this.N[i], this.N[i + 1], this.N[i + 2]).applyMatrix3(R).normalize(); this.N[i] = v.x; this.N[i + 1] = v.y; this.N[i + 2] = v.z } return this }
  forma() { const g = new THREE.BufferGeometry(); for (const [k, a, n] of [['position', this.P, 3], ['normal', this.N, 3], ['uv', this.U, 2], ['color', this.C, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); g.setIndex(this.I); return g }
}
/** Pelo: fili piatti che si assottigliano, piegati; più scuri alla radice (si fanno ombra) e chiari in punta. peli: [{ p, d, l, w, c, giu }] */
export function pelo(peli) { const g = peloPiano(peli); let q = g.next(); while (!q.done) q = g.next(); return q.value }
/** Lo stesso a passi, per chi veste la gente mentre si gioca. */
export function* peloPiano(peli) {
  const P = [], N = [], C = [], I = [], d = V(), l = V(), n = V(), q = V()
  for (const [i, k] of peli.entries()) {
    if (i && i % 2500 === 0) yield
    d.set(...k.d).normalize(); l.set(caso(i, 1) - 0.5, caso(i, 2) - 0.5, caso(i, 3) - 0.5).cross(d).normalize(); const da = P.length / 3, giu = k.giu ?? [0, 0, 0]
    for (let j = 0; j < 4; j++) { const t = j / 3, w = k.w * (1 - t) ** 0.7 * 0.5; q.set(...k.p).addScaledVector(d, k.l * t); q.x += giu[0] * t * t; q.y += giu[1] * t * t; q.z += giu[2] * t * t; n.copy(d).multiplyScalar(0.8).addScaledVector(l, 0.35 * (caso(i, 5) - 0.5)).normalize(); const o = 0.34 + 0.66 * t ** 0.7
      if (j < 3) { P.push(q.x - l.x * w, q.y - l.y * w, q.z - l.z * w, q.x + l.x * w, q.y + l.y * w, q.z + l.z * w); N.push(n.x, n.y, n.z, n.x, n.y, n.z); C.push(k.c[0] * o, k.c[1] * o, k.c[2] * o, k.c[0] * o, k.c[1] * o, k.c[2] * o) } else { P.push(q.x, q.y, q.z); N.push(n.x, n.y, n.z); C.push(...k.c) } }
    I.push(da, da + 1, da + 3, da, da + 3, da + 2, da + 2, da + 3, da + 5, da + 2, da + 5, da + 4, da + 4, da + 5, da + 6)
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); return g
}
/** Pompon e nappe, con gli stessi ciuffi sui berretti di lana e sul casco.
 * Un mazzetto si apre all'estremità e cade di lato col peso della lana. */
export function ciuffo(peli, O, r, n, tinte, spesso) {
  for (let i = 0; i < n; i++) {
    const m = Math.floor(i / 5), h = 1 - 2 * (m + .5) / Math.ceil(n / 5), w = Math.sqrt(1 - h * h), a = m * 2.39996
    const D = [w * Math.cos(a), h, w * Math.sin(a)], c = tinte[Math.floor(caso(m, 37) * tinte.length)]
    const p = D.map((x, k) => O[k] + x * r * .42)
    const d = D.map((x, k) => x + (caso(i, 31 + k) - .5) * .32)
    const punta = (caso(m, 34) - .5) * .22 + (caso(i, 38) - .5) * .12
    const l = r * (.58 + punta - .13 * sfuma(-.4, -1, h))
    const giu = [r * .12 * (caso(m, 36) - .5), -r * (.09 + .13 * w), r * (.11 + .06 * Math.sin(a * 3))]
    peli.push({ p, d, l, w: spesso * (.84 + .36 * caso(i, 39)), c: c.map(x => x * (.77 + .23 * caso(m, 35))), giu })
  }
}
const lin = (c) => { const q = new THREE.Color(c); return [q.r, q.g, q.b] }
/** Un solo disegno in grigio. Three legge il rilievo dal rosso e la ruvidità dal verde. */
export function trameDa(W, H, disegna, { fondo, cima, ruvido = [0.7, 0.2], macchie = 0 }) {
  const tela = document.createElement('canvas')
  tela.width = W; tela.height = H
  let A
  try {
    const x = tela.getContext('2d', { willReadFrequently: true })
    disegna(x, W, H)
    A = x.getImageData(0, 0, W, H).data
  } finally { tela.width = tela.height = 0 }
  // L'array del disegno diventa il colore. Si conserva l'arrotondamento di ImageData.
  const superficie = new Uint8ClampedArray(W * H * 2), chiazze = [] // la chiazza è la stessa per un riquadro di 37 × 31 punti: si estrae una volta sola
  if (macchie) for (let b = 0; b * 31 < H; b++) for (let a = 0; a * 37 < W; a++) (chiazze[b] ??= [])[a] = macchie * (caso(a, b) - 0.5)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, o = i * 4, h = A[o] / 255
    const m = macchie ? chiazze[y / 31 | 0][x / 37 | 0] : 0
    const t = lim(h * 1.15 - 0.08 + m, 0, 1)
    superficie[i * 2] = A[o]
    superficie[i * 2 + 1] = 255 * (ruvido[0] + (ruvido[1] - ruvido[0]) * t)
    for (let q = 0; q < 3; q++) A[o + q] = fondo[q] + (cima[q] - fondo[q]) * t
    A[o + 3] = 255
  }
  function trama(dati, formato) {
    const t = new THREE.DataTexture(new Uint8Array(dati.buffer, dati.byteOffset, dati.length), W, H, formato)
    t.flipY = true
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.anisotropy = 8
    t.magFilter = THREE.LinearFilter
    t.minFilter = THREE.LinearMipmapLinearFilter
    t.generateMipmaps = true
    if (formato === THREE.RGBAFormat) t.colorSpace = THREE.SRGBColorSpace
    t.needsUpdate = true
    return t
  }
  const comune = trama(superficie, THREE.RGFormat)
  return { map: trama(A, THREE.RGBAFormat), bumpMap: comune, roughnessMap: comune }
}
/** Un tratto in rilievo: tondo di profilo, come un filo sbalzato. */
export const sbalzo = (x, w, traccia, da = 95, a = 235) => { x.lineCap = x.lineJoin = 'round'; for (let k = 0; k < 9; k++) { const t = k / 8, g = Math.round(da + (a - da) * Math.sin(t * PI / 2)); x.strokeStyle = `rgb(${g},${g},${g})`; x.lineWidth = w * Math.cos(t * PI / 2 * 0.94); x.beginPath(); traccia(x); x.stroke() } }
const goccia = (x, a, b, r, su = 240, giu = 80) => { const g = x.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, `rgb(${su},${su},${su})`); g.addColorStop(0.55, `rgb(${su - 28},${su - 28},${su - 28})`); g.addColorStop(0.94, `rgb(${giu},${giu},${giu})`); g.addColorStop(1, `rgba(${giu},${giu},${giu},0)`); x.fillStyle = g; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill() }

const materia = {}, uno = (k, f) => (materia[k] ??= f())
// Le stesse matasse per il berretto sopra il casco e le papaline dei dialoghi.
// Il punto attraversa l'asola della riga precedente. L'ombra è nel colore,
// l'intreccio dei tre capi nel rilievo. Le tre trame sono condivise da tutte le tinte.
export const filato = () => uno('filato', () => trameDa(512, 512, (x, W, H) => {
  const w=W/8, h=H/8
  x.fillStyle='#444'; x.fillRect(0,0,W,H)
  // Una riga di margine a ogni lato per ripetere la trama senza cuciture.
  for (let j=-1;j<=8;j++) for (let i=-1;i<=8;i++) {
    const n=(j+8)%8*8+(i+8)%8
    const a=(i+.5)*w+(caso(n,14)-.5)*4, b=j*h+(caso(n,23)-.5)*3
    const arco=c=>{
      c.moveTo(a-.29*w,b+.05*h)
      c.bezierCurveTo(a-.29*w,b-.29*h,a+.29*w,b-.29*h,a+.29*w,b+.05*h)
    }
    sbalzo(x,w*.37,arco,72,187)
    for (const l of [-1,1]) {
      const torsione=caso(n,l)*PI2, spessore=w*(.435+.036*caso(n,7+l))
      const corpo=c=>{
        c.moveTo(a+l*w*.34,b-h*.095)
        c.bezierCurveTo(a+l*w*.45,b+h*.3,a+l*w*.12,b+h*.59,a+l*w*.085,b+h*.91)
      }
      sbalzo(x,spessore,corpo,85,224+caso(n,l)*18)
      // Fibre ritorte parzialmente nascoste dal punto successivo.
      for (let k=0;k<8;k++) {
        const y=k*.115-.026,t=y+.08
        const u=a+l*w*(.37-.30*y+.038*Math.sin(PI2*y))+.8*Math.cos(torsione+k)
        for (const s of [0,1]) {
          x.lineWidth=s?1.1:1.75
          x.strokeStyle=s?'rgba(255,255,255,.25)':'rgba(34,24,16,.21)'
          x.beginPath()
          x.moveTo(u-.151*w,b+h*(t+.03)+s*1.6)
          x.quadraticCurveTo(u-.06*w,b+h*(y+.032)+s*1.6,u+.151*w,b+h*y+s*1.6)
          x.stroke()
        }
      }
    }
  }
  for (let i=0;i<1800;i++) {
    const a=caso(i,5)*W,b=caso(i,6)*H,g=caso(i,7)*PI2,r=4+12*caso(i,8)
    x.strokeStyle=i%2?'rgba(255,255,255,.18)':'rgba(40,26,18,.11)'
    x.lineWidth=.85; x.beginPath(); x.moveTo(a,b)
    x.quadraticCurveTo(a+Math.cos(g)*r,b+Math.sin(g)*r,a+Math.cos(g+.8)*r*1.8,b+Math.sin(g+.8)*r*1.8)
    x.stroke()
  }
}, { fondo:[117,110,107], cima:[255,254,252], ruvido:[1,.87] }))
export const fibra = () => uno('fibra', () => { const m = new THREE.MeshPhysicalMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.95, specularIntensity: 0.35, sheen: 0.14, sheenRoughness: 0.7, sheenColor: new THREE.Color('#d8d4cc') })
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n  material.sheenColor *= clamp(vColor.rgb * 3., .03, 1.); // il velo prende la tinta del filo: bianco su lana nera faceva puntini') }
  m.customProgramCacheKey = () => 'fibra'; return m })
/** Pietra tagliata: la luce entra, rimbalza sulle facce di sotto e torna su colorata; sopra, il riflesso netto del tavolo. */
const gemma = (c) => uno('gemma' + c, () => { const m = new THREE.MeshBasicMaterial({ color: c }); m.onBeforeCompile = (s) => {
  s.uniforms.uSoleL = { value: SOLE }
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vNg, vPg;').replace('#include <begin_vertex>', '#include <begin_vertex>\nmat4 mC=modelMatrix;\n#ifdef USE_INSTANCING\nmC=modelMatrix*instanceMatrix;\n#endif\nvNg=mat3(mC)*normal; vPg=(mC*vec4(position,1.)).xyz;')
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vNg, vPg; uniform vec3 uSoleL; ${RUMORE} ${FUORI}`).replace('#include <opaque_fragment>', `
    vec3 N=normalize(vNg), V=normalize(cameraPosition-vPg), r=refract(-V,N,1./1.77); vec3 luce=vec3(0.);
    for(int i=0;i<3;i++){ vec3 e=fract(sin(vec3(dot(floor(r*3.7+float(i)),vec3(12.9,78.2,37.7)),dot(floor(r*3.1),vec3(39.3,11.1,83.1)),dot(floor(r*4.3),vec3(73.1,52.2,9.1))))*43758.5)-.5; r=reflect(r,normalize(-N*.7+e*1.5)); float l=pow(max(0.,dot(normalize(r),uSoleL)),12.); luce+=(fuori(normalize(r+vec3(0.,.15,0.)))*.42+l*3.)*pow(diffuse,vec3(.55+float(i)*.5)); }
    vec3 R=reflect(-V,N); float f=.08+.92*pow(1.-max(0.,dot(N,V)),5.); outgoingLight=luce*diffuse*1.7+fuori(R)*f+vec3(1.,.95,.85)*pow(max(0.,dot(R,uSoleL)),400.)*9.;
    #include <opaque_fragment>`)
}; m.customProgramCacheKey = () => 'gemma'; return m })
export const pezzo = (G, g, m, ombra = true) => { const o = new THREE.Mesh(g, m); o.castShadow = ombra; o.receiveShadow = true; G.add(o); return o }

// ───────── I quattro copricapi. d: dettaglio (0 da vicino, 3 per chi sta in mezzo alla folla); q = quanti peli
export const COPRICAPI = {
  /** Oro sbalzato e brunito nei solchi, filo ritorto sugli orli, trifogli, pietre a castone, perle; sotto velluto arricciato e bordo d'ermellino. */
  *corona(G, d) {
    const f = F(), n = 8, S0 = 1.13, OB = 1.0, q = [1, 0.45, 0.2, 0.08][d]
    const alto = (t) => { const k = Math.abs(((t % 1) + 1) % 1 - 0.5) * 2; return 0.0265 + 0.034 * (1 - k) ** 1.9 + 0.006 * Math.exp(-(((1 - k) / 0.16) ** 2)) + 0.003 * Math.sin(k * PI) }
    const punto = (a, y, e) => { const p = f.punto(a, S0, 0), am = 1 + 0.0009 * Math.sin(a * 11 + y * 300) + 0.0007 * Math.sin(a * 23 - y * 210), k = am + (e + 0.0065 + y * 0.10 + y * y * 1.9) / 0.125; return [p[0] * k, p[1] + y - 0.002, p[2] * k] }
    const T = uno('oro', () => { const W = 1024, H = 768, my = (y) => H - 6 - y / 0.066 * (H - 12), t = trameDa(W, H, (x) => {
      x.fillStyle = '#7d7d7d'; x.fillRect(0, 0, W, H); for (let i = 0; i < 5200; i++) { const a = caso(i, 1) * W, b = caso(i, 2) * H, r = 3 + 3 * caso(i, 3); x.fillStyle = `rgba(40,40,40,.5)`; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); x.fillStyle = 'rgba(190,190,190,.3)'; x.beginPath(); x.arc(a + 1.5, b + 1.5, r * 0.6, 0, 7); x.fill() } // fondo punzonato
      for (const y of [0.0035, 0.0225]) { x.fillStyle = '#4a4a4a'; x.fillRect(0, my(y) - 26, W, 52); for (let i = -1; i < 27; i++) sbalzo(x, 30, () => { x.moveTo(i * W / 25 - 10, my(y) + 15); x.lineTo(i * W / 25 + 24, my(y) - 15) }) } // il filo ritorto
      for (let i = 0; i < 32; i++) goccia(x, (i + 0.5) * W / 32, my(0.0072), 13) // la fila di palline
      const ricci = (s) => { const X = (u) => W / 2 + s * u * W, voluta = (cx, cy, r, v, giri = 1.6) => { for (let i = 0; i <= 40; i++) { const t = i / 40, g = v * t * giri * PI2, k = r * (1 - t * 0.86); x[i ? 'lineTo' : 'moveTo'](X(cx) + Math.cos(g + PI / 2) * k * s, cy + Math.sin(g + PI / 2) * k) } }
        sbalzo(x, 24, () => voluta(0.235, my(0.0152), 62, 1)); sbalzo(x, 18, () => voluta(0.385, my(0.0148), 46, -1)); sbalzo(x, 17, () => { x.moveTo(X(0.12), my(0.0105)); x.bezierCurveTo(X(0.2), my(0.009), X(0.32), my(0.021), X(0.47), my(0.0155)) })
        for (const [u, y, l, g] of [[0.15, 0.0185, 40, -0.6], [0.31, 0.0195, 34, 0.5], [0.32, 0.0112, 32, 2.4], [0.45, 0.0195, 26, -0.4]]) sbalzo(x, 20, () => { x.moveTo(X(u), my(y)); x.quadraticCurveTo(X(u) + s * Math.cos(g) * l * 0.5, my(y) + Math.sin(g) * l - 12, X(u) + s * Math.cos(g) * l, my(y) + Math.sin(g) * l) }) }
      ricci(1); ricci(-1)
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const y = 0.029 + i * 0.0062, w = 0.112 - i * 0.026; sbalzo(x, 24 - i * 3, () => { x.moveTo(W / 2, my(y - 0.004)); x.quadraticCurveTo(W / 2 + s * w * W * 0.6, my(y - 0.003), W / 2 + s * w * W, my(y + 0.0035)) }) } sbalzo(x, 16, () => { x.moveTo(W / 2, my(0.026)); x.lineTo(W / 2, my(0.056)) }) // la foglia sulla punta
    }, { fondo: [74, 38, 9], cima: [255, 205, 112], ruvido: [0.62, 0.17] }); return new THREE.MeshPhysicalMaterial({ ...t, metalness: 1, roughness: 1, bumpScale: 5.5, envMapIntensity: 2.6, side: THREE.DoubleSide }) })
    yield; const liscio = uno('oroLiscio', () => new THREE.MeshPhysicalMaterial({ color: '#f0b95a', metalness: 1, roughness: 0.2, envMapIntensity: 2.6 }))
    const O = new Pelle(), nu = [768, 384, 160, 96][d], L = new Pelle(), dov = (u) => (u - 0.5) * PI2, val = (u) => u * n
    O.stendi(nu, 14, (u, v) => { const y = (1 - v) * alto(val(u)); return punto(dov(u), y, 0.0011) }, (u, v) => [-val(u), 0.008 + 0.984 * (1 - v) * alto(val(u)) / 0.066], null, { giro: true })
    yield; L.stendi(nu, 6, (u, v) => punto(dov(u), (1 - v) * alto(val(u)), -0.0011), undefined, null, { giro: true, rovescia: true })
    yield; const orlo = (y, r, giri) => L.stendi(nu, 8, (u, v) => { const g = v * PI2, a = dov(u), rr = r * (1 + 0.16 * Math.sin(u * giri * PI2 + g * 2)), h = y === null ? alto(val(u)) : y, p = punto(a, h + Math.sin(g) * rr, Math.cos(g) * rr * 1.25); return p }, undefined, null, { giro: true, rovescia: false }); orlo(null, 0.0014, 300)
    yield; const pietre = { '#c4001c': new Pelle(), '#00713f': new Pelle(), '#0d2fb8': new Pelle() }, perle = new Pelle(), su = (a, y, e) => { const p = V(...punto(a, y, e)), n1 = V(Math.sin(a), 0.18, -Math.cos(a)).normalize(), x1 = V(0, 1, 0).cross(n1).normalize(); return new THREE.Matrix4().makeBasis(x1, V().crossVectors(n1, x1), n1).setPosition(p) }
    for (let i = 0; i < n; i++) {
      yield; const a = dov((i + 0.5) / n), b = dov(i / n), cima = alto(0.5) + 0.0035, c = Object.keys(pietre)[i % 3]
      L.in(su(a, 0.0146, 0.0012), () => { L.stendi(28, 6, (u, v) => { const g = u * PI2, P = [[0.0098, 0], [0.0098, 0.0016], [0.0084, 0.0034], [0.0074, 0.0036], [0.0070, 0.0026], [0.0068, 0.001], [0.0068, 0]][Math.round(v * 6)]; return [Math.cos(g) * P[0], Math.sin(g) * P[0] * 1.12, P[1]] }, undefined, null, { giro: true }); for (let k = 0; k < 12; k++) { const g = k / 12 * PI2; L.palla([Math.cos(g) * 0.0104, Math.sin(g) * 0.0116, 0.0011], 0.00125, 8) } for (const g of [0.785, 2.356, 3.927, 5.498]) L.palla([Math.cos(g) * 0.0070, Math.sin(g) * 0.0079, 0.0038], [0.0011, 0.0011, 0.0009], 8) })
      taglio(pietre[c], su(a, 0.0146, 0.0012), 0.0069, 1.12)
      L.in(su(a, cima, -0.0001), () => { for (const [x, y, r] of [[0, 0.0068, 0.0052], [-0.0062, 0.0008, 0.0046], [0.0062, 0.0008, 0.0046]]) L.palla([x, y, 0], [r, r * 1.08, 0.0027], 16); L.palla([0, 0.0018, 0.0014], [0.0032, 0.0032, 0.0022], 12); L.palla([0, 0.0136, 0], 0.0017, 10) })
      taglio(pietre[Object.keys(pietre)[(i + 1) % 3]], su(a, cima + 0.0021, 0.0032), 0.0023, 1)
      const p = punto(b, alto(0) + 0.0042, 0); perle.palla(p, [0.0041, 0.0043, 0.0041], 18); L.in(new THREE.Matrix4().setPosition(...punto(b, alto(0) + 0.0008, 0)), () => L.stendi(14, 3, (u, v) => { const P = [[0.0012, 0.0002], [0.0026, 0.0006], [0.0036, 0.0022], [0.0033, 0.0026]][Math.round(v * 3)]; return [Math.cos(u * PI2) * P[0], P[1], Math.sin(u * PI2) * P[0]] }, undefined, null, { giro: true, rovescia: true })) }
    yield; pezzo(G, O.forma(), T); pezzo(G, L.forma(), liscio); for (const c in pietre) pezzo(G, pietre[c].forma(), gemma(c), false)
    yield; pezzo(G, perle.forma(), uno('perla', () => new THREE.MeshPhysicalMaterial({ color: '#efe4d6', roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.12, iridescence: 0.35, iridescenceIOR: 1.5, sheen: 0.4, sheenColor: new THREE.Color('#ffd9e6') })))
    yield; const vel = new Pelle(); vel.stendi([256, 128, 64, 40][d], 40, (u, v) => { const a = dov(u), s = Math.max(0.004, v * (S0 - 0.01)), pie = Math.abs(Math.sin(a * 13 + 0.6 * Math.sin(a * 5))) ** 0.7 * sfuma(0.06, 0.45, s), gon = 0.004 + 0.019 * Math.sin(Math.min(1, s / S0) * PI) ** 0.8 - 0.003 * sfuma(0.2, 0, s); return f.punto(a, s, gon * (0.82 + 0.18 * pie) + 0.0016 * Math.sin(a * 29 + s * 9) * sfuma(0.2, 0.6, s) * sfuma(S0, 0.8, s)) }, undefined, null, { giro: true })
    yield; pezzo(G, vel.forma(), uno('velluto', () => new THREE.MeshPhysicalMaterial({ color: '#3d0512', roughness: 0.92, sheen: 1, sheenRoughness: 0.28, sheenColor: new THREE.Color('#ff3a62') })))
    // ermellino: un cordone di pelo fitto, con le codine nere
    const peli = [], N = Math.round(15000 * q), bianco = [lin('#fffaf0'), lin('#f4ecdf'), lin('#e9dfcf')], nero = lin('#15110f'); for (let i = 0; i < N; i++) { const a = caso(i, 11) * PI2, g = -1.9 + 3.7 * caso(i, 12), r = 0.0068, cod = Math.abs((((a * 17 / PI2) % 1) + 1) % 1 - 0.5) < 0.05 && Math.abs(g - 0.05 - 0.55 * (Math.floor(a * 17 / PI2) % 2)) < 0.42, e = 0.0095 + Math.cos(g) * r, y = -0.0032 + Math.sin(g) * r, p = punto(a, y, e - 0.0065), D = [Math.sin(a) * Math.cos(g) + (caso(i, 13) - 0.5) * 0.7, Math.sin(g) + (caso(i, 14) - 0.5) * 0.7, -Math.cos(a) * Math.cos(g) + (caso(i, 15) - 0.5) * 0.7]; peli.push({ p, d: D, l: (cod ? 0.0105 : 0.0068) * (0.7 + 0.6 * caso(i, 16)), w: 0.00085 / Math.sqrt(q), c: cod ? nero : bianco[i % 3], giu: [0, -0.0022, 0] }) }
    yield; const sotto = new Pelle(); sotto.stendi(96, 12, (u, v) => { const g = v * PI2; return punto(dov(u), -0.0032 + Math.sin(g) * 0.0074, 0.003 + Math.cos(g) * 0.0074) }, undefined, () => [0.72, 0.66, 0.58], { giro: true }); pezzo(G, sotto.forma(), fibra()); pezzo(G, yield* peloPiano(peli), fibra())
  },

  /** Berretto di lana grossa: punti a V uno per uno, coste sul risvolto, peluria in controluce e pompon a fili. */
  *pompon(G, d) {
    const f = F(), giu = 1.19, q = [1, 0.4, 0.15, 0.05][d], ROSSO = [186, 22, 24], ECRU = [246, 238, 222]
    const lana = (nome, tinta) => uno(nome, () => {
      const color = new THREE.Color().setRGB(...tinta.map(v => v/255), THREE.SRGBColorSpace)
      return new THREE.MeshPhysicalMaterial({ ...filato(), color, roughness:1, bumpScale:1.35,
        sheen:.42, sheenRoughness:.76, sheenColor:color.clone().lerp(new THREE.Color('#fff5eb'),.24), side:THREE.DoubleSide })
    })
    const M = 18, R = 7, dov = (u) => (u - 0.5) * PI2, C = new Pelle(), B = new Pelle(), righe = [[0.5, 0.57], [0.64, 0.67]], bianca = (v) => righe.some(([a, b]) => v > a && v < b), maglia = (a, s) => {
      // La lana si raccoglie in sei pieghe al laccio del pompon e si gonfia appena sopra il risvolto.
      const raccolta = Math.sin(a * 3 + .24 * Math.sin(3 * s)) ** 2
      const piega = (.0064 * raccolta - .0015) * sfuma(0, .24, s) * sfuma(.86, .32, s)
      return .0082 + piega + .0021 * Math.sin(a * 5 + s * 4) * sfuma(.3, .8, s)
        + .0045 * Math.exp(-(((s - .98 - .022 * Math.sin(3 * a)) / .08) ** 2))
    }
    const tratto = (P, v0, v1) => P.stendi([192, 96, 48, 32][d], Math.max(2, Math.round((v1 - v0) * 46)), (u, v) => { const a = dov(u), s = (v0 + (v1 - v0) * v) * (giu + 0.02); return f.punto(a, s, maglia(a, s)) }, (u, v) => [u * M, -(v0 + (v1 - v0) * v) * R], null, { giro: true })
    let da = 0; for (const [a, b] of righe) { tratto(C, da, a); tratto(B, a, b); da = b } tratto(C, da, 1)
    const K = [[-0.13, 0.005], [-0.135, 0.0135], [-0.10, 0.0178], [0.02, 0.0190], [0.115, 0.0176], [0.15, 0.0128], [0.13, 0.0045]], pr = (a, v) => { const w = v * 6, i = Math.min(5, Math.floor(w)), t = w - i, k = K[i].map((x, n) => x + (K[i + 1][n] - x) * t), c = Math.abs(((a / PI2 * 66) % 1 + 1) % 1 * 2 - 1); return [giu + k[0] + 0.02 * Math.cos(a) + 0.021 * Math.sin(a * 4 + 1) + .008 * Math.cos(a * 7), k[1] + 0.0026 * (1 - c ** 2.2) - 0.0008] }
    B.stendi([528, 264, 66, 44][d], 14, (u, v) => { const a = dov(u), [s, e] = pr(a, v); return f.punto(a, s, e) }, (u, v) => [u * 16.5, -v * 1.5], null, { giro: true })
    yield; pezzo(G, C.forma(), lana('lanaRossa', ROSSO)); pezzo(G, B.forma(), lana('lanaEcru', ECRU))
    const peli = [], cr = ROSSO.map((c) => (c / 255) ** 2.2), ce = ECRU.map((c) => (c / 255) ** 2.2); for (let i = 0; i < 5200 * q; i++) { const a = caso(i, 21) * PI2, r = i % 3 === 0, v = caso(i, 22); let s, e, c; if (r) { [s, e] = pr(a, 0.15 + v * 0.7); c = ce } else { s = Math.acos(1 - v * (1 - Math.cos(giu))); e = maglia(a, s); c = bianca(s / (giu + 0.02)) ? ce : cr } const p = f.punto(a, s, e), o = f.punto(a, s, e + 0.01); peli.push({ p, d: [0, 1, 2].map((k) => (o[k] - p[k]) * 100 + (caso(i, 23 + k) - 0.5) * 2.4), l: 0.003 + 0.0045 * caso(i, 27), w: 0.00022, c: c.map((x) => Math.min(1, x * 1.25)), giu: [0, (caso(i, 28) - 0.6) * 0.003, 0] }) }
    // il pompon: migliaia di fili tagliati, a mazzetti, un po' schiacciati dal vento
    const r = .04, cima = f.punto(0, 0, maglia(0, 0)), O = [0, cima[1] + r * .76, .005]
    if (d < 2) G.userData.lanaMobile = { cima, r, nappe:[] }
    ciuffo(peli, O, r, Math.round(6500 * q) + 300, [ce], .0019 / Math.sqrt(Math.max(.35, q)))
    const cuore = new Pelle(); cuore.palla(O, r * 0.6, 24); cuore.C.fill(0.35); pezzo(G, cuore.forma(), fibra()); pezzo(G, yield* peloPiano(peli), fibra())
  },

  /** Cresta di silicone: pinne stampate, più chiare e quasi trasparenti in punta, su una striscia avvitata al guscio. */
  *punte(G, d) {
    const f = F(), base = new Pelle(), pinne = new Pelle(), dove = (t, w, e) => { const [a, s] = f.vicino(t < 0 ? 0 : PI, Math.max(0.001, Math.abs(t)), 0, t < 0 ? w : -w); return V(...f.punto(a, s, e)) }
    base.stendi(90, 12, (u, v) => { const t = -1.1 + u * 2.36, g = (v - 0.5) * PI, w = Math.sin(g) * 0.0135 * Math.min(1, Math.sin(u * PI) * 6 + 0.02) ** 0.5; const p = dove(t, w, 0.0004 + 0.005 * Math.cos(g) ** 0.45 + 0.0006 * Math.cos(u * 260)); return [p.x, p.y, p.z] })
    const TINTE = [['#e0480a', '#ffc45c'], ['#0a7c43', '#9be86a']].map((c) => c.map(lin))
    for (let i = 0; i < 9; i++) {
      const t = -0.98 + i * 0.268, h = 0.052 + 0.024 * Math.sin((i + 0.8) / 9.2 * PI), o = dove(t, 0, 0.002), su = dove(t, 0, 0.03).sub(o).normalize(), av = dove(t + 0.03, 0, 0.002).sub(o); av.addScaledVector(su, -av.dot(su)).normalize(); const M = new THREE.Matrix4().makeBasis(av, su, V().crossVectors(av, su)).setPosition(o), [a, b] = TINTE[i % 2]
      pinne.in(M, () => pinne.stendi([40, 24, 12, 8][d], [30, 16, 8, 6][d], (u, v) => { // sezione a lente, bordo d'attacco curvo, punta che piega all'indietro
        const g = u * PI2, k = (1 - v) ** 0.72, cor = 0.0215 * k + 0.0011, sp = (0.0056 * (1 - v) ** 0.6 + 0.0009) * (1 + 0.35 * Math.exp(-(((v - 0.03) / 0.05) ** 2))), c = Math.cos(g), s = Math.sin(g), tappo = v > 0.965 ? Math.sqrt(Math.max(0, 1 - ((v - 0.965) / 0.035) ** 2)) : 1, cos_ = Math.sign(s) * Math.abs(s) ** 1.25
        return [c * cor * tappo + 0.022 * v ** 1.8, -0.003 + v * h, cos_ * sp * tappo + 0.0007 * Math.exp(-(((Math.abs(c) - 0.45) / 0.05) ** 2)) * Math.sign(s) * sfuma(0.9, 0.6, v) * sfuma(0.05, 0.2, v)] }, undefined, (u, v) => { const m = sfuma(0.1, 1, v) ** 1.3, o = 0.5 + 0.5 * sfuma(0, 0.2, v); return a.map((x, k) => (x + (b[k] - x) * m) * o) }, { giro: true, rovescia: true }))
    }
    const viti = new Pelle(); for (const t of [-1.045, 1.2]) { const o = dove(t, 0, 0.0052); viti.palla([o.x, o.y, o.z], [0.0036, 0.0022, 0.0036], 16) }
    yield; pezzo(G, base.forma(), uno('gommaCresta', () => new THREE.MeshPhysicalMaterial({ color: '#15181c', roughness: 0.62, clearcoat: 0.15, clearcoatRoughness: 0.6 })))
    yield; pezzo(G, pinne.forma(), uno('silicone', () => { const m = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.48, clearcoat: 0.35, clearcoatRoughness: 0.42, sheen: 0.3, sheenColor: new THREE.Color('#ffffff'), side: THREE.DoubleSide }); m.onBeforeCompile = (s) => { s.uniforms.uSoleL = { value: SOLE }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vQ, vNg;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ=position; mat4 mC=modelMatrix;\n#ifdef USE_INSTANCING\nmC=modelMatrix*instanceMatrix;\n#endif\nvNg=mat3(mC)*normal;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vQ, vNg; uniform vec3 uSoleL; ${RUMORE}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nfloat po=rc(vQ*900.)*.6+rc(vQ*160.)*.4; roughnessFactor*=.8+.5*po; diffuseColor.rgb*=.9+.14*po; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.82,.85),smoothstep(.66,.8,rc(vQ*55.)*.6+rc(vQ*420.)*.4)*.16);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*diffuseColor.rgb*(.10+.75*max(0.,-dot(normalize(vNg),uSoleL)*.7+.3));') }; m.customProgramCacheKey = () => 'silicone'; return m })) // la luce che passa attraverso
    yield; pezzo(G, viti.forma(), uno('acciaio', () => new THREE.MeshPhysicalMaterial({ color: '#c9ced4', metalness: 1, roughness: 0.28, envMapIntensity: 2 })))
  },

  /** Corna vere: nodi in rilievo, striature, solchi scuri e punta lucida; orecchie di pelo. */
  *stambecco(G, d) {
    const f = F(), q = [1, 0.4, 0.15, 0.05][d], corno = uno('corno', () => { const W = 512, H = 2048, t = trameDa(W, H, (x) => {
      x.fillStyle = '#8a8a8a'; x.fillRect(0, 0, W, H); for (let i = 0; i < 2600; i++) { const a = caso(i, 1) * W, b = caso(i, 2) * H, l = 60 + 260 * caso(i, 3); x.strokeStyle = caso(i, 4) < 0.55 ? 'rgba(20,20,20,.16)' : 'rgba(255,255,255,.13)'; x.lineWidth = 1 + 2.5 * caso(i, 5); x.beginPath(); x.moveTo(a, b); x.bezierCurveTo(a + 6 * (caso(i, 6) - 0.5), b + l * 0.3, a + 10 * (caso(i, 7) - 0.5), b + l * 0.6, a + 8 * (caso(i, 8) - 0.5), b + l); x.stroke() }
      for (let i = 0; i < 46; i++) { const y = H - (i + caso(i, 9) * 0.5) * H / 46; x.strokeStyle = `rgba(0,0,0,${0.18 + 0.25 * caso(i, 10)})`; x.lineWidth = 3 + 4 * caso(i, 11); x.beginPath(); for (let k = 0; k <= 32; k++) x[k ? 'lineTo' : 'moveTo'](k / 32 * W, y + 7 * Math.sin(k / 32 * PI2 * 2 + i) + 3 * Math.sin(k / 32 * PI2 * 5 + i * 3)); x.stroke() }
    }, { fondo: [38, 26, 18], cima: [168, 134, 98], ruvido: [0.85, 0.42], macchie: 0.12 }); return new THREE.MeshPhysicalMaterial({ ...t, roughness: 1, bumpScale: 7, clearcoat: 0.22, clearcoatRoughness: 0.4, vertexColors: true }) })
    yield; const C = new Pelle(), O = new Pelle(), peli = [], bruno = lin('#7a5637'), chiaro = lin('#c9a987'), crema = lin('#efe0cb')
    for (const s of [-1, 1]) {
      const P = [f.punto(s * 0.62, 0.30, -0.006), [s * 0.052, 0.172, -0.012], [s * 0.072, 0.228, 0.022], [s * 0.094, 0.248, 0.082], [s * 0.112, 0.226, 0.138], [s * 0.122, 0.186, 0.168]], c = new THREE.CatmullRomCurve3(P.map((p) => V(...p))), n = [220, 120, 50, 28][d], pt = Array.from({ length: n + 1 }, (_, i) => c.getPointAt(i / n).toArray())
      const nodi = 12, r = (t, g) => { const k = (t / 0.82 * nodi) % 1, no = t < 0.82 ? Math.exp(-(((k - 0.5) / 0.17) ** 2)) * (0.30 * (1 - t * 0.75)) : 0, dav = 0.35 + 0.65 * Math.max(0, Math.cos(g - (s > 0 ? 0.4 : 2.7))) ** 0.6; return 0.0212 * (1 - t) ** 0.72 * (0.9 + no * dav + 0.025 * Math.sin(g * 9 + t * 7)) * (1 + 0.1 * Math.cos(g * 2)) + 0.0009 }
      C.tubo(pt, r, [36, 22, 10, 7][d], (u, v) => [u, v], (u, v) => { const k = (v / 0.82 * nodi) % 1, solco = v < 0.82 ? 0.55 + 0.45 * Math.exp(-(((k - 0.5) / 0.3) ** 2)) : 1, punta = 1 - 0.55 * sfuma(0.72, 1, v); return [solco * punta, solco * punta, solco * punta] })
      yield; const b = V(...P[0]), su = V(...P[1]).sub(b).normalize(), x1 = V(1, 0, 0).addScaledVector(su, -su.x).normalize(), z1 = V().crossVectors(x1, su); for (let i = 0; i < 1500 * q; i++) { const g = i * 2.39996, k = 0.0175 + 0.013 * caso(i, 41), o = b.clone().addScaledVector(x1, Math.cos(g) * k).addScaledVector(z1, Math.sin(g) * k), a = Math.atan2(o.x, -o.z), sf = Math.acos(lim(o.y / Math.hypot(o.x, o.y, o.z), -1, 1)), p = f.punto(a, sf, 0.0002), e = f.punto(a, sf, 0.01); peli.push({ p, d: [0, 1, 2].map((h) => (e[h] - p[h]) * 90 + (caso(i, 42 + h) - 0.5) * 0.9 + (o.getComponent(h) - b.getComponent(h)) * 14), l: 0.009 + 0.006 * caso(i, 46), w: 0.0011 / Math.sqrt(q), c: caso(i, 47) < 0.6 ? bruno : chiaro, giu: [0, -0.003, 0] }) } // il ciuffo alla base
      // l'orecchio: una foglia concava, col pelo corto fuori e chiaro dentro
      const o = V(...f.punto(s * 1.3, 0.86, 0.0)), E = new THREE.Matrix4().compose(o, new THREE.Quaternion().setFromEuler(new THREE.Euler(0.25, s * -0.45, s * -1.05)), V(1, 1, 1)), foglia = (u, v) => { const w = 0.0225 * Math.sin(Math.min(1, v * 0.97 + 0.05) * PI) ** 0.75, x = (u - 0.5) * 2; return [x * w, v * 0.082, 0.010 * x * x * Math.sin(v * PI) - 0.012 * v * v] }, N1 = new THREE.Matrix3().getNormalMatrix(E)
      O.in(E, () => { O.stendi(16, 20, (u, v) => foglia(u, v), undefined, () => bruno.map((x) => x * 0.6)); O.stendi(16, 20, (u, v) => { const p = foglia(u, v); return [p[0], p[1], p[2] - 0.0016] }, undefined, () => crema.map((x) => x * 0.5), { rovescia: true }) })
      yield; for (let i = 0; i < 5200 * q; i++) { const u = caso(i, 51), v = 0.02 + 0.96 * caso(i, 52), dentro = i % 2, p = V(...foglia(u, v)); if (dentro) p.z -= 0.0016; const x = (u - 0.5) * 2, D = V(x * 0.55 + (caso(i, 53) - 0.5) * 0.6, 0.95, (dentro ? -0.55 : 0.55) + (caso(i, 54) - 0.5) * 0.4).applyMatrix3(N1); p.applyMatrix4(E); peli.push({ p: p.toArray(), d: D.toArray(), l: (dentro ? 0.0062 : 0.0046) * (0.7 + 0.6 * caso(i, 55)) * (Math.abs(x) > 0.82 ? 1.5 : 1), w: 0.0009 / Math.sqrt(q), c: dentro ? (Math.abs(x) > 0.7 ? chiaro : crema) : caso(i, 56) < 0.75 ? bruno : chiaro }) }
    }
    yield; pezzo(G, C.forma(), corno); pezzo(G, O.forma(), fibra()); pezzo(G, yield* peloPiano(peli), fibra())
  },
}
/** Una pietra con tavola, corona e cintura: facce piatte, così ognuna prende la sua luce. */
function taglio(P, M, r, k) {
  const n = 8, an = (i, R, z, g = 0) => [Math.cos((i + g) / n * PI2) * R * r, Math.sin((i + g) / n * PI2) * R * r * k, z * r], T = []; const c = [0, 0, 0.62 * r]
  for (let i = 0; i < n; i++) { const a = an(i, 0.56, 0.62), b = an(i + 1, 0.56, 0.62), s = an(i, 0.82, 0.4, 0.5), g = an(i, 1, 0.08), h = an(i + 1, 1, 0.08), s0 = an(i - 1, 0.82, 0.4, 0.5); T.push([c, a, b], [a, s, b], [a, g, s], [s, g, h], [b, s, h], [a, s0, g]) }
  P.in(M, () => { for (const t of T) { const i = P.P.length / 3, e = V(...t[1]).sub(V(...t[0])).cross(V(...t[2]).sub(V(...t[0]))).normalize(); if (e.z < 0) { t.reverse(); e.negate() } for (const p of t) { P.P.push(...p); P.N.push(e.x, e.y, e.z); P.U.push(0, 0); P.C.push(1, 1, 1) } P.I.push(i, i + 1, i + 2) } })
}

const fatti = new Map()
/** Il copricapo pronto da appendere alla testa, sopra il casco. dettaglio: 0 tutto, 1 e 2 meno pelo e meno facce. */
export function copricapo(id, dettaglio = 0) { const g = copricapoPiano(id, dettaglio); let q; do q = g.next(); while (!q.done); return q.value }
/** Lo stesso a passi, per chi lo prepara mentre si gioca: la corona in un colpo sono una sessantina di millesimi. */
export function* copricapoPiano(id, dettaglio = 0) {
  const k = `${id}:${dettaglio}`; if (fatti.has(k)) return fatti.get(k)
  const G = new THREE.Group(); yield* COPRICAPI[id](G, dettaglio); if (fatti.has(k)) return fatti.get(k) // intanto lo ha chiesto intero qualcun altro
  G.traverse((o) => { o.userData.finito = true; for (const a of Object.values(o.geometry?.attributes ?? {})) a.resta = true /* se ne fanno altre copie: rileggerla dalla scheda fermava il gioco anche tre secondi (una-copia.js) */ }); Object.assign(G.userData, { id, dettaglio, finito: true }); fatti.set(k, G); return G
}
