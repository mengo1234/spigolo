// Come si muovono le persone. Un'azione non è un'animazione registrata: dice dove devono andare bacino, schiena, mani, piedi e viso,
// e una molla ci porta il corpo. Così ogni passaggio è morbido, le mani arrivano davvero sulle cose e nessuno ripete mai lo stesso ciclo.
// I piedi appoggiati restano inchiodati a terra: per spostarsi bisogna fare un passo.
import { rialzo } from './figure-forme.js'
import { turno as turnoVivo } from './gesti-vivi.js' // UNITO: gesti
import { VERSO_OSSO } from './persone-ossa.js'
import { andatura, levaSuola } from './scarpe-passo.js'
import { conversazione, maniInAscolto, spazioGiacca, appoggioAlTavolo, lasciaTavolo } from './conversazione.js'
import { saluto } from './saluto-rifugio.js'
import { pesoPanca, bacino, appoggioPanca } from './prendi-posto.js'
import { sottoTavolo } from './piedi-panca.js'
import { cambiaSeduta, raccordaPiedi, alzaPunta } from './raccordi-passo.js'
import { INDICE, ORDINE, PADRE } from './persone-corpo.js'
import { passiBallo, raccordaBallo, ginocchioBallo } from './passi-ballo.js'
import { reggiVassoio } from './gesto-vassoio.js'
import { raccordaCorsa, lasciaGesto } from './partenze-corsa.js'
import { corsaInCurva, talloneInCurva } from './corsa-in-curva.js'
import { passo, appoggio } from './passi-veri.js'
import { levata } from './rialzarsi.js'
import { mani as maniAlFerito } from './soccorso-vicino.js'
import { sdraio, angelo } from './distesi.js'
export const B = { bx: 0, by: 1, bz: 2, brx: 3, bry: 4, brz: 5, sx: 6, sy: 7, sz: 8, tx: 9, ty: 10, tz: 11, L: 12, R: 26, spL: 40, spR: 41, bocca: 42, sorriso: 43, occhi: 44, stupore: 45, broncio: 46, gx: 47, gy: 48, largo: 49, ginocchia: 50, aperti: 51, mL: 52, mR: 53, ditaL: 54, ditaR: 55, su: 56 }
const N = 57
// quanto in fretta ogni parte raggiunge il bersaglio: il bacino guida, mani e testa seguono in ritardo (sovrapposizione)
const PRONTI = new Float32Array(N).fill(14); for (let i = 12; i < 40; i++) PRONTI[i] = 12.5; for (const i of [0, 1, 2, 3, 4, 5]) PRONTI[i] = 17; for (const i of [9, 10, 11]) PRONTI[i] = 9.5; for (const i of [42, 44, 45, 46, 47, 48]) PRONTI[i] = 22; PRONTI[56] = 60
// quanto rimbalza ogni parte prima di fermarsi (1 = niente): spalle, testa e busto hanno peso, dita e viso no
const SMORZA = new Float32Array(N).fill(1); for (const [da, a, z] of [[0, 6, .82], [6, 9, .70], [9, 12, .66], [12, 15, .82], [15, 18, .7], [18, 24, .85], [26, 29, .82], [29, 32, .7], [32, 38, .85], [40, 42, .6], [50, 51, .75]]) SMORZA.fill(z, da, a)
// la rincorsa: [quanto si carica dalla parte opposta prima di partire (e quanto si va lungo all'arrivo), prontezza al secondo]. Bacino, poi busto, mani, testa: partono in fila, mai insieme
const RINCORSA = new Float32Array(N), LENTO = new Float32Array(N); for (const [da, a, c, r] of [[0, 6, .22, 30], [6, 9, .30, 22], [9, 12, .20, 15], [12, 15, .26, 20], [26, 29, .26, 20], [40, 42, .25, 20], [50, 51, .25, 26]]) { RINCORSA.fill(c, da, a); LENTO.fill(r, da, a) }
const sin = Math.sin, cos = Math.cos, abs = Math.abs, PI = Math.PI, TAU = PI * 2
export const liscio = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const lerp = (a, b, k) => a + (b - a) * k, frac = (x) => x - Math.floor(x), caso = (n) => frac(sin(n * 127.1 + 311.7) * 43758.5453), gira = (a) => Math.atan2(sin(a), cos(a))
/** Rumore lento e senza periodo: ognuno ha il suo. */
export const vaga = (t, s) => (onda(t * .61 + s * 5.1) + onda(t * 1.07 + s * 9.7) * .6 + onda(t * 1.73 + s * 3.3) * .35) / 1.95
// Il seno di vaga() si legge da una tabella (errore sotto un milionesimo): ogni persona ne chiede una cinquantina a quadro.
const SENI = new Float64Array(4098); for (let i = 0; i < 4098; i++) SENI[i] = Math.sin(i * PI / 2048)
function onda(x) { x *= 2048 / PI; const n = Math.floor(x), i = n & 4095; return SENI[i] + (SENI[i + 1] - SENI[i]) * (x - n) }
let FERMO = null // la posa di riposo, uguale per tutti: si calcola una volta sola
// Il confronto di prova riattiva le due visite complete con gli stessi tempi e gesti.
// Solo il banco può attivare il prototipo. Il giro sulla festa ha peggiorato l’1% lento.
export const MOTO_FESTA = { prima63: true }
let tronco, estremita
function cateneIK() {
  // Prima di risolvere braccia e gambe servono spalle, anche e i loro ascendenti.
  // Sono prese a peso pieno: mano e piede ricostruiscono gomito, ginocchio e polso.
  const basi = [INDICE.L_Thigh, INDICE.R_Thigh, INDICE.L_UpperArm, INDICE.R_UpperArm]
  const fisse = new Set()
  for (const osso of basi) for (let p = PADRE[osso]; p >= 0; p = PADRE[p]) fisse.add(p)
  tronco = ORDINE.filter(i => fisse.has(i) || basi.includes(i))
  // La seconda visita ricostruisce anche volto e dita. Il tronco non è cambiato.
  estremita = ORDINE.filter(i => !fisse.has(i))
}
export class Corpo {
  /** p: posa (persone-ossa), seme, energia 0..1. La posizione sta in x, y, z, giro nel sistema del gruppo. */
  constructor(posa, seme = 1, energia = .6) {
    this.posa = posa; this.k = posa.scala; this.s = caso(seme) * 10; this.seme = seme; this.energia = energia; this.T = new Float32Array(N); this.X = new Float32Array(N); this.V = new Float32Array(N); this.A1 = new Float32Array(N); this.A2 = new Float32Array(N); this.O = new Float32Array(N); this.moto = { x: 0, z: 0, g: 0, vx: 0, vz: 0, ax: 0, az: 0, w: 0 }; this.pronto = .9 + .22 * caso(seme * 5.3); this.x = this.y = this.z = this.giro = 0; this.vx = this.vz = 0; this.nuovo = true; this.crollo = 0; this.era = 0; this.mente = null; this.calmo = false
    // Tutti i campi nascono qui, nello stesso ordine: i corpi hanno la stessa forma per il motore di JavaScript, e leggerli costa meno (prima c'erano diciassette forme in una festa).
    this.punte = this.va = this.vaS = this.inGin = this.tempo = this.alza = this.riparo = this.posato = this.quotaBallo = this.pianoParla = this.staccoParla = this.wGiro = 0; this.fermi = this.gambeBallo = false
    this.gom = this.pol = this.carico = this.seduta = this.cala = this.cade = this.leva = this.calzata = this.fiacca = this.giroPrima = this.qu = this.ultimoBallo = this.ub = this.inBallo = this.giroVoluto = this.tc = this.fase = this.eraPanca = this.sorso = this.primaDelGesto = this.parlava = this.fermata = this.ultimoServizio = this.fumo = undefined
    this.vq = 0; this.ingombro = false; this.haPosa = false; this.guida = 0; this.peso = 0; this.pesoVuole = 0; this.mani = [[0,0,0,0,0,0],[0,0,0,0,0,0]]; this.stretti = [1, 1]; this.piedi = [0, 1].map((i) => ({ s: i ? -1 : 1, x: 0, y: 0, z: 0, g: 0, x0: 0, y0: 0, z0: 0, g0: 0, x1: 0, y1: 0, z1: 0, g1: 0, t: 1, T: 1, su: 0, punta: 0, vp: 0, gx: undefined, gz: undefined })); this.turno = 0; this.suolo = null; this.aria = 0; this.fretta = 1; this.riposo()
  }
  /** Il punto di partenza di ogni azione: in piedi, rilassati, braccia lungo i fianchi, il respiro. */
  riposo() {
    const T = this.T; this.haPosa = true; if (FERMO) T.set(FERMO); else { T.fill(0); for (const [o, s] of [[B.L, 1], [B.R, -1]]) { T[o] = s * .262; T[o + 1] = .905; T[o + 2] = .06; T[o + 3] = s * .35; T[o + 4] = -.25; T[o + 5] = -1; T[o + 6] = s * .04; T[o + 7] = -1; T[o + 8] = .22; T[o + 9] = -s; T[o + 10] = 0; T[o + 11] = -.15; T[o + 12] = .32; T[o + 13] = .25 } FERMO = T.slice() }
    T[B.ginocchia] = .005; T[B.largo] = this.apre ??= .012 + .018 * caso(this.seme * 4.4); T[B.aperti] = 12; T[B.sorriso] = .15; this.siede = 0; this.presto = 0; this.ginocchio = 0; this.protegge = false; this.suPanca = false; this.panca = null; this.avanti = .42; this.piediSu = 0
  }
  mano(l, x, y, z, m = 0) { const o = l ? B.R : B.L; this.T[o] = x; this.T[o + 1] = y; this.T[o + 2] = z; this.T[l ? B.mR : B.mL] = m }
  gomito(l, x, y, z) { const o = (l ? B.R : B.L) + 3; this.T[o] = x; this.T[o + 1] = y; this.T[o + 2] = z }
  palmo(l, dx, dy, dz, px, py, pz) { const o = (l ? B.R : B.L) + 6, T = this.T; T[o] = dx; T[o + 1] = dy; T[o + 2] = dz; T[o + 3] = px; T[o + 4] = py; T[o + 5] = pz }
  dita(l, a, p = a) { const o = (l ? B.R : B.L) + 12; this.T[o] = a; this.T[o + 1] = p }
  /** Porta il piede i in un punto del gruppo, con un passo di T secondi. */
  passo(i, x, z, g, T = .34, su = .07, y = null) { const f = this.piedi[i]; f.x0 = f.x; f.y0 = f.y; f.z0 = f.z; f.g0 = f.g; f.x1 = x; f.z1 = z; f.y1 = y ?? this.terra(x, z); f.g1 = f.g + gira(g - f.g); f.t = 0; f.T = T; f.su = su }
  terra(x, z) { return this.suolo ? this.suolo(x, z) : this.y }
  /** Sul filo di un gradino o di un marciapiede: se di lato il piede finirebbe un palmo più in basso o più in alto del corpo, si posa più in dentro, sullo stesso piano. Se no una gamba restava giù e si stava accovacciati. (x, z): dove andrebbe il piede. */
  filo(i, x, z) {
    if (!this.suolo || this.siede) return this.stretti[i] = 1; const s = i ? -1 : 1, a = (.105 + this.X[B.largo]) * this.k * s * this.stretti[i], l = (.105 + this.X[B.largo]) * this.k * s, c = cos(this.giro), q = sin(this.giro), mx = x - a * c, mz = z + a * q, y = this.terra(mx, mz), max = .13 * this.k
    for (const k of [1, .5, .12]) if (Math.abs(this.terra(mx + l * k * c, mz - l * k * q) - y) < max) return this.stretti[i] = k
    return this.stretti[i] = 1
  }
  casa(i, o, avanti = 0) { const s = i ? -1 : 1, a = (.105 + this.X[B.largo]) * this.k * s * this.stretti[i], c = cos(this.giro), q = sin(this.giro); o.x = this.x + a * c + avanti * q; o.z = this.z - a * q + avanti * c; o.g = this.giro + s * this.X[B.aperti] * PI / 180; return o }
  /** Mette subito i piedi al loro posto (alla nascita o dopo un salto di luogo). */
  pianta() { for (let i = 0; i < 2; i++) { const f = this.piedi[i]; if (this.panca) sottoTavolo(this, f, i); else this.casa(i, f, this.siede ? this.avanti * this.k : 0); f.y = this.siede ? this.y + this.piediSu * this.k : this.terra(f.x, f.z); f.t = 1; f.x1 = f.x; f.z1 = f.z; f.y1 = f.y; f.g1 = f.g } }
  /** Sceglie da solo i passi: quando un piede resta lontano da dove dovrebbe stare, ci va. Con la velocità diventa camminata o corsa. */
  bilancia(dt) {
    const v = Math.hypot(this.vx, this.vz) * 1, a = this.piedi[0], b = this.piedi[1]; if (this.aria > 0) return; const mosso = a.t < 1 || b.t < 1, corte = Math.min(1, this.k / .88), T = (v > 2.2 ? .37 / Math.sqrt(this.fretta) : v > .2 ? Math.max(.30, .52 - v * .085) / this.fretta : .34) * corte // gambe corte, passi più svelti: un bambino con la cadenza di un adulto lasciava il piede mezzo metro indietro e si accucciava
    if (v > 1.5) { // di corsa: il piede resta giù finché il corpo gli passa davanti, poi vola in avanti; a metà volo parte l'altro
      const i = this.turno, f = this.piedi[i], o = this.piedi[1 - i], h = this.casa(i, H, 0), dietro = ((h.x - f.x) * this.vx + (h.z - f.z) * this.vz) / v, g = this.piedi[1 - i], ho = this.casa(1 - i, H2, 0), scappa = g.t === 1 && ((ho.x - g.x) * this.vx + (ho.z - g.z) * this.vz) / v > .52 * corte
      if (f.t === 1 && (dietro > .26 * corte && o.t >= .42 || dietro > .5 * corte * corte)) { const k = T + .05 / v; this.casa(i, H, 0); this.filo(i, H.x + this.vx * k, H.z + this.vz * k); const q = this.casa(i, H, 0); this.passo(i, q.x + this.vx * k, q.z + this.vz * k, q.g, T, .10 + .045 * v); this.turno = 1 - i } else if (scappa && f.t < 1) { const k = T * .8 + .16 / v; this.passo(1 - i, ho.x + this.vx * k, ho.z + this.vz * k, ho.g, T * .8, .12) }
      return
    }
    let tardi = false; if (mosso) { for (let i = 0; i < 2; i++) { const f = this.piedi[i], o = this.piedi[1 - i]; if (v > .8 && f.t >= 1 && o.t > .55 && o.t < 1) { const h = this.casa(i, H, 0), indietro = ((h.x - f.x) * this.vx + (h.z - f.z) * this.vz) / (this.k * v); if (indietro > .36 && o.t > lerp(.94, .55, liscio(.40, .50, indietro) * liscio(.15, .5, (this.moto.ax * this.vx + this.moto.az * this.vz) / v))) tardi = true } /* solo chi accelera ha fretta: a passo normale l'altro deve essere quasi giù: se no per un attimo volano tutti e due */ } if (!tardi) return } // chi accelera dopo una sosta non aspetta l'altro piede: con la gamba tutta indietro si accucciava di mezzo metro
    if (v < .2 && !mosso && Math.abs(a.y - b.y) > .13 * this.k && (this.riguarda = (this.riguarda ?? 0) - dt) <= 0) { this.riguarda = .6; for (const i of [0, 1]) { this.casa(i, H, 0); this.filo(i, H.x, H.z) } } // fermo col piede giù dal gradino: lo tira su
    let peggio = 0, chi = -1; for (let i = 0; i < 2; i++) { const f = this.piedi[i], h = this.casa(i, H, 0); if (f.t < 1) continue; const d = Math.hypot(f.x - h.x, f.z - h.z) + abs(gira(f.g - h.g)) * .13 - (v > .2 && i !== this.turno ? .35 : 0), q = d + (i === this.turno ? .03 : 0); if (q > peggio) { peggio = q; chi = i } }
    if (chi >= 0 && peggio > (v > .2 ? .07 : .10)) {
      const scarpe = this.va ? this.calzata : null
      // chi sta accelerando mette il piede più avanti e più in fretta: dove sarà, non dov'è
      const m = this.moto, c = cos(this.giro), s = sin(this.giro), o = this.piedi[1 - chi], ho = this.casa(1 - chi, H2, 0), tira = v > .2 ? liscio(.12, .40, Math.hypot(ho.x - o.x, ho.z - o.z)) : 0, Q = T * (scarpe?.tempo ?? 1) * (1 - .3 * tira), avanti = Q * (v > .2 ? 1.42 : .2), ax = v > .2 ? (m.ax * c + m.az * s) * T * Q * .9 : 0, az = v > .2 ? (-m.ax * s + m.az * c) * T * Q * .9 : 0; this.casa(chi, H, 0); this.filo(chi, H.x + this.vx * avanti + ax, H.z + this.vz * avanti + az); const h = this.casa(chi, H, 0); this.passo(chi, h.x + this.vx * avanti + ax, h.z + this.vz * avanti + az, h.g, Q, v > .2 ? .075 + (scarpe?.quota ?? 0) : .05); this.turno = 1 - chi }
  }
  /** A che punto del passo siamo (0 = tocca il tallone sinistro): lo dicono i piedi, il ciclo scorre liscio in mezzo. */
  ciclo(t, v) {
    const [a, b] = this.piedi, giu = appoggio(v), dt = Math.min(.1, Math.max(0, t - (this.tc ?? t))); this.tc = t; let f = this.fase ?? 0; f += dt / (2 * Math.max(.25, a.T, b.T)); const q = a.t < 1 ? giu + (1 - giu) * a.t : b.t < 1 ? .5 + giu + (1 - giu) * b.t : f, d = q - f; f += (d - Math.round(d)) * (1 - Math.exp(-dt * 12)); return this.fase = f - Math.floor(f)
  }
  /** Di quanto è piegata la caviglia i, in gradi (più = punta in giù). Chi sta in aria segue il suo volo, chi sta giù segue il volo dell'altro. */
  caviglia(i) {
    const f = this.piedi[i], o = this.piedi[1 - i], v = Math.hypot(this.vx, this.vz), giu = appoggio(v), u = f.t < 1 ? giu + (1 - giu) * f.t : o.t < 1 ? lerp(Math.min(giu, Math.max(0, giu - .5 + (1 - giu) * o.t)), giu * Math.min(1, o.t / .45), liscio(1.5, 2.4, v)) : 0; return passo(this.s, v, i ? u + .5 : u)[24 + i] * .82
  }
  /** Prima di partire si carica il piede che resta, un terzo di secondo a piedi fermi: poi l'altro è libero e fa il primo passo. Rende true quando si può andare. da = secondi da quando si vuole partire. */
  carica(da) { const i = this.turno, T = .22 + .16 * caso(this.seme * 5.3); if (da < T + .25) this.pesoVuole = (i ? 1 : -1) * .032 * this.k; return da >= T }
  /** La quota va dietro al terreno (y) col peso di un corpo: su un gradino prende velocità e la perde, non parte già lanciata. max in m/s. */
  sale(y, dt, max = 1.5) { const d = y - this.y, w = Math.max(-max, Math.min(max, d * 9)) - this.vq, a = 14 * dt; if (dt > 0) this.y += (this.vq += Math.max(-a, Math.min(a, w))) * dt }
  /** Il peso: chi parte, frena o gira si inclina, e busto, testa e braccia arrivano dopo il bacino. Riempie O, che si somma ai bersagli. */
  inerzia(dt) {
    const m = this.moto, O = this.O, X = this.X, c = cos(this.giro), s = sin(this.giro), vx = (this.x - m.x) / dt, vz = (this.z - m.z) / dt, w = gira(this.giro - m.g) / dt; m.x = this.x; m.z = this.z; m.g = this.giro; O.fill(0); if (Math.hypot(vx, vz) > 9 || this.siede) { m.vx = m.vz = m.ax = m.az = m.w = 0; return }
    const q = 1 - Math.exp(-dt * 9), lx = vx * c - vz * s, lz = vx * s + vz * c, ax = Math.max(-7, Math.min(7, (lx - m.vx) / dt)), az = Math.max(-7, Math.min(7, (lz - m.vz) / dt)); m.vx = lx; m.vz = lz; m.ax += (ax - m.ax) * q; m.az += (az - m.az) * q; m.w += (Math.max(-6, Math.min(6, w)) - m.w) * q
    O[B.sx] = 3.4 * m.az; O[B.brx] = 1.2 * m.az; O[B.tx] = -2.2 * m.az; O[B.sz] = -3 * m.ax - 1.6 * m.w * lz; O[B.tz] = 1.6 * m.ax; O[B.sy] = -5 * m.w; O[B.ty] = 11 * m.w
    if (abs(this.guida) > 2 && this.calmo) { const g = this.guida, t = this.T[B.ty], a = Math.max(-66, Math.min(66, t + g * .72)) - t; if (a * g > 0) { O[B.ty] += a; O[B.gx] += Math.max(-16, Math.min(16, g * .3)); O[B.sy] += g * .14 } } // gli occhi e la testa ci arrivano prima, il busto dopo, i piedi per ultimi
    if (this.pesoVuole || abs(this.peso) > .001) { this.peso += (this.pesoVuole - this.peso) * (1 - Math.exp(-dt * 11)); O[B.bx] += this.peso; this.pesoVuole = 0 }
    for (const [o, k] of [[B.L, B.mL], [B.R, B.mR]]) { const z = 1 - X[k], g = -.09 * m.w; O[o] = z * (-.012 * m.ax + X[o + 2] * g); O[o + 1] = z * .004 * abs(m.az); O[o + 2] = z * (-.014 * m.az - X[o] * g) }
  }
  /** Nessuno si volta di colpo. Chi comanda chiede un verso e spesso ci va in proporzione a quanto manca: mezzo giro partiva a mille gradi al secondo.
   *  Qui la rotazione prende velocità, ha un massimo e si ferma piano. Chi corre o balla può girare più in fretta; chi cade, si rialza o è seduto non passa di qui. */
  voltati(dt) {
    const p = this.giroPrima; if (this.nuovo || p === undefined || this.siede || this.cade || this.leva || this.aria || dt <= 0) { this.wGiro = 0; this.guida = 0; this.giroPrima = this.giro; return }
    const calma = this.calmo && !(this.presto > .05), d = gira(this.giro - p), corre = Math.max(liscio(1.7, 3, Math.hypot(this.vx, this.vz)), Math.min(1, (this.presto || 0) * 2)), A = calma ? lerp(this.vx * this.vx + this.vz * this.vz < .06 ? 11 : 26, 90, corre) : lerp(50, 90, corre) /* da fermi e tranquilli i piedi partono piano: prima si voltano gli occhi e la testa */, W = Math.min(this.ingombro ? 2.8 : lerp(7, 11, corre) /* con due metri di sci in spalla ci si gira piano */, Math.sqrt(2 * A * abs(d)), abs(d) / dt), vuole = Math.sign(d) * W, era = this.wGiro || 0
    const v = vuole * era >= 0 && abs(vuole) < abs(era) ? vuole : era + Math.max(-A * dt, Math.min(A * dt, vuole - era)); this.guida += ((calma ? Math.max(-58, Math.min(58, d / Math.max(dt, .004) * 17)) : 0) - this.guida) * (1 - Math.exp(-dt * 10)); this.wGiro = v; this.giro = this.giroPrima = p + (abs(v) * dt >= abs(d) && v * d > 0 ? d : v * dt)
  }
  /** Un quadro: molle, piedi, cinematica inversa, scrittura. riga = riga della texture (o -1 per non scrivere). */
  quadro(dt, riga) {
    if (this.voltato) this.voltato = false; else this.voltati(dt); if (this.pianoParla && !this.siede) lasciaTavolo(this, B, dt)
    const { T, X, V, posa: P, k } = this; if (this.nuovo) { this.gom = this.pol = null; X.set(T); V.fill(0); this.A1.set(T); this.A2.set(T); this.moto.x = this.x; this.moto.z = this.z; this.moto.g = this.giro; this.pianta(); this.era = this.siede; this.carico = null; this.seduta = null; this.riparo = 0; this.cala = null /* chi compare non si porta dietro l'altezza di prima: saliva su da sotto terra in due decimi */; this.nuovo = false }
    const { A1, A2, O } = this, tempo = this.tempo = this.nuovo ? this.presto : (this.tempo ?? 0) + ((this.presto || 0) - (this.tempo ?? 0)) * (1 - Math.exp(-dt * ((this.presto || 0) < (this.tempo ?? 0) ? 40 : 7))), svelto = this.fretta * this.pronto; this.inerzia(Math.max(.002, dt)); let w0 = 0, z0 = 0, e = 0, co = 0, si = 0, wd = 1, r1 = 0, k1 = 0, w1 = 0, q1 = 0 // i canali vicini hanno la stessa prontezza: l'esponenziale si calcola una volta
    for (let i = 0; i < N; i++) {
      const ritmo = i < 6 ? 0 : tempo /* il bacino porta il peso: se scatta sul battito trascina le ginocchia in dentro */; let M = T[i]; const r = LENTO[i]; if (r) { if (r !== r1) { r1 = r; k1 = 1 - Math.exp(-r * svelto * dt) } const k = k1; A1[i] += (M - A1[i]) * k; A2[i] += (A1[i] - A2[i]) * k; const fermo = i > 11 && i < 40 ? X[i < 26 ? B.mL : B.mR] : 0; M += (A1[i] - RINCORSA[i] * (M - 2 * A1[i] + A2[i]) - M) * (1 - fermo) * (1 - ritmo) /* a tempo di musica niente rincorsa: la mano deve arrivare sul battito */ } M += O[i] // chi tocca qualcosa ci tiene sopra la mano, senza rincorse
      const w = PRONTI[i] * svelto * (1 + (i > 11 && i < 40 ? 3.2 : 1.1) * ritmo), z = SMORZA[i], d = X[i] - M; if (z === 1) { if (w !== w1) { w1 = w; q1 = Math.exp(-w * dt) } const u = (V[i] + w * d) * dt, q = q1; V[i] = (V[i] - w * u) * q; X[i] = M + (d + u) * q; continue }
      if (w !== w0 || z !== z0) { w0 = w; z0 = z; wd = w * Math.sqrt(1 - z * z); e = Math.exp(-z * w * dt); co = cos(wd * dt); si = sin(wd * dt) / wd } const v = V[i]; X[i] = M + e * (d * co + (v + z * w * d) * si); V[i] = e * (v * co - (z * w * v + w * w * d) * si)
    }
    if (this.carico || this.suPanca || this.eraPanca) pesoPanca(this,dt)
    if (this.siede !== this.era) { this.era = this.siede; cambiaSeduta(this) }
    if (this.seduta) raccordaPiedi(this, dt)
    else if (!this.siede && !this.fermi) this.bilancia(dt)
    // chi frena mentre il piede è in volo non lo lascia andare dove voleva: lo posa sotto di sé
    if (!this.seduta && !this.siede && !this.fermi && !this.aria) for (let i = 0; i < 2; i++) { const f = this.piedi[i]; if (f.t >= 1) continue; const h = this.casa(i, H, 0), vv = Math.hypot(this.vx, this.vz), r = (1 - f.t) * f.T + (vv > .2 ? lerp(.18, .05, liscio(1.3, 1.8, vv)) : 0), ex = h.x + this.vx * r - f.x1, ez = h.z + this.vz * r - f.z1, e = Math.hypot(ex, ez); if (e > .2) { const q = (1 - .2 / e) * (1 - Math.exp(-dt * 14)); f.x1 += ex * q; f.z1 += ez * q; { const Y = this.terra(f.x1, f.z1); f.y1 += (Y - f.y1) * Math.min(1, 1.6 * dt / Math.max(dt, (1 - f.t) * f.T)) } /* il bordo di un gradino è un salto: il piede in volo ci arriva, non ci si trova */ } }
    const va = this.vaS = (this.vaS ?? 0) + ((this.va || 0) - (this.vaS ?? 0)) * (1 - Math.exp(-dt * 11)); const gin = this.inGin = this.nuovo ? this.ginocchio : (this.inGin ?? 0) + ((this.ginocchio || 0) - (this.inGin ?? 0)) * (1 - Math.exp(-dt * 6)), dietro = this.seme & 1; this.va = va > .02 ? va : 0 // chi si ferma smette di camminare un po' per volta: il piede non salta
    for (let i = 0; this.va && i < 2; i++) { const f = this.piedi[i]; const M = this.caviglia(i) * this.va * (this.calzata?.caviglia ?? 1), w = 34, d = f.punta - M, u = ((f.vp || 0) + w * d) * dt, q = Math.exp(-w * dt); f.vp = ((f.vp || 0) - w * u) * q; f.punta = M + (d + u) * q }
    for (const f of this.piedi) { if (this.seduta) { f.punta *= Math.exp(-dt*18); continue } if (f.t < 1) { f.t = Math.min(1, f.t + dt / f.T); if (f.t === 1 && !this.siede) { const q = Math.min(1, Math.hypot(this.vx, this.vz) / 1.6) * Math.min(1, f.su * 14) * (this.va ? this.calzata?.colpo ?? 1 : 1); V[B.ginocchia] += .16 * q; V[B.tx] += 16 * q; V[B.spL] -= 30 * q; V[B.spR] -= 30 * q } /* il tallone tocca: il colpo sale fino alla testa */ const u = f.t, e = liscio(0, 1, u); f.x = lerp(f.x0, f.x1, e); f.z = lerp(f.z0, f.z1, e); f.g = lerp(f.g0, f.g1, e); f.y = lerp(f.y0, f.y1, liscio(.1, .9, u)) + f.su * Math.pow(sin(PI * Math.pow(u, .85)), 1.6) * (this.va ? .55 + .55 * liscio(2, 3.2, Math.hypot(this.vx, this.vz)) : 1) + talloneInCurva(this, f.s > 0 ? 0 : 1, f, Math.hypot(this.vx,this.vz)); if (!this.va) f.punta = alzaPunta(u, Math.hypot(this.vx, this.vz)) } else if (!this.va) f.punta *= Math.exp(-dt * 18) }
    const danza = this.gambeBallo || this.quotaBallo ? raccordaBallo(this, dt) : 0
    P.x = this.x; P.z = this.z; P.giro = this.giro; P.y = this.y + X[B.su] * k + (this.alza || 0) * k
    const c = cos(-this.giro), s = sin(-this.giro), I = INDICE, g = 1 / 3
    const piegaSeduta = this.carico?.piega ?? 0
    P.metti(I.Pelvis, X[B.brx], X[B.bry], X[B.brz]); P.metti(I.Spine, (X[B.sx] + piegaSeduta) * g - X[B.brx] * .25, X[B.sy] * g, X[B.sz] * g); P.metti(I.Spine1, (X[B.sx] + piegaSeduta) * g - X[B.brx] * .25, X[B.sy] * g, X[B.sz] * g); P.metti(I.Spine2, (X[B.sx] + piegaSeduta) * g, X[B.sy] * g, X[B.sz] * g); P.metti(I.Neck, (X[B.tx] - piegaSeduta*.55) * .4, X[B.ty] * .4, X[B.tz] * .45); P.metti(I.Head, (X[B.tx] - piegaSeduta*.55) * .6, X[B.ty] * .6, X[B.tz] * .55)
    P.metti(I.L_Clavicle, 0, 0, X[B.spL]); P.metti(I.R_Clavicle, 0, 0, -X[B.spR]); P.dita('L', X[B.L + 12], X[B.L + 13], X[B.ditaL]); P.dita('R', X[B.R + 12], X[B.R + 13], X[B.ditaR]); VISO.bocca = X[B.bocca]; VISO.sorriso = X[B.sorriso]; VISO.occhi = X[B.occhi]; VISO.stupore = X[B.stupore]; VISO.broncio = X[B.broncio]; VISO.sx = X[B.gx]; VISO.sy = X[B.gy]; P.viso(VISO)
    // il bacino scende quanto basta perché le gambe arrivino ai piedi
    for (let i = 0; i < 2; i++) { const f = this.piedi[i], dx = f.x - this.x, dz = f.z - this.z; QX[i] = (dx * c + dz * s) / k; QZ[i] = (-dx * s + dz * c) / k; QY[i] = (f.y - this.y) / k - X[B.su] + (this.aria ? X[B.su] * this.aria : 0); if (this.va) { const p = f.punta * PI / 180, d = levaSuola(this, p), v = gira(f.g - this.giro) - (i ? -1 : 1) * VERSO_OSSO, l = d * (1 - cos(p)); QX[i] += sin(v) * l; QZ[i] += cos(v) * l; QY[i] += d * sin(p) } /* il piede rotola: sul tallone quando arriva, sulla punta quando parte */ if (gin > .01) { QX[i] = lerp(QX[i], (i ? -1 : 1) * (i === dietro ? .11 : .17), gin); QZ[i] = lerp(QZ[i], i === dietro ? -.43 : .25, gin); QY[i] += .06 * sin(PI * gin) } if (this.crollo) { const s = i ? -1 : 1, w = this.crollo; QX[i] = lerp(QX[i], s * (.13 + .05 * sin(this.s + i * 2)), w); QY[i] = lerp(QY[i], .05 + .16 * (.5 + .5 * sin(this.s * 3 + i * 2.6)), w); QZ[i] = lerp(QZ[i], .02 + .10 * sin(this.s * 2 + i), w) } }
    // Soccorso in ginocchio: il piede arretrato ruota sulla punta.
    if (gin > .01) QY[dietro] += levaSuola(this, 1) * sin(70 * gin * PI / 180)
    // L'anca vera (il bacino gira e pende) e la caviglia vera (il piede rotola): il ginocchio non arriva mai dritto di schianto, e il limite dell'una o dell'altra gamba subentra piano
    const posato = this.va < .02 && !danza && this.piedi[0].t >= 1 && this.piedi[1].t >= 1 ? 1 : 0, fermo = this.posato = this.nuovo ? posato : posato ? Math.min(1, (this.posato || 0) + dt / .9) : Math.max(0, (this.posato || 0) - dt / .35), molle = MOLLE * (1 - .6 * fermo) // chi sta fermo in piedi ha le gambe quasi dritte, non accovacciate
    const lg = (P.L.coscia + P.L.stinco) * (.985 + .013 * fermo - .011 * danza), pel = I.Pelvis * 3; P.bx = X[B.bx]; P.bz = X[B.bz]; const giu = X[B.by] - X[B.ginocchia]; P.by = giu
    if (this.carico) bacino(this,P)
    if (!this.siede) { const mio = Math.exp(-P.by / molle); let som = mio, presto = 0; for (let i = 0; i < 2; i++) { const f = this.piedi[i], th = (i ? I.R_Thigh : I.L_Thigh) * 3, a = gira(f.g - this.giro), b = (f.punta + (this.punte || 0)) * PI / 180, h = P.L.caviglia; ruotaV(P.q, I.Pelvis * 4, P.r[th] - P.r[pel], P.r[th + 1] - P.r[pel + 1], P.r[th + 2] - P.r[pel + 2])
        const w = a - (i ? -1 : 1) * VERSO_OSSO, ox = QX[i] + sin(w) * h * sin(b) - P.r[pel] - P.bx - VV[0], oz = QZ[i] + cos(w) * h * sin(b) - P.r[pel + 2] - P.bz - VV[2], max = Math.sqrt(Math.max(.04, lg * lg - ox * ox - oz * oz)) + QY[i] + h * cos(b) - P.r[pel + 1] - VV[1] + (f.t < 1 ? (.08 + .8 * Math.max(0, this.y - f.y1)) * (f.t < .35 ? liscio(0, .35, f.t) : 1 - liscio(.35, 1, f.t)) * Math.max(.4, this.va) : 0); som += Math.exp(-max / molle)
        if (f.t < 1 && this.y - f.y1 > .02 && !this.nuovo && !this.aria) { const T = (1 - f.t) * f.T, X1 = f.x1 - this.x - this.vx * T, Z1 = f.z1 - this.z - this.vz * T, y1 = Math.min(this.y, (f.y1 + this.piedi[1 - i].y) / 2, this.y + (this.cala ? this.cala[3] : 0) * T), l = Math.sqrt(Math.max(.04, lg * lg - (X1 * X1 + Z1 * Z1) / (k * k) * .8)) + (f.y1 - y1) / k - X[B.su] + h - P.r[pel + 1] - VV[1]; presto = Math.max(presto, (giu - l) * liscio(0, .35, f.t) * liscio(.02, .10, this.y - f.y1)) } /* scendendo un gradino il ginocchio d'appoggio cede prima, non quando il piede è già giù */ } { const vero = giu + molle * Math.log(som); P.by = this.scende(Math.max(presto, vero), dt, giu, giu + molle * Math.log(Math.max(1e-30, som - mio)), vero) } } else if (this.cala) { const q = this.cala; if (this.nuovo || this.carico || this.seduta || this.panca || q[0] < .003) this.cala = null; else { q[0] *= Math.exp(-dt * 8); P.by = giu - q[0] } } // chi finisce seduto per terra non rimbalza in su
    // Quando il pericolo passa accompagna anche le mani in discesa.
    if (this.protegge) this.riparo = Math.min(1, (this.riparo || 0) + dt / .16) // le braccia salgono in fretta, ma non in un fotogramma solo
    else if (this.riparo) this.riparo = Math.max(0, this.riparo - dt / .46)
    // Cadute e rialzate possono cambiare anche il bacino o leggere ossa intermedie.
    const dividi = !this.cade && !this.leva && !MOTO_FESTA.prima63
    if (dividi && !tronco) cateneIK()
    P.avanti(0, dividi ? tronco : ORDINE); const sp = I.Spine2 * 4, sv = I.Spine2 * 3
    for (let i = 0; i < 2; i++) {
      const f = this.piedi[i], l = i ? 'R' : 'L', a = gira(f.g - this.giro), b = f.punta + (this.punte || 0) + (i === dietro && gin > .01 ? 70 * gin : 0)
      if (danza) ginocchioBallo(this, f, i ? I.R_Thigh : I.L_Thigh, QX[i], QY[i], QZ[i], a, b, danza)
      // In appoggio la punta e il ginocchio arretrati si allineano al bacino.
      const allinea = i === dietro ? 1 - gin : 1
      P.piede(l, QX[i], QY[i], QZ[i], a * 180 / PI * allinea, b, danza ? f.gx : (i ? -1 : 1) * (this.siede ? .12 : .08) * allinea, danza ? f.gz : 1)
    }
    for (let i = 0; i < 2; i++) { const o = i ? B.R : B.L, l = i ? 'R' : 'L', m = X[i ? B.mR : B.mL]; let x = X[o], y = X[o + 1], z = X[o + 2]; if (m < .999) { ruotaV(P.R, sp, x - P.r[sv], y - P.r[sv + 1], z - P.r[sv + 2]); x = lerp(P.P[sv] + VV[0], x, m); y = lerp(P.P[sv + 1] + VV[1], y, m); z = lerp(P.P[sv + 2] + VV[2], z, m) }
      // Le mani salgono davanti alle spalle per proteggere la testa.
      // La retta fra fianco e tempia passava dentro il deltoide.
      if (this.riparo) {
        const arco = liscio(0,.63,this.riparo) * liscio(.91,1.34,X[o+1]) * liscio(1.72,1.34,X[o+1])
        x += (i ? -1 : 1) * .064 * arco
        z += .194 * arco
      }
      { // Una spalla non gira più di così: vicino a lei la mano rallenta, lontano va come vuole. E fra sopra la testa e i fianchi le passa davanti: dritta ci passava attraverso, e il gomito si ribaltava in un attimo.
        const s = (i ? I.R_UpperArm : I.L_UpperArm) * 3, sx = P.P[s], sy = P.P[s + 1], sz = P.P[s + 2], e = this.mani[i]
        if (e[3] && this.calmo && !this.nuovo && !this.cade && !this.leva) { const ax = e[0] - sx, ay = e[1] - sy, az = e[2] - sz, ux = x - e[0], uy = y - e[1], uz = z - e[2], q = Math.sqrt(ux * ux + uy * uy + uz * uz), max = 9 * dt * Math.max(.09, Math.sqrt(ax * ax + ay * ay + az * az)); if (q > max) e[5] = 1; else if (e[5] > .02) e[5] *= Math.exp(-dt * 5); else e[5] = 0; if (e[5] > 0) { const f = Math.min(max / (q || 1), 1 - Math.exp(-dt * (16 + 90 * X[i ? B.mR : B.mL] ** 2) / e[5])) /* chi era in ritardo rallenta prima di arrivare, non si ferma di botto; chi afferra qualcosa di preciso ci sta attaccato */; x = e[0] + ux * f; y = e[1] + uy * f; z = e[2] + uz * f } }
        const dx = x - sx, dy = y - sy, r2 = dx * dx + dy * dy; if (r2 < .04 && this.calmo) { const manca = .19 + sz - z; if (manca > 0) z += manca * liscio(.20, .07, Math.sqrt(r2)) }
        if (this.calmo) { // da dietro la schiena al davanti si gira attorno al fianco: in linea retta la mano entrava nella pancia, e ne usciva di colpo venti centimetri più in là
          const sp = I.Spine2 * 3, v = i ? -1 : 1, h = y - P.P[sp + 1], w = z - P.davantiA(y), giro = .225 * liscio(-.38, -.27, w) * (1 - liscio(-.24, -.14, w)) * liscio(-.50, -.42, h) * (1 - liscio(.10, .18, h)), fuori = (x - P.P[sp]) * v, manca = Math.max(0, giro - fuori); e[4] += (manca - e[4]) * (this.nuovo ? 1 : 1 - Math.exp(-dt * (manca > e[4] ? 34 : 6))); if (e[4] > .001) x += v * e[4] // le braccia conserte e chi tiene qualcosa davanti non c'entrano
        }
        e[0] = x; e[1] = y; e[2] = z; e[3] = 1
      }
      this.gomitoLiscio(i, dt, x, y, z, X[o + 3], X[o + 4], X[o + 5]); P.mano(l, x, y, z, VV[0], VV[1], VV[2]); P.palmo(l, X[o + 6], X[o + 7], X[o + 8], X[o + 9], X[o + 10], X[o + 11]); this.polsoLiscio(i, dt) }
    this.va = 0; if (this.cade) this.cade.posa(this); if (this.leva) levata(this, dt); P.avanti(0, dividi ? estremita : ORDINE); if (riga >= 0) P.scrivi(riga)
  }
  /** Quanto le gambe tengono giù il bacino (e metri). Quando un piede si stacca il limite sparisce di colpo: il corpo invece risale col suo peso. In giù comandano le gambe, con un dito di gioco: gambe è il loro limite vero, sotto zero quando i piedi sono ancora sul gradino di sopra. */
  scende(e, dt, giu, gambe, vero = e) {
    const q = this.cala ??= [e, 0, this.y, 0, 0], y = this.y - q[2]; q[2] = this.y; if (this.nuovo || this.cade || this.leva || this.crollo || y > .3 || y < -.3) { q[0] = e; q[1] = q[3] = q[4] = 0; return giu - e }
    q[3] += (y / dt - q[3]) * (1 - Math.exp(-dt * 7)); q[0] += (y - q[3] * dt) / this.k // un gradino: i piedi ci sono già, il corpo ci arriva
    const d = q[0] - e, w = (13 + 3.5 * Math.min(4, Math.sqrt(this.vx * this.vx + this.vz * this.vz))) * (d < 0 && e > vero + .01 ? 1.5 : 1), u = (q[1] + w * d) * dt, k = Math.exp(-w * dt); q[1] = (q[1] - w * u) * k; q[0] = e + (d + u) * k
    q[4] = Math.max(abs(q[3]), q[4] * Math.exp(-dt * 2)); const l = e - .004 - Math.min(.25, Math.max(0, e - vero, (e - gambe) * liscio(.05, .3, q[4]))) /* mentre si sale o si scende, e per un po' dopo: fra due gradini la velocità passa per lo zero, il gioco no. L'anticipo di un gradino è un invito, non un limite: conta solo la gamba vera */; if (q[0] < l) { q[1] = Math.max(q[1], (l - q[0]) / dt * .5); q[0] = l } return giu - q[0]
  }
  /** Il gomito gira attorno alla linea spalla-mano con una sua molla: quando un gesto lo vuole dall'altra parte ci arriva passando, non saltando. Lascia il verso in VV. */
  gomitoLiscio(i, dt, x, y, z, px, py, pz) {
    const P = this.posa, s = (i ? INDICE.R_UpperArm : INDICE.L_UpperArm) * 3, e = (this.gom ??= [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0]])[i]; let ax = x - P.P[s], ay = y - P.P[s + 1], az = z - P.P[s + 2]; const l = Math.sqrt(ax * ax + ay * ay + az * az) || 1; ax /= l; ay /= l; az /= l
    let k = px * ax + py * ay + pz * az, dx = px - k * ax, dy = py - k * ay, dz = pz - k * az; const n = Math.sqrt(dx * dx + dy * dy + dz * dz), m = Math.sqrt(px * px + py * py + pz * pz) || 1; k = e[0] * ax + e[1] * ay + e[2] * az; let ex = e[0] - k * ax, ey = e[1] - k * ay, ez = e[2] - k * az; const q = Math.sqrt(ex * ex + ey * ey + ez * ez)
    if (!e[4] || q < 1e-3) { ex = dx; ey = dy; ez = dz; e[3] = 0; e[4] = 1 } else if (n > 1e-4) {
      ex /= q; ey /= q; ez /= q; const an = Math.atan2((ey * dz - ez * dy) * ax + (ez * dx - ex * dz) * ay + (ex * dy - ey * dx) * az, ex * dx + ey * dy + ez * dz), b = abs(an), vuole = Math.sign(an) * Math.min(this.calmo ? 5.5 : 10, Math.sqrt(120 * b), 12 * b, b / dt) * Math.min(1, .25 + 2 * n / m); e[3] += Math.max(-110 * dt, Math.min(110 * dt, vuole - e[3])); const r = e[3] * dt
      const c = cos(r), t = sin(r), ux = ay * ez - az * ey, uy = az * ex - ax * ez, uz = ax * ey - ay * ex; ex = ex * c + ux * t; ey = ey * c + uy * t; ez = ez * c + uz * t
    }
    e[0] = ex; e[1] = ey; e[2] = ez; VV[0] = ex; VV[1] = ey; VV[2] = ez
  }
  /** Il polso: la mano non può voltarsi più in fretta di 13 radianti al secondo. */
  polsoLiscio(i, dt) {
    const P = this.posa, o = i ? INDICE.R_Hand : INDICE.L_Hand, a = o * 4, R = P.R, e = this.pol ??= [null, null]; if (!e[i]) { e[i] = [R[a], R[a + 1], R[a + 2], R[a + 3]]; return } const q = e[i]; let d = q[0] * R[a] + q[1] * R[a + 1] + q[2] * R[a + 2] + q[3] * R[a + 3]; const g = d < 0 ? -1 : 1; d = Math.min(1, abs(d)); const an = 2 * Math.acos(d), max = (this.calmo ? 6.5 : 13) * dt, k = an > max ? max / an : 1; let n = 0
    for (let j = 0; j < 4; j++) { q[j] = q[j] * (1 - k) + R[a + j] * g * k; n += q[j] * q[j] } n = 1 / Math.sqrt(n || 1); for (let j = 0; j < 4; j++) q[j] *= n; if (k < 1) P.orienta(o, q[0], q[1], q[2], q[3])
  }
  /** Da punto del gruppo a spazio della persona (scala tolta). */
  locale(o, x, y, z) { const c = cos(-this.giro), s = sin(-this.giro), dx = x - this.x, dz = z - this.z; o.x = (dx * c + dz * s) / this.k; o.z = (-dx * s + dz * c) / this.k; o.y = (y - this.y) / this.k; return o }
  /** Gira testa e occhi verso un punto del gruppo. quanto 0..1. */
  guarda(x, y, z, quanto = 1) { const p = this.locale(H, x, y, z), a = Math.atan2(p.x, p.z) * 180 / PI, d = Math.hypot(p.x, p.z), e = -Math.atan2(p.y - 1.66, d) * 180 / PI, T = this.T; if (abs(a) > 115) return; const t = Math.max(-72, Math.min(72, a)); T[B.ty] = lerp(T[B.ty], t * .8 - T[B.sy] * .7, quanto); T[B.tx] = lerp(T[B.tx], Math.max(-25, Math.min(30, e)) * .7 - T[B.sx] * .6, quanto); T[B.gx] = Math.max(-24, Math.min(24, a - T[B.ty] - T[B.sy])) * quanto; T[B.gy] = Math.max(-12, Math.min(14, e * .3)) * quanto }
}
const MOLLE = .010, H = { x: 0, y: 0, z: 0, g: 0 }, QX = [0, 0], QY = [0, 0], QZ = [0, 0], VV = [0, 0, 0], VISO = {}
function ruotaV(q, k, x, y, z) { const a = q[k], b = q[k + 1], c = q[k + 2], w = q[k + 3], tx = 2 * (b * z - c * y), ty = 2 * (c * x - a * z), tz = 2 * (a * y - b * x); VV[0] = x + w * tx + b * tz - c * ty; VV[1] = y + w * ty + c * tx - a * tz; VV[2] = z + w * tz + a * ty - b * tx }

// ───────── Gesti che si sommano a un'azione
/** Respiro, peso che passa da un piede all'altro, sguardo che vaga, battito delle ciglia. */
export function vivo(c, t) {
  const { T, X, s } = c, q = c.fiacca ??= { t, x: 0, a: 0, fine: 0, gy: 0, gx: 0, h: 0, cambia: 0, n: 0 }, dt = Math.min(.12, Math.max(0, t - q.t)); q.t = t; if (t < q.fine - 40) q.fine = q.cambia = t
  // il respiro: dentro in fretta, fuori piano; alza petto e spalle
  const b = frac(t * (.235 + .02 * (s - 5) / 5) + s), r = b < .38 ? liscio(0, .38, b) : 1 - liscio(.38, .95, b); T[B.sx] -= r * 1.7 - .8; T[B.spL] += r * 2.4; T[B.spR] += r * 2.4; T[B.tx] += r * .8
  // il peso sta su una gamba, e ogni tanto passa sull'altra: l'anca sale da quella parte, l'altro ginocchio si piega, le spalle compensano
  if (t >= q.fine) { q.n++; const k = caso(q.n * 3.7 + c.seme); q.a = k < .16 ? 0 : (q.a > 0 || (!q.a && k < .55) ? -1 : 1) * (.65 + .35 * caso(q.n + c.seme * 7)); q.fine = t + 2.2 + 6.5 * caso(q.n * 1.9 + c.seme * 3) }
  q.x += (q.a - q.x) * (1 - Math.exp(-dt * 3.4)); const fermo = 1 - Math.min(1, Math.hypot(c.vx, c.vz) / .5), w = q.x * fermo + vaga(t * .5, s) * .14; T[B.bx] += w * .050; T[B.brz] -= w * 5; T[B.sz] += w * 4.2; T[B.tz] -= w * 1.6; T[B.bry] += w * 4 + vaga(t * .3, s + 3) * 2; T[B.ginocchia] += .012 * abs(q.x) * fermo
  // lo sguardo: si ferma su una cosa, poi salta alla prossima; gli occhi arrivano prima, la testa li raggiunge
  if (t >= q.cambia) { q.n++; const k = caso(q.n * 5.1 + c.seme * 1.7); q.gy = (caso(q.n * 2.3 + c.seme) * 2 - 1) * (k < .3 ? 34 : 15); q.gx = (caso(q.n * 4.9 + c.seme) * 2 - 1) * 6 - 1; q.cambia = t + .7 + 3.6 * k * k }
  q.h += (q.gy - q.h) * (1 - Math.exp(-dt * 5)); T[B.ty] += q.gy * .72; T[B.tx] += q.gx; T[B.tz] += vaga(t * .33, s + 5) * 2.5 - q.gy * .05; T[B.sy] += q.h * .12; T[B.gx] += Math.max(-22, Math.min(22, q.gy - q.h * .8 + vaga(t * 3.1, s) * 1.2))
  const o = frac(t * .27 + s * .37 + .1 * sin(t * .13 + s)); T[B.occhi] = Math.max(T[B.occhi], o < .035 || (t > q.cambia - .1 && abs(q.gy) > 20) ? 1 : 0)
  // nessuno tiene le mani ferme al millimetro
  for (const [m, k] of [[B.L, 1], [B.R, 4]]) { T[m] += vaga(t * 1.3, s + k) * .007; T[m + 1] += vaga(t * 1.1, s + k + 9) * .006 + r * .004; T[m + 2] += vaga(t * .9, s + k + 5) * .009; T[m + 12] += vaga(t * .6, s + k + 2) * .07 }
}
/** Porta una mano (quanto k 0..1) verso una posa: p posto, d verso delle dita, q palmo, [chiuse, pollice], g gomito. x e i versi laterali sono «dalla sua parte». */
function posa1(c, i, k, p, d, q, f, g) { const s = i ? -1 : 1, T = c.T, o = i ? B.R : B.L, L = [s * p[0], p[1], p[2], s * g[0], g[1], g[2], s * d[0], d[1], d[2], s * q[0], q[1], q[2], f[0], f[1]]; for (let j = 0; j < 14; j++) T[o + j] = lerp(T[o + j], L[j], k) }
/** Braccia conserte: gli avambracci uno sull'altro appoggiati al petto. La mano di sotto sparisce fra il petto e il braccio opposto, quella di sopra avvolge il bicipite. Chi ha il seme dispari le incrocia al contrario. */
export function conserte(c, k) {
  const su = c.seme & 1, giu = 1 - su, f = c.posa.forma ?? {}
  if (f.donna && !f.bambino) posa1(c, giu, k, [-.030, 1.232, .125], [-.66, .52, -.54], [-.52, .10, -.85], [.30, .24], [.62, -1, .12]) // col seno sotto non c'è posto: si posa anche lei sul braccio
  else posa1(c, giu, k, [-.045, 1.218, .085], [-.78, .10, -.62], [-.52, .10, -.85], [.05, .10], [.62, -1, .12])
  posa1(c, su, k, [-.078, 1.220, .232], [-.76, .44, -.60], [-.52, -.10, -.85], [.46, .34], [.62, -1, .38])
}
// come tiene le mani chi non ha niente da fare: cambia ogni tanto, e ognuno ha le sue abitudini
const RIPOSI = [
  () => {},
  (c, k) => { for (const i of [0, 1]) posa1(c, i, k, [.212, .978, .055], [-.25, -.8, .5], [-.8, 0, -.4], [.25, .2], [1, -.1, -.8]) },          // in tasca tutte e due
  (c, k) => posa1(c, c.seme & 1, k, [.212, .978, .055], [-.25, -.8, .5], [-.8, 0, -.4], [.25, .2], [1, -.1, -.8]),                              // una sola
conserte, // conserte
  (c, k) => { const i = c.seme >> 1 & 1; posa1(c, i, k, [.185, 1.045, .035], [-.35, -.5, .75], [-.9, 0, -.3], [.3, .1], [1, .05, -.75]); c.T[B.brz] += (i ? -1 : 1) * 2 * k }, // una mano sul fianco
  (c, k) => { posa1(c, 0, k, [.03, .985, .185], [-.75, -.5, .3], [-.1, 0, -1], [.35, .3], [.9, -.8, 0]); posa1(c, 1, k, [.0, .96, .215], [-.75, -.5, .3], [-.1, 0, -1], [.4, .3], [.9, -.8, 0]) }, // una nell'altra, davanti
  (c, k) => { const g = c.posa.forma?.gonnella; for (const i of [0, 1]) posa1(c, i, k, g ? [.055, 1.01, -.205] : [.05, .955, -.165], g ? [-.93, -.3, -.12] : [-.7, -.6, -.1], [0, 0, -1], [.35, .3], [1, .05, -.6]); c.T[B.sx] -= 2 * k }, /* con la gonna le mani stanno più su, alla cintura: più giù ci entravano dentro */                        // dietro la schiena
]
// piccole cose che si fanno senza pensarci: (c, k = quanto, u = 0..1 lungo il gesto, i = quale mano)
const VEZZI = [
  (c, k, u, i) => { posa1(c, i, k, [.085, 1.665 + .012 * sin(u * 46) * k, -.075], [-.7, .55, -.3], [0, .1, 1], [.4, .3], [1, .45, .1]); c.T[B.tx] += 9 * k; c.T[B.tz] += (i ? 5 : -5) * k; c.T[i ? B.spR : B.spL] += 12 * k },   // si gratta la nuca
  (c, k, u, i) => { posa1(c, i, k, [.016, 1.548 + .006 * sin(u * 38), .165], [-.35, .75, -.35], [-.3, .1, -1], [.72, .5], [.8, -.9, .1]); c.T[B.tx] += 5 * k },                                                                     // si strofina il naso
  (c, k) => { for (const i of [0, 1]) posa1(c, i, k, [.035, 1.475, .205], [-.25, .85, -.1], [-1, 0, -.2], [.45, .3], [1, -.7, .15]); c.T[B.tx] += 12 * k; c.T[B.sx] += 5 * k; c.T[B.spL] += 7 * k; c.T[B.spR] += 7 * k; c.T[B.bocca] = Math.max(c.T[B.bocca], .22 * k) }, // si soffia sulle mani
  (c, k) => { posa1(c, 0, k, [.02, 1.215, .29], [-.95, .1, .15], [0, -.85, -.4], [.4, .3], [1, -.75, .1]); c.T[B.tx] += 17 * k; c.T[B.ty] = lerp(c.T[B.ty], 7, k); c.T[B.gy] = lerp(c.T[B.gy], 9, k) },                                                        // guarda l'ora
  (c, k) => { for (const i of [0, 1]) posa1(c, i, k, [.115, 1.035, -.135], [-.2, -.9, .1], [0, 0, 1], [.15, .2], [1, .1, -.35]); c.T[B.sx] -= 15 * k; c.T[B.bz] += .035 * k; c.T[B.tx] -= 9 * k; c.T[B.occhi] = Math.max(c.T[B.occhi], .5 * k) },                      // si sgranchisce la schiena
  (c, k, u, i) => { posa1(c, i, k, [-.015, lerp(1.08, 1.43, liscio(.3, .75, u)), .165], [-.6, .3, -.3], [-.2, 0, -1], [.75, .7], [1, -.75, .2]); c.T[B.tx] += 15 * k * (1 - liscio(.6, .9, u)) },                                                                      // tira su la lampo
  (c, k, u, i) => { const l = sin(u * 30) * k; c.T[B.sz] += 4 * l; c.T[B.spL] += 8 * k + 4 * l; c.T[B.spR] += 8 * k - 4 * l; c.T[B.sy] += 5 * l; c.T[B.ginocchia] += .02 * k },                                                                                  // un brivido
  (c, k, u) => { const n = Math.floor(u * 7); if (k > .5 && c.batte !== n && !c.siede) { c.batte = n; const i = n & 1, h = c.casa(i, H, 0); if (c.piedi[0].t === 1 && c.piedi[1].t === 1) c.passo(i, h.x, h.z, h.g, .30, .10) } c.T[B.ginocchia] += .02 * k },          // batte i piedi dal freddo
  (c, k, u, i) => { posa1(c, i, k, [-.17, lerp(1.36, 1.12, liscio(.3, .5, frac(u * 3))), .20], [-.5, -.6, .3], [-.3, 0, -1], [.15, .1], [1, -.6, .3]); c.T[B.ty] = lerp(c.T[B.ty], i ? 24 : -24, k); c.T[B.tx] += 10 * k },                                          // si spazzola la neve dalla manica
]
/** Chi sta fermo con le mani libere: cambia posa ogni 12-40 secondi e ogni tanto fa uno dei suoi gesti. mano = quale è libera (-1 tutte e due). */
export function daFermo(c, t, mano = -1) {
  const q = c.fermata ??= { r: caso(c.seme * 2.9) * RIPOSI.length | 0, v: 0, k: 1, fine: t + 4 + 20 * caso(c.seme * 6.7), g: -1, da: 0, dura: 1, poi: t + 1.5 + 9 * caso(c.seme * 9.1), n: 0, t, i: 0 }, dt = Math.min(.12, Math.max(0, t - q.t)); q.t = t
  if (t > q.fine) { q.n++; q.v = q.r; q.r = caso(q.n * 3.3 + c.seme) * RIPOSI.length | 0; q.k = q.v === q.r ? 1 : 0; q.fine = t + 12 + 28 * caso(q.n * 1.3 + c.seme * 5) }
  if (mano < 0) { q.k = Math.min(1, q.k + dt / .9); if (q.k < 1) RIPOSI[q.v](c, 1 - liscio(0, .6, q.k)); RIPOSI[q.r](c, liscio(.3, 1, q.k)) }
  if (q.g < 0 && t > q.poi) { q.n++; q.g = caso(q.n * 7.9 + c.seme * 3) < .6 ? (c.seme + (q.n % 3)) % VEZZI.length : caso(q.n * 4.7 + c.seme) * VEZZI.length | 0; if (mano >= 0 && [2, 3, 4, 8].includes(q.g)) q.g = 6 + (q.n & 1); q.i = mano < 0 ? caso(q.n * 2.1) * 2 | 0 : mano; q.da = t; q.dura = 2 + 1.6 * caso(q.n * 6.1) }
  if (q.g >= 0) { const u = (t - q.da) / q.dura; if (u >= 1 || u < 0) { q.g = -1; q.poi = t + 5 + 13 * caso(q.n * 8.7 + c.seme) } else VEZZI[q.g](c, liscio(0, .24, u) * (1 - liscio(.76, 1, u)), u, q.i) }
}
/** Tenere un bicchiere: mano a presa, bicchiere dritto. inclina = gradi verso la bocca. */
export function tieni(c, l, x, y, z, inclina = 0, m = 0, presa = .62) { const s = l ? -1 : 1, a = inclina * PI / 180; c.mano(l, x, y, z, m); c.palmo(l, -s * .28, sin(a), cos(a) * .96, -s * .96, sin(a) * .1, -.28); c.dita(l, presa, .55); c.gomito(l, s * .75, -1, -.25) }
/** Beve: k 0 = bicchiere davanti al petto, 1 = alla bocca, inclinato. */
export function bevi(c, l, k, pieno = 1) { const s = l ? -1 : 1, T = c.T; tieni(c, l, s * lerp(.20, .055, k), lerp(1.17, 1.555, k), lerp(.30, .245, k), k * k * (38 + 22 * (1 - pieno))); T[B.tx] += -k * k * (9 + 9 * (1 - pieno)); T[l ? B.spR : B.spL] += k * 9; if (k > .8) { T[B.bocca] = .12; T[B.sorriso] = 0 } }
/** Canta: la bocca segue le sillabe, non un'onda. */
export function canta(c, b, forza = 1) { const u = b * 2 + c.s * .04, n = Math.floor(u), f = u - n, a = caso(n * 3.7 + 1) * .7 + .25; c.T[B.bocca] = Math.max(c.T[B.bocca], a * sin(PI * Math.pow(f, .7)) * forza); c.T[B.sorriso] = Math.max(c.T[B.sorriso], .35); c.T[B.stupore] = Math.max(c.T[B.stupore], .3 * forza) }
export function ridi(c, t, k = 1) {
  const T = c.T, u = giro(c, 'riso', t, t / (2.7 + .9 * caso(c.seme * 2.3)) + c.s * .3, 3.2, .86, .2, 2.4), scoppia = liscio(0, .05, u) * (1 - liscio(.56, .72, u)), su = liscio(0, .10, u) * (1 - liscio(.22, .40, u)), giu = liscio(.26, .44, u) * (1 - liscio(.62, .86, u)), q = sin(t * 27 + c.s) * scoppia * k
  c.presto = Math.max(c.presto || 0, .5 * k); T[B.sorriso] = 1; T[B.bocca] = Math.max(T[B.bocca], (.14 + .40 * scoppia) * k + q * .10); T[B.occhi] = Math.max(T[B.occhi], (.18 + .42 * scoppia) * k)
  T[B.sx] += q * 2 + (3 + 15 * giu - 7 * su) * k; T[B.tx] += (7 * giu - 15 * su) * k - q * 1.2; T[B.sz] += 4 * k * sin(t * .8 + c.s); T[B.tz] += 5 * k * sin(t * .8 + c.s + 1)
  for (const o of [B.spL, B.spR]) T[o] += q * 4 + (4 + 5 * scoppia) * k
}

// ───────── Il ballo: figure di quattro battiti scelte a caso con memoria, ampiezza e anticipo di ciascuno
const colpo = (b) => { const f = frac(b); return 1 - Math.pow(abs(f * 2 - 1), 1.6) }   // 0 sul battito, 1 a metà: le ginocchia
export const FIGURE = {
  rimbalzo(c, b, e) { const T = c.T, l = sin(b * PI); T[B.bx] += l * .05 * e; T[B.brz] += -l * 5 * e; T[B.sz] += l * 7 * e; for (const i of [0, 1]) { const s = i ? -1 : 1; c.mano(i, s * .24, 1.16 + .08 * sin(b * TAU + i * PI) * e, .26 + .05 * l * s); c.palmo(i, -s * .3, .5, .85, -s * .9, 0, -.4); c.dita(i, .75, .6); c.gomito(i, s * .9, -.8, -.3) } T[B.sy] += l * 9 * e },
  alCielo(c, b, e) { const T = c.T, k = colpo(b * .5); for (const i of [0, 1]) { const s = i ? -1 : 1; c.mano(i, s * (.24 + .06 * sin(b * PI + i)), 1.90 + .11 * k * e, .10 + .06 * sin(b * TAU * .5 + i * 2)); c.palmo(i, s * .15, 1, .12, -s * .2, .1, 1); c.dita(i, .12, .1); c.gomito(i, s, .1, -.2); T[i ? B.ditaR : B.ditaL] = .8 } T[B.spL] += 17; T[B.spR] += 17; T[B.tx] -= 12; T[B.sz] += sin(b * PI * .5) * 9 * e; T[B.stupore] = .4 },
  pugno(c, b, e) { const T = c.T, i = Math.floor(b / 4 + c.s) & 1, s = i ? -1 : 1, k = Math.pow(colpo(b + .5), .7); cambiaMano(c, i); c.mano(i, s * .20, lerp(1.45, 2.02, k), .16 + .05 * k); c.palmo(i, 0, 1, .15, -s, 0, .2); c.dita(i, 1, .8); c.gomito(i, s, -.3, .1); T[i ? B.spR : B.spL] += 20 * k; const j = 1 - i; c.mano(j, -s * .26, 1.08, .20); c.palmo(j, s * .4, .1, .9, s, 0, 0); c.dita(j, .9, .7); T[B.sz] += -s * 6; T[B.tx] -= 7; T[B.bocca] = Math.max(T[B.bocca], k * .7) },
  battimani(c, b, e) { c.presto = 1; const T = c.T, f = frac(b + .10), a = f < .22 ? 1 - f / .22 : f > .72 ? (f - .72) / .28 : 0, k = a * a * (3 - 2 * a), giro = b / 8 + c.s, n = Math.floor(giro) & 1, su = liscio(0, .16, frac(giro)), alto = .42 * (n ? su : 1 - su); for (const i of [0, 1]) { const s = i ? -1 : 1; c.mano(i, s * lerp(.17, .024, k), 1.33 + alto + (i ? .012 : 0), .32 - alto * .25); c.palmo(i, -s * .12, .72, .7 - alto, -s, .05, 0); c.dita(i, .08, .05); c.gomito(i, s, -.7, -.1) } T[B.spL] += alto * 30; T[B.spR] += alto * 30; T[B.sx] += 3 * k },
  dito(c, b, e) { const cambio = frac(b / 2); c.presto *= liscio(.04, .3, cambio) * (1 - liscio(.72, .9, cambio)); const T = c.T, i = Math.floor(b / 2) & 1, /* il braccio che ha finito scende, non cade */ s = i ? -1 : 1, k = c.mente ? .8 + .2 * sin(PI * cambio) : liscio(0, .35, frac(b / 2) * 2); cambiaMano(c, i); c.mano(i, s * .52, lerp(1.2, 1.86, k), .14); c.palmo(i, s * .7, .8, .2, 0, .2, 1); c.dita(i, .55, .6); c.gomito(i, s, -.2, -.3); const j = 1 - i; c.mano(j, -s * .17, 1.02, .19); c.palmo(j, s * .8, -.2, .4, s * .2, 0, -1); c.dita(j, .5, .4); T[B.sz] += s * 11 * k * e; T[B.sy] += -s * 14 * k; T[B.bx] += -s * .06 * k; T[B.ty] += s * 28 * k; T[B.tx] -= 9 * k },
  twist(c, b, e) { const T = c.T, l = sin(b * PI); T[B.bry] += l * 24 * e; T[B.sy] += -l * 30 * e; T[B.ginocchia] += .07 * e + .03 * colpo(b); T[B.sx] += 9; for (const i of [0, 1]) { const s = i ? -1 : 1; c.mano(i, s * .25 + l * .10, 1.13 - s * l * .06, .27 - s * l * .10); c.palmo(i, -s * .3, .2, .9, -s, 0, 0); c.dita(i, .9, .7); c.gomito(i, s, -.6, -.4) } },
  chitarra(c, b, e) { const T = c.T, f = .5 + .5 * cos(b * TAU), l = sin(b * PI * .5), giro = liscio(.30, .70, .5 + .5 * sin(b * PI * .25)); c.presto = .85; T[B.sx] += lerp(17, -13, giro) + 7 * f; T[B.sz] += 9 * l; T[B.sy] += -10 + 7 * l; T[B.tx] += 17 * f - 4; T[B.tz] -= 7 * l; T[B.bz] -= .05 - .09 * giro; T[B.bx] += .045 * l; T[B.ginocchia] += .042 + .038 * f; const su = .10 * giro; c.mano(0, .44 + .03 * l, 1.20 + su + .05 * sin(b * PI), .30 - .05 * sin(b * PI)); c.palmo(0, -.2, .5, .8, -.5, .6, -.4); c.dita(0, .5 + .3 * sin(b * PI), .4); c.gomito(0, .8, -1, -.2); c.mano(1, -.07 - .05 * (1 - f), .93 + .24 * (1 - f) + su * .3, .25 + .05 * sin(b * TAU)); c.palmo(1, .8, -.3, .4, .2, 0, -1); c.dita(1, .7, .4); c.gomito(1, -1, .1, -.3); T[B.largo] += .10; T[B.broncio] = .5; T[B.bocca] = .15 + .35 * f; T[B.occhi] = .8 }, // la mano pesta le corde a ogni battuta, il busto si china e poi si inarca
  testate(c, b, e) { const T = c.T, k = .5 + .5 * cos(b * TAU), l = sin(b * PI); c.presto = .9; T[B.sx] += 5 + 27 * k * e; T[B.tx] += 33 * k * e - 13; T[B.tz] += 6 * l; T[B.sz] += 4 * l; T[B.ginocchia] += .03 + .055 * k; T[B.bz] -= .05 * k; T[B.largo] += .09; T[B.occhi] = .9; for (const i of [0, 1]) { const s = i ? -1 : 1, h = i ? 1 - k : k; c.mano(i, s * (.25 + .03 * h), 1.06 - .11 * k + .05 * h, .24 + .05 * k); c.palmo(i, -s * .32, -.66 + .2 * h, .66, -s, 0, -.4); c.dita(i, 1, .8); c.gomito(i, s, -.6, -.5) } }, // il busto va giù con la testa, le ginocchia lo seguono
  spalle(c, b, e) { const T = c.T, l = sin(b * PI); T[B.spL] += 14 * Math.max(0, l) * e; T[B.spR] += 14 * Math.max(0, -l) * e; T[B.sz] += l * 9 * e; T[B.tz] += -l * 8; T[B.bx] += l * .04; for (const i of [0, 1]) { const s = i ? -1 : 1; c.mano(i, s * .36, 1.20 + .05 * s * l, .24); c.palmo(i, s * .5, .1, .85, 0, 1, .2); c.dita(i, .2, .1); c.gomito(i, s, -.8, -.2) } },
  nuoto(c, b, e) { const T = c.T; for (const i of [0, 1]) { const s = i ? -1 : 1, a = b * PI + i * PI, x = cos(a), y = sin(a); c.mano(i, s * .22, 1.42 + .24 * y, .30 + .20 * x); c.palmo(i, 0, y * .4, 1, 0, -1, .1); c.dita(i, .1, .1); c.gomito(i, s, .2, -.3) } T[B.sy] += sin(b * PI) * 16; T[B.sx] += 8 },
}
const NOMI = Object.keys(FIGURE)
const cambiaMano = (c, i) => { const M = c.mente; if (M && M.lato !== i) { M.lato = i; M.svolta(c, 1.1) } }
/** Le braccia di chi balla senza pensarci: vicine al corpo, si portano dietro le spalle. */
const molle = (c, b, e) => { const T = c.T, l = sin(b * PI), h = caso(c.seme * 4.4), k = .5 + .5 * sin(b * PI * .5 + c.s); T[B.sz] += l * 4.5 * e; T[B.sy] += l * 6 * e; T[B.bx] += l * .03 * e; for (const i of [0, 1]) { const s = i ? -1 : 1; c.mano(i, s * (.27 + .02 * k), 1.0 + .11 * h + .035 * l * s * e, .19 + .05 * l * s * e); c.palmo(i, -s * .2, -.05, .95, -s * .95, 0, -.2); c.dita(i, .5, .4); c.gomito(i, s * .8, -.6, -.7) } }
/** Un ciclo vecchio (u = 0..1 a orologio) per chi non ha una mente; per chi ce l'ha (intenzioni.js) il gesto parte quando capita, dura x·p secondi e poi riposa da..a secondi. */
const giro = (c, nome, t, vecchio, p, x, da, a) => c.mente ? c.mente.giro(nome, t, p, x, da, a) : frac(vecchio)
/** Balla: b = battito (con decimali), coro = ritornello, hey = il colpo del coro. libera = quali mani sono libere (il bicchiere resta in mano). */
export function balla(c, b, { coro = false, hey = false, bicchiere = -1, sul = false } = {}) {
  if (c.mente) return ballaVivo(c, b, coro, hey, bicchiere, sul); const T = c.T, bb = b + (caso(c.seme * 3.1) - .5) * .24 + .05 * vaga(b * .21, c.s), qu = Math.floor(bb / 4 + c.s), e = (.55 + .75 * c.energia) * (coro ? 1.18 : .92) * (.85 + .3 * caso(qu * 7.7 + c.seme)), k = caso(c.seme * 8.3) < .28 ? colpo(bb / 2) * 1.2 : colpo(bb) // c'è chi va a tempo dimezzato
  c.riposo(); c.presto = .55; vivo(c, b * .45); T[B.ginocchia] = .035 + .065 * k * e; T[B.sorriso] = .55 + .4 * caso(qu + c.seme); T[B.aperti] = 16; T[B.largo] = .05 + .03 * caso(qu * 1.7 + c.seme); T[B.sx] = 3 + 2 * k; T[B.tx] += -2 + 6 * k * e
  let n = caso(qu * 3.3 + c.seme * 1.9) * NOMI.length | 0; if (coro) n = [1, 2, 3, 1, 4, 2][caso(qu * 5.1 + c.seme) * 6 | 0]; const prec = c.fig; if (c.qu !== qu) { c.prec = prec; c.qu = qu; c.fig = n } FIGURE[NOMI[n]](c, bb, e)
  { const u = frac(bb / 4 + c.s); c.presto *= liscio(.02, .22, u) * (1 - liscio(.86, .96, u)) } // da una figura all'altra ci si passa morbidi, poi si torna sul battito
  if (hey) { FIGURE.pugno(c, bb, e); T[B.bocca] = .9; T[B.stupore] = .6 } else if (coro) canta(c, bb, .9)
  if (bicchiere >= 0) { const s = bicchiere ? -1 : 1, su = coro ? .42 : 0; tieni(c, bicchiere, s * .30, 1.24 + su + .03 * k, .27 - su * .25, vaga(b * .4, c.s) * 7); T[bicchiere ? B.spR : B.spL] = su * 34 }
  passiBallo(c, B, b + (bb - b) * .5, e, sul, hey)
  if (hey && !sul && c.energia > .5) salta(c, frac(bb), .17 * e); else { T[B.su] = 0; c.aria = 0 }
}
/** Chi ha una mente balla a modo suo: una figura del suo stile che dura due o più frasi, le braccia di solito a metà tempo, forza che cala con la stanchezza, e non tutti saltano all'«hey». */
function ballaVivo(c, b, coro, hey, bicchiere, sul) {
  const M = c.mente, T = c.T, bb = b + (caso(c.seme * 3.1) - .5) * .24 + .07 * vaga(b * .21, c.s), piano = M.vuole === 'piano', e = (.5 + .6 * c.energia) * M.brio * (coro ? 1.1 : 1) * (1 + .16 * vaga(b * .13, c.s + 2)), n = M.figuraNuova(c, bb, coro), k = caso(c.seme * 8.3) < .4 || piano ? colpo(bb / 2) * 1.15 : colpo(bb)
  c.qu = Math.floor(bb / 4 + c.s); c.riposo(); c.presto = .10; vivo(c, b * .45); T[B.ginocchia] = .03 + .058 * k * e; T[B.sorriso] = .3 + .4 * M.brio; T[B.aperti] = 16; T[B.largo] = .05 + .03 * caso(c.seme); T[B.sx] = 3 + 2 * k * e; T[B.tx] += -2 + 4.5 * k * e
  if (n === 'molle') molle(c, bb * M.passo, e); else { FIGURE[n](c, bb * M.passo, e); c.presto = Math.min(c.presto, .16) }
  const m = hey && M.brio > .6 && caso(Math.floor(b / 4) * 3.3 + c.seme) < .30 + .5 * c.energia; if (coro && M.vuole === 'canta' || coro && caso(Math.floor(b / 32) + c.seme) < .4) canta(c, bb, .9); if (hey) { T[B.bocca] = Math.max(T[B.bocca], .7); T[B.stupore] = .5 }
  if (bicchiere >= 0) { const s = bicchiere ? -1 : 1, su = coro && M.vuole === 'canta' ? .34 : 0; tieni(c, bicchiere, s * .29, 1.16 + su + .025 * k, .27 - su * .25, vaga(b * .4, c.s) * 6); T[bicchiere ? B.spR : B.spL] = su * 30 }
  passiBallo(c, B, b + (bb - b) * .5, e, sul, m)
  if (m && !sul && c.energia > .5) salta(c, frac(bb), .13 * e); else { T[B.su] = 0; c.aria = 0 }
}
/** Il salto: carica, vola, atterra. f = 0..1 lungo il battito. */
export function salta(c, f, alto) { const v = f > .18 && f < .82 ? (f - .18) / .64 : -1, h = v >= 0 ? 4 * v * (1 - v) * alto : 0; c.T[B.su] = h; c.X[B.su] = h; c.V[B.su] = 0; c.aria = v >= 0 ? 1 : 0; c.T[B.ginocchia] = v >= 0 ? .02 : .11; c.punte = v >= 0 ? 18 * sin(PI * v) : 0 }

// ───────── Le altre azioni. Ognuna: (c, t, m) con t secondi, m = { b, coro, hey, ...dati del posto }
export const AZIONI = {
  /** Fisarmonica: le mani sui due fianchi del mantice (m.apre 0..1). */
  fisa(c, t, m) { c.riposo(); vivo(c, t); const T = c.T, b = m.b, w = m.apre = .5 + .5 * cos(PI * b), l = sin(b * PI * .5); T[B.ginocchia] = .03 + .03 * colpo(b); T[B.sz] = l * 6; T[B.bx] = l * .04; T[B.sx] = -3; T[B.tz] = -l * 7; for (const i of [0, 1]) { const s = i ? -1 : 1; c.mano(i, s * (.235 + .055 * w), 1.12, .27); c.palmo(i, -s * .35, -.15, .9, -s, 0, -.2); c.dita(i, .35 + .12 * sin(b * TAU * 2 + i), .3); c.gomito(i, s, -.7, -.3) } canta(c, b, m.coro ? 1 : .4); T[B.sorriso] = .8 },
  /** Lo sci dei bicchierini: tutti insieme lo alzano alla bocca (m.fase) e bevono. m.sci riceve quota, inclinazione e distanza. */
  scigrappa(c, t, m) { c.riposo(); vivo(c, t * .7); const T = c.T, f = m.fase, su = m.asse ? m.su : liscio(.25, .38, f) * (1 - liscio(.62, .76, f)), be = m.asse ? m.bevi : liscio(.38, .46, f) * (1 - liscio(.56, .62, f)); const y = m.alto = lerp(1.12, 1.50, su); m.bevi = be; for (const i of [0, 1]) { const s = i ? -1 : 1; c.mano(i, s * .135, y / c.k - .045, .285 - .05 * su, 1); c.palmo(i, -s * .1, .15, .95, 0, 1, -.1); c.dita(i, .45, .3); c.gomito(i, s, -.8, -.1) } T[B.spL] = T[B.spR] = 12 * su; T[B.tx] = -16 * be; T[B.sx] = -4 * be; T[B.bocca] = be * .5 + (f < .25 || f > .78 ? .4 : 0); T[B.sorriso] = f > .76 || f < .25 ? 1 : .2; if (f > .8) ridi(c, t, .7); T[B.ginocchia] += .02 * colpo(m.b) },
  /** In ginocchio accanto a chi e' caduto. m.ferito = il suo Corpo: le mani vanno davvero su di lui. */
  soccorre(c, t, m) {
    c.riposo(); vivo(c, t * 1.6); const T = c.T, j = c.seme & 1, u = frac(t / 5.2 + c.s), scuote = liscio(.04, .10, u) * (1 - liscio(.30, .38, u)), cerca = liscio(.62, .68, u) * (1 - liscio(.86, .94, u)), onda = sin(t * 11) * scuote; c.ginocchio = 1
    T[B.by] = .53 - c.posa.L.bacino; T[B.bz] = .02; T[B.sx] = 36 - 14 * cerca + 2.5 * onda; T[B.brx] = 9; T[B.tx] = 14 - 12 * cerca; T[B.ty] = 0; T[B.sy] += (j ? -1 : 1) * 6; if (m.ferito && maniAlFerito(c, t, m, B)) return
    T[B.stupore] = .7; T[B.broncio] = .8; T[B.bocca] = Math.max(.10, (.15 + .4 * abs(sin(t * 8.3))) * Math.max(scuote, cerca))
    posa1(c, 1 - j, 1, [.17, .36 + .014 * onda, .50 + .022 * onda], [-.15, -.45, .85], [0, -.95, -.3], [.35, .3], [1, -.3, -.4]); posa1(c, j, 1, [.05, lerp(.34, .42, cerca), lerp(.53, .47, cerca)], [-.35, -.35, .85], [-.1, -.95, -.3], [.18, .15], [1, -.25, -.35]); T[B.mL] = T[B.mR] = 1
    if (cerca > .5) { posa1(c, j, cerca, [.11, 1.02, .40], [.05, .95, .25], [0, -.1, 1], [.1, .1], [1, -.7, .1]); T[B.ty] += (caso(Math.floor(t / 5.2 + c.s) * 3.1) - .5) * 80 }
    if (m.da) c.guarda(m.da.x, m.da.y ?? 1, m.da.z, .75 * cerca)
  },
  /** A terra: molle, le braccia finiscono dove capita; m.ang 0..1 quanto e' caduto, m.come. */
  giu(c, t, m) { c.riposo(); const T = c.T, g = m.ang, v = m.verso; T[B.occhi] = g > .9 ? .9 : 0; T[B.stupore] = 1 - g; T[B.bocca] = .35 * (1 - g) + .15; T[B.sx] = v > 0 ? -14 * g : 10 * (1 - g); T[B.tx] = v > 0 ? -18 * g : 22 * (1 - g) - 6; T[B.ty] = 34 * g * (caso(c.seme) > .5 ? 1 : -1); T[B.sz] = 6 * g * sin(c.s); for (const i of [0, 1]) { const s = i ? -1 : 1, q = caso(c.seme * 3 + i); c.mano(i, s * lerp(.55, .38 + .22 * q, g), lerp(1.35, .95 + .75 * q, g), v > 0 ? .10 : lerp(.35, -.06, g)); c.palmo(i, s * .6, .7 * (q - .3), 0, 0, 0, v > 0 ? 1 : -1); c.dita(i, .3, .2) } if (m.muove) { const e = sin(t * 1.7) * m.muove; T[B.sx] += 5 * e; T[B.broncio] = 1; c.mano(0, .06, 1.12, .16); c.palmo(0, -.9, 0, .1, 0, 0, -1) } },
  sta(c, t, m) { c.riposo(); vivo(c, t); if (m.mani === 'tasche') for (const i of [0, 1]) { const s = i ? -1 : 1; c.mano(i, s * .215, .985, .075); c.palmo(i, -s * .25, -.8, .5, -s * .8, 0, -.4); c.dita(i, .25, .2); c.gomito(i, s, -.1, -.8) } else if (m.mani === 'conserte') conserte(c, 1); else if (m.libere) daFermo(c, t); c.T[B.ginocchia] += .012 * colpo((m.b ?? 0)) * (m.dentro ?? .5) },
  balla(c, t, m) { balla(c, m.b, m) },
  /** Parla con chi ha davanti: le mani accompagnano, si ferma ad ascoltare, ride. */
  parla(c, t, m) { AZIONI.sta(c, t, m); c.parlava = t; spazioGiacca(c, B, m); const T = c.T, M = c.mente, fase = M ? M.fase : turnoVivo(t, c.s), turno = frac(fase) < .5, u = t * 1.4 + c.s; if (M) { if (M.voce > .03) canta(c, t * 2.1 + c.s, .55 * M.voce); if (M.rido > .02) ridi(c, t, .85 * M.rido) } if (turno) { maniInAscolto(c, B); if (!M) canta(c, t * 2.1 + c.s, .55); for (const i of [0, 1]) { if (i === (m.bicchiere ?? -1)) continue; const s = i ? -1 : 1, G = M?.gesto, g = liscio(.1, .7, vaga(u * .8, c.s + i * 4) * .5 + .5) * (G ? i ? G.R : G.L : 1); c.mano(i, s * (.25 + .06 * vaga(u, i)), lerp(.96, 1.22, g) + (G ? G.alto * g : 0), lerp(.12, .34, g)); c.palmo(i, -s * .1, .25 * g - .4 * (1 - g), .9, -s * .6, .7 * g, 0); c.dita(i, .22 + .1 * vaga(u, i + 9), .2) } T[B.tx] += (M ? 2.2 : 4) * sin(u * 2.3) } else if (!M) { T[B.tx] += 3 * sin(t * 2.6 + c.s) * liscio(.6, .9, vaga(t * .5, c.s) * .5 + .5); if (frac(t * .057 + c.s * .7) < .22) ridi(c, t, .8) } conversazione(c, B, m, fase); if (m.bicchiere >= 0) beveOgniTanto(c, t, m) },
  beve(c, t, m) { AZIONI.sta(c, t, m); beveOgniTanto(c, t, m) },
  /** Brindisi: m.punto = dove si toccano i bicchieri (gruppo), m.fase 0..1 lungo il giro. */
  brinda(c, t, m) {
    c.riposo(); vivo(c, t * .8); const T = c.T, i = m.bicchiere ?? 1, s = i ? -1 : 1, f = m.fase, su = liscio(.02, .13, f) * (1 - liscio(.27, .34, f)), be = liscio(.33, .40, f) * (1 - liscio(.60, .67, f)); T[B.sorriso] = .8; T[B.ginocchia] += .02 * colpo(m.b ?? 0)
    if (be > .01) bevi(c, i, be, m.pieno ?? 1); else { tieni(c, i, s * .24, 1.16, .30, vaga(t, c.s) * 4); if (su > 0) { const p = c.locale(H2, m.punto.x, m.punto.y, m.punto.z), tocca = 1 + .10 * Math.max(0, sin((f - .13) * 80)) * (f > .13 && f < .22 ? 1 : 0) * 0, px = p.x - s * -.055 * 0, d = Math.hypot(p.x, p.z) || 1, rx = p.x / d, rz = p.z / d, fuori = .175 + .05 * (1 - liscio(.12, .145, f)) + .012 * abs(sin((f - .14) * 60)) * (f > .15 && f < .25 ? 1 : 0); T[i ? B.mR : B.mL] = su; const o = i ? B.R : B.L; T[o] = lerp(T[o], p.x - rx * fuori + s * .015, su); T[o + 1] = lerp(T[o + 1], p.y - .02, su); T[o + 2] = lerp(T[o + 2], p.z - rz * fuori, su); T[i ? B.spR : B.spL] += su * 14; canta(c, (m.b ?? t * 2), su * .9); T[B.sz] += -s * 3 * su } }
    if (m.centro) c.guarda(m.centro.x, m.centro.y, m.centro.z, .8); const j = 1 - i; if (f > .7) { AZIONIgesto(c, j, t) } },
  /** Seduto: m.quota = altezza del sedile (sopra c.y), m.tavolo = altezza del piano, m.fa = mangia|beve|parla|canta|dorme|ride. */
  siede(c, t, m) {
    c.riposo(); const T = c.T, k = c.k, tav = (m.tavolo ?? .82) / k, sed = (m.quota ?? .47) / k; c.siede = 1; c.suPanca = true; if (k >= .8) c.panca = m.panca; const F = c.posa.forma ?? {}, pieno = rialzo(F); /* chi è più pieno siede un dito più su, se no affonda nella panca */ T[B.by] = sed + .095 + pieno / k - c.posa.L.bacino; T[B.bz] = -.02; T[B.ginocchia] = 0; T[B.largo] = .09 + .03 * vaga(t * .1, c.s); vivo(c, t * .8); T[B.ginocchia] = 0; T[B.brz] *= .28; T[B.bx] *= .4; T[B.sx] += 9; T[B.brx] = -4
    if (m.panca) appoggioPanca(c,B)
    const appoggia = (i, x = .22, z = .40, y = 0) => { const s = i ? -1 : 1; c.mano(i, s * x, tav + .035 + y, z, 1); c.palmo(i, -s * .55, -.06, .85, 0, -1, 0); c.dita(i, .28, .2); c.gomito(i, s, -.35, -.5) }
    const fa = m.ora ?? m.fa ?? 'parla', i = fa === 'parla' && m.bicchiere === -1 ? 0 : m.bicchiere ?? 1; appoggia(0); appoggia(1)
    if (fa === 'mangia') {   // forchetta nella destra: infilza, porta alla bocca, mastica
      const p = 5.2 + 1.6 * caso(c.seme), u = frac(t / p + c.s), g = liscio(.0, .12, u) * (1 - liscio(.20, .30, u)), bo = liscio(.34, .46, u) * (1 - liscio(.55, .66, u)); c.mano(1, lerp(-.12, -.045, bo), lerp(tav + .115 - .035 * g, 1.560, bo), lerp(.40, .262, bo), 1 - bo); c.palmo(1, .45 + .2 * bo, -.55 * (1 - bo) + .15 * bo, .7 - .5 * bo, .5, -.6, -.4 - .3 * bo); c.dita(1, .72, .7); c.gomito(1, -1, -.35, -.2); c.mano(0, .17, tav + .10, .39, 1); c.palmo(0, -.4, -.55, .75, -.3, -.8, -.2); c.dita(0, .72, .7); T[B.sx] += 8 + 5 * bo; T[B.tx] += 9 - 6 * bo; T[B.bocca] = bo > .55 && u < .53 ? .55 : u > .56 || u < .02 ? .12 + .10 * sin(t * 8.5) : 0; T[B.sorriso] = .1; T[B.gy] = 10 * (1 - bo) }
    else if (fa === 'dorme') { T[B.sx] = 47; T[B.tx] = 19; T[B.ty] = 38; T[B.sz] = 3; T[B.occhi] = 1.15; T[B.bocca] = .22 + .1 * sin(t * 1.3); T[B.sorriso] = 0; T[B.spL] = 8; T[B.spR] = 8; T[B.sx] += 1.8 * sin(t * 1.3); c.mano(0, -.05, tav + .035, .50, 1); c.palmo(0, -.95, 0, .3, 0, -1, 0); c.mano(1, .02, tav + .055, .44, 1); c.palmo(1, .95, 0, .3, 0, -1, 0); c.gomito(0, 1, -.1, .2); c.gomito(1, -1, -.1, .2) }
    else if (fa === 'beve') { const u = frac(t / (9 + 4 * caso(c.seme)) + c.s), q = liscio(0, .10, u) * (1 - liscio(.26, .36, u)); if (q > .01) bevi(c, i, q); else { const s = i ? -1 : 1; tieni(c, i, s * .19, tav + .085, .42, 0, 1) } if (u > .4 && m.coro) canta(c, m.b, .8) }
    else if (fa === 'canta') { const M = c.mente, w = M ? .45 + .4 * caso(c.seme * 2.9) + .22 * vaga(t * .21, c.s) : 1, b = (m.b ?? 0) + (M ? .34 * (caso(c.seme * 6.3) - .5) + .1 * vaga(t * .2, c.s + 4) : 0); const l = w * sin(b * PI * .5 / (M && c.seme % 3 === 0 ? 2 : 1)), q = .5 + .5 * cos(b * TAU); c.presto = Math.max(c.presto, M ? .1 : .5); T[B.sz] += 15 * l; T[B.bx] += .04 * l; T[B.tz] -= 9 * l; T[B.sx] += 5 * q - 3; T[B.tx] += 7 * q - 3; T[B.spL] += 5 * Math.max(0, l); T[B.spR] += 5 * Math.max(0, -l); canta(c, b, m.coro ? 1 : .6); const s = i ? -1 : 1; if (m.coro && (!M || caso(Math.floor(b / 32) * 1.7 + c.seme) < .6)) { tieni(c, i, s * .22, 1.62 + (M ? .12 * caso(c.seme * 1.7) - .1 : 0) + .06 * colpo(M ? b / 2 : b), .22, 0); T[i ? B.spR : B.spL] += 14 } else tieni(c, i, s * .19, tav + .085, .42, 0, 1); const j = 1 - i; if (!m.coro) { const h = Math.max(0, colpo(M ? b / 2 : b) - .1) * (M ? liscio(-.1, .3, vaga(t * .4, c.s + 7)) : 1); c.mano(j, -s * .20, tav + .035 + h * .13, .38, 1); c.palmo(j, s * .3, .2 * h, .9, 0, -1, 0); c.dita(j, .1, .1) } }
    else if (fa === 'ride') { ridi(c, t, c.mente ? .35 + .65 * liscio(-.3, .5, vaga(t * .3, c.s)) : 1); const u = giro(c, 'batte', t, t * .16 + c.s, 6.2, .84, 6, 26); if (u < .28) { const h = Math.pow(abs(sin(t * 6)), .8) * liscio(0, .04, u) * (c.mente && frac(Math.floor(t / 5) * .381) > .4 ? 0 : 1) * (1 - liscio(.22, .28, u)); c.presto = .9; c.mano(1, -.2, tav + .035 + h * .13, .38, 1); c.palmo(1, .25, .25 * h, .9, 0, -1, 0); c.dita(1, .1, .1) } else if (u > .5 && u < .8) { const h = liscio(.5, .56, u) * (1 - liscio(.74, .8, u)); posa1(c, 1, h, [.03, 1.22, .20], [-.9, .15, -.1], [0, 0, -1], [.3, .2], [1, -.7, .2]); T[B.mR] = 1 - h } /* batte sul tavolo, poi si tiene la pancia */ }
    else if (fa === 'scarponi') { const u = sin(t * 2.2 + c.s); T[B.sx] = 46 + 3 * u; T[B.tx] = 8; for (const j of [0, 1]) { const s = j ? -1 : 1; c.mano(j, s * .075 + .09, .30 + .03 * u * s, .40, 1); c.palmo(j, -s * .4, -.7, .5, -s * .8, 0, -.4); c.dita(j, .7 + .2 * u, .6) } }
    else { const M = c.mente, fase = M ? M.fase : turnoVivo(t, c.s, .09), tur = frac(fase) < .5; if (M) { if (M.voce > .03) canta(c, t * 2 + c.s, .5 * M.voce); if (M.rido > .02) ridi(c, t, .85 * M.rido) } if (tur) { if (fa === 'parla') maniInAscolto(c, B); if (!M) canta(c, t * 2 + c.s, .5); const u = t * 1.2 + c.s, g = liscio(.2, .8, vaga(u, c.s) * .5 + .5), s = i ? 1 : -1, j = 1 - i; c.mano(j, s * .24, tav + .06 + .20 * g, .40, 1); c.palmo(j, -s * .2, .3 * g, .9, -s * .5, -.6 + 1.2 * g, 0); if (fa === 'parla') conversazione(c, B, m, fase, tav) } else if (!M && frac(t * .05 + c.s) < .25) ridi(c, t, .8); if (m.bicchiere >= 0) { const u = giro(c, 'sorso', t, t / 13 + c.s, 13, .28, 7, 32), q = liscio(0, .08, u) * (1 - liscio(.2, .28, u)); if (q > .01) bevi(c, i, q); else tieni(c, i, (i ? -1 : 1) * .19, tav + .085, .42, 0, 1) } }
    c.pianoParla = fa === 'parla' ? tav : 0
    if (c.pianoParla) appoggioAlTavolo(c, B, m, tav)
    if (m.hey && fa !== 'dorme' && fa !== 'mangia' && fa !== 'scarponi') { T[B.bocca] = .8; T[B.stupore] = .5 } if (!c.mente && m.centro && fa !== 'dorme' && fa !== 'mangia' && fa !== 'scarponi') c.guarda(m.centro.x, m.centro.y, m.centro.z, .7 + .3 * vaga(t * .3, c.s)) },
  /** Il vassoio sulla mano sinistra, la destra libera continua ad accompagnare il passo. */
  vassoio(c, t, m) { AZIONI.cammina(c, t, m); reggiVassoio(c, t, B) },
  /** Camminare con gli scarponi: passi larghi e rigidi, braccia che bilanciano. Corre se la velocità è alta. */
  cammina(c, t, m) {
    c.riposo(); vivo(c, t); const T = c.T, v = Math.hypot(c.vx, c.vz), co = liscio(2, 3.4, v), w = Math.min(1, v / .5), p = c.seme, z = caso(p * 2.7) - .5, y = caso(p * 6.1) - .5; c.va = w
    // il passo di una persona vera (passi-veri.js), chiesto un attimo prima: le molle arrivano dopo
    const f = c.ciclo(t, v) + .14 / (2 * Math.max(.25, c.piedi[0].T)), P = passo(c.s, v, f)
    for (let i = 0; i < 6; i++) T[i] = P[i] * w; T[B.bx] *= 1 + y * .7; T[B.sx] = (P[6] + 1.5 + v * .8 + 5 * z) * w; T[B.sy] = P[7] * w * (1 + z * .5); T[B.sz] = P[8] * w * (1 + z * .6); T[B.tx] += (P[9] - v * .6) * w; T[B.ty] += P[10] * w; T[B.tz] += P[11] * w
    T[B.by] += (.024 + .014 * co) * w; T[B.ginocchia] = 0; T[B.largo] = .015 + .02 * co + .018 * y
    for (const i of [0, 1]) { const s = i ? -1 : 1, o = i ? B.R : B.L, q = 12 + i * 3, g = 18 + i * 3, a = 1 + .5 * (caso(p * 3.3 + i) - .5), m0 = lerp(.02, .06, co); T[o] = lerp(T[o], P[q] + s * .012, w); T[o + 1] = lerp(T[o + 1], P[q + 1] + .05 * co, w); T[o + 2] = lerp(T[o + 2], m0 + (P[q + 2] - m0) * a * (1 + .7 * co) + .05 * co, w); T[o + 3] = lerp(T[o + 3], P[g], w); T[o + 4] = lerp(T[o + 4], P[g + 1], w); T[o + 5] = lerp(T[o + 5], P[g + 2], w); c.palmo(i, -s * .1, lerp(-1, .25, co), lerp(.32, 1, co), -s, 0, -.15); c.dita(i, lerp(.38, .85, co), .3); T[i ? B.spR : B.spL] += 2.5 * co }
    andatura(c, B, v)
    corsaInCurva(c, B, v, f)
  },
  /** La fila che balla: mani sulle spalle di chi sta davanti (m.davanti = Corpo). */
  trenino(c, t, m) { AZIONI.cammina(c, t, m); const T = c.T, b = m.b, l = c.mente ? sin(b * PI + .8 * (caso(c.seme * 2.1) - .5)) * (.5 + .55 * caso(c.seme * 7.3) + .25 * vaga(t * .3, c.s)) : sin(b * PI); T[B.bx] += l * .05; T[B.sz] += l * 8; T[B.brz] -= l * 6; T[B.sorriso] = .9; canta(c, b, m.coro ? 1 : .5); if (m.davanti) { const d = m.davanti; for (const i of [0, 1]) { d.posa.punto(H2, i ? 'R_UpperArm' : 'L_UpperArm', (i ? .03 : -.03), .062, -.045); const p = c.locale(H, H2.x, H2.y, H2.z); c.mano(i, p.x, p.y, p.z - .055, 1); c.palmo(i, 0, -.12, 1, 0, -1, -.1); c.dita(i, .35, .3); c.gomito(i, i ? -.8 : .8, -1, 0) } } else { FIGURE[m.coro ? 'pugno' : 'nuoto'](c, b, 1) } },
  /** A braccetto: m.vicini = [sinistra, destra] Corpi o null; dondolano insieme. */
  abbraccio(c, t, m) { c.riposo(); vivo(c, t * .6); const T = c.T, b = m.b, l = sin(b * PI * .5 + (m.sfaso ?? 0)) * (c.mente ? .7 + .5 * vaga(b * .06, 3) : 1); T[B.bx] = l * .075; T[B.sz] = l * 9; T[B.brz] = -l * 5; T[B.ginocchia] = .03 + .04 * colpo(b); T[B.sorriso] = .85; canta(c, b, m.coro ? 1 : .6); T[B.tz] = -l * 8; for (const i of [0, 1]) { const v = m.vicini[i]; if (!v) { if (m.bicchiere === i) tieni(c, i, (i ? -1 : 1) * .27, m.coro ? 1.62 : 1.2, .24, l * 8); continue } const s = i ? -1 : 1, sopra = !m.catena && Math.abs(c.k - v.k) > .004 ? c.k > v.k : i === 0 // il più alto passa dietro le spalle fino a quella lontana, l'altro cinge la vita: le braccia non si attraversano
    if (sopra) { v.posa.punto(H2, i ? 'R_UpperArm' : 'L_UpperArm', s * .02, .035, -.115); const p = c.locale(H, H2.x, H2.y, H2.z), d = Math.hypot(p.x, p.z), q = Math.min(1, .66 / Math.max(.01, d)); c.mano(i, p.x * q, p.y + .02, p.z * q - .035, 1); c.palmo(i, s * .9, -.35, .30, 0, -.25, 1); c.dita(i, .35, .25); c.gomito(i, s * .1, .75, -1); T[i ? B.spR : B.spL] += 15 } else { v.posa.punto(H2, 'Spine1', s * .055, -.02, -.165); const p = c.locale(H, H2.x, H2.y, H2.z); c.mano(i, p.x, p.y, p.z, 1); c.palmo(i, s * .95, -.05, .15, 0, 0, 1); c.dita(i, .25, .2); c.gomito(i, s * .2, -.7, -1) } } },
  /** Il disc jockey: una mano sul piatto, l'altra sulla cuffia o in aria. */
  dj(c, t, m) { c.riposo(); vivo(c, t); c.presto = .6; const T = c.T, b = m.b, k = colpo(b), q = c.mente ? caso(Math.floor(b / 20 + c.s) * 2.3) * 4 | 0 : Math.floor(b / 8 + c.s) % 4; if (c.mente) { c.presto = .12; if (c.mente.qdj !== q) { c.mente.qdj = q; c.mente.svolta(c, 1.2) } } T[B.ginocchia] = .03 + .04 * k; T[B.tx] += 10 * k; T[B.sx] = 9; c.mano(1, -.24 + .03 * sin(b * TAU), (m.tavolo ?? 1.0) / c.k + .05, .42, 1); c.palmo(1, .2, -.15, 1, 0, -1, 0); c.dita(1, .25, .1); if (q === 0) { c.mano(0, .162, 1.565, .075); c.palmo(0, -.12, .92, -.36, -1, -.1, 0); c.dita(0, .22, .35); c.gomito(0, .75, -1, .25); T[B.tz] = -13; T[B.ty] += 9; T[B.spL] = 10 } else if (m.coro || q === 2) FIGURE_su(c, 0, b); else { c.mano(0, .26, (m.tavolo ?? 1.0) / c.k + .05, .42, 1); c.palmo(0, -.2, -.15, 1, 0, -1, 0); c.dita(0, .3, .2) } T[B.sorriso] = .6; if (m.hey) T[B.bocca] = .8 },
  /** Sta male: barcolla, si appoggia, si piega; m.fase 0..1. */
  male(c, t, m) { c.riposo(); vivo(c, t); const T = c.T, f = m.fase, g = liscio(.27, .33, f) * (1 - liscio(.52, .62, f)), e = Math.max(0, sin((f - .33) * 60)) * g; T[B.sz] += 9 * sin(t * 1.1) * (1 - g); T[B.bx] += .06 * sin(t * 1.1) * (1 - g); T[B.tz] += 10 * sin(t * .8); T[B.sx] = 8 + 54 * g + 7 * e; T[B.brx] = 16 * g; T[B.bz] = -.11 * g; T[B.tx] = 6 + 12 * g; T[B.ginocchia] = .02 + .09 * g; T[B.largo] = .05 + .06 * g; T[B.occhi] = Math.max(T[B.occhi], .45 + .35 * g); T[B.broncio] = 1; T[B.sorriso] = 0; T[B.bocca] = g * (.4 + .4 * e); if (m.muro) { const p = c.locale(H, m.muro.x, m.muro.y, m.muro.z); c.mano(0, p.x, p.y, p.z, 1); c.palmo(0, .1, .8, .5, 0, 0, 1); c.dita(0, .1, .1) } else { posa1(c, 0, 1, [lerp(.235, .165, g), lerp(.94, .60, g), lerp(.13, .215, g)], [-.10, lerp(-.95, -.72, g), lerp(.25, .62, g)], [lerp(-.9, -.2, g), -.45 * g, lerp(-.3, -.85, g)], [.22, .25], [1, -.2, -.5]); T[B.mL] = g } posa1(c, 1, 1, [.085, lerp(1.13, 1.10, g) + .012 * sin(t * 2.3), .232 + .012 * e], [-.95, -.05, -.20], [-.15, 0, -1], [.34, .25], [1, -.75, .25]) },
  /** Foto a se stessi: telefono in alto a destra, faccia vicina a quella dell'amico. */
  selfie(c, t, m) { c.riposo(); vivo(c, t * .7); const T = c.T, i = m.tiene ? 1 : 0, s = i ? -1 : 1; if (m.tiene) { c.mano(1, -.30, 1.70, .52); c.palmo(1, .15, .95, .15, .25, -.15, -1); c.dita(1, .55, .5); c.gomito(1, -1, -.9, .1); T[B.spR] = 15; T[B.sy] = 9 } const q = frac(t * .13 + c.s) , pos = Math.floor(t * .26) % 3; const j = m.tiene ? 0 : 1; if (pos === 0) { const w = j ? -1 : 1; c.mano(j, w * .22, 1.52, .22); c.palmo(j, 0, 1, .1, 0, 0, 1); c.dita(j, .0, .7) } else if (pos === 1 && m.vicino) { m.vicino.posa.punto(H2, j ? 'L_UpperArm' : 'R_UpperArm', 0, .06, -.05); const p = c.locale(H, H2.x, H2.y, H2.z); c.mano(j, p.x, p.y, p.z, 1) } T[B.sorriso] = 1; T[B.bocca] = .25; T[B.tz] = (m.tiene ? 1 : -1) * 9; T[B.stupore] = pos === 2 ? .8 : .2; if (m.obiettivo) c.guarda(m.obiettivo.x, m.obiettivo.y, m.obiettivo.z, .95) },
  fuma(c, t, m) { AZIONI.sta(c, t, VUOTO); if (c.mente?.voce > .03) canta(c, t * 2.1 + c.s, .5 * c.mente.voce); const u = giro(c, 'fuma', t, t / 8.5 + c.s, 8.5, .56, 5, 24), k = liscio(0, .12, u) * (1 - liscio(.24, .36, u)); c.mano(1, lerp(-.22, -.050, k), lerp(1.12, 1.492, k), lerp(.24, .222, k)); c.palmo(1, lerp(.3, .55, k), lerp(.3, .75, k), lerp(.9, -.25, k), lerp(.8, .3, k), 0, lerp(-.5, -1, k)); c.dita(1, .28, .5); c.gomito(1, -.8, -1, 0); c.T[B.bocca] = u > .36 && u < .52 ? .28 : 0; c.T[B.tx] -= u > .36 && u < .52 ? 11 : 0; c.fumo = u > .37 && u < .50 ? 1 : 0; c.mano(0, .12, 1.10, .20); c.palmo(0, -.9, 0, .2, 0, 0, -1) },
  scalda(c, t, m) {
    AZIONI.sta(c, t, VUOTO); if (c.mente?.voce > .03) canta(c, t * 2.1 + c.s, .5 * c.mente.voce); const T = c.T, g = c.mente ? scaldaVivo(c.mente, t) : frac(t / 9.5 + c.s), sfrega = liscio(0, .05, g) * (1 - liscio(.34, .42, g)), volta = liscio(.68, .76, g) * (1 - liscio(.93, 1, g)), u = sin(t * 9.5 + c.s) * sfrega; c.presto = .8 * sfrega
    for (const i of [0, 1]) { const s = i ? -1 : 1, v = vaga(t * .7, c.s + i * 4) * .012; posa1(c, i, 1, [lerp(.155 + v, .036, sfrega), lerp(1.06 + v, 1.13, sfrega), lerp(.46, .33, sfrega) + s * u * .040], [lerp(-.08, -.10, sfrega), lerp(lerp(.42, -.1, volta), .38, sfrega), .9], [lerp(0, -1, sfrega), lerp(lerp(-.85, .9, volta), 0, sfrega), lerp(lerp(.45, .1, volta), 0, sfrega)], [lerp(.10, .16, sfrega), .12], [1, -.9, -.2]) }
    T[B.sx] += 9 + 2 * sfrega; T[B.tx] += 6; T[B.spL] += 6 + 5 * sfrega; T[B.spR] += 6 + 5 * sfrega; T[B.bocca] = Math.max(T[B.bocca], .22 * liscio(.10, .14, g) * (1 - liscio(.20, .24, g)))
  },
  /** Gli ospiti stesi sul telo, mani in grembo o dietro la nuca. */
  sdraio(c, t, m) { sdraio(c, t, m, B) },
  /** Cade dalla panca e si rialza: m.fase 0..1. */
  casca(c, t, m) { c.riposo(); const T = c.T, f = m.fase, g = liscio(.05, .16, f) * (1 - liscio(.62, .92, f)); T[B.by] = -.70 * g; T[B.brx] = -58 * g; T[B.bz] = -.30 * g; T[B.sx] = 22 * g; T[B.tx] = 16 * g; T[B.stupore] = f < .2 ? 1 : .2; T[B.bocca] = f < .2 ? .9 : .4; if (f > .22 && f < .7) ridi(c, t, 1); T[B.sx] = 20 * g; const w = f < .16 ? sin(t * 22) : 0; for (const i of [0, 1]) { const s = i ? -1 : 1; c.mano(i, s * lerp(.62, .40, g), lerp(1.55, .13, g) + w * .1 * s, lerp(.1, -.50, g), g); c.palmo(i, s * .4, -.3 * g, .8 - 1.2 * g, 0, -1, 0); c.dita(i, .08, .1) } c.siede = g > .2 ? 1 : 0 },
  /** Balla sulla panca finché non perde l'equilibrio: cade di lato, ride, si rialza, risale. m.dx, m.dz = da che parte si cade. */
  instabile(c, t, m) { const f = frac(t / 31 + c.s * .1), u = (f - .72) / .28; if (f < .72) { if (m.giu) { m.giu = false; c.x = m.x0; c.z = m.z0; c.y = m.y0 } SUL.coro = m.coro; balla(c, m.b, SUL); if (f > .66) { const q = (f - .66) / .06; c.T[B.sz] += 26 * q * sin(t * 9); c.T[B.brz] += 12 * q * sin(t * 9 + .6); c.T[B.stupore] = q } } else { if (!m.giu) { m.giu = true; c.nuovo = false } const k = liscio(0, .10, u), su = liscio(.88, .98, u); c.x = m.x0 + m.dx * k * (1 - su); c.z = m.z0 + m.dz * k * (1 - su); c.y = lerp(m.y0, 0, liscio(.02, .11, u)) * (1 - su) + m.y0 * su; AZIONI.casca(c, t, { fase: Math.min(1, u * 1.08) }) } },
  /** Nella tinozza calda: seduti nell'acqua, braccia sul bordo. */
  bagno(c, t, m) { AZIONI.siede(c, t, { ...m, tavolo: 1.02, quota: .42 }); const T = c.T; for (const i of [0, 1]) { if (i === (m.bicchiere ?? -1) && T[(i ? B.R : B.L) + 1] > 1.2) continue; const s = i ? -1 : 1; c.mano(i, s * .52, 1.05, -.05, 1); c.palmo(i, s, -.2, .2, 0, -1, 0); c.dita(i, .3, .2); c.gomito(i, s * .4, -.5, -1) } T[B.sx] -= 14; if (m.bicchiere >= 0) { const u = giro(c, 'sorso', t, t / 11 + c.s, 12, .28, 8, 36), q = liscio(0, .08, u) * (1 - liscio(.2, .28, u)); bevi(c, m.bicchiere, Math.max(.0, q)) } },
  /** Paura: si copre, si guarda attorno. m.come = copre | ferma | filma | sotto, e per chi scappa davvero (panico-piedi.js) sobbalzo | basso | muro | fiato.
   *  m.f secondi dal sobbalzo, m.gesto 0..3 il suo modo, m.sbircia 0..1 si sporge a guardare, m.tiene 0..1 mani sulla testa, m.scossa 0..1 un altro colpo. */
  paura(c, t, m) {
    c.riposo(); vivo(c, t * 2.2); const T = c.T, tre = sin(t * 31 + c.s) * .5 * (.6 + .4 * vaga(t * 1.7, c.s)), come = m.come ?? 'copre', K = m.scossa || 0; T[B.stupore] = 1; T[B.sorriso] = 0; T[B.broncio] = .8; T[B.bocca] = .35 + .3 * abs(sin(t * 2.7 + c.s)); T[B.sx] = 14 + tre
    if (come === 'copre' || come === 'sotto') { c.protegge = true; const g = come === 'sotto' ? 1 : .55; giuInTesta(c, g, 1) }
    else if (come === 'filma') { c.mano(1, -.10, 1.55, .42); c.palmo(1, .2, .95, .1, .3, 0, -1); c.dita(1, .55, .5); T[B.sx] = 4; T[B.bocca] = .5 }
    else if (come === 'sobbalzo') {
      // un colpo solo: ginocchia e spalle, poi ci si raddrizza a metà, ancora raccolti. Le mani vanno dove le porta l'istinto, e ognuno ha il suo
      const f = m.f ?? 0, su = liscio(0, .13, f), g = su * (1 - .62 * liscio(.28, .85, f)), v = (m.gesto ?? 0) & 3, l = c.seme & 1; T[B.ginocchia] = .20 * g; T[B.bz] = -.05 * g; T[B.brx] = 7 * g; T[B.sx] = 5 + 21 * g + tre; T[B.sy] += (l ? -9 : 9) * g; T[B.tx] += 12 * g; T[B.largo] += .05 * su; T[B.occhi] = Math.max(T[B.occhi], liscio(.02, .08, f) * (1 - liscio(.16, .26, f))); T[B.spL] = T[B.spR] = 5 + 19 * g
      if (v === 0) for (const i of [0, 1]) posa1(c, i, su, [.205, lerp(1.24, 1.47, g), .235], [-.25, .9, .1], [-.2, 0, 1], [.12, .2], [1, -.7, -.1])           // le mani avanti, i palmi fuori
      else if (v === 1) { posa1(c, l, su, [.02, 1.30, .165], [-.85, .35, .1], [0, 0, -1], [.35, .3], [1, -.75, .1]); posa1(c, 1 - l, su * .8, [.23, 1.08, .24], [-.5, .1, .8], [-.4, -.9, 0], [.3, .3], [1, -.6, -.3]) }  // una sul petto
      else if (v === 2) { c.protegge = g > .3; for (const i of [0, 1]) posa1(c, i, su * lerp(.75, 1, g), [.135, lerp(1.50, 1.655, g), lerp(.17, .06, g)], [-.35, .9, -.2], [-.9, 0, -.3], [.2, .2], [1, -.35, .35]) }                 // alle orecchie
      else posa1(c, l, su, [.075, 1.60, .20], [-.7, .5, -.2], [0, -.2, -1], [.2, .25], [1, -.3, .5])                                                          // un braccio davanti al viso
    } else if (come === 'basso') {
      const s = m.sbircia || 0, e = liscio(0, .45, m.f ?? 1), h = Math.max(K, (m.tiene ?? 0) * (1 - s)) * e, l = c.seme & 1; c.protegge = h > .35; giuInTesta(c, lerp(.92, .55, s) * lerp(.3, 1, e), h); T[B.sx] = lerp(T[B.sx], 20, s); T[B.brz] += (l ? 1 : -1) * 4 * s; T[B.tx] -= 10 * s; T[B.sx] += tre + 6 * K
      if (h < .99) { const q = 1 - h; posa1(c, l, q, [.17, .74, .36], [-.15, -.35, .95], [-.2, -.95, -.2], [.25, .25], [1, .1, -.3]); posa1(c, 1 - l, q, [.13, .83, .33], [-.6, -.1, .8], [-.1, -.8, -.5], [.35, .3], [1, -.2, -.3]); gomitiLarghi(c, h) }              // le mani sulle ginocchia
    } else if (come === 'muro') {
      // le spalle contro il muro, le ginocchia molli, i palmi all'indietro; per guardare si sporge di fianco con la testa e una spalla
      const s = m.sbircia || 0, l = c.seme & 1 ? 1 : -1, h = Math.max(K, (m.tiene ?? 0) * .8 * (1 - s)); T[B.ginocchia] = .10 + .10 * h; T[B.sx] = 1 + 9 * h + tre; T[B.bz] = -.05; T[B.largo] = .05; T[B.sz] = l * -13 * s; T[B.bx] = l * .07 * s; T[B.ty] = l * lerp(24, 74, s); T[B.sy] = l * 17 * s; T[B.tx] = lerp(2, -2, s); T[B.spL] = T[B.spR] = 6 + 9 * h
      for (const i of [0, 1]) { posa1(c, i, 1, [.31, .95, -.07], [.25, -.93, .1], [0, 0, -1], [.05, .1], [1, .1, -.7]); if (h > .02 && (i === (c.seme >> 1 & 1) || K)) posa1(c, i, h, [.04, 1.33, .15], [-.8, .45, .1], [0, 0, -1], [.4, .3], [1, -.8, .1]) }
      c.protegge = false; if (s < .05) { T[B.occhi] = Math.max(T[B.occhi], .55 * h) } return
    } else if (come === 'fiato') {
      const s = m.sbircia || 0, r = sin(t * 5.6 + c.s), l = c.seme & 1; T[B.ginocchia] = .13; T[B.brx] = 12; T[B.sx] = lerp(33, 14, s) + 3.2 * r; T[B.bz] = -.09; T[B.spL] = T[B.spR] = 8 + 5 * r; T[B.tx] = lerp(-6, -10, s); T[B.bocca] = .45 + .25 * r; T[B.largo] = .06
      for (const i of [0, 1]) posa1(c, i, i === l ? 1 - s * .9 : 1, [.185, .60, .235], [-.25, -.75, .55], [-.15, -.5, -.85], [.3, .3], [1, .15, -.5]); if (s < .3 && !K) T[B.stupore] = .4
    } else { T[B.spL] = T[B.spR] = 17; for (const i of [0, 1]) { const s = i ? -1 : 1; c.mano(i, s * .10, 1.50, .19 + tre * .01); c.palmo(i, -s * .3, .9, .1, 0, 0, -1); c.dita(i, .5, .3) } }
    if (m.da) c.guarda(m.da.x, m.da.y ?? 1.4, m.da.z, come === 'filma' ? 1 : come === 'sobbalzo' ? liscio(.12, .45, m.f ?? 1) * .95 : come === 'basso' || come === 'fiato' ? Math.max(.25, m.sbircia || 0) * (1 - .8 * K) : .5)
  },
  /** Scappare: il passo è quello vero di chi corre, la paura ci sta sopra. m.basso 0..1 quanto corre rannicchiato, m.copre 0..1 con le mani (m.mani 1 o 2) sulla testa,
   *  m.indietro −1..1 si volta a guardare, m.incia 0..1 incespica, m.scossa 0..1 il sussulto di un altro colpo. */
  corre(c, t, m) {
    AZIONI.cammina(c, t, m); raccordaCorsa(c, t, B); const T = c.T, v = Math.hypot(c.vx, c.vz), K = m.scossa || 0, b = m.basso || 0, C = Math.max(m.copre || 0, 0), I = m.incia || 0, G = m.indietro || 0, k = liscio(.8, 2.6, v), az = c.moto.az
    T[B.stupore] = 1; T[B.bocca] = .5 + .28 * sin(t * 5 + c.s); T[B.broncio] = .6; T[B.sorriso] = 0
    // il peso: chi spinge va giù col petto davanti ai piedi, chi frena si siede indietro; il bacino segue
    const spinge = liscio(.6, 4.5, az), frena = liscio(-1, -5.5, az); { const g = liscio(2.2, 3.6, v); T[B.sx] += 5 * g * liscio(1.5, .4, abs(az)) * liscio(.9, 1.7, t - (c.partito ?? -9)); T[B.brx] += 6 * spinge * g - 5 * frena } /* la schiena arriva dove arriva: il resto lo mette tutto il corpo dalle anche */ T[B.tx] -= 7 * spinge; T[B.by] -= .035 * spinge + .05 * frena; T[B.bz] -= .05 * frena
    T[B.sx] += 17 * b + 13 * K; T[B.ginocchia] += .075 * b + .07 * K; T[B.tx] += 7 * b * (1 - C) + 13 * K; T[B.spL] += 9 * b + 13 * K; T[B.spR] += 9 * b + 13 * K; T[B.brx] += 5 * b
    if (G) { const g = abs(G), s = Math.sign(G); T[B.sy] += s * 17 * g; T[B.ty] = lerp(T[B.ty], s * 62, g); T[B.tz] += -s * 5 * g; T[B.gx] = s * 16 * g; T[B.sx] -= 6 * g; T[B.tx] = lerp(T[B.tx], -T[B.sx] * .5, g) }
    if (C > .02) { const l = c.seme & 1, u = 1 + .12 * sin(t * 4.3 + c.s); c.protegge = C > .4; T[B.tx] += 10 * C; for (const i of [0, 1]) if ((m.mani ?? 2) > 1 || i === l) { const o = i ? B.R : B.L, dx = T[o], dz = T[o + 2]; posa1(c, i, C * .96, [.088, 1.705, -.015], [-.5, .5, -.6], [-.3, -.6, .4], [.25, .2], [.75 * u, -.2, 1]); T[o] += dx * .06 * C; T[o + 2] += dz * .10 * C } gomitiLarghi(c, C, m.mani > 1 ? -1 : l) }
    if (I) { T[B.sx] += 31 * I; T[B.by] -= .10 * I; T[B.ginocchia] += .07 * I; T[B.tx] -= 16 * I; T[B.sz] += (c.seme & 1 ? 8 : -8) * I; for (const i of [0, 1]) posa1(c, i, I * .9, [i === (c.seme & 1) ? .44 : .36, i === (c.seme & 1) ? 1.02 : 1.18, .44], [.25, -.1, .95], [0, -1, .1], [.08, .1], [1, -.35, -.3]) }
    lasciaGesto(c, t, B)
  },
  /** Saluta chi arriva e gli porge il bicchiere (m.verso = punto del gruppo). m.fa = saluta | offre | acclama. */
  accoglie(c, t, m) { AZIONI.sta(c, t, VUOTO); const T = c.T, fa = m.fa ?? 'saluta'; T[B.sorriso] = 1; T[B.bocca] = .35 + .3 * abs(sin(t * 3.1 + c.s)); T[B.stupore] = .5; if (fa === 'saluta') saluto(c,t,B); else if (fa === 'offre') tieni(c, m.bicchiere ?? 1, (m.bicchiere ?? 1) ? -.10 : .10, 1.25 + .055 * liscio(.1, .9, sin(t * 2.6 + c.s)), .50 + .03 * sin(t * 1.3), 4 * sin(t * 1.7)); else FIGURE.alCielo(c, t * 2.2, 1); if (fa === 'offre') T[B.sx] = 8; if (m.verso) c.guarda(m.verso.x, m.verso.y, m.verso.z, 1) },
  /** I bambini: palle di neve, pupazzo, rincorrersi. m.fa = neve | costruisce | batte */
  gioca(c, t, m) { AZIONI.cammina(c, t, m); const T = c.T, u = giro(c, 'gioca', t, t / 4.4 + c.s, 4.4, .9, .8, 8); T[B.sorriso] = 1; if (m.fa === 'neve') { const r = liscio(0, .12, u) * (1 - liscio(.22, .34, u)), la = liscio(.50, .60, u) * (1 - liscio(.64, .70, u)), l = liscio(.62, .67, u) * (1 - liscio(.75, .9, u)); T[B.ginocchia] += .30 * r; T[B.sx] += 48 * r - 12 * la + 20 * l; T[B.sy] += -28 * la + 30 * l; c.mano(1, lerp(-.27, -.16, r) - .06 * la + .1 * l, lerp(lerp(1.05, .30, r), 1.74, Math.max(la, l * .6)), lerp(lerp(.2, .38, r), -.12, la) + .42 * l, r); c.dita(1, .6, .5); c.palla = u > .3 && u < .655 ? 1 : 0 } else if (m.fa === 'costruisce') { T[B.ginocchia] = .28; T[B.sx] = 34; for (const i of [0, 1]) { const s = i ? -1 : 1; c.mano(i, s * .17, .74 + .06 * sin(t * 3 + i * 2), .46, 1); c.palmo(i, -s * .4, .1, .8, -s * .8, 0, .2); c.dita(i, .2, .2) } } else if (m.fa === 'batte') { const M = c.mente; if (!M) FIGURE.battimani(c, t * 2, 1); else { const f = M.giro('batte', t, 5.5, 1, 3, 14) < 1; if (f !== M.batte) { M.batte = f; M.svolta(c, .8) } if (f) { FIGURE.battimani(c, t * (1.35 + .5 * M.vispo), 1); c.presto = .3 } } } },
  angelo(c, t, m) { angelo(c, t, m, B) },
  trema(c, t, m) { AZIONI.sta(c, t, VUOTO); const T = c.T, q = sin(t * 41 + c.s); T[B.spL] = T[B.spR] = 6 + q * 1.5; T[B.sx] = 13 + q; T[B.ginocchia] = .04 + .012 * sin(t * 37); T[B.bocca] = .12 + .06 * sin(t * 50); T[B.sorriso] = .4; T[B.broncio] = .4; for (const i of [0, 1]) { const s = i ? -1 : 1, f = .035 * sin(t * 13 + i * PI); c.mano(i, -s * .118, 1.245 + f + (i ? -.022 : .014), i ? .205 : .175); c.palmo(i, -s * .80, .42, -.42, s * .45, 0, -.9); c.dita(i, .42, .25); c.gomito(i, s * .8, -1, .3) } },
}
/** Fra la testa e i fianchi le mani passano col gomito in fuori: dritto davanti si ribalterebbe. */
const gomitiLarghi = (c, h, solo = -1) => { const w = 4 * h * (1 - h); if (w > .01) for (const i of [0, 1]) if (solo < 0 || solo === i) { const o = (i ? B.R : B.L) + 3, T = c.T; T[o] = lerp(T[o], i ? -1.2 : 1.2, w); T[o + 1] = lerp(T[o + 1], -.45, w); T[o + 2] = lerp(T[o + 2], .25, w) } }
/** Accucciato: g quanto in basso, h 0..1 le mani sulla testa. */
const giuInTesta = (c, g, h) => { const T = c.T; T[B.ginocchia] = .52 * g; T[B.by] = -.05 * g; T[B.sx] = 48 * g; T[B.brx] = 14 * g; T[B.bz] = -.10 * g; T[B.tx] = 16; T[B.largo] = .08; if (h > .01) for (const i of [0, 1]) posa1(c, i, h, [.095, 1.72, -.03], [-.5, .5, -.6], [-.3, -.6, .4], [.25, .2], [.6, -.2, 1]) }
const VUOTO = {}, SUL = { sul: true, coro: false }, H2 = { x: 0, y: 0, z: 0 }
const FIGURE_su = (c, i, b) => { const s = i ? -1 : 1, k = colpo(b + .5); c.mano(i, s * .25, lerp(1.75, 1.98, k), .14); c.palmo(i, 0, 1, .1, 0, 0, 1); c.dita(i, .1, .1); c.T[i ? B.spR : B.spL] = 17 }
const AZIONIgesto = (c, i, t) => { const s = i ? -1 : 1, g = vaga(t * 1.1, c.s) * .5 + .5; c.mano(i, s * .25, lerp(1.0, 1.24, g), .28); c.palmo(i, -s * .2, .3, .9, -s * .5, .7, 0) }
/** Alle mani fredde ognuno pensa a modo suo: le sfrega, o le gira verso il fuoco, mai a turno fisso. */
const scaldaVivo = (M, t) => { const u = M.giro('scalda', t, 4.2, 1, 3, 15); if (u >= 1) return .5; return caso(M.giri.scalda.n * 1.9 + M.seme) < .5 ? .44 * u : .66 + .339 * u }
const beveOgniTanto = (c, t, m) => { const i = m.bicchiere ?? 1, p = 11 + 7 * caso(c.seme * 1.3), u = giro(c, 'sorso', t, t / p + c.s * .7, p, .25, 7, 34), q = liscio(0, .07, u) * (1 - liscio(.17, .25, u)); bevi(c, i, q, m.pieno ?? 1) }

// ───────── Chi scia: le mosse di folla.js sono pose mescolate, qui prendono peso
// [da, a, prontezza, smorzamento]: il bacino segue subito, poi busto, mani e gomiti, testa; i bastoncini dondolano. Piedi e sci non si toccano.
const MOLLE_PISTA = [[0, 3, 17, .62], [3, 9, 11, .58], [9, 21, 9, .55], [41, 45, 8.5, .7], [59, 65, 9, .55], [65, 71, 7, .34], [71, 74, 15, .7]]
/** X: la mossa (vettore di folla.js), cambiata sul posto. o: dove tenere la memoria. y: quota nel mondo, per le gobbe. */
export function pesoPista(o, X, dt, y, seme = 0, fermo = false) {
  let q = o.peso; if (!q || dt <= 0 || dt > .25) { q = o.peso = { X: X.slice(), V: new Float32Array(X.length), y, vy: 0, d: 0, vd: 0, t: 7 * caso(seme) }; return }
  const n = Math.ceil(dt / .02), h = dt / n, tono = .85 + .3 * caso(seme * 3.7); q.t += dt
  const vy = (y - q.y) / dt, ay = Math.abs(y - q.y) > 1.5 ? 0 : Math.max(-14, Math.min(14, (vy - q.vy) / dt)); q.y = y; q.vy = vy
  for (let k = 0; k < n; k++) { // le gobbe le prendono le gambe: il bacino resta un po' dov'era
    q.vd += (-160 * q.d - 15 * q.vd - ay * .8) * h; q.d = Math.max(-.12, Math.min(.05, q.d + q.vd * h))
    for (const [a, b, w0, z] of MOLLE_PISTA) { const w = w0 * tono; for (let j = a; j < b; j++) { q.V[j] += (w * w * (X[j] - q.X[j]) - 2 * z * w * q.V[j]) * h; q.X[j] += q.V[j] * h } }
  }
  for (const [a, b] of MOLLE_PISTA) for (let j = a; j < b; j++) X[j] = q.X[j]
  const t = q.t, r = .006 * sin(t * (fermo ? 1.7 : 2.6)), g = fermo ? 1 : 1.6, bx = .010 * g * vaga(t * .6, seme), by = q.d + .35 * r
  const su = (i, x, yy, z) => { X[i] += x; X[i + 1] += yy; X[i + 2] += z }
  su(0, bx, by, 0); su(3, .022 * g * vaga(t * .5, seme + 3), 0, -q.d * 1.6 + r); su(6, .03 * g * vaga(t * .37, seme + 5), 0, 0)
  for (let i = 0; i < 2; i++) { const s = 11 * i + seme, mx = .012 * g * vaga(t * .8, s + 1), my = .75 * by + .013 * g * vaga(t * .9, s + 2) + r, mz = .013 * g * vaga(t * .7, s + 4), l = X[74 + i]; su(9 + i * 3, mx, my, mz); su(15 + i * 3, mx * .6, my * .9, mz * .6); su(59 + i * 3, mx, my, mz); su(65 + i * 3, .05 * g * vaga(t * 1.1, s + 6) * l, 0, .05 * g * vaga(t * .9, s + 7) * l) }
}
