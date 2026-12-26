// Quello che si porta in testa senza casco: berretti di maglia, cappellini, fasce e cappucci.
// ── Per gli altri file (firme stabili) ──
//   cappello(tipo, colori, dettaglio)                       → THREE.Group, origine al centro della testa, il viso guarda −z, metri (come casco() di src/caschi.js). Tipi in CAPPELLI.
//   abbinaCappello(n, { tipo })                             → { tipo, colori } sempre gli stessi per lo stesso n
//   vestiCappello({ cappello, occhiali }, { larga, dettaglio, davanti })   → gruppo già a misura, come vestiTesta()
//   dettaglio: 0 da vicino (anche la peluria), 1 a media distanza, 2 da lontano. Per la folla in pista ci pensa src/folla.js.
// La maglia è una trama sola di punti a V, bianca; il colore di ogni punto viene da un disegnino grande un pixel per punto (come lo schema di chi fa la maglia).
import * as THREE from 'three'
import { Banco, caso } from './banco.js'
import { tipografia } from './sostanze.js'
import { misura, occhiali, testa } from './caschi.js'
import { colbacco, corna, tirolese } from './cappelli-festa.js'
import { Pelle, fibra, pelo, pezzo, sbalzo, trameDa } from './copricapi.js'

const PI = Math.PI, PI2 = PI * 2, lim = (x, a, b) => Math.min(b, Math.max(a, x)), sfuma = (a, b, x) => { const t = lim((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const lin = (c) => { const q = new THREE.Color(c); return [q.r, q.g, q.b] }

/** Quanto è fitta la forma per ogni dettaglio, quanta peluria e quanti fili ha il pompon. */
export const QUALITA_CAPPELLI = { giri: [224, 112, 48], file: [44, 22, 9], peluria: [3200, 0, 0], pompon: [4200, 620, 0] }

/** disegno: lo schema dei punti (vedi SCHEMI); alto: quanto resta morbido in cima; risvolto: altezza in metri; pompon: raggio. */
export const CAPPELLI = {
  pompon: { nome: 'berretto col pompon', maglia: true, disegno: 'righe', cima: 0.012, alto: 0.012, risvolto: 0.062, pompon: 0.036 },
  trecce: { nome: 'berretto alto a trecce', maglia: true, disegno: 'liscio', cima: 0.016, alto: 0.03, trecce: 14, risvolto: 0.058, pompon: 0.038 },
  marinaio: { nome: 'berretto da marinaio', maglia: true, disegno: 'liscio', cima: 0.006, risvolto: 0.052, corto: 0.022 },
  morbido: { nome: 'berretto morbido', maglia: true, disegno: 'melange', cima: 0.008, alto: 0.014, dietro: 0.022, risvolto: 0 },
  norvegese: { nome: 'berretto norvegese', maglia: true, disegno: 'fiocchi', cima: 0.014, risvolto: 0, orecchie: true, pompon: 0.026 },
  cappellino: { nome: 'cappellino' },
  fascia: { nome: 'fascia di maglia', maglia: true, disegno: 'greca' },
  cappuccio: { nome: 'cappuccio' },
}

// ───────── La testa nuda, vista dal suo centro: quanto è lontana la pelle in ogni direzione (a attorno, 0 davanti; s dalla cima, in radianti)
const NA = 72, NS = 60, S1 = PI * 0.8; let raggi = null
function raggio(a, s) {
  if (!raggi) {
    raggi = new Float32Array((NA + 1) * (NS + 1)); const g = new Float32Array(raggi.length)
    for (let i = 0; i <= NA; i++) for (let j = 0; j <= NS; j++) { const az = i / NA * PI2, q = j / NS * S1; let r0 = 0.03, r1 = 0.2; for (let k = 0; k < 22; k++) { const r = (r0 + r1) / 2, y = Math.cos(q) * r, o = y > 0.099 ? testa(az, 0.1) * Math.sqrt(Math.max(0, 1 - ((y - 0.099) / 0.006) ** 2)) : testa(az, y); Math.sin(q) * r < o ? r0 = r : r1 = r } g[i * (NS + 1) + j] = r0 }
    for (let giro = 0; giro < 3; giro++) { for (let i = 0; i <= NA; i++) for (let j = 0; j <= NS; j++) { let t = 0, w = 0; for (let x = -2; x <= 2; x++) for (let y = -2; y <= 2; y++) { const p = 1 / (1 + x * x + y * y); t += g[((i + x + NA) % NA) * (NS + 1) + lim(j + y, 0, NS)] * p; w += p } raggi[i * (NS + 1) + j] = Math.max(t / w, g[i * (NS + 1) + j]) } g.set(raggi) }
  }
  const x = ((a / PI2 % 1) + 1) % 1 * NA, y = lim(s / S1, 0, 1) * NS, i = Math.min(NA - 1, Math.floor(x)), j = Math.min(NS - 1, Math.floor(y)), u = x - i, v = y - j, R = (m, n) => raggi[m * (NS + 1) + n]
  return (R(i, j) * (1 - v) + R(i, j + 1) * v) * (1 - u) + (R(i + 1, j) * (1 - v) + R(i + 1, j + 1) * v) * u
}
/** Un punto a distanza e dalla pelle. */
export const suTesta = (a, s, e = 0) => { const r = raggio(a, s) + e; return [Math.sin(s) * Math.sin(a) * r, Math.cos(s) * r, -Math.sin(s) * Math.cos(a) * r] }
/** Da quota a radianti: dove la testa, in quella direzione, è alta y. */
export const versoY = (a, y) => { let s0 = 0.05, s1 = S1; for (let k = 0; k < 18; k++) { const s = (s0 + s1) / 2; Math.cos(s) * raggio(a, s) > y ? s0 = s : s1 = s } return s0 }
export const davanti = (a) => Math.abs(Math.atan2(Math.sin(a), Math.cos(a)))
/** L'orlo dei berretti: sopra le sopracciglia, giù fino a metà orecchio, poi la nuca. */
export const orlo = (a, su = 0) => { const q = davanti(a); return 0.017 + su - 0.052 * sfuma(0.55, 1.45, q) - 0.014 * sfuma(1.7, 2.9, q) }

// ───────── La maglia
const PUNTI = 112, FERRI = 64, FASCIA = 48 // punti in un giro, righe dello schema; dalla riga FASCIA in giù c'è il risvolto
const materie = {}, una = (k, f) => (materie[k] ??= f())
const trama = () => una('trama', () => trameDa(512, 512, (x, W, H) => { // 8 × 8 punti: ogni punto due gambe inclinate, fatte di capi ritorti
  x.fillStyle = '#161616'; x.fillRect(0, 0, W, H); const w = W / 8, h = H / 8
  for (let j = -1; j <= 8; j++) for (let i = 0; i < 8; i++) for (const s of [-1, 1]) {
    const cx = (i + 0.5) * w, y = j * h, z = (caso(i, (j + 8) % 8) - 0.5) * 6, tr = (dx) => (c) => { c.moveTo(cx + s * w * 0.40 + dx + z, y - h * 0.18); c.quadraticCurveTo(cx + s * w * 0.36 + dx, y + h * 0.55, cx + s * w * 0.07 + dx * 0.5, y + h * 0.98) }
    sbalzo(x, w * 0.46, tr(0), 55, 225); for (const k of [-0.15, -0.075, 0, 0.075, 0.15]) { x.strokeStyle = `rgba(${k > 0 ? '255,255,255,.20' : '0,0,0,.24'})`; x.lineWidth = 2; x.setLineDash([8, 5]); x.lineDashOffset = k * 90; x.beginPath(); tr(k * w)(x); x.stroke() } x.setLineDash([])
  }
  for (let i = 0; i < 1100; i++) { x.strokeStyle = i % 2 ? 'rgba(255,255,255,.12)' : 'rgba(0,0,0,.12)'; x.lineWidth = 1; const a = caso(i, 5) * W, b = caso(i, 6) * H, g = caso(i, 7) * 7; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + Math.cos(g) * 14, b + Math.sin(g) * 14, a + Math.cos(g + 0.8) * 26, b + Math.sin(g + 0.8) * 26); x.stroke() }
}, { fondo: [62, 60, 60], cima: [255, 255, 255], ruvido: [1, 0.88] }))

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
  for (let j = 0; j < FERRI; j++) for (let i = 0; i < PUNTI; i++) { q.copy(T[SCHEMI[nome](i, j)]); const m = nome === 'melange' ? 0.62 + 0.7 * caso(i * 1.3 + seme, j) : 0.94 + 0.1 * caso(i, j + seme); q.multiplyScalar(m); const s = q.convertLinearToSRGB(), k = (j * PUNTI + i) * 4; D[k] = Math.min(255, s.r * 255); D[k + 1] = Math.min(255, s.g * 255); D[k + 2] = Math.min(255, s.b * 255); D[k + 3] = 255 }
  const t = new THREE.DataTexture(D, PUNTI, FERRI); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t
}
/** uv della maglia: x = punti / 8, y = −righe / 8 (negli stessi punti cade lo schema). */
function lana(nome, C, seme) {
  const T = trama(), dis = schema(nome, C, seme), m = new THREE.MeshPhysicalMaterial({ ...T, bumpScale: 9, roughness: 1, sheen: 0.22, sheenRoughness: 0.6, sheenColor: new THREE.Color(C.base).lerp(new THREE.Color('#ffffff'), 0.25), specularIntensity: 0.35, side: THREE.DoubleSide, vertexColors: true })
  m.userData.schema = dis
  m.onBeforeCompile = (s) => {
    s.uniforms.uSchema = { value: dis }
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uSchema;').replace('#include <map_fragment>', `#include <map_fragment>
      { vec2 st=vec2(vMapUv.x,-vMapUv.y)*8.; float c=abs(fract(st.x)-.5); vec2 dim=vec2(${PUNTI}.,${FERRI}.); // il punto finisce a V: la riga sale verso i lati
        vec2 cella=(vec2(floor(st.x),floor(st.y-(.5-c)*1.1+.28))+.5)/dim; diffuseColor.rgb*=textureGrad(uSchema,cella,dFdx(st/dim),dFdy(st/dim)).rgb; }`)
  }
  m.customProgramCacheKey = () => 'lana'; return m
}

/** Fili di lana tagliati attorno a un centro: a mazzetti, schiacciati dal vento, più scuri dentro. */
function ciuffo(peli, O, r, n, tinte, spesso) {
  for (let i = 0; i < n; i++) {
    const m = Math.floor(i / 5), h = 1 - 2 * (m + 0.5) / Math.ceil(n / 5), w = Math.sqrt(Math.max(0, 1 - h * h)), a = m * 2.39996, D = [w * Math.cos(a) + (caso(i, 31) - 0.5) * 0.26, h + (caso(i, 32) - 0.5) * 0.26, w * Math.sin(a) + (caso(i, 33) - 0.5) * 0.26], L = Math.hypot(...D), l = r * (0.84 + 0.24 * caso(m, 34)) * (h < -0.4 ? 0.8 : 1), z = 0.4, c = tinte[Math.floor(caso(m, 37) * tinte.length)]
    peli.push({ p: D.map((x, k) => O[k] + x / L * l * z), d: D, l: l * (1 - z), w: spesso, c: c.map((x) => x * (0.8 + 0.2 * caso(m, 35))), giu: [0.002 * (caso(m, 36) - 0.5), -0.0035, 0.004] })
  }
}

// ───────── I berretti di maglia
/** Una treccia: due capi che si scavalcano ogni 8 ferri. x: −1…1 nella colonna, y: ferri. Torna quanto sporge, 0…1. */
const treccia = (x, y) => { const f = y / 8 * PI; let h = 0; for (const s of [0, PI]) { const c = 0.4 * Math.cos(f + s), sopra = 0.8 + 0.2 * Math.sin(f + s), q = (x - c) / 0.36; h = Math.max(h, sopra * Math.sqrt(Math.max(0, 1 - q * q))) } return Math.max(h, 0.42 * Math.exp(-(((Math.abs(x) - 0.93) / 0.07) ** 2))) }
function berretto(G, T, C, d, seme) {
  const Q = QUALITA_CAPPELLI, P = new Pelle(), RIGA = 0.0043, corto = T.corto ?? 0, basso = (a) => versoY(a, orlo(a, corto)), giri = Math.round(Q.giri[d] * (T.trecce && d < 2 ? 1.5 : 1)), nodo = (a, v) => T.trecce ? treccia((((a / PI2 + 0.5) * T.trecce) % 1) * 2 - 1, v * 47) * sfuma(0.02, 0.22, v) : 0
  // il sacco: aderente all'orlo, più lento salendo; in cima le otto diminuzioni e la stoffa che si raccoglie
  const lento = (a, v) => { const su = 1 - v, dietro = Math.max(0, -Math.cos(a)); return 0.0042 - 0.006 * dietro * sfuma(0.7, 1, v) + T.cima * sfuma(0.12, 0.72, su) + (T.alto ?? 0) * sfuma(0.8, 0.12, v) + 0.0068 * nodo(a, v) + (T.risvolto ? 0 : 0.0042 * Math.max(0, Math.cos(a)) ** 0.6 * sfuma(0.3, 0.7, v)) + (T.dietro ?? 0) * dietro ** 1.5 * Math.exp(-(((v - 0.56) / 0.2) ** 2))
    + (0.0010 + 0.05 * (T.cima - 0.006)) * Math.sin(a * 5 + v * 5 + seme) * sfuma(0, 0.3, v) * sfuma(1, 0.6, v) + (T.dietro ? 0.0035 * Math.sin(v * 21 + 2 * Math.sin(a * 2)) * dietro * sfuma(0.1, 0.35, v) * sfuma(0.95, 0.6, v) : 0) - 0.0022 * (1 - Math.abs(Math.sin(a * 4))) ** 6 * sfuma(0.5, 0.15, v) * sfuma(0, 0.05, v) }
  const sacco = (a, v) => suTesta(a, Math.max(0.004, v * basso(a)), lento(a, v)), righe = 47
  const dove = (u) => (u - 0.5) * PI2, uv = (u, r) => [u * PUNTI / 8, -r / 8]
  P.stendi(giri, Math.round(Q.file[d] * (T.trecce && d < 2 ? 2 : 1)), (u, v) => sacco(dove(u), v), (u, v) => uv(u, v * righe), (u, v) => { const o = (T.trecce ? 1 - 0.5 * sfuma(0.02, 0.22, v) * (1 - nodo(dove(u), v)) ** 1.5 : 1) * (T.risvolto ? 1 - 0.45 * Math.exp(-(((v - (1 - T.risvolto / 0.2)) / 0.03) ** 2)) : 1); return [o, o, o] }, { giro: true })
  if (T.risvolto) { // il risvolto a coste: scende sulla pelle, gira all'orlo e risale, più grosso; le coste sono vere
    const H = T.risvolto, prof = [[0.35, 0.0008], [0.1, 0.0012], [-0.045, 0.0034], [-0.07, 0.0068], [-0.045, 0.0102], [0.1, 0.0122], [0.5, 0.0128], [0.85, 0.0124], [0.985, 0.0106], [1.0, 0.0074], [0.93, 0.0046]], n = prof.length - 1, nv = [26, 14, 6][d], coste = 28
    const pr = (v) => { const x = v * n, i = Math.min(n - 1, Math.floor(x)), t = x - i; return [0, 1].map((k) => prof[i][k] + (prof[i + 1][k] - prof[i][k]) * t) }
    P.stendi(giri, nv, (u, v) => { const a = dove(u), [h, e] = pr(v), c = Math.abs(((u * coste) % 1) * 2 - 1), costa = (0.0024 * (1 - c ** 2.4) - 0.001) * sfuma(0.002, 0.008, e), onda = 0.0022 * Math.sin(a * 3 + seme) + 0.0012 * Math.sin(a * 7 + seme * 2); return suTesta(a, versoY(a, orlo(a, corto) + h * H + onda * sfuma(0.5, 1, h)), e - 0.006 * Math.max(0, -Math.cos(a)) * sfuma(0.9, 0, h) + costa + 0.0012 * Math.sin(a * 4 + seme) * h) },
      (u, v) => { const [h] = pr(v); return uv(u, FASCIA + 1 + (1 - h) * 13) }, (u, v) => { const c = Math.abs(((u * coste) % 1) * 2 - 1), o = 1 - 0.5 * c ** 5; return [o, o, o] }, { giro: true })
  } else { const o = 0.0032; P.stendi(giri, [10, 6, 3][d], (u, v) => { const a = dove(u), g = v * PI2, s = basso(a) - 0.012; return suTesta(a, s + Math.sin(g) * o * 5.2 + 0.014, 0.0038 + 0.003 * Math.max(0, Math.cos(a)) ** 0.6 + Math.cos(g) * o) }, (u, v) => uv(u, FASCIA + 2 + v * 6), null, { giro: true }) } // l'orlo a tubolare
  const peli = [], tinte = [C.base, C.secondo, C.terzo].map(lin), nero = [0.03, 0.03, 0.035]
  if (T.orecchie) for (const l of [1, -1]) { // i paraorecchi con la treccia
    const a0 = l * 1.62, y0 = orlo(a0, corto) + 0.012, alto = 0.082, largo = (v) => 0.047 * Math.sqrt(Math.max(0, 1 - Math.max(0, (v - 0.25) / 0.75) ** 2.6)) + 0.002, p = (u, v, e) => { const y = y0 - v * alto, az = a0 + (u - 0.5) * 2 * largo(v) / 0.1; const r = testa(az, Math.max(-0.075, y)) + e; return [Math.sin(az) * r, y, -Math.cos(az) * r] }
    for (const [e, k] of [[0.0072, 1], [0.0024, 0.55]]) P.stendi([28, 16, 8][d], [20, 12, 6][d], (u, v) => p(u, v, e - 0.0032 * (Math.abs(u - 0.5) * 2) ** 5 * (e > 0.005 ? 1 : 0)), (u, v) => [(0.5 - (u - 0.5) * 2) * 20 / 8, -(FASCIA + 1 + v * 14) / 8], () => [k, k, k], { rovescia: (l > 0) === (e > 0.005) })
    if (d < 2) { const giu = p(0.5, 1, 0.004), n = 46; for (let c = 0; c < 3; c++) P.tubo(Array.from({ length: n }, (_, i) => { const t = i / (n - 1), g = t * 26 + c * PI2 / 3; return [giu[0] + Math.sin(g) * 0.0042 + l * 0.006 * t, giu[1] - t * 0.17, giu[2] + Math.sin(g * 2) * 0.0026 - 0.014 * Math.sin(t * PI) ] }), 0.0033, 6, (u, v) => [v * 5, -(FASCIA + 2 + u * 2) / 8]); ciuffo(peli, [giu[0] + l * 0.006, giu[1] - 0.188, giu[2]], 0.02, d ? 90 : 420, tinte, d ? 0.004 : 0.0017) }
  }
  pezzo(G, P.forma(), lana(T.disegno, C, seme))
  if (T.pompon) { const cima = sacco(0, 0.001), O = [cima[0], cima[1] + T.pompon * 0.72, cima[2]], n = Q.pompon[d], palla = new Pelle(), col = lin(C.pompon ?? C.secondo)
    ciuffo(peli, O, T.pompon * 1.08, n, [C.pompon ?? C.secondo, C.pompon ?? C.secondo, C.pompon ?? C.terzo].map(lin), d ? 0.0056 : 0.0021)
    palla.stendi([20, 14, 12][d], [12, 8, 8][d], (u, v) => { const r = T.pompon * (n ? 0.66 : 0.98) * (1 + (n ? 0 : 0.34) * (caso(Math.round(u * 12) % 12, Math.round(v * 8)) - 0.5)); return [O[0] + Math.cos(u * PI2) * Math.sin(v * PI) * r, O[1] + Math.cos(v * PI) * r, O[2] + Math.sin(u * PI2) * Math.sin(v * PI) * r] }, undefined, (u, v) => col.map((x) => x * (n ? 0.4 : 0.62 + 0.3 * caso(Math.round(u * 12) % 12, Math.round(v * 8)))), { giro: true }); pezzo(G, palla.forma(), fibra()) }
  peluria(peli, Q.peluria[d], (i) => { const a = caso(i, 21) * PI2, v = Math.sqrt(caso(i, 22)); if (T.risvolto && v > 0.72) { const h = (v - 0.72) / 0.28; return [(e) => suTesta(a, versoY(a, orlo(a, corto) + h * T.risvolto), 0.0135 + e), tinte[SCHEMI[T.disegno](0, FASCIA + 5)]] } return [(e) => suTesta(a, Math.max(0.01, v * basso(a)), lento(a, v) + e), tinte[SCHEMI[T.disegno](Math.floor((a / PI2 + 0.5) * PUNTI), Math.floor(v * righe))]] })
  if (peli.length) pezzo(G, pelo(peli), fibra(), d === 0)
  // l'etichetta di stoffa cucita sul risvolto
  if (d < 2 && T.risvolto) { const B = new Banco(2 - d); etichetta(B, (u, v) => { const a = 0.62 + (u - 0.5) * 0.30; return suTesta(a, versoY(a, orlo(a, corto) + T.risvolto * (0.28 + 0.42 * (1 - v))), 0.0172) }); G.add(finito(B.maglia(false))) }
}
function peluria(peli, n, f) { for (let i = 0; i < n; i++) { const [p, c] = f(i), a = p(0), b = p(0.01); peli.push({ p: a, d: [0, 1, 2].map((k) => (b[k] - a[k]) * 100 + (caso(i, 23 + k) - 0.5) * 2.4), l: 0.0025 + 0.004 * caso(i, 27), w: 0.0002, c: c.map((x) => Math.min(1, x * 1.2 + 0.01)), giu: [0, (caso(i, 28) - 0.6) * 0.003, 0] }) } }
const finito = (m) => { m.userData.finito = true; return m }
const MARCHI = ['CIMA', 'LARICE', 'BORA']
function etichetta(B, p, n = 0) {
  const z = tipografia().zona(`etichetta:${n}`, 128, 80, (x, w, h) => { x.fillStyle = '#17191d'; x.fillRect(0, 0, w, h); x.strokeStyle = '#d9dde2'; x.lineWidth = 2; x.setLineDash([5, 4]); x.strokeRect(5, 5, w - 10, h - 10); x.setLineDash([]); x.fillStyle = '#f2f4f6'; x.beginPath(); x.moveTo(w * 0.28, h * 0.52); x.lineTo(w * 0.44, h * 0.2); x.lineTo(w * 0.54, h * 0.38); x.lineTo(w * 0.61, h * 0.27); x.lineTo(w * 0.74, h * 0.52); x.fill(); x.font = '800 22px "Barlow Condensed", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(MARCHI[n % 3], w / 2, h * 0.72) })
  B.con('#ffffff', 'tessuto'); B.griglia(8, 4, (u, v) => p(u, v), { zona: z, stampa: (u, v) => [1 - u, 1 - v], metri: [0.03, 0.02], rovescia: true })
}

// ───────── La fascia: due strati di maglia, più alta sulle orecchie
function fascia(G, T, C, d, seme) {
  const P = new Pelle(), Q = QUALITA_CAPPELLI, mezzo = (a) => 0.036 - 0.052 * sfuma(0.5, 1.5, davanti(a)) + 0.004 * sfuma(1.9, 2.9, davanti(a)), alto = (a) => 0.027 + 0.017 * Math.exp(-(((davanti(a) - 1.6) / 0.62) ** 2)), nv = [30, 18, 8][d]
  P.stendi(Q.giri[d], nv, (u, v) => { const a = (u - 0.5) * PI2, g = v * PI2, c = Math.cos(g), s = Math.sin(g), y = mezzo(a) + Math.sign(c) * Math.abs(c) ** 0.42 * alto(a), k = Math.sign(s) * Math.abs(s) ** 0.6; return suTesta(a, versoY(a, y), 0.0052 + k * 0.0032 + 0.0007 * Math.sin(a * 9 + seme) * Math.max(0, k)) }, (u, v) => [u * PUNTI / 8, -(v < 0.5 ? v * 2 * 21 : 21 + (v - 0.5) * 4) / 8], (u, v) => (v < 0.5 ? [1, 1, 1] : [0.5, 0.5, 0.5]), { giro: true, rovescia: false })
  pezzo(G, P.forma(), lana(T.disegno, C, seme))
  const peli = [], tinte = [C.base, C.secondo, C.terzo].map(lin); peluria(peli, Q.peluria[d] >> 1, (i) => { const a = caso(i, 21) * PI2, v = caso(i, 22); return [(e) => suTesta(a, versoY(a, mezzo(a) + (1 - 2 * v) * alto(a)), 0.0084 * (1 - (2 * v - 1) ** 6) + e), tinte[SCHEMI[T.disegno](Math.floor((a / PI2 + 0.5) * PUNTI), Math.floor(v * 21))]] }); if (peli.length) pezzo(G, pelo(peli), fibra(), false)
  if (d < 2) { const B = new Banco(2 - d); etichetta(B, (u, v) => { const a = -1.9 + (u - 0.5) * 0.28; return suTesta(a, versoY(a, mezzo(a) + 0.010 - v * 0.02), 0.0092) }, 1); G.add(finito(B.maglia(false))) }
}

// ───────── Il cappellino: sei spicchi cuciti, visiera curva a doppio strato, dietro l'asola con la fibbia
function cappellino(G, T, C, d) {
  const B = new Banco(2 - d), nu = [96, 60, 30][d], nv = [26, 16, 8][d], fondo = (a) => { const q = davanti(a); return 0.034 - 0.034 * sfuma(0.7, 1.7, q) - 0.012 * sfuma(1.8, 2.8, q) }, asola = (a) => { const q = PI - davanti(a); return q < 0.44 ? 0.05 * Math.sqrt(1 - (q / 0.44) ** 2) : 0 }
  const cresce = (a, v) => 0.0055 + 0.013 * Math.max(0, Math.cos(a)) ** 0.7 * sfuma(1, 0.6, v) * sfuma(0, 0.45, v) + 0.006 * sfuma(1, 0.5, v) - 0.007 * Math.max(0, -Math.cos(a)) * sfuma(0.6, 1, v), solco = (a) => Math.abs(((a / PI2 * 6) % 1 + 1) % 1 - 0.5) * PI2 / 6 // distanza dalla cucitura
  const su = (a, v, e = 0) => { const s1 = versoY(a, fondo(a) + asola(a)), s = Math.max(0.002, v * s1), w = solco(a) * Math.sin(s) * 0.1; return suTesta(a, s, cresce(a, v) + e - 0.0011 * Math.exp(-((w / 0.0013) ** 2)) + 0.0007 * Math.exp(-(((w - 0.004) / 0.002) ** 2))) }
  const dove = (u) => (u - 0.5) * PI2
  for (const [e, c] of [[0, 1], [-0.0014, 0.5]]) { B.con(c === 1 ? C.base : '#1c1e22', 'tessuto'); B.griglia(nu * (d ? 1 : 2), nv, (u, v) => su(dove(u), v, e), { giro: true, metri: [0.6, 0.16], rovescia: c !== 1 }) }
  if (d < 2) { // le due file di punti accanto a ogni cucitura e lungo l'orlo
    B.con(C.filo ?? C.secondo, 'corda'); for (let k = 0; k < 6; k++) for (const l of [-1, 1]) { const a = (k + 0.5) / 6 * PI2, n = d ? 14 : 34; for (let i = 2; i < n; i++) { const v = i / n, w = 0.004 / (0.1 * Math.sin(Math.max(0.1, v * versoY(a, fondo(a)))) + 0.004), p = su(a + l * w, v, 0.0004), q = su(a + l * w, v + 0.55 / n, 0.0004); if (!d) B.tubo([p, q], 0.00035, 3, { tappi: false }) } }
    B.con(C.base, 'tessuto'); const c = suTesta(0, 0.002, cresce(0, 0)); B.qui([c[0], c[1] - 0.001, c[2]], [], () => B.tornio([[0, 0.0052], [0.004, 0.0046], [0.0068, 0.0022], [0.0074, 0]], 16))
    B.con(C.base, 'tessuto'); B.tubo(Array.from({ length: 13 }, (_, i) => { const q = -0.46 + i / 12 * 0.92, a = PI + q; return suTesta(a, versoY(a, fondo(a) + 0.008), -0.0005) }), 0.0032, 6) // la fascetta
    const f = suTesta(PI + 0.12, versoY(PI, fondo(PI) + 0.008), 0.0032); B.con('#b9bfc5', 'zinco'); B.qui(f, [0, -0.12, 0], () => { for (const y of [-0.0085, 0.0085]) B.scatola([0.017, 0.0022, 0.0022], [0, y, 0], null, 0.0008); for (const x of [-0.0075, 0, 0.0075]) B.scatola([0.0022, 0.018, 0.0022], [x, 0, 0], null, 0.0008) })
  }
  // la visiera
  const LV = 0.071, visiera = (u, v, e = 0) => { const q = (u - 0.5) * 2, a = q * 1.12, r = suTesta(a, versoY(a, fondo(a) + 0.003), 0.0058), av = LV * Math.sqrt(Math.max(0, 1 - Math.abs(q) ** 2.5)) * v, x = r[0] * (1 + 0.10 * v), curva = -0.028 * (x / 0.09) ** 2 * (0.35 + 0.65 * v) * v; return [x, r[1] + curva - 0.10 * av + 0.028 * Math.min(1, v * 1.5) * (x / 0.09) ** 2 * 0 + e, r[2] - av] }
  B.con(C.visiera ?? C.base, 'tessuto'); B.griglia([48, 28, 14][d], [16, 9, 4][d], (u, v) => visiera(u, v, 0.0014 + (d ? 0 : 0.00035 * Math.cos(v * PI2 * 7) * sfuma(0.08, 0.2, v) * sfuma(1, 0.93, v))), { metri: [0.2, 0.07], rovescia: true })
  B.con(C.sotto ?? '#3a4a3c', 'tessuto'); B.griglia([48, 28, 14][d], [16, 9, 4][d], (u, v) => visiera(u, v, -0.0014), { metri: [0.2, 0.07] })
  B.con(C.visiera ?? C.base, 'tessuto'); B.tubo(Array.from({ length: [41, 25, 13][d] }, (_, i, n = [40, 24, 12][d]) => visiera(i / n, 1)), 0.0019, 6)
  // la toppa ricamata davanti
  const z = tipografia().zona(`toppa:${C.base}${C.secondo}`, 192, 128, (x, w, h) => { x.fillStyle = C.secondo; x.beginPath(); x.roundRect(0, 0, w, h, 26); x.fill(); x.lineWidth = 9; x.strokeStyle = C.terzo; x.beginPath(); x.roundRect(6, 6, w - 12, h - 12, 21); x.stroke(); x.fillStyle = C.terzo; x.beginPath(); x.moveTo(w * 0.14, h * 0.62); x.lineTo(w * 0.36, h * 0.2); x.lineTo(w * 0.5, h * 0.44); x.lineTo(w * 0.62, h * 0.28); x.lineTo(w * 0.86, h * 0.62); x.fill(); x.font = 'italic 800 32px "Barlow Condensed", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('SPIGOLO', w / 2, h * 0.78); for (let i = 0; i < w; i += 3) { x.fillStyle = i % 2 ? 'rgba(0,0,0,.12)' : 'rgba(255,255,255,.12)'; x.fillRect(i, 0, 1, h) } })
  if (d < 2) { B.con('#ffffff', 'corda'); const toppa = (u, v, e) => { const x = (u - 0.5) * 2, y = (v - 0.5) * 2; return su(x * 0.29, 0.62 + y * 0.17, e) }; B.griglia(16, 10, (u, v) => toppa(u, v, 0.0016 + 0.0006 * (1 - Math.max(Math.abs(u - 0.5), Math.abs(v - 0.5)) * 2)), { zona: z, stampa: (u, v) => [1 - u, 1 - v], metri: [0.06, 0.04] }); B.con(C.terzo, 'corda'); B.tubo(Array.from({ length: 41 }, (_, i) => { const g = i / 40 * PI2, c = Math.cos(g), s = Math.sin(g), k = 0.5 * (Math.abs(c) ** 5 + Math.abs(s) ** 5) ** (-1 / 5); return toppa(0.5 + c * k, 0.5 + s * k, 0.0014) }), 0.0012, 5, { tappi: false }) }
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
    const p = [dx * r, dy * r, dz * r]; if (k < 0.12) p[2] -= 0.006 * (1 - k / 0.12) * Math.max(0, Math.cos(th)); if (p[1] < giu) { const q = giu / p[1], w = 1 + 0.35 * (1 - q); p[0] *= w; p[2] = p[2] * w; p[1] = giu - 0.006 * (1 - q) } return p
  }
  const dv = (u) => u * 2 - 1, v2 = (v) => v ** 1.25
  B.con(C.base, 'tessuto'); B.griglia(nu, nv, (u, v) => punto(dv(u), v2(v)), { metri: [0.7, 0.3], rovescia: true })
  B.con(C.fodera ?? '#23262b', 'tessuto'); B.griglia(nu, nv >> 1, (u, v) => punto(dv(u), v2(v), -0.0035), { metri: [0.7, 0.3] })
  const giro = (k, e, da = -1, a = 1, n = [72, 44, 22][d]) => Array.from({ length: n + 1 }, (_, i) => punto(da + (a - da) * i / n, k, e))
  B.con(C.base, 'tessuto'); B.tubo(giro(0, -0.0015), 0.0036, 8); if (d < 2) { B.con(C.secondo, 'tessuto'); B.tubo(giro(0.075, 0.0006), 0.0011, 5)
    for (const l of [-1, 1]) { const a = punto(l * 0.80, 0.03, 0.002), f = [[...a], [a[0] + l * 0.004, a[1] - 0.012, a[2] - 0.008], [a[0] + l * 0.003, a[1] - 0.05, a[2] - 0.010], [a[0] - l * 0.004, a[1] - 0.085, a[2] - 0.006]]; B.con('#0f1114', 'corda'); B.curvo(f, 0.0016, 6); B.con('#1c1f24', 'pvc'); B.qui([a[0] + l * 0.004, a[1] - 0.028, a[2] - 0.010], [], () => { B.tubo([[0, -0.008, 0], [0, 0.007, 0]], 0.0052, 10); B.con(C.secondo, 'pvc'); B.tubo([[0, 0.007, 0], [0, 0.0115, 0]], 0.0034, 8) }); B.con('#c3c8cc', 'zinco'); B.anello(0.0032, 0.0011, a, [0, l * 0.8, 0], 12, 5) }
    B.con('#c9ced3', 'rifrangente'); B.tubo(giro(0.42, 0.0004, -0.16, 0.16, 12), 0.0016, 5) }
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
export function cappello(tipo = 'pompon', colori = {}, dettaglio = 0) {
  if (FESTA[tipo]) { const [f, base, secondo, terzo] = FESTA[tipo], G = new THREE.Group(); f(G, { base, secondo, terzo, ...colori }, dettaglio, colori.seme ?? 1); G.traverse((o) => { o.userData.finito = true }); Object.assign(G.userData, { tipo, dettaglio, libera: () => G.traverse((o) => o.geometry?.dispose()) }); return G }
  const k = CAPPELLI[tipo] ? tipo : 'pompon', T = CAPPELLI[k], D = DI_CASA[k], C = { base: D[0], secondo: D[1], terzo: D[2], ...colori }, G = new THREE.Group(), seme = colori.seme ?? 1
  if (k === 'cappellino') cappellino(G, T, C, dettaglio); else if (k === 'cappuccio') cappuccio(G, T, C, dettaglio); else (k === 'fascia' ? fascia : berretto)(G, T, C, dettaglio, seme)
  G.traverse((o) => { o.userData.finito = true }); Object.assign(G.userData, { tipo: k, dettaglio })
  /** Libera forme e schemi; la trama, comune a tutti, resta. */
  G.userData.libera = () => G.traverse((o) => { o.geometry?.dispose(); if (o.material?.userData.schema) { o.material.userData.schema.dispose(); o.material.dispose() } }); return G
}
export function vestiCappello({ cappello: c, occhiali: o }, { larga = 0.156, dettaglio = 1, davanti: verso = 1 } = {}) {
  const g = new THREE.Group(), m = misura(larga), fuori = new THREE.Group(); if (c) g.add(cappello(c.tipo, c.colori, dettaglio)); if (o?.tipo) g.add(occhiali(o.tipo, o.colori, dettaglio, { casco: null, sopra: c ? 0.013 : 0 }))
  g.scale.copy(m.scala); g.position.y = m.su; if (verso > 0) g.rotation.y = PI; fuori.add(g); return fuori
}
