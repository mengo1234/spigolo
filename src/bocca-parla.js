// La bocca di chi parla da vicino: labbra che si chiudono anche a mandibola aperta, denti sul labbro per f e v, una lingua vera, sopracciglia, palpebre e cenni
// legati alla frase. Lavora sopra le teste di src/volti.js senza cambiarle: aggiunge mosse in coda alle nove che ci sono già.
//   const b = new BoccaParla(teste, seme) · b.passo(dt, { detto, umore, viso }) dopo che il viso ha deciso il resto · b.cenno = { su, no, lato } in gradi per la testa
import * as THREE from 'three'
import { MOSSE } from './volti.js'
import { labbra, labbraMute } from './labbra-voce.js'
import { arrotondaLabbra } from './labbra.js'
import { VisoMio } from './viso-mio.js'
import { Volto } from './volto-vivo.js'
import { mosseDa } from './testa-nuova.js'

const BOCCA = 1.6141, CARDINE = [1.655, 0.012], ANGOLO = 0.27
export const NUOVE = ['sigilla', 'preme', 'morde', 'tende', 'scopre', 'mezzo', 'socchiude', 'interne']
const limita = (x, a, b) => Math.min(b, Math.max(a, x)), liscio = (a, b, x) => { const t = limita((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }, gob = (d, w) => Math.exp(-((d / w) ** 2))
const caso = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }

/** Le cinque mosse nuove di un punto, da dove sta e da come lo muove la mandibola (dy, dz). Vale per la pelle e per i peli che ci crescono sopra. */
export function mosse(x, y, z, dy, dz, out) {
  const a = Math.abs(x), s = Math.sign(x), sotto = dy < -0.008 ? 1 : 0, viso = liscio(0.095, 0.113, z), vicino = liscio(1.583, 1.602, y) * (1 - liscio(1.628, 1.642, y)) * (1 - liscio(0.034, 0.052, a)) * viso
  const labbro = gob(y - BOCCA, 0.0105) * (1 - liscio(0.019, 0.031, a)) * viso, angolo = gob(a - 0.027, 0.012) * gob(y - BOCCA, 0.013) * viso, orlo = Math.max(0, 1 - Math.abs(y - BOCCA) / 0.012), mento = gob(y - 1.588, 0.0095) * gob(a, 0.02) * viso
  // sigilla: le labbra non seguono la mandibola. Per la stessa quantità, si toccano qualunque sia l'apertura dei denti.
  out[0] = [0, -dy * vicino, -dz * vicino]
  // preme: le labbra si schiacciano una sull'altra e rientrano; il mento si alza, la guancia tiene l'aria
  const guancia = gob(a - 0.043, 0.014) * gob(y - 1.612, 0.018) * viso
  out[1] = [s * 0.0011 * guancia, (sotto ? 0.0018 : -0.0008) * labbro * (0.4 + 0.6 * orlo) + 0.0012 * mento, -0.0016 * labbro * orlo + 0.0009 * guancia]
  // morde: il labbro di sotto sale e rientra sotto gli incisivi, quello di sopra si alza e li scopre
  out[2] = sotto ? [0, 0.0006 * labbro + 0.0008 * mento, -0.0052 * labbro] : [0, 0.0034 * labbro, 0.0004 * labbro]
  // tende: gli angoli vanno di lato e un filo indietro, le labbra si assottigliano. Non è un sorriso: gli zigomi restano fermi.
  out[3] = [s * 0.0056 * angolo + x * 0.07 * labbro, 0.0009 * angolo - (y - BOCCA) * 0.12 * labbro, -0.0026 * angolo - 0.0008 * labbro]
  // scopre: si vedono i denti, sopra e sotto
  out[4] = [0, sotto ? -0.0006 * labbro : 0.0030 * labbro, 0.0005 * labbro] // parlando si vedono soprattutto quelli di sopra
  return out
}

/** Tre mosse del viso che recita (volto-vivo.js): il sorriso da una parte sola, gli occhi socchiusi con la palpebra di sotto che sale, le sopracciglia alte al centro di chi è in pena.
 *  C: quanto il punto scende con le palpebre. */
export function espressioni(x, y, z, lato, C, out) {
  const a = Math.abs(x), viso = liscio(0.06, 0.09, z), k = 0.1 + 1.05 * liscio(-0.003, 0.015, x * lato), cigli = gob(y - 1.708, 0.013) * liscio(0.07, 0.1, z)
  // le labbra restano chiuse: si muovono insieme, sale solo l'angolo e con lui la guancia
  const labbra = gob(y - BOCCA, 0.016) * liscio(0.09, 0.112, z), angolo = gob(a - 0.029, 0.0125) * labbra, zigomo = gob(a - 0.045, 0.018) * gob(y - 1.643, 0.018) * viso
  out[0] = [k * (lato * (0.0044 * angolo + 0.0016 * zigomo) + lato * 0.0012 * gob(x, 0.02) * labbra), k * (0.0058 * angolo + 0.0032 * zigomo + 0.0008 * gob(x, 0.02) * labbra), k * (-0.0028 * angolo + 0.0022 * zigomo)]
  const sotto = gob(a - 0.0325, 0.0135) * gob(y - 1.6785, 0.0042) * viso, borsa = gob(a - 0.036, 0.018) * gob(y - 1.668, 0.007) * viso
  out[1] = [C[0] * 0.3, C[1] * 0.3 + 0.0017 * sotto + 0.0011 * borsa - 0.0012 * cigli * gob(a - 0.03, 0.03), C[2] * 0.3 + 0.0004 * borsa]
  out[2] = [-Math.sign(x) * 0.0010 * cigli * gob(a - 0.014, 0.01), 0.0060 * cigli * gob(a - 0.013, 0.014) - 0.0022 * cigli * gob(a - 0.05, 0.015), 0.0006 * cigli]
  return out
}

const CUCITE = new WeakMap() // non in userData: le copie di una geometria se lo dividono
/** Aggiunge le mosse nuove a una geometria della testa o della barba. Restituisce l'indice della prima. */
export function cuci(g, lato = 1) {
  if (CUCITE.has(g)) return CUCITE.get(g)
  const M = g.morphAttributes.position, P = g.attributes.position, U = g.attributes.uv, A = M[MOSSE.apri], L = M[MOSSE.palpebre], n = P.count, T = NUOVE.map(() => new Float32Array(n * 3)), o = [], q = [], tre = (B, i) => [B.getX(i), B.getY(i), B.getZ(i)]
  for (let i = 0; i < n; i++) {
    const y = P.getY(i), z = P.getZ(i); if (y < 1.55 || y > 1.74 || z < 0.05) continue
    if (U && U.getX(i) * 1024 < 196 && U.getY(i) * 1024 > 614) continue // i denti del modello d'origine, che non si disegnano
    espressioni(P.getX(i), y, z, lato, tre(L, i), q); for (let k = 0; k < 3; k++) T[5 + k].set(q[k], i * 3)
    if (y > 1.66) continue
    mosse(P.getX(i), y, z, A.getY(i), A.getZ(i), o); for (let k = 0; k < 5; k++) T[k].set(o[k], i * 3)
  }
  const da = M.length; allunga(g, T); CUCITE.set(g, da); return da
}
/** Mosse in coda. Se la geometria porta anche le normali delle mosse (le bocche di Codex) devono essere altrettante. */
function allunga(g, T) {
  const M = g.morphAttributes, n = g.attributes.position.count; if (M.normal) { const ferme = new THREE.BufferAttribute(new Float32Array(n * 3), 3); M.normal = [...M.normal, ...T.map(() => ferme)] }
  M.position = [...M.position, ...T.map((t) => new THREE.BufferAttribute(t, 3))]
}

/** Le mosse della lingua. Quelle con la «A» tolgono la mandibola: la punta arriva al palato qualunque sia l'apertura. */
export const LINGUA = ['apri', 'punta', 'puntaA', 'dorso', 'dorsoA', 'tondo']
let FORMA_LINGUA = null
/** La lingua: larga, piatta, col solco in mezzo e la punta dietro gli incisivi di sotto. Coordinate della testa, in metri. */
export function lingua() {
  if (FORMA_LINGUA) return FORMA_LINGUA
  const N = 26, G = 20, P = [], C = [], I = [], T = LINGUA.map(() => []), rosa = new THREE.Color('#b4605c'), scuro = new THREE.Color('#5d1f22'), w = new THREE.Color()
  const Z0 = 0.058, Z1 = 0.1128, c = Math.cos(ANGOLO), m = Math.sin(ANGOLO)
  for (let i = 0; i <= N; i++) for (let j = 0; j < G; j++) {
    const t = i / N, a = j / G * Math.PI * 2, largo = 0.0172 * Math.pow(Math.max(0, 1 - Math.pow(t, 5)), 0.5) * (0.86 + 0.14 * Math.sin(Math.PI * Math.min(1, t * 1.2))), spesso = 0.0052 * Math.pow(Math.max(0, 1 - Math.pow(t, 6)), 0.5)
    const x = Math.cos(a) * largo, su = Math.sin(a), alto = Math.sign(su) * Math.pow(Math.abs(su), 0.8) * spesso, solco = su > 0 ? -0.0011 * gob(x, 0.0028) * (1 - liscio(0.8, 1, t)) : 0
    const y = 1.6052 + 0.0026 * Math.sin(Math.PI * t) - 0.0004 * t + alto + solco, z = Z0 + (Z1 - Z0) * t
    P.push(x, y, z); const dy = y - CARDINE[0], dz = z - CARDINE[1], gy = dy * c - dz * m - dy, gz = dy * m + dz * c - dz, segue = 0.34 + 0.4 * liscio(0.1, 0.8, t)
    T[0].push(0, gy * segue, gz * segue)
    const p = liscio(0.52, 1, t), d = gob(t - 0.42, 0.26)
    T[1].push(-x * 0.16 * p, 0.0068 * p, 0.0016 * p); T[2].push(0, -gy * segue * p, -gz * segue * p)
    T[3].push(0, 0.0062 * d, -0.0022 * d); T[4].push(0, -gy * segue * d * 0.8, -gz * segue * d * 0.8)
    T[5].push(-x * 0.12, 0.0012 * d, -0.0042 * (0.3 + 0.7 * t))
    w.copy(scuro).lerp(rosa, liscio(0.12, 0.85, t) * (su > 0 ? 1 : 0.55)).multiplyScalar(1 - 0.3 * gob(x, 0.0016) * (su > 0 ? 1 : 0) + 0.06 * (caso(i * 31 + j) - 0.5)); C.push(w.r, w.g, w.b)
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < G; j++) { const a = i * G + j, b = i * G + (j + 1) % G; I.push(a, b, a + G, b, b + G, a + G) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals()
  g.morphTargetsRelative = true; g.morphAttributes = { position: T.map((t) => new THREE.Float32BufferAttribute(t, 3)) }; return (FORMA_LINGUA = g)
}
/** La bocca di Codex ha già lingua, gola e guance in una maglia sola coi denti: si riconosce dalla lingua, un pezzo staccato in mezzo alla bocca. Le si danno le stesse mosse della nostra, e la nostra non serve. */
const PARLANTI = new WeakMap()
function linguaLoro(g, lato) {
  if (PARLANTI.has(g)) return PARLANTI.get(g); let da = 0
  if (g.morphAttributes.normal && g.index) {
    const P = g.attributes.position, A = g.morphAttributes.position[MOSSE.apri], I = g.index.array, n = P.count, capo = Uint32Array.from({ length: n }, (_, i) => i), su = (i) => { while (capo[i] !== i) i = capo[i] = capo[capo[i]]; return i }
    for (let i = 0; i < I.length; i += 3) { const a = su(I[i]); capo[su(I[i + 1])] = a; capo[su(I[i + 2])] = a }
    const pezzi = new Map(); for (let i = 0; i < n; i++) { const k = su(i), q = pezzi.get(k) ?? { n: 0, x: 0, z0: 9, z1: -9, y: 0 }; q.n++; q.x = Math.max(q.x, Math.abs(P.getX(i))); q.y += P.getY(i); q.z0 = Math.min(q.z0, P.getZ(i)); q.z1 = Math.max(q.z1, P.getZ(i)); pezzi.set(k, q) }
    const quale = [...pezzi].find(([, q]) => q.n > 120 && q.x < 0.021 && q.x > 0.011 && q.z1 - q.z0 > 0.03 && q.z1 < 0.118 && q.y / q.n < BOCCA)?.[0]
    if (quale !== undefined) {
      const T = Array.from({ length: 10 }, () => new Float32Array(n * 3)), o = [], q = []
      for (let i = 0; i < n; i++) if (su(i) === quale) { P.setX(i, P.getX(i) * 0.80) /* larga com'era toccava l'angolo delle labbra e da vicino sembrava fuori */; const x = P.getX(i), t = (P.getZ(i) - 0.058) / 0.0548, p = liscio(0.52, 1, t), d = gob(t - 0.42, 0.26), j = i * 3; T[0].set([-x * 0.16 * p, 0.0060 * p, 0.0004 * p], j); T[1].set([0, -A.getY(i) * p, -A.getZ(i) * p], j); T[2].set([0, 0.0050 * d, -0.0022 * d], j); T[3].set([0, -A.getY(i) * d * 0.7, -A.getZ(i) * d * 0.7], j) }
        else if (pezzi.get(su(i)).n > 600) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); mosse(x, y, z, A.getY(i), A.getZ(i), o); for (let k = 0; k < 5; k++) T[4 + k].set(o[k], i * 3); espressioni(x, y, z, lato, [0, 0, 0], q); T[9].set(q[0], i * 3) } // l'interno delle labbra va con le labbra
      da = g.morphAttributes.position.length; allunga(g, T)
    }
  } PARLANTI.set(g, da); return da
}
const LINGUE = new WeakMap()
/** La stessa lingua con l'osso della testa di quel modello. */
function linguaPer(denti) {
  let g = LINGUE.get(denti.geometry); if (g) return g
  g = lingua().clone(); const n = g.attributes.position.count
  for (const nome of ['skinIndex', 'skinWeight']) { const A = denti.geometry.attributes[nome], T = new A.array.constructor(n * 4); for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) T[i * 4 + j] = A.array[j]; g.setAttribute(nome, new THREE.BufferAttribute(T, 4, A.normalized)) }
  LINGUE.set(denti.geometry, g); return g
}

/** La parete interna di labbra.js è fatta con la pelle del viso, e di tre quarti rifletteva il cielo: grigia. Gli stessi triangoli, stessi vertici, ma color guancia e in ombra. */
const PARETI = new WeakMap(), GUANCIA = [202 / 1024, 910 / 1024]
function parete(g) {
  if (PARETI.has(g)) return PARETI.get(g)
  const U = g.attributes.uv, I = g.index?.array, dentro = [], fuori = []; let q = null
  if (U && I) for (let i = 0; i < I.length; i += 3) ([0, 1, 2].every((k) => Math.abs(U.getX(I[i + k]) - GUANCIA[0]) < 1e-4 && Math.abs(U.getY(I[i + k]) - GUANCIA[1]) < 1e-4) ? dentro : fuori).push(I[i], I[i + 1], I[i + 2])
  if (dentro.length) { q = new THREE.BufferGeometry(); for (const [k, a] of Object.entries(g.attributes)) q.setAttribute(k, a); q.morphTargetsRelative = g.morphTargetsRelative; q.morphAttributes = { position: g.morphAttributes.position }; q.setIndex(dentro); g.setIndex(fuori) }
  PARETI.set(g, q); return q
}

/** Poca luce entra fra le labbra: più in fondo è più buio, e tutto si spegne quando si chiudono. uFuori: quanto la bocca lascia passare. */
function ombra(m, uFuori, chiave, bagnato) {
  const era = m.onBeforeCompile
  m.onBeforeCompile = (s, r) => {
    era?.call(m, s, r); s.uniforms.uFuori = uFuori
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vDentro;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvDentro=smoothstep(.062,.1215,position.z);')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vDentro; uniform float uFuori;')
      .replace('#include <opaque_fragment>', `float luceBocca=mix(.13,mix(.42,.86,uFuori),vDentro*vDentro);\noutgoingLight=max(outgoingLight*luceBocca*vec3(1.05,.98,.90),vec3(.05,.015,.013)*uFuori); outgoingLight/=1.+1.5*max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b)); // col sole in faccia lo smalto non si brucia: i denti non sono mai più chiari della pelle\n${bagnato ? 'outgoingLight+=vec3(.05,.045,.045)*uFuori*vDentro*pow(max(0.,dot(normal,normalize(normalize(vViewPosition)+vec3(-.2,.75,.5)))),42.);\n' : ''}#include <opaque_fragment>`)
  }
  m.customProgramCacheKey = () => chiave; m.needsUpdate = true
}

/** Nella bocca di Codex l'interno della guancia arriva fino all'angolo delle labbra: in piena luce, da vicino, sembrava una lingua di lato. Verso gli angoli si fa buio; lo smalto dei denti no. */
function angoli(m) {
  const era = m.onBeforeCompile
  m.onBeforeCompile = (s, r) => {
    era?.call(m, s, r)
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vAngolo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAngolo=abs(position.x);')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vAngolo;').replace('#include <opaque_fragment>', 'outgoingLight*=mix(vec3(1.),mix(vec3(.60,.52,.54),vec3(.24,.18,.18),smoothstep(.005,.018,vAngolo)),(1.-smoothstep(.44,.74,diffuseColor.g/max(.001,diffuseColor.r))));\n#include <opaque_fragment>')
  }
  m.customProgramCacheKey = () => 'bocca-angoli'; m.needsUpdate = true
}

/** I denti di chi gioca hanno già la loro ombra (conBocca in volti.js), ma in fondo arrivava al nero: lo stesso minimo di rosso scuro degli altri. */
function fondo(m, uFuori) {
  const era = m.onBeforeCompile
  m.onBeforeCompile = (s, r) => { era?.call(m, s, r); s.uniforms.uFuori = uFuori; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uFuori;').replace('#include <opaque_fragment>', 'outgoingLight=max(outgoingLight,vec3(.05,.015,.013)*uFuori);\n#include <opaque_fragment>') }
  m.customProgramCacheKey = () => 'denti-gioca'; m.needsUpdate = true
}

/** Il freddo e la fatica sulla pelle: naso, guance e orecchie arrossate, un filo di lucido sulla fronte di chi ha corso. Due numeri, nessuna immagine. */
function pelleViva(m, U) {
  const era = m.onBeforeCompile, chiave = m.customProgramCacheKey?.() ?? ''
  m.onBeforeCompile = (s, r) => {
    era?.call(m, s, r); s.uniforms.uPelleViva = U
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPelleViva;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPelleViva=position;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPelleViva; uniform vec2 uPelleViva;')
      .replace('#include <opaque_fragment>', `{ vec3 p=vPelleViva; float a=abs(p.x); vec2 n=(p.xy-vec2(0.,1.643))/vec2(.017,.014), g=(vec2(a,p.y)-vec2(.049,1.643))/vec2(.027,.023);
        float naso=exp(-dot(n,n))*smoothstep(.112,.13,p.z), guance=exp(-dot(g,g))*smoothstep(.04,.08,p.z), orecchie=smoothstep(.074,.084,a)*smoothstep(1.62,1.65,p.y)*(1.-smoothstep(1.70,1.72,p.y));
        float rosso=clamp(uPelleViva.x*(.95*naso+.62*guance+.8*orecchie)+uPelleViva.y*(.52*guance+.25*naso+.3*orecchie),0.,1.);
        outgoingLight*=mix(vec3(1.),vec3(1.06,.74,.72),rosso); }\n#include <opaque_fragment>`)
  }
  m.customProgramCacheKey = () => chiave + '+viva'; m.needsUpdate = true
}

export class BoccaParla {
  /** teste: quelle di daiVolto o conBocca, [testa, denti, …peli]. giocatore: la testa di chi gioca, che ha già la sua ombra in bocca. */
  constructor(teste, seme = 1, giocatore = false) {
    this.teste = teste; this.seme = seme; this.v = null; this.t = caso(seme) * 9; this.parla = 0; this.cenno = { su: 0, no: 0, lato: 0 }; this.traccia = null; this.F = {}; this.resto = {}; this.decade = 0; this.uFuori = { value: 0 }
    this.ampia = 0.93 + 0.16 * caso(seme + 3); this.vivace = 0.75 + 0.5 * caso(seme + 7); this.battute = 0; this.accento = 0; this.arco = 0; this.battito = 1; this.colpo = { su: 0, no: 0, lato: 0 }; this.eraForte = false
    this.riposa = giocatore ? 0.35 : 0 // la testa di chi gioca ha le labbra un filo staccate anche a bocca chiusa
    this.lato = caso(seme + 11) < 0.5 ? -1 : 1; this.viva = new THREE.Vector2(); if (teste.nuova) { this.nuova = teste.nuova; this.diBomba = teste.bomba; this.teste = []; return } /* le teste nuove (testa-nuova.js) hanno già denti, lingua e labbra */ const loro = this.loro = linguaLoro(teste[1].geometry, this.lato)
    if (giocatore && !loro && !CUCITE.has(teste[0].geometry)) arrotondaLabbra(teste[0].geometry) // e non ha la parete interna: di lato ci si vedeva attraverso
    this.da = []; teste.forEach((o, i) => { if (i === 1 || !o.geometry.morphAttributes.position) return; this.da[i] = cuci(o.geometry, this.lato); this.aggiorna(o) }); pelleViva(teste[0].material, { value: this.viva })
    if (loro) { this.aggiorna(teste[1]); angoli(teste[1].material); return } // lingua, gola, guance e luce ci sono già
    const denti = teste[1], g = linguaPer(denti), M = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.34, side: THREE.DoubleSide, envMapIntensity: 0.5 })
    this.lingua = new THREE.SkinnedMesh(g, M); this.lingua.frustumCulled = false; this.lingua.name = 'lingua'; denti.parent.add(this.lingua); if (denti.skeleton) this.lingua.bind(denti.skeleton, denti.bindMatrix); this.lingua.updateMorphTargets()
    const p = parete(teste[0].geometry); if (p) { const c = new THREE.MeshStandardMaterial({ color: '#8f413e', roughness: 0.62, side: THREE.DoubleSide, envMapIntensity: 0.25 }); this.parete = new THREE.SkinnedMesh(p, c); this.parete.name = 'guancia-dentro'; this.parete.frustumCulled = false; denti.parent.add(this.parete); if (teste[0].skeleton) this.parete.bind(teste[0].skeleton, teste[0].bindMatrix); this.parete.updateMorphTargets(); ombra(c, this.uFuori, 'guancia-parla', false) }
    ombra(M, this.uFuori, 'lingua-parla', true); if (giocatore) fondo(denti.material, this.uFuori); else ombra(denti.material, this.uFuori, 'denti-parla', true)
    const segue = this.lingua; segue.onBeforeRender = () => { if (!this.attiva) segue.morphTargetInfluences[0] = teste[0].morphTargetInfluences[0] } // a tavola la bocca la muove viso-mio.js: la lingua scende con la mandibola
  }
  /** Le mosse nuove si contano da capo, senza perdere i pesi di adesso. */
  aggiorna(o) { const era = o.morphTargetInfluences ?? []; o.updateMorphTargets(); for (let i = 0; i < era.length; i++) o.morphTargetInfluences[i] = era[i] }

  /** viso: i nove pesi già decisi (attori.js), che qui si correggono; detto: la battuta; umore: { rabbia, sorriso, triste, stupore }. */
  passo(dt, { detto = null, umore = NIENTE, viso, muto = true, volto = null } = {}) {
    this.volto = volto
    const q = detto ? labbra(detto) ?? (muto ? labbraMute(detto) : null) : null, F = q?.forma, C = this.F, R = this.resto; this.t += dt
    // Battuta interrotta, cambiata o arrivata tardi: si parte da dove le labbra sono adesso e lo scarto si spegne in un decimo di secondo.
    const chi = F ? q.traccia : null, k0 = F ? this.ampia * q.forza * (1 + 0.3 * (umore.rabbia ?? 0) + 0.12 * (umore.stupore ?? 0) - 0.14 * (umore.triste ?? 0)) : 0; const cambia = chi !== this.traccia; this.traccia = chi
    this.decade = cambia ? 1 : this.decade * Math.exp(-dt / 0.045); if (this.decade < 1e-3) this.decade = 0
    for (const c of CAN) { let x = F ? F[c] : 0; if (c === 'mascella') x *= k0; else if (c === 'tondo' || c === 'largo' || c === 'scopre') x *= Math.min(1.15, 0.55 + 0.45 * k0); if (cambia) R[c] = (C[c] ?? 0) - x; C[c] = x + (R[c] ?? 0) * this.decade }
    const voce = C.voce; this.parla = voce
    this.espressione(dt, F, q, umore, chi, cambia); this.metti(viso, umore, F ? 1 : this.decade > 0 ? this.decade : 0)
    return this
  }
  metti(viso, umore, attiva) {
    const C = this.F, X = this.volto?.x, apri = Math.min(1, C.mascella * (1.12 - 0.34 * Math.min(1, C.mascella))) /* le vocali brevi aprono quanto basta per vederle, quelle larghe come prima */, chiuse = limita(C.chiuse, 0, 1), morde = limita(C.morso, 0, 1) * (1 - chiuse), aperte = 1 - Math.max(chiuse, morde), v = viso, sorriso = Math.min(1, v?.[MOSSE.sorriso] ?? 0)
    const pesi = this.pesi ??= new Float32Array(8); this.attiva = attiva; pesi[0] = apri * Math.max(chiuse, 0.86 * morde); pesi[1] = Math.max(chiuse * (1 + 1.3 * this.riposa), this.riposa * liscio(0.05, 0, apri + 0.4 * C.scopre + morde + sorriso * 0.2 + (v?.[MOSSE.apri] ?? 0))); pesi[2] = morde; pesi[3] = C.largo * (1 - 0.75 * sorriso); pesi[4] = (C.scopre - 0.35 * C.tondo) * aperte
    pesi[5] = X ? Math.max(X.mezzo, 0.45 * sorriso) /* nessuno sorride pari */ * (1 - 0.6 * C.tondo * attiva) * (1 - 0.3 * chiuse * attiva) : 0; pesi[6] = X?.socchiude ?? 0; pesi[7] = X?.interne ?? 0
    this.uFuori.value = limita(apri * aperte * 4 + pesi[4] * 0.35 + 0.5 * morde + sorriso * 1.3 + (v ? 3 * v[MOSSE.apri] : 0), 0, 1)
    if (v && attiva) {
      // Chi parla ha la bocca della voce; quello che il viso voleva (sorriso, broncio) resta sotto, più piano sulle labbra chiuse.
      v[MOSSE.apri] = v[MOSSE.apri] * (1 - attiva) + apri * attiva; v[MOSSE.stretta] = v[MOSSE.stretta] * (1 - attiva) + 0.92 * C.tondo * attiva; v[MOSSE.sorriso] *= 1 - 0.55 * C.tondo * attiva - 0.3 * chiuse * attiva
      v[MOSSE.sopracciglia] = Math.min(1.1, v[MOSSE.sopracciglia] + this.arco); if (!this.volto) v[MOSSE.palpebre] = Math.max(v[MOSSE.palpebre], this.chiude)
    }
    if (this.nuova) { if (v) this.diBomba?.dice(v, attiva); if (v) this.nuova.viso(mosseDa(MOSSE, v, pesi, C, this.volto ? { ...X, lato: this.lato } : null)); return }
    this.teste.forEach((o, i) => { const w = o.morphTargetInfluences; if (!w) return; if (v) for (let k = 0; k < 9; k++) w[k] = v[k]; const da = this.da[i]; if (da !== undefined) for (let k = 0; k < 8; k++) w[da + k] = pesi[k] })
    if (this.loro) { const w = this.teste[1].morphTargetInfluences, a = v ? v[MOSSE.apri] : apri, k = this.loro, p = C.punta * (1 - 0.35 * chiuse); w[k] = p; w[k + 1] = a * p; w[k + 2] = C.dorso; w[k + 3] = a * C.dorso * (1 - p); for (let i = 0; i < 6; i++) w[k + 4 + i] = pesi[i]; return }
    if (this.parete) { const w = this.parete.morphTargetInfluences, o = this.teste[0].morphTargetInfluences; for (let k = 0; k < w.length; k++) w[k] = o[k] }
    const L = this.lingua.morphTargetInfluences, a = v ? v[MOSSE.apri] : apri; L[0] = a; L[1] = C.punta * (1 - 0.35 * chiuse); L[2] = a * L[1]; L[3] = C.dorso; L[4] = a * C.dorso * (1 - L[1]); L[5] = C.tondo
  }
  /** Le sopracciglia e i cenni stanno sugli accenti, le palpebre sulle pause. Non tutti gli accenti: qualcuno sì, qualcuno no, mai due uguali di fila. */
  espressione(dt, F, q, umore, chi, cambia) {
    if (cambia) { this.battute = 0; this.serie = caso(this.seme * 3 + this.t) * 100; this.pausa = 0 }
    const forte = !!F && F.accento > 0.6, K = this.colpo
    if (forte && !this.eraForte) {
      const n = ++this.battute + this.serie, c = caso(n * 1.7), d = caso(n * 2.9 + 1), e = caso(n * 4.3 + 2), peso = this.vivace * q.forza * (this.battute === 1 ? 1.15 : 0.8)
      K.su = c < 0.62 ? -(1.1 + 2.2 * d) * peso : 0.7 * peso; K.no = (e - 0.5) * 3.4 * peso * (umore.rabbia > 0.5 ? 1.5 : 1); K.lato = (d - 0.5) * 2.6 * peso; this.alza = c > 0.58 ? (0.16 + 0.3 * e) * this.vivace : 0
    }
    this.eraForte = forte; const giu = !F || F.accento < 0.2, m = this.cenno, k = 1 - Math.exp(-dt * (forte ? 13 : 5))
    for (const c of ['su', 'no', 'lato']) { K[c] *= giu ? Math.exp(-dt * 6) : 1; m[c] += (K[c] - m[c]) * k }
    this.alza = (this.alza ?? 0) * (giu ? Math.exp(-dt * 4) : 1); this.arco += (this.alza - this.arco) * (1 - Math.exp(-dt * 11))
    // chi parla batte le ciglia soprattutto quando prende fiato
    this.pausa = F && F.voce < 0.25 ? (this.pausa ?? 0) + dt : 0; this.riposo = (this.riposo ?? 1) - dt; if (this.pausa > 0.05 && this.pausa - dt <= 0.05 && this.riposo < 0 && caso(this.t) < 0.7) { this.batte = 0; this.riposo = 1.6 + 2 * caso(this.t + 1) }
    if (this.batte !== undefined) { this.batte += dt; const u = this.batte; this.chiude = u < 0.07 ? liscio(0, 0.07, u) : 1 - liscio(0.1, 0.24, u); if (u > 0.25) this.batte = undefined } else this.chiude = 0
  }
}

/** Bomba, chi gioca, in un dialogo: lo scaldacollo resta sotto il mento finché si parla, la bocca è quella di tutti gli altri e il viso ascolta e reagisce. Il viso di src/viso-mio.js resta di chi mangia e beve.
 *  const b = new BombaParla(tu) · b.passo(dt, detto, umore, { scena, riga, freddo, fatica }) a ogni quadro, detto = null quando tace, scena = vero finché c'è il dialogo · b.cenno come sopra */
export class BombaParla {
  constructor(tu) { this.tu = tu; this.w = new Float32Array(9); this.cenno = FERMO; this.dopo = 0; this.volto = new Volto('bomba') }
  /** Da chiamare mentre il gioco si carica: la testa con la bocca vuole programmi nuovi, e finché la scheda grafica non li ha pronti non si disegna. Montata alla prima battuta, Bomba restava senza testa. */
  prepara() {
    const Y = this.tu.viso ??= new VisoMio(this.tu); if (!Y.teste) Y.monta(); if (!Y.teste || this.teste === Y.teste) return
    this.teste = Y.teste; this.bocca = new BoccaParla(Y.teste, 28, true); this.volto.io.lato = this.volto.out.x.lato = this.bocca.lato; this.w.set(Y.v); this.bocca.passo(0, { viso: this.w })
  }
  passo(dt, detto = null, umore = NIENTE, { scena = false, riga = null, freddo = 0.35, fatica = 0 } = NIENTE) {
    const dentro = scena || !!detto
    if (!dentro && !(this.dopo > 0)) { // ha finito: lo scaldacollo torna su da solo, anche se nessun altro muove il viso
      this.cenno = FERMO; this.volto.out.fiato = 0; const Y = this.tu.viso; if (this.torna && Y && !Y.altrove) { if (Y.scopre || Y.fermo) this.torna = false; else Y.passo(dt) } return this
    }
    const Y = this.tu.viso ??= new VisoMio(this.tu); this.dopo = dentro ? 0.9 : this.dopo - dt; if (!Y.teste || this.teste !== Y.teste) this.prepara(); if (!Y.teste) return this
    if (!Y.altrove && !this.suo) { Y.comincia(); this.suo = true }
    if (!Y.altrove) Y.passo(dt); const w = this.w, M = MOSSE, o = this.volto.passo(dt, { umore, detto, voce: detto ? labbra(detto) ?? labbraMute(detto) : null, riga, freddo, fatica }), k = Math.min(1, this.dopo / 0.9) // finito il dialogo si torna piano alla faccia di prima
    for (let i = 0; i < 9; i++) w[i] = Math.min(1, Y.v[i] + o.w[i] * k); w[M.guardaX] = -o.occhi.x / 26 * k; w[M.guardaY] = o.occhi.y / 22 * k; if (Y.nome) o.x.mezzo = 0
    this.bocca.viva.set(0, this.volto.stanca) /* il freddo sulla sua pelle c'è già in atleta.js */; this.bocca.passo(dt, { detto, umore, viso: w, volto: o }); const c = this.miei ??= { su: 0, no: 0, lato: 0 }, b = this.bocca.cenno; c.su = b.su + o.cenno.su; c.no = b.no; c.lato = b.lato + o.cenno.lato; this.cenno = c
    if (!dentro && this.dopo <= 0 && this.suo) { this.suo = false; this.bocca.passo(0, { viso: w }); if (!Y.altrove) { Y.finisce(); this.torna = true } } return this
  }
}
const FERMO = { su: 0, no: 0, lato: 0 }, NIENTE = {}, CAN = ['mascella', 'tondo', 'largo', 'scopre', 'punta', 'dorso', 'chiuse', 'morso', 'voce']
