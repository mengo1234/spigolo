// Dal modello di posa (33 punti) alle misure che servono a un maestro di sci.
//
// Assi del corpo: x = destra della persona, y = alto, f = avanti (verso la fotocamera quando è di fronte).
// Con una sola fotocamera la profondità è la parte meno affidabile, quindi:
//  - di fronte la piega del ginocchio si ricava soprattutto da quanto si accorcia la gamba rispetto a quando
//    stavi dritto (calibrazione), e solo in parte dalla profondità stimata dal modello;
//  - il peso avanti/indietro di fronte NON si vede (verificato in prove/tara): si misura solo di profilo.

import { Filo } from './segui.js'

export const P = {
  naso: 0, orecchioS: 7, orecchioD: 8, spallaS: 11, spallaD: 12, gomitoS: 13, gomitoD: 14, polsoS: 15, polsoD: 16,
  ancaS: 23, ancaD: 24, ginocchioS: 25, ginocchioD: 26, cavigliaS: 27, cavigliaD: 28,
  talloneS: 29, talloneD: 30, puntaS: 31, puntaD: 32,
}
const G = 180 / Math.PI
export const limita = (v, a, b) => Math.min(b, Math.max(a, v))
const media = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, f: ((a.f ?? 0) + (b.f ?? 0)) / 2 })
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)

/** Angolo interno in b, in gradi, fra i punti a-b-c nello spazio. */
function angolo(a, b, c) {
  const u = [a.x - b.x, a.y - b.y, a.f - b.f], v = [c.x - b.x, c.y - b.y, c.f - b.f]
  const n = Math.hypot(...u) * Math.hypot(...v) || 1e-6
  return Math.acos(limita((u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / n, -1, 1)) * G
}

// Quote di massa dei segmenti (Winter), per stimare il baricentro.
function baricentro(p) {
  const q = [
    [0.081, media(p[P.orecchioS], p[P.orecchioD])],
    [0.497, mescola(media(p[P.spallaS], p[P.spallaD]), media(p[P.ancaS], p[P.ancaD]), 0.5)],
    [0.028, media(p[P.spallaS], p[P.gomitoS])], [0.028, media(p[P.spallaD], p[P.gomitoD])],
    [0.022, media(p[P.gomitoS], p[P.polsoS])], [0.022, media(p[P.gomitoD], p[P.polsoD])],
    [0.1, mescola(p[P.ancaS], p[P.ginocchioS], 0.433)], [0.1, mescola(p[P.ancaD], p[P.ginocchioD], 0.433)],
    [0.061, mescola(p[P.ginocchioS], p[P.cavigliaS], 0.606)], [0.061, mescola(p[P.ginocchioD], p[P.cavigliaD], 0.606)],
  ]
  const r = { x: 0, y: 0, f: 0 }
  for (const [m, a] of q) { r.x += m * a.x; r.y += m * a.y; r.f += m * a.f }
  return r
}
const mescola = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, f: a.f + (b.f - a.f) * t })

const RESTA_SU = 500 // ms
const GOMITO_SU = 1.15 // gomito così in alto sopra le anche (in lunghezze del busto: le spalle sono a 1): il braccio è alzato anche se la mano è uscita dall'inquadratura
const OBIETTIVO = 0.714 // distanza focale tipica della fotocamera davanti, in lati lunghi dell'immagine (circa 70°)
/** I punti come li vedrebbe la stessa fotocamera tenuta in bolla: `pende` è di quanto guarda in su (radianti). */
function livella(p, pende, f) {
  if (Math.abs(pende) < 0.01) return p
  const s = Math.sin(pende), k = Math.cos(pende); return p.map((q) => { const y = q.y / f, z = Math.max(0.2, k - y * s); return { ...q, x: q.x / z, y: f * (y * k + s) / z } })
}

const CHIAVE = [P.spallaS, P.spallaD, P.ancaS, P.ancaD, P.ginocchioS, P.ginocchioD, P.cavigliaS, P.cavigliaD]

// I punti che servono davvero alle misure e allo specchio. Le anche si seguono a parte (vedi sotto).
const IMMAGINE = [0, 2, 5, 7, 8, 13, 14, 15, 16, 25, 26, 27, 28, 29, 30, 31, 32], MONDO = [11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28]
const COPPIE = [[1, 4], [2, 5], [3, 6], [7, 8], [9, 10], [11, 12], [13, 14], [15, 16], [17, 18], [19, 20], [21, 22], [23, 24], [25, 26], [27, 28], [29, 30], [31, 32]]
const filoImg = (r) => [new Filo(r, 0.18, 5.3), new Filo(r, 0.18, 5.3)] // in altezze dell'immagine
// Accelerazioni in metri al s²: le mani sono le più svelte.
const filoMondo = (i) => { const k = i >= 13 && i <= 16 ? [0.7, 15] : [0.39, 15]; return [new Filo(0.004, ...k), new Filo(0.004, ...k), new Filo(0.007, ...k)] }

// Il ritardo di fotocamera e riconoscimento si recupera andando avanti con la velocità (ms al massimo). I punti nello spazio sono più
// rumorosi e si osa meno. Il rimbalzo quando ti fermi di colpo lo toglie segui.js.
const ANTICIPO = 130, OSA = { x: 1, y: 1.1, mondo: 0.4 }
const MOLLA = 0.68 // le anche lette da sotto i vestiti ballano: gli scarti della gamba dalla sua media negli ultimi due o tre secondi contano per questa parte

export class Corpo {
  constructor() { this.fili = null; this.t = null; this.dritto = null; this.sci = null; this.scambi = 0; this.pende = 0; this.salito = { S: -1e9, D: -1e9 } }

  /** Un fotogramma del modello → punti filtrati. `aspetto` = larghezza / altezza dell'immagine. */
  leggi(punti, mondo, aspetto, t) {
    if (!punti?.length) return null
    const buco = this.t === null ? 0 : t - this.t
    if (buco > 400) this.fili = this.lente = this.svela = null
    const dt = limita(this.t === null ? 1 / 30 : buco / 1000, 1 / 200, 0.4); this.t = t; this.aspetto = aspetto
    const p = punti.map((a) => ({ x: -(a.x - 0.5) * aspetto, y: 0.5 - a.y, v: a.visibility ?? 1 })), w = mondo.map((b) => ({ x: -b.x, y: -b.y, f: -b.z }))
    // Quanto si vede un punto il modello lo dice già smorzato (nove decimi di prima, uno di adesso): una mano sparita resta "vista" per dieci letture,
    // su un telefono lento più di un secondo. Per le mani si toglie lo smorzamento e si fa la media di due letture.
    const o = this.svela, vivo = {}; for (const i of [P.polsoS, P.polsoD]) { const v = p[i].v, u = o ? limita((v - 0.9 * o[i].v) / 0.1, 0, 1) : v; vivo[i] = { v, u, m: o ? (u + o[i].u) / 2 : v } }
    this.svela = vivo
    const nuovo = !this.fili || this.raddrizza(p, w, dt)
    if (nuovo) {
      const f = this.fili = { img: [], w: [] }; for (const i of IMMAGINE) f.img[i] = filoImg(i < 11 ? 0.0009 : 0.0018); for (const i of MONDO) f.w[i] = filoMondo(i)
      // spalle: le più stabili. Tronco: dalle anche alle spalle, cambia di rado, quindi il rumore delle anche si media lì.
      // Di lato però va seguito svelto come le spalle: se resta indietro, le anche, che si ricavano da tutti e due, scappano oltre.
      f.spalle = filoImg(0.0006); f.largo = filoImg(0.0006); f.tronco = [new Filo(0.0009, 0.18, 5.3), new Filo(0.0022, 0.18, 5.3)]; f.bacino = filoImg(0.0005)
      this.storto = {}
    }
    if (this.estraneo(p, nuovo)) { this.fili = null; return null }
    const f = this.fili, dubbio = (v) => 1 + 6 * Math.max(0, 0.75 - v), due = (F, x, y, v) => { F[0].passa(x, dt, dubbio(v)); F[1].passa(y, dt, dubbio(v)) }
    for (const i of IMMAGINE) due(f.img[i], p[i].x, p[i].y, p[i].v)
    for (const i of MONDO) { const F = f.w[i], b = w[i], d = dubbio(p[i].v); F[0].passa(b.x, dt, d); F[1].passa(b.y, dt, d); F[2].passa(b.f, dt, d) }
    const s = p[P.spallaS], d = p[P.spallaD], a = p[P.ancaS], b = p[P.ancaD], vs = Math.min(s.v, d.v), va = Math.min(a.v, b.v)
    due(f.spalle, (s.x + d.x) / 2, (s.y + d.y) / 2, vs); due(f.largo, (d.x - s.x) / 2, (d.y - s.y) / 2, vs)
    due(f.tronco, (s.x + d.x - a.x - b.x) / 2, (s.y + d.y - a.y - b.y) / 2, Math.min(vs, va)); due(f.bacino, (b.x - a.x) / 2, (b.y - a.y) / 2, va)
    this.vede = p.map((q) => q.v); this.crudi = p
    const c = this.qui = this.fra(t); if (this.sci) { const g = this.grezze(c); this.avvicinati(g, dt); for (const l of ['S', 'D']) { const h = g['mano' + l]; if (h.nota) this.salito[l] = -1e9; else if (h.sale) this.salito[l] = t } }
    return c
  }

  /**
   * Dieci centimetri verso il telefono ti ingrandiscono del 3%, e sarebbero 10° di ginocchia in meno. Quanto sei più vicino lo dicono
   * i piedi, che scendono nell'immagine, e le spalle, che si allargano: vale solo quello che dicono tutti e due (un salto alza i
   * piedi e basta, girarsi stringe le spalle e basta).
   */
  avvicinati(g, dt) {
    const s = this.sci, a = s.cy < -0.1 ? g.cy / s.cy - 1 : 0, b = g.spalleLarghe / s.spalleLarghe - 1, vale = a * b > 0 ? Math.sign(a) * Math.min(Math.abs(a), Math.abs(b), 0.15) : 0
    this.scala = (this.scala ?? 1) + (1 + vale - (this.scala ?? 1)) * (1 - Math.exp(-dt / 0.3))
    const o = { busto: g.bustoLungo, yS: g.yS, yD: g.yD, gamba: (g.gambaS + g.gambaD) / 2, lato: g.gambe }, L = this.lente ??= { ...o }, k = 1 - Math.exp(-dt / 2.5); for (const q in L) L[q] += (o[q] - L[q]) * k
  }

  /**
   * Se esci e dietro c'è qualcuno, il modello può passare a lui. Si guarda solo quando il corpo ricompare o fa un balzo: se la
   * taglia non è la tua si ignora, e dopo un poco si chiede al riconoscimento di cercare da capo (daCapo).
   */
  estraneo(p, nuovo) {
    if (!this.dritto) return false
    p = livella(p, this.pende, Math.max(1, this.aspetto) * OBIETTIVO)
    const m = (i, j) => ({ x: (p[i].x + p[j].x) / 2, y: (p[i].y + p[j].y) / 2 }), S = m(P.spallaS, P.spallaD), A = m(P.ancaS, P.ancaD), C = m(P.cavigliaS, P.cavigliaD)
    // girarsi accorcia le spalle, chinarsi il busto, piegarsi le gambe: tutte e tre insieme solo se è un altro (o sei molto più lontano)
    const d = this.dritto, largo = dist(p[P.spallaS], p[P.spallaD]) / d.spalleLarghe, busto = dist(S, A) / d.bustoLungo, gambe = dist(A, C) / ((d.gambaS + d.gambaD) / 2), taglia = Math.max(largo, busto, gambe)
    const balzo = this.centro && Math.hypot(S.x - this.centro.x, S.y - this.centro.y) > d.bustoLungo * 0.7
    if (nuovo || balzo) this.dubbio = true
    if (this.dubbio && taglia > 0.79 && taglia < 1.7) this.dubbio = false
    if (this.dubbio) { this.persi = (this.persi ?? 0) + 1; if (this.persi === 12 || this.persi % 45 === 0) this.daCapo?.(); this.centro = S; return true }
    this.persi = 0; this.centro = S; return false
  }

  /** I punti com'erano o come saranno all'istante t (ms), dalle velocità misurate. */
  fra(t, osa = null) {
    const f = this.fili; if (!f) return null
    const s = (t - this.t) / 1000, sx = s * (osa?.x ?? 1), sy = s * (osa?.y ?? 1), sw = s * (osa?.mondo ?? 1), img = [], w = [], V = this.vede, q = (F, i) => ({ x: F[0].fra(sx), y: F[1].fra(sy), f: 0, v: V[i] })
    for (let i = 0; i < 33; i++) { img[i] = f.img[i] ? q(f.img[i], i) : { x: this.crudi[i].x, y: this.crudi[i].y, f: 0, v: V[i] }; const F = f.w[i]; w[i] = F ? { x: F[0].fra(sw), y: F[1].fra(sw), f: F[2].fra(sw) } : { x: 0, y: 0, f: 0 } }
    const S = q(f.spalle, 11), l = q(f.largo, 11), T = q(f.tronco, 23), b = q(f.bacino, 23)
    const metti = (i, c, m, k) => { img[i] = { x: c.x + k * m.x, y: c.y + k * m.y, f: 0, v: V[i] } }, A = { x: S.x - T.x, y: S.y - T.y }
    metti(P.spallaS, S, l, -1); metti(P.spallaD, S, l, 1); metti(P.ancaS, A, b, -1); metti(P.ancaD, A, b, 1)
    return { img, w, aspetto: this.aspetto, t, vive: this.svela }
  }

  /** I punti di questo istante, dentro il limite di quanto ci si fida ad andare avanti. */
  anticipa(ora) { const c = this.fra(this.t + limita(ora - this.t, 0, ANTICIPO), OSA); c.qui = this.qui; return c }

  /** Le misure di questo istante, non quelle dell'ultima foto: recupera il tempo di fotocamera e riconoscimento. */
  adesso(ora, profilo = false) {
    if (!this.fili || !(profilo || this.dritto)) return null
    const c = this.anticipa(ora); return profilo ? this.profilo(c) : this.misura(c)
  }

  /**
   * Il modello ogni tanto scambia destra e sinistra (di lato, o a gambe vicine): se i punti tornano al loro posto scambiandoli, si scambiano.
   * Ma se era sbagliata la prima lettura (all'inizio può crederti di spalle) si terrebbero scambiate per sempre quelle giuste: quando così il corpo
   * viene storto (di spalle a chi ti riprende, o a gambe incrociate) e la lettura nuova invece torna, si crede a lei e si riparte (true).
   */
  raddrizza(p, w, dt) {
    const c = this.fra(this.t + dt * 1000)
    const quanto = (gruppo) => { let si = 0, no = 0; for (const [i, j] of gruppo) { no += dist(p[i], c.img[i]) + dist(p[j], c.img[j]); si += dist(p[i], c.img[j]) + dist(p[j], c.img[i]) } return [no, si] }
    const lungo = dist(c.img[P.spallaS], c.img[P.ancaS]) || 0.2
    for (const [gruppo, da, a] of [[[[11, 12], [13, 14], [23, 24]], 0, 24], [[[25, 26], [27, 28]], 25, 32]]) {
      const [no, si] = quanto(gruppo)
      const scambiati = no > lungo * 0.5 && si < no * 0.4
      const apre = (i, j) => p[j].x - p[i].x, torna = da === 0 ? !this.siGira && apre(11, 12) > lungo * 0.3 && apre(23, 24) > 0 : apre(27, 28) * apre(23, 24) > 0 && Math.abs(apre(23, 24)) > lungo * 0.15
      if (scambiati && torna) { this.storto[da] = (this.storto[da] ?? 0) + dt; if (this.storto[da] > 0.2) return true } else this.storto[da] = 0
      // Uno scambio del modello dura un attimo. Sulla tavola ci si gira davvero: se dura, il busto è girato e va creduto.
      if (this.siGira && da === 0) { this.girato = scambiati ? (this.girato ?? 0) + dt : 0; if (this.girato > 0.25) { this.girato = 0; continue } }
      if (scambiati) { this.scambi++; for (const [i, j] of COPPIE) if (i >= da && j <= a) { [p[i], p[j]] = [p[j], p[i]]; [w[i], w[j]] = [w[j], w[i]] } }
    }
  }

  /** Ti vedo tutto? Restituisce null se va bene, altrimenti il codice dell'indicazione da dare. */
  inquadratura(c, profilo = false) {
    if (!c) return 'assente'
    const p = c.img, mx = c.aspetto / 2
    const lato = profilo ? this.latoVicino(c) : null
    const chiave = lato ? [P['spalla' + lato], P['anca' + lato], P['ginocchio' + lato], P['caviglia' + lato]] : CHIAVE
    const cima = Math.max(p[P.naso].y, p[P.orecchioS].y, p[P.orecchioD].y) + 0.05
    const fondo = Math.min(p[P.cavigliaS].y, p[P.cavigliaD].y)
    if (fondo < -0.485) return cima > 0.47 || cima - fondo > 0.9 ? 'indietro' : 'inclina_giu'
    if (cima > 0.5) return 'inclina_su'
    if (cima - fondo < 0.42) return 'vicino'
    const cx = media(p[P.ancaS], p[P.ancaD]).x
    if (Math.abs(cx) > mx * 0.55) return cx > 0 ? 'a_sinistra' : 'a_destra'
    if (chiave.some((i) => p[i].v < 0.5)) return 'coperto'
    return null
  }

  latoVicino(c) {
    const s = c.img[P.ancaS].v + c.img[P.ginocchioS].v + c.img[P.cavigliaS].v
    const d = c.img[P.ancaD].v + c.img[P.ginocchioD].v + c.img[P.cavigliaD].v
    if (Math.abs(s - d) > 0.15) return s > d ? 'S' : 'D'
    return c.w[P.ancaS].f > c.w[P.ancaD].f ? 'S' : 'D' // quello più vicino alla fotocamera
  }

  /** Grandezze grezze, prima della calibrazione. */
  grezze(c) {
    const p = livella(c.img, this.pende, Math.max(1, c.aspetto) * OBIETTIVO), w = c.w
    const caviglie = media(p[P.cavigliaS], p[P.cavigliaD]), anche = media(p[P.ancaS], p[P.ancaD]), spalle = media(p[P.spallaS], p[P.spallaD])
    const wa = media(w[P.ancaS], w[P.ancaD]), ws = media(w[P.spallaS], w[P.spallaD])
    const bar = baricentro(p)
    // Andando avanti nel tempo ogni punto va dritto, ma la gamba che passa da un lato all'altro gira sulla caviglia: misurata fra i punti spostati
    // sembrerebbe allungarsi (25° di ginocchia persi per un attimo). Le lunghezze vanno avanti solo lungo la loro direzione.
    const p0 = c.qui && livella(c.qui.img, this.pende, Math.max(1, c.aspetto) * OBIETTIVO), m2 = (q, [i, j]) => (j === undefined ? q[i] : media(q[i], q[j]))
    const lungo = (a, b) => { const A = m2(p, a), B = m2(p, b); if (!p0) return dist(A, B); const A0 = m2(p0, a), B0 = m2(p0, b), x = A0.x - B0.x, y = A0.y - B0.y, L = Math.hypot(x, y) || 1e-6; return Math.max(L / 2, ((A.x - B.x) * x + (A.y - B.y) * y) / L) }
    const larg = p[P.cavigliaD].x - p[P.cavigliaS].x
    const busto = Math.hypot(ws.x - wa.x, ws.y - wa.y, ws.f - wa.f) || 0.5
    // Una mano fuori dall'inquadratura o nascosta il modello la inventa: `nota` dice se si vede davvero. Il gomito, che di solito si vede ancora, dice se il braccio è su.
    const dentro = (i, v) => Math.abs(c.img[i].y) < 0.487 && Math.abs(c.img[i].x) < c.aspetto / 2 - 0.012 && c.img[i].v > v
    const mano = (l) => {
      const go = P['gomito' + l], gomito = dentro(go, 0.5) ? (p[go].y - p[P['anca' + l]].y) / (Math.abs(p[P['spalla' + l]].y - p[P['anca' + l]].y) || 1e-3) : 0
      // Braccio su, giudicato dal solo gomito: molto in alto, oppure all'altezza delle spalle ma vicino (a braccia larghe sta a più di 0,45 busti di lato).
      const fuori = Math.abs(p[go].x - p[P['spalla' + l]].x) / (Math.abs(p[P['spalla' + l]].y - p[P['anca' + l]].y) || 1e-3), sale = gomito > GOMITO_SU || (gomito > 0.85 && fuori < 0.36)
      // A braccio alzato la mano appena uscita sopra il bordo viene ripiegata dentro, creduta poco (0,2-0,5): una mano vista davvero, anche mossa, non scende sotto 0,6.
      const nota = dentro(P['polso' + l], 0) && (c.vive?.[P['polso' + l]].m ?? c.img[P['polso' + l]].v) > (gomito > 0.85 ? 0.6 : 0.5)
      // Senza vedere la mano il modello cambia idea a ogni lettura, braccio su e braccio giù: un braccio visto salire resta su finché la mano non si rivede.
      const alzato = sale || (!nota && c.t - this.salito[l] < RESTA_SU)
      const po = w[P['polso' + l]], sp = w[P['spalla' + l]], an = w[P['anca' + l]]
      return { alta: (p[P['polso' + l]].y - p[P['anca' + l]].y) / (Math.abs(p[P['spalla' + l]].y - p[P['anca' + l]].y) || 1e-3), avanti: (po.f - sp.f) / busto, larga: (l === 'D' ? 1 : -1) * (po.x - sp.x) / busto, v: p[P['polso' + l]].v, nota, gomito, sale, alzato, anca: an.f, basso: (p[P['polso' + l]].y - p[P['ginocchio' + l]].y) / (Math.abs(p[P['spalla' + l]].y - p[P['anca' + l]].y) || 1e-3) }
    }
    const manoS = mano('S'), manoD = mano('D'), sopra = (h, i) => (h.nota ? p[i].y > p[P.naso].y + 0.03 : h.alzato)
    const giro = (a, b) => Math.atan2(w[b].f - w[a].f, w[b].x - w[a].x) * G // + = ruotato a sinistra
    return {
      gambaS: lungo([P.ancaS], [P.cavigliaS]), gambaD: lungo([P.ancaD], [P.cavigliaD]),
      ginS: 180 - angolo(w[P.ancaS], w[P.ginocchioS], w[P.cavigliaS]), ginD: 180 - angolo(w[P.ancaD], w[P.ginocchioD], w[P.cavigliaD]),
      gambe: Math.atan2(anche.x - caviglie.x, anche.y - caviglie.y) * G,
      busto: Math.atan2(spalle.x - anche.x, spalle.y - anche.y) * G,
      spalle: Math.atan2(p[P.spallaD].y - p[P.spallaS].y, p[P.spallaD].x - p[P.spallaS].x) * G,
      bustoLungo: lungo([P.spallaS, P.spallaD], [P.ancaS, P.ancaD]), spalleY: spalle.y, chino: Math.atan2(ws.f - wa.f, ws.y - wa.y) * G, formato: Math.max(1, c.aspetto),
      // Di fronte la rotazione delle spalle quasi non si legge (35° veri → 5-10°). Le mani davanti invece si spostano di lato in modo netto.
      maniFuori: (media(p[P.polsoS], p[P.polsoD]).x - spalle.x) / (dist(spalle, anche) || 1e-3), maniViste: manoS.nota && manoD.nota ? Math.min(manoS.v, manoD.v) : 0,
      // In curva sulla neve la forza che ti regge è inclinata come le gambe (gravità + centrifuga). In casa la
      // centrifuga manca, quindi il carico fra i due piedi si legge rispetto a quell'asse, non alla verticale:
      // busto che cade dentro = peso sullo sci interno, busto che compensa fuori = peso sullo sci esterno.
      fuoriAsse: fuoriAsse(bar, caviglie, anche),
      piedi: larg, ginocchia: p[P.ginocchioD].x - p[P.ginocchioS].x,
      spalleLarghe: lungo([P.spallaD], [P.spallaS]),
      giroSpalle: giro(P.spallaS, P.spallaD), giroAnche: giro(P.ancaS, P.ancaD),
      manoS, manoD, largaS: manoS.larga, largaD: manoD.larga, altaS: manoS.alta, altaD: manoD.alta,
      cx: caviglie.x, cy: caviglie.y, yS: p[P.cavigliaS].y, yD: p[P.cavigliaD].y, piedoni: p[P.cavigliaS].y - p[P.cavigliaD].y, anche: anche.y,
      piediVisti: Math.min(p[P.cavigliaS].v, p[P.cavigliaD].v), ...testa(p),
      visto: Math.min(...CHIAVE.map((i) => p[i].v)),
      polsiSu: sopra(manoS, P.polsoS) && sopra(manoD, P.polsoD),
      letti: c,
    }
  }

  /**
   * `alza`: di quanti gradi la fotocamera guarda in su, dai sensori del telefono (0 se non si sa). Dalle proporzioni del corpo non si
   * può capire: un telefono a terra e una persona dal busto corto danno la stessa immagine (visto con prove/finto.js).
   */
  calibraDritto(campioni, alza = 0) { this.pende = limita(alza, -30, 35) / G; this.dritto = mediana(campioni.map((q) => this.grezze(q.letti))) }
  calibraSci(campioni) {
    const s = this.sci = mediana(campioni), d = this.dritto ?? s; this.scala = 1; 
    s.avanti = chinoDaSci(s, d, (piega(s.gambaS, d.gambaS, s.ginS, d.ginS) + piega(s.gambaD, d.gambaD, s.ginD, d.ginD)) / 2)
    this.lente = { busto: s.bustoLungo, yS: s.yS, yD: s.yD, gamba: (s.gambaS + s.gambaD) / 2, lato: s.gambe }
  }

  /** Le misure pronte per il maestro, di fronte. */
  misura(c) {
    const g = this.grezze(c), d = this.dritto, s = this.sci ?? d
    if (!d) return null
    // I vestiti larghi nascondono le anche, che seguono le spalle solo in parte, e fanno ballare le caviglie. Ma i piedi a terra stanno
    // fermi e il busto, se non ti chini, è sempre lungo uguale: gli scarti piccoli da come stavano nell'ultimo secondo sono errori.
    let largo = 0
    if (this.lente) {
      const L = this.lente, calmo = Math.max(0, 1 - Math.abs(g.gambe - L.lato) / 20), solo = (v, l, s) => v - l - morta(v - l, s, 9), b = solo(g.bustoLungo, L.busto, d.bustoLungo * 0.065) * 0.87 * calmo
      // Chinandoti le spalle vengono avanti e si allargano, e il bacino va indietro: la gamba sembra più corta di quanto è. Vale se lo dice anche la profondità.
      const apre = g.spalleLarghe / s.spalleLarghe / (this.scala ?? 1) - 1, chino = g.chino - s.chino; largo = apre * chino > 0 ? limita(apre, -0.12, 0.12) * Math.min(1, Math.abs(chino) / 0.8) : 0
      const indietro = 0.44 * d.bustoLungo * largo
      g.gambaS += indietro + b + solo(g.yS, L.yS, d.gambaS * 0.015); g.gambaD += indietro + b + solo(g.yD, L.yD, d.gambaD * 0.015); g.bustoLungo -= b * 0.3
      const scarto = ((g.gambaS + g.gambaD) / 2 - L.gamba) * (1 - MOLLA); g.gambaS -= scarto; g.gambaD -= scarto
    }
    for (const k of ['gambaS', 'gambaD', 'bustoLungo', 'piedi', 'spalleLarghe', 'fuoriAsse']) g[k] /= this.scala ?? 1
    // Il punto zero passa da come stavi dritto a come stavi in posizione da sci (dove ti si è chiesto di stare pari sui due
    // piedi): così un telefono un po' di lato o una lettura più corta da una parte non diventano una gamba più piegata.
    const corta = (k) => (k.gambaS / d.gambaS + k.gambaD / d.gambaD) / 2, w = limita((1 - corta(g)) / Math.max(0.03, 1 - corta(s)), 0, 1), rif = (k, tetto) => d[k] + limita(s[k] - d[k], -tetto, tetto) * w
    const gambe = g.gambe - rif('gambe', 4), busto = g.busto - rif('busto', 4), pari = (l) => 1 + limita(s['gamba' + l] / d['gamba' + l] / corta(s) - 1, -0.04, 0.04) * w
    const ginocchia = () => [piega(g.gambaS, d.gambaS * pari('S'), g.ginS, d.ginS), piega(g.gambaD, d.gambaD * pari('D'), g.ginD, d.ginD)]
    // Chinandoti le anche si leggono più in basso, da dritto col busto più in alto: i conti qui sopra valgono per chi scia chino sui 18°, a chi ne ha misurati altri si corregge la gamba.
    const chinoSuo = 0.12 * d.bustoLungo * morta(Math.sin(18 / G) - Math.sin((s.avanti ?? 18) / G), 0.07, 0.4) * w; g.gambaS -= chinoSuo; g.gambaD -= chinoSuo
    let [pS, pD] = ginocchia()
    // Piegandoti il bacino va indietro, e da un telefono messo in basso (o in alto) una cosa più lontana si vede più in basso (o più in alto): non è gamba più piegata.
    if (Math.abs(this.pende) > 0.01) { const via = 0.33 * bacinoIndietro((pS + pD) / 2) * d.bustoLungo / (g.formato * OBIETTIVO) * g.anche; g.gambaS += via; g.gambaD += via; [pS, pD] = ginocchia() }
    // Un piede alzato: una caviglia sale rispetto all'altra (le due insieme sono un salto o un passo avanti).
    const su = alzati((g.yS - g.yD - rif('piedoni', 0.02)) / (d.gambaS || 1e-3), g.piediVisti), sola = Math.min(1, (su.alzaS + su.alzaD) / 0.08)
    const carico = limita(0.5 + (g.fuoriAsse - rif('fuoriAsse', 0.06) - 0.025 * (g.cx - d.cx)) / Math.max(g.piedi, d.spalleLarghe * 0.45), 0, 1)
    const media2 = (pS + pD) / 2, regge = su.alzaS ? pD : su.alzaD ? pS : media2
    return {
      t: c.t,
      piegaS: pS, piegaD: pD,
      // su un piede solo, quanto è piegato lo sciatore lo dice la gamba che regge (quella alzata è piegata per forza)
      piegaPosa: media2 + (regge - media2) * sola, ...su,
      gambe, busto, // inclinazione laterale, + = a destra
      angolazione: gambe - busto, // + = gambe a destra e busto che compensa a sinistra
      spalle: g.spalle - d.spalle,
      bustoAvanti: chinato(g, d, s, media2, largo),
      // Il busto è un po' più vicino al telefono dei piedi: spostandoti di lato sembra scivolare in fuori, e si toglie. Con un piede alzato il peso è tutto sull'altro.
      caricoD: carico + ((su.alzaS > 0 ? 1 : 0) - carico) * sola,
      giroSpalle: Math.min(g.manoS.alta, g.manoD.alta) > 0.12 && g.maniViste > 0.5 ? -Math.asin(limita((g.maniFuori - s.maniFuori) / 0.85, -0.95, 0.95)) * G : 0, // + = a sinistra
      base: g.piedi / d.spalleLarghe,
      asseGinocchia: (g.ginocchia / Math.max(g.piedi, 0.02)) / (d.ginocchia / Math.max(d.piedi, 0.02) || 1),
      manoS: { ...g.manoS, larga0: s.largaS, alta0: s.altaS }, manoD: { ...g.manoD, larga0: s.largaD, alta0: s.altaD }, // accanto, come le tieni a riposo in posizione da sci
      spostato: Math.hypot(g.cx - d.cx, (g.cy - d.cy) * 1.5) / d.spalleLarghe,
      visto: g.visto, polsiSu: g.polsiSu, yS: g.yS, yD: g.yD, anche: g.anche,
      braccia: braccia(c.w),
      // per frenare: di quanto ti sei girato di lato (spalle e anche, + = a sinistra) e quanto hai allargato i piedi
      lato: (g.giroSpalle - s.giroSpalle + g.giroAnche - s.giroAnche) / 2,
      largo: (g.piedi / Math.max(g.spalleLarghe, 0.02)) / Math.max(s.piedi / Math.max(s.spalleLarghe, 0.02), 0.3),
      // La testa rispetto a come la tenevi da dritto: + = girata a destra, in su, piegata a destra.
      testaGiro: g.testaVista > 0.5 ? morta(g.testaGiro - (d.testaGiro ?? 0), 4, 75) : 0,
      testaSu: g.testaVista > 0.5 ? morta((g.testaSu - (d.testaSu ?? 0)) * 1.7, 5, 40) : 0, // di fronte il beccheggio si legge poco più della metà
      testaLato: g.testaVista > 0.5 ? morta((g.testaLato - (d.testaLato ?? 0)) * 1.4, 4, 35) : 0,
    }
  }

  /** Le misure di profilo: qui avanti/indietro si vede davvero, nel piano dell'immagine. */
  profilo(c) {
    const L = this.latoVicino(c), p = c.img, k = (n) => p[P[n + L]]
    let verso = Math.sign(k('punta').x - k('tallone').x) || 1
    const avanti = (a, b) => (b.x - a.x) * verso
    const an = k('anca'), gi = k('ginocchio'), ca = k('caviglia'), sp = k('spalla'), po = k('polso')
    const piatto = p.map((q) => ({ ...q, f: 0 }))
    const bar = baricentro(piatto)
    const piede = Math.max(avanti(k('tallone'), k('punta')), (dist(an, gi) + dist(gi, ca)) * 0.25)
    const tibia = Math.atan2(avanti(ca, gi), gi.y - ca.y) * G
    const busto = Math.atan2(avanti(an, sp), sp.y - an.y) * G
    const larghezza = Math.abs(p[P.spallaD].x - p[P.spallaS].x) / (dist(sp, an) || 1)
    return {
      t: c.t, lato: L, verso, tibia, busto,
      ginocchio: 180 - angolo({ ...an, f: 0 }, { ...gi, f: 0 }, { ...ca, f: 0 }),
      appoggio: avanti(k('tallone'), bar) / piede, // 0 = sui talloni, 1 = sulle punte
      parallelo: busto - tibia,
      mano: avanti(an, po) / (dist(sp, an) || 1), manoAlta: (po.y - an.y) / (Math.abs(sp.y - an.y) || 1),
      diProfilo: larghezza < 0.45, visto: Math.min(an.v, gi.v, ca.v, sp.v),
      polsiSu: po.y > p[P.naso].y + 0.03,
    }
  }
}

/** Gli angoli della testa dal viso: dove cade il naso fra le orecchie e l'inclinazione della linea degli occhi. */
function testa(p) {
  const n = p[P.naso], s = p[P.orecchioS], d = p[P.orecchioD], os = p[2], od = p[5], mx = (s.x + d.x) / 2, my = (s.y + d.y) / 2
  const largo = Math.abs(d.x - s.x), fuori = 1.5 * (n.x - mx) // il naso sporge circa i due terzi della larghezza della testa
  return {
    testaGiro: Math.atan2(fuori, largo) * G, testaSu: Math.atan2(1.5 * (n.y - my), Math.hypot(largo, fuori) || 1e-6) * G,
    testaLato: -Math.atan2(od.y - os.y, Math.abs(od.x - os.x) || 1e-6) * G,
    testaVista: Math.min(n.v, os.v, od.v, Math.max(s.v, d.v)),
  }
}
/**
 * Quanto ti chini in avanti, in gradi. Chinandoti il busto si accorcia nell'immagine, ma le spalle vengono verso il telefono e lo
 * riallungano, mentre il bacino va indietro: si tolgono la prospettiva (distanza dalla lunghezza del busto da dritto, obiettivo
 * di circa 70° sul lato lungo) e il bacino. Fino a una ventina di gradi due inclinazioni danno la stessa immagine: lì sceglie
 * la profondità stimata dal modello, che i gradi li sbaglia ma il verso no.
 */
function chinato(g, d, s, piega, largo) {
  const f = g.formato * OBIETTIVO, su = g.spalleY / f, C = g.bustoLungo / f * (f / d.bustoLungo + bacinoIndietro(piega))
  const mezzo = Math.atan(su) * G, apre = Math.acos(limita(C / Math.hypot(1, su), 0, 1)) * G
  const piu = limita(mezzo + apre + 4 * Math.min(0, g.chino - s.chino + 1), Math.max(0, mezzo - apre), 85), meno = Math.max(0, mezzo - apre)
  if (largo === undefined) return Math.abs(meno - 18) < Math.abs(piu - 18) ? meno : piu // in posizione da sci si sta sui 18
  if (s === d) return piu
  // Vicino alla verticale mezzo centimetro di busto sono 6°: lì si guarda di quanto le spalle, venendo avanti, si allargano rispetto alla posizione da sci.
  const spalle = Math.asin(limita(Math.sin(s.avanti / G) + largo * f / d.bustoLungo, 0, 0.8)) * G, lungo = piu + (meno - piu) * limita((mezzo - spalle) / 8, 0, 1)
  return lungo + (spalle - lungo) * 0.85 * limita((35 - Math.max(lungo, spalle)) / 12, 0, 1)
}
/**
 * Quanto sei chino nella tua posizione da sci, misurato passando da dritto a lì: le spalle, venendo verso il telefono, si allargano nell'immagine,
 * e il busto si accorcia (questo si vede solo oltre i 20°). Si prende la chinata che spiega meglio le due cose insieme, contando quanto sbaglia
 * ognuna da un corpo e da un vestito all'altro; quanto si china di solito uno sciatore (18°, ma va bene da 0 a 45) decide solo se le misure non bastano.
 */
function chinoDaSci(s, d, piega) {
  const f = s.formato * OBIETTIVO, su = s.spalleY / f, lontano = f / d.bustoLungo, dietro = 0.0055 * limita(piega - 8, 0, 55)
  const avanti = (s.spalleLarghe / d.spalleLarghe - 1) * lontano + dietro, C = s.bustoLungo / f * (lontano + bacinoIndietro(piega))
  // di sbieco le spalle si allargano e si stringono anche solo girandosi di poco: lì contano meno
  const incerto = 0.1 + 0.6 * Math.max(Math.abs(Math.sin(d.giroSpalle / G)), Math.abs(Math.sin(s.giroSpalle / G)))
  let meglio = 18, costo = Infinity
  for (let a = 0; a <= 45; a += 0.5) {
    const k = ((Math.sin(a / G) - avanti) / incerto) ** 2, q = ((Math.hypot(1, su) * Math.cos(a / G - Math.atan(su)) - C) / 0.015) ** 2, c = Math.min(k, 9) + Math.min(q, 9) + ((a - 18) / 10) ** 2
    if (c < costo) { costo = c; meglio = a }
  }
  return meglio
}
/** I gradi del ginocchio da quanto si è accorciata la gamba rispetto a quando stavi dritto, e dall'angolo stimato dal modello. */
function piega(corta, lunga, mondo, mondo0) {
  const geometrica = 2 * Math.acos(limita(corta / lunga, 0.2, 1)) * G
  const stimata = limita(mondo - Math.min(mondo0, 45), 0, geometrica + 20)
  // Vicino alla gamba tesa la geometria è molto sensibile al rumore: lì pesa di più il modello. Oltre, il modello legge troppo poco e tirerebbe giù.
  const k = limita(0.5 + (geometrica - 10) / 30, 0.5, 1)
  return geometrica * k + stimata * (1 - k)
}
/** Di quanto va indietro il bacino piegando le ginocchia, in lunghezze del busto. */
const bacinoIndietro = (piega) => 0.38 * limita(piega / 50, 0, 1.4)
/** Zona morta: il tremolio della lettura non muove niente, senza filtri che ritardino. */
const morta = (v, zona, tetto) => limita(v - limita(v, -zona, zona), -tetto, tetto)
/** Di quanto è alzato ogni piede, in metri dello sciatore. */
function alzati(diff, visti) {
  const su = visti > 0.5 ? limita((Math.abs(diff) - 0.05) * 1.1, 0, 0.42) : 0
  return { alzaS: diff > 0 ? su : 0, alzaD: diff < 0 ? su : 0 }
}

function fuoriAsse(bar, piedi, anche) {
  const a = Math.atan2(anche.x - piedi.x, anche.y - piedi.y)
  return (bar.x - piedi.x) * Math.cos(a) - (bar.y - piedi.y) * Math.sin(a)
}

function braccia(w) {
  const dir = (a, b) => { const v = [w[b].x - w[a].x, w[b].y - w[a].y, w[b].f - w[a].f], n = Math.hypot(...v) || 1; return v.map((q) => q / n) }
  return { sopraS: dir(P.spallaS, P.gomitoS), sottoS: dir(P.gomitoS, P.polsoS), sopraD: dir(P.spallaD, P.gomitoD), sottoD: dir(P.gomitoD, P.polsoD) }
}

export function mediana(campioni) {
  const r = {}
  for (const k of Object.keys(campioni[0])) {
    const v = campioni.map((c) => c[k])
    if (typeof v[0] === 'number') r[k] = v.sort((a, b) => a - b)[v.length >> 1]
  }
  return r
}
