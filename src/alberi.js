// Il bosco di Racines d'inverno: abete rosso (tre forme), larice spoglio, cirmolo e alberelli.
// Tre livelli di dettaglio che si sfumano uno nell'altro: modelli veri vicino, modelli leggeri a media distanza,
// lontano un cartello per albero (due triangoli) illuminato dalle sue normali.
import * as THREE from 'three'
import { BORDI } from './paesaggio-misure.js'
import { NATURA } from './natura.js'
import { vivo } from './vivo.js'

const TASS = 160, PASSO = 5.1, LIMITE = 2070
// Dove un livello lascia il posto al successivo, metri: chi arriva è pieno (a metà fascia) prima che l'altro cominci a sparire, così nessun albero diventa trasparente.
const VICINO = [], MEDIO = [], LONTANO = [], SOTTOBOSCO = [], SUBITO = 950, ABBONDA = 3.3 // oltre SUBITO, al via, si riempie in pochi fotogrammi
function fasce() { // da src/natura.js: la sfumatura fra un livello e l'altro è una parte fissa della distanza
  const N = NATURA, f = (v, d, k) => { v[0] = d * (1 - k); v[1] = d * (1 + k) }
  f(VICINO, N.alberiVicini, 0.133); f(MEDIO, Math.max(N.alberiMedi, N.alberiVicini * 1.5), 0.085); f(LONTANO, N.alberiLontani, 0.061); f(SOTTOBOSCO, N.sottobosco * 0.86, 0.16)
}
fasce()
const arriva = ([a, b]) => [a, (a + b) / 2], va = ([a, b]) => [(a + b) / 2, b]
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const caso = (x, z) => { const n = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return n - Math.floor(n) }
function rumore(x, z) { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (caso(i, j) * (1 - a) + caso(i + 1, j) * a) * (1 - b) + (caso(i, j + 1) * (1 - a) + caso(i + 1, j + 1) * a) * b }

// ───────── Le forme: alte 1, poi ogni albero le scala alla sua altezza. L'atlante (2048×1536) è fatto da strumenti/alberi.py.
const T = (x, y, w, h) => [x / 2048, 1 - (y + h) / 1536, w / 2048, h / 1536]
const RAMO = T(0, 0, 640, 1024), CIUFFO = T(1088, 576, 448, 448), LARICE = T(1664, 1024, 256, 512), SCORZA = T(1280, 1024, 256, 512), NEVE = T(1544, 1032, 112, 112), SOTTO = T(0, 1024, 320, 512)
// le sagome intere: riquadro, mezza larghezza, da che altezza a che altezza (in altezze d'albero)
const SAGOMA = { abete: [T(640, 0, 448, 1024), 0.2297, -0.02, 1.03], cembro: [T(1088, 0, 448, 576), 0.4044, -0.02, 1.02], larice: [T(1536, 0, 448, 1024), 0.2297, -0.02, 1.03], piccolo: [T(320, 1024, 448, 512), 0.4812, -0.03, 1.07], erba: [T(1536, 1160, 128, 160), 0.41, -0.03, 1.01], cespuglio: [T(780, 1036, 488, 488), 0.553, -0.033, 1.073] }

class Forma {
  constructor(seme) { this.pos = []; this.uv = []; this.nor = []; this.col = []; this.fr = []; this.idx = []; this.n = 0; this.seme = seme }
  r() { return caso(this.seme, ++this.n) }
  /** fronda 1: ha un sopra e un sotto (la neve si vede solo da sopra). */
  v(x, y, z, T, u, v, nx, ny, nz, luce, fronda) {
    const L = Math.hypot(nx, ny, nz) || 1
    this.pos.push(x, y, z); this.uv.push(T[0] + u * T[2], T[1] + v * T[3]); this.nor.push(nx / L, ny / L, nz / L); this.col.push(luce * 1.3, luce * 1.3, luce * 1.3); this.fr.push(fronda)
    return this.pos.length / 3 - 1
  }
  quad(a, b, c, d) { this.idx.push(a, b, c, c, b, d) }
  /** Un ramo dal tronco in fuori: a punti `tappe` lungo la curva, piegato a tetto se `colmo`. */
  ramo(T, a, y, L, larga, curva, tappe, colmo, luce) {
    const c = Math.cos(a), s = Math.sin(a), righe = [], lati = colmo ? [-1, 0, 1] : [-1, 1]
    for (const t of tappe) {
      const r = 0.006 + L * t, yy = y + curva(t) * L, chiaro = luce * (0.6 + 0.4 * t)
      righe.push(lati.map((q) => this.v(c * r - s * q * larga * 0.5, yy + (colmo ? (q ? -0.035 : 0.045) * L : 0), s * r + c * q * larga * 0.5, T, (q + 1) / 2, 0.015 + 0.97 * t,
        c * (0.3 + 0.55 * t) - s * q * 0.4, 0.8, s * (0.3 + 0.55 * t) + c * q * 0.4, chiaro, colmo && !q ? 1 + 0.8 * L : 1))) // il colmo porta scritto quanto è alto: da vicino il ramo si spiana
    }
    // il sopra del ramo è la faccia davanti
    for (let i = 0; i + 1 < righe.length; i++) for (let k = 0; k + 1 < lati.length; k++) this.quad(righe[i][k], righe[i][k + 1], righe[i + 1][k], righe[i + 1][k + 1])
  }
  /** Un rametto che parte dal punto (x, y, z) verso l'angolo `a`: piegato a tetto, ricade in punta, girato su sé stesso di `torce`. */
  rametto(T, x, y, z, a, L, larga, giu, torce, luce) {
    const c = Math.cos(a), s = Math.sin(a), q = []
    for (const t of [0, 0.5, 1]) { const r = L * t, yy = y - giu * L * t * t; q.push([-1, 0, 1].map((l) => { const w = l * larga * 0.5 * (t ? 1 : 0.7), su = l * torce * larga * 0.5 - (l ? 0.10 * larga : -0.04 * larga); return this.v(x + c * r - s * w, yy + su, z + s * r + c * w, T, (l + 1) / 2, 0.12 + 0.87 * t, c * 0.45 - s * l * 0.5, 0.75, s * 0.45 + c * l * 0.5, luce * (0.74 + 0.26 * t), l ? 1 : 1 + 0.8 * L) })) }
    for (let i = 0; i < 2; i++) for (let k = 0; k < 2; k++) this.quad(q[i][k], q[i][k + 1], q[i + 1][k], q[i + 1][k + 1])
  }
  /** L'albero intero visto di fianco, su piani in piedi che si incrociano: da media distanza è già lui, da vicino fa il pieno in mezzo ai rami. */
  sagoma([R, mezza, y0, y1], quanti, largo, luce, giro = 0.4, dentro = 0.72, pieno = 0) { // pieno −1: si dirada quando gli arrivi addosso
    for (let k = 0; k < quanti; k++) {
      const a = giro + (k / quanti) * Math.PI, c = Math.cos(a), s = Math.sin(a), via = k % 2 ? -1 : 1, W = mezza * largo, righe = []
      for (const v of [0, 1]) righe.push([-1, 0, 1].map((l) => this.v(c * l * W, y0 + (y1 - y0) * v, s * l * W, R, (l * via + 1) / 2, v, c * l + (l ? 0 : -s * 0.6), 0.5, s * l + (l ? 0 : c * 0.6), luce * (0.72 + 0.32 * v) * (l ? 1 : dentro + 0.28 * v), pieno)))
      for (const q of [0, 1]) this.quad(righe[0][q], righe[0][q + 1], righe[1][q], righe[1][q + 1])
    }
  }
  tronco(lati, raggio, y1, luce) {
    const q = []
    for (let i = 0; i <= lati; i++) {
      const a = (i / lati) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a)
      const nodo = 1.25 + 0.22 * Math.sin(i / lati * 6.283 * 3 + 1); q.push([this.v(c * raggio * nodo * 1.12, -0.05, s * raggio * nodo * 1.12, SCORZA, i / lati, 0, c, 0.1, s, luce * 0.62, 0), this.v(c * raggio * 0.98, 0.045, s * raggio * 0.98, SCORZA, i / lati, 0.12, c, 0.1, s, luce * 0.85, 0), this.v(c * raggio * 0.55, y1 * 0.5, s * raggio * 0.55, SCORZA, i / lati, 1, c, 0.15, s, luce, 0), this.v(c * 0.003, y1, s * 0.003, SCORZA, i / lati, 0, c, 0.2, s, luce, 0)])
    }
    for (let i = 0; i < lati; i++) for (let k = 0; k < 2; k++) this.quad(q[i][k], q[i][k + 1], q[i + 1][k], q[i + 1][k + 1])
  }
  /** Un ciuffo di cirmolo: sdraiato verso fuori, e uno in piedi che si vede di fianco. */
  ciuffo(a, raggio, y, d, luce, inPiedi = true) {
    const c = Math.cos(a), s = Math.sin(a), x = c * raggio, z = s * raggio, h = d / 2
    const piano = (vx, vy, vz, lu, fronda) => this.quad(...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([i, j]) => this.v(x - s * h * i + vx * h * j, y + vy * h * j, z + c * h * i + vz * h * j, CIUFFO, (i + 1) / 2, (j + 1) / 2, c * 0.8 - s * i * 0.3, 0.6 + 0.35 * j, s * 0.8 + c * i * 0.3, lu, fronda)))
    piano(c * 0.92, -0.3, s * 0.92, luce, 2)
    if (inPiedi) piano(c * 0.25, 0.8, s * 0.25, luce * 0.8, 0)
  }
  /** Un mazzetto d'aghi in fondo a un rametto: tre fogli incrociati attorno al suo asse (vx, vy, vz), pieno da ogni parte. */
  mazzetto(x, y, z, vx, vy, vz, d, giro, luce) {
    const V = new THREE.Vector3(vx, vy, vz).normalize(), A = new THREE.Vector3(0, 1, 0).cross(V); if (A.lengthSq() < 1e-4) A.set(1, 0, 0); A.normalize(); const B = V.clone().cross(A)
    for (let k = 0; k < 3; k++) {
      const g = giro + k * 1.047, c = Math.cos(g), s = Math.sin(g), S = [A.x * c + B.x * s, A.y * c + B.y * s, A.z * c + B.z * s], piega = 0.12 * d * (k - 1)
      this.quad(...[[-1, 0], [1, 0], [-1, 1], [1, 1]].map(([i, j]) => this.v(x + S[0] * i * d * 0.5 + V.x * d * (j * 0.86 - 0.1), y + S[1] * i * d * 0.5 + V.y * d * (j * 0.86 - 0.1) + piega * j, z + S[2] * i * d * 0.5 + V.z * d * (j * 0.86 - 0.1), CIUFFO, (i + 1) / 2, j, V.x * 0.6 + S[0] * i * 0.55, V.y * 0.6 + S[1] * i * 0.55 + 0.35, V.z * 0.6 + S[2] * i * 0.55, luce * (0.62 + 0.38 * j), 0)))
    }
  }
  /** Da qui in poi le facce danno anche l'ombra: la sagoma e il tronco bastano, i rami uno per uno costerebbero il doppio. */
  ombraDa() { this.ombra = this.idx.length }
  chiudi() {
    const g = new THREE.BufferGeometry(), f = (a, n) => new THREE.Float32BufferAttribute(a, n)
    g.setAttribute('position', f(this.pos, 3)); g.setAttribute('uv', f(this.uv, 2)); g.setAttribute('normal', f(this.nor, 3)); g.setAttribute('color', f(this.col, 3)); g.setAttribute('fronda', f(this.fr, 1)); g.setIndex(this.idx); g.userData.ombra = this.ombra
    return g
  }
}

const CHIOMA = [ // abete alto e pieno, abete stretto e spelacchiato, abete largo fino a terra
  { seme: 3, piede: 0.1, raggio: 0.205, strati: 17, giro: 6, vuoti: 0.05, largo: 1 },
  { seme: 11, piede: 0.13, raggio: 0.152, strati: 18, giro: 5, vuoti: 0.1, largo: 0.76 },
  { seme: 29, piede: 0.045, raggio: 0.262, strati: 14, giro: 6, vuoti: 0.05, largo: 1.26 },
]

function abete(k, leggero, senza = false) { // senza: niente rametti ai lati dei rami maestri, un quarto dei triangoli
  const D = CHIOMA[k], F = new Forma(D.seme)
  const strati = leggero ? 5 : D.strati, giro = leggero ? 4 : D.giro
  for (let i = 0; i < strati; i++) {
    const t = leggero ? (i + 0.35) / strati : i / (strati - 1), R = D.raggio * Math.pow(1 - t, 0.84) + 0.024
    for (let q = 0; q < giro; q++) {
      if (!leggero && F.r() < D.vuoti) continue
      const a = ((q + 0.7 * F.r()) / giro) * 6.283 + i * 2.4, L = R * (leggero ? 0.94 : 0.8 + 0.4 * F.r()), y = D.piede + (0.945 - D.piede) * Math.pow(t, 0.95) + 0.02 * (F.r() - 0.3)
      // in basso i rami ricadono e risalgono in punta, in alto puntano in su
      const giu = 0.5 * (1 - t) ** 0.7 + 0.12 * F.r() - 0.04, su = 0.1 + 0.26 * t * t, punta = 0.2 * (1 - t)
      if (!leggero && !senza && t < 0.86) { // il palco vero: dal ramo maestro partono rametti ai due lati, a quote e giri diversi
        const alla = (u) => y + (u * su - giu * u * u + punta * u * u * u) * L, posti = t < 0.5 ? [[0.30, 1, 0.52], [0.42, -1, 0.55], [0.58, 1, 0.44], [0.70, -1, 0.40]] : [[0.36, 1, 0.5], [0.52, -1, 0.46]]
        for (const [u, l, k] of posti) { const uu = u + 0.10 * (F.r() - 0.5), rr = 0.006 + L * uu; F.rametto(RAMO, Math.cos(a) * rr, alla(uu) - 0.012 * F.r(), Math.sin(a) * rr, a + l * (0.62 + 0.42 * F.r()), L * k * (0.85 + 0.35 * F.r()), L * k * 0.62, 0.28 + 0.35 * F.r(), l * (0.15 + 0.4 * F.r()), (0.66 + 0.3 * t) * (0.7 + 0.3 * uu)) }
      }
      F.ramo(RAMO, a, y, L, L * (leggero ? 0.8 : 0.68 - 0.38 * t), (u) => u * su - giu * u * u + punta * u * u * u, leggero ? [0, 1] : t < 0.3 ? [0, 0.36, 0.7, 1] : t < 0.55 ? [0, 0.5, 1] : [0, 1], !leggero, 0.72 + 0.3 * t)
    }
  }
  F.ombraDa()
  F.sagoma(SAGOMA.abete, 3, D.largo * (leggero ? 1 : 0.86), leggero ? 0.9 : 0.6, 0.4, 0.72, leggero ? -0.3 : -1)
  if (!leggero) F.tronco(9, 0.017, 0.9, 1)
  return F.chiudi()
}

/** Il larice d'inverno è spoglio: un tronco dritto, rami radi che ricadono e risalgono in punta. */
function larice(leggero) {
  const F = new Forma(47)
  if (!leggero) for (let i = 0; i < 13; i++) {
    const t = i / 12, R = 0.185 * Math.pow(1 - t, 0.72) + 0.03
    for (let q = 0; q < 3; q++) {
      const a = ((q + 0.8 * F.r()) / 3) * 6.283 + i * 2.1, L = R * (0.7 + 0.5 * F.r())
      F.ramo(LARICE, a, 0.15 + 0.79 * t + 0.03 * (F.r() - 0.5), L, L * 0.6, (u) => (t < 0.7 ? -0.3 * u * u + 0.36 * u * u * u : 0.24 * u), [0, 0.55, 1], true, 1.0)
    }
  }
  F.ombraDa()
  F.sagoma(SAGOMA.larice, 3, 1, leggero ? 1.08 : 1, 0.4, 0.95, leggero ? -0.3 : -0.7)
  if (!leggero) F.tronco(9, 0.0155, 0.96, 1.15)
  return F.chiudi()
}

/** Il cirmolo: tronco grosso, chioma tonda e irregolare fatta di ciuffi scuri con la neve a cuscini. */
function cembro(leggero) {
  const F = new Forma(71), N = leggero ? 14 : 0
  if (!leggero) for (let i = 0, R = 25; i < R; i++) { // i rami escono dal tronco, si piegano e risalgono; gli aghi stanno a mazzetti verso la punta
    const t = (i + 0.7 * F.r()) / R, pancia = Math.pow(Math.sin(Math.PI * (0.20 + 0.70 * t)), 0.6), a = i * 2.399 + F.r() * 0.7, L = 0.285 * pancia * (0.72 + 0.42 * F.r()), y = 0.20 + 0.66 * t, c = Math.cos(a), s = Math.sin(a), storto = (F.r() - 0.5) * 0.5
    const su = 0.05 + 0.75 * t, punto = (u) => [c * L * u - s * storto * L * u * u, y + L * (su * u + 0.42 * u * u * u - 0.16 * u), s * L * u + c * storto * L * u * u], M = punto(0.55), P = punto(1)
    F.tondo([0, y - 0.004, 0], M, 0.0105 * (1.1 - 0.6 * t), 0.0065 * (1.1 - 0.6 * t), 4, 0.6); F.tondo(M, P, 0.0065 * (1.1 - 0.6 * t), 0.002, 3, 0.7)
    for (const [u, l, k] of [[0.42, 1, 0.80], [0.58, -1, 0.92], [0.74, 1, 0.98], [0.88, -1, 0.95], [1, 0, 1.05]]) {
      const q = punto(u), d = 0.145 * k * (0.82 + 0.4 * F.r()) * (1 - 0.18 * t), w = l * (0.7 + 0.5 * F.r()), r = 0.035 * Math.abs(l), dx = c - s * w, dz = s + c * w
      F.mazzetto(q[0] + dx * r, q[1] + r * 0.4, q[2] + dz * r, dx * 0.75, 0.62 + 0.5 * t + 0.25 * F.r(), dz * 0.75, d, F.r() * 3, (0.62 + 0.42 * u) * (0.82 + 0.24 * t))
    }
  }
  if (!leggero) for (const [y, d] of [[0.80, 0.16], [0.87, 0.14]]) F.mazzetto(0, y, 0, 0.12, 1, 0.05, d, y * 9, 1.05)
  for (let i = 0; i < N; i++) {
    const t = (i + F.r()) / N, pancia = Math.pow(Math.sin(Math.PI * (0.17 + 0.69 * t)), 0.62)
    const a = i * 2.399 + F.r() * 0.6, r = 0.27 * pancia * (0.45 + 0.6 * F.r()), d = (0.25 - 0.06 * t) * (0.8 + 0.45 * F.r()) * (leggero ? 0.62 : 0.9)
    F.ciuffo(a, r, 0.21 + 0.68 * t + 0.05 * (F.r() - 0.5), d, 0.7 + 0.28 * (r / 0.3) + 0.12 * t, !leggero)
  }
  F.ombraDa()
  F.sagoma(SAGOMA.cembro, 3, leggero ? 1 : 0.88, leggero ? 0.94 : 0.66, 0.4, 0.72, leggero ? -0.3 : -1)
  if (!leggero) F.tronco(9, 0.03, 0.8, 0.95)
  return F.chiudi()
}

/** Gli alberelli, mezzi sepolti. */
function alberello() {
  const F = new Forma(83)
  for (let i = 0; i < 4; i++) {
    const t = i / 4, R = 0.33 * Math.pow(1 - t, 0.85) + 0.04
    for (let q = 0; q < 5; q++) { const a = ((q + 0.7 * F.r()) / 5) * 6.283 + i * 2.4, L = R * (0.8 + 0.35 * F.r()); F.ramo(RAMO, a, 0.06 + 0.85 * t, L, L * 0.8, (u) => u * 0.12 - 0.42 * u * u, [0, 1], false, 0.9 + 0.2 * t) }
  }
  F.ombraDa()
  F.sagoma(SAGOMA.piccolo, 3, 0.92, 1)
  return F.chiudi()
}

/** Ontani spogli e giovani larici: un ventaglio di steli che buca la neve. */
function cespuglio() {
  const F = new Forma(97); F.sagoma(SAGOMA.cespuglio, 3, 1, 1.8, 0.4, 0.95, 0.2); return F.chiudi()
}

/** Neve posata: una cupola bassa e irregolare. */
Forma.prototype.neve = function (x, y, z, rx, rz, alto, giri = 7) {
  const R = [[1, 0], [0.72, 0.72], [0, 1]].map(([r, h], k) => k === 2 ? [this.v(x, y + alto, z, NEVE, 0.5, 0.5, 0, 1, 0, 0.82, 0)] : Array.from({ length: giri }, (_, i) => { const a = i / giri * 6.283, c = Math.cos(a), s = Math.sin(a), q = r * (0.9 + 0.22 * caso(this.seme + i, k)); return this.v(x + c * rx * q, y + alto * h, z + s * rz * q, NEVE, 0.5 + c * r * 0.5, 0.5 + s * r * 0.5, c * (1 - h), 0.35 + h, s * (1 - h), 0.8, 0) }))
  for (let i = 0; i < giri; i++) { const j = (i + 1) % giri; this.idx.push(R[0][j], R[0][i], R[1][j], R[1][j], R[0][i], R[1][i], R[1][j], R[1][i], R[2][0]) }
}
/** Un tondo di legno dal punto A al punto B, corteccia attorno. */
Forma.prototype.tondo = function (A, B, r0, r1, lati, luce) {
  const d = new THREE.Vector3(B[0] - A[0], B[1] - A[1], B[2] - A[2]).normalize(), u = new THREE.Vector3(0, Math.abs(d.y) > 0.8 ? 0 : 1, Math.abs(d.y) > 0.8 ? 1 : 0).cross(d).normalize(), w = d.clone().cross(u), q = []
  for (let i = 0; i <= lati; i++) { const a = i / lati * 6.283, c = Math.cos(a), s = Math.sin(a), n = [u.x * c + w.x * s, u.y * c + w.y * s, u.z * c + w.z * s]; q.push([[A, r0, 0], [B, r1, 1]].map(([P, r, v]) => this.v(P[0] + n[0] * r, P[1] + n[1] * r, P[2] + n[2] * r, SCORZA, i / lati, v, n[0], n[1] + 0.15, n[2], luce, 0))) }
  for (let i = 0; i < lati; i++) this.quad(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1])
}
/** Un ceppo tagliato, col suo berretto di neve; alto 1. */
function ceppo() { const F = new Forma(101); F.tondo([0, -0.6, 0], [0, 0.72, 0], 0.5, 0.4, 9, 1); for (let i = 0; i < 4; i++) { const a = i * 1.7 + 0.4; F.tondo([Math.cos(a) * 0.3, 0.22, Math.sin(a) * 0.3], [Math.cos(a) * 0.95, -0.35, Math.sin(a) * 0.95], 0.17, 0.08, 5, 0.9) } F.neve(0, 0.69, 0, 0.47, 0.47, 0.34, 9); return F.chiudi() }
/** Un tronco caduto, mezzo sepolto, coi monconi dei rami; lungo circa 6 volte la sua «altezza». */
function caduto() {
  const F = new Forma(107); F.tondo([-3.1, 0.2, 0.1], [3, 0.42, -0.15], 0.34, 0.2, 8, 1); F.tondo([-3.12, 0.2, 0.1], [-3.5, 0.3, 0.12], 0.34, 0.12, 8, 0.8)
  for (const [x, a, l] of [[-1.4, 0.7, 0.9], [0.1, -0.5, 1.1], [1.3, 0.9, 0.8], [2.2, -0.8, 0.7]]) F.tondo([x, 0.35, 0], [x + 0.35, 0.35 + l * Math.cos(a), l * Math.sin(a)], 0.06, 0.02, 4, 0.9)
  for (const [x, l, h] of [[-2.2, 0.95, 0.2], [-0.5, 1.15, 0.24], [1.5, 1.05, 0.17]]) F.neve(x, 0.34 + (x + 2) * 0.03, 0, l, 0.32, h, 8)
  return F.chiudi()
}

/** Una zolla ventata: ciuffi d'erba secca e un sasso che bucano la neve sottile; larga circa 1,3 m. */
function zolla() {
  const F = new Forma(113), [R, mezza, y0, y1] = SAGOMA.erba, ciuffo = (x, z, h, a) => { for (const g of [a, a + 1.5]) { const c = Math.cos(g) * mezza * h, s = Math.sin(g) * mezza * h; F.quad(...[[-1, 0], [1, 0], [-1, 1], [1, 1]].map(([l, v]) => F.v(x + c * l, h * (y0 + (y1 - y0) * v) - 0.03, z + s * l, R, (l + 1) / 2, v, s * 0.3, 1, -c * 0.3, 1.5 + 0.5 * v, 0.2))) } }
  ciuffo(0, 0, 0.36, 0.3); ciuffo(0.42, 0.16, 0.25, 1.1); ciuffo(-0.3, 0.34, 0.29, 2); ciuffo(-0.12, -0.44, 0.22, 0.8)
  const giro = (r, y, o) => Array.from({ length: 6 }, (_, i) => { const a = i / 5 * 6.283, q = r * (0.8 + 0.4 * caso(i % 5, o)); return F.v(0.36 + Math.cos(a) * q, y, -0.3 + Math.sin(a) * q * 0.8, SCORZA, 0.1 + i * 0.04, 0.3 + o * 0.05, Math.cos(a), 0.5 + o, Math.sin(a), 1.25, 0.04) }) // un sasso basso e grigio
  const a = giro(0.16, -0.07, 0), b = giro(0.11, 0.12, 1), su = F.v(0.36, 0.17, -0.3, SCORZA, 0.3, 0.36, 0, 1, 0, 1.3, 0.04); for (let i = 0; i < 5; i++) { F.quad(a[i + 1], a[i], b[i + 1], b[i]); F.idx.push(b[i + 1], b[i], su) }
  return F.chiudi()
}

// ───────── I materiali: uno solo per tutti, con la sfumatura a puntini fra un livello e l'altro
let atlante = null, caricato = null
function texture() {
  if (atlante) return atlante
  caricato = new Promise((r) => { atlante = new THREE.TextureLoader().load(`${import.meta.env.BASE_URL}alberi/atlante.webp`, r, undefined, r) })
  atlante.colorSpace = THREE.SRGBColorSpace; atlante.anisotropy = 4
  return atlante
}

const PUNTINI = /* glsl */`
  float pu=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  if(pu>=vSoglie.x || pu<vSoglie.y) discard;`
// un piano visto di taglio è solo una riga scura: si dirada prima di arrivarci
const TAGLIO = `
  if(vFronda<-.1 && pu>7.*abs(dot(normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition))),normalize(vViewPosition)))-.35) discard;`
// il pieno in mezzo ai rami sparisce tutto insieme quando si arriva addosso all'albero
const ADDOSSO = 'if(fronda<-.5) vSoglie.x*=fronda<-.8 ? smoothstep(8.8,9.1,lontananza) : smoothstep(3.6,3.9,lontananza);'
// Vento, sole e tempo sono gli stessi per tutto il bosco. uVento: 0 fermo, 1 brezza.
export const ARIA_BOSCO = { uTempo: { value: 0 }, uVento: { value: 1 }, uSole: { value: new THREE.Vector3(-0.56, 0.47, 0.68).normalize() },
  uChi: { value: new THREE.Vector4(0, -1e4, 0, 0) }, uSoffio: { value: new THREE.Vector4(0, 0, 1, 0) }, uSoffioV: { value: new THREE.Vector2(0, 1) }, uScosse: { value: Array.from({ length: 4 }, () => new THREE.Vector4(0, 0, -99, 0)) } } // chi passa fra i rami (x, y, z, raggio) e gli ultimi alberi urtati (x, z, quando, quanto forte)
// Contro sole gli aghi si accendono: luce che passa attraverso, più forte sul bordo della chioma e guardando verso il sole.
// Poi un velo d'aria azzurra cresce con la distanza: il bosco lontano si stacca da quello vicino e non diventa una macchia nera.
const LUCE = /* glsl */`
  { vec3 so=normalize((viewMatrix*vec4(uSole,0.)).xyz); float contro=max(dot(-normalize(vViewPosition),so),0.); contro*=contro;
    float neve=smoothstep(.16,.5,diffuseColor.g);
    #ifdef USE_FOG
    if(uInsieme>.5){ // nel mondo aperto la luce è già quella vera (src/luce.js): si aggiunge solo quella che attraversa aghi e neve
      vec3 dal=directionalLights[0].color*insGrande; outgoingLight+=diffuseColor.rgb*dal*mix(vec3(.34,.33,.12),vec3(.16,.155,.15),neve)*(contro*contro*.75+contro*.10);
    } else
    #endif
    {
    float sole=smoothstep(.08,.55,dot(reflectedLight.directDiffuse,vec3(.33))/max(.004,dot(diffuseColor.rgb,vec3(.33))));   // al sole il legno è grigio paglia, in ombra non deve diventare viola
    outgoingLight*=mix(mix(mix(vec3(1.55,1.10,.62),vec3(.98,.97,.92),sole),vec3(1.20,1.04,.70),smoothstep(-.004,.006,diffuseColor.g-diffuseColor.r)),vec3(1.05,1.,.93),neve); // verde oliva, non azzurro
    outgoingLight+=mix(diffuseColor.rgb*vec3(2.1,1.65,.75), diffuseColor.rgb*vec3(.34,.30,.25), neve)*(contro*contro*.42+contro*.07);
    outgoingLight=mix(outgoingLight, vec3(.27,.36,.47), vVelo); } }
  #include <opaque_fragment>`
const ARIA = 'vVelo=.13*smoothstep(50.,950.,lontananza);'
const SOGLIE = 'vSoglie=vec2(smoothstep(uEntra.x,uEntra.y,lontananza), smoothstep(uEsce.x,uEsce.y,lontananza));'
const GRANDE = '2048.,1536.'

export function materialeBosco(entra = [-2, -1], esce = [1e7, 2e7]) {
  const m = new THREE.MeshLambertMaterial({ map: texture(), vertexColors: true, side: THREE.DoubleSide, alphaTest: 0.34, ...BORDI })
  const u = m.userData.u = { uEntra: { value: new THREE.Vector2(...entra) }, uEsce: { value: new THREE.Vector2(...esce) } }
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u, ARIA_BOSCO)
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float fronda; attribute vec2 pendio; varying float vFronda,vVelo,vAlto; varying vec2 vSoglie; uniform vec2 uEntra,uEsce; uniform float uTempo,uVento; uniform vec4 uChi, uSoffio, uScosse[4]; uniform vec2 uSoffioV;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vFronda=fronda; { vec3 q=(instanceMatrix*vec4(position,1.)).xyz-instanceMatrix[3].xyz; vAlto=q.y-.25-dot(pendio,q.xz); } // metri sopra la neve, che qui segue il pendio
        { vec3 pie=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz; float lontananza=distance(pie.xz, cameraPosition.xz); ${SOGLIE} ${ADDOSSO} ${ARIA}
          if(fronda>1. && fronda<1.5) transformed.y-=(fronda-1.)*.1*(1.-smoothstep(5.,10.,lontananza)); // di taglio il colmo sarebbe una riga dritta
          // la brezza: la cima ondeggia piano, i rami rispondono ognuno per conto suo
          if(lontananza<70.){ float f=uTempo*.9+pie.x*.09+pie.z*.07, alto=position.y*position.y, r=length(position.xz), k=uVento*(1.-smoothstep(45.,70.,lontananza));
            vec3 vento=vec3(.8,0.,-.6)*mat3(instanceMatrix); vento/=dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz);
            transformed+=vento*length(instanceMatrix[1].xyz)*alto*(.006+.009*sin(f)+.004*sin(f*2.7+1.3))*k;
            transformed.y+=r*k*(.022*sin(uTempo*1.7+pie.x+atan(position.z,position.x)*2.+position.y*17.)+.01*sin(uTempo*3.9+position.y*31.+pie.z)); }
          if(lontananza<40.){
            float grande=length(instanceMatrix[1].xyz), largo_=length(instanceMatrix[0].xyz), r=length(position.xz)*largo_, cede=fronda>.5 ? smoothstep(.25,1.6,r) : fronda<-.02 ? 0. : abs(fronda)<.1 ? 0. : smoothstep(.0,.5,position.y);
            if(fronda<-.1) cede=smoothstep(.25,1.6,r)*.8;
            vec3 M=(instanceMatrix*vec4(transformed,1.)).xyz, spinta=vec3(0.);
            // un albero urtato trema e si calma, i rami più della cima del tronco
            for(int k=0;k<4;k++){ float eta=uTempo-uScosse[k].z; if(eta>=0. && eta<3.5 && distance(pie.xz,uScosse[k].xy)<.4){ float s=uScosse[k].w*exp(-eta*1.7); spinta+=vec3(sin(eta*15.+position.y*4.),.5*sin(eta*19.+r*3.),cos(eta*13.+position.y*5.))*s*(.05*position.y*position.y*grande*.12+.11*cede); } }
            // il soffio della valanga li piega tutti dalla stessa parte: la cima di più, e frustano
            if(uSoffio.w>0.){ float s=uSoffio.w*(1.-smoothstep(.45,1.,distance(pie.xz,uSoffio.xy)/uSoffio.z)); spinta+=vec3(uSoffioV.x,-.22,uSoffioV.y)*s*(.8+.2*sin(uTempo*11.+pie.x)+.1*sin(uTempo*23.+pie.z+position.y*5.))*(.2*position.y*position.y*grande+.22*cede); }
            // chi passa sposta i rami: si aprono di lato e si richiudono dietro
            vec3 v=M-uChi.xyz; v.y*=.62; float d=length(v); if(uChi.w>0. && d<uChi.w){ float k=1.-d/uChi.w; k=k*(2.-k); spinta+=vec3(v.x/max(d,.05),.28,v.z/max(d,.05))*k*uChi.w*.85*cede; }
            // i rami bassi si posano sulla neve invece di entrarci
            M+=spinta;
            if(fronda>.5){ float a=M.y-pie.y-.25-dot(pendio,M.xz-pie.xz), sotto=.10+.05*sin(position.x*90.+position.z*70.)+.10*smoothstep(.3,1.2,r); if(a<sotto+.30) M.y+=sotto+.30*exp((a-sotto-.30)/.30)-a; }
            vec3 dm=M-(instanceMatrix*vec4(transformed,1.)).xyz; transformed+=vec3(dot(dm,instanceMatrix[0].xyz)/(largo_*largo_),dot(dm,instanceMatrix[1].xyz)/(grande*grande),dot(dm,instanceMatrix[2].xyz)/(largo_*largo_)); }
          // le sagome intere seguono il pendio in basso, così non restano mezze sepolte a monte e sospese a valle
          if(fronda<-.1){ vec3 q=(instanceMatrix*vec4(position,1.)).xyz-instanceMatrix[3].xyz; transformed.y+=dot(pendio,q.xz)/length(instanceMatrix[1].xyz)*(1.-smoothstep(.0,.55,position.y)); } }`)
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vFronda,vVelo,vAlto; varying vec2 vSoglie; uniform vec3 uSole; bool rovescio; float piede_;')
      .replace('#include <opaque_fragment>', LUCE)
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>' + PUNTINI + TAGLIO)
      // visto da sotto un ramo di abete è un altro disegno: niente neve, rametti e aghi in ombra
      .replace('#include <map_fragment>', `
        rovescio=!gl_FrontFacing && vFronda>.5; bool ramo=rovescio && vFronda<1.5;
        vec2 uvA=ramo ? (vMapUv-vec2(${RAMO[0].toFixed(5)},${RAMO[1].toFixed(5)}))*vec2(${(SOTTO[2] / RAMO[2]).toFixed(5)},${(SOTTO[3] / RAMO[3]).toFixed(5)})+vec2(${SOTTO[0].toFixed(5)},${SOTTO[1].toFixed(5)}) : vMapUv;
        vec4 colto=texture2D(map,uvA);
        if(abs(vFronda)<.05){ float g=dot(colto.rgb,vec3(.3,.6,.1)); colto.rgb=mix(colto.rgb,mix(vec3(g),colto.rgb,.38)*.74,smoothstep(.02,.08,colto.r-colto.b)); } // corteccia grigia e bruna, non arancio
        if(vFronda>.02 && vFronda<.06) colto.rgb=vec3(dot(colto.rgb,vec3(.4,.5,.1)))*vec3(1.15,1.12,1.06)+.03; // i sassi delle zolle
        piede_=abs(vFronda)<.02 ? 1.-smoothstep(.0,.07,vAlto-colto.r*.8-.04*sin(atan(vNormal.z,vNormal.x)*3.)) : 0.; colto.rgb=mix(colto.rgb,vec3(.60,.63,.69),piede_*.75); // la neve soffiata resta attaccata al piede della corteccia
        if(vFronda>.5) colto.rgb=mix(colto.rgb,vec3(.50,.57,.70),1.-smoothstep(.0,.20,vAlto-colto.g*.5+.05)); // i rami bassi entrano nella neve e ne escono imbiancati, senza un taglio netto
        #ifdef USE_FOG
        if(uInsieme>.5 && !rovescio){ // la neve sta a cuscini sui rami, più fitta verso le punte alte: le righe bianche del disegno, da sole, sembrano nervature
          vec3 W=cameraPosition+vFoschiaDir; vec2 piano_=vec2(W.x+W.z*.35,W.z-W.x*.35+W.y*.9); vec4 g1=texture2D(uPolvere,piano_*.31), g2=uFine>.5 ? texture2D(uPolvere,piano_*1.7) : g1.gbar; float riga=smoothstep(.10,.32,min(colto.r,colto.b));
          if(vFronda>.5){
            float asse=vFronda<1.7 ? 1.-abs(clamp((vMapUv.x-RX)/RW,0.,1.)*2.-1.) : .55, trama=dot(colto.rgb,vec3(.333));      // sta sul mezzo del ramo; ai lati spuntano gli aghi
            float carico=asse*.85+(g1.r-.5)*1.5+(g2.b-.5)*.8+(g2.r-.5)*.3, cuscino=smoothstep(.54,.82,carico+min(trama,.4)*.5);
            colto.rgb=mix(colto.rgb,vec3(trama)*vec3(.50,.56,.44),riga*(1.-cuscino)*.8);                                  // via le righe bianche dov'è rimasto nudo
            colto.rgb=mix(colto.rgb*1.3,vec3(.76,.785,.835)*(.84+.32*(g2.b-.3)+.10*min(trama,.4)),cuscino*.93); }
          else if(vFronda<-.05) colto.rgb*=1.25; }
        #endif
        diffuseColor*=colto;`.replace('RX', RAMO[0].toFixed(5)).replace('RW', RAMO[2].toFixed(5)))
      // da lontano gli aghi e i rametti non si assottigliano fino a sparire
      .replace('#include <alphatest_fragment>', `diffuseColor.a*=rovescio ? .60 : 1.+.28*max(0.,log2(max(length(dFdx(uvA*vec2(${GRANDE}))),length(dFdy(uvA*vec2(${GRANDE}))))));
        if(vFronda>.5) diffuseColor.a*=smoothstep(.5,2.1,length(vViewPosition)); // un ramo a un palmo dagli occhi si assottiglia ago per ago invece di riempire lo schermo
        #include <alphatest_fragment>
        if(rovescio) diffuseColor.rgb=vFronda<1.5 ? diffuseColor.rgb*vec3(1.35,1.32,1.12) : min(diffuseColor.rgb*.7,vec3(.045,.06,.055)+diffuseColor.rgb*.12);`)
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(vNormal+piede_*3.*(viewMatrix*vec4(0.,1.,0.,0.)).xyz);') // luce morbida anche sul rovescio
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nif(rovescio){ reflectedLight.directDiffuse*=.34; reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.13,.16,.20)*uGiorno.x; }') // sotto il ramo arriva solo il riflesso del manto
  }
  m.customProgramCacheKey = () => 'bosco'; m.userData.insieme = [0, 0]
  return m
}

/** Le forme per le piste delle lezioni, che hanno il loro bosco semplice. */
/** Gli alberi della Scuola: lì gira la lettura del corpo e la scheda grafica deve restare libera. */
export function formeBosco() { return { alto: abete(0, false, true), stretto: abete(1, false, true), leggero: abete(2, true), materiale: materialeBosco() } }

// ───────── Il bosco del mondo aperto
const TIPI = 5 // abete alto, abete stretto, abete largo, larice, cirmolo (il sesto, l'alberello, si vede solo da vicino)

export class Bosco {
  constructor(mondo) {
    this.M = mondo; this.scena = mondo.scena
    this.foreste = new Map() // per tassello: x, y, z, altezza, giro (li usa anche l'urto contro i tronchi)
    this.piante = new Map() // per tassello: specie e tinta degli stessi alberi, e gli alberelli
    this.coda = []; this.lontani = new Map()
    this.centro = new THREE.Vector3(1e9, 0, 0); this.taglio = { x: 1e9, z: 0, a: 9 }
    this.vicini = [new Float32Array(0), 0]
    ARIA_BOSCO.uSole.value = mondo.volta?.material.uniforms?.uSole?.value ?? ARIA_BOSCO.uSole.value; ARIA_BOSCO.uVento.value = NATURA.vento

    const ombra = (o) => { o.castShadow = true; const da = o.geometry.userData.ombra; if (da) { o.onBeforeShadow = () => o.geometry.setDrawRange(da, Infinity); o.onAfterShadow = () => o.geometry.setDrawRange(0, Infinity) } return o } // l'ombra la danno alla neve; fra i rami c'è già il buio disegnato
    const ist = (g, m, base) => {
      const n = Math.ceil(base * ABBONDA) // posto anche per il livello più ricco
      const o = new THREE.InstancedMesh(g, m, n); o.frustumCulled = false; o.count = 0
      o.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); o.instanceColor.setUsage(THREE.DynamicDrawUsage)
      this.scena.add(o); return o
    }
    const qui = materialeBosco([-2, -1], va(VICINO)), la = materialeBosco(arriva(VICINO), va(MEDIO))
    const alti = [abete(0, false), abete(1, false), abete(2, false), larice(false), cembro(false)]
    const bassi = [abete(0, true), abete(1, true), abete(2, true), larice(true), cembro(true)]
    this.modelli = alti.map((g, t) => ombra(ist(g, qui, t < 3 ? 90 : 60)))
    this.leggeri = bassi.map((g, t) => ist(g, la, t < 3 ? 520 : 300))
    const giu = materialeBosco([-2, -1], SOTTOBOSCO)
    this.sotto = [ombra(ist(alberello(), giu, 220)), ombra(ist(cespuglio(), giu, 160)), ombra(ist(ceppo(), giu, 40)), ombra(ist(caduto(), giu, 24)), ist(zolla(), giu, 260)]
    for (const o of [...this.modelli, ...this.leggeri, ...this.sotto]) o.geometry.setAttribute('pendio', new THREE.InstancedBufferAttribute(new Float32Array(o.instanceMatrix.count * 2), 2).setUsage(THREE.DynamicDrawUsage))
    this.materiali = { qui, la, giu }; this.cascata = new Cascata(this.scena)
    this.fotografa(bassi) // la foto del cartello è quella del modello che gli sta davanti: il passaggio non si vede
  }

  /** Rilegge le distanze di src/natura.js. */
  distanze() {
    fasce(); const { qui, la, giu } = this.materiali, metti = (m, a, b) => { if (a) m.userData.u.uEntra.value.set(...a); m.userData.u.uEsce.value.set(...b) }
    metti(qui, null, va(VICINO)); metti(la, arriva(VICINO), va(MEDIO)); metti(giu, null, SOTTOBOSCO); metti(this.matLontano, arriva(MEDIO), LONTANO)
    ARIA_BOSCO.uVento.value = NATURA.vento; this.centro.set(1e9, 0, 0); if (this.messo) this.messo.x = 1e9
  }

  /** Il cartello di ogni specie si fotografa una volta: un atlante dei colori e uno delle normali. */
  fotografa(forme) {
    const L = 192, H = 288, atl = (srgb) => {
      const t = new THREE.WebGLRenderTarget(L * TIPI, H, { samples: 4, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter })
      if (srgb) t.texture.colorSpace = THREE.SRGBColorSpace
      return t
    }
    this.colori = atl(true); this.normali = atl(false)
    this.matLontano = this.materialeLontano()
    this.pronto = (async () => { // quando l'atlante è arrivato
      await Promise.race([caricato, new Promise((r) => setTimeout(r, 8000))])
      const bake = new THREE.ShaderMaterial({
        side: THREE.DoubleSide, uniforms: { map: { value: texture() }, uCosa: { value: 0 } },
        vertexShader: 'attribute vec3 color; varying vec2 v; varying vec3 c,n; void main(){ v=uv; c=color; n=mat3(modelMatrix)*normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
        fragmentShader: 'uniform sampler2D map; uniform int uCosa; varying vec2 v; varying vec3 c,n; void main(){ vec4 t=texture2D(map,v); if(t.a<.4) discard; gl_FragColor=vec4(uCosa==0 ? t.rgb*c : normalize(n)*.5+.5, 1.); }',
      })
      const s = new THREE.Scene(), cam = new THREE.OrthographicCamera(-0.36, 0.36, 1.04, -0.06, 0, 4); cam.position.set(0, 0, 2)
      const o = new THREE.Mesh(forme[0], bake); o.rotation.y = 0.4; s.add(o) // un piano della sagoma dritto davanti all'obiettivo
      const r = this.M.r, prima = r.getClearAlpha(), col = r.getClearColor(new THREE.Color())
      for (const [rt, cosa, fondo] of [[this.colori, 0, new THREE.Color(0.03, 0.05, 0.045)], [this.normali, 1, new THREE.Color(0.5, 0.75, 0.85)]]) {
        bake.uniforms.uCosa.value = cosa; r.setClearColor(fondo, 0); rt.scissorTest = false; rt.viewport.set(0, 0, L * TIPI, H); r.setRenderTarget(rt); r.clear()
        const auto = r.autoClear; r.autoClear = false
        forme.forEach((g, i) => { o.geometry = g; rt.viewport.set(i * L, 0, L, H); r.setRenderTarget(rt); r.render(s, cam) })
        r.autoClear = auto
      }
      r.setRenderTarget(null); r.setClearColor(col, prima); bake.dispose()
    })()
  }

  materialeLontano() {
    const m = new THREE.MeshLambertMaterial({ map: this.colori.texture, alphaTest: 0.42, ...BORDI, side: THREE.DoubleSide })
    const u = { uNorm: { value: this.normali.texture }, uEntra: { value: new THREE.Vector2(...arriva(MEDIO)) }, uEsce: { value: new THREE.Vector2(...LONTANO) } }; m.userData.u = u; m.userData.insieme = [0, 0]
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, u, { uSole: ARIA_BOSCO.uSole })
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
          attribute vec4 albero; attribute vec2 specie; varying vec3 vDestra,vVerso; varying vec2 vSoglie; varying float vTinta,vRado,vVelo; uniform vec2 uEntra,uEsce;`)
        .replace('#include <uv_vertex>', `#include <uv_vertex>
          vMapUv=vec2((specie.x+position.x*(fract(albero.x*.37)<.5?-1.:1.)+.5)/${TIPI}., position.y); // metà sono specchiati
          vTinta=specie.y; vRado=specie.x>2.5&&specie.x<3.5?1.:0.;`)
        // il cartello gira verso chi guarda e, visto dall'alto, si china un poco per non diventare una riga
        .replace('#include <begin_vertex>', `
          vec3 occhio=cameraPosition-(albero.xyz+vec3(0.,albero.w*.45,0.));
          float lontananza=distance(albero.xz,cameraPosition.xz), piano=max(length(occhio.xz),.001);
          vec2 verso=occhio.xz/piano; float china=clamp(atan(occhio.y,piano)*.6,-.25,.65);
          vDestra=vec3(verso.y,0.,-verso.x); vVerso=vec3(verso.x,0.,verso.y);
          vec3 su=vec3(-verso.x*sin(china),cos(china),-verso.y*sin(china));
          vec3 transformed=albero.xyz+(vDestra*position.x*(specie.x<2.5?.65:.72)+su*(position.y*1.1-.06))*albero.w;
          ${SOGLIE} ${ARIA}
          if(vSoglie.x<=0. || vSoglie.y>=1.) transformed=vec3(0.,-9999.,0.);`)
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vDestra,vVerso; varying vec2 vSoglie; varying float vTinta,vRado,vVelo; uniform sampler2D uNorm; uniform vec3 uSole;')
        .replace('#include <opaque_fragment>', LUCE)
        .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>' + PUNTINI)
        .replace('#include <alphatest_fragment>', `diffuseColor.rgb*=vTinta;
          { vec3 su_=texture2D(uNorm,vMapUv).xyz*2.-1.; vec2 q_=vMapUv*vec2(9.,2.6)+floor(vTinta*97.)*.137; vec4 g1_=texture2D(uPolvere,q_); float g_=g1_.r*.6+(uFine>1.5 ? texture2D(uPolvere,q_*3.1).b : g1_.b)*.4;
            diffuseColor.rgb=mix(diffuseColor.rgb*mix(vec3(1.02,1.05,1.12),vec3(1.),vRado),vec3(.66,.69,.75),smoothstep(.58,.74,g_+su_.y*.06)*.34*(1.-vRado*.7)); }   // gli stessi cuscini di neve dei rami vicini
          diffuseColor.a*=(1.+.7*vRado)*(1.+.22*max(0.,log2(max(length(dFdx(vMapUv*vec2(${192 * TIPI}.,288.))),length(dFdy(vMapUv*vec2(${192 * TIPI}.,288.)))))));
          #include <alphatest_fragment>`)
        .replace('#include <normal_fragment_maps>', `
          { vec3 nb=texture2D(uNorm,vMapUv).xyz*2.-1.; normal=normalize((viewMatrix*vec4(vDestra*nb.x+vec3(0.,nb.y,0.)+vVerso*nb.z,0.)).xyz); }`)
    }
    return m
  }

  /** Gli alberi di un tassello: sempre gli stessi, decisi dalla posizione. */
  foresta(i, j) { const k = j * 100 + i; if (!this.foreste.has(k)) for (const _ of this.semina(i, j)); return this.foreste.get(k) }
  /** Lo stesso lavoro, una fila per volta. */
  * semina(i, j) {
    const k = j * 100 + i
    const M = this.M, out = [], tipi = [], giovani = [], cespi = [], legna = [], zolle = [], x0 = M.min[0] + i * TASS, z0 = M.min[1] + j * TASS, p = {}
    for (let cz = Math.floor(z0 / PASSO); cz * PASSO < z0 + TASS; cz++, yield) for (let cx = Math.floor(x0 / PASSO); cx * PASSO < x0 + TASS; cx++) {
      const x = (cx + caso(cx, cz)) * PASSO, z = (cz + caso(cz + 17, cx)) * PASSO
      if (x < x0 || z < z0 || x >= x0 + TASS || z >= z0 + TASS || x >= M.max[0] || z >= M.max[1]) continue
      M.piste.vicina(x, z, p); const h = M.grezza(x, z), den = M.bosco(x, z, h, p.margine)
      if (den < 0.1 && p.margine < -8) { const q = this.ventata(cx, cz, x0, z0); if (q) zolle.push(...q) }
      if (den <= 0) continue
      const gruppo = smooth(0.2, 0.72, rumore(x / 17 + 11, z / 17)), pieno = Math.max(den, 0.96 * smooth(0.14, 0.46, den)), fitto = pieno * (0.84 + 0.4 * gruppo) // macchie fitte e varchi, non una piantagione
      const c = caso(cx + 91, cz + 3), c2 = caso(cx + 37, cz + 53)
      if (c >= fitto + 0.13 * smooth(0.05, 0.4, den)) { // dove non cresce un albero: a volte un cespuglio che buca la neve, un ceppo, un tronco caduto
        const k = caso(cx + 7, cz + 77), macchia = smooth(0.56, 0.76, rumore(x / 24 + 70, z / 24)) * (1 - 0.6 * den)
        if (k < 0.34 * macchia && p.margine < -6) cespi.push(x, M.quotaNeve(x, z, p.margine) - 0.1, z, 0.7 + 1.1 * c2, c2 * 40, 0.85 + 0.3 * caso(cx, cz + 5), 0, 0)
        else if (k > 0.965 && den > 0.25 && p.margine < -7) { const lungo = k > 0.988, s = lungo ? 0.8 + 0.35 * c2 : 0.45 + 0.35 * c2, g = Math.atan2(M.grezza(x + 2, z) - M.grezza(x - 2, z), M.grezza(x, z + 2) - M.grezza(x, z - 2)); legna.push(x, M.quotaNeve(x, z, p.margine) + 0.02, z, s, lungo ? g + 0.35 * (c2 - 0.5) : c2 * 6, lungo ? 8 : 7, 0, 0) } // i tronchi si fermano di traverso al pendio
        continue
      }
      const gx = (M.grezza(x + 3, z) - h) / 3, gz = (M.grezza(x, z + 3) - h) / 3; if (Math.hypot(gx, gz) > 1.2) continue // sulle pareti non cresce
      const quota = h + M.M.h0, y = M.quotaNeve(x, z, p.margine) - 0.25, giro = caso(cx + 5, cz + 5) * 6.283
      const tinta = 0.78 + 0.36 * caso(cx + 2, cz + 9)
      if (c >= fitto) { giovani.push(x, y + 0.15, z, 1.1 + 2.6 * c2 * c2, giro, tinta * 1.05, gx, gz); continue } // ai margini e nei varchi i piccoli
      // specie: l'abete rosso domina; salendo arrivano i cirmoli, i larici a gruppi dove c'è luce
      const alto = smooth(1840, 2040, quota + 130 * (rumore(x / 140, z / 140) - 0.5))
      const larici = 0.05 + 0.34 * smooth(0.56, 0.78, rumore(x / 62 + 40, z / 62)) + 0.16 * (1 - smooth(0.2, 0.7, den))
      const s = caso(cx + 13, cz + 71), s2 = caso(cx + 61, cz + 29)
      const tipo = s < alto * 0.55 ? 4 : s < alto * 0.55 + larici * (1 - alto * 0.4) ? 3 : s2 < 0.5 ? 0 : s2 < 0.77 ? 1 : 2
      const cresce = 1 - 0.45 * smooth(LIMITE - 200, LIMITE, quota) // verso il limite del bosco restano bassi e storti
      let alt = (6 + 13.5 * Math.pow(caso(cx, cz + 41), 1.25)) * cresce * (0.78 + 0.3 * smooth(0.25, 0.85, den))
      if (tipo === 4) alt *= 0.66; else if (tipo === 2) alt *= 0.82
      out.push(x, y, z, alt, giro); tipi.push(tipo, tinta * (tipo === 3 ? 1.08 : 1), gx, gz)
    }
    this.foreste.set(k, new Float32Array(out)); this.piante.set(k, { tipi: new Float32Array(tipi), giovani: new Float32Array(giovani), cespi: new Float32Array(cespi), legna: new Float32Array(legna), zolle: new Float32Array(zolle) })
  }

  /** Dove tira vento la neve è sottile: lo stesso disegno del materiale della neve (src/aperto.js), così i ciuffi stanno sulle chiazze scoperte. */
  ventata(cx, cz, x0, z0) {
    const M = this.M, d = (this.grana ??= M.paesaggio?.U.uRumore.value.image.data); if (!d) return null
    const R = (x, z, c) => d[(((Math.floor(z * 256) % 256 + 256) % 256) * 256 + (Math.floor(x * 256) % 256 + 256) % 256) * 4 + c] / 255
    const dosso = (x, z) => smooth(0.52, 0.66, R(x / 37, z / 37, 0) * 0.7 + R(x / 37, z / 37, 2) * 0.3), mx = (cx + 0.5) * PASSO, mz = (cz + 0.5) * PASSO; if (dosso(mx, mz) < 0.35) return null
    let meglio = null, m = 0.62
    for (let k = 0; k < 7; k++) { const x = (cx + caso(cx + k, cz + 201)) * PASSO, z = (cz + caso(cz + k, cx + 203)) * PASSO; if (x < x0 || z < z0 || x >= x0 + TASS || z >= z0 + TASS) continue; const v = R(x / 2.3, z / 2.3, 3) * 0.55 + R(x / 2.3, z / 2.3, 1) * 0.45 + dosso(x, z) * 0.1; if (v > m) { m = v; meglio = [x, z] } }
    if (!meglio) return null
    const [x, z] = meglio, p = {}, h = M.grezza(x, z), gx = (M.grezza(x + 1.5, z) - M.grezza(x - 1.5, z)) / 3, gz = (M.grezza(x, z + 1.5) - M.grezza(x, z - 1.5)) / 3, ripido = 1 - 1 / Math.sqrt(1 + gx * gx + gz * gz)
    if (h < -60 + 120 * caso(cx, cz + 7) || ripido < 0.025 || ripido > 0.22) return null
    M.piste.vicina(x, z, p); if (p.margine > -8 || M.paese?.occupato(x, z) || M.celleStrada?.has(Math.floor(x / 4) * 8192 + Math.floor(z / 4)) || M.paesaggio.riva(x, z) < 9) return null
    return [x, h + M.cunette(x, z, p.margine) - 0.02, z, 0.8 + 0.7 * caso(cx + 3, cz + 9), caso(cx, cz) * 6.283, 0.85 + 0.3 * caso(cz, cx), gx, gz]
  }

  /** Gli alberi che `servono(…, true)` vorrà subito, una fila per volta. */
  *spargi(x, z) {
    const M = this.M, R = SUBITO + TASS * 1.5
    for (let j = Math.max(0, Math.floor((z - R - M.min[1]) / TASS)); j <= Math.min(M.nz - 1, Math.floor((z + R - M.min[1]) / TASS)); j++) for (let i = Math.max(0, Math.floor((x - R - M.min[0]) / TASS)); i <= Math.min(M.nx - 1, Math.floor((x + R - M.min[0]) / TASS)); i++) if (!this.foreste.has(j * 100 + i)) yield* this.semina(i, j)
  }

  /** I cartelli lontani di un quadrato di 2×2 tasselli: si costruiscono una volta e restano. */
  cartelli(I, J) {
    const M = this.M, dati = [], specie = []; let y0 = 1e9, y1 = -1e9
    for (let j = J * 2; j < Math.min(M.nz, J * 2 + 2); j++) for (let i = I * 2; i < Math.min(M.nx, I * 2 + 2); i++) {
      const f = this.foreste.get(j * 100 + i), P = this.piante.get(j * 100 + i)
      for (let k = 0, n = 0; k < f.length; k += 5, n += 4) {
        dati.push(f[k], f[k + 1], f[k + 2], f[k + 3]); specie.push(P.tipi[n], P.tipi[n + 1]); y0 = Math.min(y0, f[k + 1]); y1 = Math.max(y1, f[k + 1] + f[k + 3])
      }
    }
    if (!dati.length) return null
    const g = new THREE.InstancedBufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, -0.5, 1, 0, 0.5, 1, 0], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 1, 1], 2)); g.setIndex([0, 1, 2, 2, 1, 3])
    g.setAttribute('albero', new THREE.InstancedBufferAttribute(new Float32Array(dati), 4)); g.setAttribute('specie', new THREE.InstancedBufferAttribute(new Float32Array(specie), 2)); g.instanceCount = dati.length / 4
    const cx = M.min[0] + (I * 2 + 1) * TASS, cz = M.min[1] + (J * 2 + 1) * TASS
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(cx, (y0 + y1) / 2, cz), Math.hypot(TASS * 1.42, (y1 - y0) / 2) + 12)
    const o = new THREE.Mesh(g, this.matLontano); o.matrixAutoUpdate = false; this.scena.add(o)
    return o
  }

  /** Quali quadrati servono attorno a (x, z): quelli che mancano vanno in coda; con `subito` quelli non lontanissimi si fanno adesso. */
  servono(x, z, subito) {
    const M = this.M, R = LONTANO[1]; this.coda.length = 0
    for (let J = Math.max(0, Math.floor((z - R - M.min[1]) / TASS / 2)); J <= Math.min(Math.ceil(M.nz / 2) - 1, Math.floor((z + R - M.min[1]) / TASS / 2)); J++) for (let I = Math.max(0, Math.floor((x - R - M.min[0]) / TASS / 2)); I <= Math.min(Math.ceil(M.nx / 2) - 1, Math.floor((x + R - M.min[0]) / TASS / 2)); I++) {
      const d = Math.hypot(M.min[0] + (I * 2 + 1) * TASS - x, M.min[1] + (J * 2 + 1) * TASS - z), k = J * 100 + I
      let o = this.lontani.get(k)
      if (o === undefined && d < R + 230) {
        if (!subito || d > SUBITO) { this.coda.push([d, I, J]); continue }
        for (let j = J * 2; j < Math.min(M.nz, J * 2 + 2); j++) for (let i = I * 2; i < Math.min(M.nx, I * 2 + 2); i++) this.foresta(i, j)
        o = this.cartelli(I, J); this.lontani.set(k, o)
      }
    }
    for (const o of this.lontani.values()) if (o) o.visible = Math.hypot(o.geometry.boundingSphere.center.x - x, o.geometry.boundingSphere.center.z - z) < R + 230 // quelli rimasti indietro non si disegnano
    this.coda.sort((a, b) => b[0] - a[0])
  }

  /** Un pezzo per volta, i più vicini per primi: così mentre scii non si ferma niente. */
  inCoda() {
    const q = this.coda; if (!q.length) return
    const M = this.M, [, I, J] = q[q.length - 1]
    for (let j = J * 2; j < Math.min(M.nz, J * 2 + 2); j++) for (let i = I * 2; i < Math.min(M.nx, I * 2 + 2); i++) if (!this.foreste.has(j * 100 + i)) {
      const via = performance.now(); if (this.aMeta?.k !== j * 100 + i) this.aMeta = { k: j * 100 + i, g: this.semina(i, j) }
      while (!this.aMeta.g.next().done) if (performance.now() - via > 1.2) return
      this.aMeta = null; return
    }
    q.pop(); this.lontani.set(J * 100 + I, this.cartelli(I, J))
  }

  /** Gli alberi attorno a chi guarda, con posizione e colore già pronti da copiare. */
  raccogli(x, z) {
    const M = this.M, R = MEDIO[1] + 14, m = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s = new THREE.Vector3(), su = new THREE.Vector3(0, 1, 0)
    let [buf, n] = this.vicini; n = 0
    const nn = new THREE.Vector3(), Q = new THREE.Quaternion(), metti = (f, k, tipo, tinta, gx, gz) => {
      const d = Math.hypot(f[k] - x, f[k + 2] - z); if (d > R) return
      if ((n + 1) * 24 > buf.length) { const nuovo = new Float32Array(Math.max(24 * 2048, buf.length * 2)); nuovo.set(buf); buf = nuovo }
      const h = f[k + 3], largo = h * ((tipo < 3 ? 0.82 : 0.92) + 0.22 * caso(f[k], f[k + 2]))
      m.compose(v.set(f[k], f[k + 1], f[k + 2]), q.setFromAxisAngle(su, f[k + 4]), s.set(largo, h, largo)); const o = n++ * 24
      if (tipo === TIPI + 4) m.compose(v, q.premultiply(Q.setFromUnitVectors(su, nn.set(-gx, 1, -gz).normalize())), s.set(h, h, h)) // la zolla sta coricata sul pendio
      buf.set(m.elements, o); buf[o + 16] = tipo; buf[o + 17] = f[k]; buf[o + 18] = f[k + 2]
      buf[o + 19] = tinta * (0.95 + 0.08 * caso(f[k], 3)); buf[o + 20] = tinta; buf[o + 21] = tinta * (0.96 + 0.1 * caso(f[k + 2], 7)); buf[o + 22] = gx; buf[o + 23] = gz
    }
    for (let j = Math.max(0, Math.floor((z - R - M.min[1]) / TASS)); j <= Math.min(M.nz - 1, Math.floor((z + R - M.min[1]) / TASS)); j++) for (let i = Math.max(0, Math.floor((x - R - M.min[0]) / TASS)); i <= Math.min(M.nx - 1, Math.floor((x + R - M.min[0]) / TASS)); i++) {
      const f = this.foresta(i, j), P = this.piante.get(j * 100 + i)
      for (let k = 0, t = 0; k < f.length; k += 5, t += 4) metti(f, k, P.tipi[t], P.tipi[t + 1], P.tipi[t + 2], P.tipi[t + 3])
      for (let k = 0; k < P.giovani.length; k += 8) metti(P.giovani, k, TIPI, P.giovani[k + 5], P.giovani[k + 6], P.giovani[k + 7])
      for (let k = 0; k < P.cespi.length; k += 8) metti(P.cespi, k, TIPI + 1, P.cespi[k + 5], 0, 0)
      for (let k = 0; k < P.legna.length; k += 8) metti(P.legna, k, P.legna[k + 5], 1, 0, 0)
      for (let k = 0; k < P.zolle.length; k += 8) metti(P.zolle, k, TIPI + 4, P.zolle[k + 5], P.zolle[k + 6], P.zolle[k + 7])
    }
    this.vicini = [buf, n]; this.centro.set(x, 0, z); this.taglio.x = 1e9
  }

  /** Mette negli stampi gli alberi che si vedono da qui; quelli vicinissimi tutti, per le ombre. */
  smista(x, z, fx, fz, mezzo) {
    const [buf, n] = this.vicini, stampi = [...this.modelli, ...this.leggeri, ...this.sotto], quanti = new Array(stampi.length).fill(0), cos = Math.cos(mezzo)
    const metti = (s, o) => {
      const st = stampi[s], i = quanti[s]; if (i >= st.instanceMatrix.count) return
      st.instanceMatrix.array.set(buf.subarray(o, o + 16), i * 16); st.instanceColor.array.set(buf.subarray(o + 19, o + 22), i * 3); const g = st.geometry.attributes.pendio; if (g) { g.array[i * 2] = buf[o + 22]; g.array[i * 2 + 1] = buf[o + 23] } quanti[s]++
    }
    for (let k = 0; k < n; k++) {
      const o = k * 24, tipo = buf[o + 16], dx = buf[o + 17] - x, dz = buf[o + 18] - z, d = Math.hypot(dx, dz)
      const visto = mezzo >= 3 || dx * fx + dz * fz > d * cos - 11
      if (tipo >= TIPI) { if (d < Math.min(30, SOTTOBOSCO[1]) || (d < SOTTOBOSCO[1] + 4 && visto)) metti(TIPI + tipo, o); continue }
      if (d < VICINO[1] + 5) metti(tipo, o)
      if (d > VICINO[0] - 5 && d < MEDIO[1] + 5 && visto) metti(TIPI + tipo, o)
    }
    stampi.forEach((st, s) => {
      st.count = quanti[s]; st.visible = quanti[s] > 0
      for (const a of [st.instanceMatrix, st.instanceColor, st.geometry.attributes.pendio]) { if (!a) continue; a.clearUpdateRanges(); a.addUpdateRange(0, quanti[s] * a.itemSize); a.needsUpdate = true }
    })
  }

  /** Tutto quello che si vede da (x, z), subito. */
  prepara(x, z) { this.servono(x, z, true); this.raccogli(x, z); this.smista(x, z, 0, -1, 9); this.messo = new THREE.Vector3(x, 0, z) }

  /** Chi scia sta in (x, y, z): se finisce fra i rami, l'albero trema e lascia cadere la sua neve. */
  tocca(x, y, z, t) {
    const U = ARIA_BOSCO, q = this.chi ??= { x, z, t, dentro: new Set(), n: 0 }, dt = t - q.t, v = dt > 0.001 && dt < 0.5 ? Math.hypot(x - q.x, z - q.z) / dt : 0; q.x = x; q.z = z; q.t = t
    U.uChi.value.set(x, y + 0.75, z, 1.5); if (v > 60) { q.dentro.clear(); return }
    const [buf, n] = this.vicini, ora = new Set()
    for (let k = 0; k < n; k++) {
      const o = k * 24, dx = buf[o + 17] - x, dz = buf[o + 18] - z; if (dx > 5 || dx < -5 || dz > 5 || dz < -5) continue
      const tipo = buf[o + 16], h = buf[o + 5]; if (tipo === TIPI + 4 && dx * dx + dz * dz < 0.3) this.schiaccia(x, z, 0.55); if (tipo > TIPI + 1) continue
      const R = tipo === 3 ? h * 0.10 : tipo < TIPI ? Math.min(3, h * 0.19) : h * 0.34 + 0.3; if (dx * dx + dz * dz > R * R) continue
      const chiave = buf[o + 17] * 8192 + buf[o + 18]; ora.add(chiave); if (q.dentro.has(chiave) || v < 1.2) continue
      const forza = Math.min(1, 0.25 + v / 12); U.uScosse.value[q.n++ % 4].set(buf[o + 17], buf[o + 18], t, forza)
      const s = this.M.spruzzi; if (s) for (let i = 0; i < 26 * forza; i++) { const a = Math.random() * 6.283, r = R * Math.sqrt(Math.random()), grosso = Math.random() < 0.3, X = buf[o + 17] + Math.cos(a) * r, Z = buf[o + 18] + Math.sin(a) * r; s.lancia(X, y + 0.8 + Math.random() * Math.min(2.6, h * 0.6), Z, Math.cos(a) * 0.5, -0.2 - Math.random() * 0.6, Math.sin(a) * 0.5, grosso ? 0.16 : 0.035, grosso ? 1 : 0, y - 0.1) }
      vivo.manda('frasca', { x: buf[o + 17], z: buf[o + 18], forza })
    }
    q.dentro = ora
  }

  /** I ciuffi e i sassi che bucano la neve, dove passa qualcuno, finiscono sotto quella smossa e ci restano. */
  schiaccia(x, z, r) {
    const [buf, n] = this.vicini; let fatti = 0
    for (let k = 0; k < n; k++) { const o = k * 24; if (buf[o + 16] !== TIPI + 4 || Math.hypot(buf[o + 17] - x, buf[o + 18] - z) > r || buf[o + 13] < -9e3) continue; buf[o + 13] = -1e4; fatti++ }
    if (!fatti) return; this.taglio.x = 1e9; const P = this.piante.get(Math.floor((z - this.M.min[1]) / TASS) * 100 + Math.floor((x - this.M.min[0]) / TASS))
    for (let k = 0; P && k < P.zolle.length; k += 8) if (Math.hypot(P.zolle[k] - x, P.zolle[k + 2] - z) <= r) P.zolle[k + 1] = -1e4
  }
  /** Un colpo nella neve (atterraggio, valanga) in (x, y, z): gli alberi entro `raggio` metri tremano e si scaricano. fx: effetti.js, per le zolle. */
  scrolla(x, y, z, raggio, forza, fx = null, quanti = 3) {
    const U = ARIA_BOSCO, q = this.chi ??= { x, z, t: 0, dentro: new Set(), n: 0 }, [buf, n] = this.vicini, V = []
    for (let k = 0; k < n; k++) { const o = k * 24, d = Math.hypot(buf[o + 17] - x, buf[o + 18] - z); if (d < raggio && buf[o + 16] < 5 && d > 0.5) V.push([d, o]) }
    V.sort((a, b) => a[0] - b[0]); for (const [d, o] of V.slice(0, quanti)) {
      const f = forza * (1 - 0.7 * d / raggio), h = buf[o + 5], X = buf[o + 17], Z = buf[o + 18], R = Math.min(2.8, h * (buf[o + 16] === 3 ? 0.1 : 0.18)), sp = this.M.spruzzi, y0 = buf[o + 13] ?? y; U.uScosse.value[q.n++ % 4].set(X, Z, U.uTempo.value, f)
      if (sp) for (let i = 0; i < 34 * f; i++) { const a = Math.random() * 6.283, u = Math.random(), r = R * (1 - 0.75 * u) * (0.5 + 0.5 * Math.random()), polvere = i % 5 < 2, Y = y0 + h * (0.15 + 0.62 * u); sp.lancia(X + Math.cos(a) * r, Y, Z + Math.sin(a) * r, Math.cos(a) * 0.5, -0.3 - Math.random(), Math.sin(a) * 0.5, polvere ? 0.2 : 0.045, polvere ? 1 : 0, y0 + 0.1, 0.9, 0.55) }
      if (fx?.zolle) for (let i = 0; i < 6 * f; i++) { const a = Math.random() * 6.283, r = R * (0.4 + 0.5 * Math.random()); fx.zolle.lancia(X + Math.cos(a) * r, y0 + h * (0.12 + 0.3 * Math.random()), Z + Math.sin(a) * r, 0, -0.5, 0, 0.07, 14) }
    }
    return V.length
  }

  /** A ogni fotogramma: un pezzo di bosco nuovo se serve, e si rismista quando chi guarda si sposta o si gira. */
  aggiorna(camera, t) {
    const { x, z } = camera.position
    if (t !== undefined) { ARIA_BOSCO.uTempo.value = t; this.cascata.passo(t, camera, this.vicini) }
    if (!this.messo || Math.hypot(x - this.messo.x, z - this.messo.z) > 60) { this.servono(x, z); (this.messo ??= new THREE.Vector3()).set(x, 0, z) }
    this.inCoda()
    const nuovo = Math.hypot(x - this.centro.x, z - this.centro.z) > 9
    if (nuovo) this.raccogli(x, z)
    const e = camera.matrixWorld.elements, L = Math.hypot(e[8], e[10]), fx = L ? -e[8] / L : 0, fz = L ? -e[10] / L : -1, angolo = Math.atan2(fz, fx), T = this.taglio
    // mezzo campo visivo in orizzontale, con un buon margine per le curve; guardando in giù si tiene tutto
    const mezzo = Math.abs(e[9]) > 0.6 ? 9 : Math.atan(Math.tan(camera.fov * Math.PI / 360) * camera.aspect) + 0.3
    if (!nuovo && Math.hypot(x - T.x, z - T.z) < 3 && Math.abs(Math.atan2(Math.sin(angolo - T.a), Math.cos(angolo - T.a))) < 0.09 && Math.abs(mezzo - T.m) < 0.05) return
    T.x = x; T.z = z; T.a = angolo; T.m = mezzo
    this.smista(x, z, fx, fz, mezzo)
  }
}

/** Ogni tanto un ramo carico si scarica: una tendina di neve che scende e si disfa, vicino a chi scia. Una chiamata di disegno, solo mentre cade. */
class Cascata {
  constructor(scena) {
    const n = 90, dove = new Float32Array(n * 3), dati = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) { const a = caso(i, 1) * 6.283, r = Math.sqrt(caso(i, 2)); dove.set([Math.cos(a) * r, caso(i, 3), Math.sin(a) * r], i * 3); dati.set([caso(i, 4), i % 3 ? 0.25 + 0.5 * caso(i, 5) : 0.8 + 0.6 * caso(i, 5), i % 3 ? 0 : 1], i * 3) }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(dove, 3)); g.setAttribute('dati', new THREE.BufferAttribute(dati, 3))
    this.u = { uDa: { value: new THREE.Vector4(0, 0, 0, 1) }, uEta: { value: 9 }, uPunto: { value: 600 } }
    this.o = new THREE.Points(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: this.u,
      vertexShader: `attribute vec3 dati; uniform vec4 uDa; uniform float uEta,uPunto; varying float vA;
        void main(){ float t=max(0.,uEta-dati.x*.55), polvere=dati.z; vec3 p=uDa.xyz+position*vec3(uDa.w,.5,uDa.w);
          float giu=mix(4.4*t*t/(1.+.42*t), 1.5*t*t/(1.+.9*t), polvere); p.y-=giu; p.xz+=vec2(.8,-.6)*t*mix(.12,.75,polvere)+position.xz*t*mix(.1,.5,polvere);
          vA=smoothstep(0.,.08,uEta-dati.x*.55)*(1.-smoothstep(mix(1.2,1.6,polvere),mix(1.7,3.1,polvere),t))*mix(.95,.30,polvere);
          vec4 m=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m; gl_PointSize=min(160.,uPunto*dati.y*mix(.16,.62*(1.+t*.6),polvere)/max(.5,-m.z)); if(vA<=.001) gl_Position=vec4(2.,2.,2.,1.); }`,
      fragmentShader: 'varying float vA; void main(){ float d=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(.80,.87,.98,vA*smoothstep(1.,.25,d)); \n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n }',
    }))
    this.o.frustumCulled = false; this.o.visible = false; this.o.renderOrder = 4; scena.add(this.o); this.da = -9; this.poi = 6
  }
  passo(t, camera, [buf, n]) {
    if (t < this.da) { this.da = -9; this.poi = t + 4 }
    const eta = t - this.da; this.u.uEta.value = eta; this.o.visible = eta < 3.7 && !NATURA.notte // col buio la tendina, che non prende luce, sarebbe una macchia bianca
    if (t < this.poi || eta < 4 || !NATURA.cascate || !n) return
    this.poi = t + 1.2; const e = camera.matrixWorld.elements, { x, z } = camera.position
    for (let giro = 0; giro < 14; giro++) { // un abete a tiro, davanti a chi guarda
      const o = Math.floor(Math.random() * n) * 24, dx = buf[o + 17] - x, dz = buf[o + 18] - z, d = Math.hypot(dx, dz)
      if (buf[o + 16] > 2 || d < 7 || d > 30 || -(dx * e[8] + dz * e[10]) < d * 0.8) continue
      const h = buf[o + 5], a = Math.atan2(-dz, -dx) + (Math.random() - 0.5) * 1.6, k = 0.3 + 0.35 * Math.random(), r = h * 0.2 * (1 - k)
      this.u.uDa.value.set(buf[o + 12] + Math.cos(a) * r, buf[o + 13] + h * k, buf[o + 14] + Math.sin(a) * r, 0.35 + 0.035 * h); this.u.uPunto.value = innerHeight * camera.projectionMatrix.elements[5]
      this.da = t; this.poi = t + (6 + 12 * Math.random()) / NATURA.cascate; return
    }
  }
}
