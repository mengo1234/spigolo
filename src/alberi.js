// Il bosco di Racines d'inverno: abete rosso (tre forme), larice spoglio, cirmolo, latifoglia spoglia (src/latifoglia.js) e alberelli.
// Tre livelli di dettaglio che si sfumano uno nell'altro, tutti nati dallo stesso albero: modelli veri vicino, gli stessi con un quarto delle facce a media distanza,
// lontano un cartello per albero con la foto di quello vero da otto lati (src/alberi-lontani.js).
import { piantaLibera } from './pianta-libera.js'
import { PROFILO, tintaBosco } from './bosco-specie.js'
import { SGOMBRA } from './davanti.js'
import { alleSpalle } from './alle-spalle.js'
import { festaNelCampo, nelLivello } from './campo-bosco.js'
import { dividi } from './alberi-divisi.js'
import * as THREE from 'three'
import { GLSL_ARIA } from './luce.js'
import { BORDI } from './paesaggio-misure.js'
import { neveSulRamo, ramettoLegno } from './natura-rami.js'
import { NATURA } from './natura.js'
import { CaricoRami } from './neve-rami.js'
import { fotografa, materialeLontano } from './alberi-lontani.js'
import { fotografaRametti, COLONNE, RIGHE } from './rametti.js'
import { FORMA, FORMA_DATI, FUSTO, inForma, latifoglia, legno, numeri, quale as qualeScheletro } from './latifoglia.js'
import * as FRONDE from './fronde.js'
import { Palchi, SCUOTE, VENTO_ALBERI } from './palchi.js'
import { NUDO, nudo, sfronda, unisci } from './boschetto.js'
import { LUCE as LUCE_ } from './luce.js'
import { alberiVeri } from './alberi-paese.js'
import { sottoTorre } from './torre-scoiattoli.js'
import { posa } from './fogli-di-lavoro.js'
import { OmbreBosco } from './ombre-bosco.js'

const TASS = 160, PASSO = 5.1
// Dove un livello lascia il posto al successivo, metri: chi arriva è pieno (a metà fascia) prima che l'altro cominci a sparire, così nessun albero diventa trasparente.
const ADDOSSO_A = [], VICINO = [], MEDIO = [], LONTANO = [], SOTTOBOSCO = [], SUBITO = 950, ABBONDA = 3.3 // oltre SUBITO, al via, si riempie in pochi fotogrammi
function fasce() { // da src/natura.js: la sfumatura fra un livello e l'altro è una parte fissa della distanza
  const N = NATURA, f = (v, d, k) => { v[0] = d * (1 - k); v[1] = d * (1 + k) }
  f(ADDOSSO_A, Math.min(9, N.alberiVicini * 0.34), 0.30); f(VICINO, N.alberiVicini, 0.24); f(MEDIO, Math.max(N.alberiMedi, N.alberiVicini * 1.7), 0.25); f(LONTANO, N.alberiLontani, 0.061); f(SOTTOBOSCO, N.sottobosco * 0.86, 0.16)
}
fasce()
// Nella fascia fra vicini e medi ogni albero si disegna due volte. Chi arriva è già coperto dall'altro, che è ancora pieno: gli basta l'ultimo pezzo prima della metà; chi va via lo fa in metà strada.
export const PASSAGGIO = { arriva: 0.35, va: 0.55 } // parti di mezza fascia; 1 e 1 = com'era
const arriva = ([a, b]) => [a, (a + b) / 2], va = ([a, b]) => [(a + b) / 2, b]
const arrivaMedi = () => { const [a, m] = arriva(VICINO); return [m - (m - a) * PASSAGGIO.arriva, m] }, vannoVicini = () => { const [m, b] = va(VICINO); return [m, m + (b - m) * PASSAGGIO.va] }
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const caso = (x, z) => { const n = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return n - Math.floor(n) }
function rumore(x, z) { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (caso(i, j) * (1 - a) + caso(i + 1, j) * a) * (1 - b) + (caso(i, j + 1) * (1 - a) + caso(i + 1, j + 1) * a) * b }

// ───────── Le forme: alte 1, poi ogni albero le scala alla sua altezza. L'atlante (2048×1536) è fatto da strumenti/alberi.py.
const T = (x, y, w, h) => [x / 2048, 1 - (y + h) / 1536, w / 2048, h / 1536]
const RAMO = T(0, 0, 640, 1024), CIUFFO = T(1088, 576, 448, 448), LARICE = T(1664, 1024, 256, 512), SCORZA = T(1280, 1024, 256, 512), NEVE = T(1544, 1032, 112, 112), SOTTO = T(0, 1024, 320, 512)
// le sagome intere: riquadro, mezza larghezza, da che altezza a che altezza (in altezze d'albero)
const SAGOMA = { abete: [T(640, 0, 448, 1024), 0.2297, -0.02, 1.03], cembro: [T(1088, 0, 448, 576), 0.4044, -0.02, 1.02], larice: [T(1536, 0, 448, 1024), 0.2297, -0.02, 1.03], piccolo: [T(320, 1024, 448, 512), 0.4812, -0.03, 1.07], erba: [T(1536, 1160, 128, 160), 0.41, -0.03, 1.01], cespuglio: [T(780, 1036, 488, 488), 0.553, -0.033, 1.073] }

class Forma {
  constructor(seme) { this.pos = []; this.uv = []; this.nor = []; this.col = []; this.fr = []; this.idx = []; this.n = 0; this.seme = seme; this.ra = []; this.rami = []; this.ora = 0; this.pern = []; this.pe = [0, 0, 1]; this.fl = 0; this.palchi = [] }
  r() { return caso(this.seme, ++this.n) }
  /** Da qui in poi i vertici sono del ramo maestro p: {i, a, y, L, P(u), t}, i da 1 a 127. Lo shader e src/palchi.js lo muovono tutto intero attorno al suo attacco. Senza niente: basta. */
  palco(p) { if (!p) { this.pe = [0, 0, 1]; this.ora = 0; return } this.palchi[p.i] = p; this.ora = p.num ?? 0; this.pe = [p.y, p.i + Math.min(0.9999, ((p.a / 6.2831853) % 1 + 1) % 1), p.L] }
  /** fronda 1: ha un sopra e un sotto (la neve si vede solo da sopra). */
  v(x, y, z, T, u, v, nx, ny, nz, luce, fronda) {
    const L = Math.hypot(nx, ny, nz) || 1
    this.pos.push(x, y, z); this.uv.push(T[0] + u * T[2], T[1] + v * T[3]); this.nor.push(nx / L, ny / L, nz / L); this.col.push(luce * 1.3, luce * 1.3, luce * 1.3); this.fr.push(fronda); this.ra.push(this.ora); this.pern.push(...this.pe, this.fl)
    return this.pos.length / 3 - 1
  }
  quad(a, b, c, d) { this.idx.push(a, b, c, c, b, d) }
  /** Un ramo dal tronco in fuori: a punti `tappe` lungo la curva, piegato a tetto se `colmo`. */
  ramo(T, a, y, L, larga, curva, tappe, colmo, luce, inclinazione = 0) {
    const c = Math.cos(a), s = Math.sin(a), righe = [], lati = colmo ? [-1, 0, 1] : [-1, 1]
    for (const t of tappe) {
      const r = 0.006 + L * t, yy = y + curva(t) * L, chiaro = luce * (0.6 + 0.4 * t)
      righe.push(lati.map((q) => this.v(c * r - s * q * larga * 0.5, yy + q * inclinazione * t * larga + (colmo ? (q ? -0.035 : 0.045) * L : 0), s * r + c * q * larga * 0.5, T, (q + 1) / 2, 0.015 + 0.97 * t,
        c * (0.3 + 0.55 * t) - s * q * 0.4, 0.8, s * (0.3 + 0.55 * t) + c * q * 0.4, chiaro, colmo && !q ? 1 + 0.8 * L : 1))) // il colmo porta scritto quanto è alto: da vicino il ramo si spiana
    }
    // il sopra del ramo è la faccia davanti
    for (let i = 0; i + 1 < righe.length; i++) for (let k = 0; k + 1 < lati.length; k++) this.quad(righe[i][k], righe[i][k + 1], righe[i + 1][k], righe[i + 1][k + 1])
  }
  /** Un rametto che parte dal punto (x, y, z) verso l'angolo `a`: piegato a tetto, ricade in punta, girato su sé stesso di `torce`. */
  rametto(T, x, y, z, a, L, larga, giu, torce, luce, guscio = 0) { // guscio: uno strato della neve che ci sta sopra, più alto è più si stringe
    const c = Math.cos(a), s = Math.sin(a), q = []
    for (const t of [0, 0.5, 1]) { const r = L * t, yy = y - giu * L * t * t; q.push([-1, 0, 1].map((l) => { const w = l * larga * 0.5 * (t ? 1 : 0.7), su = l * torce * larga * 0.5 - (l ? 0.10 * larga : -0.04 * larga); return this.v(x + c * r - s * w, yy + su, z + s * r + c * w, T, (l + 1) / 2, 0.12 + 0.87 * t, c * 0.45 - s * l * 0.5, 0.75, s * 0.45 + c * l * 0.5, luce * (0.74 + 0.26 * t), guscio || (l ? 1 : 1 + 0.8 * L)) })) }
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
  tronco(lati, raggio, y1, luce, dentro = 1) { // dentro: quanta luce arriva al fusto in mezzo alla chioma
    const q = []
    for (let i = 0; i <= lati; i++) {
      const a = (i / lati) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a)
      const nodo = 1.38 + 0.30 * Math.sin(i / lati * 6.283185 * 4 + 1) * (lati > 8 ? 1 : 0.4); q.push([this.v(c * raggio * nodo * 1.12, -0.05, s * raggio * nodo * 1.12, SCORZA, i / lati, 0, c, 0.1, s, luce * 0.62, 0), this.v(c * raggio * (1.02 + (nodo - 1.38) * 0.18), 0.045, s * raggio * (1.02 + (nodo - 1.38) * 0.18), SCORZA, i / lati, 0.12, c, 0.1, s, luce * 0.85, 0), this.v(c * raggio * 0.55, y1 * 0.5, s * raggio * 0.55, SCORZA, i / lati, 1, c, 0.15, s, luce * dentro, 0), this.v(c * 0.003, y1, s * 0.003, SCORZA, i / lati, 0, c, 0.2, s, luce * dentro, 0)])
    }
    for (let i = 0; i < lati; i++) for (let k = 0; k + 1 < q[i].length; k++) this.quad(q[i][k], q[i][k + 1], q[i + 1][k], q[i + 1][k + 1])
  }
  /** Un ciuffo di cirmolo: sdraiato verso fuori, e uno in piedi che si vede di fianco. */
  ciuffo(a, raggio, y, d, luce, inPiedi = true) {
    const c = Math.cos(a), s = Math.sin(a), x = c * raggio, z = s * raggio, h = d / 2
    const piano = (vx, vy, vz, lu, fronda) => this.quad(...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([i, j]) => this.v(x - s * h * i + vx * h * j, y + vy * h * j, z + c * h * i + vz * h * j, CIUFFO, (i + 1) / 2, (j + 1) / 2, c * 0.8 - s * i * 0.3, 0.6 + 0.35 * j, s * 0.8 + c * i * 0.3, lu, fronda)))
    piano(c * 0.92, -0.3, s * 0.92, luce, 2)
    if (inPiedi) piano(c * 0.25, 0.8, s * 0.25, luce * 0.8, 0)
  }
  /** Un mazzetto d'aghi in fondo a un rametto: petali curvi aperti attorno all'asse (vx, vy, vz), più uno in mezzo. Le normali girano attorno al mazzetto e alla chioma: prende luce come una cosa tonda. */
  mazzetto(x, y, z, vx, vy, vz, d, giro, luce, petali = 5, curvo = true) {
    const V = new THREE.Vector3(vx, vy, vz).normalize(), A = new THREE.Vector3(0, 1, 0).cross(V); if (A.lengthSq() < 1e-4) A.set(1, 0, 0); A.normalize(); const B = V.clone().cross(A), R = Math.hypot(x, z) || 1, fuori = [x / R * Math.min(1, R * 7), Math.max(-0.5, (y - 0.5) * 1.4), z / R * Math.min(1, R * 7)]
    for (let k = 0; k < petali; k++) {
      const mezzo = k === petali - 1, g = giro + k * 6.283185 / (petali - 1), c = Math.cos(g), s = Math.sin(g), O = [0, 1, 2].map((i) => A.getComponent(i) * c + B.getComponent(i) * s), L = [0, 1, 2].map((i) => -A.getComponent(i) * s + B.getComponent(i) * c), tt = curvo ? [0, 0.5, 1] : [0, 1], v3 = [V.x, V.y, V.z], apre = mezzo ? 0.1 : 0.62 + 0.22 * ((k * 7 + 3) % 5) / 4, largo = d * (mezzo ? 0.86 : 0.74)
      const righe = tt.map((t) => { const an = apre * (0.55 + 0.75 * t), su = Math.cos(an) * t * d * 0.84 - 0.06 * d, via = Math.sin(an) * t * d * 0.84; return [-1, 1].map((l) => { const P = [0, 1, 2].map((i) => v3[i] * su + O[i] * via + L[i] * l * largo * 0.5 * (0.7 + 0.3 * t) - O[i] * 0.10 * d * t * (mezzo ? 0 : 1)), n = P.map((q, i) => (q - v3[i] * d * 0.28) / d * 1.15 + fuori[i] * 0.55); return this.v(x + P[0], y + P[1], z + P[2], CIUFFO, (l + 1) / 2, t, n[0], n[1] + 0.32, n[2], luce * (0.42 + 0.80 * t), 0.5) }) })
      for (let i = 0; i + 1 < righe.length; i++) this.quad(righe[i][0], righe[i][1], righe[i + 1][0], righe[i + 1][1])
    }
  }
  /** Un salsicciotto di neve posato lungo una linea: largo `w`, alto `h`, coi bordi che si assottigliano e gobbe diverse. */
  colma(punti, w, h, seme) {
    const q = punti.map((P, i) => { const t = i / (punti.length - 1), A = punti[Math.max(0, i - 1)], B = punti[Math.min(punti.length - 1, i + 1)], dx = B[0] - A[0], dz = B[2] - A[2], L = Math.hypot(dx, dz) || 1, nx = -dz / L, nz = dx / L, k = Math.sqrt(Math.max(0, 1 - Math.abs(2 * t - 1) ** 3)) * (0.86 + 0.22 * caso(seme, i)), g = (caso(i, seme) - 0.5) * 0.3
      return [[-0.96, -0.45], [-1.04, 0.05], [-0.84, 0.52], [-0.45, 0.86], [0.05, 1], [0.52, 0.84], [0.88, 0.48], [1.04, 0.02], [0.96, -0.45]].map(([l, a]) => { const x = (l + g * (1 - l * l)) * w * 0.5 * k, y = a * h * k; return this.v(P[0] + nx * x, P[1] + y, P[2] + nz * x, NEVE, 0.5 + l * 0.42, 0.06 + 0.88 * t, nx * l * 0.9, 0.55 + 0.45 * a, nz * l * 0.9, 0.80, 1) }) })
    for (let i = 0; i + 1 < q.length; i++) for (let k = 0; k < 8; k++) this.quad(q[i][k], q[i][k + 1], q[i + 1][k], q[i + 1][k + 1])
  }
  /** Un cuscino di neve vera sul ramo: P(u) l'asse, da u0 a u1, largo `w`, alto `h`. Nel vertice (fronda 4 + altezza) c'è scritto di quanto si abbassa quando la neve cade: src/neve-rami.js. */
  cuscino(P, u0, u1, w, h, seme, tappe = 4, lati = 5, giu = 0) { // più larga e più bassa del suo peso: l'orlo poi si sfrangia fra gli aghi (nello shader), e resta una coperta, non una pillola
    neveSulRamo(this, NEVE, caso, P, u0, u1, w * 1.45, h * 1.02, seme, tappe, lati, giu + 0.16)
  }
  /** La neve al piede, stretta contro la corteccia (non riceve l'ombra dell'albero: larga, sul pendio si stacca dal manto): un colletto soffiato contro il tronco, più alto da una parte, che scende ripido nel dosso di src/colletti.js (fronda da 3,44 al tronco a 3,58 sull'orlo): solo la crosta, il largo lo fa il dosso con la neve del terreno. */
  colletto(r, largo, alto, giri = 14) {
    const q = [[1.015, 0.95], [1.09, 0.82], [1.2, 0.42], [1.34, 0.05], [1.5, -0.5]].map(([k, h, m]) => Array.from({ length: giri + 1 }, (_, i) => { const a = (i % giri) / giri * 6.283185, c = Math.cos(a), z = Math.sin(a), R = m ? largo * k * (1 + 0.16 * Math.sin(a * 2 + 1) + 0.09 * Math.sin(a * 5)) : r * k, y = h * alto * (h > 0 ? 1 + 0.45 * Math.sin(a + 0.7) + 0.14 * Math.sin(a * 3) : 1); return this.v(c * R, y, z * R, NEVE, 0.5 + c * k * 0.2, 0.5 + z * k * 0.2, c * 0.55, 1, z * 0.55, 0.80, 3.44 + 0.14 * (k - 1.015) / 0.485) }))
    for (let j = 0; j + 1 < q.length; j++) for (let i = 0; i < giri; i++) this.quad(q[j][i], q[j][i + 1], q[j + 1][i], q[j + 1][i + 1])
  }
  /** Tinge gli ultimi vertici da `da` in poi: serve a cavare il legno chiaro dalla trama della neve. */
  tinge(da, r, g, b) { for (let i = da; i < this.col.length / 3; i++) { this.col[i * 3] *= r; this.col[i * 3 + 1] *= g; this.col[i * 3 + 2] *= b } }
  /** Da qui in poi le facce danno anche l'ombra: la sagoma e il tronco bastano, i rami uno per uno costerebbero il doppio. */
  ombraDa() { this.ombra = this.idx.length }
  chiudi() {
    const g = new THREE.BufferGeometry(), f = (a, n) => new THREE.Float32BufferAttribute(a, n)
    g.setAttribute('position', f(this.pos, 3)); g.setAttribute('uv', f(this.uv, 2)); g.setAttribute('normal', f(this.nor, 3)); g.setAttribute('color', f(this.col, 3)); g.setAttribute('fronda', f(this.fr, 1)); g.setAttribute('ramo', f(this.ra, 1)); g.setAttribute('perno', f(this.pern, 4)); g.setIndex(this.idx); g.userData.ombra = this.ombra; g.userData.rami = this.rami; g.userData.palchi = this.palchi
    return g
  }
}

/** Lo stesso albero con un quarto delle facce, per quando sta a venti metri e più: stessi rami, stessi numeri a caso, stessa neve. Cambia solo come si disegna ogni pezzo. */
class FormaMezza extends Forma {
  ramo(T, a, y, L, larga, curva, tappe, ...x) { super.ramo(T, a, y, L, larga, curva, tappe.length > 2 ? [0, 0.55, 1] : [0, 1], ...x) }
  rametto(T, x, y, z, a, L, larga, giu, torce, luce, guscio = 0) {
    if (y > 0.62) return // lassù bastano i rami maestri
    const c = Math.cos(a), s = Math.sin(a), q = [0, 1].map((t) => [-1, 1].map((l) => { const w = l * larga * 0.5 * (t ? 1 : 0.7); return this.v(x + c * L * t - s * w, y - giu * L * t * t + l * torce * larga * 0.5 - 0.03 * larga, z + s * L * t + c * w, T, (l + 1) / 2, 0.12 + 0.87 * t, c * 0.45 - s * l * 0.5, 0.75, s * 0.45 + c * l * 0.5, luce * (0.74 + 0.26 * t), guscio || 1) }))
    this.quad(q[0][0], q[0][1], q[1][0], q[1][1])
  }
  cuscino(P, u0, u1, w, h, seme, tappe, lati, giu = 0) { // sei facce: un esagono smussato e il colmo; chi lo guarda da sotto vede il rovescio, in ombra
    if (h < 0.0108) return // i più piccoli li disegna già la trama
    const A = P(u0), B = P(u1), dx = B[0] - A[0], dz = B[2] - A[2], L = Math.hypot(dx, dz) || 1, nx = -dz / L, nz = dx / L, wl = w * 0.66 * (0.66 + 0.66 * caso(seme, 3)) * 1.08, alto = h * (0.62 + 0.70 * caso(seme + 2, 5))
    const v = (u, l, y, t, ax, az, su, f) => { const Q = P(u), x = l * wl; return this.v(Q[0] + nx * x, Q[1] + y, Q[2] + nz * x, NEVE, 0.5 + l * 0.36, t, ax, su, az, l ? 0.62 : 0.80, 4 + Math.max(0, f)) }, du = u1 - u0, ex = dx / L, ez = dz / L, sotto = -0.1 * h - giu * wl * 0.5
    const giro = [[0.04, -0.42, 0.14, -0.7, -0.4], [0.5, -1, 0.5, 0, -1], [0.96, -0.42, 0.86, 0.7, -0.4], [0.96, 0.42, 0.86, 0.7, 0.4], [0.5, 1, 0.5, 0, 1], [0.04, 0.42, 0.14, -0.7, 0.4]].map(([t, l, tt, a, q]) => v(u0 + du * t, l, sotto * Math.abs(l), tt, ex * a + nx * q, ez * a + nz * q, 0.35, 0)), c = v((u0 + u1) / 2, 0, alto, 0.5, 0, 0, 1, alto)
    for (let k = 0; k < 6; k++) this.idx.push(giro[(k + 1) % 6], giro[k], c)
  }
  mazzetto(x, y, z, vx, vy, vz, d, giro, luce) { if ((this.quale = (this.quale ?? 0) + 1) % 2) super.mazzetto(x, y, z, vx, vy, vz, d * 1.3, giro, luce, 3, false) } // uno sì e uno no, più grandi
  tondo(A, B, ra, rb, lati, ...x) { super.tondo(A, B, ra, rb, 3, ...x) }
  arco(P, u0, u1, r0, r1, tratti, lati, ...x) { Forma.prototype.arco.call(this, P, u0, u1, r0, r1, 2, 3, ...x) }
  tronco(lati, ...x) { super.tronco(6, ...x) }
  colletto(r, largo, alto) { super.colletto(r, largo, alto, 7) }
}

const CHIOMA = [ // abete alto e pieno, abete stretto e spelacchiato, abete largo fino a terra
  { seme: 3, piede: 0.1, raggio: 0.205, strati: 17, giro: 6, vuoti: 0.05, largo: 1 },
  { seme: 11, piede: 0.13, raggio: 0.152, strati: 18, giro: 5, vuoti: 0.1, largo: 0.76 },
  { seme: 29, piede: 0.045, raggio: 0.262, strati: 14, giro: 6, vuoti: 0.05, largo: 1.26 },
]

function abete(k, leggero, senza = false, mezzo = false) {
  // senza: niente rametti ai lati dei rami maestri, un quarto dei triangoli
  const D = CHIOMA[k], F = new (mezzo ? FormaMezza : Forma)(D.seme)
  const strati = leggero ? 5 : D.strati, giro = leggero ? 4 : D.giro
  for (let i = 0; i < strati; i++) {
    const t = leggero ? (i + 0.35) / strati : i / (strati - 1), R = D.raggio * Math.pow(1 - t, 0.84) + 0.024
    for (let q = 0; q < giro; q++) {
      if (!leggero && F.r() < D.vuoti) continue
      const a = ((q + 0.7 * F.r()) / giro) * 6.283 + i * 2.4, L = R * (leggero ? 0.94 : 0.8 + 0.4 * F.r()), y = D.piede + (0.945 - D.piede) * Math.pow(t, 0.95) + 0.02 * (F.r() - 0.3)
      // in basso i rami ricadono e risalgono in punta, in alto puntano in su
      const giu = 0.5 * (1 - t) ** 0.7 + 0.12 * F.r() - 0.04, su = 0.1 + 0.26 * t * t, punta = 0.2 * (1 - t)
      const num = !leggero && !senza && i * giro + q < 24 - SECCHI ? SECCHI + 1 + i * giro + q : 0
      if (num) { const R = 0.0030 * (1.15 - t); F.rami[num] = { a, y, L, R, r: 0.006, giu, su, punta }; if (!mezzo) mozzo(F, (u) => { const rr = 0.006 + L * u; return [Math.cos(a) * rr, y + (u * su - giu * u * u + punta * u * u * u) * L, Math.sin(a) * rr] }, 0.10 + 0.12 * caso(num, k), R * 1.05, num) }
      if (!leggero && !senza) F.palco({ i: i * giro + q + 1, num, a, y, L, t, P: (u) => { const rr = 0.006 + L * u; return [Math.cos(a) * rr, y + (u * su - giu * u * u + punta * u * u * u) * L, Math.sin(a) * rr] } })
      if (!leggero && !senza) FRONDE.abeteMezzo(F, F.palchi[i * giro + q + 1], mezzo) // rametti veri, gli stessi di quando ci sei addosso ma più pochi e più grandi
      else F.ramo(RAMO, a, y, L, L * (leggero ? 0.8 : 0.68 - 0.38 * t), (u) => u * su - giu * u * u + punta * u * u * u, leggero ? [0, 1] : t < 0.3 ? [0, 0.36, 0.7, 1] : t < 0.55 ? [0, 0.5, 1] : [0, 1], !leggero, 0.72 + 0.3 * t)
      if (!leggero && !senza && caso(i * 7 + k, q) < 0.86) { // un cuscino o due sul ramo maestro
        const alla = (u) => { const rr = 0.006 + L * u; return [Math.cos(a) * rr, y + (u * su - giu * u * u + punta * u * u * u) * L, Math.sin(a) * rr] }, z = i * 13 + q * 5 + k * 77, W = L * (0.29 - 0.08 * t), H = 0.0055 + L * 0.068, due = L > 0.10 && caso(z, 3) < 0.7
        F.cuscino(alla, 0.20 + 0.16 * caso(z, 1), due ? 0.55 + 0.1 * caso(z, 4) : 0.94, W * (due ? 0.8 : 1), H, z, 3, 4, 0.14); if (due) F.cuscino(alla, 0.60 + 0.08 * caso(z, 6), 1.0, W * (0.8 + 0.5 * caso(z, 7)), H * 0.9, z + 9, 3, 4, 0.2)
      }
      F.palco()
    }
  }
  if (!leggero && !senza) secchi(F, 0.036, D.piede + 0.055, 0.012)
  F.ombraDa()
  F.sagoma(SAGOMA.abete, 3, D.largo * (leggero ? 1 : 0.86), leggero ? 0.9 : 0.6, 0.4, 0.72, leggero ? -0.3 : -1)
  if (!leggero) { F.tronco(12, 0.017, 0.97, 1, 0.30); if (!senza) F.colletto(0.017, 0.040, 0.012, 12) }
  return F.chiudi()
}

// ───────── I rami che si possono spezzare (src/rami-rotti.js): i più bassi, uno per uno. Ogni vertice porta il numero del suo ramo (attributo `ramo`, da 1 a 24), il moncone lo stesso numero col meno: si vede solo quando il ramo non c'è più.
const SECCHI = 6 // i primi numeri sono i rametti secchi sul tronco, sotto la chioma
/** Il moncone di un ramo: un corto pezzo di corteccia e il legno chiaro strappato in punta. */
function mozzo(F, P, u, r, k) {
  F.ora = -k; F.arco(P, -0.02, u, r, r * 0.86, 1, 3, 0.9, 1, 0); const da = F.pos.length / 3, A = P(u), B = P(u * 1.02 + 0.004), d = B.map((x, i) => x - A[i]), l = Math.hypot(...d) || 1, D = d.map((x) => x / l), X = [-D[2], 0, D[0]], n = Math.hypot(...X) || 1; X[0] /= n; X[2] /= n; const Y = [D[1] * X[2] - D[2] * X[1], D[2] * X[0] - D[0] * X[2], D[0] * X[1] - D[1] * X[0]]
  for (let i = 0; i < 3; i++) { const a = i * 2.094 + k, c = Math.cos(a) * r * 0.42, s = Math.sin(a) * r * 0.42, L = r * (0.7 + 2.4 * caso(k, i + 5)), q = (m, t) => [0, 1, 2].map((j) => A[j] + (X[j] * c + Y[j] * s) * m + D[j] * t); const giri = [0, 2.094, 4.189].map((g) => { const e = q(1, -r * 0.5), n = [0, 1, 2].map((j) => X[j] * Math.cos(g) + Y[j] * Math.sin(g)); return F.v(...e.map((v, j) => v + n[j] * r * 0.55), SCORZA, 0.3 + g * 0.08, 0.5, ...n, 1.4, 0) }), cima = F.v(...q(1.25, L), SCORZA, 0.45, 0.6, ...D, 1.4, 0); for (let g = 0; g < 3; g++) F.idx.push(giri[g], giri[(g + 1) % 3], cima) } // le schegge
  F.tinge(da, 3.0, 2.5, 1.7); F.ora = 0
}
/** I rametti morti che restano sul tronco sotto la chioma: secchi, grigi, si spezzano con niente. */
function secchi(F, y0, y1, r) {
  if (F instanceof FormaMezza) return
  for (let i = 0; i < SECCHI; i++) {
    const k = i + 1, a = i * 2.4 + 1.3 * caso(F.seme, i + 60), y = y0 + (y1 - y0) * (i + 0.6 * caso(F.seme, i + 70)) / SECCHI, L = 0.052 + 0.045 * caso(F.seme, i + 80), giu = 0.10 + 0.35 * caso(F.seme, i + 90), st = (caso(F.seme, i + 95) - 0.5) * 0.5, c = Math.cos(a), s = Math.sin(a)
    const P = (u) => [c * (r + L * u) - s * st * L * u * u, y - giu * L * u + 0.12 * L * u * u, s * (r + L * u) + c * st * L * u * u], R = 0.00125
    F.rami[k] = { a, y, L, R, r, secco: true, giu, su: 0, punta: 0 }
    F.ora = k; F.arco(P, -0.1, 1, R, R * 0.3, 2, 3, 0.95, 1.05); for (const [u, l] of [[0.42, 1], [0.66, -1]]) { const A = P(u), g = a + l * (0.7 + 0.3 * caso(k, u * 10)), m = L * (0.42 - 0.2 * u); F.arco((v) => [A[0] + Math.cos(g) * m * v, A[1] - 0.1 * m * v, A[2] + Math.sin(g) * m * v], 0, 1, R * 0.5, R * 0.18, 1, 3, 0.95, 1.05) }
    mozzo(F, P, 0.16 + 0.14 * caso(k, 3), R, k)
  }
}

/** Il larice d'inverno è spoglio: un tronco dritto, rami radi che ricadono e risalgono in punta. */
function larice(leggero, mezzo = false) {
  const F = new (mezzo ? FormaMezza : Forma)(47)
  if (!leggero) for (let i = 0; i < 17; i++) {
    const t = i / 16, R = 0.185 * Math.pow(1 - t, 0.72) + 0.03
    for (let q = 0; q < 3; q++) {
      const a = ((q + 0.8 * F.r()) / 3) * 6.283 + i * 2.1, L = R * (0.7 + 0.5 * F.r())
      const y = 0.15 + 0.79 * t + 0.03 * (F.r() - 0.5)
      const curva = u => t < 0.7 ? -0.3 * u * u + 0.36 * u ** 3 : 0.24 * u
      const P = u => [Math.cos(a) * (0.006 + L * u), y + curva(u) * L, Math.sin(a) * (0.006 + L * u)]
      const num = i * 3 + q < 24 - SECCHI ? SECCHI + 1 + i * 3 + q : 0; if (num) { const R = .0038 * (1 - .7 * t); F.rami[num] = { a, y, L, R, r: .006, giu: .3, su: 0, punta: .36, nudo: true }; if (!mezzo) mozzo(F, P, .10 + .12 * caso(num, 47), R, num) }
      F.palco({ i: i * 3 + q + 1, num, a, y, L, t, P })
      // Dal medesimo innesto partono il legno, i rametti nudi e la neve.
      const r = .0038 * (1 - .7 * t)
      F.arco(P, -.02, .97, r, r * .16, t < .5 ? 4 : 2, t < .5 ? 4 : 3, .75, .9)
      FRONDE.lariceMezzo(F, F.palchi[i * 3 + q + 1], mezzo)
      if (caso(i, q + 60) < .5) F.cuscino(P, .06, .5 + .3 * caso(i, q), .011, .0065, i * 9 + q, 4, 4)
      F.palco()
    }
  }
  if (!leggero) secchi(F, 0.04, 0.15, 0.011)
  F.ombraDa()
  F.sagoma(SAGOMA.larice, 3, 1, leggero ? 1.08 : 1, 0.4, 0.95, leggero ? -0.3 : -0.7)
  if (!leggero) { F.tronco(12, 0.0155, 0.96, 1.15); F.colletto(0.0155, 0.036, 0.011) }
  return F.chiudi()
}

/** Il cirmolo: tronco grosso, chioma tonda e irregolare fatta di ciuffi scuri con la neve a cuscini. */
function cembro(leggero, mezzo = false) {
  const F = new (mezzo ? FormaMezza : Forma)(71), N = leggero ? 14 : 0
  if (!leggero) for (let i = 0, R = 25; i < R; i++) { // i rami escono dal tronco, si piegano e risalgono; gli aghi stanno a mazzetti verso la punta
    const t = (i + 0.7 * F.r()) / R, pancia = Math.pow(Math.sin(Math.PI * (0.20 + 0.70 * t)), 0.6), a = i * 2.399 + F.r() * 0.7, L = 0.285 * pancia * (0.72 + 0.42 * F.r()) * (1 - 0.35 * Math.max(0, t - 0.6) / 0.4), y = 0.20 + 0.66 * t, c = Math.cos(a), s = Math.sin(a), storto = (F.r() - 0.5) * 0.5
    const su = 0.05 + 0.75 * t, punto = (u) => [c * L * u - s * storto * L * u * u, y + L * (su * u + 0.42 * u * u * u - 0.16 * u), s * L * u + c * storto * L * u * u]
    const num = i < 9 ? i + 1 : 0; if (num) { const r = 0.0118 * (1.1 - 0.6 * t); F.rami[num] = { a, y, L, R: r, r: 0, giu: 0.16, su, punta: 0.42, lineare: true, ciuffi: true }; if (!mezzo) mozzo(F, punto, 0.16 + 0.10 * caso(num, 71), r * 0.96, num) }
    const mazzi = []; F.palco({ i: i + 1, num, a, y, L, t, P: punto, mazzi })
    F.arco(punto, 0, 1, 0.0118 * (1.1 - 0.6 * t), 0.0022, i < 10 ? 6 : 3, i < 10 ? 6 : 4, 0.6, 0.72)
    for (const [u, l, k] of mezzo ? [[0.45, -1, 0.80], [0.64, 1, 0.92], [0.80, -1.3, 0.92], [0.96, 0.5, 0.92]] : [[0.38, 1, 0.62], [0.48, -1, 0.68], [0.57, 1, 0.70], [0.65, -1, 0.74], [0.73, 1.5, 0.70], [0.79, -1.5, 0.72], [0.85, 0.8, 0.76], [0.91, -0.8, 0.74], [0.96, 1.3, 0.66], [1, 0, 0.80]].filter((_, k) => i < 7 || (k + i) % 3)) { // in alto i mazzetti si coprono fra loro: uno su tre non serve
      const q = punto(u), d0 = 0.145 * k * (0.82 + 0.4 * F.r()) * (1 - 0.18 * t), w = l * (0.7 + 0.5 * F.r()), r = 0.046 * Math.abs(l), dx = c - s * w, dz = s + c * w
      const A = [q[0] + dx * r, q[1] + r * 0.4, q[2] + dz * r], d = Math.min(d0, (1.03 - 0.7 * Math.hypot(q[0], q[2]) - q[1] - r * 0.4) / 1.25)
      const vy = .62 + .5 * t + .25 * F.r(), M = { da: q, A, V: [dx * .75, vy, dz * .75], d, luce: (.62 + .52 * u) * (.94 + .13 * t), l }; mazzi.push(M)
      if (l && i < 14) ramettoLegno(F, SCORZA, q, [A[0] + dx * .018, A[1] + vy * .024, A[2] + dz * .018], .0024, .69)
      F.r(); FRONDE.ciuffo(F, A, M.V, d, M.luce, i + u * 10, mezzo ? 2 : 3, 2)
      if (caso(i * 5, u * 100) < .30) {
        const P = v => [A[0] + dx * d * (v * .54 - .02), A[1] + d * (.17 + .20 * v), A[2] + dz * d * (v * .54 - .02)]
        M.cuscino = P; F.cuscino(P, 0, 1, d * .50, d * .27, i * 7 + u * 31, 3, i < 10 ? 5 : 4, .1)
      }
    }
    F.palco()
  }
  if (!leggero) for (const [y, d] of [[0.80, 0.16], [0.86, 0.13], [0.92, 0.09]]) FRONDE.ciuffo(F, [0, y, 0], [0.12, 1, 0.05], d, 1.05, y * 9, mezzo ? 2 : 5, mezzo ? 2 : 3)
  for (let i = 0; i < N; i++) {
    const t = (i + F.r()) / N, pancia = Math.pow(Math.sin(Math.PI * (0.17 + 0.69 * t)), 0.62)
    const a = i * 2.399 + F.r() * 0.6, r = 0.27 * pancia * (0.45 + 0.6 * F.r()), d = (0.25 - 0.06 * t) * (0.8 + 0.45 * F.r()) * (leggero ? 0.62 : 0.9)
    F.ciuffo(a, r, 0.21 + 0.68 * t + 0.05 * (F.r() - 0.5), d, 0.7 + 0.28 * (r / 0.3) + 0.12 * t, !leggero)
  }
  F.ombraDa()
  F.sagoma(leggero ? SAGOMA.cembro : [SAGOMA.cembro[0], SAGOMA.cembro[1], SAGOMA.cembro[2] + 0.10, 0.92], 3, leggero ? 1 : 0.62, leggero ? 0.94 : 0.80, 0.4, 0.72, leggero ? -0.3 : -0.7) // il buio dentro la chioma: parte più su dei primi rami, se no fa la gonna attorno al tronco
  if (!leggero) { F.tronco(12, 0.03, 0.88, 0.95); F.colletto(0.03, 0.062, 0.014) }
  return F.chiudi()
}

/** La latifoglia spoglia: chioma larga e tonda, rami che si dividono in due. Lo scheletro sta in src/latifoglia.js; qui la neve al piede. Niente rametti secchi sul fusto: quelli sono delle conifere. */
function spoglia(quale) {
  const F = new Forma(61); latifoglia(F, quale, SCORZA); if (quale !== 'mezzo') F.colletto(FUSTO, 0.036, 0.011, quale === 'ricco' ? 18 : 14); return F.chiudi()
}

/** Gli alberelli, mezzi sepolti. */
function alberello() {
  const F = new Forma(83)
  F.tronco(6, 0.020, 0.97, 1)
  for (let i = 0; i < 8; i++) { // palchi veri fino in cima: da vicino è un abetino, non tre cartoncini incrociati
    const t = i / 8, R = 0.34 * Math.pow(1 - t, 0.9) + 0.045, n = t < 0.6 ? 6 : 5
    for (let q = 0; q < n; q++) {
      const a = ((q + 0.5 * F.r()) / n) * 6.283 + i * 2.4, L = R * (0.8 + 0.35 * F.r())
      const y = .07 + .86 * t + .034 * (caso(i + 39, q) - .5)
      const curva = u => u * (.05 + .45 * t) - .40 * u * u
      const P = u => [Math.cos(a) * (.006 + L * u), y + curva(u) * L, Math.sin(a) * (.006 + L * u)]
      F.palco({ i: i * 6 + q + 1, a, y, L, t, P })
      FRONDE.abeteMezzo(F, F.palchi[i * 6 + q + 1], false)
      ramettoLegno(F, SCORZA, [0, y, 0], P(.56), .0055, .79)
      if (caso(i * 3, q + 20) < .8) F.cuscino(P, .22 + .2 * caso(i, q + 3), .8 + .2 * caso(i, q + 7), L * (.26 + .10 * caso(i, q + 5)),   .009 + L * .128, i * 11 + q, 4, 5, .3)
      F.palco()
    }
  }
  F.ombraDa()
  F.sagoma(SAGOMA.piccolo, 3, 0.92, 1, 0.4, 0.72, -1); F.colletto(0.045, 0.16, 0.035, 10)
  return F.chiudi()
}

/** L'albero che hai addosso, dagli stessi rami di quello di mezzo (g): src/fronde.js. tipo: 0..2 abeti, 3 larice, 4 cirmolo, 5 latifoglia, 6 alberello. */
function ricco(tipo, g) {
  if (tipo === 5) return spoglia('ricco')
  const F = new Forma([3, 11, 29, 47, 71, 61, 83][tipo]), { palchi, rami } = g.userData, P = palchi; F.rami = rami
  const legno = (F, A, B, r, luce) => ramettoLegno(F, SCORZA, A, B, r, luce)
  if (tipo < 5) for (const p of P) if (p?.num) mozzo(F, p.P, tipo === 4 ? 0.16 + 0.10 * caso(p.num, 71) : 0.10 + 0.12 * caso(p.num, tipo === 3 ? 47 : tipo), rami[p.num].R * 1.05, p.num)
  if (tipo < 3) { FRONDE.abete(F, P, legno); FRONDE.cima(F, 0.90, 1.0, 0.034); secchi(F, 0.036, CHIOMA[tipo].piede + 0.055, 0.012); F.tronco(18, 0.017, 0.97, 1, 0.42); F.colletto(0.017, 0.040, 0.012, 18) }
  else if (tipo === 3) { FRONDE.larice(F, P, legno); secchi(F, 0.04, 0.15, 0.011); F.tronco(18, 0.0155, 0.97, 1.05); F.colletto(0.0155, 0.036, 0.011, 18) }
  else if (tipo === 4) { FRONDE.cembro(F, P, legno); for (let k = 0; k < 16; k++) { const a = k * 2.4, y = 0.76 + 0.18 * k / 16; FRONDE.lama(F, 'cembro', [0, y, 0], [Math.cos(a), 0.5 + 0.12 * k, Math.sin(a)], 0.105, 0.95, { quale: k & 1, gira: a }) } F.tronco(18, 0.03, 0.88, 0.9, 0.7); F.colletto(0.03, 0.062, 0.014, 18) }
  else { FRONDE.abete(F, P, legno, 0.135, 0.62); FRONDE.cima(F, 0.86, 1.0, 0.13); F.tronco(9, 0.018, 0.97, 1, 0.6); F.colletto(0.045, 0.16, 0.035, 14) }
  return F.chiudi()
}

/** Ontani spogli e giovani larici: un ventaglio di steli che buca la neve. */
function cespuglio() {
  const F = new Forma(97), N = 11
  for (let i = 0; i < N; i++) { // steli veri, che partono stretti e si aprono: tre disegni incrociati, di profilo, erano una croce
    const a = i * 2.399 + 0.5 * caso(i, 1), apre = 0.10 + 0.34 * Math.sqrt((i + 0.4) / N), H = 0.98 - 0.42 * (i / N) * (0.6 + 0.8 * caso(i, 2)), c = Math.cos(a), s = Math.sin(a), st = (caso(i, 3) - 0.5) * 0.22, r = 0.0125 - 0.005 * i / N
    const P = (u) => [c * (0.02 + apre * u ** 1.35) - s * st * u * u, -0.10 + (H + 0.10) * u - 0.10 * apre * u * u, s * (0.02 + apre * u ** 1.35) + c * st * u * u]
    F.arco(P, 0, 1, r, r * 0.22, 4, 4, 0.7, 1)
    for (let j = 0; j < 5; j++) {
      const u = 0.34 + 0.125 * j + 0.05 * caso(i, j + 9), A = P(u), g = a + (j % 2 ? 1 : -1) * (0.6 + 0.9 * caso(i, j + 20)), L = 0.20 * (1.15 - 0.7 * u) * (0.7 + 0.6 * caso(i, j + 30)), B = [A[0] + Math.cos(g) * L, A[1] + L * (0.75 + 0.6 * caso(i, j + 40)), A[2] + Math.sin(g) * L]
      ramettoLegno(F, SCORZA, A, B, r * 0.42, 0.95)
      if (caso(i, j + 50) < 0.42) F.cuscino((v) => [A[0] + (B[0] - A[0]) * v, A[1] + (B[1] - A[1]) * v, A[2] + (B[2] - A[2]) * v], 0, 0.55, 0.020, 0.012, i * 9 + j, 3, 4)
    }
  }
  F.sagoma(SAGOMA.cespuglio, 2, 0.8, 1.6, 0.4, 0.95, 0.2) // i rametti più fini
  F.berretto(0, -0.03, 0, 0.27, 0.23, 0.10, 3, 12); return F.chiudi() // la cunetta che gli steli trattengono
}

/** Quello che resta di un alberello spezzato: il fusto con le schegge chiare e i rami bassi. */
function moncone() {
  const F = new Forma(131), Y = 0.17; F.tondo([0, -0.05, 0], [0.002, Y * 0.72, 0], 0.024, 0.019, 9, 1); F.tondo([0.002, Y * 0.72, 0], [0.004, Y, 0.002], 0.019, 0.013, 9, 0.9)
  for (let i = 0; i < 9; i++) { const a = i * 0.698, r = 0.011, su = Y + 0.018 + 0.052 * caso(i, 8) * (i % 3 ? 0.6 : 1.3), da = F.pos.length / 3; F.tondo([Math.cos(a) * r, Y - 0.03, Math.sin(a) * r], [Math.cos(a) * r * 1.25, su, Math.sin(a) * r * 1.25], 0.0065, 0.0008, 4, 1.4); F.tinge(da, 2.1, 1.75, 1.2) }
  for (let q = 0; q < 6; q++) { const a = q * 1.047 + 0.4 * F.r(), L = 0.36 * (0.75 + 0.3 * F.r()); F.ramo(RAMO, a, 0.07 + 0.05 * F.r(), L, L * 0.74, (u) => u * 0.05 - 0.40 * u * u, [0, 0.5, 1], false, 0.88) }
  F.colletto(0.045, 0.16, 0.035, 10); return F.chiudi()
}

/** Neve posata: una cupola bassa e irregolare. */
Forma.prototype.neve = function (x, y, z, rx, rz, alto, giri = 7) {
  const R = [[1, 0], [0.72, 0.72], [0, 1]].map(([r, h], k) => k === 2 ? [this.v(x, y + alto, z, NEVE, 0.5, 0.5, 0, 1, 0, 0.82, 0)] : Array.from({ length: giri }, (_, i) => { const a = i / giri * 6.283, c = Math.cos(a), s = Math.sin(a), q = r * (0.9 + 0.22 * caso(this.seme + i, k)); return this.v(x + c * rx * q, y + alto * h, z + s * rz * q, NEVE, 0.5 + c * r * 0.5, 0.5 + s * r * 0.5, c * (1 - h), 0.35 + h, s * (1 - h), 0.8, 0) }))
  for (let i = 0; i < giri; i++) { const j = (i + 1) % giri; this.idx.push(R[0][j], R[0][i], R[1][j], R[1][j], R[0][i], R[1][i], R[1][j], R[1][i], R[2][0]) }
}
/** Un tondo di legno dal punto A al punto B, corteccia attorno. */
Forma.prototype.tondo = function (A, B, r0, r1, lati, luce, fronda = 0) {
  const d = new THREE.Vector3(B[0] - A[0], B[1] - A[1], B[2] - A[2]).normalize(), u = new THREE.Vector3(0, Math.abs(d.y) > 0.8 ? 0 : 1, Math.abs(d.y) > 0.8 ? 1 : 0).cross(d).normalize(), w = d.clone().cross(u), q = []
  for (let i = 0; i <= lati; i++) { const a = i / lati * 6.283, c = Math.cos(a), s = Math.sin(a), n = [u.x * c + w.x * s, u.y * c + w.y * s, u.z * c + w.z * s]; q.push([[A, r0, 0], [B, r1, 1]].map(([P, r, v]) => this.v(P[0] + n[0] * r, P[1] + n[1] * r, P[2] + n[2] * r, SCORZA, i / lati, v, n[0], n[1] + 0.15, n[2], luce, fronda))) }
  for (let i = 0; i < lati; i++) this.quad(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1])
}
/** Un ramo di legno tutto d'un pezzo lungo la linea `P(u)`: curvo, rastremato, senza spigoli fra un tratto e l'altro. */
Forma.prototype.arco = function (P, u0, u1, r0, r1, tratti, lati, l0, l1, fronda = 0.5) {
  const q = []; for (let j = 0; j <= tratti; j++) {
    const t = j / tratti, u = u0 + (u1 - u0) * t, C = P(u), A = P(Math.max(u0, u - 0.04)), B = P(Math.min(u1, u + 0.04)), d = new THREE.Vector3(B[0] - A[0], B[1] - A[1], B[2] - A[2]).normalize(), x = new THREE.Vector3(0, 1, 0).cross(d); if (x.lengthSq() < 1e-3) x.set(1, 0, 0); x.normalize()
    const w = d.clone().cross(x), r = r0 + (r1 - r0) * t ** 0.8
    q.push(Array.from({ length: lati + 1 }, (_, i) => { const a = i / lati * 6.283185, c = Math.cos(a), z = Math.sin(a), n = [x.x * c + w.x * z, x.y * c + w.y * z, x.z * c + w.z * z]; return this.v(C[0] + n[0] * r, C[1] + n[1] * r, C[2] + n[2] * r, SCORZA, i / lati, t, n[0], n[1] + 0.15, n[2], l0 + (l1 - l0) * t, fronda) }))
  }
  for (let j = 0; j < tratti; j++) for (let i = 0; i < lati; i++) this.quad(q[j][i], q[j + 1][i], q[j][i + 1], q[j + 1][i + 1])
}
/** Un tondo di corteccia che non è un cilindro: raggio e asse dati da `f(t, a)` → [x, y, z], con l'orlo che si può sfrangiare. */
Forma.prototype.fusto = function (lati, tappe, f, luce = 1, giri = 1) {
  const q = []; for (let j = 0; j <= tappe; j++) q.push(Array.from({ length: lati + 1 }, (_, i) => { const a = (i % lati) / lati * 6.283185, t = j / tappe, P = f(t, a), A = f(t, a + 0.05), B = f(Math.min(1, t + 0.02), a), C = f(Math.max(0, t - 0.02), a), U = A.map((x, k) => x - P[k]), V = B.map((x, k) => x - C[k]); return this.v(...P, SCORZA, 0.02 + 0.96 * (1 - Math.abs(2 * i / lati - 1)), t, V[1] * U[2] - V[2] * U[1], V[2] * U[0] - V[0] * U[2], V[0] * U[1] - V[1] * U[0], luce * (0.7 + 0.3 * Math.min(1, t * 3)), 0) }))
  for (let j = 0; j < tappe; j++) for (let i = 0; i < lati; i++) this.quad(q[j][i], q[j][i + 1], q[j + 1][i], q[j + 1][i + 1])
}
/** La faccia segata: legno chiaro con gli anelli, il cuore scuro e due spacchi. C centro, U e V i due versi, N dove guarda. */
Forma.prototype.taglio = function (C, U, V, N, r, seme, lati = 20) {
  const R = [0, 0.16, 0.30, 0.44, 0.58, 0.72, 0.86, 0.97, 1], q = R.map((k, j) => Array.from({ length: lati + 1 }, (_, i) => {
    const a = (i % lati) / lati * 6.283185, w = (typeof r === 'function' ? r(a) : r) * k, c = Math.cos(a) * w, z = Math.sin(a) * w, da = this.pos.length / 3, su = (j % 2 ? 0.004 : -0.004), spacco = Math.exp(-(((a - 1.1 - seme) % 6.283) ** 2) * 60) * k
    const n = this.v(C[0] + U[0] * c + V[0] * z + N[0] * su, C[1] + U[1] * c + V[1] * z + N[1] * su, C[2] + U[2] * c + V[2] * z + N[2] * su, NEVE, 0.5 + Math.cos(a) * k * 0.45, 0.5 + Math.sin(a) * k * 0.45, N[0], N[1], N[2], 0.8, 0)
    const chiaro = (j > 7 ? 0.32 : j ? (j % 2 ? 0.98 : 0.72) : 0.42) * (0.88 + 0.24 * caso(i % lati, j + seme)) * (1 - 0.6 * spacco); this.tinge(da, 0.86 * chiaro, 0.62 * chiaro, 0.38 * chiaro); return n }))
  for (let j = 0; j + 1 < R.length; j++) for (let i = 0; i < lati; i++) this.quad(q[j][i], q[j][i + 1], q[j + 1][i], q[j + 1][i + 1])
}
/** Una cupola di neve morbida, più alta da una parte e col bordo ondulato che sporge un poco. */
Forma.prototype.berretto = function (x, y, z, rx, rz, alto, seme, lati = 18, sx = 0, sz = 0) {
  const q = [[0.97, -0.02], [1.04, 0.20], [1, 0.48], [0.86, 0.74], [0.60, 0.90], [0.28, 0.98]].map(([k, h]) => Array.from({ length: lati + 1 }, (_, i) => { const a = (i % lati) / lati * 6.283185, c = Math.cos(a), b = Math.sin(a), o = 1 + k * k * (0.13 * Math.sin(a * 2 + seme) + 0.07 * Math.sin(a * 5 + seme * 3) + 0.04 * Math.sin(a * 9 + seme)), H = h * alto * (1 + 0.34 * c * k * Math.cos(seme) + 0.34 * b * k * Math.sin(seme) + 0.10 * Math.sin(a * 3 + k * 4)); return this.v(x + sx * h + c * rx * k * o, y + H, z + sz * h + b * rz * k * o, NEVE, 0.5 + c * k * 0.44, 0.5 + b * k * 0.44, c * k * (1.1 - h * 0.6), 0.25 + h, b * k * (1.1 - h * 0.6), 0.80, 0) })), cima = this.v(x + sx, y + alto, z + sz, NEVE, 0.5, 0.5, 0, 1, 0, 0.82, 0)
  for (let j = 0; j + 1 < q.length; j++) for (let i = 0; i < lati; i++) this.quad(q[j][i], q[j][i + 1], q[j + 1][i], q[j + 1][i + 1])
  for (let i = 0; i < lati; i++) this.idx.push(q[5][i], cima, q[5][i + 1])
}
/** Un ceppo segato: radici che si allargano nella neve, corteccia a solchi, la faccia chiara con la tacca della motosega e la neve da un lato; alto 1. */
function ceppo() {
  const F = new Forma(101), raggio = (t, a) => { const radici = Math.max(0, Math.sin(a * 4 + 0.6)) ** 1.4 * 0.42 + Math.max(0, Math.sin(a * 3 + 2)) * 0.22, giu = Math.max(0, 1 - t / 0.90); return 0.36 + 0.05 * Math.sin(a * 3 + 1) + 0.018 * Math.sin(a * 17) + (0.16 + radici * 1.25) * giu ** 1.7 }
  F.fusto(30, 9, (t, a) => { const r = raggio(t, a), y = -0.75 + 1.47 * t + (t > 0.98 ? 0.02 * Math.sin(a * 7) : 0); return [Math.cos(a) * r, y, Math.sin(a) * r] }, 1, 1)
  F.taglio([0, 0.725, 0], [1, 0, 0], [0, 0, 1], [0, 1, 0], (a) => raggio(1, a) + 0.004, 2, 30)
  for (let i = 0; i < 5; i++) { const a = 2.2 + i * 0.13; F.tondo([Math.cos(a) * 0.40, 0.60, Math.sin(a) * 0.40], [Math.cos(a) * 0.385, 0.80 + 0.13 * caso(i, 4), Math.sin(a) * 0.385], 0.035, 0.004, 4, 1.15) } // la cerniera strappata
  F.berretto(0.055, 0.70, 0.04, 0.325, 0.30, 0.21, 0.7, 24); F.fr.fill(0.012); return F.chiudi()
}
/** Un tronco caduto, mezzo sepolto: storto e rastremato, il piede segato, la corteccia che manca a chiazze, monconi spezzati e neve a tratti; lungo circa 6 volte la sua «altezza». */
function caduto() {
  const F = new Forma(107), asse = (t) => [-3.3 + 6.5 * t, 0.16 + 0.24 * t + 0.05 * Math.sin(t * 7), 0.12 - 0.3 * t + 0.09 * Math.sin(t * 5 + 1)], r = (t, a) => (0.36 - 0.20 * t) * (1 + 0.05 * Math.sin(a * 3 + t * 6) + 0.03 * Math.sin(a * 13 + t * 9) + 0.18 * Math.max(0, 1 - t * 9) * Math.max(0, Math.sin(a * 2.5)))
  F.fusto(16, 16, (t, a) => { const A = asse(t), q = r(t, a); return [A[0], A[1] + Math.sin(a) * q, A[2] + Math.cos(a) * q] }, 1, 1)
  { const A = asse(0); F.taglio([A[0] + 0.004, A[1], A[2]], [0, 0, 1], [0, 1, 0], [-1, 0, 0], (a) => r(0, a), 5, 16); const B = asse(1); F.taglio([B[0], B[1], B[2]], [0, 0, 1], [0, 1, 0], [1, 0, 0], (a) => r(1, a) * (0.8 + 0.4 * caso(Math.round(a * 9), 2)), 3, 16) }
  for (const [t, a, l] of [[0.24, 0.9, 0.55], [0.40, 2.1, 0.95], [0.52, 0.5, 1.15], [0.66, 1.9, 0.8], [0.74, 0.75, 0.9], [0.88, 1.5, 0.6]]) { // i monconi escono storti e finiscono in una scheggia chiara
    const A = asse(t), q = r(t, a) * 0.8, P = (u) => [A[0] + u * l * 0.42 + 0.06 * Math.sin(u * 4), A[1] + Math.sin(a) * (q + u * l), A[2] + Math.cos(a) * (q + u * l)], w = 0.055 * (1.1 - 0.5 * t); F.tondo(P(0), P(0.5), w * 1.35, w * 0.8, 6, 0.95); F.tondo(P(0.5), P(0.9), w * 0.8, w * 0.42, 6, 0.95); const da = F.pos.length / 3; F.tondo(P(0.9), P(1), w * 0.42, 0.002, 4, 1.3); F.tinge(da, 1.5, 1.35, 1.1)
  }
  for (const [t0, t1, h, l] of [[0.03, 0.34, 0.15, 0.50], [0.36, 0.66, 0.17, 0.42], [0.69, 0.95, 0.11, 0.28]]) { const da = F.fr.length; F.colma(Array.from({ length: 15 }, (_, i) => { const t = t0 + (t1 - t0) * i / 14, A = asse(t); return [A[0], A[1] + r(t, 1.57) * 0.90, A[2]] }), l, h, t0 * 90); F.fr.fill(0, da) }
  F.fr.fill(0.012); return F.chiudi() // 0,012: legno posato sulla neve, non piantato come un albero
}

/** Una zolla ventata: ciuffi d'erba secca e un sasso che bucano la neve sottile; larga circa 1,3 m. */
function zolla() {
  const F = new Forma(113), [R, mezza, y0, y1] = SAGOMA.erba, ciuffo = (x, z, h, a) => { for (const g of [a, a + 1.5]) { const c = Math.cos(g) * mezza * h, s = Math.sin(g) * mezza * h; F.quad(...[[-1, 0], [1, 0], [-1, 1], [1, 1]].map(([l, v]) => F.v(x + c * l, h * (y0 + (y1 - y0) * v) - 0.03, z + s * l, R, (l + 1) / 2, v, s * 0.3, 1, -c * 0.3, 1.5 + 0.5 * v, 0.2))) } }
  ciuffo(0, 0, 0.36, 0.3); ciuffo(0.42, 0.16, 0.25, 1.1); ciuffo(-0.3, 0.34, 0.29, 2); ciuffo(-0.12, -0.44, 0.22, 0.8)
  F.tinge(0, 0.78, 0.76, 1.02); const giro = (r, y, o) => Array.from({ length: 6 }, (_, i) => { const a = i / 5 * 6.283, q = r * (0.8 + 0.4 * caso(i % 5, o)); return F.v(0.36 + Math.cos(a) * q, y, -0.3 + Math.sin(a) * q * 0.8, SCORZA, 0.1 + i * 0.04, 0.3 + o * 0.05, Math.cos(a), 0.5 + o, Math.sin(a), 1.25, 0.04) }) // un sasso basso e grigio
  const a = giro(0.16, -0.07, 0), b = giro(0.11, 0.12, 1), su = F.v(0.36, 0.17, -0.3, SCORZA, 0.3, 0.36, 0, 1, 0, 1.3, 0.04); for (let i = 0; i < 5; i++) { F.quad(a[i + 1], a[i], b[i + 1], b[i]); F.idx.push(b[i + 1], b[i], su) }
  return F.chiudi()
}

// ───────── I materiali: uno solo per tutti, con la sfumatura a puntini fra un livello e l'altro
let atlante = null, caricato = null
function texture() {
  if (atlante) return atlante
  caricato = new Promise((r) => { atlante = new THREE.TextureLoader().load(`${import.meta.env?.BASE_URL ?? '/'}alberi/atlante.webp`, r, undefined, r) })
  atlante.colorSpace = THREE.SRGBColorSpace; atlante.anisotropy = NATURA.alberiLontani >= 1400 ? 8 : 4 // i rami si guardano quasi sempre di taglio
  return atlante
}

const PUNTINI = /* glsl */`
  float pu=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  float svela_=min(vSoglie.x,1.-vSoglie.y), orla_=1.;`
// un ramo fra chi guarda e chi scia sparisce, in un tondo attorno a chi scia, e così quello che sta addosso all'obiettivo: src/davanti.js. Vicino niente puntini: velature intere
const DAVANTI = `
  pu=mix(.5,pu,smoothstep(26.,44.,vViewPosition.z)); if(vManca>-.5) svela_*=vicinoAllOcchio_(-vViewPosition);
  if(uChi.w>0. && vManca>-.5){ vec3 o_=(viewMatrix*vec4(uChi.xyz,1.)).xyz; if(uAlVolante<.5 || distance(-vViewPosition,o_)>8.) svela_*=sgombra_(-vViewPosition,o_); } if(svela_*4.+pu<1.) discard;`
// quanto resta lo dicono i quattro campioni di ogni punto dello schermo, non i puntini: un velo, non una retina
const VELATO = '\ndiffuseColor.a*=orla_; if(svela_<.999){ diffuseColor.a*=min(1.,floor(svela_*4.+pu)*.25); if(diffuseColor.a<.02) discard; }'
// un piano visto di taglio è solo una riga scura: si dirada prima di arrivarci
const TAGLIO = `
  if(vFronda>2.85 && vFronda<3.35) svela_*=clamp(5.*abs(dot(normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition))),normalize(vViewPosition)))-.35,0.,1.); if(vFronda<-.1) svela_*=clamp(7.*abs(dot(normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition))),normalize(vViewPosition)))-.35,0.,1.); if(svela_*4.+pu<1.) discard;`
// il pieno in mezzo ai rami si ritira verso il tronco mentre ci si avvicina, prima in basso; in cima, lontana metri dagli occhi, resta. Niente puntini: sparisce dietro ai rami
const ADDOSSO = 'float ritira_=1.; if(fronda<-.5){ ritira_=max(fronda<-.8 ? smoothstep(4.5,12.,lontananza) : uArbusto>.5 ? smoothstep(2.5,8.,lontananza) : smoothstep(6.,20.,lontananza), fronda<-.8 ? smoothstep(.25,1.,position.y)*.55 : 0.); vSoglie.x*=smoothstep(.12,.42,ritira_); }'
// Vento, sole e tempo sono gli stessi per tutto il bosco. uVento: 0 fermo, 1 brezza.
export const ARIA_BOSCO = { uTempo: { value: 0 }, uVento: { value: 1 }, uSole: { value: new THREE.Vector3(-0.56, 0.47, 0.68).normalize() },
  uVa: { value: new THREE.Vector3() }, uScia: { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, -1e4, 0, -99)) }, uSciaV: { value: Array.from({ length: 6 }, () => new THREE.Vector3()) }, // dove va chi passa (verso x, z e quanto forte) e dove è appena passato (x, y, z, quando): lo scrive src/neve-rami.js
  uChi: { value: new THREE.Vector4(0, -1e4, 0, 0) }, uAlVolante: { value: 0 }, // 1 = si guida: quello che sta sulla lama non sparisce
  uSoffio: { value: new THREE.Vector4(0, 0, 1, 0) }, uSoffioV: { value: new THREE.Vector2(0, 1) }, uRametti: { value: null }, uTagliaR: { value: new THREE.Vector2(1, 1) }, ...VENTO_ALBERI, uBotte: { value: 0 }, uDirada: { value: Array.from({ length: 4 }, () => new THREE.Vector4(0, -1e4, 1, 0)) }, uFoglia: { value: numeri().map((q) => new THREE.Vector4(...q)) }, uScosse: { value: Array.from({ length: 8 }, () => new THREE.Vector4(0, 0, -99, 0)) } } // chi passa fra i rami (x, y, z, raggio) e gli ultimi alberi urtati (x, z, quando, quanto forte)
// Contro sole gli aghi si accendono: luce che passa attraverso, più forte sul bordo della chioma e guardando verso il sole.
// Poi un velo d'aria azzurra cresce con la distanza: il bosco lontano si stacca da quello vicino e non diventa una macchia nera.
const LUCE = /* glsl */`
  { vec3 so=normalize((viewMatrix*vec4(uSole,0.)).xyz); float contro=max(dot(-normalize(vViewPosition),so),0.); contro*=contro;   // aghi e neve lasciano passare la luce, il legno no: in controsole i tronchi diventavano verde oliva
    float neve=smoothstep(.16,.5,diffuseColor.g);
    #ifdef USE_FOG
    if(uInsieme>.5){ // nel mondo aperto la luce è già quella vera (src/luce.js): si aggiunge solo quella che attraversa aghi e neve
      vec3 dal=directionalLights[0].color*insGrande; outgoingLight+=diffuseColor.rgb*dal*mix(vec3(.27,.30,.13),vec3(.16,.155,.15),neve)*(contro*contro*.75+contro*.10)*(1.-.60*smoothstep(50.,420.,vFogDepth));   // da lontano restano accesi solo gli orli: un versante intero diventava oliva
    } else
    #endif
    {
    float sole=smoothstep(.08,.55,dot(reflectedLight.directDiffuse,vec3(.33))/max(.004,dot(diffuseColor.rgb,vec3(.33))));   // al sole il legno è grigio paglia, in ombra non deve diventare viola
    outgoingLight*=mix(mix(mix(vec3(1.55,1.10,.62),vec3(.98,.97,.92),sole),vec3(1.20,1.04,.70),smoothstep(-.004,.006,diffuseColor.g-diffuseColor.r)),vec3(1.05,1.,.93),neve); // verde oliva, non azzurro
    outgoingLight+=mix(diffuseColor.rgb*vec3(2.1,1.65,.75), diffuseColor.rgb*vec3(.34,.30,.25), neve)*(contro*contro*.42+contro*.07);
    outgoingLight=mix(outgoingLight, vec3(.27,.36,.47), vVelo); } }
  #include <opaque_fragment>`
// da vicino si sa che cosa è legno; nel cartello lontano no
const LUCE_VICINA = LUCE.replace('contro*=contro;', 'contro*=contro*(abs(vFronda)<.05 ? .06 : uArbusto>.5 ? .22 : 1.);')
const ARIA = 'vVelo=.13*smoothstep(50.,950.,lontananza);'
/** Ogni albero cambia versione a una distanza un po' sua (±10%): mai tutti insieme lungo un cerchio. Lo stesso conto lo fa lo shader. */
const sfasa = (x, z) => { const q = x * 0.37 + z * 0.73; return 0.9 + 0.2 * (q - Math.floor(q)) }
const SOGLIE = 'float lontananzaS=lontananza*(.9+.2*fract(pie.x*.37+pie.z*.73)); vSoglie=vec2(smoothstep(uEntra.x,uEntra.y,lontananzaS), smoothstep(uEsce.x,uEsce.y,lontananzaS));'
const GRANDE = '2048.,1536.'

/** Nei pezzi di shader che parlano della forma: quella di quest'albero, non quella dello stampo (src/latifoglia.js). */
const SUA = (testo) => testo.replace(/\bposition\b/g, 'pos_').replace(/\bperno\b/g, 'perno_')
export function materialeBosco(entra = [-2, -1], esce = [1e7, 2e7], foto = false) { // foto: scrive colore o normale invece della luce, per src/alberi-lontani.js
  const m = new THREE.MeshLambertMaterial({ map: texture(), vertexColors: true, side: THREE.DoubleSide, alphaTest: 0.34, ...BORDI })
  const u = m.userData.u = { uEntra: { value: new THREE.Vector2(...entra) }, uEsce: { value: new THREE.Vector2(...esce) }, uRicco: { value: 0 }, uArbusto: { value: 0 } }; if (foto) u.uCosa = { value: 0 }
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u, ARIA_BOSCO)
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${PROFILO}
attribute float fronda, ramo; attribute vec4 perno; attribute vec2 pendio; attribute vec3 spoglio, moto; varying float vFronda,vVelo,vAlto,vManca; varying vec3 vCasa;
      // quanta neve manca qui: tre altezze, quattro spicchi, otto passi (src/neve-rami.js); moto: di quanto è piegato l'albero e verso dove
      float mancaA(vec3 p){ float q=p.y<.33?spoglio.x:p.y<.62?spoglio.y:spoglio.z; if(q<.5) return 0.; float s=floor(fract(atan(p.z,p.x)/6.2831853+1.)*4.); q=floor(q/(s<.5?1.:s<1.5?8.:s<2.5?64.:512.)+.001); return (q-8.*floor(q/8.))/7.; }
       varying vec2 vSoglie; uniform vec2 uEntra,uEsce; uniform float uTempo,uVento,uArbusto,uAlVolante; uniform float uBotte; uniform vec4 uChi, uSoffio, uScosse[8], uScia[6]; uniform vec3 uVa, uSciaV[6]; uniform vec2 uSoffioV;uniform vec4 uDirada[4]; ${FORMA_DATI}${SUA(SCUOTE)}${SGOMBRA}`)
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>' + FORMA(true))
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        transformed=pos_;
        ${SUA(NUDO)}
        // .5 = legno che segue il ramo o mazzetto del cirmolo
        vCasa=pos_*14.; vFronda=fronda==.5 ? -.03 : fronda; vManca=abs(fronda)<.1 || (fronda>3.4 && fronda<3.6) ? 0. : mancaA(perno_.y>=1. ? vec3(cos(fract(perno_.y)*6.2831853)*.1,perno_.x,sin(fract(perno_.y)*6.2831853)*.1) : pos_); // la neve si stacca dal ramo intero
        { vec3 q=(instanceMatrix*vec4(pos_,1.)).xyz-instanceMatrix[3].xyz; vAlto=q.y-(uArbusto>.5 ? .14+.2*length(instanceMatrix[1].xyz) : fronda>.005 && fronda<.02 ? .0 : .25)-dot(pend_,q.xz); if(uArbusto<.5 && spoglio.x>=246000.) vAlto=1.; } // metri sopra la neve, che qui segue il pendio; un fusto caduto non ha più niente di sepolto
        { vec3 pie=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz; float lontananza=distance(pie.xz, cameraPosition.xz); ${SOGLIE} ${ADDOSSO} ${ARIA}
          bool appeso_=ramo!=0. && pende(int(abs(ramo)+.5)); if(potato_ ? ramo>=0. : ramo!=0. && !(appeso_ && ramo<0.) && (((int(moto.z)>>(int(abs(ramo)+.5)-1))&1)==1)==(ramo>0.)){ gl_Position=vec4(2.,2.,2.,1.); return; } // il ramo che si è spezzato non c'è più, e al suo posto si vede il moncone (src/rami-rotti.js)
          if(forma_>0){ for(int k=0;k<4;k++) if(distance(pie.xz,uDirada[k].xy)<.3) vSoglie.x*=uDirada[k].z; } // la latifoglia ha i rami grossi larghi: si dirada tutta insieme, mai un ramo mozzato (Bosco.dirada)
          else if(uArbusto<.5 && abs(fronda)<.1 && spoglio.x<246000. && instanceMatrix[1].y>5.) vSoglie.x*=smoothstep(1.75,2.75,lontananza); // un fusto a un passo dall'obiettivo svanisce tutto insieme, non a pezzi
          if(forma_==0 && uChi.w>0. && uArbusto<.5 && uAlVolante<.5) vSoglie.x*=scansa_(pie,cameraPosition,uChi.xyz,(modelMatrix*instanceMatrix*vec4(pos_,1.)).y-uChi.y);
          if(vSoglie.x<=0. || vSoglie.y>=1.){ gl_Position=vec4(2.,2.,2.,1.); return; } // ha già lasciato il posto a un altro livello: niente vento, niente pixel (l'ombra la fa lo stesso)
          float grande_=length(instanceMatrix[1].xyz);
          if(grande_>5. && !(fronda>3.4 && fronda<3.6)){ // ogni albero ha la sua sagoma: palchi più alti o più bassi, più larghi o più stretti, il fusto appena curvo. Sono conti che dipendono solo dall'altezza, così il cartello lontano li rifà identici da ogni lato (src/alberi-lontani.js)
            vec3 H=fract(sin(vec3(dot(pie.xz,vec2(.129898,.78233)),dot(pie.xz,vec2(.39346,.11135)),dot(pie.xz,vec2(.73156,.52235))))*437.585)*6.2831853; float q_=pos_.y;
            transformed.xz=transformed.xz*(1.+profiloBosco(q_,H.x)+.07*sin(q_*13.+H.y))+vec2(cos(H.y),sin(H.y))*.045*q_*q_; transformed.y+=q_*.055*sin(q_*6.+H.z); }
          if(nudo_>0. && fronda<-.1 && uArbusto<.5 && transformed.y<nudo_) transformed=vec3(transformed.x*.55,nudo_+.02,transformed.z*.55); // il buio fra i rami comincia dove cominciano i rami
          transformed.xz*=ritira_;
          if(fronda>=.5 && perno_.y<1.) transformed.y+=vManca*length(pos_.xz)*.17; // scarico, il ramo si rialza
          if(fronda>3.9) transformed.y-=(fronda-4.)*smoothstep(.1,.95,vManca)*.85;
          if(fronda>3.4 && fronda<3.6){ vec3 q=(instanceMatrix*vec4(pos_,1.)).xyz-instanceMatrix[3].xyz; transformed.y+=((uArbusto>.5 ? .14+.2*grande_ : .25)+dot(pend_,q.xz))/grande_; }
          if(uArbusto>.5 && fronda<-.1 && fronda>-.2){ vec3 q=(instanceMatrix*vec4(pos_,1.)).xyz-instanceMatrix[3].xyz; transformed.y+=(.14+.2*grande_+dot(pend_,q.xz))/grande_; vAlto=pos_.y*grande_; } // l'erba secca segue il pendio, filo per filo
          if(fronda>1. && fronda<1.5) transformed.y-=(fronda-1.)*.1*(1.-smoothstep(5.,10.,lontananza)); // di taglio il colmo sarebbe una riga dritta
          transformed=vento(transformed, pie, grande_, lontananza, appeso_ && ramo>0.); // tronco, rami e punte, ognuno coi suoi tempi: src/palchi.js
          if(lontananza<40.){
            float grande=length(instanceMatrix[1].xyz), largo_=length(instanceMatrix[0].xyz), r=length(pos_.xz)*largo_, cede=fronda>3.4 && fronda<3.6 ? 0. : fronda>=.5 ? smoothstep(.25,1.6,r) : fronda<-.02 ? 0. : abs(fronda)<.1 ? 0. : smoothstep(.0,.5,pos_.y);
            if(fronda<-.1) cede=smoothstep(.25,1.6,r)*.8;
            if(uArbusto>.5) cede=smoothstep(.0,.8,pos_.y); // un arbusto cede tutto, dal ceppo in su: src/mughi.js
            vec3 M=(instanceMatrix*vec4(transformed,1.)).xyz, spinta=vec3(0.);
            // un albero urtato trema e si calma, i rami più della cima del tronco
            if(uBotte>.5) for(int k=0;k<8;k++){ float eta=uTempo-uScosse[k].z-pos_.y*.32; /* la botta sale lungo il tronco */ if(eta>=0. && eta<3.5 && distance(pie.xz,uScosse[k].xy)<.4){ float s=uScosse[k].w*exp(-eta*1.7); spinta+=vec3(sin(eta*15.+pos_.y*4.),.5*sin(eta*19.+r*3.),cos(eta*13.+pos_.y*5.))*s*(.05*pos_.y*pos_.y*grande*.12+.11*cede); } }
            { float l=length(moto.xy); if(l>.001){ float su=pos_.y*sqrt(max(pos_.y,0.))*grande; spinta+=vec3(moto.x/l*sin(l)*su,(cos(l)-1.)*su,moto.y/l*sin(l)*su); } } // piegato
            // il soffio della valanga li piega tutti dalla stessa parte: la cima di più, e frustano
            if(uSoffio.w>0.){ float s=uSoffio.w*(1.-smoothstep(.45,1.,distance(pie.xz,uSoffio.xy)/uSoffio.z)); spinta+=vec3(uSoffioV.x,-.22,uSoffioV.y)*s*(.8+.2*sin(uTempo*11.+pie.x)+.1*sin(uTempo*23.+pie.z+pos_.y*5.))*(.2*pos_.y*pos_.y*grande+.22*cede); }
            // chi passa sposta i rami: si aprono di lato e si richiudono dietro
            if(uArbusto>.5){ if(uChi.w>0. && distance(pie.xz,uChi.xz)<16.){ // ci si passa sopra: gli sci lo schiacciano sulla neve e lo aprono, poi si rialza, va oltre e si calma
              vec2 v=M.xz-uChi.xz; float d=length(v), sci_=uChi.y-.70, preme_=(1.-smoothstep(.30,1.25,d))*step(sci_,M.y+.1), somma_=0., molla_=0., terra_=0.; vec2 verso_=vec2(0.);
              for(int k=0;k<6;k++){ float eta=uTempo-uScia[k].w; if(eta>0. && eta<2.4){ float f=1.-smoothstep(.35,1.45,distance(M.xz,uScia[k].xz)); if(f>0. && uScia[k].y-.75<M.y+.1){ float s=f*exp(-eta*2.9)*cos(eta*(5.6+1.4*sin(pos_.x*23.+pie.x*7.))); molla_+=s*f; verso_+=uSciaV[k].xy*f; terra_+=(uScia[k].y-.70)*f; somma_+=f; } } }
              if(somma_>0.){ molla_/=somma_; verso_/=somma_; terra_/=somma_; }
              float su_=max(0.,M.y-mix(somma_>0. ? terra_ : sci_,sci_,preme_)), giu_=mix(molla_,1.,preme_); vec2 via_=mix(verso_*.75,v/max(d,.08)*.55+uVa.xy*.7,preme_);
              spinta+=vec3(via_.x*.8*su_,-su_*(giu_>0. ? .93 : .45)+.04*fract(pos_.x*31.+pos_.z*17.)*preme_,via_.y*.8*su_)*vec3(giu_)*mix(cede,1.,.5*preme_); } }
            else if(perno_.y<1. && uChi.w>0. && distance(pie.xz,uChi.xz)<9.){ // i rami degli alberi li muove src/palchi.js; qui quello che non ha un perno_
              vec3 v=M-uChi.xyz, piega_=vec3(0.), coda_=vec3(0.); v.y*=.62; float d=length(v), preso_=0., somma_=0.;
              if(d<uChi.w){ float k=1.-d/uChi.w; k=k*(2.-k); preso_=k; piega_=(vec3(v.x,0.,v.z)/max(d,.05)*.80+vec3(uVa.x,0.,uVa.y)*.75*uVa.z+vec3(0.,.24,0.))*k*uChi.w*.85; } // di lato e in avanti, nel verso di chi passa
              // passato lui, il ramo molla: torna, va oltre, e si calma in un paio di secondi, ognuno col suo passo
              for(int k=0;k<6;k++){ float eta=uTempo-uScia[k].w; if(eta>0. && eta<2.8){ vec3 q=M-uScia[k].xyz; q.y*=.62; float f=1.-smoothstep(.3,2.,length(q)); if(f>0.){ coda_+=vec3(uSciaV[k].x,-.22,uSciaV[k].y)*uSciaV[k].z*f*smoothstep(0.,.22,eta)*exp(-eta*1.9)*cos(eta*(8.+2.5*sin(pos_.y*41.+pie.x))-.5); somma_+=f; } } }
              spinta+=(piega_+coda_/max(1.,somma_)*(1.-preso_))*cede; }
            // i rami bassi si posano sulla neve invece di entrarci
            M+=spinta;
            if(fronda>=.5 && !(fronda>3.4 && fronda<3.6) && !(fronda==.5 && perno_.y>=1. && vCasa.y<14. && spoglio.x<246000.)){ vec3 fusto_=instanceMatrix[1].xyz/grande; float corica_=1.-smoothstep(.55,.85,abs(fusto_.y)); vec3 asse_=pie+fusto_*dot(M-pie,fusto_);
              float a=mix(M.y-pie.y-(uArbusto<.5 && spoglio.x>=246000. ? 0. : .25)-dot(pend_,M.xz-pie.xz),M.y-asse_.y+grande*.10,corica_), sotto=fronda>2.85 && fronda<3.35 ? .02+.03*fract(pos_.x*37.+pos_.z*53.) : .10+.05*sin(pos_.x*90.+pos_.z*70.)+.10*smoothstep(.3,1.2,r);
              if(a<sotto+.30){ float su_=sotto+.30*exp((a-sotto-.30)/.30)-a; M.y+=su_; if(corica_>.01){ vec2 via_=M.xz-asse_.xz; M.xz+=via_/max(length(via_),.05)*su_*.6*corica_; } } } // un albero steso poggia sui rami di sotto, che si schiacciano e si aprono di lato: il piano è sotto il fusto, non al suo piede
            vec3 dm=M-(instanceMatrix*vec4(transformed,1.)).xyz; transformed+=vec3(dot(dm,instanceMatrix[0].xyz)/(largo_*largo_),dot(dm,instanceMatrix[1].xyz)/(grande*grande),dot(dm,instanceMatrix[2].xyz)/(largo_*largo_)); }
          // le sagome intere seguono il pendio in basso, così non restano mezze sepolte a monte e sospese a valle
          if(fronda<-.1){ vec3 q=(instanceMatrix*vec4(pos_,1.)).xyz-instanceMatrix[3].xyz; transformed.y+=dot(pend_,q.xz)/length(instanceMatrix[1].xyz)*(1.-smoothstep(.0,.55,pos_.y)); }
          if(forma_>0 && (abs(fronda)<.1 || fronda==.5)) vManca=-1.; }`) // il legno della latifoglia: niente buchi attorno all'obiettivo
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying float vFronda,vVelo,vAlto,vManca; varying vec3 vCasa; varying vec2 vSoglie; uniform vec3 uSole; uniform vec4 uChi; uniform float uAlVolante, uRicco, uArbusto; uniform sampler2D uRametti; uniform vec2 uTagliaR; bool rovescio, vero_; float soffice_=0., posata_=0., grana_=.3;${SGOMBRA}
      float hA(vec2 p){ vec3 q=fract(p.xyx*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
      // Direzione radiale del legno a riposo e quota sul pendio in metri.
      // Il terzo armonico è continuo anche sulla cucitura della corteccia.
      float brinaPiede(float x, float z, float h) {
        float lobo = z*(3.-4.*z*z);
        float grumo = sin(11.*x+7.*z+16.*h);
        float presa = smoothstep(-.35,.72,.52*x+.32*lobo+.16*grumo);
        float bordo = .024+.23*presa;
        return (.075+.36*presa)*(1.-smoothstep(bordo-.08,bordo+.065,h));
      }
      // la corteccia a scaglie: distanza dalla scaglia più vicina e dalla seconda, e un numero per scaglia
      vec3 scaglie(vec2 p, float giro){ vec2 i=floor(p), f=fract(p); float a=9., b=9., n=0.; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y), c=vec2(mod(i.x+g.x+giro,giro),i.y+g.y), o=vec2(hA(c),hA(c+17.3))*.8+.1; vec2 d=g+o-f; float q=dot(d,d); if(q<a){ b=a; a=q; n=hA(c+5.1); } else b=min(b,q); } return vec3(sqrt(a),sqrt(b),n); }`)
      .replace('#include <opaque_fragment>', LUCE_VICINA)
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>' + PUNTINI + (foto ? ' if(svela_*4.+pu<1.) discard;' : DAVANTI) + TAGLIO)
      // visto da sotto un ramo di abete è un altro disegno: niente neve, rametti e aghi in ombra
      .replace('#include <map_fragment>', `
        vero_=vFronda>2.85 && vFronda<3.35 && vMapUv.x>1.9; bool neve_=vMapUv.x>.7512 && vMapUv.x<.8112 && vMapUv.y>.25 && vMapUv.y<.334; rovescio=!gl_FrontFacing && vFronda>.5 && !neve_ && vFronda<2.5; bool ramo=rovescio && vFronda<1.5 && vMapUv.x<.313; bool cusc_=vFronda>3.9;
        vec2 uvA=ramo ? (vMapUv-vec2(${RAMO[0].toFixed(5)},${RAMO[1].toFixed(5)}))*vec2(${(SOTTO[2] / RAMO[2]).toFixed(5)},${(SOTTO[3] / RAMO[3]).toFixed(5)})+vec2(${SOTTO[0].toFixed(5)},${SOTTO[1].toFixed(5)}) : vMapUv; if(vero_) uvA=(vMapUv-vec2(2.,0.))*uTagliaR;
        vec4 colto; if(vero_){ colto=texture2D(uRametti,vMapUv-vec2(2.,0.)); if(vAlto<-.22 || colto.a*(1.+.2*max(0.,log2(max(length(dFdx(uvA*vec2(${GRANDE}))),length(dFdy(uvA*vec2(${GRANDE})))))))<.24) discard; } else colto=texture2D(map,uvA); if(colto.a<.08 && vFronda>.5 && !neve_) discard; // fra ago e ago non c'è niente da colorare: via subito, prima dei conti della neve
        if(abs(vFronda)<.05){ float g=dot(colto.rgb,vec3(.3,.6,.1)); colto.rgb=mix(colto.rgb,mix(vec3(g),colto.rgb,.30)*.74,smoothstep(.02,.08,colto.r-colto.b));
          float vic_=1.-smoothstep(9.,17.,length(vViewPosition)); if(vic_>0. && vMapUv.x>.6252 && vMapUv.x<.7498 && vMapUv.y<.3334){ // da vicino: scaglie grigie e brune, solchi scuri, un'ombra di lichene
            bool fusto_=vFronda>-.01; float giri_=fusto_ ? 18. : 7., su_=fusto_ ? vAlto : vMapUv.y*8.; vec4 r_=texture2D(uPolvere,vec2((vMapUv.x-.625)*8.,su_*.22)), f_=texture2D(uPolvere,vec2((vMapUv.x-.625)*24.,su_*.9)); // placche alte e strette, storte, coi solchi che si aprono e si chiudono
            vec2 p_=vec2((vMapUv.x-.625)*8.*giri_+(r_.r-.5)*2.4*step(-.01,vFronda),su_*4.6+(r_.b-.5)*2.6); vec3 s_=scaglie(p_,giri_), t_=scaglie(p_*vec2(2.,3.1)+vec2(0.,f_.g),giri_*2.); float solco_=smoothstep(.0,.16+.34*r_.g,s_.y-s_.x), fine_=smoothstep(.0,.30,t_.y-t_.x); if(!fusto_){ solco_=mix(1.,solco_,.16); fine_=mix(1.,fine_,.25); }
            vec3 c_=mix(vec3(.205,.168,.146),vec3(.400,.360,.325),clamp(.55*s_.z+.6*f_.r-.05,0.,1.))*(.80+.30*t_.z)*(.74+.26*fine_); c_=mix(c_,vec3(.22,.25,.20),.55*smoothstep(.52,.72,r_.b)*f_.g); c_*=mix(.46,1.,solco_)*(.86+.5*g);
            colto.rgb=mix(colto.rgb,c_,vic_*.92); soffice_=vic_*(solco_*.8+fine_*.25+.3*s_.z*solco_)*(fusto_ ? 1. : .25); } } // corteccia grigia e bruna, non arancio
        if(vFronda<-.02 && vFronda>-.04 && vMapUv.y>.3334) colto.rgb*=mix(vec3(2.5,2.35,2.05),vec3(1.28,1.26,1.18),smoothstep(-.55,.55,dot(normalize(vNormal),(viewMatrix*vec4(0.,1.,0.,0.)).xyz))); // i ciuffi del cirmolo: da sotto li rischiara il manto
        if(vFronda>.02 && vFronda<.06) colto.rgb=vec3(dot(colto.rgb,vec3(.4,.5,.1)))*vec3(1.15,1.12,1.06)+.03; // i sassi delle zolle
        if(abs(vFronda)<.02 && vAlto<.40){
          vec2 radice_ = vCasa.xz / max(.0001,length(vCasa.xz));
          float piede_ = brinaPiede(radice_.x,radice_.y,vAlto);
          float contatto_ = 1.-smoothstep(.02,.40,vAlto);
          // La brina smussa il rilievo della scorza. Il legno resta verticale.
          soffice_ *= 1.-.85*piede_-.24*contatto_;
          colto.rgb = mix(colto.rgb,vec3(.48,.51,.56),piede_)*(1.-.31*contatto_);
        }
        float sepolto_=vero_ ? 0. : vFronda>.5 ? 1.-smoothstep(.0,.20,vAlto-colto.g*.5+.05) : 0.; colto.rgb=mix(colto.rgb,vec3(.50,.57,.70),sepolto_); // i rami bassi entrano nella neve e ne escono imbiancati, senza un taglio netto
        #ifdef USE_FOG
        if(uInsieme>.5 && !rovescio){ // la neve sta a cuscini sui rami, più fitta verso le punte alte: le righe bianche del disegno, da sole, sembrano nervature
          vec3 W=cameraPosition+vFoschiaDir, Q=vCasa; /* la neve segue l'albero, non il mondo: così è la stessa anche nella foto del cartello */ vec2 piano_=cusc_ ? vec2(Q.x+Q.y*.62+Q.z*.3,Q.z+Q.y*.75-Q.x*.3) : vec2(Q.x+Q.z*.35,Q.z-Q.x*.35+Q.y*.9); vec4 g1=texture2D(uPolvere,piano_*.31), g2=uFine>.5 ? texture2D(uPolvere,piano_*1.7) : g1.gbar; if(cusc_ && uFine>.5 && length(vViewPosition)<12.){ vec3 N_=abs(inverseTransformDirection(normalize(vNormal),viewMatrix)); N_=N_*N_*N_; N_/=N_.x+N_.y+N_.z; g2=texture2D(uPolvere,W.xz*1.7)*N_.y+texture2D(uPolvere,W.zy*1.7)*N_.x+texture2D(uPolvere,W.xy*1.7)*N_.z; } /* sui fianchi ripidi la grana guarda di lato: niente strisce */ float riga=smoothstep(.10,.32,min(colto.r,colto.b));
          if(neve_ && vFronda>.5){
            if(vFronda>3.9){ // un cuscino: si sbriciola dai bordi mentre si scarica, e l'orlo non è mai una riga dritta
              vec2 l_=vec2((vMapUv.x-.7539)/.0547,(vMapUv.y-.2552)/.0729); vec2 b_=min(l_,1.-l_); float orlo_=min(max(0.,b_.x-.165)*3.0,max(0.,b_.y-.13)*3.2), n_=.55*g2.r+.35*g2.b+.5*g1.r-.42+(length(vViewPosition)<9. ? (texture2D(uPolvere,piano_*5.3).a-.42)*.85*(1.-smoothstep(5.,9.,length(vViewPosition))) : 0.), aghi_=texture2D(map,vec2(RX+fract(l_.x*1.3+l_.y*.4)*RW,.36+fract(l_.y*1.6)*.5)).a;
              if(vManca>.93) discard; float qui_=min((orlo_-.03-(.62*n_+.17*(1.-aghi_)*step(uRicco,.5))*(1.-.6*smoothstep(12.,30.,length(vViewPosition)))-vManca*1.15),(vAlto-.22-.3*n_)*1.5);
              { float taglio_=dot(normalize(vNormal),normalize(vViewPosition)); qui_=min(qui_,(taglio_-(.10+.62*max(0.,n_-.12)+.10*g2.b)*(1.-smoothstep(16.,34.,length(vViewPosition))))*.8); orla_=clamp(qui_/max(fwidth(qui_),1e-4)+.5,0.,1.); if(orla_<.02) discard; } /* il profilo lo fa la polvere, non lo spigolo delle facce */ svela_*=uRicco>.5 && inverseTransformDirection(normalize(vNormal),viewMatrix).y>-.1 ? clamp(length(vViewPosition)*5.-1.2,0.,1.) : clamp(length(vViewPosition)*1.6-.75,0.,1.);
              soffice_=.35*g2.b+.3*g2.r; }
            colto.rgb=vec3(.76,.785,.835)*(.84+.32*(g2.b-.3)+.08*(g1.r-.5)); if(vFronda>3.4 && vFronda<3.6){ vec4 o_=texture2D(uPolvere,vCasa.xz*.55), p_=texture2D(uPolvere,vCasa.xz*2.3); if(.5*o_.r+.3*p_.b+.2*p_.r<mix(.12,.70,smoothstep(3.46,3.57,vFronda))) discard; colto.rgb*=vec3(.90,.93,.98)*mix(.69,1.,smoothstep(3.44,3.55,vFronda)); } /* il colletto al piede: l'orlo si sbriciola nel manto */ if(cusc_) colto.rgb*=(.93+.12*smoothstep(.0,.5,g2.r))*(gl_FrontFacing ? 1. : .62); }
          else if(vero_){ // un rametto vero (src/fronde.js): la neve sta sopra, dove guarda in su, e lascia spuntare le punte degli aghi; sotto è verde scuro
            vec3 F_=normalize(cross(dFdx(vFoschiaDir),dFdy(vFoschiaDir))); if(dot(F_,vFoschiaDir)>0.) F_=-F_; float su_=(vFronda-3.1)*5., trama=dot(colto.rgb,vec3(.333));
            float posa_=su_*.70+F_.y*.55+(g1.r-.5)*1.5+(g2.b-.5)*.35+uFresca.x*.30-vManca*1.5-.62+.16*(1.-uRicco), nn_=smoothstep(.0,.20,posa_);
            colto.rgb*=1.45*mix(.80,1.22,smoothstep(-.9,.8,su_+F_.y*.6)); soffice_=nn_;
            colto.rgb=mix(colto.rgb,vec3(.76,.785,.835)*(.88+.24*(g2.b-.3)+.5*min(trama,.2)),nn_*.94); }
          else if(vFronda>.5){
            float asse=vFronda<1.7 ? 1.-abs(clamp((vMapUv.x-RX)/RW,0.,1.)*2.-1.) : .55, trama=dot(colto.rgb,vec3(.333));      // sta sul mezzo del ramo; ai lati spuntano gli aghi
            float carico=uFresca.x*(.40+.20*g1.g)-.24*uRicco-.10*(1.-smoothstep(14.,24.,length(vViewPosition)))-vManca*.95+asse*.85+(g1.r-.5)*1.5+(g2.b-.5)*.8+(g2.r-.5)*.3, cuscino=smoothstep(.54,.82,carico+min(trama,.4)*.5);
            if(sepolto_>(vFronda>2.5 ? .30 : .50)+.45*g2.r) discard; // sotto la neve: spunta solo quello che spunta
            soffice_=cuscino*(1.-sepolto_); if(vFronda>2.5){ float strato=(vFronda-2.5)*10.; if(carico+min(trama,.4)*.5+(g2.g-.5)*.35<.60+strato*.10) discard; soffice_=1.-sepolto_; }
            colto.rgb=mix(colto.rgb,vec3(trama)*vec3(.50,.56,.44),riga*vManca*(1.-sepolto_)*.9); // scaricato il ramo, se ne va anche la polvere fra gli aghi
            colto.rgb=mix(colto.rgb*vec3(1.62,1.52,1.60),vec3(.76,.785,.835)*(.84+.32*(g2.b-.3)+.10*min(trama,.4)),cuscino*.93); }
          else if(vFronda<-.05){ colto.rgb*=1.25; colto.rgb=mix(colto.rgb,vec3(.030,.044,.026)*(.6+dot(colto.rgb,vec3(.5))),riga*vManca); } }
        #endif
        if(vMapUv.x>.7505 && (vMapUv.y<.3334 ? vMapUv.x>.8124 && vMapUv.x<.9376 : vMapUv.x<.9687)){ float g_=dot(colto.rgb,vec3(.3,.6,.1)); colto.rgb=mix(colto.rgb,vec3(g_)*mix(vec3(1.02,.88,.70),vec3(1.),smoothstep(.34,.66,g_)),.85)*.70; } // il larice spoglio è color paglia, con un filo di brina
        if(uArbusto>.5 && vFronda<1.){ // gli arbusti (src/mughi.js) stanno nella neve, non sopra: in basso si disfano nel manto, più su la portano fra gli aghi
          vec4 a_=texture2D(uPolvere,vCasa.xz*.05+vMapUv*2.3), b_=texture2D(uPolvere,vCasa.xz*.07+vMapUv*17.); /* attaccata al ciuffo: proiettata dall'alto faceva righe */ float n_=.5*a_.r+.3*b_.b+.2*b_.r, su_=dot(normalize(vNormal),(viewMatrix*vec4(0.,1.,0.,0.)).xyz);
          if(vAlto<(vFronda<-.05 && vFronda>-.2 ? .01+.30*(.6*b_.g+.4*hA(floor(vMapUv*vec2(1100.,1.)))) : .02+.34*(n_-.32))) discard; // l'erba esce dal manto filo per filo
          float basso_=1.-smoothstep(.02,.12+.40*a_.g,vAlto); grana_=b_.b; float ago_=dot(colto.rgb,vec3(.333)), dove_=smoothstep(.36,.62,.75*a_.r+.25*a_.b+.12*su_+.22*basso_-vManca*.6); // dove la neve si è fermata; lì imbianca gli aghi che prendono luce, non i vuoti fra uno e l'altro
          posata_=clamp(max(basso_*(.55+.45*smoothstep(.02,.16,ago_)),dove_*(.30+.70*smoothstep(.04,.20,ago_))*(vFronda<-.05 ? .3 : vFronda>.41 && vFronda<.45 ? .42 : .72)),0.,1.); } // le chiome intere la neve ce l'hanno già disegnata
        diffuseColor*=colto;`.replaceAll('RX', RAMO[0].toFixed(5)).replaceAll('RW', RAMO[2].toFixed(5)))
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(.74,.77,.825)*(.86+.28*(grana_-.3)),posata_);') // la neve sugli arbusti non prende la tinta degli aghi
      // da lontano gli aghi e i rametti non si assottigliano fino a sparire
      .replace('#include <alphatest_fragment>', `bool nudo_=vMapUv.x>.8124 && vMapUv.x<.9376 && vMapUv.y<.3334; diffuseColor.a*=rovescio && !nudo_ ? .60 : (nudo_ ? 1.75 : 1.)+(vero_ ? .20 : uArbusto>.5 && !nudo_ ? .13 : .28)*max(0.,log2(max(length(dFdx(uvA*vec2(${GRANDE}))),length(dFdy(uvA*vec2(${GRANDE}))))));
        if(vManca>-.5 && abs(vFronda)<.05 && length(vCasa.xz)>.75) svela_*=smoothstep(.45,1.5,length(vViewPosition)); // anche il legno di un ramo che punta verso gli occhi: tagliato dal piano vicino diventava un ventaglio scuro. Il tronco resta
        if(vFronda>.5 && !(vMapUv.x>.7512 && vMapUv.x<.8112 && vMapUv.y>.25 && vMapUv.y<.334)) diffuseColor.a*=vero_ ? .80*smoothstep(.12,.45,length(vViewPosition)) : smoothstep(.5,2.1,length(vViewPosition)); // un ramo a un palmo dagli occhi si assottiglia ago per ago invece di riempire lo schermo
        #include <alphatest_fragment>${VELATO}
        if(rovescio) diffuseColor.rgb=vFronda<1.5 ? diffuseColor.rgb*vec3(1.35,1.32,1.12) : min(diffuseColor.rgb*.7,vec3(.045,.06,.055)+diffuseColor.rgb*.12);`)
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(vNormal);\n#ifdef USE_FOG\n{ float vicino_=1.-smoothstep(9.,16.,length(vViewPosition)); if(vicino_>0. && (vFronda>.5 || abs(vFronda)<.05) && uInsieme>.5){ vec3 px_=dFdx(-vViewPosition), py_=dFdy(-vViewPosition), r1_=cross(py_,normal), r2_=cross(normal,px_); float de_=dot(px_,r1_), h_=soffice_*.012; vec3 g_=sign(de_)*(dFdx(h_)*r1_+dFdy(h_)*r2_); normal=normalize(mix(normal,normalize(abs(de_)*normal-g_),vicino_*.8)); } }\n#endif') // luce morbida anche sul rovescio
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nif(rovescio){ reflectedLight.directDiffuse*=.34; reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.13,.16,.20)*uGiorno.x; }') // sotto il ramo arriva solo il riflesso del manto
  }
  if (foto) { m.blending = THREE.NoBlending; m.alphaToCoverage = false; const prima = m.onBeforeCompile; m.onBeforeCompile = (s) => { prima(s)
    s.vertexShader = s.vertexShader.replace('grande_>5.', 'grande_>1e6') // la sagoma di ognuno la rimette il cartello
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform int uCosa;').replace(LUCE_VICINA, 'gl_FragColor=vec4(uCosa==0 ? diffuseColor.rgb*(rovescio ? .5 : 1.) : normalize(normal)*.5+.5, 1.); return;\n#include <opaque_fragment>') } }
  m.customProgramCacheKey = () => foto ? 'bosco7foto' : 'bosco7'; m.userData.insieme = [0, 0]
  return m
}

/** L'ombra della latifoglia: la carta delle ombre deve vedere lo stesso scheletro. */
function ombraLatifoglia() {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); m.customProgramCacheKey = () => 'latifoglia-ombra'
  m.onBeforeCompile = (s) => { s.uniforms.uFoglia = ARIA_BOSCO.uFoglia; s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec4 perno; attribute vec2 pendio; ${FORMA_DATI}`).replace('#include <begin_vertex>', `#include <begin_vertex>${FORMA(false)} transformed=pos_;`) }; return m
}

/** Le forme per le piste delle lezioni, che hanno il loro bosco semplice. */
/** Gli alberi della Scuola: lì gira la lettura del corpo e la scheda grafica deve restare libera. */
export function formeBosco() { return { alto: abete(0, false, true), stretto: abete(1, false, true), leggero: abete(2, true), materiale: materialeBosco() } }

/** Un ramo staccato, lungo 1 da −0,5 (dove si è strappato) a +0,5: per i pezzi che volano via (src/schegge.js). tipo: 'ramo' d'abete, 'nudo' di larice, 'ciuffo' di cirmolo, 'secco'. */
export function ramoStaccato(tipo) {
  if (tipo === 'tronco') { // un pezzo di fusto, raggio 0,1: strappato dai due capi, col legno chiaro a schegge
    const F = new Forma(163), r = (t, a) => 0.1 * (1.06 - 0.12 * t) * (1 + 0.05 * Math.sin(a * 3 + t * 5) + 0.03 * Math.sin(a * 11 + t * 9)), capo = (a, k) => 0.035 * (caso(Math.round(a * 2.55), k) - 0.35), P = (t, a) => { const q = r(t, a), x = -0.5 + t + (t < 0.02 ? capo(a, 3) : t > 0.98 ? capo(a, 5) : 0); return [x, Math.sin(a) * q + 0.02 * Math.sin(t * 5), Math.cos(a) * q] }
    F.fusto(14, 7, P, 1, 1); F.taglio([-0.485, 0, 0], [0, 0, 1], [0, 1, 0], [-1, 0, 0], (a) => r(0, a) * 0.97, 3, 14); F.taglio([0.485, 0.02 * Math.sin(5), 0], [0, 0, 1], [0, 1, 0], [1, 0, 0], (a) => r(1, a) * 0.97, 3, 14)
    const da = F.pos.length / 3; for (let i = 0; i < 16; i++) { const l = i % 2 ? 1 : -1, a = i * 2.4, q = 0.085 * Math.sqrt(caso(i, 2)), y = Math.sin(a) * q, z = Math.cos(a) * q; F.tondo([l * 0.47, y, z], [l * (0.50 + 0.075 * caso(i, 9)), y * 1.1, z * 1.1], 0.016, 0.002, 4, 1.4) } F.tinge(da, 2.9, 2.35, 1.55)
    for (const [t, a, l] of [[0.22, 0.8, 0.10], [0.45, 2.9, 0.07], [0.62, 4.6, 0.12], [0.83, 1.9, 0.06]]) { const A = P(t, a), n = [0.3, Math.sin(a), Math.cos(a)]; F.tondo(A, A.map((v, k) => v + n[k] * l), 0.017, 0.010, 5, 0.95) } // i monconi dei rami
    F.fr.fill(0.012); return F.chiudi()
  }
  const F = new Forma(151), nudo = tipo === 'nudo', P = tipo === 'secco' ? (u) => [u - 0.5, 0.05 * Math.sin(u * 5), 0.06 * u * u] : (u) => [u - 0.5, 0.10 * u - 0.16 * u * u, 0.05 * Math.sin(u * 3.4)], R = tipo === 'secco' ? 0.016 : tipo === 'ciuffo' ? 0.034 : 0.0155
  F.arco(P, 0, 1, R, R * 0.2, 6, 6, 0.95, 1.05); { const da = F.pos.length / 3; for (let i = 0; i < 5; i++) { const a = i * 1.257, c = Math.cos(a) * R * 0.45, s = Math.sin(a) * R * 0.45; F.tondo([-0.49, c, s], [-0.5 - R * (0.8 + 3 * caso(i, 4)), c * 1.3, s * 1.3], R * 0.45, R * 0.05, 4, 1.4) } F.tinge(da, 3.2, 2.6, 1.7) }
  if (tipo === 'secco') for (const [u, l, m] of [[0.34, 1, 0.34], [0.52, -1, 0.30], [0.68, 1, 0.2], [0.82, -1, 0.13]]) { const A = P(u); F.arco((v) => [A[0] + m * 0.72 * v, A[1] + 0.12 * m * v, A[2] + l * m * 0.7 * v], 0, 1, R * 0.5, R * 0.15, 2, 4, 0.95, 1.05) }
  else if (tipo === 'ciuffo') for (const [u, l, k] of [[0.38, 1, 0.62], [0.50, -1, 0.70], [0.62, 1.2, 0.74], [0.74, -1.2, 0.74], [0.86, 0.9, 0.76], [0.95, -0.8, 0.72], [1, 0, 0.8]]) { const q = P(u), A = [q[0] + 0.10 * Math.abs(l), q[1] + 0.03, q[2] + l * 0.17]; ramettoLegno(F, SCORZA, q, A, 0.011, 0.9); FRONDE.ciuffo(F, A, [0.8, 0.5, l * 0.7], 0.42 * k, 0.95, u * 9, 5, 3) }
  else if (nudo) { FRONDE.lariceMezzo(F, { P, L: 1, a: 0, t: 0.2, i: 1 }, false); for (const [u, i] of [[0.3, 2], [0.55, 3]]) FRONDE.lama(F, 'larice', P(u), [0.6, 0.2, i % 2 ? 0.8 : -0.8], 0.4, 1, { gira: i }) }
  else FRONDE.abete(F, [{ P, L: 1, a: 0, t: 0.35, i: 3, y: 0 }], (F, A, B, r, luce) => ramettoLegno(F, SCORZA, A, B, r, luce), 0.21, 1.5, false) // gli stessi rametti che aveva sull'albero
  return F.chiudi()
}
/** Il materiale dei rami staccati: la stessa corteccia e gli stessi aghi degli alberi, quasi senza neve (è caduta nel colpo). */
export function materiaRamo() {
  const m = new THREE.MeshLambertMaterial({ map: texture(), vertexColors: true, side: THREE.DoubleSide, alphaTest: 0.34, ...BORDI })
  m.onBeforeCompile = (s) => {
    s.uniforms.uRametti = ARIA_BOSCO.uRametti
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float fronda; varying float vFronda; varying vec3 vCasa;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvFronda=fronda; vCasa=position*7.;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vFronda; varying vec3 vCasa; uniform sampler2D uRametti;').replace('#include <map_fragment>', `
      bool vero_=vFronda>2.85 && vFronda<3.35 && vMapUv.x>1.9; vec4 colto=vero_ ? texture2D(uRametti,vMapUv-vec2(2.,0.)) : texture2D(map,vMapUv); bool foglia_=vFronda>.9 || vMapUv.y>.3334; float g_=dot(colto.rgb,vec3(.333)), bianco_=smoothstep(.10,.32,min(colto.r,colto.b));
      if(vero_) colto.rgb*=1.45;
      else if(foglia_){ colto.rgb=mix(colto.rgb,g_*vec3(.50,.58,.40),bianco_*.85)*vec3(1.75,1.70,1.60);
        #ifdef USE_FOG
        vec4 q_=texture2D(uPolvere,vCasa.xz*.4+vCasa.y*.1); if(gl_FrontFacing) colto.rgb=mix(colto.rgb,vec3(.70,.73,.79),smoothstep(.60,.76,q_.r*.6+q_.b*.45+bianco_*.12)*.85);
        #endif
      } else { float w_=dot(colto.rgb,vec3(.3,.6,.1)); colto.rgb=mix(vec3(w_),colto.rgb,.35)*1.15; }
      diffuseColor*=colto; if(vero_) diffuseColor.a*=1.+.22*max(0.,log2(max(length(dFdx(vMapUv*2048.)),length(dFdy(vMapUv*2048.)))));`)
  }
  m.customProgramCacheKey = () => 'ramoStaccato2'; m.userData.insieme = [1, 0]; return m
}

/** Le forme una per una, per le pagine di prova. */
export const PEZZI_BOSCO = { Forma, NEVE, CIUFFO, SCORZA, ramettoLegno, cespuglio: SAGOMA.cespuglio, erba: SAGOMA.erba } // per src/mughi.js
export const FORME_BOSCO = { ricco, abete, larice, cembro, spoglia, alberello, cespuglio, ceppo, caduto, zolla, moncone }

// ───────── Il bosco del mondo aperto
const TIPI = 6 // abete alto, abete stretto, abete largo, larice, cirmolo, latifoglia (il settimo, l'alberello, si vede solo da vicino)
const LATIFOGLIA = 5

/** Quanto è largo un albero rispetto alla sua altezza. */
const stazza = (tipo, x, z) => (tipo < 3 || tipo === LATIFOGLIA ? 0.82 : 0.92) + 0.22 * caso(x, z)

const passaggio = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
/** La distanza più corta fra il tratto A-B e quello che parte da (x, y, z) e va di (u, v, w). */
export function fraTratti(A, B, x, y, z, u, v, w) {
  const dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2], rx = A[0] - x, ry = A[1] - y, rz = A[2] - z, a = dx * dx + dy * dy + dz * dz || 1e-9, e = u * u + v * v + w * w, f = u * rx + v * ry + w * rz, c = dx * rx + dy * ry + dz * rz, b = dx * u + dy * v + dz * w, uno = (q) => Math.min(1, Math.max(0, q)); let s = uno(-c / a), t = 0
  if (e > 1e-9) { const D = a * e - b * b; s = D > 1e-9 ? uno((b * f - c * e) / D) : 0; t = (b * s + f) / e; if (t < 0 || t > 1) { t = uno(t); s = uno((b * t - c) / a) } }
  return Math.hypot(rx + dx * s - u * t, ry + dy * s - v * t, rz + dz * s - w * t)
}

/** Quanto un punto è lontano dalla fune di un impianto, di traverso. */
const lungoFune = (q, x, z) => { const dx = x - q.valle[0], dz = z - q.valle[1], t = dx * q.ux + dz * q.uz; return t > -20 && t < q.L + 20 ? Math.abs(dx * q.uz - dz * q.ux) : 1e9 }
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
    const quasi = materialeBosco([-2, -1], va(ADDOSSO_A)), abeti = materialeBosco(arriva(ADDOSSO_A), vannoVicini()), bimbi = materialeBosco(arriva(ADDOSSO_A), SOTTOBOSCO), la = materialeBosco(arrivaMedi(), va(MEDIO))
    quasi.userData.u.uRicco.value = 1 // rametti più fitti: ognuno porta meno neve
    const alti = [abete(0, false), abete(1, false), abete(2, false), larice(false), cembro(false), spoglia('vicino')]
    const bassi = [abete(0, false, false, true), abete(1, false, false, true), abete(2, false, false, true), larice(false, true), cembro(false, true), spoglia('mezzo')]
    this.modelli = alti.map((g, t) => { const o = ombra(ist(g, abeti, t < 3 ? 90 : 60)); o.renderOrder = -1; return o }) // prima i vicini: quello che coprono non si colora due volte
    const piccolo = alberello(); this.ricchi = [...alti, piccolo].map((g, k) => { const o = ist(ricco(k, g), quasi, k < 3 ? 12 : k < TIPI ? 8 : 14); o.renderOrder = -2; return o }) // i pochi che hai addosso
    this.leggeri = bassi.map((g, t) => { const o = ombra(ist(g, la, t < 3 ? 520 : 300)); o.renderOrder = -0.5; return o })
    const giu = materialeBosco([-2, -1], SOTTOBOSCO)
    this.sotto = [ombra(ist(piccolo, bimbi, 220)), ombra(ist(cespuglio(), giu, 160)), ombra(ist(ceppo(), giu, 40)), ombra(ist(caduto(), giu, 24)), ist(zolla(), giu, 260), ombra(ist(moncone(), giu, 24))]
    for (const o of [...this.modelli, ...this.leggeri, ...this.sotto, ...this.ricchi]) o.geometry.setAttribute('pendio', new THREE.InstancedBufferAttribute(new Float32Array(o.instanceMatrix.count * 2), 2).setUsage(THREE.DynamicDrawUsage))
    this.modelli[LATIFOGLIA].customDepthMaterial = this.leggeri[LATIFOGLIA].customDepthMaterial = ombraLatifoglia()
    this.carico = new CaricoRami(this, [...this.modelli, ...this.leggeri, ...this.sotto, ...this.ricchi], TIPI) // la neve su ogni albero toccato, chi si piega e chi si spezza: src/neve-rami.js
    alleSpalle([...this.modelli, ...this.leggeri, ...this.sotto, ...this.ricchi], () => this.occhio, (o, c, m, n) => this.festaVicina ? n : nelLivello(o, c, m, n))
    this.materiali = { quasi, abeti, bimbi, la, giu }; this.cascata = new Cascata(this.scena)
    this.accendiRametti(); this.fotografa([...alti, inForma(alti[LATIFOGLIA], 1), inForma(alti[LATIFOGLIA], 2)]) // la foto del cartello è quella dell'albero vero: il passaggio non si vede
    if (mondo.sole?.castShadow) this.ombre = new OmbreBosco(this.scena, mondo.sole, [...this.modelli, ...this.leggeri, ...this.sotto].filter((o) => o.castShadow)) // nella carta delle ombre solo chi ci cade dentro
    dividi([...this.modelli, ...this.ricchi, ...this.leggeri, this.sotto[0]]) // lame e cuscini col loro programma, più corto: src/alberi-divisi.js
  }

  /** Quanto è largo un albero per ogni metro d'altezza: serve a chi ci si posa (src/uccelli-appigli.js). */
  stazza(tipo, x, z) { return stazza(tipo, x, z) }
  /** Rilegge le distanze di src/natura.js. */
  distanze() {
    fasce(); const { quasi, abeti, bimbi, la, giu } = this.materiali, metti = (m, a, b) => { if (a) m.userData.u.uEntra.value.set(...a); m.userData.u.uEsce.value.set(...b) }
    metti(quasi, null, va(ADDOSSO_A)); metti(abeti, arriva(ADDOSSO_A), vannoVicini()); metti(bimbi, arriva(ADDOSSO_A), SOTTOBOSCO); metti(la, arrivaMedi(), va(MEDIO)); metti(giu, null, SOTTOBOSCO); metti(this.matLontano, arriva(MEDIO), LONTANO)
    ARIA_BOSCO.uVento.value = NATURA.vento; this.centro.set(1e9, 0, 0); if (this.messo) this.messo.x = 1e9
  }

  /** Le foto dei rametti veri (src/rametti.js): servono prima di quelle dei cartelli. */
  accendiRametti() { if (!this.M.r) return; const R = fotografaRametti(this.M.r); R.scatta(); posa(this.M.r, R.rt); ARIA_BOSCO.uRametti.value = R.trama; ARIA_BOSCO.uTagliaR.value.set(R.W * COLONNE / 2048, R.H * RIGHE.length / 1536) }

  /** Il cartello di ogni specie: l'albero vero fotografato da otto lati (src/alberi-lontani.js), appena l'atlante è arrivato. */
  fotografa(forme) {
    const mat = materialeBosco([-2, -1], [1e7, 2e7], true), foto = fotografa(this.M.r, forme, mat, this.M.paesaggio?.U?.uRumore?.value, NATURA.alberiLontani > 1500 ? 384 : 288); this.colori = foto.colori; this.normali = foto.normali
    this.matLontano = materialeLontano(foto, { uEntra: { value: new THREE.Vector2(...arriva(MEDIO)) }, uEsce: { value: new THREE.Vector2(...LONTANO) } }, { SOGLIE, ARIA, LUCE, PUNTINI, VELATO, TIPI: forme.length, uSole: ARIA_BOSCO.uSole })
    this.pronto = (async () => { await Promise.race([caricato, new Promise((r) => setTimeout(r, 8000))]); foto.scatta(); posa(this.M.r, foto.colori); posa(this.M.r, foto.normali); mat.dispose() })()
  }

  /** Gli alberi di un tassello: quelli veri, dove li ha visti il laser (`alberiRilevati` in src/aperto.js). */
  foresta(i, j) { const k = j * 100 + i; if (!this.foreste.has(k)) for (const _ of this.semina(i, j)); return this.foreste.get(k) }
  /** Lo stesso lavoro, una fila per volta. */
  * semina(i, j) {
    const k = j * 100 + i
    const M = this.M, vieta = this.vieta ??= piantaLibera(M), out = [], tipi = [], giovani = [], cespi = [], legna = [], zolle = [], x0 = M.min[0] + i * TASS, z0 = M.min[1] + j * TASS, p = {}
    for (let cz = Math.floor(z0 / PASSO); cz * PASSO < z0 + TASS; cz++, yield) for (let cx = Math.floor(x0 / PASSO); cx * PASSO < x0 + TASS; cx++) {
      const x = (cx + caso(cx, cz)) * PASSO, z = (cz + caso(cz + 17, cx)) * PASSO
      if (x < x0 || z < z0 || x >= x0 + TASS || z >= z0 + TASS || x >= M.max[0] || z >= M.max[1]) continue
      M.piste.vicina(x, z, p); const h = M.grezza(x, z), den = M.bosco(x, z, h, p.margine)
      if (den < 0.1 && p.margine < -8) { const q = this.ventata(cx, cz, x0, z0); if (q) zolle.push(...q) }
      if (den <= 0 || vieta(x, z)) continue
      const gruppo = smooth(0.2, 0.72, rumore(x / 17 + 11, z / 17)), pieno = Math.max(den, 0.96 * smooth(0.14, 0.46, den)), fitto = pieno * (0.84 + 0.4 * gruppo) // macchie fitte e varchi, non una piantagione
      const c = caso(cx + 91, cz + 3), c2 = caso(cx + 37, cz + 53)
      if (c >= fitto + 0.13 * smooth(0.05, 0.4, den)) { // dove non cresce un albero: a volte un cespuglio che buca la neve, un ceppo, un tronco caduto
        const k = caso(cx + 7, cz + 77), macchia = smooth(0.56, 0.76, rumore(x / 24 + 70, z / 24)) * (1 - 0.6 * den)
        if (k < 0.34 * macchia && p.margine < -6) cespi.push(x, M.quotaNeve(x, z, p.margine) - 0.1, z, 0.7 + 1.1 * c2, c2 * 40, 0.85 + 0.3 * caso(cx, cz + 5), 0, 0)
        else if (k > 0.965 && den > 0.25 && p.margine < -7) { const lungo = k > 0.988, s = lungo ? 0.8 + 0.35 * c2 : 0.45 + 0.35 * c2, g = Math.atan2(M.grezza(x + 2, z) - M.grezza(x - 2, z), M.grezza(x, z + 2) - M.grezza(x, z - 2)); legna.push(x, M.quotaNeve(x, z, p.margine) + 0.02, z, s, lungo ? g + 0.35 * (c2 - 0.5) : c2 * 6, lungo ? 8 : 7, (M.grezza(x + 1.5, z) - M.grezza(x - 1.5, z)) / 3, (M.grezza(x, z + 1.5) - M.grezza(x, z - 1.5)) / 3) } // i tronchi si fermano di traverso al pendio
        continue
      }
      const gx = (M.grezza(x + 3, z) - h) / 3, gz = (M.grezza(x, z + 3) - h) / 3; if (Math.hypot(gx, gz) > 1.2) continue // sulle pareti non cresce
      if (c >= fitto) giovani.push(x, M.quotaNeve(x, z, p.margine) - 0.25, z, 1.1 + 2.6 * c2 * c2, caso(cx + 5, cz + 5) * 6.283, (0.78 + 0.36 * caso(cx + 2, cz + 9)) * 1.05, gx, gz) // ai margini e nei varchi i piccoli
    }
    // gli alberi grandi, uno per uno dove stanno
    const lista = [...M.alberiRilevati?.(x0 - 8, z0 - 8, TASS + 16) ?? []]; yield; const spoglia = sfronda(lista.filter((a) => a[3] !== 5).map(([x, z, h]) => [x, z, h])); yield
    let n = 0; const giu = (x, z) => M.impianti.some((q) => lungoFune(q, x, z) < 6 || Math.hypot(x - q.valle[0], z - q.valle[1]) < 26 || Math.hypot(x - q.monte[0], z - q.monte[1]) < 22) || M.M.rifugi.some((r) => Math.abs(x - r.p[0]) < 24 && Math.abs(z - r.p[1]) < 24)
    for (const [x, z, rilevato, specie] of lista) {
      if (x < x0 || z < z0 || x >= x0 + TASS || z >= z0 + TASS) continue
      if (++n % 24 === 0) yield
      M.piste.vicina(x, z, p); if (p.margine > -1.5 || giu(x, z) || M.paese?.occupato(x, z) || sottoTorre(x, z) || vieta(x, z) || M.battuto?.(x, z) > 0.1 || (Math.abs(x - M.paesaggio.centro[0]) < 110 && M.paesaggio.riva(x, z) < 6)) continue
      const h = M.grezza(x, z), gx = (M.grezza(x + 3, z) - h) / 3, gz = (M.grezza(x, z + 3) - h) / 3; if (Math.hypot(gx, gz) > 1.5) continue
      const cx = Math.round(x * 8), cz = Math.round(z * 8), tinta = 0.78 + 0.36 * caso(cx + 2, cz + 9)
      // la specie la dicono la foto all'infrarosso e la carta dei boschi (strumenti/specie-laser.py): 0 abete, 1 larice, 2 cirmolo, 3 latifoglia, 4 secco, 5 cespuglio d'ontano
      const s2 = caso(cx + 61, cz + 29)
      if (specie === 5) { cespi.push(x, M.quotaNeve(x, z, p.margine) - 0.1, z, Math.min(2, 0.5 + rilevato * 0.25), s2 * 40, tinta, 0, 0); continue }
      const tipo = specie === 2 ? 4 : specie === 3 && this.ciSta(x, z, Math.min(27, rilevato)) ? LATIFOGLIA : specie ? 3 : s2 < 0.5 ? 0 : s2 < 0.77 ? 1 : 2, colore = tintaBosco(specie, tinta)
      out.push(x, M.quotaNeve(x, z, p.margine) - 0.25, z, Math.min(27, rilevato), caso(cx + 5, cz + 5) * 6.283); tipi.push(tipo, colore, unisci(gx, spoglia(x, z, Math.min(27, rilevato)) * (tipo === 4 ? 0.75 : tipo === LATIFOGLIA ? 0.45 : 1) * smooth(-3, -10, p.margine) * (0.8 + 0.35 * s2)), gz) // al bordo della pista le chiome restano intere
    }
    // in paese, gli alberi dove stanno davvero (src/alberi-paese.js)
    for (const [x, z, tipo, alto] of alberiVeri(x0, z0, TASS)) {
      M.piste.vicina(x, z, p); if (p.margine > -4 || !M.paese?.perPiante(x, z) || M.coperto(x, z) > 0.45 || M.impianti.some((q) => Math.hypot(x - q.valle[0], z - q.valle[1]) < 26 || lungoFune(q, x, z) < 7) || vieta(x, z)) continue
      const h = M.grezza(x, z); out.push(x, M.quotaNeve(x, z, p.margine) - 0.25, z, alto, caso(x, z) * 6.283); tipi.push(tipo === 3 && this.ciSta(x, z, alto) ? LATIFOGLIA : tipo /* sulle rive e nelle siepi sono ontani e aceri */, 0.78 + 0.36 * caso(z, x), (M.grezza(x + 3, z) - h) / 3, (M.grezza(x, z + 3) - h) / 3)
    }
    this.foreste.set(k, new Float32Array(out)); this.piante.set(k, { tipi: new Float32Array(tipi), giovani: new Float32Array(giovani), cespi: new Float32Array(cespi), legna: new Float32Array(legna), zolle: new Float32Array(zolle) })
  }

  /** Una chioma larga sta qui senza entrare in una casa o nelle funi? Se no resta il larice, che è stretto. */
  ciSta(x, z, h) {
    const M = this.M, r = 0.36 * h; if (M.impianti.some((q) => lungoFune(q, x, z) < r + 3)) return false
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, u = x + Math.cos(a) * r, v = z + Math.sin(a) * r; if (M.paese?.occupato?.(u, v) && M.coperto(u, v) > 0.45) return false }
    return !M.M.rifugi.some((q) => Math.abs(x - q.p[0]) < 24 + r && Math.abs(z - q.p[1]) < 24 + r)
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
    M.piste.vicina(x, z, p); if (p.margine > -8 || M.battuto?.(x, z) > 0.1 || M.paese?.occupato(x, z) || M.celleStrada?.has(Math.floor(x / 4) * 8192 + Math.floor(z / 4)) || M.paesaggio.riva(x, z) < 9) return null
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
        dati.push(f[k], f[k + 1], f[k + 2], f[k + 3]); specie.push(P.tipi[n] + (P.tipi[n] === LATIFOGLIA ? qualeScheletro(f[k], f[k + 2]) : 0) /* le foto degli altri due scheletri stanno in fondo */, P.tipi[n + 1], stazza(P.tipi[n], f[k], f[k + 2]), unisci(f[k + 4], nudo(P.tipi[n + 2]))); y0 = Math.min(y0, f[k + 1]); y1 = Math.max(y1, f[k + 1] + f[k + 3])
      }
    }
    if (!dati.length) return null
    const g = new THREE.InstancedBufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, -0.5, 1, 0, 0.5, 1, 0], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 1, 1], 2)); g.setIndex([0, 1, 2, 2, 1, 3])
    g.setAttribute('albero', new THREE.InstancedBufferAttribute(new Float32Array(dati), 4)); g.setAttribute('specie', new THREE.InstancedBufferAttribute(new Float32Array(specie), 4)); g.instanceCount = dati.length / 4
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
    const M = this.M, R = MEDIO[1] * 1.12 + 14, m = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s = new THREE.Vector3(), su = new THREE.Vector3(0, 1, 0)
    let [buf, n] = this.vicini; n = 0
    const nn = new THREE.Vector3(), Q = new THREE.Quaternion(), metti = (f, k, tipo, tinta, gx, gz) => {
      const d = Math.hypot(f[k] - x, f[k + 2] - z); if (d > R) return
      if ((n + 1) * 24 > buf.length) { const nuovo = new Float32Array(Math.max(24 * 2048, buf.length * 2)); nuovo.set(buf); buf = nuovo }
      const h = f[k + 3], largo = h * stazza(tipo, f[k], f[k + 2])
      m.compose(v.set(f[k], f[k + 1], f[k + 2]), q.setFromAxisAngle(su, f[k + 4]), s.set(largo, h, largo)); const o = n++ * 24
      if (tipo === TIPI + 4) m.compose(v, q.premultiply(Q.setFromUnitVectors(su, nn.set(-gx, 1, -gz).normalize())), s.set(h, h, h)) // la zolla sta coricata sul pendio
      buf.set(m.elements, o); buf[o + 16] = tipo; buf[o + 17] = f[k]; buf[o + 18] = f[k + 2]
      buf[o + 19] = tinta * (0.95 + 0.08 * caso(f[k], 3)); buf[o + 20] = tinta; buf[o + 21] = tinta * (0.96 + 0.1 * caso(f[k + 2], 7)); buf[o + 22] = gx; buf[o + 23] = gz + (tipo === LATIFOGLIA ? 8 * (1 + qualeScheletro(f[k], f[k + 2])) : 0) // con la pendenza, quale scheletro: src/latifoglia.js
    }
    for (let j = Math.max(0, Math.floor((z - R - M.min[1]) / TASS)); j <= Math.min(M.nz - 1, Math.floor((z + R - M.min[1]) / TASS)); j++) for (let i = Math.max(0, Math.floor((x - R - M.min[0]) / TASS)); i <= Math.min(M.nx - 1, Math.floor((x + R - M.min[0]) / TASS)); i++) {
      const f = this.foresta(i, j), P = this.piante.get(j * 100 + i)
      for (let k = 0, t = 0; k < f.length; k += 5, t += 4) metti(f, k, P.tipi[t], P.tipi[t + 1], P.tipi[t + 2], P.tipi[t + 3])
      for (let k = 0; k < P.giovani.length; k += 8) metti(P.giovani, k, TIPI, P.giovani[k + 5], P.giovani[k + 6], P.giovani[k + 7])
      for (let k = 0; k < P.cespi.length; k += 8) metti(P.cespi, k, TIPI + 1, P.cespi[k + 5], 0, 0)
      for (let k = 0; k < P.legna.length; k += 8) metti(P.legna, k, P.legna[k + 5], 1, P.legna[k + 6], P.legna[k + 7])
      for (let k = 0; k < P.zolle.length; k += 8) metti(P.zolle, k, TIPI + 4, P.zolle[k + 5], P.zolle[k + 6], P.zolle[k + 7])
    }
    const qui = {}; M.piste?.vicina(x, z, qui); let folto = 0; for (let i = 0; i < n; i++) { const o = i * 24, d = Math.hypot(buf[o + 17] - x, buf[o + 18] - z); if (d < 24 && buf[o + 16] < TIPI) folto += nudo(buf[o + 22]) * (1 - d / 24) } this.folto = smooth(4, 16, folto) * smooth(-3, -12, qui.margine ?? -99) // quanto si è dentro il bosco: dalla pista l'aria resta quella di sempre
    this.vicini = this.carico.raccolti([buf, n]); this.centro.set(x, 0, z); this.taglio.x = 1e9
  }

  /** Mette negli stampi gli alberi che si vedono da qui; quelli vicinissimi tutti, per le ombre. */
  smista(x, z, fx, fz, mezzo) {
    const [buf, n] = this.vicini, stampi = [...this.modelli, ...this.leggeri, ...this.sotto, ...this.ricchi], quanti = new Array(stampi.length).fill(0), cos = Math.cos(mezzo), C = this.carico.riparti() ? this.carico : null
    const metti = (s, o) => {
      const st = stampi[s], i = quanti[s]; if (i >= st.instanceMatrix.count) return
      st.instanceMatrix.array.set(buf.subarray(o, o + 16), i * 16); st.instanceColor.array.set(buf.subarray(o + 19, o + 22), i * 3); const g = st.geometry.attributes.pendio; if (g) { g.array[i * 2] = buf[o + 22]; g.array[i * 2 + 1] = buf[o + 23] } if (C) C.posto(o / 24, s, i); quanti[s]++
    }
    const daMedi = arrivaMedi()[0] - 4, finVicini = vannoVicini()[1] + 4, mezzi = [], presso = [], bassi = [] // gli alberi vicini, dal più vicino: quello che sta dietro resta coperto e non si colora
    for (let k = 0; k < n; k++) {
      const o = k * 24, tipo = buf[o + 16], dx = buf[o + 17] - x, dz = buf[o + 18] - z, d = Math.hypot(dx, dz)
      const visto = mezzo >= 3 || dx * fx + dz * fz > d * cos - 11
      if (tipo === TIPI && visto && d * sfasa(buf[o + 17], buf[o + 18]) < ADDOSSO_A[1] + 3.5) metti(TIPI * 2 + this.sotto.length + tipo, o)
      if (tipo >= TIPI) { if (d < Math.min(30, SOTTOBOSCO[1]) || (d < SOTTOBOSCO[1] + 4 && visto)) bassi.push([o, tipo, visto]); continue }
      const u = d * sfasa(buf[o + 17], buf[o + 18]) // la distanza che conta per lui
      if (u < finVicini) presso.push([d, o, tipo, visto, u])
      if (u > daMedi && u < MEDIO[1] + 4 && (visto || d < 42)) mezzi.push([d, o, tipo, visto])
    }
    mezzi.sort((a, b) => a[0] - b[0]); presso.sort((a, b) => a[0] - b[0])
    for (const davanti of [true, false]) { // prima quelli nel campo visivo; quelli alle spalle fanno solo ombra (src/alle-spalle.js)
      for (const [o, tipo, visto] of bassi) if (visto === davanti) metti(TIPI + tipo, o)
      for (const [, o, tipo, visto] of mezzi) if (visto === davanti) metti(TIPI + tipo, o)
      for (const [, o, tipo, visto, u] of presso) if (visto === davanti) { if (u < ADDOSSO_A[1] + 3.5 && visto) metti(TIPI * 2 + this.sotto.length + tipo, o); metti(tipo, o) }
      if (davanti) stampi.forEach((st, s) => { st.userData.davanti = quanti[s] })
    }
    stampi.forEach((st, s) => {
      st.count = quanti[s]; st.visible = quanti[s] > 0
      for (const a of [st.instanceMatrix, st.instanceColor, st.geometry.attributes.pendio]) { if (!a) continue; a.clearUpdateRanges(); a.addUpdateRange(0, quanti[s] * a.itemSize); a.needsUpdate = true }
    })
  }

  /** Tutto quello che si vede da (x, z), subito. */
  prepara(x, z) { this.servono(x, z, true); this.raccogli(x, z); this.smista(x, z, 0, -1, 9); this.messo = new THREE.Vector3(x, 0, z) }

  /** Chi scia sta in (x, y, z): se finisce fra i rami, l'albero trema e lascia cadere la sua neve. */
  tocca(x, y, z, t) { return this.carico.tocca(x, y, z, t) }
  /** I ciuffi e i sassi che bucano la neve, dove passa qualcuno, finiscono sotto quella smossa e ci restano. */
  schiaccia(x, z, r) {
    const [buf, n] = this.vicini; let fatti = 0
    for (let k = 0; k < n; k++) { const o = k * 24; if (buf[o + 16] !== TIPI + 4 || Math.hypot(buf[o + 17] - x, buf[o + 18] - z) > r || buf[o + 13] < -9e3) continue; buf[o + 13] = -1e4; fatti++ }
    if (!fatti) return; this.taglio.x = 1e9; const P = this.piante.get(Math.floor((z - this.M.min[1]) / TASS) * 100 + Math.floor((x - this.M.min[0]) / TASS))
    for (let k = 0; P && k < P.zolle.length; k += 8) if (Math.hypot(P.zolle[k] - x, P.zolle[k + 2] - z) <= r) P.zolle[k + 1] = -1e4
  }
  /** Un colpo nella neve (atterraggio, valanga) in (x, y, z): gli alberi entro `raggio` metri tremano e si scaricano. fx: effetti.js, per le zolle. */
  scrolla(x, y, z, raggio, forza, fx = null, quanti = 3) { return this.carico.scuoti(x, y, z, raggio, 900 * forza * forza, quanti) }

  /** Le latifoglie che coprono la vista: se un ramo grosso o il fusto passa davanti all'obiettivo, o fra l'obiettivo e chi scia, l'albero si dirada tutto intero, piano. */
  dirada(camera, dt) {
    const [b, n] = this.vicini, U = ARIA_BOSCO.uDirada.value, O = camera.position, C = ARIA_BOSCO.uChi.value, visti = this.diradati ??= new Map(), l = Math.hypot(C.x - O.x, C.y - O.y, C.z - O.z), segue = C.w > 0 && ARIA_BOSCO.uAlVolante.value < 0.5 && l > 1.5 && l < 16
    const fx = segue ? (C.x - O.x) * 0.9 : 0, fy = segue ? (C.y - O.y) * 0.9 : 0, fz = segue ? (C.z - O.z) * 0.9 : 0, P = this.puntoA ??= [0, 0, 0], Q = this.puntoB ??= [0, 0, 0]; for (const q of visti.values()) q.vuole = 1
    for (let i = 0; i < n; i++) { const o = i * 24; if (b[o + 16] !== LATIFOGLIA || b[o + 13] < -9e3 || b[o + 5] < 0.5 * Math.hypot(b[o + 4], b[o + 5], b[o + 6])) continue; const x = b[o + 17], z = b[o + 18], h = b[o + 5], R = h * 0.45 + 2, t = Math.max(0, Math.min(1, ((x - O.x) * fx + (z - O.z) * fz) / (fx * fx + fz * fz || 1))); if (Math.hypot(x - O.x - fx * t, z - O.z - fz * t) > R) continue
      let vista = 1; const porta = (p, su) => { for (let k = 0; k < 3; k++) su[k] = b[o + k] * p[0] + b[o + 4 + k] * p[1] + b[o + 8 + k] * p[2] + b[o + 12 + k] }
      for (const [A, B, r] of legno(Math.max(0, Math.floor((b[o + 23] + 4) / 8) - 1))) { porta(A, P); porta(B, Q); const g = r * h, d = fraTratti(P, Q, O.x, O.y, O.z, 0, 0, 0) - g; vista = Math.min(vista, passaggio(0.45, 1.15, d)); if (segue && vista > 0) vista = Math.min(vista, passaggio(0.25, 0.8, fraTratti(P, Q, O.x, O.y, O.z, fx, fy, fz) - g)) }
      const k = `${x},${z}`, q = visti.get(k); if (q) q.vuole = vista; else if (vista < 1) visti.set(k, { x, z, vuole: vista, q: dt === null ? vista : 1 }) }
    let k = 0; for (const [c, q] of visti) { q.q = dt === null ? q.vuole : q.q + Math.max(-dt * 6, Math.min(dt * 3, q.vuole - q.q)); if (q.q > 0.999 && q.vuole > 0.999) { visti.delete(c); continue } if (k < 4) U[k++].set(q.x, q.z, q.q, 0) } while (k < 4) U[k++].set(0, -1e4, 1, 0)
  }

  /** A ogni fotogramma: un pezzo di bosco nuovo se serve, e si rismista quando chi guarda si sposta o si gira. */
  aggiorna(camera, t) {
    const { x, z } = camera.position; this.occhio = camera
    // In terrazza il confronto Ultra 63 non giustifica i due controlli
    // extra su alberi e neve. Usa la distanza già calcolata dalla folla.
    this.festaVicina = this.M.persone?.gruppi?.some(festaNelCampo) ?? false
    if (t !== undefined) { ARIA_BOSCO.uTempo.value = t; this.cascata.passo(t, camera, this.vicini); this.carico.camera = camera; this.carico.passo(t) }
    if (!this.messo || Math.hypot(x - this.messo.x, z - this.messo.z) > 60) { this.servono(x, z); (this.messo ??= new THREE.Vector3()).set(x, 0, z) }
    this.inCoda(); const B = LUCE_.uPiani.value; B.x += ((this.folto ?? 0) - B.x) * 0.04; if (B.x < 0.005) B.x = 0
    const nuovo = Math.hypot(x - this.centro.x, z - this.centro.z) > 9
    if (nuovo) this.raccogli(x, z)
    this.dirada(camera, t === undefined ? null : Math.min(0.1, Math.max(0, t - (this.tDirada ?? t)))); this.tDirada = t
    const e = camera.matrixWorld.elements, L = Math.hypot(e[8], e[10]), fx = L ? -e[8] / L : 0, fz = L ? -e[10] / L : -1, angolo = Math.atan2(fz, fx), T = this.taglio
    // mezzo campo visivo in orizzontale, con un buon margine per le curve; guardando in giù si tiene tutto
    const mezzo = Math.abs(e[9]) > 0.6 ? 9 : Math.atan(Math.tan(camera.fov * Math.PI / 360) * camera.aspect) + 0.3
    if (!nuovo && Math.hypot(x - T.x, z - T.z) < 3 && Math.abs(Math.atan2(Math.sin(angolo - T.a), Math.cos(angolo - T.a))) < 0.09 && Math.abs(mezzo - T.m) < 0.05) return
    T.x = x; T.z = z; T.a = angolo; T.m = mezzo
    for (const o of this.lontani.values()) if (o) { const c = o.geometry.boundingSphere.center; o.renderOrder = Math.hypot(c.x - x, c.z - z) * 1e-5 - 0.4 } // prima i vicini: quello che coprono non si colora
    this.smista(x, z, fx, fz, mezzo)
  }
}

/** Ogni tanto un ramo carico si scarica: una tendina di neve che scende e si disfa, vicino a chi scia. Una chiamata di disegno, solo mentre cade. */
export class Cascata {
  constructor(scena) {
    const n = 240, dove = new Float32Array(n * 3), dati = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) { const a = caso(i, 1) * 6.283, r = Math.sqrt(caso(i, 2)); dove.set([Math.cos(a) * r, caso(i, 3), Math.sin(a) * r], i * 3); dati.set([caso(i, 4), i % 3 ? 0.12 + 0.3 * caso(i, 5) ** 2 : 0.35 + 0.4 * caso(i, 5), i % 3 ? 0 : 1], i * 3) }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(dove, 3)); g.setAttribute('dati', new THREE.BufferAttribute(dati, 3))
    this.u = { uDa: { value: new THREE.Vector4(0, 0, 0, 1) }, uEta: { value: 9 }, uPunto: { value: 600 } }
    // la polvere parte a strascico e a fiocchi sfrangiati: un velo lungo, non una palla
    this.o = new THREE.Points(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: this.u,
      vertexShader: `attribute vec3 dati; uniform vec4 uDa; uniform float uEta,uPunto; varying float vA; varying vec2 vS;
        void main(){ float polvere=dati.z, ritardo=dati.x*mix(.55,1.1,polvere), t=max(0.,uEta-ritardo); vS=dati.xy*17.; vec3 p=uDa.xyz+position*vec3(uDa.w,.5,uDa.w);
          float giu=mix(4.4*t*t/(1.+.42*t), 1.5*t*t/(1.+.9*t), polvere); p.y-=giu; p.xz+=vec2(.8,-.6)*t*mix(.12,.75,polvere)+position.xz*t*mix(.1,.5,polvere);
          vA=smoothstep(0.,.08,uEta-ritardo)*(1.-smoothstep(mix(1.2,1.6,polvere),mix(1.7,2.5,polvere),t))*mix(.95,.17,polvere);
          vec4 m=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m; gl_PointSize=min(160.,uPunto*dati.y*mix(.16,.62*(1.+t*.6),polvere)/max(.5,-m.z)); if(vA<=.001) gl_Position=vec4(2.,2.,2.,1.); }`,
      fragmentShader: `${GLSL_ARIA} varying float vA; varying vec2 vS; void main(){ vec2 q=gl_PointCoord-.5; float a=atan(q.y,q.x), d=length(q)*2.*(1.+.22*sin(a*2.+vS.x)+.16*sin(a*3.-vS.y)+.10*sin(a*7.+vS.x*2.)), c=cos(vS.x*9.), s=sin(vS.x*9.); q=mat2(c,s,-s,c)*q; q+=.05*sin(q.yx*13.+vS); float g=.8+.2*sin(q.x*(9.+vS.y*.5)+vS.y)*sin(q.y*11.+vS.x); gl_FragColor=vec4(ariaNeve(vec3(.87,.91,.97)),vA*smoothstep(1.,.15,d)*g); }`, // di sera e di notte si spegne con la neve a terra
    }))
    this.o.frustumCulled = false; this.o.visible = false; this.o.renderOrder = 4; scena.add(this.o); this.da = -9; this.poi = 6
  }
  passo(t, camera, [buf, n]) {
    if (t < this.da) { this.da = -9; this.poi = t + 4 }
    const eta = t - this.da; this.u.uEta.value = eta; this.o.visible = eta < 3.7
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
