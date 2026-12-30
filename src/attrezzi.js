// Casco, mascherina e guanti modellati pezzo per pezzo, e il banco che li monta. Sci, scarponi e bastoni stanno in attrezzatura.js.
// Le parti dello stesso materiale sono unite, così il dettaglio non costa fluidità.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

/** Raccoglie pezzi per materiale e alla fine fa una maglia per materiale. */
export class Banco {
  constructor() { this.m = new Map() }
  metti(g, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    g = g.index ? g.toNonIndexed() : g
    g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)))
    if (!this.m.has(mat)) this.m.set(mat, [])
    this.m.get(mat).push(g)
  }
  monta(dove) {
    for (const [mat, g] of this.m) { const o = new THREE.Mesh(mergeGeometries(g), mat); o.castShadow = o.receiveShadow = true; dove.add(o) }
    return dove
  }
}
export const scatola = (w, h, d, r = 0.008) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.2, h / 2.2, d / 2.2))

/** Guscio per sezioni: punto(i, c, s) dà il vertice della sezione i all'angolo (c, s). */
export function guscio(n, lati, punto) {
  const pos = [], idx = []
  for (let i = 0; i < n; i++) for (let j = 0; j <= lati; j++) { const a = j / lati * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); pos.push(...punto(i, Math.sign(c) * Math.abs(c) ** 0.72, Math.sign(s) * Math.abs(s) ** 0.72)) }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < lati; j++) { const q = i * (lati + 1) + j, w = q + lati + 1; idx.push(q, q + 1, w, w, q + 1, w + 1) }
  for (const [i, verso] of [[0, 1], [n - 1, -1]]) { // tappi
    const b = i * (lati + 1); let x = 0, y = 0, z = 0
    for (let j = 0; j < lati; j++) { x += pos[(b + j) * 3]; y += pos[(b + j) * 3 + 1]; z += pos[(b + j) * 3 + 2] }
    const k = pos.length / 3; pos.push(x / lati, y / lati, z / lati)
    for (let j = 0; j < lati; j++) idx.push(...(verso > 0 ? [k, b + j + 1, b + j] : [k, b + j, b + j + 1]))
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals()
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); return g
}

export function materiali(tipo) {
  const lucido = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.18, ...o })
  const tu = tipo === 'tu'
  const M = {
    scafo: lucido(tu ? 0xe9edf2 : 0x20262e), gambale: lucido(tu ? 0xf08a12 : 0xb8141c),
    nero: new THREE.MeshStandardMaterial({ color: 0x131619, roughness: 0.62 }),
    metallo: new THREE.MeshStandardMaterial({ color: 0xc9ced4, metalness: 0.92, roughness: 0.24 }),
    attacco: lucido(tu ? 0x1c222a : 0xe9edf2, { roughness: 0.42 }), acceso: lucido(tu ? 0xf2601d : 0xd9201c),
  }
  // neve addosso: una quantità per testa e mani, una per gli scarponi
  M.neve = { value: 0 }; M.neveGiu = { value: 0 }; M.neveMani = { value: 0, brina: { value: 0 } }
  for (const k of ['scafo', 'gambale', 'nero']) innevabile(M[k], M.neveGiu)
  return M
}

/** Colore scritto sui vertici: pezzi di colori diversi diventano una maglia sola (una chiamata di disegno). */
export function tinto(g, colore) {
  const n = g.attributes.position.count, a = new Float32Array(n * 3), c = new THREE.Color(colore)
  for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3)
  g.deleteAttribute('uv'); g.setAttribute('color', new THREE.BufferAttribute(a, 3))
  return g
}

/** Neve che si attacca a casco, guanti e scarponi: a chiazze, di più dove guarda in su. quanta: uniforme 0..1 condivisa. */
export function innevabile(mat, quanta, prima = null) {
  mat.userData.alleggeribile = true; mat.userData.neveQ = quanta
  const B = mat.userData.nuda ? null : quanta.brina // solo i guanti: la brina di chi è uscito dall'acqua
  mat.onBeforeCompile = (q) => {
    q.uniforms.uNeveQ = quanta; if (B) q.uniforms.uBrinaQ = B
    q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPz;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPz=position;')
    q.fragmentShader = q.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vPz; uniform float uNeveQ;${B ? ' uniform float uBrinaQ;' : ''}
float casoN(vec3 p){ return fract(sin(dot(p,vec3(12.98,78.23,37.72)))*43758.5); }
float nubeN(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); vec2 e=vec2(0.,1.);
  return mix(mix(mix(casoN(i),casoN(i+e.yxx),f.x),mix(casoN(i+e.xyx),casoN(i+e.yyx),f.x),f.y),mix(mix(casoN(i+e.xxy),casoN(i+e.yxy),f.x),mix(casoN(i+e.xyy),casoN(i+e.yyy),f.x),f.y),f.z); }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
float neveQ=0.;
if(uNeveQ>.003){ float su=dot(normal,vec3(viewMatrix[1].x,viewMatrix[1].y,viewMatrix[1].z)); vec3 o=vPz;
  #ifdef LEGGERA
  float n=.3+.45*nubeN(o*34.);
  #else
  float n=.42*nubeN(o*26.)+.33*nubeN(o*75.)+.25*nubeN(o*210.);
  #endif
  neveQ=smoothstep(-.02,.1,n-(.86-.5*uNeveQ*(.82+.3*su)))*smoothstep(0.,.08,uNeveQ);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.9,.96)*(.88+.2*(n-.3)),neveQ*.94); roughnessFactor=mix(roughnessFactor,.95,neveQ); }${B ? `
if(uBrinaQ>.003){ vec3 o=vPz; float larga=.6*nubeN(o*9.)+.4*nubeN(o*26.), fine=.5*nubeN(o*190.)+.5*nubeN(o*430.), velo=clamp(uBrinaQ*(.05+.55*smoothstep(.40,.72,larga+.22*(fine-.5)))*(.72+.56*fine),0.,.62)*(1.-neveQ);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.70,.78,.86)*(.92+.16*fine),velo); roughnessFactor=mix(roughnessFactor,.9,velo); }` : ''}`)
      
      .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>
#ifdef USE_CLEARCOAT
material.clearcoat*=1.-neveQ;
#endif`)
    prima?.(q)
  }
  const chiave = (prima ? 'neve-' + prima.name : 'neve') + (B ? '-brina' : ''); mat.customProgramCacheKey = () => chiave; return mat
}

/** Casco da sci con mascherina. Origine al centro della testa, il viso guarda −z.
 *  Il bordo scende: alto sulla fronte, giù a coprire le orecchie e la nuca, in un guscio solo. */
export function casco(M, colore, riga) {
  const b = new Banco(), RX = 0.116, RY = 0.124, RZ = 0.139
  const calotta = new THREE.MeshPhysicalMaterial({ color: colore, roughness: 0.34, clearcoat: 0.9, clearcoatRoughness: 0.12, side: THREE.DoubleSide })
  const tinta = new THREE.MeshPhysicalMaterial({ color: riga, roughness: 0.35, clearcoat: 0.8, side: THREE.DoubleSide })
  const elastico = new THREE.MeshStandardMaterial({ color: 0x131619, roughness: 0.62, side: THREE.DoubleSide })
  const buio = new THREE.MeshStandardMaterial({ color: 0x050607, roughness: 0.95, side: THREE.DoubleSide })
  const opaca = new THREE.MeshStandardMaterial({ color: new THREE.Color(colore).multiplyScalar(0.34), roughness: 0.62, side: THREE.DoubleSide })
  const lente = new THREE.MeshPhysicalMaterial({ color: 0x8a3a10, metalness: 1, roughness: 0.06, iridescence: 1, iridescenceIOR: 1.7, envMapIntensity: 2.4, side: THREE.DoubleSide })
  for (const m of [calotta, tinta, elastico, opaca]) innevabile(m, M.neve)
  // Nella lente si specchia quello che hai davanti: neve, cresta dei monti, cielo, e la lama di luce del sole.
  lente.onBeforeCompile = (q) => {
    q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nvarying float vAl;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAl=(position.y+.038)/.03;')
    q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vAl;')
    q.fragmentShader = q.fragmentShader.replace('#include <opaque_fragment>', `{ vec3 Rl=inverseTransformDirection(reflect(-normalize(vViewPosition),normalize(normal+vec3(viewMatrix[1].x,viewMatrix[1].y,viewMatrix[1].z)*(vAl*.36+.1))),viewMatrix); float az=atan(Rl.x,Rl.z);
      float cresta=.17+.05*sin(az*4.+1.)+.03*sin(az*9.+2.4)+.02*abs(sin(az*15.)), w=.012+fwidth(Rl.y);
      vec3 cieloL=mix(vec3(1.15,1.2,1.25),vec3(.32,.5,.95),smoothstep(.1,.75,Rl.y)), monte=mix(vec3(.2,.26,.4),vec3(.95,1.,1.1),smoothstep(-.02,.03,Rl.y-cresta*.62+.02*sin(az*19.)+.012*sin(az*37.+1.))), pista=mix(vec3(.9,.95,1.05),vec3(.45,.52,.7),smoothstep(0.,-.8,Rl.y));
      vec3 mondoL=mix(pista,mix(monte,cieloL,smoothstep(cresta-w,cresta+w,Rl.y)),smoothstep(-w,w,Rl.y-.015));
      float bordoL=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
      outgoingLight=outgoingLight*(.25+1.15*mondoL)+mondoL*mondoL*vec3(.075,.045,.075)+mondoL*bordoL*.3; }
      #include <opaque_fragment>`)
  }; lente.customProgramCacheKey = () => 'lente'
  // bordo del guscio: a = 0 davanti, ±π dietro
  const liscia = (a, b2, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b2 - a))); return t * t * (3 - 2 * t) }
  const bordo = (a) => { const q = Math.abs(a); return 0.004 - 0.096 * liscia(0.75, 1.36, q) + 0.028 * liscia(2.2, 2.85, q) } // copre orecchie e nuca
  const sulGuscio = (a, v, f = 1) => { // v: 0 in cima, 1 sul bordo
    const fondo = Math.acos(Math.max(-0.98, Math.min(0.98, bordo(a) / RY))), ph = v * fondo
    const stringe = 1 - 0.1 * liscia(1.6, 2.4, ph) // sotto, si stringe verso il collo
    const coppa = Math.sign(Math.cos(ph)) * Math.abs(Math.cos(ph)) ** 0.86, nuca = 1 + 0.055 * Math.max(0, -Math.cos(a)) * Math.sin(ph) // cima un po' piatta, nuca piena
    return new THREE.Vector3(RX * f * Math.sin(ph) * Math.sin(a) * stringe, RY * f * coppa, -RZ * f * Math.sin(ph) * Math.cos(a) * stringe * nuca)
  }
  const foglio = (nu, nv, punto) => {
    const pos = [], idx = []
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const p = punto(i / nu, j / nv); pos.push(p.x, p.y, p.z) }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const q = i * (nv + 1) + j, w = q + nv + 1; idx.push(q, w, q + 1, w, w + 1, q + 1) }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals()
    g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); return g
  }
  const tubo = (punti, r, chiuso = false, n = 80) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(punti, chiuso), n, r, 8, chiuso)
  const giro = (v, f, n = 48) => Array.from({ length: n }, (_, i) => sulGuscio(-Math.PI + i / n * Math.PI * 2, v, f))
  b.metti(foglio(72, 20, (u, v) => sulGuscio(-Math.PI + u * Math.PI * 2, v)), calotta)
  b.metti(tubo(giro(1, 1.0), 0.0068, true, 96), M.nero)
  // fascia opaca in basso, filetto e frontino: il casco non è un uovo liscio
  b.metti(foglio(72, 3, (u, v) => sulGuscio(-Math.PI + u * Math.PI * 2, 0.82 + 0.18 * v, 1.006)), opaca)
  b.metti(tubo(Array.from({ length: 25 }, (_, i) => sulGuscio((i / 24 - 0.5) * 2.26, 0.82, 1.01)), 0.0024, false, 56), tinta) // finisce sotto la fascia della mascherina
  b.metti(foglio(18, 3, (u, v) => { const a = (u - 0.5) * 1.5, p = sulGuscio(a, 0.9, 1.008 + 0.075 * Math.sin(v * Math.PI / 2) * Math.cos(a * 2)); p.y -= v * 0.004; return p }), opaca)
  // Cresta colorata e prese d'aria che seguono la curva
  b.metti(foglio(30, 4, (u, v) => { const t = u * 2 - 1, a = t < 0 ? 0 : Math.PI, q = Math.abs(t) * (t < 0 ? 0.62 : 0.8), p = sulGuscio(a, q, 1.012); p.x += (v - 0.5) * 0.024; return p }), tinta)
  // fessure: il fondo scuro e il labbro in rilievo attorno, non un adesivo
  for (const s of [-1, 1]) for (const [a, v, l] of [[0.5, 0.43, 0.1], [1.12, 0.37, 0.09], [2.5, 0.43, 0.08]]) {
    const q = (u, t, f) => sulGuscio(s * (a + u * 0.09 + (t - 0.5) * l * (0.35 + 0.65 * Math.sin(Math.PI * u) ** 0.5)), v - 0.11 + u * 0.22, f)
    b.metti(foglio(10, 3, (u, t) => q(u, t, 1.006 - 0.004 * Math.sin(Math.PI * t))), buio)
    const orlo = []; for (let i = 0; i <= 8; i++) orlo.push(q(i / 8, 0, 1.012)); for (let i = 8; i >= 0; i--) orlo.push(q(i / 8, 1, 1.012))
    b.metti(tubo(orlo, 0.0022, true, 24), calotta)
  }
  // Imbottitura morbida sulle orecchie e sottogola
  for (const s of [-1, 1]) {
    b.metti(foglio(12, 8, (u, v) => sulGuscio(s * (1.2 + u * 0.98), 0.99 - (0.06 + 0.22 * Math.sin(Math.PI * u) ** 0.6) * (1 - v), 1.02 + 0.035 * Math.sin(Math.PI * u) * Math.sin(Math.PI * v))), M.nero)
    // sottogola: un nastro piatto che segue la mandibola fin sotto il mento, con la fibbia di lato
    const sotto = new THREE.CatmullRomCurve3([[0.1, -0.074, 0.002], [0.0765, -0.1, -0.012], [0.0665, -0.135, -0.026], [0.05, -0.172, -0.038], [0, -0.19, -0.044]].map(([x, y, z]) => new THREE.Vector3(s * x, y, z)))
    b.metti(foglio(16, 1, (u, v) => { const p = sotto.getPoint(u); p.z += (v - 0.5) * 0.016; return p }), elastico)
    if (s > 0) b.metti(scatola(0.007, 0.026, 0.019, 0.003), M.attacco, 0.0725, -0.118, -0.019, 0, 0, -0.3)
  }
  // Mascherina: lente a specchio bombata, telaio, spugna e fascia elastica attorno al casco
  const occhi = (u, v, f) => { // u,v in 0..1
    const a = (u - 0.5) * 2.2, naso = Math.exp(-((a / 0.2) ** 2)), lati = 1 - 0.28 * (Math.abs(a) / 1.1) ** 4
    const alto = -0.008 - 0.004 * (a / 1.1) ** 2, basso = alto - 0.056 * lati + 0.02 * naso
    const y = alto + (basso - alto) * v
    return new THREE.Vector3(0.107 * f * Math.sin(a), y, -0.124 * f * Math.cos(a) - 0.004 * Math.sin(v * Math.PI) * Math.cos(a))
  }
  b.metti(foglio(40, 8, (u, v) => occhi(u, v, 1.1)), lente)
  const contorno = []; for (let i = 0; i <= 24; i++) contorno.push(occhi(i / 24, 0, 1.105)); for (let i = 24; i >= 0; i--) contorno.push(occhi(i / 24, 1, 1.105))
  b.metti(tubo(contorno, 0.0052, true, 96), tinta)
  const spugna = []; for (let i = 0; i <= 24; i++) spugna.push(occhi(i / 24, -0.02, 1.055)); for (let i = 24; i >= 0; i--) spugna.push(occhi(i / 24, 1.02, 1.055))
  b.metti(tubo(spugna, 0.0062, true, 72), M.nero)
  b.metti(foglio(40, 2, (u, v) => occhi(u, v * 0.16 - 0.14, 1.06)), M.nero)
  // rotella di regolazione sulla nuca
  { const p = sulGuscio(Math.PI, 0.93, 1.035); b.metti(new THREE.CylinderGeometry(0.017, 0.019, 0.012, 12), M.attacco, p.x, p.y, p.z, Math.PI / 2); b.metti(new THREE.CylinderGeometry(0.0075, 0.0085, 0.004, 10), tinta, p.x, p.y, p.z + 0.0075, Math.PI / 2) }
  for (const s of [-1, 1]) {
    const nastro = (dy, f) => Array.from({ length: 14 }, (_, k) => { const a = s * (1.08 + k / 13 * (Math.PI - 1.08)), y = -0.032 + dy, ph = Math.acos(Math.sign(y) * Math.abs(y / RY) ** (1 / 0.86)), q = 1 - 0.1 * liscia(1.6, 2.4, ph), nuca = 1 + 0.055 * Math.max(0, -Math.cos(a)) * Math.sin(ph); return new THREE.Vector3(RX * f * Math.sin(ph) * Math.sin(a) * q, y, -RZ * f * Math.sin(ph) * Math.cos(a) * q * nuca) })
    b.metti(foglio(13, 4, (u, v) => { const k = Math.round(u * 13); return nastro(-0.022 + v * 0.044, 1.048)[k] }), elastico)
    b.metti(foglio(13, 1, (u, v) => { const k = Math.round(u * 13); return nastro(-0.008 + v * 0.016, 1.057)[k] }), tinta)
    // il braccetto che tiene la fascia al telaio, e il passante per regolarla
    b.metti(scatola(0.007, 0.04, 0.026, 0.0035), M.attacco, s * 0.1135, -0.034, -0.064, 0, s * 0.47); b.metti(scatola(0.004, 0.018, 0.012, 0.0018), tinta, s * 0.117, -0.034, -0.066, 0, s * 0.47)
    { const p = nastro(0, 1.062)[8]; b.metti(scatola(0.006, 0.05, 0.02, 0.0028), M.attacco, p.x, p.y, p.z, 0, -s * (1.08 + 8 / 13 * (Math.PI - 1.08)) + Math.PI / 2) }
  }
  return b.monta(new THREE.Group())
}
