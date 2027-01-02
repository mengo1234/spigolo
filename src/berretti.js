// Quello che si porta in testa senza casco: berretti di maglia, cappellini, fasce e cappucci.
// ── Per gli altri file (firme stabili) ──
//   cappello(tipo, colori, dettaglio)                       → THREE.Group, origine al centro della testa, il viso guarda −z, metri (come casco() di src/caschi.js). Tipi in CAPPELLI.
//   abbinaCappello(n, { tipo })                             → { tipo, colori } sempre gli stessi per lo stesso n
//   vestiCappello({ cappello, occhiali }, { larga, dettaglio, davanti })   → gruppo già a misura, come vestiTesta()
//   dettaglio: 0 da vicino (anche la peluria), 1 a media distanza, 2 da lontano. Per la folla in pista ci pensa src/folla.js.
// La maglia è una trama sola di punti a V, bianca; il colore di ogni punto viene da un disegnino grande un pixel per punto (come lo schema di chi fa la maglia).
import * as THREE from 'three'
import { qualita } from './qualita.js'
import { impuntura, ricamo, spicchi } from './frontino.js'
import { apriFili, sagomaPompon } from './pompon-rifugi.js'
import { Banco, caso } from './banco.js'
import { tipografia, treTinte } from './sostanze.js'
import { misura, occhiali, testa } from './caschi.js'
import { colbacco, colbaccoPiano, corna, cornaPiano, tirolese } from './cappelli-festa.js'
import { Pelle, ciuffo, fibra, pelo, peloPiano, pezzo, filato } from './copricapi.js'

const PI = Math.PI, PI2 = PI * 2, lim = (x, a, b) => Math.min(b, Math.max(a, x)), sfuma = (a, b, x) => { const t = lim((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const lin = (c) => { const q = new THREE.Color(c); return [q.r, q.g, q.b] }

/** Quanto è fitta la forma per ogni dettaglio, quanta peluria e quanti fili ha il pompon. */
export const QUALITA_CAPPELLI = { giri: [224, 112, 48], file: [44, 22, 9], peluria: [3200, 0, 0], pompon: [4200, 620, 0] }

/** disegno: lo schema dei punti (vedi SCHEMI); alto: quanto resta morbido in cima; risvolto: altezza in metri; pompon: raggio. */
export const CAPPELLI = {
  pompon: { nome: 'berretto col pompon', maglia: true, disegno: 'righe', cima: 0.009, alto: 0.006, risvolto: 0.062, pompon: 0.036 },
  trecce: { nome: 'berretto alto a trecce', maglia: true, disegno: 'liscio', cima: 0.011, alto: 0.017, trecce: 14, risvolto: 0.058, pompon: 0.038 },
  marinaio: { nome: 'berretto da marinaio', maglia: true, disegno: 'liscio', cima: 0.006, risvolto: 0.052, corto: 0.022 },
  morbido: { nome: 'berretto morbido', maglia: true, disegno: 'melange', cima: 0.0035, cade: 0.024, risvolto: 0 },
  norvegese: { nome: 'berretto norvegese', maglia: true, disegno: 'fiocchi', cima: 0.008, risvolto: 0, orecchie: true, pompon: 0.026 },
  cappellino: { nome: 'cappellino' },
  fascia: { nome: 'fascia di maglia', maglia: true, disegno: 'greca' },
  cappuccio: { nome: 'cappuccio' },
}

// ───────── La testa nuda, vista dal suo centro: quanto è lontana la pelle in ogni direzione (a attorno, 0 davanti; s dalla cima, in radianti)
const NA = 72, NS = 60, S1 = PI * 0.8; let raggi = null
// Il cranio vero della gente, in millimetri: una riga ogni 15 gradi dalla fronte alla nuca, un valore ogni 9 gradi dalla cima (prove/figure-cranio.mjs).
// Prima qui c'era la testa sotto i caschi del protagonista, più larga di un centimetro: i berretti galleggiavano. Le differenze fra una testa e l'altra le fa calzaLana() in figure-forme.js.
const CRANIO = [
  [106.7, 107.3, 109.1, 111, 113, 114.5, 115.2, 115.1, 112.5, 113.4, 116.3, 117.6, 142.6, 143.3, 149.5, 162.4, 177.4],
  [106.7, 107.4, 109.1, 111, 113, 114.5, 115.2, 115.1, 113.2, 113.7, 115.4, 104.4, 113.2, 123.4, 137.9, 156, 170.4],
  [106.7, 107.5, 108.9, 110.6, 112.1, 113.2, 113.4, 112.9, 108.9, 105.8, 108.8, 107, 113.7, 122.1, 129.4, 139.8, 152.8],
  [106.7, 107.3, 108.5, 109.6, 110.3, 110.2, 109.4, 107.3, 100.5, 93.9, 94.8, 96.5, 101.4, 109.8, 116.8, 126.5, 137.1],
  [106.7, 107.3, 107.9, 108.3, 107.8, 106.5, 104.5, 101.8, 94.3, 87.6, 86.4, 87.3, 91.6, 97.9, 106.6, 116.5, 126.6],
  [106.7, 107.2, 107.6, 107.2, 105.7, 103.5, 100.4, 97.2, 91.2, 87.6, 84.9, 83.3, 85.1, 91.6, 99, 106.5, 115.1],
  [106.7, 107.1, 107.3, 106.7, 104.7, 102.2, 98.9, 94.1, 88.1, 84.8, 83.6, 84.1, 88.1, 89, 90, 113.5, 113.5],
  [106.7, 107.1, 107.6, 107.3, 105.8, 103.8, 101.1, 96.7, 91.2, 87.8, 86.8, 87.8, 89.4, 97.4, 94.7, 101.6, 114.5],
  [106.7, 107.2, 108.2, 108.5, 108.3, 107.1, 105.1, 102.9, 100.4, 98, 96.8, 97, 96.4, 96.4, 97.6, 103.3, 114.7],
  [106.7, 107.5, 108.9, 110.1, 111, 111.2, 110.3, 109, 107.2, 105.7, 105.1, 105.8, 107.4, 105, 103.1, 105.9, 115.8],
  [106.7, 107.7, 109.3, 111.4, 113, 114.3, 114.6, 114.1, 113.1, 111.7, 111.1, 111.8, 113.6, 114.9, 109, 110.6, 116.9],
  [106.7, 107.6, 109.6, 111.7, 114, 115.7, 116.5, 116.5, 115.8, 114.7, 114, 114.7, 116.2, 117.1, 110.3, 112.7, 117.8],
  [106.7, 107.7, 109.6, 111.8, 114, 115.7, 116.5, 116.4, 115.6, 114.5, 113.9, 114.6, 116.1, 116.6, 111.3, 114.6, 121.1],
]
function raggio(a, s) {
  if (!raggi) {
    raggi = new Float32Array((NA + 1) * (NS + 1)); const g = new Float32Array(raggi.length)
    for (let i = 0; i <= NA; i++) for (let j = 0; j <= NS; j++) { const f = (180 - Math.abs(180 - i / NA * 360)) / 15, e = lim(j / NS * 144 / 9, 0, 16), k = Math.min(11, Math.floor(f)), h = Math.min(15, Math.floor(e)), u = f - k, v = e - h; raggi[i * (NS + 1) + j] = .001 * ((CRANIO[k][h] * (1 - v) + CRANIO[k][h + 1] * v) * (1 - u) + (CRANIO[k + 1][h] * (1 - v) + CRANIO[k + 1][h + 1] * v) * u) } g.set(raggi)
    for (let giro = 0; giro < 2; giro++) { for (let i = 0; i <= NA; i++) for (let j = 0; j <= NS; j++) { let t = 0, w = 0; for (let x = -2; x <= 2; x++) for (let y = -2; y <= 2; y++) { const p = 1 / (1 + x * x + y * y); t += g[((i + x + NA) % NA) * (NS + 1) + lim(j + y, 0, NS)] * p; w += p } raggi[i * (NS + 1) + j] = t / w } g.set(raggi) }
  }
  const x = ((a / PI2 % 1) + 1) % 1 * NA, y = lim(s / S1, 0, 1) * NS, i = Math.min(NA - 1, Math.floor(x)), j = Math.min(NS - 1, Math.floor(y)), u = x - i, v = y - j, k = i * (NS + 1) + j, h = k + NS + 1
  return (raggi[k] * (1 - v) + raggi[k + 1] * v) * (1 - u) + (raggi[h] * (1 - v) + raggi[h + 1] * v) * u
}
/** Un punto a distanza e dalla pelle. */
export const suTesta = (a, s, e = 0) => { const r = raggio(a, s) + e; return [Math.sin(s) * Math.sin(a) * r, Math.cos(s) * r, -Math.sin(s) * Math.cos(a) * r] }
/** Da quota a radianti: dove la testa, in quella direzione, è alta y. */
export const versoY = (a, y) => { // gli stessi conti di raggio(): la direzione non cambia, si cerca una volta sola (un colbacco lo chiede centomila volte)
  if (!raggi) raggio(0, 0); const x = ((a / PI2 % 1) + 1) % 1 * NA, i = Math.min(NA - 1, Math.floor(x)), u = x - i, w = 1 - u, A = i * (NS + 1), B = A + NS + 1; let s0 = 0.05, s1 = S1
  for (let g = 0; g < 18; g++) { const s = (s0 + s1) / 2, q = lim(s / S1, 0, 1) * NS, j = Math.min(NS - 1, Math.floor(q)), v = q - j, z = 1 - v; Math.cos(s) * ((raggi[A + j] * z + raggi[A + j + 1] * v) * w + (raggi[B + j] * z + raggi[B + j + 1] * v) * u) > y ? s0 = s : s1 = s }
  return s0
}
export const davanti = (a) => Math.abs(Math.atan2(Math.sin(a), Math.cos(a)))
/** L'orlo dei berretti: sopra le sopracciglia, giù fino a metà orecchio, poi la nuca. */
export const orlo = (a, su = 0) => { const q = davanti(a); return su * (.6 + .2 * Math.cos(q)) - .0065 + .0235 * Math.cos(q) }

// ───────── La maglia
const PUNTI = 112, FERRI = 64, FASCIA = 48 // punti in un giro, righe dello schema; dalla riga FASCIA in giù c'è il risvolto
const spia = (f, ...righe) => (i, j) => { const r = righe[((j % righe.length) + righe.length) % righe.length]; return r[((i % r.length) + r.length) % r.length] === '#' ? f : 0 }
const FIOCCO = spia(1, '.......#.......', '.....#.#.#.....', '...#..###..#...', '..##...#...##..', '...#.#.#.#.#...', '.#..#.###.#..#.', '..#..##.##..#..', '#######.#######', '..#..##.##..#..', '.#..#.###.#..#.', '...#.#.#.#.#...', '..##...#...##..', '...#..###..#...', '.....#.#.#.....', '.......#.......')
const GRECA = spia(1, '...#....', '..###...', '.##.##..', '##...##.', '#..#..##', '..###..#', '...#....', '........', '#.#.#.#.')
/** Il colore di un punto: (i attorno, j riga dalla cima) → 0 base, 1 secondo, 2 terzo. Dalla riga FASCIA in giù è il risvolto. */
const SCHEMI = {
  liscio: () => 0,
  melange: () => 0,
  righe: (i, j) => (j >= FASCIA ? 1 : j > 21 && j < 25 ? 1 : j > 26 && j < 29 ? 2 : j > 30 && j < 34 ? 1 : 0),
  fiocchi: (i, j) => (j >= FASCIA ? (j % 4 < 2 ? 1 : 0) : j < 10 ? 2 : j === 11 || j === 13 ? (i + (j >> 1)) % 2 : j > 17 && j < 33 && i % 16 < 15 ? FIOCCO(i % 16, j - 18) : j === 15 || j === 35 ? 1 : j === 37 || j === 39 ? ((i + (j >> 1)) % 2 ? 2 : 0) : 0),
  greca: (i, j) => (j < 3 || j > 17 ? 2 : j > 5 && j < 15 ? GRECA(i, j - 6) : 0),
}
function schema(nome, C, seme = 1) {
  const D = new Uint8Array(PUNTI * FERRI * 4), T = [C.base, C.secondo, C.terzo].map((c) => new THREE.Color(c)), q = new THREE.Color()
  for (let j = 0; j < FERRI; j++) for (let i = 0; i < PUNTI; i++) { q.copy(T[SCHEMI[nome](i, j)]); const m = nome === 'melange' ? 0.62 + 0.7 * caso(i * 1.3 + seme, j) : .90 + .16 * caso(i, j + seme) + .055*caso(i>>2,(j>>2)+seme); q.multiplyScalar(m); const s = q.convertLinearToSRGB(), k = (j * PUNTI + i) * 4; D[k] = Math.min(255, s.r * 255); D[k + 1] = Math.min(255, s.g * 255); D[k + 2] = Math.min(255, s.b * 255); D[k + 3] = 255 }
  const t = new THREE.DataTexture(D, PUNTI, FERRI); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t
}
/** uv della maglia: x = punti / 8, y = −righe / 8 (negli stessi punti cade lo schema). */
function lana(nome, C, seme) {
  const T = filato(), dis = schema(nome, C, seme), m = new THREE.MeshPhysicalMaterial({ ...T, bumpScale: 1.35, roughness: 1, sheen: 0.36, sheenRoughness: 0.78, sheenColor: new THREE.Color(C.base).lerp(new THREE.Color('#ffffff'), 0.25), specularIntensity: 0.35, side: THREE.DoubleSide, vertexColors: true })
  m.userData.schema = dis
  m.onBeforeCompile = (s) => {
    s.uniforms.uSchema = { value: dis }
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uSchema;').replace('#include <map_fragment>', `#include <map_fragment>
      { vec2 st=vec2(vMapUv.x,-vMapUv.y)*8.; float c=abs(fract(st.x)-.5); vec2 dim=vec2(${PUNTI}.,${FERRI}.); // il punto finisce a V: la riga sale verso i lati
        vec2 cella=(vec2(floor(st.x),floor(st.y-(.5-c)*1.1+.28))+.5)/dim; diffuseColor.rgb*=textureGrad(uSchema,cella,dFdx(st/dim),dFdy(st/dim)).rgb; }`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
  #if NUM_DIR_LIGHTS > 0
  { vec3 so_ = directionalLights[0].direction; float a_ = dot(nonPerturbedNormal, so_), b_ = dot(normal, so_) - max(a_, 0.); if (b_ > 0. && a_ < .25) normal = normalize(normal - so_ * b_ * (1. - smoothstep(0., .25, a_))); } // il rilievo non gira verso il sole una stoffa che gli dà le spalle: coi fori della mappa delle ombre faceva puntini bianchi
  #endif`)
  }
  m.customProgramCacheKey = () => 'lana'; return m
}

// ───────── I berretti di maglia
/** Una treccia: due capi che si scavalcano ogni 8 ferri. x: −1…1 nella colonna, y: ferri. Torna quanto sporge, 0…1. */
const treccia = (x, y) => { const f = y / 8 * PI; let h = 0; for (const s of [0, PI]) { const c = 0.4 * Math.cos(f + s), sopra = 0.8 + 0.2 * Math.sin(f + s), q = (x - c) / 0.36; h = Math.max(h, sopra * Math.sqrt(Math.max(0, 1 - q * q))) } return Math.max(h, 0.42 * Math.exp(-(((Math.abs(x) - 0.93) / 0.07) ** 2))) }
function* berretto(G, T, C, d, seme) {
  const Q = QUALITA_CAPPELLI, P = new Pelle(), corto = T.corto ?? 0, giri = Math.round(Q.giri[d] * (T.trecce && d < 2 ? 1.5 : 1)), nodo = (a, v) => T.trecce ? treccia((((a / PI2 + 0.5) * T.trecce) % 1) * 2 - 1, v * 47) * sfuma(0.02, 0.22, v) : 0
  // il sacco: aderente all'orlo, più lento salendo; in cima le otto diminuzioni e la stoffa che si raccoglie
  const lento = (a, v) => { const su = 1 - v, dietro = Math.max(0, -Math.cos(a)); return 0.0048 - 0.0008 * dietro * sfuma(0.7, 1, v) + T.cima * sfuma(0.12, 0.72, su) + (T.alto ?? 0) * sfuma(0.8, 0.12, v) + 0.0068 * nodo(a, v) + (T.risvolto ? 0 : 0.0042 * Math.max(0, Math.cos(a)) ** 0.6 * sfuma(0.3, 0.7, v)) + (T.dietro ?? 0) * dietro ** 1.5 * Math.exp(-(((v - 0.56) / 0.2) ** 2))
    + (0.0010 + 0.05 * (T.cima - 0.006)) * Math.sin(a * 5 + v * 5 + seme) * sfuma(0, 0.3, v) * sfuma(1, 0.6, v) + (T.dietro ? 0.0035 * Math.sin(v * 21 + 2 * Math.sin(a * 2)) * dietro * sfuma(0.1, 0.35, v) * sfuma(0.95, 0.6, v) : 0) - 0.0022 * (1 - Math.abs(Math.sin(a * 4))) ** 6 * sfuma(0.5, 0.15, v) * sfuma(0, 0.05, v) }
  // L'angolo del bordo è identico su ogni colonna di maglie. Calcolarlo una volta
  // permette di usare la stessa superficie per il tessuto e per la peluria.
  const angoli = Array.from({ length: giri }, (_, i) => { const a = i / giri * PI2 - PI; return versoY(a, orlo(a, corto)) })
  const imbocco = T.risvolto && angoli.map((s, i) => {
    const a = i / giri * PI2 - PI
    return versoY(a, orlo(a, corto) + T.risvolto) / s
  })
  function lungo(giro, a) {
    const x = (a / PI2 + .5) * giri, i = Math.floor(x), t = x - i
    return giro[i % giri] * (1 - t) + giro[(i + 1) % giri] * t
  }
  /** Il berretto morbido: aderente al capo, e la stoffa in più cade tonda sulla nuca, con due o tre pieghe che la tirano. */
  const morbido = (a, v, e = 0) => {
    const s = v * (v ? lungo(angoli, a) : 1), dietro = Math.max(0, -Math.cos(a)), S0 = .98
    // quanto si è vicini al centro della caduta: dietro, a metà fra la cima e l'orlo
    const d = Math.acos(lim(Math.sin(s) * Math.sin(S0) * Math.cos(a - PI - .16 * Math.sin(seme)) + Math.cos(s) * Math.cos(S0), -1, 1))
    const peso = Math.exp(-((d / .62) ** 2)) * sfuma(1, .74, v), sotto = Math.exp(-(((d - .46) / .30) ** 2)) * dietro * sfuma(.42, .66, v) * sfuma(1, .88, v)
    const cima = sfuma(.34, 0, v), fascia = sfuma(.76, .84, v)
    const pieghe = .0024 * Math.sin(s * 15 + .9 * Math.sin(a * 2 + seme) + .5 * Math.sin(a * 5)) * sotto + .0019 * (.5 + Math.sin(a * 3 + v * 7 + seme)) * sfuma(.1, .35, v) * sfuma(.86, .66, v)
    const spicchi = -.0021 * (1 - Math.abs(Math.sin(a * 4))) ** 5 * sfuma(.42, .12, v) * sfuma(0, .05, v), coste = fascia * (.0015 * Math.cos(a * 44) + .0001)
    const p = suTesta(v ? a : 0, s, .0050 + .0036 * sfuma(.92, .62, v) + T.cima * cima + spicchi + pieghe + coste + peso * T.cade * .62 + e)
    p[1] -= peso * T.cade * .42; p[2] += peso * T.cade * .34; p[0] += peso * .006 * Math.sin(seme * 2.1); return p
  }
  const sacco = (a, v, e = 0) => {
    if (T.cade) return morbido(a, v, e)
    const raccolta = sfuma(.66, .05, v), pence = Math.sin(a * 4 + .22 * Math.sin(5 * v)) ** 2
    const piega = raccolta * sfuma(0, .16, v) * (.0025 + (T.alto ?? 0) * .12) * (pence - .42)
    // Le trecce scompaiono sotto il risvolto a coste. L'imboccatura è
    // inclinata verso la nuca e comprime la lana sotto la toppa.
    const sopra = imbocco && lungo(imbocco, a)
    const torsione = .0016*Math.sin(11*a+seme+v*6)*sfuma(.27,.58,v)*sfuma(.89,.64,v)
    // La maglia si raccoglie in spicchi e scende più morbida sulla nuca.
    // Lungo le linee di diminuzione le due coste convergono.
    const pinza = Math.cos(4*a+.24*Math.sin(v*6))
    const cala = sfuma(.64,.13,v)*sfuma(0,.14,v)
    const spicchi = cala*(.0028-.0038*pinza**8)
    const nuca = .0028 * sfuma(.22,.7,v) * sfuma(1,.74,v) * Math.max(0,-Math.cos(a))
    const lana = lento(a, v) + piega + torsione + spicchi + nuca
    const schiacciata = T.risvolto ? Math.max(0, lana - .0052) * sfuma(sopra - .15, sopra - .045, v) : 0 // già stretta quando entra nel risvolto: se no lo buca e il bordo sembra strappato
    const p = v === 0 ? suTesta(0, 0, lento(0, 0) + e) : suTesta(a, v * lungo(angoli, a), lana - schiacciata + e)
    // La tensione del filato arrotonda la salita dalla tempia alla sommità.
    // Una cupola ellittica raccoglie la lana al di sopra delle ossa parietali.
    const sommo = .1045 + T.cima + (T.alto ?? 0)
    const ascissa = p[0]/.111, ordinata = (p[2]-.005)/.133
    const calotta = sommo * Math.sqrt(Math.max(0, 1-ascissa*ascissa-ordinata*ordinata))
    const oltre = sfuma(.024,.092,p[1]) * sfuma(.96,.54,v)
    p[1] += Math.max(-.002,Math.min(.005,calotta-p[1])) * oltre * .82
    // La cima del modello morbido ricade sulla nuca. La piega laterale cambia
    // con chi lo porta, lasciando ferme la fronte e l'imboccatura.
    const cede = T.dietro ?? 0
    p[0] += raccolta * (.003 + cede * .28) * Math.sin(seme)
    p[1] -= cede * (raccolta * .25 + 1.15 * sfuma(-.015, .105, p[2]) * sfuma(.03, .085, p[1])) // verso la nuca la stoffa scende in tondo: prima restava in piano e il berretto sembrava una scatola
    // Piccolo rigonfiamento di lana libera fra fronte e cucitura.
    p[1] += .0038 * raccolta * (1-.32*Math.sin(a*3+seme)*sfuma(0,.3,v))
    p[2] += raccolta * (cede * 1.1 + (T.alto ?? 0) * .36)
    return p
  }
  const righe = 47
  const dove = (u) => (u - 0.5) * PI2, uv = (u, r) => [u * PUNTI / 8, -r / 8]
  yield* P.stendiPiano(giri, Math.round(Q.file[d] * (T.trecce && d < 2 ? 2 : 1)), (u, v) => sacco(dove(u), v), (u, v) => uv(u, v * righe), (u, v) => { const o = (T.trecce ? 1 - 0.5 * sfuma(0.02, 0.22, v) * (1 - nodo(dove(u), v)) ** 1.5 : 1) * (T.risvolto ? 1 - 0.45 * Math.exp(-(((v - (1 - T.risvolto / 0.2)) / 0.03) ** 2)) : 1); return [o, o, o] }, { giro: true })
  // L’etichetta comprime appena le coste. Bordo, fibre e cucitura usano lo
  // stesso profilo, anche sulle coste laterali più inclinate.
  function costa(a, h, e, rialzo = 0) {
    const c = Math.abs((((a / PI2 + .5) * 28) % 1) * 2 - 1)
    const onda = .0022 * Math.sin(a * 3 + seme) + .0012 * Math.sin(a * 7 + seme * 2)
    // Il risvolto resta più basso alla tempia. Il bordo alto risale
    // gradualmente verso la nuca, senza un gradino davanti all'orecchio.
    const orecchio = Math.sin(a)**4
    const y = orlo(a, corto) + h * T.risvolto + onda * sfuma(.5, 1, h)
      + .0064 * orecchio * sfuma(.03,.93,h) - .0028 * Math.cos(a) * (1-h)
    const cresta = (.0024 * (1 - c ** 2.4) - .001) * sfuma(.002, .008, e)
    const premuta = sfuma(.2, .14, Math.abs(a - .62)) * sfuma(.32, .21, Math.abs(h - .49))
    // La costa si tende alla tempia, si incurva attorno all'orecchio.
    // Si stringe solo il lato esterno, senza far entrare il bordo nella testa.
    const tempia = Math.sin(a)**4 * sfuma(.004,.012,e)
    const spessore = e - .0025*tempia + cresta * (1 - .84 * premuta) - .006 * Math.max(0, -Math.cos(a)) * sfuma(.9, 0, h)
    return suTesta(a, versoY(a, y), spessore + .0012 * Math.sin(a * 4 + seme) * h + rialzo)
  }
  if (T.risvolto) { // il risvolto a coste: scende sulla pelle, gira all'orlo e risale, più grosso; le coste sono vere
    const prof = [[0.35, 0.0008], [0.1, 0.0012], [-0.045, 0.0034], [-0.07, 0.0068], [-0.045, 0.0102], [0.1, 0.0122], [0.5, 0.0128], [0.85, 0.0124], [0.985, 0.0106], [1.0, 0.0074], [0.93, 0.0046]], n = prof.length - 1, nv = [26, 14, 6][d], coste = 28
    const pr = (v) => {
      const x=v*n, i=Math.min(n-1,Math.floor(x)), t=x-i
      return [0,1].map(k=>{
        const a=prof[Math.max(i-1,0)][k], b=prof[i][k], c=prof[i+1][k], e=prof[Math.min(n,i+2)][k]
        return b+.5*t*(c-a+t*(2*a-5*b+4*c-e+t*(3*(b-c)+e-a)))
      })
    }
    yield* P.stendiPiano(giri, nv, (u, v) => costa(dove(u), ...pr(v)),
      (u, v) => { const [h] = pr(v); return uv(u, FASCIA + 1 + (1 - h) * 13) }, (u, v) => { const c = Math.abs(((u * coste) % 1) * 2 - 1), o = 1 - 0.5 * c ** 5; return [o, o, o] }, { giro: true })
  } else { const o = 0.0032; yield* P.stendiPiano(giri, [10, 6, 3][d], (u, v) => { const a = dove(u), g = v * PI2, s = lungo(angoli, a) - 0.012; return suTesta(a, s + Math.sin(g) * o * 5.2 + 0.014, 0.0030 + 0.0012 * Math.max(0, Math.cos(a)) ** 0.6 + Math.cos(g) * o) }, (u, v) => uv(u, FASCIA + 2 + v * 6), null, { giro: true }) } // l'orlo a tubolare
  const peli = [], nappe = [], tinte = [C.base, C.secondo, C.terzo].map(lin)
  if (T.orecchie) for (const l of [1, -1]) { // i paraorecchi con la treccia
    const a0 = l * 1.62, y0 = orlo(a0, corto) + 0.012, alto = 0.082, largo = (v) => 0.047 * Math.sqrt(Math.max(0, 1 - Math.max(0, (v - 0.25) / 0.75) ** 2.6)) + 0.002, p = (u, v, e) => { const y = y0 - v * alto, az = a0 + (u - 0.5) * 2 * largo(v) / 0.1; const q = versoY(az, Math.max(-0.075, y)), r = Math.sin(q) * raggio(az, q) + e + .0022; return [Math.sin(az) * r, y, -Math.cos(az) * r] }
    const lati = [24, 14, 8][d], file = [18, 12, 6][d]
    const orlato = (u, v, s) => { // da lontano manca la passamaneria: il paraorecchi ne prende lo spessore
      const bordo = Math.max(Math.abs(2 * u - 1), v)
      return p(u, v, (d === 2 ? .0060 : .0048) + s * .0024 * Math.sqrt(Math.max(0, 1 - bordo ** 8)))
    }
    for (const [s, k] of [[1, 1], [-1, .55]]) {
      yield* P.stendiPiano(lati, file, (u, v) => orlato(u, v, s),
        (u, v) => [(1.5 - u * 2) * 20 / 8, -(FASCIA + 1 + v * 14) / 8],
        () => [k, k, k], { rovescia: s < 0 })
    }
    yield; if (d < 2) {
      // La passamaneria termina nel nodo in cima alla treccia.
      const giu = p(.5, 1, .0048), n = d ? 33 : 46
      nappe.push(giu)
      const filo = (u, v) => [v * 5, -(FASCIA + 2 + u * 2) / 8]
      const bordo = Array.from({ length: file * 2 + 1 }, (_, i) =>
        p(i === file ? .5 : i < file ? 0 : 1, 1 - Math.abs(1 - i / file), .0048))
      P.tubo(bordo, .0022, d ? 4 : 6, filo)
      const passo = (t, g, r) => [
        giu[0] + Math.sin(g) * .0042 * r + l * .006 * t,
        giu[1] - t * .17,
        giu[2] + Math.sin(g * 2) * .0026 * r - (.017 + l * .006 * Math.sin(seme)) * Math.sin(t * PI),
      ]
      for (let c = 0; c < 3; c++) P.tubo(Array.from({ length: n }, (_, i) => {
        const t = i / (n - 1)
        return passo(t, t * 26 + c * PI2 / 3, sfuma(0, .055, t) * sfuma(1, .95, t))
      }), .0033, d ? 5 : 6, filo)
      for (const t of [0, 1]) {
        const h = t ? -.05 : -.025
        P.tubo([passo(t + h, 0, 0), passo(t + h + .04, 0, 0), passo(t + h + .08, 0, 0)],
          v => .005 + .0013 * Math.sin(v * PI), 8, filo)
      }
      ciuffo(peli, passo(1.086, 0, 0), .02, d ? 90 : 420, tinte, d ? .004 : .0017)
    }
  }
  yield; const stoffa = P.forma(); yield; pezzo(G, stoffa, lana(T.disegno, C, seme)); yield
  if (T.pompon) { const cima = sacco(0, 0), O = [cima[0], cima[1] + T.pompon * 0.72, cima[2]], n = Q.pompon[d], palla = new Pelle(), col = lin(C.pompon ?? C.secondo)
    if (d < 2) G.userData.lanaMobile = { cima, r:T.pompon, nappe }
    ciuffo(peli, O, T.pompon * 1.08, n, [C.pompon ?? C.secondo, C.pompon ?? C.secondo, C.pompon ?? C.terzo].map(lin), d ? 0.0056 : 0.0021)
    if (n) {
      apriFili(peli, n, T.pompon, seme)
      const r = T.pompon * .66
      yield; palla.stendi([20, 14][d], [12, 8][d], (u, v) => [
        O[0] + Math.cos(u * PI2) * Math.sin(v * PI) * r,
        O[1] + Math.cos(v * PI) * r,
        O[2] + Math.sin(u * PI2) * Math.sin(v * PI) * r
      ], undefined, () => col.map(x => x * .4), { giro: true })
    } else sagomaPompon(palla, O, T.pompon, col, seme)
    pezzo(G, palla.forma(), fibra())
  }
  yield* peluria(peli, Q.peluria[d], (i) => { const a = (caso(i, 21) - .5) * PI2, v = Math.sqrt(caso(i, 22)); if (T.risvolto && v > 0.72) { const h = (v - 0.72) / 0.28; return [(e) => costa(a, h, .01245, e), tinte[SCHEMI[T.disegno](0, FASCIA + 5)]] } return [(e) => sacco(a, v, e), tinte[SCHEMI[T.disegno](Math.floor((a / PI2 + 0.5) * PUNTI), Math.floor(v * righe))]] })
  if (peli.length) pezzo(G, yield* peloPiano(peli), fibra(), d === 0)
  yield
  // l'etichetta di stoffa cucita sul risvolto
  if (d < 2 && T.risvolto) {
    const B = new Banco(2 - d)
    etichetta(B, (u, v, e) => costa(.62 + (u - .5) * .30, .7 - .42 * v, .0128, (d ? .0007 : .00115) + e),
      T.trecce ? 1 : T.corto ? 2 : 0)
    G.add(finito(B.maglia(false)))
  }
}
function* peluria(peli, n, f) { for (let i = 0; i < n; i++) { if (i % 800 === 0) yield; const [p, c] = f(i), a = p(0), b = p(0.01); peli.push({ p: a, d: [0, 1, 2].map((k) => (b[k] - a[k]) * 100 + (caso(i, 23 + k) - 0.5) * 2.4), l: 0.0025 + 0.004 * caso(i, 27), w: 0.0002, c: c.map((x) => Math.min(1, x * 1.2 + 0.01)), giu: [0, (caso(i, 28) - 0.6) * 0.003, 0] }) } }
const finito = (m) => { m.userData.finito = true; return m }
const MARCHI = ['CIMA', 'LARICE', 'BORA']
function etichetta(B, p, n = 0) {
  const z = tipografia().zona(`etichetta:${n}`, 128, 80, (x, w, h) => { x.fillStyle = '#17191d'; x.fillRect(0, 0, w, h); x.strokeStyle = '#d9dde2'; x.lineWidth = 2; x.setLineDash([5, 4]); x.strokeRect(5, 5, w - 10, h - 10); x.setLineDash([]); x.fillStyle = '#f2f4f6'; x.beginPath(); x.moveTo(w * 0.28, h * 0.52); x.lineTo(w * 0.44, h * 0.2); x.lineTo(w * 0.54, h * 0.38); x.lineTo(w * 0.61, h * 0.27); x.lineTo(w * 0.74, h * 0.52); x.fill(); x.font = '800 22px "Barlow Condensed", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(MARCHI[n % 3], w / 2, h * 0.72) })
  B.con('#ffffff', 'tessuto')
  B.griglia(8, 4, (u, v) => p(u, v, .00035 * Math.sin(u * PI) * Math.sin(v * PI)), { zona: z, stampa: (u, v) => [1 - u, 1 - v], metri: [.03, .02] })
  B.con('#17191d', 'tessuto')
  for (const l of [0, 1]) {
    B.griglia(8, 1, (u, v) => p(u, l, -.0034 * v), { rovescia: !l })
    B.griglia(4, 1, (u, v) => p(l, u, -.0034 * v), { rovescia: !!l })
  }
}

// ───────── La fascia: due strati di maglia, più alta sulle orecchie
function* fascia(G, T, C, d, seme) {
  const P = new Pelle(), Q = QUALITA_CAPPELLI, mezzo = (a) => { const c = Math.cos(davanti(a)); return .0025 + (c > 0 ? .030 : .005) * c * c } /* il bordo di sopra è in piano, quello di sotto scende sulle orecchie: come pressioneLana() in filamenti.js */, alto = (a) => .022 + .016 * Math.exp(-(((davanti(a) - 1.6) / .7) ** 2)) + .004 * Math.max(0, Math.cos(davanti(a))), nv = [30, 18, 8][d]
  yield* P.stendiPiano(Q.giri[d], nv, (u, v) => {
    const a = (u - .5) * PI2, g = v * PI2, c = Math.cos(g), s = Math.sin(g)
    const h = Math.sign(c) * Math.abs(c) ** .42, k = Math.sign(s) * Math.abs(s) ** .6
    const y = mezzo(a) + h * alto(a)
    // Due cordoncini di maglia ribattuti ai bordi e una ripresa dietro la nuca.
    const costa = .002 * Math.exp(-(((Math.abs(h) - .943) / .046) ** 2))
    const chiusura = -.0016 * Math.exp(-(((PI - Math.abs(a)) / .042) ** 2))
    const r = .0044 + .0036 * Math.exp(-(((davanti(a) - 1.57) / .3) ** 2)) + k * .0032 - .0034 * sfuma(-.35, -1, h) * sfuma(.5, 1.1, davanti(a)) + (.0007 * Math.sin(a * 9 + seme) + costa + chiusura) * Math.max(0, k)
    return suTesta(a, versoY(a, y), r)
  }, (u, v) => [u * PUNTI / 8, -(v < 0.5 ? v * 2 * 21 : 21 + (v - 0.5) * 4) / 8], (u, v) => (v < 0.5 ? [1, 1, 1] : [0.5, 0.5, 0.5]), { giro: true, rovescia: false })
  yield; const stoffa = P.forma(); yield; pezzo(G, stoffa, lana(T.disegno, C, seme)); yield
  const peli = [], tinte = [C.base, C.secondo, C.terzo].map(lin); yield* peluria(peli, Q.peluria[d] >> 1, (i) => { const a = caso(i, 21) * PI2, v = caso(i, 22); return [(e) => suTesta(a, versoY(a, mezzo(a) + (1 - 2 * v) * alto(a)), 0.0084 * (1 - (2 * v - 1) ** 6) + e), tinte[SCHEMI[T.disegno](Math.floor((a / PI2 + 0.5) * PUNTI), Math.floor(v * 21))]] }); if (peli.length) pezzo(G, yield* peloPiano(peli), fibra(), false)
  if (d < 2) { const B = new Banco(2 - d); etichetta(B, (u, v, e) => { const a = -1.9 + (u - 0.5) * 0.28; return suTesta(a, versoY(a, mezzo(a) + 0.010 - v * 0.02), .0094 + .0016 * Math.exp(-(((davanti(a) - 1.57) / .3) ** 2)) + e + .0007 * Math.sin(a * 9 + seme)) }, 1); G.add(finito(B.maglia(false))) }
}

// ───────── Il cappellino: sei spicchi cuciti, visiera curva a doppio strato, dietro l'asola con la fibbia
function cappellino(G, T, C, d) {
  const B = new Banco(2 - d), nu = [96, 60, 30][d], nv = [26, 16, 8][d], fondo = (a) => { const q = davanti(a); return 0.034 - 0.034 * sfuma(0.7, 1.7, q) - 0.012 * sfuma(1.8, 2.8, q) }, asola = (a) => { const q = PI - davanti(a); return q < 0.44 ? 0.05 * Math.sqrt(1 - (q / 0.44) ** 2) : 0 }
  const cresce = (a, v) => 0.0076 + 0.013 * Math.max(0, Math.cos(a)) ** 0.7 * sfuma(1, 0.6, v) * sfuma(0, 0.45, v) + 0.006 * sfuma(1, 0.5, v) - 0.0014 * Math.max(0, -Math.cos(a)) * sfuma(0.6, 1, v), solco = (a) => Math.abs(((a / PI2 * 6) % 1 + 1) % 1 - 0.5) * PI2 / 6 // distanza dalla cucitura
  const dove = (u) => (u - .5) * PI2
  const angolo = (a) => versoY(a, fondo(a) + asola(a))
  const su = (a, v, e = 0, s1 = angolo(a)) => {
    const s = v * s1, w = solco(a) * Math.sin(s) * .1
    const teso = sfuma(.35, 1, v) * sfuma(.6, 1.4, davanti(a))
    // I due pannelli davanti mantengono la forma sotto il ricamo.
    // Sul retro la tela si raccoglie tra gli occhielli e la fibbia.
    const pieghe = teso * (.0025*Math.sin(9*a + v*3)*Math.sin((1-v)*PI*5)
      + .0015*Math.sin(17*a - v*8)*sfuma(.55,.95,v)*sfuma(1,.92,v))
    return suTesta(a, s, cresce(a, v) + e + pieghe - .0011 * Math.exp(-((w / .0013) ** 2)) + .0007 * Math.exp(-(((w - .004) / .002) ** 2)))
  }
  const fuori = nu * (d ? 1 : 2), spessore = d === 1 ? .0026 : .0018
  const calotta = B.n
  const colonne = Array.from({ length: fuori + 1 }, (_, i) => angolo(dove(i / fuori)))
  // Stesse colonne attorno alla testa. La fodera può saltare una
  // fila in altezza, ma incontra esattamente il bordo sotto ogni piega.
  for (const [e, lato] of [[0, true], [-spessore, false]]) {
    B.con(lato ? C.base : '#1c1e22', 'tessuto')
    B.griglia(fuori, lato || d === 2 ? nv : nv >> 1,
      (u, v) => su(dove(u), v, e, colonne[Math.round(u * fuori)]), { giro: true, metri: [1.4, .38], rovescia: !lato })
  }
  if (d < 2) {
    B.con(C.base, 'tessuto')
    B.griglia(fuori, 1, (u, v) => su(dove(u), 1, -spessore * v, colonne[Math.round(u * fuori)]), { giro: true, metri: [1.4, .005] })
    const bordo = Array.from({ length: d ? 15 : 33 }, (_, i, p = d ? 14 : 32) => su(PI + (i / p - .5) * .96, 1, -.0004))
    B.tubo(bordo, .00165, 5)
    if (!d) {
      B.con(C.filo ?? C.secondo, 'corda')
      for (let k = 0; k < 6; k++) for (const l of [-1, 1]) {
        const a = (k + .5) / 6 * PI2, n = 34, s = angolo(a)
        for (let i = 2; i < n; i++) {
          const v = i / n, w = .004 / (.1 * Math.sin(Math.max(.1, v * s)) + .004)
          B.tubo([su(a + l * w, v, .0004), su(a + l * w, v + .55 / n, .0004)], .00035, 3, { tappi: false })
        }
      }
      // Occhielli ricamati ai lati e dietro, col centro incassato e scuro.
      for (const a of [-2, -1, 1, 2].map(k => k * PI / 3)) {
        const occhio = (u, r, e) => su(a + .049 * r * Math.cos(u * PI2), .46 + .021 * r * Math.sin(u * PI2), e)
        B.con('#14171a', 'tessuto')
        B.griglia(12, 1, (u, v) => occhio(u, .7 * v, .0006), { giro: true, rovescia: true })
        B.con(C.base, 'corda')
        B.tubo(Array.from({ length: 13 }, (_, i) => occhio(i / 12, .87, .00045)), .0012, 6, { tappi: false })
      }
    }
    if (d === 1) {
      B.con(new THREE.Color(C.base).lerp(new THREE.Color(C.filo ?? C.secondo), .15).getHex(), 'corda')
      spicchi(B, calotta, fuori, nv)
    }
    B.con(C.base, 'tessuto'); const c = suTesta(0, 0.002, cresce(0, 0)); B.qui([c[0], c[1] - 0.001, c[2]], [], () => B.tornio([[0, 0.0052], [0.004, 0.0046], [0.0068, 0.0022], [0.0074, 0]], 16))
    // Nastro regolabile da 14 mm. Passa sopra il traversino della fibbia
    // e sotto le sbarrette esterne. Gli orli lo chiudono anche dal basso.
    const nastro = (u, v, e = 0) => {
      const q = (u - .5) * .95, a = PI + q, y = fondo(a) + .002 + v * .014
      const k = .0016 + .0036 * Math.exp(-(((q - .12) / .033) ** 2)) - .003 * sfuma(.4, .475, Math.abs(q))
      return suTesta(a, versoY(a, y), k + e)
    }
    const p = d ? 22 : 46
    B.con(C.base, 'tessuto')
    B.griglia(p, 3, (u, v) => nastro(u, v), { metri: [.11, .014], rovescia: true })
    for (const v of [0, 1]) B.tubo(Array.from({ length: p + 1 }, (_, i) => nastro(i / p, v, -.00045)), .0009, 4)
    const f = nastro(.5 + .12 / .95, .5, -.0018)
    B.con('#b9bfc5', 'zinco')
    B.qui(f, [0, -.12, 0], () => {
      for (const y of [-.0087, .0087]) B.scatola([.017, .0022, .0022], [0, y, 0], null, .0008)
      for (const x of [-.0075, 0, .0075]) B.scatola([.0022, .018, .0022], [x, 0, 0], null, .0008)
    })
  }
  // la visiera
  const visiera = (u, v, e = 0) => {
    const t = (u - .5) * 2, q = (t + Math.sin(t * PI / 2)) * .5, a = q * 1.12
    const r = suTesta(a, versoY(a, fondo(a) + .003), .0045 + .0013 * sfuma(0, .12, v))
    const av = (.004 + .067 * Math.sqrt(Math.max(0, 1 - Math.abs(q) ** 2.5))) * v
    const x = r[0] * (1 + .084 * v), curva = -.024 * (x / .09) ** 2 * (.35 + .65 * v) * v
    return [x, r[1] + curva - .10 * av + e, r[2] - av]
  }
  const larghezza = [48, 28, 14][d], lunghezza = [16, 9, 4][d]
  const rilievo = v => d ? 0 : .00035 * Math.cos(v * PI2 * 7) * sfuma(.08, .2, v) * sfuma(1, .93, v)
  B.con(C.visiera ?? C.base, 'tessuto')
  const inizio = B.n
  B.griglia(larghezza, lunghezza, (u, v) => visiera(u, v, .0014 + rilievo(v)), { metri: [.46, .16] })
  B.con(C.sotto ?? '#3a4a3c', 'tessuto')
  B.griglia(larghezza, lunghezza, (u, v) => visiera(u, v, -.0014), { metri: [.46, .16], rovescia: true })
  B.con(C.visiera ?? C.base, 'tessuto')
  const profilo = Array.from({ length: larghezza + 1 }, (_, i) => visiera(i / larghezza, 1))
  B.tubo(profilo, .0019, 6)
  if (d < 2) {
    for (const l of [0, 1]) B.griglia(lunghezza, 1, (u, v) => visiera(l, u, v * (.0028 + rilievo(u)) - .0014), { rovescia: !l })
    B.griglia(larghezza, 1, (u, v) => visiera(u, 0, v * .0028 - .0014))
    const filo = new THREE.Color(C.visiera ?? C.base).lerp(new THREE.Color(C.filo ?? C.secondo), .24)
    B.con(filo.getHex(), 'corda')
    if (!d) impuntura(B, inizio, larghezza, lunghezza, .79, 58)
    impuntura(B, inizio, larghezza, lunghezza, .93, d ? 40 : 62)
  }
  // la toppa ricamata davanti
  const z = treTinte('toppa', 192, 128, (x, w, h, T) => { x.fillStyle = T.fondo; x.fillRect(0, 0, w, h); x.fillStyle = T.segno; x.beginPath(); x.roundRect(0, 0, w, h, 26); x.fill(); x.lineWidth = 9; x.strokeStyle = T.fondo; x.beginPath(); x.roundRect(6, 6, w - 12, h - 12, 21); x.stroke(); x.fillStyle = T.fondo; x.beginPath(); x.moveTo(w * 0.14, h * 0.62); x.lineTo(w * 0.36, h * 0.2); x.lineTo(w * 0.5, h * 0.44); x.lineTo(w * 0.62, h * 0.28); x.lineTo(w * 0.86, h * 0.62); x.fill(); x.font = 'italic 800 32px "Barlow Condensed", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('SPIGOLO', w / 2, h * 0.78); }, { passo: 3, scuro: 0.12, chiaro: 0.12 }) // una sola per tutti: i colori li mette ricamo()
  if (d < 2) ricamo(B, C, d, z, su)
  G.add(finito(B.maglia()))
}

// ───────── Il cappuccio della giacca, tirato su: tre teli cuciti, bordo rinforzato, cordino coi fermi; dentro la fodera
function cappuccio(G, T, C, d) {
  const B = new Banco(2 - d), nu = [90, 54, 26][d], nv = [44, 26, 12][d]
  // t: giro attorno all'apertura del viso (0 in cima, ±1 sotto il mento), k: da 0 (bordo) a 1 (cucitura dietro)
  const giu = -0.182, punto = (t, k, e = 0) => {
    const th = t * PI * (0.985 + 0.015 * sfuma(0.02, 0.25, k)), ap = 0.93 + 0.02 * Math.cos(th) - 0.05 * Math.sin(th) ** 2, ps = ap + (PI - ap) * k, dx = Math.sin(ps) * Math.sin(th), dy = Math.sin(ps) * Math.cos(th), dz = -Math.cos(ps), a = Math.atan2(dx, -dz), s = Math.acos(lim(dy, -1, 1))
    let r = raggio(a, Math.min(s, 2.25)) + 0.011 + 0.012 * Math.max(0, dy) * sfuma(0, 0.4, k) + 0.013 * Math.max(0, dz) + 0.045 * sfuma(-0.42, -0.85, dy) + e
    const polo = sfuma(1, 0.8, k); r += 0.0045 * polo * Math.sin(k * 17 + 3 * Math.cos(th * 2)) * sfuma(0.25, 0.7, Math.abs(t)) * sfuma(0.05, 0.3, k) + 0.003 * polo * Math.sin(th * 7 + k * 9) * sfuma(0.5, 0.9, k) - 0.0016 * Math.exp(-(((Math.abs(dx) * r - 0.045) / 0.0018) ** 2)) * sfuma(0.06, 0.12, k) * (dy > -0.4 ? 1 : 0)
    // Tensione dell'elastico sul bordo, soffietti dal collo all'orecchio.
    const allaccio = Math.abs(t), coppe = sfuma(.39, .78, allaccio) * sfuma(1, .84, allaccio)
    const piega = allaccio - .14 * k + .027 * Math.sin(k * 8 + th)
    r += .0033 * Math.exp(-(((k - .039) / .025) ** 2))
      + .0022 * Math.sin(26 * th + k * 18) * sfuma(.105, 0, k) * sfuma(.28, .55, allaccio)
      + .009 * coppe * Math.sin(piega * 41) * sfuma(.04, .25, k) * sfuma(.78, .35, k)
    // Due impunture incassate lungo i lembi del pannello centrale.
    const distanza = allaccio - (.143 - .041*Math.sin(k*PI) + .089*k**4)
    r += (.0024*Math.exp(-((distanza/.039)**2)) - .0021*Math.exp(-(((distanza-.052)/.044)**2))) * sfuma(.01,.13,k)*sfuma(.98,.82,k)
    const p = [dx * r, dy * r, dz * r]
    // Riprese del tessuto dietro l'orecchio. La camera d'aria prosegue
    // verso la nuca e il soffietto si allarga solo all'attacco del collo.
    const dietro = sfuma(.005,.11,p[2])
    const collo = sfuma(-.046,-.158,p[1])
    const lato = Math.abs(dx)
    const ripresa = Math.sin(58*p[1] - 13*p[2] + .52*dx)
    const mantice = .013*collo + .006*collo*ripresa
    p[0] += dx * (mantice + .006*sfuma(.34,.82,lato)*sfuma(.13,.01,Math.abs(p[1]+.016)))
    p[2] += dietro * (.010 + .009*collo + .006*ripresa*collo)
    p[1] += dietro * (.007*sfuma(.025,.11,p[1]) - .013*collo)
    // Nel punto alto del viso il bordo segue l'arcata anziché un cerchio.
    p[1] += .0055 * sfuma(.40,.16,allaccio)*sfuma(.28,0,k)
    // Un becco corto sopra la fronte, stondato ai lati. La fodera segue
    // il becco e non arretra alla prima piega.
    const becco = sfuma(.36, 0, allaccio) * sfuma(.21, 0, k)
    p[2] -= .029 * becco
    p[1] += .005 * becco
    if (p[1] < giu) {
      const q = giu / p[1], w = 1 + .57 * (1 - q)
      p[0] *= w; p[2] *= w; p[1] = giu - .006 * (1 - q) - .009*dietro
    }
    return p
  }
  const dv = (u) => u * 2 - 1, v2 = (v) => v ** 1.25
  B.con(C.base, 'tessuto')
  B.griglia(nu, nv, (u, v) => punto(dv(u), v2(v)), { metri: [1.4, .60], rovescia: true })
  B.con(C.fodera ?? '#23262b', 'tessuto')
  // La fodera visibile resta densa fino al risvolto.
  B.griglia(nu, d === 2 ? nv >> 1 : Math.round(nv * .29), (u, v) => punto(dv(u), v ** 1.8, -.0035), { metri: [1.4, .60] })
  const giro = (k, e, da = -1, a = 1, n = [72, 44, 22][d]) => Array.from({ length: n + 1 }, (_, i) => punto(da + (a - da) * i / n, k, e))
  B.con(C.base, 'tessuto')
  B.tubo(giro(0, -.0015), .0036, 8)
  // Patta del sottomento sull'apertura dei due lembi.
  B.griglia(2, d ? 2 : 5, (u, v) => {
    const p = punto(1, v * .19, -.001)
    p[0] *= (2 * u - 1) * 1.1
    return p
  }, { metri: [.016, .06], rovescia: true })
  if (d < 2) {
    // Bordo della coulisse e due cuciture che scendono lungo il pannello centrale.
    B.con(C.secondo, 'tessuto')
    B.tubo(giro(.075, .0006), .0011, 5)
    const n = d ? 12 : 29
    for (const l of [-1, 1]) {
      B.con(C.base, 'corda')
      B.tubo(Array.from({ length: n + 1 }, (_, i) => {
        const t = i / n
        return punto(l * (.143 - .041 * Math.sin(t * PI) + .089 * t ** 4), .075 + .847 * t, .0004)
      }), .0012, 5)
      const a = punto(l * .80, .03, .002)
      const filo = (h, dx, dz) => [a[0] + l * dx, a[1] - h, a[2] - dz]
      // Fermo a pressione e terminale gommato, calzati sullo stesso cordino.
      const f = [a, filo(.012, .004, .008), filo(.028, .004, .01), filo(.05, .003, .01), filo(.085, -.004, .006)]
      B.con('#0f1114', 'corda')
      B.curvo(f, .0016, 6, 4)
      B.con('#1c1f24', 'pvc')
      B.tubo([filo(.077, -.0024, .007), f[4]], .0025, 7)
      B.qui(f[2], [], () => {
        B.tubo([[0, -.008, 0], [0, .007, 0]], .0052, 10)
        B.con(C.secondo, 'pvc')
        B.tubo([[0, .007, 0], [0, .0115, 0]], .0034, 8)
      })
      B.con('#c3c8cc', 'zinco')
      B.anello(.0032, .0011, a, [0, -l * .8, 0], 12, 5)
    }
    B.con('#c9ced3', 'rifrangente')
    B.tubo(giro(.42, .0004, -.16, .16, 12), .0016, 5)
  }
  G.add(finito(B.maglia()))
}

// ───────── Fuori
const TINTE = ['#b3202a', '#1d3f78', '#d9a21b', '#2f6b46', '#e9e4d8', '#22262c', '#c9572a', '#5b2f63', '#3f8f9c', '#8a8f98', '#d9688f', '#7a4a2a']
const DI_CASA = { trecce: ['#e6dcc6', '#e6dcc6', '#cdbf9f'], pompon: ['#ba1619', '#f3ece0', '#1b2c4f'], marinaio: ['#28436b', '#28436b', '#28436b'], morbido: ['#8a8d93', '#8a8d93', '#8a8d93'], norvegese: ['#1f3a5f', '#efe9dc', '#b3202a'], cappellino: ['#1d2a3a', '#e9e4d8', '#c9572a'], fascia: ['#b3202a', '#f3ece0', '#1b2c4f'], cappuccio: ['#1f3a5f', '#e07a1f', '#23262b'] }
const chiaro = (c) => { const q = new THREE.Color(c); return q.r * 0.3 + q.g * 0.6 + q.b * 0.1 }
/** Un cappello che sta bene, sempre lo stesso per lo stesso numero. */
export function abbinaCappello(n, { tipo = null } = {}) {
  const c = (k) => caso(n * 1.7 + 5, k), scegli = (l, k) => l[Math.floor(c(k) * l.length) % l.length], base = scegli(TINTE, 2), lontani = TINTE.filter((t) => Math.abs(chiaro(t) - chiaro(base)) > 0.12), secondo = scegli(lontani, 3), terzo = scegli(TINTE.filter((t) => t !== base && t !== secondo), 4)
  return { tipo: tipo ?? scegli(['pompon', 'trecce', 'marinaio', 'marinaio', 'morbido', 'norvegese', 'cappellino', 'fascia'], 1), colori: { base, secondo, terzo, seme: Math.floor(c(6) * 90) } }
}
/** Quelli da festa stanno in src/cappelli-festa.js: non si pescano a caso, li mette solo il guardaroba. */
const FESTA = { tirolese: [tirolese, '#2c4030', '#8c1d1a', '#d9b45a'], colbacco: [colbacco, '#5a3f2a', '#5c2a22', '#3a2718'], corna: [corna, '#eeeae2', '#1a1714', '#d9a0a0'] }
/** Lo stesso di cappello(), a passi: i cappelli di pelo costano troppo per un quadro solo. */
export function* cappelloPiano(tipo, colori = {}, dettaglio = 0) { const f = { colbacco: colbaccoPiano, corna: cornaPiano }[tipo]; if (!f) return FESTA[tipo] ? cappello(tipo, colori, dettaglio) : yield* dilana(tipo, colori, dettaglio); const [, base, secondo, terzo] = FESTA[tipo], G = new THREE.Group(); yield* f(G, { base, secondo, terzo, ...colori }, dettaglio, colori.seme ?? 1); return chiudi(G, tipo, dettaglio) }
const chiudi = (G, tipo, dettaglio) => { G.traverse((o) => { o.userData.finito = true }); return Object.assign(G, { userData: Object.assign(G.userData, { tipo, dettaglio, libera: () => G.traverse((o) => o.geometry?.dispose()) }) }) }
export function cappello(tipo = 'pompon', colori = {}, dettaglio = 0) {
  if (FESTA[tipo]) { const [f, base, secondo, terzo] = FESTA[tipo], G = new THREE.Group(); f(G, { base, secondo, terzo, ...colori }, dettaglio, colori.seme ?? 1); return chiudi(G, tipo, dettaglio) }
  const g = dilana(tipo, colori, dettaglio); let q = g.next(); while (!q.done) q = g.next(); return q.value
}
function* dilana(tipo, colori, dettaglio) {
  const k = CAPPELLI[tipo] ? tipo : 'pompon', T = CAPPELLI[k], D = DI_CASA[k], C = { base: D[0], secondo: D[1], terzo: D[2], ...colori }, G = new THREE.Group(), seme = colori.seme ?? 1
  if (k === 'cappellino') cappellino(G, T, C, dettaglio); else if (k === 'cappuccio') cappuccio(G, T, C, dettaglio); else yield* (k === 'fascia' ? fascia : berretto)(G, T, C, dettaglio, seme)
  G.traverse((o) => { o.userData.finito = true }); Object.assign(G.userData, { tipo: k, dettaglio })
  /** Libera forme e schemi; la trama, comune a tutti, resta. */
  G.userData.libera = () => G.traverse((o) => { o.geometry?.dispose(); if (o.material?.userData.schema) { o.material.userData.schema.dispose(); o.material.dispose() } }); return G
}
/** Nei dialoghi il modello segue la stessa qualità del corpo. La sagoma leggera
 * prende il suo posto quando il punto di maglia è più piccolo di un pixel. */
export function cappelloDialogo(q) {
  const d = qualita.ora.corpo
  const pelliccia = q.cappello === 'colbacco' || q.cappello === 'corna'
  if (!pelliccia && !CAPPELLI[q.cappello]?.maglia) return cappello(q.cappello,q,1)
  if (d>=2) return cappello(q.cappello,q,2)
  const g = new THREE.LOD()
  const vicino = cappello(q.cappello,q,d)
  const lontano = cappello(q.cappello,q,2)
  g.addLevel(vicino,0)
  if (pelliccia) {
    // Solo il primo piano richiede il pelo di guardia e i punti singoli.
    if (!d) g.addLevel(cappello(q.cappello,q,1),1.85,.12)
    g.addLevel(lontano,8,.12)
  } else if (q.cappello === 'norvegese') {
    // Le trecce pendono fino alla spalla e continuano a vedersi oltre 8 m.
    if (!d) g.addLevel(cappello(q.cappello,q,1),8,.12)
    g.addLevel(lontano,30,.12)
  } else g.addLevel(lontano,d===0?8:6,.12)
  for (const l of g.levels.slice(1)) l.object.visible=false
  g.userData.tipo=q.cappello
  g.userData.libera=()=>{for(const l of g.levels) l.object.userData.libera()}
  return g
}
export function vestiCappello({ cappello: c, occhiali: o }, { larga = 0.156, dettaglio = 1, davanti: verso = 1 } = {}) {
  const g = new THREE.Group(), m = misura(larga), fuori = new THREE.Group(); if (c) g.add(cappello(c.tipo, c.colori, dettaglio)); if (o?.tipo) g.add(occhiali(o.tipo, o.colori, dettaglio, { casco: null, sopra: c ? 0.013 : 0 }))
  g.scale.copy(m.scala); g.position.y = m.su; if (verso > 0) g.rotation.y = PI; fuori.add(g); return fuori
}
