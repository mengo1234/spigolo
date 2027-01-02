// Come si disegnano gli animali: tutti quelli di una specie e di un livello in una chiamata sola. Le ossa di ognuno stanno in una riga
// di una tabella (una texture di numeri), la scheda grafica piega la maglia da sola. Da vicino il pelo è vero volume: la stessa maglia
// ripetuta in gusci sempre più larghi, pettinati nel verso del pelo, con le ciocche che finiscono ad altezze diverse.
import * as THREE from 'three'
import { N_OSSA, Ossatura, limita } from './animali-corpo.js'
import { OssaturaAli } from './animali-volo.js'
import { modellaMuso } from './animali-musi.js'
import { legaCranio, dettagliVicini } from './animali-dettagli.js'
import { CASELLE, COLORE, DA, FRAMMENTO, VERTICE } from './animali-ferite.js'

const RIGHE = 80, LARGO = N_OSSA * 3 + CASELLE // le ossa, poi le ferite
/** Fin dove e quanti: i livelli di qualità cambiano questi numeri. */
export const QUANTI = { gusci: 14, pelo: 13, pelosi: 4, ciuffi: 4600, fitti: 1, fitto: 7, vicini: 42, medi: 130, lontani: 700, ombre: 60 }

let ciocche = null
/** R: quanto è lunga la ciocca; G: chiaro o scuro; B: rumore largo; A: ciuffi grossi, a onde. Si ripete senza cuciture. */
export function tramaPelo(n = 512) {
  if (ciocche) return ciocche
  const d = new Uint8Array(n * n * 4), a = new Float32Array(n * n), t = new Float32Array(n * n), g = new Float32Array(n * n); let seme = 7; const caso = () => { seme = (seme * 16807) % 2147483647; return seme / 2147483647 }
  const semina = (quanti, r0, r1, h0, h1, dove, tinta) => { for (let k = 0; k < quanti; k++) {
    const x = caso() * n, y = caso() * n, r = r0 + (r1 - r0) * caso(), h = h0 + (h1 - h0) * Math.pow(caso(), 0.7), c = caso(), m = Math.ceil(r) + 1
    for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) { const e = Math.hypot(Math.floor(x) + i + 0.5 - x, Math.floor(y) + j + 0.5 - y) / r; if (e >= 1) continue; const v = h * (1 - Math.pow(e, 1.6) * 0.92), q = ((Math.floor(y) + j + n) % n) * n + ((Math.floor(x) + i + n) % n); if (v > dove[q]) { dove[q] = v; if (tinta) tinta[q] = c } }
  } }
  semina(30000, 1.3, 2.2, 0.22, 0.58, a, t) // il sottopelo, fitto e corto
  semina(9500, 1.5, 2.9, 0.55, 1.0, a, t) // i peli lunghi, che escono
  semina(700, 14, 34, 0.35, 1.0, g, null) // i ciuffi
  for (let q = 0; q < n * n; q++) { d[q * 4] = a[q] * 255; d[q * 4 + 1] = t[q] * 255; d[q * 4 + 2] = 128 + 60 * Math.sin((q % n) / n * 12.566) * Math.cos(Math.floor(q / n) / n * 12.566); d[q * 4 + 3] = g[q] * 255 }
  const x = new THREE.DataTexture(d, n, n); x.wrapS = x.wrapT = THREE.RepeatWrapping; x.magFilter = THREE.LinearFilter; x.minFilter = THREE.LinearMipmapLinearFilter; x.generateMipmaps = true; x.anisotropy = 4; x.needsUpdate = true
  return (ciocche = x)
}

let penne = null
/** Quattro ciuffi di peli visti di piatto, appuntiti: A copertura, R chiaro o scuro di ogni pelo, G quanto è lungo quel pelo. */
function tramaCiuffi(L = 128) {
  if (penne) return penne
  const W = L * 4, d = new Uint8Array(W * L * 4); let seme = 11; const caso = () => { seme = (seme * 16807) % 2147483647; return seme / 2147483647 }
  for (let v = 0; v < 4; v++) for (let k = 0; k < 46; k++) {
    const x0 = 0.5 + (caso() - 0.5) * 0.62, lungo = 0.45 + 0.55 * Math.pow(caso(), 0.6), fuori = (x0 - 0.5) * 0.45 + (caso() - 0.5) * 0.30, curva = (caso() - 0.5) * 0.22, w = 0.010 + 0.014 * caso(), c = caso()
    for (let j = 0; j < L; j++) { const t = (j + 0.5) / L / lungo; if (t > 1) break; const x = x0 + fuori * t * t + curva * Math.sin(t * 3) * t - (x0 - 0.5) * 0.55 * t * t, r = w * (1 - Math.pow(t, 2.2) * 0.85) * L
      for (let i = Math.max(0, Math.floor(x * L - r - 1)); i <= Math.min(L - 1, Math.ceil(x * L + r + 1)); i++) { const e = 1 - Math.abs(i + 0.5 - x * L) / (r + 0.35); if (e <= 0) continue; const q = (j * W + v * L + i) * 4, al = Math.min(1, e * 1.6) * 255; if (al > d[q + 3]) { d[q] = c * 255; d[q + 1] = lungo * 255; d[q + 3] = al } } }
  }
  const x = new THREE.DataTexture(d, W, L); x.magFilter = THREE.LinearFilter; x.minFilter = THREE.LinearMipmapLinearFilter; x.generateMipmaps = true; x.anisotropy = 4; x.needsUpdate = true
  return (penne = x)
}
/** I ciuffi di pelo lungo: nastri seminati sulla pelle dove il pelo è lungo. Si calcolano qui, all'arrivo: non pesano sullo scaricamento. */
function semina(F, quanti) {
  const A = F.attributi, I = F.indici[0].array, P = A.position.array, pelo = A.pelo.array, nt = I.length / 3, somma = new Float32Array(nt), k = F.scala / 65535; let tot = 0, seme = 5; const caso = () => { seme = (seme * 16807) % 2147483647; return seme / 2147483647 }
  for (let t = 0; t < nt; t++) {
    const a = I[t * 3], b = I[t * 3 + 1], c = I[t * 3 + 2], l = (pelo[a * 4] + pelo[b * 4] + pelo[c * 4]) / 765, m = pelo[a * 4 + 1]; let ar = 0
    if ((m === 0 || m === 100) && l > 0.12) { const ux = P[b * 3] - P[a * 3], uy = P[b * 3 + 1] - P[a * 3 + 1], uz = P[b * 3 + 2] - P[a * 3 + 2], vx = P[c * 3] - P[a * 3], vy = P[c * 3 + 1] - P[a * 3 + 1], vz = P[c * 3 + 2] - P[a * 3 + 2]; ar = Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) * k * k * Math.max(0.02, l - 0.18) / Math.max(l, 0.3) * (m ? 30 : 1) }
    tot += ar; somma[t] = tot
  }
  if (!(tot > 0)) return null
  const n = quanti, g = {}, tipi = { position: [Uint16Array, 3, true], normal: [Int8Array, 4, true], verso: [Int8Array, 4, true], pelo: [Uint8Array, 4, true], uv: [Uint16Array, 2, true], osso: [Uint8Array, 4, false], peso: [Uint8Array, 4, true] }, fonte = { position: P, normal: A.normal.data.array, verso: A.verso.data.array, pelo, uv: A.uv.array, osso: A.osso.array, peso: A.peso.array }
  for (const [q, [T, w]] of Object.entries(tipi)) g[q] = new T(n * 8 * w)
  const nastro = new Float32Array(n * 8 * 4), idx = new Uint16Array(n * 18); let t = 0
  for (let i = 0; i < n; i++) {
    const cerca = (i + caso()) / n * tot; while (t < nt - 1 && somma[t] < cerca) t++
    const a = I[t * 3], b = I[t * 3 + 1], c = I[t * 3 + 2]; let u = caso(), v = caso(); if (u + v > 1) { u = 1 - u; v = 1 - v } const w = 1 - u - v, vicino = w > u ? (w > v ? a : c) : u > v ? b : c, r = caso(), va = Math.floor(caso() * 4), rr = caso()
    let lunghezza = pelo[a * 4] * w + pelo[b * 4] * u + pelo[c * 4] * v
    if (F.nome === 'volpe') {
      // Radice in metri sul modello a riposo. Sfuma fra la gorgiera
      // e il muso senza accorciare i baffi o i ciuffi della coda.
      const y = F.da[1] + k * (P[a*3+1]*w + P[b*3+1]*u + P[c*3+1]*v)
      const z = F.da[2] + k * (P[a*3+2]*w + P[b*3+2]*u + P[c*3+2]*v)
      const { smoothstep } = THREE.MathUtils
      const gola = smoothstep(z,.17,.225) * (1-smoothstep(z,.28,.33)) *
        smoothstep(y,.21,.26) * (1-smoothstep(y,.35,.39))
      lunghezza *= 1 - .4*gola
    }
    for (let j = 0; j < 8; j++) { const o = i * 8 + j
      for (const q of ['position', 'normal', 'verso', 'uv']) { const W = tipi[q][1], f = fonte[q], da = q === 'normal' || q === 'verso' ? 4 : W; for (let e = 0; e < W; e++) g[q][o * W + e] = f[a * da + e] * w + f[b * da + e] * u + f[c * da + e] * v }
      for (const q of ['osso', 'peso']) for (let e = 0; e < 4; e++) g[q][o * 4 + e] = fonte[q][vicino * 4 + e]
      g.pelo[o * 4] = lunghezza
      nastro[o * 4] = (j >> 1) / 3; nastro[o * 4 + 1] = j & 1 ? 1 : -1; nastro[o * 4 + 2] = r; nastro[o * 4 + 3] = va + 0.999 * rr }
    for (let j = 0; j < 3; j++) { const o = i * 8 + j * 2; idx.set([o, o + 1, o + 2, o + 1, o + 3, o + 2], i * 18 + j * 6) }
  }
  const out = {}; for (const [q, [, w, norm]] of Object.entries(tipi)) { out[q] = new THREE.BufferAttribute(g[q], w, norm); if (q === 'osso') out[q].gpuType = THREE.IntType }
  out.nastro = new THREE.BufferAttribute(nastro, 4); return { attributi: out, indici: new THREE.BufferAttribute(idx, 1) }
}

export async function scaricaAnimale(nome, base = `${import.meta.env.BASE_URL}animali/`) {
  const [b, mappa] = await Promise.all([fetch(`${base}${nome}.dat`).then((r) => { if (!r.ok) throw new Error(`${nome}.dat ${r.status}`); return r.arrayBuffer() }), new THREE.TextureLoader().loadAsync(`${base}${nome}.webp`)])
  const p = new Uint8Array(b, 0, 2), g = p[0] === 0x1f && p[1] === 0x8b ? await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b // alcuni server decomprimono da soli
  const L = new DataView(g).getUint32(0, true), T = JSON.parse(new TextDecoder().decode(new Uint8Array(g, 4, L))); let o = 4 + L; const n = T.n
  const prendi = (Tipo, q) => { const a = new Tipo(g, o, q); o += (a.byteLength + 3) & ~3; return a }
  const A = { position: new THREE.BufferAttribute(prendi(Uint16Array, n * 3), 3, true), uv: new THREE.BufferAttribute(prendi(Uint16Array, n * 2), 2, true) }
  // normali e verso a tre byte: si allargano a quattro, come vogliono le schede grafiche
  const quattro = (a) => { const q = new Int8Array(n * 4); for (let i = 0; i < n; i++) { q[i * 4] = a[i * 3]; q[i * 4 + 1] = a[i * 3 + 1]; q[i * 4 + 2] = a[i * 3 + 2] } return q }
  const nor = quattro(prendi(Int8Array, n * 3)), ver = quattro(prendi(Int8Array, n * 3)), pelo = prendi(Uint8Array, n), mat = prendi(Uint8Array, n), pm = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { pm[i * 4] = pelo[i]; pm[i * 4 + 1] = mat[i] * 20 }
  const ib = new THREE.InterleavedBuffer(nor, 4), iv = new THREE.InterleavedBuffer(ver, 4)
  A.normal = new THREE.InterleavedBufferAttribute(ib, 3, 0, true); A.verso = new THREE.InterleavedBufferAttribute(iv, 3, 0, true); A.pelo = new THREE.BufferAttribute(pm, 4, true)
  A.osso = new THREE.BufferAttribute(prendi(Uint8Array, n * 4), 4, false); A.osso.gpuType = THREE.IntType; A.peso = new THREE.BufferAttribute(prendi(Uint8Array, n * 4), 4, true)
  if (!T.finito) { modellaMuso(T, A.position.array, nor, A.osso.array, A.peso.array, mat); legaCranio(T, A, mat) } // finito: escono già completi da strumenti/uccelli.py
  mappa.colorSpace = THREE.SRGBColorSpace; mappa.flipY = false; mappa.anisotropy = 4
  const F = { ...T, attributi: A, indici: T.lod.map((q) => new THREE.BufferAttribute(prendi(Uint16Array, q * 3), 1)), mappa }
  if (!T.finito) dettagliVicini(F, mat)
  return F
}

const PIEGA = /* glsl */`
  uniform highp sampler2D uOssa; uniform vec4 uScatola; uniform float uPelo;
  attribute vec3 verso; attribute vec4 pelo, peso; attribute uvec4 osso; attribute vec4 chi; // riga, guscio (0–1), tinta, ferito (0 o 1)
  varying vec4 vChi; varying vec2 vPelo;
  mat4x3 unOsso(uint i,int r){ int b=int(i); vec4 a=texelFetch(uOssa,ivec2(b*3,r),0), c=texelFetch(uOssa,ivec2(b*3+1,r),0), d=texelFetch(uOssa,ivec2(b*3+2,r),0); return mat4x3(a.x,c.x,d.x, a.y,c.y,d.y, a.z,c.z,d.z, a.w,c.w,d.w); }
  mat4x3 piega(){ int r=int(chi.x+.5); mat4x3 m=unOsso(osso.x,r)*peso.x; if(peso.y>0.) m+=unOsso(osso.y,r)*peso.y; if(peso.z>0.) m+=unOsso(osso.z,r)*peso.z; if(peso.w>0.) m+=unOsso(osso.w,r)*peso.w; return m; }`
/** Il pelo ha una maglia più larga della pelle: dove il corpo si piega la pelle fine sbucava a chiazze lisce. Sotto il pelo folto, e solo da vicino, sta un po' più in dentro (anche la sua ombra). */
const AFFONDA = 'transformed-=normalize(mat3(MP)*normal)*(1.-chi.y)*smoothstep(.22,.38,pelo.x)*min(pelo.x*uPelo,.030)*length(MP[1])*.5;'
const VARIE = 'varying vec3 vPett; varying vec4 vOcchio;'

/** I triangoli che hanno un po' di pelo: gli altri il guscio li butta comunque via, punto per punto. */
function soloPelo(F, lod) { const I = F.indici[lod].array, p = F.attributi.pelo.array, q = []; for (let i = 0; i < I.length; i += 3) if (p[I[i] * 4] > 2 || p[I[i + 1] * 4] > 2 || p[I[i + 2] * 4] > 2) q.push(I[i], I[i + 1], I[i + 2]); return new THREE.BufferAttribute(new Uint16Array(q), 1) }

export class Disegno {
  constructor(scena) {
    this.scena = scena; this.dati = new Float32Array(LARGO * RIGHE * 4); this.tex = new THREE.DataTexture(this.dati, LARGO, RIGHE, THREE.RGBAFormat, THREE.FloatType); this.tex.magFilter = this.tex.minFilter = THREE.NearestFilter; this.tex.needsUpdate = true
    this.radice = new THREE.Group(); this.radice.name = 'animali'; this.radice.userData.senzaPiede = true; scena.add(this.radice); this.specie = new Map(); this.righe = 0; this.accanto = new Float64Array(9).fill(1e9)
    this.U = { uOssa: { value: this.tex }, uCiocche: { value: tramaPelo() }, uBrilla: { value: 0 }, uVento: { value: new THREE.Vector4() } } // uBrilla: di notte gli occhi rimandano la luce
  }
  /** I materiali di una specie: pelle (col pelo solo dipinto) e gusci di pelo. */
  materiale(F, tipo) {
    const guscio = tipo === 'guscio', ciuffo = tipo === 'ciuffo'
    const m = new THREE.MeshStandardMaterial({ map: F.mappa, roughness: F.ruvido ?? 0.92, metalness: 0, envMapIntensity: 0.9 }), U = { ...this.U, uScatola: { value: new THREE.Vector4(...F.da, F.scala) }, uPelo: { value: F.pelo }, uIride: { value: new THREE.Color().setRGB(...(F.iride ?? [0.05, 0.02, 0.008])) }, uPupilla: { value: F.pupilla ?? 1 }, uTetto: { value: 0.030 * (F.pelo > 0.03 ? 1 : F.pelo / 0.03) }, uCiuffi: { value: tramaCiuffi() }, uBrina: { value: F.brina ?? 0.5 }, uFascia: { value: F.fascia ?? 0 }, uLucido: { value: F.lucido ?? 1 }, uRilievo: { value: F.rilievo ?? 0 }, uLustro: { value: new THREE.Vector3(...(F.lustro ?? [0, 0, 0])) }, uOpaco: { value: F.opaco ?? 0 } }
    if (ciuffo) m.side = THREE.DoubleSide
    // Il mantello ha già la sua brina. Le ossa mosse dalla texture sfuggono al controllo skinning di luce.js.
    m.userData.insieme = [1, 0, 0]
    // la trasparenza dei peli decide solo la copertura: se finisse nell'immagine, da lì si vedrebbe la pagina dietro al gioco (puntini chiari)
    if (guscio || ciuffo) { m.alphaToCoverage = true; m.alphaTest = 0.02; m.blending = THREE.CustomBlending; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.ZeroFactor; m.blendSrcAlpha = THREE.ZeroFactor; m.blendDstAlpha = THREE.OneFactor }
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, U)
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${PIEGA}\n${VARIE}\n${VERTICE.comune}\nuniform vec4 uVento; uniform float uBrilla, uTetto; ${ciuffo ? 'attribute vec4 nastro; varying vec4 vNastro;' : ''}`)
        .replace('#include <beginnormal_vertex>', `mat4x3 MP=piega(); vec3 pett=normalize(mat3(MP)*verso+vec3(0.,1e-4,0.)); vec3 objectNormal=normalize(mat3(MP)*normal);`)
        .replace('#include <begin_vertex>', `vec3 qui=position*uScatola.w+uScatola.xyz; ${guscio || ciuffo ? "" : "if(abs(pelo.y*12.75-5.)>.5) qui+=verso*pelo.z*.10*fract(chi.x)*(abs(pelo.y*12.75-4.)<.5?-1.:1.);"} vec3 transformed=MP*vec4(qui,1.); vChi=vec4(abs(pelo.y*12.75-5.)<.5?pelo.z:0.,chi.yzw); vPelo=vec2(pelo.x-pelo.w,pelo.y*12.75); vPett=normalMatrix*pett;
          { vec3 g=normalize(verso), l=normalize(cross(vec3(0.,1.,0.),g)+vec3(1e-4,0.,0.)); vOcchio=vec4(dot(normal,l),dot(normal,cross(g,l)),dot(normal,g),objectNormal.y); }
          if(uBrilla>0.&&vPelo.y>3.5&&vPelo.y<4.5) transformed+=objectNormal*uBrilla*clamp(-(modelViewMatrix*vec4(transformed,1.)).z-3.,0.,60.)*.0011;   // al buio, da lontano, restano due punti accesi
          ${VERTICE.corpo}
          ${guscio ? 'float hG=chi.y, lG=min(pelo.x*uPelo,uTetto)*length(MP[1]); vec3 vG=objectNormal*lG*hG*(1.-.40*hG)*.70+pett*lG*hG*(.35+.95*hG)-vec3(0.,.16*lG*hG*hG,0.)+uVento.xyz*lG*hG*hG*(.6+.4*sin(uVento.w+dot(transformed,vec3(9.,5.,7.)))); transformed+=vG+objectNormal*max(0.,lG*hG*.26-dot(vG,objectNormal)); /* dove il corpo si piega o è girato il pelo non affonda mai sotto la pelle: niente chiazze nude */' : ''}
          ${guscio || ciuffo ? '' : 'transformed+=(objectNormal*.42+pett*.36-vec3(0.,.10,0.))*pelo.x*uPelo*length(MP[1])*chi.y; ' + AFFONDA} // chi è troppo lontano per avere i peli tiene il volume del mantello (chi.y: quanto)
          ${ciuffo ? `{ vNastro=nastro; float t=nastro.x, r=nastro.z, r2=fract(nastro.w), lC=pelo.x*uPelo*length(MP[1])*(.75+.55*r2); vec3 L=normalize(cross(pett,objectNormal)+vec3(1e-4,0.,0.)), dir=normalize(pett*(.95+.25*r)+objectNormal*(.62-.34*r)+L*(r2-.5)*.38), lato=normalize(L+objectNormal*(r-.5)*1.1);
            transformed+=dir*lC*t+(pett*.22-vec3(0.,.30,0.)-objectNormal*.16)*lC*t*t+lato*nastro.y*lC*(.135+.08*r)*(1.-.25*t)-objectNormal*lC*.05+uVento.xyz*lC*t*t*(.7+.5*sin(uVento.w+dot(transformed,vec3(9.,5.,7.)))); }` : ''}`)
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec4 vChi; varying vec2 vPelo; ${VARIE} ${FRAMMENTO} uniform sampler2D uCiocche; uniform vec3 uIride; uniform float uPupilla, uBrilla, uBrina, uFascia, uLucido, uRilievo, uOpaco; uniform vec3 uLustro; ${ciuffo ? 'varying vec4 vNastro; uniform sampler2D uCiuffi;' : ''}`)
        .replace('#include <map_fragment>', `#include <map_fragment>
          // il verso del pelo dentro la trama: il rumore si stira lungo il pelo e diventa ciocche, non puntini
          vec2 lungoPelo; { vec3 dx=dFdx(vViewPosition), dy=dFdy(vViewPosition), t=normalize(vPett); float a=dot(dx,dx), b=dot(dx,dy), c=dot(dy,dy), u=-dot(t,dx), w=-dot(t,dy), D=max(a*c-b*b,1e-14); lungoPelo=(dFdx(vMapUv)*(c*u-b*w)+dFdy(vMapUv)*(a*w-b*u))/D; float l=length(lungoPelo); lungoPelo*=min(1.,3./max(l,1e-4)); }
          vec2 uvC=vMapUv*${((F.fitto ?? 9) / 2).toFixed(2)}, passoC=lungoPelo*${((F.fitto ?? 9) / 2 * (F.scala ?? 1) * 0.0055).toFixed(5)}; vec4 cio=texture2D(uCiocche,uvC);
          { vec4 c1=texture2D(uCiocche,uvC+passoC), c2=texture2D(uCiocche,uvC-passoC)${guscio ? '; cio.g=clamp(.5+((cio.g+c1.g+c2.g)/3.-.5)*1.35,0.,1.); cio.r=mix(cio.r,(cio.r+c1.r+c2.r)/3.,.45)' : ', c3=texture2D(uCiocche,uvC+passoC*2.), c4=texture2D(uCiocche,uvC-passoC*2.); cio.g=clamp(.5+((cio.g+c1.g+c2.g+c3.g+c4.g)/5.-.5)*1.5,0.,1.); cio.r=(cio.r+c1.r+c2.r+c3.r+c4.r)/5.'}; }
          float ciuffo=texture2D(uCiocche,vMapUv*${((F.fitto ?? 9) / 5).toFixed(2)}+.37).a;
          float eOcchio=step(3.5,vPelo.y)*step(vPelo.y,4.5), umido=smoothstep(.4,.8,vPelo.y)*step(vPelo.y,1.5), duro=step(1.5,vPelo.y)*step(vPelo.y,3.5)+step(6.5,vPelo.y)*step(vPelo.y,7.5), pelle=step(8.5,vPelo.y)*step(vPelo.y,9.5)+step(11.5,vPelo.y)*.7, ePelo=step(.012,vPelo.x)*(1.-eOcchio);
          diffuseColor.rgb*=1.-vChi.x*vec3(.70,.80,.85);
          if(vPelo.x<0.) { float l=-vPelo.x; if(vPelo.y>10.5) diffuseColor.rgb*=.49+.71*l; else diffuseColor.rgb=(vPelo.y>7.5 ? vec3(.24,.041,.039) : vPelo.y>6.5 ? vec3(.13,.095,.073) : vPelo.y>4.5 ? vec3(.56,.35,.245) : vPelo.y>2.5 ? vec3(1.,.61,.045) : vPelo.y>1.5 ? vec3(.39,.21,.076) : vec3(.035,.032,.035))*l*l*(.8+.4*cio.g); }
          float magia=step(1.5,vChi.z)*(1.-eOcchio); diffuseColor.rgb*=1.+(vChi.z-2.*step(1.5,vChi.z))*(1.-eOcchio); // tinta 2: il manto di luce della volpe del bosco (creature.js)
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.50,.13)*(.25+1.5*dot(diffuseColor.rgb,vec3(.45,.4,.15)))+vec3(.9,.8,.6)*smoothstep(.35,.8,diffuseColor.b),magia*.8);
          ${guscio ? `if(vPelo.x<.012||eOcchio>.5) discard; float hG=vChi.y, lungo=cio.r*(.66+.46*ciuffo); diffuseColor.a=smoothstep(-.12,.07,lungo-hG); if(diffuseColor.a<.05) discard;
          float corto=1.-smoothstep(.08,.30,vPelo.x); diffuseColor.rgb*=mix((.42+1.00*smoothstep(0.,.85,hG))*(.82+.40*cio.g)*(.88+.22*ciuffo),(.80+.34*hG)*(.93+.14*cio.g),corto);`
    : ciuffo ? `if(vPelo.x<.012) discard; vec4 pen=texture2D(uCiuffi,vec2((floor(vNastro.w)+.5+vNastro.y*.47)*.25,vNastro.x*.98+.01)); diffuseColor.a=smoothstep(.12,.62,pen.a); if(diffuseColor.a<.05) discard; float hG=vNastro.x;
          diffuseColor.rgb*=(.50+.72*smoothstep(0.,.75,hG))*(.80+.40*pen.r)*(.86+.28*fract(vNastro.w*7.3)); cio.g=pen.r; cio.r=pen.g; ciuffo=.55;`
    : 'float corto=1.-smoothstep(.08,.30,vPelo.x); diffuseColor.rgb*=mix(1.,mix((.86+.22*cio.g+.18*cio.r)*(.90+.16*ciuffo),.94+.12*cio.g,corto),ePelo); if(vChi.y>0.){ vec2 uvL=vMapUv*' + ((F.fitto ?? 9) / 5).toFixed(2) + ', pL=lungoPelo*' + ((F.fitto ?? 9) / 5 * (F.scala ?? 1) * 0.022).toFixed(5) + '; float cg=0.; for(float i=-2.;i<2.5;i++) cg+=texture2D(uCiocche,uvL+pL*i).g*.2; float lume=dot(diffuseColor.rgb,vec3(.33)); diffuseColor.rgb*=mix(1.,(mix(.82,.94,lume)+mix(.62,.18,lume)*(cg-.5))*(1.-.10*uFascia),vChi.y*ePelo*(1.-corto)); }'}
          ${guscio || ciuffo ? 'diffuseColor.rgb*=1.+uFascia*(.55*exp(-pow((hG-.60)/.17,2.))-.62*smoothstep(.74,.97,hG))*step(.16,vPelo.x);' : ''} // ogni pelo ha una fascia chiara e la punta scura
          { float neve=uBrina*smoothstep(.55,.98,vOcchio.w)*smoothstep(.50,.74,cio.b*.55+ciuffo*.45+(cio.g-.5)*.25)*ePelo; ${guscio || ciuffo ? 'neve*=smoothstep(.35,.95,hG);' : 'neve*=.5-.32*vChi.y;'} diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.89,.94),neve*.8); } // brina sul dorso, solo in punta al pelo
          ${COLORE(tipo)}
          vec3 brillaO=vec3(0.);
          if(eOcchio>.5){ float R=length(vOcchio.xy), P=length(vec2(vOcchio.x/uPupilla,vOcchio.y*(uPupilla>1.5?1.5:1.)))/(.27+.14*uBrilla), raggi=.72+.56*fract(sin(floor(atan(vOcchio.y,vOcchio.x)*14.)*43.7)*91.3);
            vec3 iri=uIride*raggi*(1.1+1.2*smoothstep(.6,.25,R)); iri=mix(vec3(.003),iri,smoothstep(.85,1.12,P)); iri=mix(iri,vec3(.008,.006,.005),smoothstep(.62,.74,R)); diffuseColor.rgb=mix(iri,vec3(.05,.035,.03),smoothstep(.80,.92,R))*(1.-.65*smoothstep(.15,.62,vOcchio.y));
            { float verso=max(dot(normalize(vViewPosition),normalize(vNormal)),0.); brillaO=uBrilla*vec3(.82,1.10,.44)*(smoothstep(.25,.9,verso)*2.2+.25)*mix(1.-smoothstep(.38,.84,R),1.,smoothstep(3.,8.,length(vViewPosition))); } }`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
          vec3 Tp=normalize(vPett-normal*dot(vPett,normal)+vec3(1e-5)), Bp=cross(normal,Tp);
          normal=normalize(normal+ePelo*(Tp*(cio.g-.5)*.42+Bp*((cio.g-.5)*.5+(ciuffo-.55)*.75))+umido*(1.-ePelo)*(Tp*(cio.r-.4)*.5+Bp*(cio.g-.5)*.4)+duro*${F.finito ? '.22' : '1.'}*(Tp*(cio.b-.5)*.5+Bp*((cio.g-.5)*.9+(ciuffo-.55)*1.1)));${F.finito && !guscio ? `
          if(eOcchio<.5&&duro<.5){ // il rilievo delle penne sta nell'alfa della trama: ogni punta fa gradino su quella dopo
            vec2 ux=dFdx(vMapUv), uy=dFdy(vMapUv); float h0=texture2D(map,vMapUv).a; vec2 dh=vec2(texture2D(map,vMapUv+ux).a-h0,texture2D(map,vMapUv+uy).a-h0)*uRilievo*1.54;
            vec3 px=dFdx(-vViewPosition), py=dFdy(-vViewPosition), r1=cross(py,normal), r2=cross(normal,px); float de=dot(px,r1); vec3 gr=sign(de)*(dh.x*r1+dh.y*r2); normal=normalize(abs(de)*normal-gr*(gl_FrontFacing?1.:-1.)); }` : ''}`)
        .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\nroughnessFactor=mix(mix(mix(roughnessFactor,.27,umido),${F.finito ? '.26' : '.46'},duro),.30,pelle*.8); if(eOcchio>.5) roughnessFactor=.045;`)
        .replace('#include <opaque_fragment>', `
          { float vv=clamp(dot(normal,normalize(vViewPosition)),0.,1.), luce=dot(reflectedLight.directDiffuse,vec3(.333))/max(.012,dot(diffuseColor.rgb,vec3(.333)));
            outgoingLight+=reflectedLight.indirectDiffuse*(.18+1.05*(.5-.5*vOcchio.w))*(1.-eOcchio);   // la neve rimanda la luce da sotto
            ${F.finito ? `{ float piuma=(1.-eOcchio)*(1.-duro); outgoingLight-=(reflectedLight.indirectSpecular+reflectedLight.directSpecular)*uOpaco*piuma;   // le barbe rompono il riflesso: il nero resta nero
              float taglio=pow(1.-vv,4.); outgoingLight+=uLustro*mix(vec3(1.),vec3(1.9,.7,1.15),smoothstep(.35,.75,cio.g))*taglio*piuma*(reflectedLight.indirectDiffuse+reflectedLight.directDiffuse)/max(.012,dot(diffuseColor.rgb,vec3(.333)))*.20; }   // blu e viola solo di taglio` : ''}
            outgoingLight+=diffuseColor.rgb*pow(1.-vv,3.)*(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse)*1.1*ePelo;   // il pelo si accende di taglio
            #if NUM_DIR_LIGHTS > 0
            if(ePelo>.5){ vec3 Lp=directionalLights[0].direction, Hp=normalize(Lp+normalize(vViewPosition)); float t1=dot(normalize(Tp+normal*(.10+.25*(cio.g-.5))),Hp), t2=dot(normalize(Tp-normal*.18),Hp);
              outgoingLight+=luce*(pow(max(1.-t1*t1,0.),42.)*.030*uLucido+pow(max(1.-t2*t2,0.),11.)*.42*diffuseColor.rgb)${guscio ? '*smoothstep(.15,.9,vChi.y)' : ciuffo ? '*smoothstep(.1,.8,vNastro.x)' : '*.7'}; }
            #endif
            if(eOcchio>.5){ vec3 V=normalize(vViewPosition), Rv=reflect(-V,normal), Rw=(vec4(Rv,0.)*viewMatrix).xyz; float gi=clamp(dot(irradiance,vec3(.333))*.32,0.,1.2), fr=.035+.55*pow(1.-vv,4.);   // l'occhio bagnato riflette cielo e neve, e ha il suo punto di luce
              outgoingLight+=gi*(mix(vec3(.80,.86,.95),vec3(.30,.48,.85),smoothstep(-.05,.25,Rw.y))*fr+vec3(1.,.98,.94)*smoothstep(${F.finito ? '.90,.95' : '.955,.985'},dot(Rw,normalize(vec3(.35,.80,.48))))*${F.finito ? '1.6' : '.85'}); }
            outgoingLight+=brillaO+magia*(diffuseColor.rgb*.85+vec3(1.,.55,.16)*pow(1.-vv,2.)*.55); }
          #include <opaque_fragment>`)
    }
    m.customProgramCacheKey = () => `animale${tipo || ''}${F.fitto ?? 9}${F.finito ? 'piume' : ''}`; return m
  }
  ombra(F) {
    const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), U = { ...this.U, uScatola: { value: new THREE.Vector4(...F.da, F.scala) }, uPelo: { value: F.pelo } }
    m.onBeforeCompile = (s) => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${PIEGA}`).replace('#include <begin_vertex>', 'mat4x3 MP=piega(); vec3 transformed=MP*vec4(position*uScatola.w+uScatola.xyz,1.); vChi=chi; vPelo=vec2(0.); ' + AFFONDA) }
    m.customProgramCacheKey = () => 'animaleOmbra'; return m
  }
  /** Una specie pronta da disegnare. */
  aggiungi(F, S) {
    const maglia = (lod, quanti, mat, ombra, indici) => {
      const g = new THREE.InstancedBufferGeometry(); for (const [n, a] of Object.entries(F.attributi)) g.setAttribute(n, a); g.setIndex(indici ?? F.indici[Math.min(lod, F.indici.length - 1)])
      const chi = new THREE.InstancedBufferAttribute(new Float32Array(quanti * 4), 4); chi.setUsage(THREE.DynamicDrawUsage); g.setAttribute('chi', chi); g.instanceCount = 0
      const o = new THREE.Mesh(g, mat); o.frustumCulled = false; o.matrixAutoUpdate = false; o.castShadow = !!ombra; o.receiveShadow = true; o.userData.senzaPiede = true; if (ombra) o.customDepthMaterial = ombra; o.visible = false; this.radice.add(o); return { o, g, chi, n: 0, max: quanti }
    }
    const pelle = this.materiale(F, ''), guscio = this.materiale(F, 'guscio'), om = this.ombra(F)
    const pelosi = [F.lodGusci ?? 0, 1].map((l) => soloPelo(F, l)), tanti = (n, i) => pelosi[i].count ? n : 0 // gli uccelli nuovi hanno pelo solo sulle zampe, corvo, picchio e nocciolaia per niente; aquila e gracchio, a mezza distanza, un triangolo su dieci
    const X = { F, S, O: F.uccello ? new OssaturaAli(F.giunti, S) : new Ossatura(F.giunti, S, F.muso), livelli: [maglia(0, 12, pelle, om), maglia(1, 40, pelle, om), maglia(2, 60, pelle, null)], gusci: [maglia(F.lodGusci ?? 0, tanti(4 * 24, 0), guscio, null, pelosi[0]), maglia(1, tanti(8 * 24, 1), guscio, null, pelosi[1])] }
    const C = F.uccello ? null : semina(F, QUANTI.ciuffi)
    if (C) { const g = { attributi: F.attributi, indici: F.indici }; F.attributi = C.attributi; F.indici = [C.indici]; X.ciuffi = maglia(0, QUANTI.pelosi + 1, this.materiale(F, 'ciuffo'), null); Object.assign(F, g) }
    this.specie.set(F.nome, X); return X
  }
  /** Comincia un quadro: da qui si contano le righe. (x, y, z): vicino a chi guarda, per non perdere decimali. */
  comincia(x, y, z) { this.righe = 0; this.ox = Math.round(x); this.oy = Math.round(y); this.oz = Math.round(z); for (const X of this.specie.values()) { for (const L of X.livelli) L.n = 0; X.gusci[0].n = X.gusci[1].n = 0; if (X.ciuffi) X.ciuffi.n = 0 }
    const V = this.accanto; this.primi = (V[QUANTI.fitti - 1] + V[QUANTI.fitti]) / 2; this.secondi = (V[QUANTI.pelosi - 1] + V[QUANTI.pelosi]) / 2; V.fill(1e9) } // chi era più vicino nel fotogramma prima ha la maglia fitta e il pelo
  // La parte intera di chi.x sceglie la riga delle ossa. Il primo quarto
  // della frazione, solo nella pelle vicina, pilota le palpebre.
  /** Un animale: corpo già in posa, distanza da chi guarda, tinta (−0,2…0,2), ferite (animali-ferite.js) o niente. */
  metti(X, corpo, dist, tinta = 0, fe = null) {
    if (this.righe >= RIGHE) return false
    const V = this.accanto; for (let i = 0, d = dist; i < V.length; i++) if (d < V[i]) { const q = V[i]; V[i] = d; d = q }
    const lod = dist < QUANTI.fitto && dist < this.primi ? 0 : dist < (X.F.finito ? Math.min(QUANTI.vicini * 1.6, X.F.scala * 110) : QUANTI.vicini * 1.6) ? 1 : 2 /* una cincia a venti metri è grande otto punti */, L = X.livelli[lod]; if (L.n >= L.max) return false
    const r = this.righe++; corpo.scrivi(this.dati, r * LARGO * 4, this.ox, this.oy, this.oz); const sporco = fe?.n ? 1 : 0; if (sporco) this.dati.set(fe.D, (r * LARGO + DA) * 4); const peloso = dist < QUANTI.pelo && dist < this.secondi; L.chi.setXYZW(L.n++, r + (lod === 0 ? (corpo.strizza ?? 0) * .25 : 0), peloso ? limita(dist / QUANTI.pelo * 2 - 1, 0, 1) : 1, tinta, sporco)
    if (peloso) { const n = Math.max(6, Math.round(QUANTI.gusci * (1 - 0.5 * dist / QUANTI.pelo))), G = X.gusci[lod]; for (let i = 1; i <= n && G.n < G.max; i++) G.chi.setXYZW(G.n++, r, i / n, tinta, sporco)
      const K = X.ciuffi; if (K && K.n < K.max) K.chi.setXYZW(K.n++, r, 0, tinta, sporco) }
    return true
  }
  finisci() {
    this.radice.position.set(this.ox, this.oy, this.oz); this.radice.updateMatrixWorld(true)
    const manda = (L) => { L.o.visible = L.n > 0; L.g.instanceCount = L.n; if (L.n) { L.chi.clearUpdateRanges(); L.chi.addUpdateRange(0, L.n * 4); L.chi.needsUpdate = true; L.o.matrixWorld.copy(this.radice.matrixWorld) } }
    for (const X of this.specie.values()) { for (let i = 0; i < 3; i++) manda(X.livelli[i]); manda(X.gusci[0]); manda(X.gusci[1]); if (X.ciuffi) manda(X.ciuffi) }
    if (this.righe) this.tex.needsUpdate = true
  }
}
