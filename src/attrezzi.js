// Sci, attacchi, scarponi e bastoni modellati pezzo per pezzo, come quelli veri.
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
  M.neve = { value: 0 }; M.neveGiu = { value: 0 }
  for (const k of ['scafo', 'gambale', 'nero']) innevabile(M[k], M.neveGiu)
  return M
}

/** Gli scarponi modellati in Blender (strumenti/scarpone.py): una maglia per materiale, destro e sinistro. */
const SCARPONI = {}
async function scarpone(lato) {
  const base = `${import.meta.env.BASE_URL}attrezzi/scarpone_${lato}`
  const [parti, b] = await Promise.all([fetch(base + '.json').then((r) => r.json()), fetch(base + '.bin').then((r) => r.arrayBuffer())])
  let o = 0; const leggi = (T, k) => { const a = new T(b, o, k); o += Math.ceil(a.byteLength / 4) * 4; return a }
  SCARPONI[lato] = parti.map(({ m, v, i }) => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(leggi(Float32Array, v * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(leggi(Float32Array, v * 3), 3))
    g.setIndex(new THREE.BufferAttribute(leggi(Uint16Array, i), 1)); return { m, g }
  })
}
export const attrezziPronti = Promise.all(['d', 's'].map(scarpone))

export const SNODO = new THREE.Vector3(0, 0.186, 0.048)
/** Scarpone e attacco. Origine sotto il piede, sulla neve; la punta guarda −z.
 *  L'attacco (userData.attacco) è un gruppo a parte: nelle cadute lo sci si sgancia e lo porta con sé. */
export function piede(M, lato) {
  const G = new THREE.Group()
  // il gambale ruota attorno allo snodo, come in uno scarpone vero
  const gambale = new THREE.Group(), dentro = new THREE.Group(), attacco = G.userData.attacco = new THREE.Group(); gambale.position.copy(SNODO); dentro.position.copy(SNODO).negate(); gambale.add(dentro); G.add(gambale); G.userData.gambale = gambale
  attrezziPronti.then(() => {
    const metti = (g, mat, dove) => { const o = new THREE.Mesh(g, mat); o.castShadow = o.receiveShadow = true; dove.add(o) }, verniciati = []
    for (const { m, g } of SCARPONI[lato > 0 ? 'd' : 's']) {
      const nome = m.replace(/^[ca]_/, '')
      if (m.startsWith('a_') && nome !== 'metallo') verniciati.push(tinto(g.clone(), M[nome].color)) // i pezzi verniciati dell'attacco: una maglia sola
      else metti(g, M[nome], m.startsWith('c_') ? dentro : m.startsWith('a_') ? attacco : G)
    }
    M.fuso ??= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, metalness: 0.1 })
    if (verniciati.length) metti(mergeGeometries(verniciati), M.fuso, attacco)
  })
  return G
}

/** Bastone: impugnatura sagomata, asta che si assottiglia, rotella a raggi e puntale. Origine nel pugno, punta verso −y. */
export function bastone(M, asta) {
  const b = new Banco(), giro = (p, lati = 14) => new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), lati)
  // asta: più grossa in mano, fine in fondo
  b.metti(giro([[0.0048, -1.055], [0.0062, -0.86], [0.0098, -0.26], [0.0102, 0]], 10), asta)
  // impugnatura: svaso in basso, tre scanalature per le dita, testa larga col naso all'indietro
  b.metti(giro([[0.0105, -0.084], [0.0165, -0.074], [0.0135, -0.056], [0.0162, -0.04], [0.0143, -0.026], [0.0172, -0.01], [0.0153, 0.004], [0.0178, 0.022], [0.0165, 0.042], [0.0185, 0.062], [0.022, 0.076], [0.021, 0.086], [0, 0.092]]), M.nero)
  b.metti(scatola(0.02, 0.022, 0.03, 0.008), M.nero, 0, 0.078, 0.016)
  b.metti(scatola(0.014, 0.007, 0.022, 0.003), M.acceso, 0, 0.091, 0.012)
  b.metti(new THREE.TorusGeometry(0.0176, 0.0024, 6, 20), M.acceso, 0, 0.056, 0, Math.PI / 2)
  // fasce sull'asta
  for (const [y, h] of [[-0.135, 0.05], [-0.2, 0.012], [-0.225, 0.006]]) b.metti(new THREE.CylinderGeometry(0.0108, 0.0106, h, 10, 1, true), M.nero, 0, y)
  b.metti(new THREE.CylinderGeometry(0.0085, 0.008, 0.07, 10, 1, true), M.acceso, 0, -0.62)
  // rotella: mozzo, corona e sei raggi
  b.metti(giro([[0.006, -1.028], [0.013, -1.012], [0.015, -0.998], [0.008, -0.975], [0.0062, -0.96]], 10), M.nero)
  b.metti(new THREE.TorusGeometry(0.044, 0.0052, 6, 24), M.nero, 0, -1.004, 0, Math.PI / 2)
  for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; b.metti(scatola(0.036, 0.0045, 0.009, 0.0018), M.nero, Math.cos(a) * 0.027, -1.002, Math.sin(a) * 0.027, 0, -a) }
  b.metti(giro([[0, -1.113], [0.0022, -1.092], [0.005, -1.075], [0.0064, -1.055], [0.0052, -1.045]], 8), M.metallo)
  return b.monta(new THREE.Group())
}

/** Un dito di guanto: tubo lungo i punti, con le falangi imbottite e strette alle nocche, polpastrello tondo.
 *  nocche: indici dei punti dove si piega. L'attributo cuci porta al colore dove sta ogni cucitura: (tipo, falange, fianco). */
function dito(punti, r0, r1, nocche = [], n = 16, lati = 10) {
  const c = new THREE.CatmullRomCurve3(punti.map((p) => new THREE.Vector3(...p)), false, 'centripetal'), f = c.computeFrenetFrames(n, false), pos = [], idx = [], cuci = []
  const lunghe = c.getLengths((punti.length - 1) * 20), giunte = nocche.map((k) => lunghe[k * 20] / lunghe.at(-1))
  for (let i = 0; i <= n + 3; i++) {
    const t = Math.min(1, i / n), k = Math.max(0, i - n) / 3, j0 = Math.min(i, n), p = c.getPointAt(t), tg = c.getTangentAt(t); let segno = t, stretta = 0
    if (giunte.length) { const q = [0, ...giunte, 1], h = Math.min(q.length - 2, q.findIndex((x, z) => t <= q[z + 1])); segno = h + (t - q[h]) / (q[h + 1] - q[h]); for (const g of giunte) stretta += Math.exp(-(((t - g) / 0.05) ** 2)) }
    const r = (r0 + (r1 - r0) * t) * Math.cos(k * Math.PI / 2 * 0.98) * (giunte.length ? 1.05 - 0.13 * stretta : 1)
    p.addScaledVector(tg, r1 * Math.sin(k * Math.PI / 2))
    for (let j = 0; j <= lati; j++) {
      const a = j / lati * Math.PI * 2, d = f.normals[j0].clone().multiplyScalar(Math.cos(a)).addScaledVector(f.binormals[j0], Math.sin(a)); pos.push(p.x + d.x * r, p.y + d.y * r, p.z + d.z * r)
      cuci.push(giunte.length ? (d.x * p.x + d.z * p.z < -0.3 * Math.hypot(p.x, p.z) ? 2.5 : 2) : 0, segno, d.y)
    }
  }
  for (let i = 0; i < n + 3; i++) for (let j = 0; j < lati; j++) { const q = i * (lati + 1) + j, w = q + lati + 1; idx.push(q, q + 1, w, w, q + 1, w + 1) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals()
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setAttribute('cuci', new THREE.Float32BufferAttribute(cuci, 3)); return g
}
/** Specchia una geometria (per la mano sinistra) senza rovesciarne le facce. */
function specchiata(g) {
  g = g.index ? g.toNonIndexed() : g; g.scale(-1, 1, 1)
  for (const a of Object.values(g.attributes)) for (let i = 0; i < a.count; i += 3) for (let k = 0; k < a.itemSize; k++) { const t = a.getComponent(i + 1, k); a.setComponent(i + 1, k, a.getComponent(i + 2, k)); a.setComponent(i + 2, k, t) }
  return g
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
  mat.onBeforeCompile = (q) => {
    q.uniforms.uNeveQ = quanta
    q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPz;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPz=position;')
    q.fragmentShader = q.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vPz; uniform float uNeveQ;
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
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.9,.96)*(.88+.2*(n-.3)),neveQ*.94); roughnessFactor=mix(roughnessFactor,.95,neveQ); }`)
      
      .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>
#ifdef USE_CLEARCOAT
material.clearcoat*=1.-neveQ;
#endif`)
    prima?.(q)
  }
  const chiave = prima ? 'neve-' + prima.name : 'neve'; mat.customProgramCacheKey = () => chiave; return mat
}

/** Le cuciture del guanto: teli, impunture, pieghe alle nocche, palmo in pelle. Tutto disegnato, nessun triangolo in più. */
function cucito(q) {
  q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 cuci; varying vec3 vCu;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCu=cuci;')
  q.fragmentShader = q.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vCu;
float filoG(float d,float w){ float f=fwidth(d)+1e-6; return 1.-smoothstep(w-f,w+f,abs(d)); }`)
    .replace('#include <color_fragment>', `#include <color_fragment>
float rilG=0., pelle=0.; vec3 baseG=diffuseColor.rgb;
{ float c=vCu.x, u=vCu.y, v=vCu.z, scuro=0., punti=0.;
  if(c>1.9 && c<2.6){ // dita: due cuciture lungo il dorso, piega a ogni nocca, polpastrello e interno in pelle
    pelle=max(smoothstep(2.2,2.3,c),smoothstep(3.42,3.5,u));
    float g=abs(u-floor(u+.5)); if(u<.5) g=1.; rilG-=.0011*exp(-g*g*160.); scuro+=.5*exp(-g*g*420.);
    float lat=abs(abs(v)-.62); scuro+=.45*filoG(lat,.035)*(1.-pelle); rilG-=.0005*(1.-smoothstep(0.,.12,lat)); punti=filoG(abs(v)-.5,.035)*step(.4,fract(u*7.))*(1.-pelle);
  } else if(c>.9 && c<1.1){ // dorso: telo imbottito, banda di colore, impunture
    float b=abs(u-.004-.12*(v-.03)); float banda=filoG(b,.0042)*step(.022,v)*step(v,.07); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.12,.012),banda);
    scuro+=.5*filoG(abs(b-.016),.0008)+.5*filoG(v-.018,.0009); rilG-=.0008*(1.-smoothstep(0.,.004,abs(b-.016)))+.0008*(1.-smoothstep(0.,.004,abs(v-.018)));
    punti=filoG(b-.0182,.0005)*step(.4,fract(v*230.));
  } else if(c>1.1 && c<1.6) pelle=1.; // palmo
  else if(c>2.9 && c<3.1){ // manicotto: quattro teli, doppia impuntura sull'orlo, bordo interno
    float a=abs(fract(u*4.)-.5)/4.; scuro+=.5*filoG(a,.0018)+.5*filoG(v-.03,.0008)+.4*filoG(v-.074,.0007); rilG-=.0009*(1.-smoothstep(0.,.01,a))+.0007*(1.-smoothstep(0.,.004,abs(v-.074)));
    rilG+=.0014*sin(v*300.+3.*sin(u*31.))*(smoothstep(.03,.045,v)-smoothstep(.062,.074,v)); // la stoffa si arriccia sopra il polso
    punti=max(filoG(v-.0765,.0005),filoG(v-.0275,.0005))*step(.4,fract(u*62.));
  }
  diffuseColor.rgb=mix(diffuseColor.rgb,baseG*.55+vec3(.02,.022,.026),pelle);
  diffuseColor.rgb*=1.-min(.75,scuro); diffuseColor.rgb=mix(diffuseColor.rgb,baseG*2.4+.09,punti*.75*(1.-smoothstep(.0006,.0022,fwidth(vPz.x)+fwidth(vPz.y)+fwidth(vPz.z))));
  #ifndef LEGGERA
  vec3 tr=vPz*vec3(760.); float fu=1.-smoothstep(.5,1.6,fwidth(tr.x)+fwidth(tr.y)+fwidth(tr.z)); diffuseColor.rgb*=1.+.13*fu*(1.-pelle)*(sin(tr.x+tr.z)*sin(tr.y)); rilG+=.0002*pelle*fu*nubeN(vPz*900.);
  #endif
}`)
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(.84,.5,pelle);')
    .replace('#include <normal_fragment_maps>', `{ vec3 pX=dFdx(-vViewPosition),pY=dFdy(-vViewPosition),r1=cross(pY,normal),r2=cross(normal,pX); float D=dot(pX,r1)*faceDirection;
      normal=normalize(abs(D)*normal-sign(D)*(dFdx(rilG)*r1+dFdy(rilG)*r2)); }
#include <normal_fragment_maps>`)
    .replace('#include <opaque_fragment>', `{ float cielo=dot(normal,vec3(viewMatrix[1].x,viewMatrix[1].y,viewMatrix[1].z)), vis=max(0.,dot(normal,normalize(vViewPosition)));
      outgoingLight*=(.75+.6*smoothstep(-.6,.7,cielo))*mix(.55,1.1,smoothstep(.05,.8,vis)); outgoingLight+=diffuseColor.rgb*(.12+.24*vis)+(diffuseColor.rgb*.6+.035)*vec3(.45,.64,1.)*pow(1.-vis,3.)*smoothstep(-.3,.6,cielo); }
#include <opaque_fragment>`)
}

/** Guanto da sci chiuso sull'impugnatura, in due pezzi: la mano e il manicotto sul polso.
 *  Mano: origine nel pugno, y lungo il bastone, −z avanti (nocche), +x il dorso della destra (lato = −1: sinistra).
 *  Polso: origine nel polso, +z verso il gomito. */
export function guanto(tessuto, M, lato) {
  const palmo = new THREE.MeshStandardMaterial({ color: 0x2b2f36, roughness: 0.82 })
  const a = new Banco(), b = new Banco()
  // tutto il guanto usa un materiale solo (quello che si accende quando le mani sono da correggere): i colori stanno sui vertici
  const fondo = tessuto.userData.colore ??= tessuto.color.getHex(); tessuto.color.set(0xffffff); tessuto.vertexColors = true; innevabile(tessuto, M.neve, cucito)
  const metti = (banco, g, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    if (!g.attributes.cuci) g.setAttribute('cuci', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3))
    g = g.index ? g.toNonIndexed() : g
    g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)))
    banco.metti(tinto(lato < 0 ? specchiata(g) : g, mat === tessuto ? fondo : mat.color), tessuto)
  }
  const segna = (g, f) => { const p = g.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) c.set(f(p.getX(i), p.getY(i), p.getZ(i), i), i * 3); g.setAttribute('cuci', new THREE.BufferAttribute(c, 3)); return g }
  // dorso e palmo: dal polso alle nocche, di fianco all'impugnatura; in fondo le quattro nocche fanno onda
  const quote = [0.0335, 0.0105, -0.0125, -0.0345]
  const sez = [[0.09, 0.012, 0.002, 0.023, 0.031], [0.07, 0.018, 0.003, 0.0245, 0.037], [0.048, 0.024, 0.002, 0.0235, 0.0455], [0.026, 0.027, 0, 0.0215, 0.05], [0.008, 0.028, -0.001, 0.0195, 0.0495], [-0.005, 0.0265, -0.001, 0.0165, 0.047], [-0.014, 0.024, -0.001, 0.009, 0.041]].reverse() // z crescente (se no il guscio è rovescio): z, x, y, spessore, altezza
  metti(a, segna(guscio(sez.length, 22, (i, c, s) => { const y = sez[i][2] + s * sez[i][4], onda = c > 0.2 ? 0.0034 * Math.max(0, 4 - i) / 4 * Math.cos((y - quote[0]) / 0.0227 * Math.PI * 2) : 0; return [sez[i][1] + c * sez[i][3] + onda, y, sez[i][0]] }), (x, y, z) => [x > 0.022 ? 1 : 1.35, y, z]), tessuto)
  // le quattro dita: tre falangi ciascuna, piegate a spigolo attorno all'impugnatura
  const grosse = [0.0119, 0.0124, 0.0119, 0.0106]
  quote.forEach((y, k) => {
    const g = grosse[k], q = [1, 1.05, 1, 0.9][k], giu = [0.001, 0, -0.0005, -0.001][k]
    metti(a, dito([[0.0345, y, 0.012], [0.0365, y, -0.011 * q], [0.0235, y + giu, -0.0265 * q], [0.0085, y + giu * 2, -0.0365 * q], [-0.0095, y + giu * 2, -0.0325 * q], [-0.0255, y + giu * 3, -0.0215 * q], [-0.0295, y + giu * 3, -0.006], [-0.0235, y + giu * 3, 0.009]], g, g * 0.88, [1, 3, 5], 18, 10), tessuto)
  })
  // pollice: passa sopra l'indice e chiude la presa dalla parte di dentro
  metti(a, dito([[0.012, 0.024, 0.066], [0, 0.038, 0.048], [-0.013, 0.0455, 0.029], [-0.0255, 0.0435, 0.009], [-0.0285, 0.038, -0.009], [-0.0215, 0.031, -0.027]], 0.0165, 0.0112, [2, 4], 14, 10), tessuto)
  metti(a, segna(new THREE.SphereGeometry(0.022, 12, 8).scale(0.8, 1.35, 1.5), () => [1.35, 0, 0]), tessuto, 0.002, 0.002, 0.05)
  // protezione sagomata sulle nocche: una placca morbida con quattro gobbe
  const placca = new THREE.PlaneGeometry(1, 1, 20, 5), pp = placca.attributes.position
  for (let i = 0; i < pp.count; i++) {
    const u = pp.getX(i) * 2, v = pp.getY(i) * 2, y = -0.001 - u * 0.044, orlo = Math.max(0, 1 - Math.max(Math.abs(u) ** 6, Math.abs(v) ** 4)), gobba = 0.5 + 0.5 * Math.cos((y - quote[0]) / 0.0227 * Math.PI * 2)
    pp.setXYZ(i, 0.0425 + 0.0085 * orlo ** 0.5 * (0.62 + 0.38 * gobba) - 0.004 * u * u - (v < 0 ? 0.0055 * v * v : 0), y, v * 0.0125 * (1 - 0.25 * u * u) - 0.004)
  }
  placca.computeVertexNormals(); if (placca.attributes.normal.getX(63) < 0) { const ix = placca.index.array; for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; placca.computeVertexNormals() }
  metti(a, placca, palmo)
  // il laccetto del bastone: esce dalla cima dell'impugnatura e gira dietro il polso
  const laccio = new THREE.CatmullRomCurve3([[0, 0.07, 0.008], [0.024, 0.066, 0.036], [0.036, 0.036, 0.066], [0.012, -0.004, 0.084], [-0.028, 0.014, 0.07], [-0.018, 0.056, 0.038]].map((p) => new THREE.Vector3(...p)), true)
  metti(a, new THREE.TubeGeometry(laccio, 30, 0.0034, 4, true), M.nero)
  // manicotto lungo sopra il polsino della giacca: stretto al polso, poi largo, con cinghia, orlo rigirato e fibbia
  const polsi = [[-0.014, 0.03, 0.04], [0.004, 0.036, 0.044], [0.014, 0.0385, 0.0455], [0.024, 0.041, 0.047], [0.036, 0.051, 0.055], [0.054, 0.0575, 0.0605], [0.074, 0.0605, 0.0625], [0.092, 0.0605, 0.0625], [0.098, 0.058, 0.06], [0.09, 0.047, 0.049]], LP = 26
  metti(b, segna(guscio(polsi.length, LP, (i, c, s) => [Math.sign(c) * Math.abs(c) ** 1.16 * polsi[i][1], Math.sign(s) * Math.abs(s) ** 1.16 * polsi[i][2], polsi[i][0]]), (x, y, z, i) => [3, i < polsi.length * (LP + 1) ? i % (LP + 1) / LP : 0, z]), tessuto)
  const anello = (z, rx, ry, r, mat, n = 26) => metti(b, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 12 }, (_, i) => new THREE.Vector3(Math.cos(i / 12 * 6.2832) * rx, Math.sin(i / 12 * 6.2832) * ry, z)), true), n, r, 4, true), mat)
  anello(0.014, 0.0385, 0.0455, 0.0045, palmo); anello(0.019, 0.0395, 0.046, 0.0045, palmo); anello(0.097, 0.0585, 0.0605, 0.0036, palmo)
  metti(b, scatola(0.007, 0.034, 0.017, 0.003), M.nero, 0.0425, 0.002, 0.0165); metti(b, scatola(0.006, 0.016, 0.0105, 0.0025), M.acceso, 0.0455, -0.003, 0.0165)
  return { mano: a.monta(new THREE.Group()), polso: b.monta(new THREE.Group()) }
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
