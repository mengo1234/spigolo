import {guardati} from './sgombero-gesti.js'
// Chi vive il paese attorno alla stazione: arriva a piedi, col pulmino o in macchina, porta gli sci in spalla, fa la fila alla biglietteria, sale la
// scala della cabinovia, va in sala, torna alla fermata o alla sua macchina, passeggia, si ferma a parlare. Corpi, livelli, paura e cadute sono quelli
// di persone.js: qui c'è solo il copione di ognuno (`recita`) e le strade da fare (passeggio.js). Chi attraversa lo dice al traffico, che si ferma.
import * as THREE from 'three'
import { Passeggio } from './passeggio.js'
import { AZIONI, B } from './movimenti.js'
import { mettiSci, afferraSci } from './sci-spalla.js'
import { SALA } from './biglietteria.js'
import { qualita } from './qualita.js'
import { Giornata, LAVORO, ARNESI } from './giornata.js'
import { RifugiOre } from './rifugi-ore.js'
import { FilaBus, attende, devia, mezzoPasso, occhiata, segui, spalla } from './strada-viva.js'
import { prossima, viste } from './mete-paese.js'
import { DA_SE, MESTIERI, porta, riponi } from './mestieri.js'

const PRIMA = 4.6 // a che distanza dalle strisce si ferma il muso
const CENTRO = [262, -1354], VUOTO = {}, SPALLA = { x: 0, y: 0, z: 0 }
const gira = (a) => Math.atan2(Math.sin(a), Math.cos(a)), fra = (a, b) => a + (b - a) * Math.random(), uno = (l) => l[Math.floor(Math.random() * l.length)]
/** La scala di pietra dentro il vano: prima alzata, ultima, corsie (coordinate della biglietteria, come in biglietteria.js). */
const RAMPA = { z0: SALA.zf - 2.6, z1: SALA.scala + 0.6, corsie: [SALA.x0 + 1.15, SALA.x0 + 3.05], fondo: SALA.scala - 1.2 }
/** Chi c'è, in ordine d'importanza: i primi ci sono anche sul telefono. con: quello che lo accompagna sta nella riga dopo. */
const CHI = [
  ['sciatore', 'sci', 1.32], ['sciatrice', 'sci', 1.24], ['piumino', 'passeggia', 1.08, 1], ['nonna', 'con', 1.08], ['sciatrice', 'attesa', 1.2], ['montanaro', 'attesa', 1.12], ['sciatore', 'sci', 1.4], ['piumino', 'parla', 1.15, 1], ['nonno', 'con', 1.15],
  ['sciatrice', 'sci', 1.18, 1], ['bambina', 'con', 1.18], ['anni80', 'sci', 1.3], ['sciatore', 'auto', 1.28], ['tirolese', 'passeggia', 1.02], ['maestro', 'sci', 1.45],
  ['piumino', 'attesa', 1.2, 1], ['bambino', 'con', 1.2], ['sciatore', 'sci', 1.22], ['sciatrice', 'sci', 1.34], ['montanaro', 'parla', 1, 1], ['nonno', 'con', 1], ['sciatore', 'auto', 1.35],
  ['sciatrice', 'sci', 1.26], ['piumino', 'passeggia', 1.16, 1], ['sciatrice', 'con', 1.16], ['sciatore', 'attesa', 1.3], ['sciatore', 'sci', 1.25], ['nonno', 'passeggia', 0.86], ['sciatrice', 'auto', 1.2], ['anni80', 'parla', 1.2, 1], ['sciatrice', 'con', 1.2], ['sciatore', 'sci', 1.38], ['piumino', 'sci', 1.1], ['montanaro', 'passeggia', 1.05],
]

import { uscita } from './rinforzi.js'
import { SCI, sciDa } from './sci-in-spalla.js'
/** Il punto del gesto di sci-spalla.js in cui gli sci sono dritti e ancora uniti, con tutt'e due le mani sopra. */
const DRITTI = 0.3
/** Da `o` al punto più vicino degli sci di p: [dx, dz, quanto]. In spalla sporgono avanti, dritti stanno mezzo metro davanti al petto. */
const punta = (p, o) => { const c = p.corpo, s = Math.sin(c.giro), k = Math.cos(c.giro), dx = o.x - c.x, dz = o.z - c.z, su = p.m.alti > 0.5, av = su ? 0.47 : Math.max(SCI.z0, Math.min(SCI.z1, dx * s + dz * k)), la = su ? 0 : SCI.x, x = c.x + s * av + k * la, z = c.z + k * av - s * la; return [x - o.x, z - o.z, Math.hypot(x - o.x, z - o.z)] }
const FERMI = ['fila', 'scala', 'spala', 'scopa', 'posaCassa', 'prendePane', 'mettiLavagna', 'togliLavagna', 'sale']
const SENZA = { nota: () => false, recita() {} } // le prove della prossimità montano la gente senza giornata
/** Nessuno inverte la marcia in un fotogramma: la velocità cambia di poco per volta, in m.mx e m.mz. Dopo una sosta si riparte da fermi. */
const vira = (m, vx, vz, dt) => { if (!(m.mossoA > m.f_ - 3)) m.mx = m.mz = 0; const ax = vx - m.mx, az = vz - m.mz, a = Math.hypot(ax, az), gira = Math.abs(ax * m.mz - az * m.mx) / ((a || 1) * (Math.hypot(m.mx, m.mz) || 1)), k = Math.min(1, (7 - 4.2 * gira) * dt / (a || 1)) /* a frenare si fa presto, a voltare si disegna una curva */; m.mx += ax * k; m.mz += az * k; m.mossoA = m.f_ }
/** Quanto si può già camminare verso (dx, dz): prima ci si gira, poi si va. */
const volto = (c, dx, dz) => { const l = Math.hypot(dx, dz) || 1, k = (dx * Math.sin(c.giro) + dz * Math.cos(c.giro)) / l; return k > 0.5 ? 1 : Math.max(0.3, 0.3 + k * 1.4) }
/** La strada va dritta al posto scelto: via il pezzo che passava prima dal centro e tornava indietro. Si ferma a `resta` metri da lì. */
const taglia = (via, x, z, resta) => { let k = 0, b = 1e9; via.forEach(([u, v], i) => { const l = Math.hypot(u - x, v - z); if (l < b - 0.05) { b = l; k = i } }); while (k > 0 && Math.hypot(via[k][0] - x, via[k][1] - z) < Math.max(2.4, resta + 0.8)) k--; const [u, v] = via[k], l = Math.hypot(x - u, z - v) || 1, e = Math.max(0, l - resta); return [...via.slice(0, k + 1), [u + (x - u) / l * e, v + (z - v) / l * e]] }
export class GentePaese {
  constructor(paese) { this.paese = paese; this.mondo = paese.mondo; this.gente = []; this.punti = []; this.file = new Map(); this.G = new THREE.Object3D(); this.giornata = new Giornata(this); this.rifugi = new RifugiOre(this.mondo); this.filaBus = new FilaBus(this) }
  /** A ogni fotogramma, prima del traffico: restituisce i punti dove le macchine devono fermarsi. */
  passa(t, x, z) {
    const dt = Math.min(0.1, Math.max(0, t - (this.tPrima ?? t))); this.tPrima = t; const N = this.mondo.persone; if (N) this.rifugi.passo(N, dt); const lontano = Math.hypot(x - CENTRO[0], z - CENTRO[1])
    if (!N || lontano > 420) return this.punti.length ? (this.punti = []) : this.punti
    if (!this.pronta) { if (lontano < 380) { this.lavoro ??= this.prepara(); const da = performance.now(); while (performance.now() - da < 2.5) if (this.lavoro.next().done) { this.pronta = true; break } } return this.punti }
    if (this.capo !== N || this.quanti !== qualita.ora.paese) this.nasce(N)
    this.punti = []; const g = this.gruppo; if (!g?.pronto) return this.punti; segui(this, g.eroe, dt); this.giornata.passo(N, dt)
    for (const p of g.gente) { if (p.rif.stato === 'via') continue; const a = p.corpo.x + this.ox, b = p.corpo.z + this.oz, k = this.P.tipo(a, b); if (k === 2 || k === 3) { this.punti.push([a, b, 1.7]); if (k === 3) this.punti.push([a, b, PRIMA, true]) } else if (p.m.vuole) this.punti.push(...p.m.vuole) }
    return this.punti
  }
  /** Le strade a piedi, a fette: gli alberi, i muri, i pali e le macchine ferme sono ostacoli; quelle in marcia no. */
  * prepara() {
    const { mondo, paese } = this, T = paese.traffico, inR = (q, x, z) => { const g = q[4] * Math.PI / 180, dx = x - q[0], dz = z - q[1]; return Math.abs(dx * Math.cos(g) - dz * Math.sin(g)) < q[2] / 2 && Math.abs(dx * Math.sin(g) + dz * Math.cos(g)) < q[3] / 2 }
    const imp = mondo.impianti.find((i) => i.annessi?.some((a) => a.capo === 'valle' && a.D.tipo === 'partenza')); if (!imp) return
    const { D, x, z } = imp.annessi.find((a) => a.capo === 'valle' && a.D.tipo === 'partenza'), giro = Math.atan2(-imp.ux, -imp.uz), u = (D.w - 22) / 2
    const S = this.S = { x: x + u * Math.cos(giro), z: z - u * Math.sin(giro), c: Math.cos(giro), s: Math.sin(giro), giro }; S.y = mondo.altezza(S.x, S.z)
    const annessi = mondo.impianti.map((i) => i.annessi)
    const muro = (a, b) => {
      const [p, q] = this.dentro(a, b); if (p > SALA.x0 - 0.4 && p < SALA.x1 + 0.4 && q < SALA.zf - 2.2 && q > SALA.zr - 1) return !(q > SALA.muro + 0.7 && p > SALA.xs)
      // il torrente si passa solo sul ponte delle casse; fuori dal pezzo pulito lo spiazzo della stazione resta alle macchine
      if (q > 16.2 && q < 24.6 && p > -D.w && p < 7.5 && Math.abs(p - 2) > 1.7) return true
      const B = mondo.barriere; if (B && Math.abs(p - 2) > 1.7 && q > 0 && (B.tocca(a - 0.5, b, a + 0.5, b) || B.tocca(a, b - 0.5, a, b + 0.5))) return true
      const auto = T.auto; T.auto = []; mondo.impianti.forEach((i) => (i.annessi = [])); try { return !!mondo.urto(a, b) } finally { T.auto = auto; mondo.impianti.forEach((i, k) => (i.annessi = annessi[k])) }
    }
    const P = this.P = new Passeggio({ vie: paese.vieStese, suolo: (a, b) => mondo.altezza(a, b), muro, piazza: (a, b) => paese.spiazzi.some((q) => inR(q, a, b)) }); yield * P.prepara()
    const F = this.sportello(2, 1.6), scala = this.fuori(RAMPA.corsie[0], RAMPA.z0 + 0.7), sala = this.fuori(SALA.x1 - 0.75, SALA.muro + 0.9)
    this.mete = { cassa: F, scala, sala, fermata: [264.6, -1371.4], ovest: [208, -1352], est: [329, -1355], parco: [300, -1362], piazza: [256, -1344.6], ...this.giornata.prepara() }
    this.viste = viste(this); this.viste.forEach((q, i) => (this.mete['vista' + i] = [q[0], q[1]])); { const q = this.fuori(RAMPA.corsie[1] + 3.4, RAMPA.z0 + 4.4); if (P.tipo(...q) === 5) this.mete.funivia = q }
    for (const [n, [a, b]] of Object.entries(this.mete)) { yield * P.calcola(n, a, b); yield }
    paese.traffico.fermata(265.2, -1376); const posti = []; for (const q of paese.parchi) if (q[0] > 270 && q[0] < 335 && q[1] < -1345) { const g = q[4] * Math.PI / 180; for (let k = -q[2] / 2 + 2; k < q[2] / 2 - 1; k += 2.7) { const v = q[3] / 2 - 3, a = q[0] + k * Math.cos(g) + v * Math.sin(g), b = q[1] - k * Math.sin(g) + v * Math.cos(g); if (!paese.macchine.urto(a, b)) posti.push([a, mondo.altezza(a, b) + 0.1, b]) } }
    paese.traffico.posteggi(posti); paese.traffico.scende = (c) => { c.torna = undefined; this.arrivata = c }
  }
  /** Dal mondo alla biglietteria e ritorno. */
  dentro(x, z) { const { S } = this, a = x - S.x, b = z - S.z; return [a * S.c - b * S.s, a * S.s + b * S.c] }
  fuori(p, q) { const { S } = this; return [S.x + p * S.c + q * S.s, S.z - p * S.s + q * S.c] }
  /** Davanti allo sportello k, a `d` metri dalla mensola. */
  sportello(k, d) { const L = SALA.x1 - SALA.xs, a = (SALA.xs + SALA.x1) / 2 - 0.7 - (L - 2.6) / 2; return this.fuori(a + (k + 0.44) * (L - 2.6) / 6, SALA.muro + d) }
  quota(x, z) {
    const [p, q] = this.dentro(x, z), G = 36
    if (p > SALA.x0 && p < SALA.x0 + 4.1 && q < RAMPA.z0 && q > SALA.scala - 3) { const n = Math.min(G, Math.ceil((RAMPA.z0 - q) / (RAMPA.z0 - RAMPA.z1) * G)); return this.S.y + SALA.h / G * n + 0.01 }
    return this.P.quota(x, z)
  }
  nasce(N) {
    if (this.gruppo) { this.gruppo.via = true; if (this.gruppo.pronto) this.gruppo.spegni(); const i = this.capo.gruppi.indexOf(this.gruppo); if (i >= 0) this.capo.gruppi.splice(i, 1) }
    this.capo = N; this.quanti = qualita.ora.paese; this.file.clear(); this.giornata.togli(); if (!this.P || !this.quanti) return (this.gruppo = null)
    const y = this.mondo.altezza(...CENTRO); this.ox = CENTRO[0]; this.oz = CENTRO[1]; this.oy = y; this.G.position.set(CENTRO[0], y, CENTRO[1]); this.mondo.scena.add(this.G); this.giornata.nasce()
    let righe = CHI.slice(0, this.quanti); if (righe.at(-1)[3]) righe = righe.slice(0, -1)
    this.gruppo = N.gruppo({ G: this.G, nome: 'paese', seme: 71, suolo: (a, b) => this.quota(a + this.ox, b + this.oz) - y, gente: righe.map(([tipo, solito, v], i) => {
      const ruolo = LAVORO[i] ?? solito
      const m = this.mete[['fermata', 'piazza', 'ovest', 'est', 'cassa', 'parco'][i % 6]], sci = /^sciat|maestro|anni80/.test(tipo) && ruolo !== 'passeggia' && ruolo !== 'parla' && ruolo !== 'con' && !LAVORO[i]
      return { tipo, ruolo, passo: v * (0.94 + 0.12 * ((i * 7) % 10) / 10), x: m[0] - this.ox + (i % 3 - 1) * 0.8, z: m[1] - this.oz + (i % 2) * 0.8, y: 0, fa: 'sta', sul: true, capo: ruolo === 'con' ? i - 1 : undefined, sci, energia: undefined, lato: ((i * 5) % 7 - 3) * 0.13,
        cose: sci ? [['X', 'scio'], ['X', 'scio']] : (ARNESI[ruolo] ?? []).map((q) => ['X', q]), recita: (p, dt, eng) => this.recita(p, dt, eng), assente: (p, dt) => this.assente(p, dt) }
    }) })
  }

  // ───────── Che cosa fa ognuno
  /** La prossima parte della giornata: passi { k, … } fatti uno dopo l'altro. */
  piano(p) {
    const oggi = this.giornata?.piano(p); if (oggi) return oggi // giornata.js: chi lavora e chi segue le ore
    const r = p.d.ruolo, salta = { k: 'assente' }
    if (r === 'passeggia' || r === 'parla' || r === 'amici') return prossima(this, p) // mete-paese.js: un motivo per volta, secondo come sta
    if (r === 'attesa') { p.m.perche = 'il pulmino' } if (r === 'attesa') return [{ k: 'vai', a: 'fermata', largo: 2.2 }, { k: 'bus' }, { ...salta, da: 'bus', t: fra(15, 40) }, { k: 'vai', a: 'cassa' }, { k: 'fila' }, { k: 'vai', a: 'sala' }, { ...salta, da: 'sala', t: fra(12, 40) }]
    const sale = [{ k: 'vai', a: 'cassa' }, { k: 'fila' }, { k: 'vai', a: 'scala' }, { k: 'scala', su: true }, { ...salta, da: 'scala', t: fra(12, 45) }, { k: 'scala', su: false }]
    if (r === 'auto') { p.m.perche = 'sciare'; return p.m.auto ? [...sale, { k: 'vai', a: 'auto' }, { k: 'sale' }] : [{ ...salta, da: 'auto', t: 0 }, ...sale, { k: 'vai', a: 'auto' }, { k: 'sale' }] }
    if (p.m.sciato) { p.m.sciato = false; return prossima(this, p) } p.m.sciato = true; p.m.perche = 'sciare'; return sale
  }
  avanti(p) { const m = p.m; m.via = m.vuole = null; m.f = 0; m.n = (m.n ?? -1) + 1; if (!m.piano || m.n >= m.piano.length) { const su = m.piano?.at(-1), P = this.piano(p); m.piano = su?.k === 'scala' && su.su && P[0].da !== 'scala' ? [{ k: 'assente', da: 'scala', t: fra(12, 45) }, { k: 'scala', su: false }, ...P] : P; m.n = 0 } } // chi è salito alla cabinovia ne riscende: prima ripartiva da lassù attraversando la rampa
  recita(p, dt, eng) {
    const c = p.corpo, m = p.m, d = p.d; m.f = (m.f ?? 0) + dt; c.haPosa = false
    if (!m.entrato) { m.entrato = m.attende = true; return this.sparisce(p) } // ventidue persone vestite nello stesso fotogramma si sentono: entrano una alla volta
    if (d.capo === undefined && m.piano && this.sgombera(p,dt)) {
      d.x=c.x; d.z=c.z; d.y=c.y; d.giro=c.giro
      if (d.sci) this.sci(p, eng, dt)
      return
    }
    m.f_ = (m.f_ ?? 0) + 1; if (d.capo !== undefined) m.storia ? this.giornata.recita(p, dt) : this.segue(p, dt)
    else {
      if (!m.piano) this.inizio(p); const s = m.piano[m.n], D = this.giornata ?? SENZA
      if (m.storia) D.recita(p, dt)
      else if (s.k !== 'assente' && s.k !== 'fila' && s.k !== 'scala' && s.k !== 'bus' && this.P.tipo(c.x + this.ox, c.z + this.oz) !== 3 && this.P.tipo(c.x + this.ox, c.z + this.oz) !== 2 && D.nota(p, dt)) m.f -= dt
      else if (s.k === 'assente') { if (s.da !== 'bordo' || this.nascosto(c.x + this.ox, c.z + this.oz)) this.sparisce(p); else { AZIONI.sta(c, p.t, VUOTO); this.avanti(p) } } else if (this[s.k]) this[s.k](p, s, dt); else if (D[s.k]) D[s.k](p, s, dt); else MESTIERI[s.k](this, p, s, dt, eng)
    }
    if (p.rif.stato === 'festa') this.discosta(p, dt)
    if (d.cose.length && !d.sci) { if (p.rif.stato === 'festa' && !(m.piano && DA_SE.includes(m.piano[m.n]?.k) && !(m.occhi?.ora > 0))) porta(p, eng, dt); riponi(p, eng) }
    if (p.rif.stato === 'festa') { d.x = c.x; d.z = c.z; d.y = c.y; d.giro = c.giro } // dopo uno spavento torna dov'era
    if (d.sci) { if (!c.haPosa && !c.siede && p.rif.stato === 'festa') AZIONI.sta(c, p.t, m.posa ?? VUOTO) /* finita una cosa, prima della prossima: senza una posa la presa si sommava a quella di prima */; this.sci(p, eng, dt) }
  }
  /** Nessuno dentro un altro: chi è troppo vicino fa mezzo passo di lato. Attorno a una storia si lascia più largo. Chi lavora, chi è in fila e chi è in una storia tiene il suo posto. */
  discosta(p, dt) {
    const c = p.corpo, m = p.m, L = p.gruppo.gente, io = L.indexOf(p), k = m.piano?.[m.n]?.k; m.spinto = Math.max(0, (m.spinto ?? 0) - dt); if (m.storia || FERMI.includes(k) || c.cade || c.leva) return; let X = 0, Z = 0
    for (const q of L) {
      if (q === p || q.rif.stato !== 'festa' || Math.abs(q.corpo.x - c.x) > 2) continue; const dx = c.x - q.corpo.x, dz = c.z - q.corpo.z, d = Math.hypot(dx, dz); if (d > 2 || Math.abs(q.corpo.y - c.y) > 1.2) continue
      if (p.d.sci) { const [u, v, l] = punta(p, q.corpo); if (l < 0.48) { const w = Math.min(1, (0.48 - l) * 3.2) / (l || 1); X += u * w; Z += v * w } }
      if (q.d.sci) { const [u, v, l] = punta(q, c); if (l < 0.48) { const w = Math.min(1, (0.48 - l) * 3.2) / (l || 1); X -= u * w; Z -= v * w } }
      const mio = q.d.capo === io || p.d.capo === L.indexOf(q), R = q.m.storia ? (mio || p.d.capo !== undefined && L[p.d.capo].m.storia ? 0.95 : 1.4) : 0.6 + (mio ? 0 : (p.d.sci ? 0.08 : 0) + (q.d.sci ? 0.08 : 0)); if (d >= R) continue
      const a = d > 0.02 ? Math.atan2(dx, dz) : p.seme * 2.4, v = Math.min(1, (R - d) * 3.2); X += Math.sin(a) * v; Z += Math.cos(a) * v
    }
    { const a = 1 - Math.exp(-dt * 6); X = m.sx_ = (m.sx_ ?? 0) + (X - (m.sx_ ?? 0)) * a; Z = m.sz_ = (m.sz_ ?? 0) + (Z - (m.sz_ ?? 0)) * a } // ci si scosta come un corpo, non a strattoni
    const v = Math.hypot(X, Z); if (v < 0.03) return; const g = Math.min(0.75, v) / v * dt, x = c.x + X * g, z = c.z + Z * g, t = this.P.tipo(x + this.ox, z + this.oz), qui = this.P.tipo(c.x + this.ox, c.z + this.oz); if (t === 0 || this.P.tipo(x + X / v * 0.3 + this.ox, z + Z / v * 0.3 + this.oz) === 0 /* le spalle non entrano nel muro */ || t !== qui && (t === 2 || t === 3)) return
    m.spinto = 0.3; c.x = x; c.z = z; c.vx += X * g / dt; c.vz += Z * g / dt; const y = c.suolo(x, z); c.sale(y, dt)
  }
  /** Quando ci si accorge del paese la giornata è già cominciata: ognuno è a un punto diverso della sua. */
  inizio(p) {
    const m = p.m, c = p.corpo; m.piano = this.piano(p); m.n = 0; m.f = 0; const v = m.piano.findIndex((s) => s.k === 'vai'); m.n = p.d.ruolo === 'auto' ? 0 : Math.max(0, v); m.porta = null; for (const q of m.piano.slice(0, m.n)) if (q.k === 'arnese') m.porta = q.che; const s = m.piano[m.n]; if (s.k !== 'vai') return
    const via = this.strada(p, s); if (via) { const piano = ([x, z]) => { const y = c.suolo(x - this.ox, z - this.oz); return [[0.35, 0], [-0.35, 0], [0, 0.35], [0, -0.35]].every(([a, b]) => Math.abs(c.suolo(x + a - this.ox, z + b - this.oz) - y) < 0.3) }; let i = Math.floor(via.length * Math.random() * 0.85); while (i < via.length - 1 && !piano(via[i])) i++ /* sul ciglio del ponte si nasceva con un piede nel torrente */; const q = via[i]; c.x = q[0] - this.ox; c.z = q[1] - this.oz; c.y = c.suolo(c.x, c.z); c.nuovo = true; m.via = null }
  }
  sgombera(p,dt) {
    const T=this.paese.traffico, m=p.m, c=p.corpo
    const a=T.pericolo?.fine>T.t ? T.pericolo : T.allarme
    if(!a && !m.riparo) return false
    const x=c.x+this.ox,z=c.z+this.oz
    if (!a || Math.hypot(x-a.x,z-a.z)>(a.r??95)+12 || m.auto || ['scala','assente'].includes(m.piano[m.n]?.k)) {
      if (m.riparo) {m.riparo=null;m.via=null;m.k=0;m.f=0;m.vuole=null;m.basso=m.indietro=0;c.fretta=1}
      return false
    }
    let r=m.riparo
    if (!r || Math.hypot(r.x-a.x,r.z-a.z)>18) {
      // Sfasare le reazioni evita che tutta la piazza parta insieme.
      r=m.riparo={x:a.x,z:a.z,attesa:.18+.95*Math.abs(Math.sin(p.seme))**1.7,via:null,t:0,q:Math.abs(Math.sin(p.seme*7.31)),m:{come:'sobbalzo',f:0,gesto:p.seme&3,da:{x:a.x-this.ox,y:c.y+1.3,z:a.z-this.oz}}}
      m.k=0;m.vuole=null;m.via=null
    }
    if ((r.attesa-=dt)<=0 && !r.scelta) {r.via=uscita(this,p,a,x,z);r.scelta=true}
    r.t+=dt; const occhi=()=>{r.t-=dt;guardati(p,r,dt,B,x,z)} // sgombero-gesti.js: la testa di chi cammina o sta in piedi; sobbalzo, corsa e riparo hanno già il corpo loro
    // Prima il sobbalzo, ognuno col suo gesto; poi si parte. Chi non ha dove andare, e chi è arrivato, si tiene basso e ogni tanto guarda.
    if (!r.scelta) {c.vx=c.vz=0;r.m.f=r.t;AZIONI.paura(c,p.t,r.m);return true}
    if (!r.via || r.arrivato) {
      c.vx=c.vz=0;c.fretta=1;m.basso=m.indietro=0;r.f=(r.f??0)+dt
      const M=r.m, s=Math.sin(r.f*(.5+.35*r.q)+p.seme);M.f=r.f;M.come=r.q<.45?'basso':'fiato';M.tiene=r.q<.2?1:0;M.sbircia=r.f>2?Math.max(0,s)**4:0
      const v=Math.atan2(M.da.x-c.x,M.da.z-c.z);c.giro+=gira(v-c.giro)*Math.min(1,dt*3)
      if (r.q>.8 && r.f>3.5) {AZIONI.sta(c,p.t,VUOTO);occhi()} else AZIONI.paura(c,p.t,M)
      return true
    }
    r.arrivato=this.passo(p,r.via,dt,Math.min(4.1,p.d.passo*(T.allarme?2.8:2.4)*(.9+.2*r.q)))
    if (m.v>1.7) { // da qui in su non è più una camminata
      const g=r.t*(.42+.2*r.q)+p.seme,u=g-Math.floor(g),volta=Math.max(0,Math.sin(Math.PI*Math.min(1,u*3.2)))**2
      m.basso=r.q<.5?.75-r.q:.1;m.indietro=(Math.floor(g)+p.seme&1?1:-1)*volta*(r.q>.25?.9:0);c.fretta=1.2;AZIONI.corre(c,p.t,m)
    } else {m.basso=m.indietro=0;c.fretta=1;occhi()}
    return true
  }
  strada(p, s) {
    const c = p.corpo; let x = c.x + this.ox, z = c.z + this.oz, via; const u = p.m.uscita; if (u) { p.m.uscita = null; const v = [x, z]; [x, z] = u; const w = this.strada2(p, s, x, z); return w && [v, ...w] } return this.strada2(p, s, x, z)
  }
  strada2(p, s, x, z) {
    let via; p.m.posto = null
    if (s.a === 'amico') { const o = s.chi?.corpo; if (!o || s.chi.rif.stato !== 'festa') return null; let n = null, d0 = 1e9; for (const k of this.P.campi.keys()) { const M = this.mete[k], d = M ? Math.hypot(M[0] - o.x - this.ox, M[1] - o.z - this.oz) : 1e9; if (d < d0) { d0 = d; n = k } } via = this.P.via(n, x, z, 0); if (!via) return null; const X = o.x + this.ox, Z = o.z + this.oz; return taglia(via, X, Z, 1.25) }
    if (s.a === 'auto') { const a = p.m.auto; if (!a) return null; const [q, r] = this.portiera(a); via = this.P.via('parco', x, z, p.d.lato); if (!via) return null; let k = 0, b = 1e9; via.forEach(([u, v], i) => { const l = Math.hypot(u - q, v - r); if (l < b) { b = l; k = i } }); return [...via.slice(0, k + 1), [q, r]] }
    via = this.P.via(s.a, x, z, p.d.lato); if (via && s.largo) { const [u, v] = via.at(-1), q = (s.a === 'fermata' && p.m.piano?.[p.m.n + 1]?.k === 'bus' ? this.filaBus?.coda() : null) ?? this.posto(p, u, v, s.largo); if (q) via = taglia(via, q[0], q[1], 0) }
    if (s.a === 'legge') { const q = via && this.giornata?.leggio(p); if (!q) return null; via[via.length - 1] = q }
    if (via && s.a === 'cassa') via = via.slice(0, -3); return via && via.length > 1 ? via : [[x, z], [x, z]]
  }
  /** Cammina lungo la sua strada: parte e si ferma con calma, scansa chi incontra, prima delle strisce guarda e aspetta. */
  vai(p, s, dt) {
    const c = p.corpo, m = p.m; if (!m.via) { m.via = this.strada(p, s); m.k = 0; if (!m.via) return this.avanti(p) }
    if (this.passo(p, m.via, dt)) this.avanti(p)
  }
  /** Sulle strisce c'è una macchina ferma: si passa davanti o dietro, invece di aspettare che si muova. j: il primo punto in strada. */
  attorno(m, j, L) {
    const V = m.via, G = this.paese.traffico.sbarra?.(L); if (!G) return; let n = j; while (n < V.length && n < j + 40 && [2, 3].includes(this.P.tipo(...V[n]))) n++; if (n >= V.length) return
    for (const [a, b] of G) { const N = V.map((q, i) => (i >= j && i < n ? [q[0] + a, q[1] + b] : q)); if (N.slice(j, n).every((q) => this.P.tipo(...q) !== 0 && !this.paese.traffico.arriva(...q))) { m.via = N; return } }
  }
  passo(p, V, dt, v = p.d.passo) {
    const c = p.corpo, m = p.m, x = c.x + this.ox, z = c.z + this.oz, E = p.gruppo.eroe; let k = m.k ?? 0
    while (k < V.length - 1 && Math.hypot(V[k][0] - x, V[k][1] - z) < (k < V.length - 2 ? 1.25 : 0.75)) k++; m.k = k; const ultimo = k === V.length - 1; let dx = V[k][0] - x, dz = V[k][1] - z; const d = Math.hypot(dx, dz)
    m.presso = ultimo && d < 0.9 && m.spinto > 0 ? (m.presso ?? 0) + dt : 0 // il posto è già di un altro: va bene anche qui accanto
    if (ultimo && (d < 0.18 || m.fermoDa > 6 || m.presso > 0.8)) { c.vx = c.vz = 0; m.v = 0; m.fermoDa = m.presso = 0; return true } if (m.tu_?.lato && !ultimo) { const q = V[Math.min(V.length - 1, k + 3)], t = this.P.tipo((x + q[0]) / 2, (z + q[1]) / 2); if (t !== 0 && t === this.P.tipo(x, z)) { dx = q[0] - x; dz = q[1] - z } } /* mentre ci si scosta si mira più avanti: il punto vicino tirava indietro */ { const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l }
    // le strisce: chi ci arriva si ferma finché chi guida non si è fermato
    const qui = this.P.tipo(x, z), su = qui === 2 || qui === 3; m.vuole = null; let fermo = false
    if (!su) for (let j = k, l = d; j < V.length && l < 1.7; j++) { const t = this.P.tipo(...V[j]); if (t === 2 || t === 3) { const L = []; for (let i = j; i < V.length && i < j + 14; i++) { const w = this.P.tipo(...V[i]); if (w !== 2 && w !== 3) break; if ((i - j) % 3 === 0) L.push([V[i][0], V[i][1], PRIMA, true]) } if (L.some(([a, b]) => this.paese.traffico.arriva(a, b))) { fermo = true; m.vuole = L; if (V === m.via) this.attorno(m, j, L) } break } if (j + 1 < V.length) l += Math.hypot(V[j + 1][0] - V[j][0], V[j + 1][1] - V[j][1]) }
    // chi viene incontro: ci si sposta a destra; chi sta davanti e va piano: si rallenta
    let spinta = 0, freno = 1; const altri = (a, b, r, muove) => { const ex = a - c.x, ez = b - c.z, l = Math.hypot(ex, ez), av = (ex * dx + ez * dz) / (l || 1); if (l < r && av > 0.2) { const lato = ex * dz - ez * dx; spinta += (Math.abs(lato) < 0.05 ? -1 : -Math.sign(lato)) * (1 - l / r); if (l < 0.75 && av > 0.75) freno = Math.min(freno, muove ? 0.45 : 0.25) } }
    const N = (m.tu_ ??= { lato: 0, stretto: 0 }), passa = (l) => { for (const a of [0.8, 1.9]) { const t = this.P.tipo(x + dx * a + dz * l * 0.8, z + dz * a - dx * l * 0.8); if (t === 0 || !su && (t === 2 || t === 3)) return false } return true }, tu = this.tu_ ?? { vx: 0, vz: 0 } // strada-viva.js: chi gioca lo si schiva già da lontano, con una curva sola
    spinta += devia(N, E.x - c.x, E.z - c.z, dx, dz, m.v ?? 0, tu.vx, tu.vz, passa); const M = (m.mezzo_ ??= { x: 0, z: 0, lato: 0 }); mezzoPasso(M, N, E.x - c.x, E.z - c.z, (m.mx ?? 0) - M.x, (m.mz ?? 0) - M.z, tu.vx, tu.vz, dt, (a, b) => { const t = this.P.tipo(x + a * 0.55, z + b * 0.55); return t !== 0 && (su || t !== 2 && t !== 3) }); { const l = Math.hypot(E.x - c.x, E.z - c.z); if (l < 0.75 && ((E.x - c.x) * dx + (E.z - c.z) * dz) / (l || 1) > 0.75) freno = 0.25 } { const L = this.giornata?.lavagna; if (L?.fuori && !(ultimo && d < 1.2)) altri(L.x, L.z, 1.5, true) } const GP = p.gruppo.gente, ioN = GP.indexOf(p); for (const q of GP) if (q !== p && Math.abs(q.corpo.x - c.x) < 3.4 && q.rif.stato !== 'via' && q.d.capo !== ioN) { const o = q.corpo; if (Math.abs(o.x - c.x) < 3.4 && Math.abs(o.z - c.z) < 3.4 && (q.m.v ?? 0) > 0.3 && o.vx * dx + o.vz * dz < -0.2) spinta += devia((m.lui_ ??= new WeakMap()).get(q) ?? (m.lui_.set(q, {}), m.lui_.get(q)), o.x - c.x, o.z - c.z, dx, dz, m.v ?? 0, o.vx, o.vz, passa) * 0.6; else altri(o.x, o.z, 1.3, true) }
    const eroe = Math.hypot(E.x - c.x, E.z - c.z) < 0.7; const vuole = fermo ? 0 : v * (su ? 1.15 : 1) * freno * (ultimo ? Math.min(1, 0.25 + d) : 1) * (eroe ? 0.3 : 1) * volto(c, dx, dz)
    if ((m.v ?? 0) < 0.03 && vuole > 0.1) { m.parte = (m.parte ?? 0) + dt } else if (m.v > 0.5 || vuole < 0.05) m.parte = 0; const pronto = !(m.parte > 0) || c.carica(m.parte) || m.v > 0.03; if (pronto && m.parte > 0 && m.v > 0.03) { m.parte += dt; c.carica(m.parte) }
    m.v = !pronto ? 0 : (m.v ?? 0) + (vuole - (m.v ?? 0)) * Math.min(1, dt * (vuole > (m.v ?? 0) ? 2.4 : 4.5)); m.fermoDa = m.v < 0.12 && !fermo ? (m.fermoDa ?? 0) + dt : 0
    m.lato_ = (m.lato_ ?? 0) + (Math.max(-0.9, Math.min(0.9, spinta)) - (m.lato_ ?? 0)) * Math.min(1, dt * (N.lato ? 5 : 3.5)); const l = Math.abs(m.lato_) < 0.01 ? 0 : m.lato_ /* ci si scosta e si rientra piano: da un fotogramma all'altro faceva zigzag */, ux = dx - dz * -l, uz = dz + dx * -l, n = Math.hypot(ux, uz) || 1, nx = c.x + ux / n * m.v * dt, nz = c.z + uz / n * m.v * dt
    const lm = 0.34 * Math.sign(l), muro = l && (this.P.tipo(nx + this.ox, nz + this.oz) === 0 || this.P.tipo(x + dz * lm, z - dx * lm) === 0) /* scostandosi non si striscia la spalla sul muro */; vira(m, (muro ? dx : ux / n) * m.v + M.x, (muro ? dz : uz / n) * m.v + M.z, dt); c.vx = m.mx; c.vz = m.mz; c.x += c.vx * dt; c.z += c.vz * dt; const y = c.suolo(c.x, c.z); c.sale(y, dt)
    if (m.v > 0.08 || vuole > 0.02) c.giro += gira(Math.atan2(ux, uz) - c.giro) * Math.min(1, dt * 6); if (m.v <= 0.08) c.vx = c.vz = 0
    if (m.v > 0.08) { AZIONI.cammina(c, p.t, m); spalla(p, N, dt, E.x - c.x, E.z - c.z); const io = p.gruppo.gente.indexOf(p), con = p.gruppo.gente[io + 1]; if (con?.d.capo === io && con.rif.stato === 'festa' && !N.lato) occhiata(p, con.corpo) } else { AZIONI.sta(c, p.t, VUOTO); if (fermo) c.T[B.ty] += 55 * Math.sin(p.t * 1.5 + p.seme) } // guarda di qua e di là
    return false
  }
  sta(p, s, dt) {
    const c = p.corpo, amico = p.gruppo.gente.find((q) => q.d.capo === p.gruppo.gente.indexOf(p) && q.rif.stato === 'festa'); c.vx = c.vz = 0
    const o = s.con?.corpo ?? amico?.corpo; let verso = null; if (o) verso = Math.atan2(o.x - c.x, o.z - c.z); else if (s.a) verso = Math.atan2(s.a[0] - this.ox - c.x, s.a[1] - this.oz - c.z); else if (s.verso !== undefined) verso = s.verso
    if (verso !== null) { // prima gli occhi e la testa, poi i piedi
      const g = gira(verso - c.giro); if (p.m.f > 0.35 + 0.3 * ((p.seme * 7) % 5) / 5) c.giro += g * Math.min(1, dt * 2.6); if (Math.abs(g) < 1.5) c.guarda(c.x + Math.sin(verso) * 6, c.y + (o ? 1.6 : 1.9), c.z + Math.cos(verso) * 6, 0.8 * Math.min(1, p.m.f * 3) * (o ? 0.5 : 1)) }
    if (!o && !s.fa) attende(p, dt, { verso }); else AZIONI[o && s.fa ? s.fa : 'sta'](c, p.t, (p.m.posa ??= { mani: ['tasche', 'conserte', undefined][p.seme % 3], bicchiere: -1 })); if (p.m.f > s.t || s.con && (s.con.rif.stato !== 'festa' || (s.con.m.v ?? 0) > 0.5)) { if (s.con) s.con.m.ospite = null; this.avanti(p) }
  }
  /** In fila allo sportello più corto; davanti al vetro si parla con chi vende. */
  coda(k) { const l = this.file.get(k) ?? []; this.file.set(k, l.filter((q) => q.gruppo === this.gruppo && q.rif.stato === 'festa' && q.m.sp === k)); return this.file.get(k) }
  fila(p, s, dt) {
    const c = p.corpo, m = p.m; if (m.sp === undefined) { let k = 0, n = 99; for (let i = 0; i < 6; i++) { const q = this.coda(i).length + 0.1 * Math.abs(i - 2); if (q < n) { n = q; k = i } } m.sp = k; this.file.get(k).push(p); m.via = [this.sportello(k, 2.6), this.sportello(k, 2.6)]; m.k = 0; m.servito = 0 }
    const i = Math.max(0, this.coda(m.sp).indexOf(p)), q = this.sportello(m.sp, 0.62 + i * 1.0); m.via ??= [this.sportello(m.sp, 2.6), q]; m.via[1] = q; const x = c.x + this.ox, z = c.z + this.oz, d = Math.hypot(q[0] - x, q[1] - z)
    if (d > 0.3 || m.v > 0.15) { this.passo(p, m.via, dt, 0.8); return } c.vx = c.vz = 0; m.v = 0; c.giro += gira(this.S.giro + Math.PI - c.giro) * Math.min(1, dt * 4)
    if (i) return AZIONI.sta(c, p.t, VUOTO); m.servito += dt; AZIONI.parla(c, p.t, VUOTO); if (m.servito > 6 + p.seme % 8) { m.uscita = this.sportello(m.sp, 2.7); m.sp = undefined; this.avanti(p) }
  }
  // ───────── Scala, pulmino, macchina: dove si sparisce davvero
  scala(p, s, dt) {
    const c = p.corpo, m = p.m; if (!m.via) { const u = RAMPA.corsie[s.su ? 0 : 1], P = [this.fuori(u, RAMPA.z0 + 0.5), this.fuori(u, RAMPA.z1), this.fuori(u, RAMPA.fondo)]; m.via = s.su ? P : P.reverse(); m.k = 0 }
    if (this.passo(p, m.via, dt, Math.min(0.72, p.d.passo * 0.6))) this.avanti(p)
  }
  pulmino() { return this.paese.traffico.auto.find((a) => a.bus) }
  /** Dove ci si ferma attorno a una meta: il primo punto dove non c'è già qualcuno fermo o in arrivo. Prima tre gruppetti finivano uno dentro l'altro. */
  posto(p, u, v, largo) {
    let meglio = null, voto = -1; const L = this.gruppo.gente, io = L.indexOf(p), qui = [0, 2, 3].includes(this.P.tipo(u, v)) ? 5 : this.P.tipo(u, v)
    for (let i = 0; i < 14; i++) {
      const a = p.seme * 2.4 + i * 2.4, r = largo * (0.7 + 0.12 * (i >> 1)), q = [u + Math.cos(a) * r, v + Math.sin(a) * r * 0.5]; const t = this.P.tipo(...q); if (t !== 5 && t !== 4 && t !== qui) continue
      const B = this.giornata?.lavagna; let d = 2.4; if (B && Math.hypot(B.mx - q[0], B.mz - q[1]) < 1.1) d = 0.2; for (const o of L) { if (o === p || o.d.capo === io || o.rif.stato !== 'festa') continue; const f = o.m.posto; d = Math.min(d, (o.m.v ?? 0) < 0.3 ? Math.hypot(o.corpo.x + this.ox - q[0], o.corpo.z + this.oz - q[1]) : 9, f ? Math.hypot(f[0] - q[0], f[1] - q[1]) : 9) }
      if (d > voto) { voto = d; meglio = q } if (d >= 2.4) break
    }
    return (p.m.posto = meglio)
  }
  /** Il punto davanti alla porta scorrevole (a destra) o alla portiera di chi guida (a sinistra). */
  portiera(a, lato = 1, lungo = 0.35) { const l = (a.posa.modello.largo / 2 + 0.45) * lato; return [a.x + a.fx * lungo + a.fz * l, a.z + a.fz * lungo - a.fx * l] }
  bus(p, s, dt) {
    if (this.filaBus?.aspetta(p, dt)) return
    const b = this.pulmino(), c = p.corpo, m = p.m; if (b?.porte && b.v < 0.1) { b.trattieni = true; const q = this.portiera(b, -1), x = c.x + this.ox, z = c.z + this.oz; if (!m.via) { m.via = [[x, z], q]; m.k = 0 } if (this.passo(p, m.via, dt)) { b.trattieni = false; this.avanti(p) } return }
    m.via = null; c.vx = c.vz = 0; const T = this.paese.traffico.bus; if (T) c.giro += gira(Math.atan2(T.x - this.ox - c.x, T.z - this.oz - c.z) + 0.3 * Math.sin(p.seme) - c.giro) * Math.min(1, dt * 2); AZIONI.sta(c, p.t, (m.posa ??= { mani: p.d.sci ? undefined : ['tasche', 'conserte'][p.seme % 2] })); if (m.f > 90) this.avanti(p)
  }
  sale(p) { const a = p.m.auto; if (a) a.torna = true; p.m.auto = null; this.avanti(p) }
  /** Il passo «assente»: entra e non si vede più, finché non tocca a lui uscire. */
  sparisce(p) { p.rif.stato = 'via'; p.m.fuori = 0; p.liv = p.prima = 4; p.mix = 1 } // subito al livello «assente»: nei tre decimi di dissolvenza persone.js lo prendeva per uno che scappa e lo rimandava in strada
  assente(p, dt) {
    const m = p.m, c = p.corpo; if (m.fuori === undefined) return false; m.fuori += dt; const g = p.gruppo, T = g.capo.t
    if (m.attende) { if (p.d.capo !== undefined) m.attende = false; else { if (T < (this.turno ?? 0)) return true; this.turno = T + 0.12; m.attende = false; this.inizio(p); if (m.piano[m.n].k !== 'assente') return this.appare(p, c.x + this.ox, c.z + this.oz, c.giro); m.fuori = 0 } }
    if (g.calma < 24) return true
    if (p.d.capo !== undefined) { const q = g.gente[p.d.capo]; if (q.rif.stato !== 'festa' || q.m.f < 0.6 + 0.4 * (p.seme % 3)) return true; return this.appare(p, q.corpo.x + this.ox, q.corpo.z + this.oz, q.corpo.giro) }
    const s = m.piano[m.n]; if (m.fuori < s.t) return true
    if (s.da === 'bus') { const b = this.pulmino(); if (!b?.porte || b.v > 0.1 || p.gruppo.capo.t < (this.scesi ?? 0)) return true; this.scesi = p.gruppo.capo.t + 1.7; const [a, z] = this.portiera(b, -1); this.avanti(p); return this.appare(p, a, z, Math.atan2(-b.fz, b.fx)) }
    if (s.da === 'auto') { const a = this.arrivata; if (!a) return true; this.arrivata = null; if (!a.sta) return true; a.torna = false; m.auto = a; const [u, z] = this.portiera(a, 1); this.avanti(p); return this.appare(p, u, z, Math.atan2(a.fz, -a.fx)) }
    if (s.da === 'scala') { const [u, z] = this.fuori(RAMPA.corsie[1], RAMPA.fondo); this.avanti(p); return this.appare(p, u, z, this.S.giro) }
    if (s.da === 'sala') { const [u, z] = this.mete.sala; m.porta = s.porta ?? null; this.avanti(p); return this.appare(p, u, z, this.S.giro) }
    const q = c.x + this.ox < CENTRO[0] ? this.mete.ovest : this.mete.est; if (!this.nascosto(q[0], q[1])) return true; this.avanti(p); return this.appare(p, q[0], q[1], 0)
  }
  /** Lontano, o alle spalle di chi guarda. */
  nascosto(x, z) { const E = this.gruppo.eroe; return Math.hypot(x - this.ox - E.x, z - this.oz - E.z) > 75 }
  appare(p, x, z, giro) { const c = p.corpo, m = p.m; m.orme = null; c.x = x - this.ox; c.z = z - this.oz; c.y = c.suolo(c.x, c.z); c.giro = giro; m.alti = undefined; /* gli sci si riprendono in mano da capo */ c.vx = c.vz = 0; c.nuovo = true; m.v = 0; m.f = 0; m.fuori = undefined; p.rif.stato = 'festa'; p.allarme = null; return true }
  /** Chi accompagna: di fianco, mezzo passo indietro; quando l'altro si ferma ci si gira a parlare. */
  segue(p, dt) {
    const g = p.gruppo, q = g.gente[p.d.capo], c = p.corpo, m = p.m, o = q?.corpo; if (!o) return; if (q.rif.stato === 'via') { if (q.m.fuori !== undefined) this.sparisce(p); return } if (q.rif.stato !== 'festa') { c.vx = c.vz = 0; return AZIONI.sta(c, p.t, VUOTO) }
    // resta indietro: ripassa dove è passato l'altro, così trova il ponte e le strisce anche lui
    const O = (m.orme ??= []); if (!m.insieme) { m.insieme = true; O.length = 0; c.x = o.x - 0.6 * Math.cos(o.giro); c.z = o.z + 0.6 * Math.sin(o.giro); if (this.P.tipo(c.x + this.ox, c.z + this.oz) === 0) { c.x = o.x; c.z = o.z } c.y = c.suolo(c.x, c.z); c.nuovo = true }
    const u = O.at(-1); if (!u || Math.hypot(u[0] - o.x, u[1] - o.z) > 0.5) O.push([o.x, o.z]); const via = Math.hypot(c.x - o.x, c.z - o.z); if (via < 1.8) O.length = 0; while (O.length > 1 && Math.hypot(O[0][0] - c.x, O[0][1] - c.z) < 0.6) O.shift()
    const F = this.filaBus?.accanto(q), mv = q.m.v ?? 0, cam = mv > 0.15 || O.length > 1, k = Math.cos(o.giro), s = Math.sin(o.giro), mio = (c.x - o.x) * k - (c.z - o.z) * s, lato = 0.62 * (m.fianco_ = Math.abs(mio) > 0.35 ? Math.sign(mio) : m.fianco_ ?? (p.seme % 2 ? 1 : -1)) /* dal lato dove già si è: l'altro si volta, non gli si gira attorno */, legge = !cam && q.m.piano?.[q.m.n]?.k === 'legge', av = cam ? -0.25 : legge ? -0.7 : 0.3, fi = cam ? lato : lato * (legge ? 0.7 : 1.4); let X = o.x + s * av + k * fi, Z = o.z + k * av - s * fi; const R = q.m.storia; if (R?.nome === 'ritrovo') { const e = R.chi[1 - R.chi.indexOf(q)].corpo, l = Math.hypot(e.x - o.x, e.z - o.z) || 1, ux = (e.x - o.x) / l, uz = (e.z - o.z) / l, w = Math.sign(lato); X = o.x - ux * 1.25 - uz * w * 0.95; Z = o.z - uz * 1.25 + ux * w * 0.95 } // mentre l'altro ritrova un amico si resta due passi indietro: l'abbraccio è loro
    else if ((!cam && via < 1.6 || cam && (m.v ?? 0) < 0.1 && via < 1.75 && O.length < 2) && via > 0.55) /* già vicini: ci si gira soltanto. Inseguire il fianco di uno che si volta verso di te era un girotondo */ { X = c.x; Z = c.z }
    let dietro = false // sulla scala e lungo i muri si sta in fila: puntare a dove l'altro sarà ci metteva dentro di lui
    if (F && O.length < 2) { X = F[0] - this.ox; Z = F[1] - this.oz; if (Math.hypot(X - c.x, Z - c.z) < 0.3) { X = c.x; Z = c.z } } else if (O.length > 1) [X, Z] = O[0]; else if (this.P.tipo(X + this.ox, Z + this.oz) === 0 || this.P.tipo(o.x + (X - o.x) * 1.4 + this.ox, o.z + (Z - o.z) * 1.4 + this.oz) === 0 /* a filo del muro no: ci vuole posto per le spalle */ || this.P.tipo(X + this.ox, Z + this.oz) === 1 && this.P.tipo(o.x + this.ox, o.z + this.oz) !== 1 /* né nel mucchio di neve a bordo strada: ci spariva fino alla vita */) { X = o.x - s * 0.8; Z = o.z - k * 0.8; dietro = true } const dx0 = X - c.x, dz0 = Z - c.z, d = Math.hypot(dx0, dz0), dx = dx0 + (cam && O.length < 2 && !dietro ? o.vx * 0.8 : 0), dz = dz0 + (cam && O.length < 2 && !dietro ? o.vz * 0.8 : 0), l1 = Math.hypot(dx, dz) || 1 /* si punta a dove sarà l'altro fra poco */, v = O.length > 1 ? q.d.passo * 1.35 : Math.min(q.d.passo * 1.45, cam ? mv + (d - 0.12) * 1.1 : d * 1.6)
    m.v = (m.v ?? 0) + (Math.max(0, d < 0.1 ? 0 : v * (d > 0.3 ? volto(c, dx, dz) : 1)) - (m.v ?? 0)) * Math.min(1, dt * 4); if (m.v > 0.1 && d > 0.03) { const l = m.v * dt < d ? m.v * dt : Math.max(d, mv * dt); vira(m, dx / l1 * l / dt, dz / l1 * l / dt, dt); c.vx = m.mx; c.vz = m.mz; c.x += c.vx * dt; c.z += c.vz * dt; c.giro += gira(Math.atan2(c.vx, c.vz) - c.giro) * Math.min(1, dt * 5); AZIONI.cammina(c, p.t, m); if (cam && !m.storia) occhiata(p, o) }
    else if (F || q.m.att && q.m.piano?.[q.m.n]?.k === 'sta' && !q.m.piano[q.m.n].fa) { m.v = 0; attende(p, dt, { verso: q.corpo.giro + 0.3, con: q, stretto: true }) }
    else { c.vx = c.vz = 0; c.guarda(o.x, o.y + 1.58 * (o.k ?? 1), o.z, 0.7 * (Math.sin(p.t * 0.6 + p.seme) > -0.7 ? 1 : 0.2)); c.giro += gira(Math.atan2(o.x - c.x, o.z - c.z) - c.giro) * Math.min(1, dt * 3); AZIONI[q.m.piano?.[q.m.n]?.fa === 'parla' ? 'parla' : 'sta'](c, p.t, (m.posa ??= { mani: ['tasche', undefined][p.seme % 2], bicchiere: -1 })) }
    const y = c.suolo(c.x, c.z); c.sale(y, dt)
  }
  /** Con qualcuno vicino alle punte, adesso o fra un attimo, gli sci non restano sulla spalla: si alzano dritti davanti a sé, a due mani, e tornano su quando c'è posto. Torna 0 (in spalla) .. 1 (dritti). */
  dritti(p, dt) {
    const c = p.corpo, m = p.m; let l = 9
    for (const q of p.gruppo.gente) {
      const o = q.corpo; if (q === p || q.rif.stato !== 'festa' || Math.abs(o.x - c.x) > 4 || Math.abs(o.z - c.z) > 4 || Math.abs(o.y - c.y) > 2) continue
      for (const t of [0, 0.5, 1, 1.5]) l = Math.min(l, sciDa(c, c.giro, o.x + (o.vx - c.vx) * t, o.z + (o.vz - c.vz) * t) - t * 0.1)
    }
    { const E = p.gruppo.eroe, tu = this.tu_; if (E && Math.abs(E.x - c.x) < 4 && Math.abs(E.z - c.z) < 4 && Math.abs(E.y - c.y) < 2) for (let t = 0; t < 0.85; t += 0.1) { const x = E.x + ((tu?.vx ?? 0) - c.vx) * t, z = E.z + ((tu?.vz ?? 0) - c.vz) * t; if (t && Math.hypot(x - c.x, z - c.z) < 0.5) break /* attraverso di lei non passi: da sinistra gli sci li alzava per niente */; l = Math.min(l, sciDa(c, c.giro, x, z)) } } // anche per te: ti si fermava davanti con le code sul petto. Ad alzarli ci vuole quasi un secondo: si comincia prima che arrivi
    if (l < 0.62) m.stretti = 1.6; else if (l > 0.85) m.stretti = Math.max(0, (m.stretti ?? 0) - dt)
    const v = m.stretti > 0 ? 1 : -1, d = c.nuovo || m.alti === undefined ? 1 : dt / 0.85; return m.alti = Math.max(0, Math.min(1, (m.alti ?? 0) + v * d))
  }
  /** Gli sci sulla spalla destra, come chi sale sul tetto in follie.js ma senza mai posarli. */
  sci(p, eng, dt) {
    p.corpo.ingombro = true; const c = p.corpo, m = p.m, H = p.cose.filter((q) => q.tipo === 'scio').map((q) => q.h); if (H.length < 2) return; if (eng.cose.siVede && !(eng.cose.siVede(H[0]) && eng.cose.siVede(H[1]))) { m.sci = null; m.alti = undefined /* arrivano tardi con te già addosso: compaiono dritti in mano, non partono dalla spalla passandoti davanti al petto */; return } c.mano(1, -0.25, 1.32, 0.34); c.palmo(1, 0.3, 0.4, 0.7, 0.6, -0.7, 0); c.dita(1, 0.8, 0.5); c.gomito(1, -0.7, -1, -0.1)
    const alti = this.dritti(p, dt), u = alti * DRITTI; m.sci = alti < 0.5 ? 'spalla' : 'dritti'; if (p.dist > eng.Q.cose * 2.4) return; const coppia = (m.sciTetto ??= [{ dx: 0, dy: 0, dz: 0 }, { dx: 0, dy: 0, dz: 0 }]), guanti = (m.guantiSci ??= p.spec?.capi.some((k) => k.n === 'guanti') ?? true), Q = SPALLA
    if (c.nuovo) { Q.x = c.x - 0.2 * c.k * Math.cos(c.giro); Q.y = c.y + 1.4 * c.k; Q.z = c.z + 0.2 * c.k * Math.sin(c.giro) } else { c.posa.punto(Q, 'R_UpperArm'); const a = c.giro - c.posa.giro, dx = Q.x - c.posa.x, dz = Q.z - c.posa.z; Q.x = c.x + dx * Math.cos(a) + dz * Math.sin(a); Q.z = c.z - dx * Math.sin(a) + dz * Math.cos(a); const su = c.y - c.posa.y; Q.y += c.cala && Math.abs(su) < 0.3 ? c.cala[3] / 60 : su /* sui gradini la spalla sale col corpo, non coi piedi */ }
    const limite = eng.Q.casco; for (const i of [0, 1]) { const h = H[i], q = mettiSci(c, i, Q, c.piedi[i], 0, u, coppia[i]); q.h = h; afferraSci(c, i, q, u, B, guanti); if (limite > 0 && h.v.inAttesa && p.dist < limite + 8) h.v.pronta ??= eng.cose.preparaVicino(h.v); q.lontano = limite <= 0 || p.dist > limite * (h.banda ? 1 : 1.15) }
  }
}
