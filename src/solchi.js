// La neve spostata davvero: dietro chi scia resta un canale con il fondo, le pareti e gli orli alzati, fatto della stessa neve del pendio.
// Il pendio però è un telo intero, e un canale scavato starebbe sotto. Il buco si apre con l'ordine dei disegni, senza toccare la neve:
// prima il canale, poi chi scia, poi un coperchio che non si vede ma occupa il posto (scrive solo la profondità) appena sopra la neve;
// quando arriva il pendio, sotto il coperchio non passa, e resta quello che c'era: il fondo. Le tracce dipinte (tracce.js) stanno sotto e
// ricompaiono da sole quando il canale vecchio finisce.
import * as THREE from 'three'
import { limita } from './corpo.js'
import { sottopelle } from './neve-mossa.js'

export const C = 24 // punti di una sezione
const M = C / 2, L = 4, PASSO = 0.16, DAVANTI = 5, PEZZO = 24 // del coperchio, metri fra due sezioni, sezioni vive davanti ai piedi, sezioni per pezzo di memoria
const CIGLIO = 5, FONDO = 9 // di qua dal ciglio è orlo, di là parete; dal fondo in poi è la neve rimasta fra gli sci
const GRANA = [[0, 0.4, 0.8, 1, 1, 1, 1, 0.95, 0.6, 0.4, 0.85, 0.9], [0, 0.9, 1, 1, 1, 1, 0.8, 0.5, 0.2, 0.3, 0.9, 0.2]] // quanto la neve è a grumi, punto per punto: nella farina, sul battuto (aperto.js, sciolta_)
const PENDIO = [1, 0.75, 0.42, 0.22, 0.08] // la falda dell'orlo prende la luce del pendio e ci si perde dentro: niente bordo ritagliato
const ORDINE = -30 // il canale; chi scia −29, il coperchio −28
const liscio = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const caso = (a, b) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n) }
/** Rumore morbido lungo il canale, −1 … 1. */
const grumo = (x, z) => { const i = Math.floor(x), j = Math.floor(z), a = x - i, b = z - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b); return (caso(i, j) * (1 - u) + caso(i + 1, j) * u) * (1 - v) + (caso(i, j + 1) * (1 - u) + caso(i + 1, j + 1) * u) * v }
/** Le zolle, 0 … 1: ferme nel mondo, non scorrono con chi scia. */
const zolle = (x, z) => 0.62 * grumo(x * 2.9, z * 2.9) + 0.38 * grumo(z * 6.1 + 9, x * 6.1)
const onda = (s, seme) => { const i = Math.floor(s), t = s - i, u = t * t * (3 - 2 * t); return (caso(i, seme) * (1 - u) + caso(i + 1, seme) * u) * 2 - 1 }

/** Chi scia si disegna subito dopo il canale: così le gambe dentro il buco si vedono. Da richiamare quando arrivano pezzi nuovi. */
export const primaDelCoperchio = (gruppo) => gruppo.traverse((o) => { if (o.isMesh && !o.material?.transparent && o.renderOrder === 0) o.renderOrder = ORDINE + 1 })

export class Solchi {
  /** quota(x, z): la neve com'è disegnata (tracce.js); margine(x, z): quanto sei dentro la pista. */
  constructor(scena, materia, quota, margine, n = 528) {
    Object.assign(this, { quota, margine, n, usa: n }); this.testa = 0; this.tratto = null; this.s = 0; this.vuoto = true
    const g = this.g = new THREE.BufferGeometry(), c = this.c = new THREE.BufferGeometry()
    const attr = (geo, nome, quanti) => { const a = new THREE.BufferAttribute(new Float32Array(quanti * 3), 3); a.setUsage(THREE.DynamicDrawUsage); geo.setAttribute(nome, a); return a }
    this.P = attr(g, 'position', n * C); this.N = attr(g, 'normal', n * C); this.D = attr(g, 'dati', n * C); this.K = attr(c, 'position', n * L)
    for (let i = 1; i < this.N.array.length; i += 3) this.N.array[i] = 1
    this.indici()
    this.m = new THREE.Mesh(g, materia); this.m.receiveShadow = this.m.castShadow = true; this.m.renderOrder = ORDINE
    const invisibile = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }); invisibile.userData.insieme = [0, 0]
    this.k = new THREE.Mesh(c, invisibile); this.k.renderOrder = ORDINE + 2; sottopelle(this.k, c) // di striscio, oltre un dosso, il coperchio sporge: sotto ci vuole neve, non il vuoto
    for (const o of [this.m, this.k]) { o.frustumCulled = false; o.visible = false; o.matrixAutoUpdate = false; o.userData.senzaPiede = true; scena.add(o) }
    this.q = new Float32Array(C); this.h = new Float32Array(C); this.scesa = 0; this.visto = new Float32Array(n); this.portata = new Uint8Array(n); this.giro = 0 // quanta neve era già caduta quando si è scavato lì
  }

  /** L'anello: l'ultima sezione si lega alla prima. */
  indici() {
    const g = [], c = [], n = this.usa
    for (let k = 0; k < n; k++) { const q = (k + 1) % n, i = k * L, l = q * L; c.push(i, i + 1, l, l, i + 1, l + 1, i + 2, i + 3, l + 2, l + 2, i + 3, l + 3); for (let j = 0; j < C - 1; j++) { const a = k * C + j, b = q * C + j; g.push(a, a + 1, b, b, a + 1, b + 1) } }
    this.g.setIndex(g); this.c.setIndex(c)
  }
  /** Mentre nevica il canale si riempie: due sezioni per fotogramma, un giro ogni pochi secondi. scesa: src/nevicata.js. */
  riempi(scesa) {
    this.scesa = scesa; if (this.vuoto || this.fine) return
    const P = this.P.array, D = this.D.array
    for (let g = 0; g < 2; g++) {
      const k = this.giro = (this.giro + 1) % this.usa, dietro = (this.testa - k + this.usa) % this.usa, da = scesa - this.visto[k]; if (dietro < 18 || dietro > this.usa - DAVANTI - 4 || da < 0.004 || this.portata[k]) continue // quello vivo no
      const a = k * C * 3, b = a + (C - 1) * 3; this.visto[k] = scesa; if (Math.hypot(P[a] - P[b], P[a + 2] - P[b + 2]) < 0.05) continue // i punti che chiudono
      const resta = Math.exp(-da / 0.22)
      for (let i = 0; i < C; i++) { const q = a + i * 3, y = this.quota(P[q], P[q + 2]), h = P[q + 1] - y; if (h < -1.2) break; P[q + 1] = y + h * resta; D[q + 2] *= resta }
      this.normali(k, 1); this.manda(k, 1)
    }
  }
  /** Quanta neve riportata c'è sul terreno (i dossi di colletti.js, i cumuli): `sopra` la mette effetti.js. Le pareti del canale arrivano fin lassù, il fondo resta dov'è. */
  in_piu(x, z) { return this.sopra ? Math.max(0, this.sopra(x, z)) : 0 }
  /** Da adesso quello che esce dall'anello non si perde: lo tiene memoria-neve.js. */
  ricorda(Memoria) {
    const M = this.memoria = new Memoria({ quale: 'canale', pelle: [1], lungo: PEZZO, giunta: 1, margine: 38, quota: this.quota, maglie: [this.m, this.k], attributi: [[this.P, C * 3, 0, 'position'], [this.N, C * 3, 0, 'normal'], [this.D, C * 3, 0, 'dati'], [this.K, L * 3, 1, 'position']],
      indici: [(k, g) => { for (let j = 0; j < C - 1; j++) { const a = k * C + j, b = a + C; g.push(a, a + 1, b, b, a + 1, b + 1) } }, (k, c) => { const i = k * L, l = i + L; c.push(i, i + 1, l, l, i + 1, l + 1, i + 2, i + 3, l + 2, l + 2, i + 3, l + 3) }] })
    M.chiudi = ([P, , D, K], capi) => { for (const [k, v] of [[1, 0], [2, PEZZO]]) if (capi & k) { // la sezione in cima si raccoglie in un punto a filo di neve
      const a = v * C * 3, b = a + (C - 1) * 3, x = (P[a] + P[b]) / 2, z = (P[a + 2] + P[b + 2]) / 2, y = this.quota(x, z) + this.in_piu(x, z) - 0.05
      for (let i = 0; i < C; i++) { P[a + i * 3] = x; P[a + i * 3 + 1] = y; P[a + i * 3 + 2] = z; D[a + i * 3 + 1] = 6 } for (let i = 0; i < L; i++) { const q = (v * L + i) * 3; K[q] = x; K[q + 1] = y; K[q + 2] = z } } }
    M.riempi = (q, A, resta) => { if (q === 0) for (let i = 0; i < A.length; i += 3) { const y = this.quota(A[i], A[i + 2]), h = A[i + 1] - y; if (h > -1.2 && !(this.in_piu(A[i], A[i + 2]) > 0.01)) A[i + 1] = y + h * resta } else if (q === 2) for (let i = 2; i < A.length; i += 3) A[i] *= resta }
  }
  /** Quante sezioni restano, secondo il livello di qualità. */
  lunga(n) { n = Math.min(this.n, n | 0); if (this.memoria) n -= n % PEZZO; if (n === this.usa) return; if (!this.vuoto) this.memoria?.salvaTutto(this.usa, this.visto); this.svuota(); this.usa = n; this.indici() }
  svuota() { this.fine = null; this.P.array.fill(0); this.K.array.fill(0); this.manda(0, this.n, this.n); this.testa = 0; this.tratto = null; this.vuoto = true; this.m.visible = this.k.visible = false }
  /** Gli sci si staccano dalla neve: il canale finisce lì, con la sua parete davanti. */
  azzera(aperta = false) {
    if (this.tratto && aperta) { // qui comincia un'altra buca: il canale finisce appena prima, con una paretina sua (i due posti prima della coda restano com'erano)
      const o = this.testa, e = (o - 1 + this.usa) % this.usa; this.fine = { o: e, resta: 60 }; this.tappa(e); for (let i = 1; i <= DAVANTI; i++) this.schiaccia(this.dopo(i), o)
      this.manda(e, DAVANTI + 2); this.testa = this.dopo(3); this.tratto = null }
    if (this.tratto) { const v = this.tratto.vivo // sul battuto finisce com'è nato, a punta
      if (v?.stretto > 0.5) { for (let i = 0; i < DAVANTI; i++) { const a = v.lungo * i / (DAVANTI - 1), z = 1 - 0.24 * i; this.sezione(this.dopo(i), { ...v, x: v.x + v.dx * a, z: v.z + v.dz * a, punta: z, falda: z }, 1 - 0.12 * i, 0) } this.normali(this.dopo(0), DAVANTI + 1); this.manda(this.dopo(0), DAVANTI + 1) }
      this.fine = { o: this.dopo(DAVANTI - 1), resta: 60 }; this.testa = (this.testa + DAVANTI + 2) % this.usa; this.tratto = null } }

  /**
   * Va avanti con chi scia. o: { x, z, dx, dz (dove si va), prof (metri), mezzo (dal centro a ogni sci), largo (mezza larghezza di uno sci),
   * orlo (metri dell'orlo), fuori (−1 … 1: da che parte la neve va di più), rotta (0 liscia … 1 a zolle), mucchio (metri di neve spinta davanti), davanti (metri fino alla punta) }
   */
  segui(o) {
    let T = this.tratto; if (o.prof < (T ? 0.006 : 0.015) && !(o.mucchio > 0.03)) return this.azzera()
    if (T && Math.hypot(o.x - T.o.x, o.z - T.o.z) > 3) { this.azzera(); T = null }
    if (this.vuoto) { this.vuoto = false; this.m.visible = this.k.visible = true } // i programmi sono già pronti: scena.js li prepara anche per le cose nascoste
    this.memoria?.salva(this.testa, this.usa, this.visto); const prima = this.testa
    if (!T) { T = this.tratto = { o: { ...o }, da: this.testa }; const D = o.davanti ?? 0.9
      if (o.aperto) { const q = { ...o, x: o.x - o.dx * 0.35, z: o.z - o.dz * 0.35 }; q.falda = 0; T.nasce = 0; this.apre(q) } else { // si esce da un'altra buca
      this.chiusa(this.testa, o, -D - 0.12); this.testa = this.dopo(1)
      if (o.stretto > 0.5) { // sul battuto il segno della lamina nasce a punta: largo da subito copriva di netto la traccia dipinta (tracce.js), e dietro gli sci restava un gradino
        for (let i = 0; i < 6; i++) { this.s += PASSO; this.sezione(this.testa, { ...o, x: o.x - o.dx * (1 - i / 6) * D, z: o.z - o.dz * (1 - i / 6) * D, punta: 0.04 + 0.16 * i, falda: 0.04 + 0.16 * i }, 0.5 + 0.1 * i, 0); this.testa = this.dopo(1) }
      } else // si comincia con una parete: la neve era intera fino a qui
      for (const [a, k] of [[1, 0], [0.86, 0.7], [0.5, 1]]) { this.s += PASSO; this.sezione(this.testa, { ...o, x: o.x - o.dx * a * D, z: o.z - o.dz * a * D }, k, 0); this.testa = this.dopo(1) } } }
    const u = T.o, d = Math.hypot(o.x - u.x, o.z - u.z), quante = Math.floor(d / PASSO)
    for (let i = 1; i <= Math.min(quante, 18); i++) {
      const f = i / Math.max(1, Math.min(quante, 18)) * (quante * PASSO / d), q = {}; for (const c in o) q[c] = u[c] + (o[c] - u[c]) * f; if (T.nasce < 1) q.falda = T.nasce = Math.min(1, T.nasce + 0.14) // nato in una buca: l'orlo cresce un po' per volta, senza lembi quadrati
      this.s += PASSO; this.sezione(this.testa, q, 1, 0); this.testa = this.dopo(1)
    }
    if (quante) T.o = { ...o, x: u.x + (o.x - u.x) * (quante * PASSO / d), z: u.z + (o.z - u.z) * (quante * PASSO / d) }
    // la parte viva: dai piedi alla punta, rifatta a ogni fotogramma
    const D = o.davanti ?? 0.9, m = o.mucchio ?? 0, passo = this.s + Math.hypot(o.x - T.o.x, o.z - T.o.z), vivo = { ...o, viva: true, falda: T.nasce ?? 1 }; T.vivo = { ...o, lungo: D, viva: false }; for (let i = 0; i < DAVANTI; i++) { const a = D * [0, 0.4, 0.72, 0.9, 1][i], k = [1, 1, 0.9, 0.66, 0][i]; this.sezione(this.dopo(i), { ...vivo, s: passo + a, x: o.x + o.dx * a, z: o.z + o.dz * a, orlo: o.orlo * (1 - (o.molle ?? 0) * [0, 0.2, 0.45, 0.7, 1][i]) }, k, (o.mucchio ?? 0) * [0, 0.2, 0.7, 1, 0.8][i]) }
    this.chiusa(this.dopo(DAVANTI), o, D + 0.12 + 1.2 * m)
    const v = this.dopo(DAVANTI + 1), e = this.dopo(DAVANTI + 2); this.schiaccia(v, e) // il posto vuoto fra la testa e la coda
    const primo = (prima - 1 + this.usa) % this.usa, quanti = Math.min(this.usa, (this.testa - prima + this.usa) % this.usa + DAVANTI + 4); this.normali(primo, quanti); this.manda(primo, quanti)
  }
  dopo(i) { return (this.testa + i) % this.usa }

  /**
   * Una sezione al posto k. forza: quanto è fonda rispetto al dovuto (0 = il ciglio della parete che chiude il canale, tutta a filo di neve); su: neve ammucchiata sopra.
   * Da fuori verso il centro: piede dell'orlo, fianco, cresta, ciglio, parete, fondo sotto lo sci, fondo in mezzo, e la neve rimasta fra gli sci (due punti).
   * Se fra gli sci la neve è intera i solchi sono due, ognuno col suo coperchio, e in mezzo si vede la pista com'era; se è fonda diventano uno solo.
   */
  sezione(k, o, forza, monte) {
    this.visto[k] = this.scesa
    const px = -o.dz, pz = o.dx, D = o.prof * forza, R = o.rotta, w = o.largo * (0.55 + 0.45 * forza), S = o.mezzo + w, s = (o.s ?? this.s) / PASSO, H = this.h, Q = this.q, P = this.P.array, A = this.D.array, mar = Math.min(4, this.margine(o.x, o.z)) /* come nel terreno: oltre 6 il manto la prende per neve scavata, e la scurisce */
    const dentro = Math.max(0, o.mezzo - w), due = dentro * 1.5 > D + 0.04, filo = Math.min(0.024, 0.007 + D * 0.3), dorso = dentro - D * 0.45 - 0.01 - 0.012 * (o.stretto ?? 0) * grumo(o.x * 9, o.z * 9) // filo: quanto sta sopra la neve il coperchio
    const V = this.v_ ??= [0, 0]; let colmo = 0
    const st = o.stretto ?? 0, falda = o.falda ?? 1; for (let lato = 0; lato < 2; lato++) {
      const v = lato ? 1 : -1, ciglio = this.in_piu(o.x + px * v * (S + 0.06), o.z + pz * v * (S + 0.06)),  gr = onda(s * 0.31, lato + 3), md = onda(s * 0.83, lato + 5), fi = caso(Math.floor(s), lato + 9) * 2 - 1, z = limita(R * (0.4 * gr + 0.34 * md + (0.24 + 0.35 * st) * fi), -0.68, 1), sb = st * 0.016 * (caso(Math.floor(s) * 1.7, lato + 21) * 2 - 1), su = monte * (1 + 0.45 * z) // sb: il ciglio sbocconcellato
      const orlo = 0.16 * ciglio * forza * (1 + z) + Math.max(filo + 0.004, o.orlo * (0.4 + 0.6 * forza) * (1 + 0.9 * v * o.fuori) * (1 + z)), a = (D * (0.5 + 0.35 * z) + 0.008) * (1 - 0.45 * st) + ciglio * forza * (0.42 + 0.3 * z), r = (0.02 + 0.6 * Math.min(0.04, D) + Math.min(0.62, (orlo * 2.1 + su * 1.7) / (1 + 0.8 * z))) * (1 - 0.62 * st) /* sul battuto la lamina alza un filo di briciole, non un argine */, jj = R * D * 0.14
      const f = (o.stretto ? 1.25 : 1.6) * (0.2 + 0.8 * falda) // la falda: larga e bassa nella farina, corta sul battuto
      const lembo = 0.7 + 0.65 * zolle(o.x * 1.2 + lato * 7, o.z * 1.2) // il piede dell'orlo va e viene
      const pos = [S + a + r * f * lembo + r * 0.55, S + a + r * f * lembo, S + a + r * (0.6 * f), S + a + r * 0.6, S + a + r * 0.3, S + a + sb * 0.3, S + a * (0.66 + 0.2 * R * md), S + a * (0.3 + 0.2 * R * gr), S + jj * gr, dentro, due ? dorso : dentro * 0.55, due ? dorso - 0.025 : Math.min(0.02, dentro * 0.2)] // la cresta in mezzo ha la cima tonda
      const punta = due ? o.punta ?? 1 : 1, verso = (p) => o.mezzo + (p - o.mezzo) * punta; if (punta < 1) for (let j = 0; j < M; j++) pos[j] = verso(pos[j]) // si stringe attorno allo sci
      const alt = [-0.05, orlo * 0.1 + su * 0.12, orlo * 0.42 + su * 0.5, orlo * 0.82 + su * 0.85, orlo + su, filo + 0.002 + su * 0.9, -D * 0.34 + su * 0.75, -D * (0.76 + 0.14 * R * md) + su * 0.65, -D + jj * 0.4 * (1 + fi) + su * 0.6, -D + su * 0.6, due ? filo + 0.004 : -D + Math.min(D * 0.66, dentro * 0.66) + su * 0.6, due ? -0.04 : -D + Math.min(D * 0.9, dentro * 1.1) + su * 0.6]
      for (let j = 0; j < M; j++) { const i = lato ? C - 1 - j : j, x = o.x + px * v * pos[j], z = o.z + pz * v * pos[j]; let h = alt[j]
        if (j && !(due && j > FONDO)) { const g = zolle(x, z) - 0.5 // sull'orlo mucchietti e vuoti, sulle pareti neve franata, sul fondo quasi niente
          if (j < CIGLIO && h > 0) h *= falda; h += j < CIGLIO ? (h > 0 ? h : 0) * g * (1.1 + 1.1 * st) * Math.min(1, R * 1.4) : j === CIGLIO ? 0 : j > FONDO ? D * 0.5 * g * R : D * R * g * (j < FONDO - 1 ? 0.62 : 0.16) }
        Q[i] = v * pos[j]; H[i] = forza || j < CIGLIO ? h : filo + 0.006 + su }
      const t = (k * L + (lato ? 2 : 0)) * 3, K = this.K.array, E = [[verso(S + a), alt[CIGLIO] - 0.002], [due ? verso(dorso) : 0, filo + su * 0.9]]; if (lato) E.reverse()
      for (let e = 0; e < 2; e++) { const x = o.x + px * v * E[e][0], z = o.z + pz * v * E[e][0]; K[t + e * 3] = x; const u = this.in_piu(x, z); colmo = Math.max(colmo, u); K[t + e * 3 + 1] = this.quota(x, z) + E[e][1] + u * 1.08; K[t + e * 3 + 2] = z }
      V[lato] = ciglio
    }
    for (let i = 0; i < C; i++) {
      const j = i < M ? i : C - 1 - i, q = (k * C + i) * 3, x = o.x + px * Q[i], z = o.z + pz * Q[i]
      const su_ = V[0] || V[1] || colmo ? this.in_piu(x, z) * (j <= CIGLIO || (due && j > FONDO) ? 1 : 1 - forza * (j === CIGLIO + 1 ? 0.35 : j === CIGLIO + 2 ? 0.75 : 1)) : 0
      P[q] = x; P[q + 1] = this.quota(x, z) + H[i] + su_; P[q + 2] = z
      A[q] = 0.02 + GRANA[0][j] + (GRANA[1][j] - GRANA[0][j]) * st; A[q + 1] = j < 2 && !o.viva && mar > 1 ? mar : 6; A[q + 2] = j <= CIGLIO || (due && j > FONDO) ? 0 : Math.min(1.5, D * 3.6) * (j === CIGLIO + 1 ? 0.35 : j === CIGLIO + 2 ? 0.7 : 1) // sul fondo arriva meno cielo; 6 = neve smossa, vedi aperto.js
    }
    this.portata[k] = Math.max(V[0], V[1], colmo) > 0.015 ? 1 : 0
  }
  /** La parete in fondo: tutta la sezione raccolta in un punto sotto la neve, `a` metri avanti. */
  chiusa(k, o, a) { const x = o.x + o.dx * a, z = o.z + o.dz * a; this.punto(k, x, this.quota(x, z) + this.in_piu(x, z) - 0.05, z) }
  copia(k, da) { for (const A of [this.N, this.D]) A.array.copyWithin(k * C * 3, da * C * 3, (da + 1) * C * 3); this.P.array.copyWithin(k * C * 3, da * C * 3, (da + 1) * C * 3); this.K.array.copyWithin(k * L * 3, da * L * 3, (da + 1) * L * 3) }
  /** La buca in cui finisce il canale si allarga mentre frana: il canale arretra con lei, se no ci resta dentro un pezzo di muro. buca(x, z): quanto è fonda lì. */
  ritira(buca) {
    const F = this.fine, P = this.P.array, n = this.usa; if (!F) return
    const dentro = () => { // tutta la larghezza, qui e poco più avanti: le conche del corpo e degli sci sono più strette del canale
      const p = (F.o * C + CIGLIO) * 3, q = (F.o * C + C - 1 - CIGLIO) * 3, ux = P[q] - P[p], uz = P[q + 2] - P[p + 2], l = Math.hypot(ux, uz) || 1, k = ((F.o - 1 + n) % n * C + CIGLIO) * 3, m = (P[p] - P[k]) * uz - (P[p + 2] - P[k + 2]) * ux < 0 ? -1 : 1
      for (const a of [0, 0.12, 0.24]) for (let i = 0; i <= 14; i++) if (buca(P[p] + ux * i / 14 + m * uz / l * a, P[p + 2] + uz * i / 14 - m * ux / l * a) > 0.03) return true
      return false }
    while (F.resta > 0 && dentro()) {
      const o = F.o, e = (o - 1 + n) % n; F.resta--; if (Math.hypot(P[(e * C + FONDO) * 3] - P[(o * C + FONDO) * 3], P[(e * C + FONDO) * 3 + 2] - P[(o * C + FONDO) * 3 + 2]) > 0.6) { this.fine = null; return }
      this.tappa(e); this.manda(e, 2); F.o = e }
    if (F.resta <= 0) this.fine = null
  }
  /** Il canale finisce alla sezione e: subito dopo la neve risale fino in superficie. */
  tappa(e) {
    const P = this.P.array, D = this.D.array, n = this.usa, k = (e + 1) % n, a = ((e - 1 + n) % n * C) * 3, b = e * C * 3, z = b + (C - 1) * 3, l = Math.hypot(P[b] - P[a], P[b + 2] - P[a + 2]) || 1, x = (P[b] + P[z]) / 2 + (P[b] - P[a]) / l * 0.07, y = (P[b + 2] + P[z + 2]) / 2 + (P[b + 2] - P[a + 2]) / l * 0.07
    // l'ultimo tratto risale: la neve è franata dentro, niente parete quadrata
    for (let j = 0; j < 6; j++) { const g = (e - j + n) % n, f = [0.12, 0.34, 0.58, 0.78, 0.92, 0.98][j]; for (let i = 0; i < C; i++) { const q = (g * C + i) * 3, y0 = this.quota(P[q], P[q + 2]), h = P[q + 1] - y0; if (h > -0.6) { P[q + 1] = y0 + h * f; D[q + 2] *= f } } }
    this.normali((e - 6 + n) % n, 6); this.N.array.copyWithin(b, a, a + C * 3); this.manda((e - 6 + n) % n, 7)
    this.punto(k, x, this.quota(x, y) - 0.05, y); const N = this.N.array, dx = (P[b] - P[a]) / l, dz = (P[b + 2] - P[a + 2]) / l
    for (let i = 0; i < C; i++) { const q = (k * C + i) * 3; D[q + 1] = 6; N[q] = -dx * 0.75; N[q + 1] = 0.66; N[q + 2] = -dz * 0.75 } // guarda indietro, verso il canale; le luci della sezione e restano le sue
  }
  /** Il canale che nasce dentro una buca: la prima sezione scende dritta sotto la neve, come un taglio pieno, e niente telo davanti all'apertura. */
  apre(q) { const a = this.dopo(1), b = this.dopo(2); this.sezione(b, q, 1, 0); this.affonda(a, b); this.punta(this.testa, a); this.testa = this.dopo(3) }
  /** Al posto k la stessa sezione di `da`, tre metri più giù; il coperchio lì si raccoglie in un punto. */
  affonda(k, da) { const P = this.P.array, K = this.K.array; this.copia(k, da); const D = this.D.array; for (let i = 0; i < C; i++) { const q = (k * C + i) * 3; P[q + 1] -= 3; D[q + 1] = D[(da * C + i) * 3 + 1] = 6 /* il taglio è neve, non roccia */ } for (let i = 1; i < L; i++) for (let c = 0; c < 3; c++) K[(k * L + i) * 3 + c] = K[k * L * 3 + c] }
  /** Al posto k un punto solo, attaccato alla sezione `da`. */
  punta(k, da) { const P = this.P.array, K = this.K.array; for (let c = 0; c < 3; c++) { const p = P[(da * C + FONDO) * 3 + c], q = K[da * L * 3 + c]; for (let i = 0; i < C; i++) P[(k * C + i) * 3 + c] = p; for (let i = 0; i < L; i++) K[(k * L + i) * 3 + c] = q } }
  /** Il posto vuoto fra la testa e la coda: raccolto dove comincia la coda, così non si tende nessun telo. */
  schiaccia(k, e) { const P = this.P.array, q = (e * C + FONDO) * 3; this.punto(k, P[q], P[q + 1], P[q + 2]) }
  punto(k, x, y, z) { const P = this.P.array, K = this.K.array; for (let i = 0; i < C; i++) { const q = (k * C + i) * 3; P[q] = x; P[q + 1] = y; P[q + 2] = z } for (let i = 0; i < L; i++) { const q = (k * L + i) * 3; K[q] = x; K[q + 1] = y; K[q + 2] = z } }

  normali(da, quanti) {
    const P = this.P.array, N = this.N.array, n = this.usa
    for (let t = 0; t < quanti; t++) { const k = (da + t) % n, a = (k - 1 + n) % n, b = (k + 1) % n
      // il pendio qui: dai due piedi dell'orlo, che stanno sulla neve intatta
      const p = k * C * 3, e = p + (C - 1) * 3, a0 = a * C * 3, b0 = b * C * 3, X = P[e] - P[p], Y = P[e + 1] - P[p + 1], Z = P[e + 2] - P[p + 2], w = Math.hypot(P[b0] - P[a0], P[b0 + 2] - P[a0 + 2]) < 1 ? 1 : 0, U = (P[b0] - P[a0]) * w, V = (P[b0 + 1] - P[a0 + 1]) * w, W = (P[b0 + 2] - P[a0 + 2]) * w
      let tx = Y * W - Z * V, ty = Z * U - X * W, tz = X * V - Y * U; const tm = Math.hypot(tx, ty, tz) * (ty < 0 ? -1 : 1); if (Math.abs(tm) > 1e-7) { tx /= tm; ty /= tm; tz /= tm } else { tx = tz = 0; ty = 1 }
      for (let i = 0; i < C; i++) {
        const q = (k * C + i) * 3, A = Math.abs(P[(a * C + i) * 3 + 1] - P[q + 1]) > 1.5 ? q : (a * C + i) * 3, B = Math.abs(P[(b * C + i) * 3 + 1] - P[q + 1]) > 1.5 ? q : (b * C + i) * 3, l = (k * C + Math.max(0, i - 1)) * 3, r = (k * C + Math.min(C - 1, i + 1)) * 3
        const ux = P[r] - P[l], uy = P[r + 1] - P[l + 1], uz = P[r + 2] - P[l + 2], vx = P[B] - P[A], vy = P[B + 1] - P[A + 1], vz = P[B + 2] - P[A + 2]
        let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const m = Math.hypot(x, y, z); if (m < 1e-7) { N[q] = 0; N[q + 1] = 1; N[q + 2] = 0; continue }
const f = (y < 0 ? -1 : 1) / m, s = PENDIO[i < M ? i : C - 1 - i] ?? 0; x = x * f * (1 - s) + tx * s; y = y * f * (1 - s) + ty * s; z = z * f * (1 - s) + tz * s; const g = 1 / Math.hypot(x, y, z); N[q] = x * g; N[q + 1] = y * g; N[q + 2] = z * g
      } }
  }
  manda(da, quanti, usa = this.usa) { // sempre con i pezzi detti: se nello stesso fotogramma ce n'è anche uno solo, un aggiornamento intero non partirebbe
    for (const [a, c] of [[this.P, C], [this.N, C], [this.D, C], [this.K, L]]) { for (const [k, m] of da + quanti > usa ? [[da, usa - da], [0, da + quanti - usa]] : [[da, quanti]]) a.addUpdateRange(k * c * 3, m * c * 3); a.needsUpdate = true }
  }
}
