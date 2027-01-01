// La scena del fermo: arrivano, segnale con la mano, uno parla e l'altro guarda intorno; documento, zaino, taccuino, radio. Poi si riparte, sempre.
// Si aggancia da fuori a Carabinieri (carabinieri.js) con `new Fermo(carabinieri)`: avvolge comincia, scena, vesti, regia, veste, salita e azzera, senza toccarne il codice.
// Se finisce in arresto si passa alla scena di sempre, con le manette. Chi decide è fermo.js, chi parla fermo-dialoghi.js, chi mostra le scelte è il palco del gioco.
//   fermo.ferma({ reati, visto, addosso, pattuglia })   l'ingresso per tutti: vedi diario/claude-fermo.md
import { punto } from './arresto-posto.js'
import * as THREE from 'three'
import { officina as O } from './folla.js'
import { mosseServizio, P, SERVIZIO } from './figure-azione.js'
import { COLORI_DIVISA, divisa, puntiDi } from './corpo-vero.js'
import { espressione } from './gesti-pattuglia.js'
import * as K from './persone-corpo.js'
import { Dialogo } from './dialogo.js'
import { durata } from './comparse.js'
import { vivo } from './vivo.js'
import { rientra } from './agenti-piede.js'
import { Caso, coppia, daFatto, ESITI, memoriaNuova, passaTempo, REATI } from './fermo.js'
import { Colloquio } from './fermo-dialoghi.js'

const { V, SUOLA, inclina, mano, piediSci, conSci } = O
const limita = (x, a, b) => Math.min(b, Math.max(a, x)), liscio = (a, b, x) => { const t = limita((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }, verso = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), caso = (a, b) => a + Math.random() * (b - a)

// ───────── Le mosse in più, dopo quelle di servizio. Ognuna due volte: chi gioca sta alla loro sinistra (s = 1) o alla loro destra (s = −1).
export const MIE = ['ascolta', 'cintura', 'apre', 'conta', 'calma', 'intornoA', 'intornoB', 'scriveA', 'scriveB', 'porge', 'legge', 'fruga']
export const QUANTE_MOSSE = SERVIZIO + MIE.length * 2
export const mossa = (nome, s) => SERVIZIO + MIE.indexOf(nome) * 2 + (s > 0 ? 0 : 1)
const nascosti = (J) => (J.bastoni = [0, 1].map((i) => ({ p: V((i ? -1 : 1) * 0.12, -0.5, -0.4), d: V(0, 0, 1) })))
const ritto = ({ avanti = 6, fianco = 0, giro = 0, anca = [0, 0.94, -0.035], braccia, testa = [0, 0, 0], larghi = 0.15 }) => ({ ...inclina(avanti, fianco, giro), anca: V(...anca), piedi: piediSci().map((f, i) => ({ ...f, p: V((i ? -1 : 1) * larghi, f.p.y, f.p.z) })), ginocchia: [V(0.12, 0, 1), V(-0.12, 0, 1)], braccia, testa, senzaZaino: false, rifinisci: (J) => { conSci(J); nascosti(J) } })
/** v: la mano dalla parte di chi gioca (0 sinistra, 1 destra), l: l'altra. */
const una = (s) => {
  const v = s > 0 ? 0 : 1, due = (a, b) => (v ? [b, a] : [a, b]), G = 20 * s, T = 0.34 * s, X = (x, y, z, g) => mano(v, x, y, z, g), Y = (x, y, z, g) => mano(1 - v, x, y, z, g)
  return {
    ascolta: () => ritto({ avanti: 5, giro: G, testa: [0.03, T, 0.03 * s], braccia: due(X(0.24, 0.93, 0.14, [1, 0.1, -0.5]), Y(0.27, 0.9, 0.12, [1, 0.1, -0.5])) }),
    cintura: () => ritto({ avanti: 4, fianco: -2 * s, giro: G * 0.8, anca: [0.03 * s, 0.94, -0.035], testa: [-0.02, T, -0.05 * s], braccia: due(X(0.17, 1.04, 0.19, [1, 0, -0.35]), Y(0.18, 1.02, 0.18, [1, 0, -0.35])) }),
    apre: () => ritto({ avanti: 8, giro: G, testa: [0.02, T, 0.05 * s], braccia: due(X(0.27, 1.12, 0.36, [1, -0.6, -0.4]), Y(0.24, 0.95, 0.13, [1, 0.1, -0.5])) }),
    conta: () => ritto({ avanti: 7, fianco: 2 * s, giro: G * 1.1, testa: [0.05, T, 0], braccia: due(X(0.2, 0.98, 0.18, [1, 0.1, -0.5]), Y(0.12, 1.2, 0.36, [1, -0.7, -0.2])) }),
    calma: () => ritto({ avanti: 9, giro: G, anca: [0, 0.92, -0.06], testa: [0.04, T, 0], braccia: due(X(0.23, 1.08, 0.42, [1, -0.5, -0.2]), Y(0.24, 1.05, 0.38, [1, -0.5, -0.2])) }),
    intornoA: () => ritto({ avanti: 4, giro: -26 * s, anca: [-0.03 * s, 0.94, -0.03], testa: [-0.03, -0.5 * s, 0], braccia: due(X(0.2, 1.0, 0.2, [1, 0, -0.35]), Y(0.26, 0.91, 0.1, [1, 0.1, -0.5])) }),
    intornoB: () => ritto({ avanti: 6, giro: 8 * s, anca: [0.035 * s, 0.935, -0.04], testa: [-0.06, 0.12 * s, 0.03 * s], braccia: due(X(0.25, 0.92, 0.13, [1, 0.1, -0.5]), Y(0.18, 1.03, 0.2, [1, 0, -0.35])) }),
    scriveA: () => ritto({ avanti: 9, giro: G * 0.45, testa: [0.36, 0.1 * s, 0], braccia: [mano(0, 0.07, 1.16, 0.33, [1, -0.6, -0.2]), mano(1, 0.0, 1.21, 0.31, [1, -0.5, -0.2])] }),
    scriveB: () => ritto({ avanti: 9.5, giro: G * 0.45, testa: [0.34, 0.13 * s, 0], braccia: [mano(0, 0.07, 1.155, 0.33, [1, -0.6, -0.2]), mano(1, -0.045, 1.195, 0.325, [1, -0.5, -0.2])] }),
    porge: () => ritto({ avanti: 13, giro: G * 1.35, anca: [0.02 * s, 0.925, -0.05], testa: [0.12, T * 0.9, 0], braccia: due(X(0.36, 1.08, 0.46, [1, -0.7, -0.3]), Y(0.24, 0.95, 0.13, [1, 0.1, -0.5])) }),
    legge: () => ritto({ avanti: 7, giro: G * 0.6, testa: [0.33, 0.14 * s, 0], braccia: due(X(0.1, 1.22, 0.32, [1, -0.6, -0.2]), Y(0.22, 1.0, 0.18, [1, 0.1, -0.4])) }),
    fruga: () => ritto({ avanti: 15, giro: G * 1.6, anca: [0.03 * s, 0.915, -0.07], testa: [0.24, T, 0], braccia: due(X(0.36, 1.2, 0.36, [1, -0.6, -0.4]), Y(0.02, 1.16, 0.44, [1, -0.6, -0.2])) }),
  }
}
export const mosseFermo = () => { const A = una(1), B = una(-1); return MIE.flatMap((k) => [A[k], B[k]]) }

/** Dove deve stare il polso perché il palmo tocchi `m` (nel riferimento della persona), senza allungare il braccio oltre il vero. */
const SPALLA = new THREE.Vector3(), DIR = new THREE.Vector3(), GOMITO = new THREE.Vector3(), POLSO = new THREE.Vector3(), PALMO = 0.085, LUNGO = 0.52
export function arriva(X, i, m, s) {
  const giro = (s > 0 ? 1 : -1) * 0.46, l = i ? -1 : 1; SPALLA.set(l * 0.19 * Math.cos(giro) + 0.14 * Math.sin(giro), 1.4, -l * 0.19 * Math.sin(giro) + 0.14 * Math.cos(giro))
  // il palmo sta oltre il polso, in linea con l'avambraccio: gomito e polso si cercano insieme
  const g = GOMITO.copy(SPALLA).lerp(m, 0.5), w = POLSO; let manca = 0
  for (let k = 0; k < 7; k++) {
    DIR.copy(m).sub(g).normalize(); w.copy(m).addScaledVector(DIR, -PALMO); DIR.copy(w).sub(SPALLA); const d = DIR.length() || 1, r = limita(d, 0.2, LUNGO); manca = Math.max(0, d - LUNGO); DIR.divideScalar(d); w.copy(SPALLA).addScaledVector(DIR, r)
    const h = Math.sqrt(Math.max(0.0004, 0.0715 - r * r / 4)); g.copy(SPALLA).lerp(w, 0.5); g.x += l * h * 0.55; g.y -= h * 0.83
  }
  w.toArray(X, 9 + i * 3); g.toArray(X, 15 + i * 3); return manca
}

/** Un agente visto dal dialogo: il minimo che dialogo.js e regia.js chiedono a una comparsa. */
class Voce {
  constructor(chi, u) { this.chi = { ...chi, nome: chi.nome, tinta: '#9fc3ff' }; this.u = u; this.fa = 'fermo'; this.detto = null; this.guarda = 'tu' }
  get x() { return this.u.x } get z() { return this.u.z }
  dice(testo, dura = durata(testo)) { this.detto = { testo, t: 0, dura }; this.u.umore ??= null; return dura }
  senti() {} fai() {}
}

const CARTA = { w: 0.086, h: 0.054 }
/** Da dove si guardano mentre arrivano: [avanti, lato, altezza, mira avanti, mira lato, mira altezza], la preferita per prima. */
const SCATTI = (l) => [[-1.2, -5.8], [1.8, -5.6], [-3.4, -4.4], [-1.2, 5.8], [1.8, 5.6], [-4.8, -2.4], [4.6, -2.6], [-4.8, 2.4]].map(([a, b]) => [a, b * l, 1.7, 0.5, 0, 1.1])
export class Fermo {
  constructor(C, { filo = vivo } = {}) {
    this.C = C; this.filo = filo; this.q = null; this.reati = []; this.attesa = null; this.t = 0; this.fonti = []; this.M = memoriaNuova(null);
    // Carabinieri ha già un metodo fermo() (in gara l'inseguimento si ferma): il nome vale per tutti e due, chiamato fa quello di prima, come oggetto è questo
    const gara = C.fermo?.bind(C); C.fermo = new Proxy(() => {}, { apply: () => { if (this.q) this.lascia(); this.attesa = null; return gara?.() }, get: (_, k) => { const v = this[k]; return typeof v === 'function' ? v.bind(this) : v }, set: (_, k, v) => { this[k] = v; return true } })
    const di = (n) => C[n].bind(C); this.suo = { comincia: di('comincia'), scena: di('scena'), vesti: di('vesti'), regia: di('regia'), veste: di('veste'), passo: di('passo'), salita: di('salita'), azzera: di('azzera'), vaVia: C.caccia.vaVia.bind(C.caccia) }
    C.comincia = (S, A, e) => this.comincia(S, A, e); C.scena = (S, dt, A) => (this.q ? this.passo(S, dt, A) : this.suo.scena(S, dt, A)); C.vesti = (p) => (this.q ? this.vesti(p) : this.suo.vesti(p)); C.regia = (...a) => (this.q ? this.regia(...a) : this.suo.regia(...a))
    C.veste = (u, dt, d) => (u.gesti ? this.veste(u, dt, d) : this.suo.veste(u, dt, d)); C.passo = (S, dt, A) => { this.prima(S, dt, A); this.suo.passo(S, dt, A) }; C.salita = (S, dt, A) => { this.biglietto(S, A); passaTempo(this.M, dt); this.suo.salita(S, dt, A) }
    C.azzera = () => { this.lascia(); this.reati.length = 0; this.attesa = null; this.suo.azzera() }; C.caccia.vaVia = (u, dt, d) => (u.congedo > 0 ? this.saluta(u, dt, d) : this.suo.vaVia(u, dt, d))
    this.fili = [filo.su('reato', (e) => this.segna(e))]
  }
  butta() { for (const f of this.fili) f() }
  get io() { return this.C.az.io }
  /** La memoria è quella salvata; si rilegge quando cambia la partita. */
  memoria() { const io = this.io; if (io && io.fermo !== this.M) this.M = io.fermo = memoriaNuova(io.fermo); return this.M }
  salva() { this.C.az.salva?.() }

  // ───────── Che cosa hanno visto
  /** Ogni reato resta in mente per tre minuti: chi l'ha visto, e quanto bene. */
  segna(e) {
    const C = this.C; if (!C.az.vale || this.q || C.arresto) return; const x = e.x ?? C.d?.x, z = e.z ?? C.d?.z, vede = (u, r) => Math.hypot(u.x - x, u.z - z) < r, G = C.gente?.pattuglia
    const loro = C.caccia.unita.some((u) => !u.terra && (u.vede || vede(u, 45)) && vede(u, 90)) || (G?.due ?? []).some((n) => n.vivo && vede(n, 70)), tipo = daFatto(e, { mezzo: !!(C.M.mezzi?.q || C.M.mezzi?.fase) })
    const visto = Number.isFinite(e.visto) ? e.visto : loro ? 2 : (e.testimoni ?? C.testimoni?.(x, z) ?? 0) >= 1 ? 1 : 0; this.nota(tipo, visto, e)
    if (this.M.occhio > 0 && visto < 2) C.caccia.reato({ x, z, gravita: 0.4 * (e.gravita ?? 1), testimoni: 2 }) // ti tengono d'occhio: la voce arriva prima
  }
  nota(tipo, visto, { visti = null, buttata = false } = {}) {
    let r = this.reati.find((q) => q.tipo === tipo); if (r) { r.visto = Math.max(r.visto, visto); r.t = this.t } else this.reati.push(r = { tipo, visto, t: this.t })
    if (visti) r.visti = { comprare: !!(r.visti?.comprare || visti.comprare), fumare: !!(r.visti?.fumare || visti.fumare) }; if (buttata) r.buttata = true
  }
  /** Quello che hai addosso adesso e che non dovresti avere. fonti: altri temi possono aggiungere la loro (l'erba). */
  addosso() {
    const az = this.C.az, R = this.S?.R?.extra?.inGiro?.roba, A = { erba: 0, roba: R?.lista?.filter((o) => o.dove !== 'fuori').length ?? 0, arma: !!(az.armi?.arma || az.armi?.zaino?.length || az.granate?.ho) }
    for (const f of this.fonti) { const q = f() ?? {}; A.erba += q.erba ?? 0; A.roba += q.roba ?? 0; A.arma ||= !!q.arma } return A
  }

  // ───────── L'ingresso
  /** Ferma chi gioca. Torna 'subito', 'attesa' (arrivano appena possono) o false (nessuno qui vicino, o c'è già un'altra scena). */
  ferma({ reati = [], visto = 2, addosso = null, pattuglia = null, resa = false, visti = null, buttata = false } = {}) {
    const C = this.C, S = C.S ?? C.az.S; if (this.q || C.arresto || this.attesa || !S?.d || !C.az.vale) return false
    const L = (Array.isArray(reati) ? reati : [reati]).map((r) => (typeof r === 'string' ? { tipo: r, visto } : { visto, ...r })), voluti = { reati: L, addosso, pattuglia, resa, visti, buttata, t: 0 }
    const vicini = this.chiCe(S.d, pattuglia); if (!vicini) { for (const r of L) this.nota(r.tipo, r.visto, { visti, buttata }); return false }
    C.prepara?.(); this.attesa = voluti; return this.prova(S, C.A ?? C.az.A) ? 'subito' : 'attesa'
  }
  chiCe(d, pattuglia) { const C = this.C, l = (n) => Math.hypot(n.x - d.x, n.z - d.z); return pattuglia?.length || C.caccia.unita.some((u) => !u.terra && u.tipo !== 'eli' && l(u) < 60) || (C.gente?.pattuglia?.due ?? []).some((n) => n.vivo && l(n) < 60) }
  prova(S, A) {
    const Q = this.attesa, C = this.C, d = S.d; if (!Q || !C.pronti || d.a || d.aria || !A) return false
    if (!C.caccia.unita.some((u) => !u.terra && u.tipo !== 'eli')) { const R = C.gente?.pattuglia, v = (Q.pattuglia ?? R?.due ?? []).filter((n) => n.vivo); if (!v.length || v.some((n) => n.azione || n.giu)) return false; R.parte(d, v, C.caccia) } // la ronda diventa le due unità, dal punto dov'è
    C.vesteTutti(0.016, d); this.attesa = null; this.comincia(S, A, { come: Q.resa ? 'resa' : 'fermo', stelle: C.caccia.stelle, voluti: Q }); return !!this.q
  }
  /** Prima di ogni passo dei carabinieri. */
  prima(S, dt, A) {
    this.S = S; this.memoria(); this.t += dt; passaTempo(this.M, dt); this.reati = this.reati.filter((r) => this.t - r.t < 180); if (this.C.caccia.stato === 'insegue' && !this.C.arresto) { if ((this.corsa = (this.corsa ?? 0) + dt) > 9 && S.d?.v > 5) this.nota('fuga', 2) } else if (!this.C.caccia.stelle) this.corsa = 0
    if (this.attesa || this.reati.length || this.C.caccia.stelle) this.cuce()
    if (this.attesa) { this.attesa.t += dt; if (!this.prova(S, A) && this.attesa?.t > 12) { for (const r of this.attesa.reati) this.nota(r.tipo, r.visto, this.attesa); this.attesa = null } }
  }
  /** I corpi veri si cuciono prima, appena c'è qualcosa da chiedere: a scena cominciata il primo gesto li troverebbe ancora leggeri. Uno per volta, li tiene il gioco. */
  cuce() {
    const C = this.C, V = C.veri; if (!V?.chiedi || !V.tutti || !C.pronti || V.inCorso?.size) return; const A = C.agenti ?? (this.agenti(), C.agenti), quali = C.caccia.unita.filter((u) => !u.terra && u.f && (u.tipo === 'sci' || u.tipo === 'moto')).slice(0, 2).map((u) => (u.ronda ? (u.ronda.da.taglia === 4 ? 2 : 0) : u.f.i % 3)), voluti = quali.length ? quali : [0, 2]
    for (const i of new Set(voluti)) if (V.tutti.filter((o) => o.nome === A[i].nome).length < voluti.filter((q) => q === i).length && !V.liberi.some((o) => o.nome === A[i].nome)) return void V.chiedi(A[i].nome, A[i])
  }
  /** Skipass sospeso: in seggiovia si sale lo stesso, ma si paga la corsa. */
  biglietto(S, A) { const s = S.giro?.salita; if (!s || s === this.pagata) return; this.pagata = s; this.memoria(); if (this.M.skipass > 0) { const m = Math.min(5, this.io.monete ?? 0); if (m) A.moneta?.(-m); A.avviso?.(m ? `Skipass sospeso: corsa a ${m} monete` : 'Skipass sospeso: per stavolta si sale', 'info', 2600) } }

  comincia(S, A, e) {
    const C = this.C, d = S.d, L = C.caccia.unita.filter((u) => !u.terra && u.tipo !== 'eli' && u.f).sort((a, b) => Math.hypot(a.x - d.x, a.z - d.z) - Math.hypot(b.x - d.x, b.z - d.z)); this.S = S; const M = this.memoria()
    if (!L.length) return this.suo.comincia(S, A, e)
    if (!this.filo.occupa('arresto', 3)) this.filo.azzera(), this.filo.occupa('arresto', 3); C.az.posaArmi?.(); if (S.giro?.mezzo) C.M.mezzi?.scendi?.()
    for (const u of L.slice(0, 2)) if (u.tipo === 'moto') { if (u.mezzo) C.abbandonate.push({ m: u.mezzo, u: { x: u.x, z: u.z, yaw: u.yaw, v: u.v, curva: 0 } }); u.mezzo = null; u.tipo = 'sci'; C.M.scena.add(u.f.g); u.f.w.fill(0); u.f.w[P.fermo] = 1 }
    const V0 = e.voluti, reati = [...(V0?.reati ?? []), ...this.reati]; if (e.stelle >= 3 && !reati.some((r) => REATI[r.tipo]?.peso >= 2.5)) reati.push({ tipo: 'fuga', visto: 2 })
    const [a, b] = L, [ca, cb] = coppia(M, Math.random, [a.chi?.id, b?.chi?.id]); a.chi = ca; if (b) b.chi = cb; const resa = e.come === 'resa', caso_ = new Caso({ reati, addosso: V0?.addosso ?? this.addosso(), agente: ca, memoria: M, resa, stelle: e.stelle, visti: V0?.visti ?? reati.find((r) => r.visti)?.visti, buttata: V0?.buttata || reati.some((r) => r.buttata), rilegge: V0?.addosso ? null : () => this.addosso() })
    this.q = { t: 0, tf: 0, fase: 'arriva', a, b, A, caso: caso_, resa, stelle: e.stelle, lato: this.lato(d), gesto: null, buio: 0, carta: null }; const Q = this.q
    C.arresto = { fermo: Q, t: 0, come: e.come, stelle: e.stelle, multa: 0, lato: Q.lato }; for (const u of L) { u.arrivato = false; u.mira = 0; u.carica = 0; u.via = false }
    for (const u of [a, b]) if (u) this.prende(u); C.suoni?.fischietto?.(); C.parla?.(a, resa ? 'Bene così. Arriviamo.' : 'Alt! Si fermi un momento.', 2)
    const h = 0.6, T = C.T, sx = (T.altezza(d.x + h, d.z) - T.altezza(d.x - h, d.z)) / (2 * h), sz = (T.altezza(d.x, d.z + h) - T.altezza(d.x, d.z - h)) / (2 * h), p = Math.hypot(sx, sz) // ci si ferma di traverso alla pendenza, come fanno tutti
    Q.rotta = d.rotta; if (p > 0.07 && !d.piedi) { const g = Math.atan2(-sx, sz), k = [g + Math.PI / 2, g - Math.PI / 2].sort((m, n) => Math.abs(verso(d.rotta, m)) - Math.abs(verso(d.rotta, n)))[0]; Q.rotta = d.rotta + verso(d.rotta, k) }
    Q.lato = this.lato(d, Q.rotta)
  }
  prende(u) { u.gesti ??= { w: new Float32Array(QUANTE_MOSSE), T: new Float32Array(QUANTE_MOSSE), y: new Float32Array(QUANTE_MOSSE), s: 1, base: 'ascolta', cambia: caso(1.5, 3.5), ora: null }; if (u.f) { u.gesti.w.set(u.f.w); u.gesti.y.set(u.f.w) } }
  /** Da che parte si mettono: dove è libero. */
  lato(d, r = d.rotta) { const fx = Math.sin(r), fz = -Math.cos(r), T = this.C.T, libero = (l) => [[1.35, 0.75 * l], [0.8, 0.8 * l], [-1.6, -0.62 * l]].filter(([a, b]) => !T.urto(d.x + fx * a - fz * b, d.z + fz * a + fx * b)).length, k = libero(1) - libero(-1); return k ? Math.sign(k) : Math.random() < 0.5 ? -1 : 1 }

  /** Fermi: si guarda che cosa c'è attorno, e se lì non ci si sta in tre (cubi, muri, gente) ci si gira o ci si scosta un po'. */
  posto(d) {
    const Q = this.q, H = this.C.sede; if (Q.posto || !H || d.v > 0.3 || d.caduta) return; const q = (Q.posto = H.scegli({ x: d.x, z: d.z, r: Q.rotta }, Q.lato, { forma: [[0, 0, 9], [1.35, 0.75, 8], [-1.7, -0.62, 5], [2.4, 0.75, 1]], scatti: SCATTI }))
    Q.rotta = q.r; Q.lato = this.C.arresto.lato = q.lato; q.da = Q.t; q.vista = H.taglio(q, 0, d.y ?? this.C.T.altezza(d.x, d.z), Math.random, null, this.C.az.scena?.verticale ? 1.04 : 1); q.stretta = q.vista.k
    if (d.piedi && Math.hypot(q.x - d.x, q.z - d.z) > 0.08) d.piedi.porta = { x: q.x, z: q.z, rotta: q.r, svelto: false, fine: () => {} }
  }

  // ───────── Un passo di scena
  passo(S, dt, A) {
    const Q = this.q, C = this.C, d = S.d; if (d.caduta && Q.t < 0.4 && (Q.giu = (Q.giu ?? 0) + dt) < 3.6) { C.vesteTutti(dt, d); return }
    Q.t += dt; Q.tf += dt; C.arresto.t = Math.max(1, Q.t); this.A = A; d.v = Math.max(0, d.v - dt * 11); if (Q.t > 1.2) d.v = 0; d.spigolo = (d.spigolo ?? 0) * (1 - Math.min(1, dt * 5)); d.immune = Math.max(d.immune ?? 0, 0.5); d.rotta += limita(verso(d.rotta, Q.rotta), -2.2 * dt, 2.2 * dt)
    if (C.sede) { C.guardaAttorno(d, dt); this.posto(d); if (Q.posto && !d.piedi) C.passetti(Q, Q.posto.x, Q.posto.z, d, dt) }
    this.posti(d, dt); if (Q.gesto) this.gestoPassa(dt, d); C.vesteTutti(dt, d); C.suona?.(dt, d); this.cose(d, dt)
    if (Q.fase === 'arriva') { if (Q.tf > 1.2 && (Q.a.arrivato || Q.tf > 7) && (Q.tf > 9 || this.vestiti())) this.parla(S) }
    else if (Q.fase === 'parla') { const D = Q.D; if (Q.H) { if (Q.H.dialogo !== D && !D.finito) D.chiudi('interrotto') } else D.passo(dt); if (D.finito && this.q === Q && Q.fase === 'parla') this.chiude(Q.deciso ?? 'esito') }
    else if (Q.fase === 'buio') this.valle(S, dt, A)
  }
  /** I due hanno già il corpo vero? Si aspetta prima di parlare: se arriva a scena iniziata si vedono cambiare corpo e viso. */
  vestiti() { return !this.C.veri?.chiedi || [this.q.a, this.q.b].every((u) => !u || !u.f || u.f.ossuto?.mix >= 1) }
  /** Dove stanno: chi parla davanti, sci in senso opposto ai tuoi e di fianco, così le punte non si toccano; l'altro dietro, nella corsia dall'altra parte. */
  posti(d, dt) {
    const Q = this.q; if (!Q.a) return; const fx = Math.sin(d.rotta), fz = -Math.cos(d.rotta), l = Q.lato, qui = (a, b) => [d.x + fx * a - fz * b, d.z + fz * a + fx * b]; Q.da ??= 1.35; Q.db ??= -1.7
    const g = Q.gesto?.nome, meta = (v, m, k) => v + limita(m - v, -k * dt, k * dt); if (g === 'documento' || g === 'rende') Q.da = meta(Q.da, 0.9, 1.1); if (g === 'zaino') { if (Q.b) Q.db = meta(Q.db, -0.42, 1.3); else Q.da = meta(Q.da, 0.35, 1.1) }
    const yawP = Math.atan2(fx, fz); this.va(Q.a, ...qui(Q.da, 0.75 * l), yawP + Math.PI, dt, d); if (Q.b) this.va(Q.b, ...qui(Q.db, -0.62 * l), yawP, dt, d); Q.a.gesti.s = Q.a.gesti.sv = -l; if (Q.b) Q.b.gesti.s = -l
    // b sta alla tua sinistra se l = 1: tu sei alla sua destra. Gli altri della squadra si fermano larghi
    for (const u of this.C.caccia.unita) if (u !== Q.a && u !== Q.b && !u.terra) { if (u.tipo === 'eli') { this.C.caccia.muovi(u, dt, this.C.come(d), {}); continue } const r = Math.hypot(u.x - d.x, u.z - d.z), a = Math.atan2(d.x - u.x, d.z - u.z); if (this.C.sede) { if (r > 8) this.C.sede.cammina(u, d.x, d.z, a, dt, [], 7); else { u.v = Math.max(0, u.v - dt * 9); u.yaw += verso(u.yaw, a) * Math.min(1, dt * 3) } continue } u.v = r > 8 ? Math.min(8, r - 7) : 0; u.yaw += verso(u.yaw, a) * Math.min(1, dt * 3) * (u.v ? 1 : 0); u.curva = 0; u.x += Math.sin(a) * u.v * dt; u.z += Math.cos(a) * u.v * dt }
  }
  /** Arriva scivolando nella sua corsia; da fermo non si muove più di niente. */
  va(u, x, z, yaw, dt, d) {
    const hx = Math.sin(yaw), hz = Math.cos(yaw), dx = x - u.x, dz = z - u.z, l = Math.hypot(dx, dz); u.curva = 0
    if (u.arrivato) { const av = dx * hx + dz * hz; if (Math.abs(av) < 0.004) { u.v = 0; return } u.v = Math.abs(av) / Math.max(dt, 1e-4); u.x += hx * av; u.z += hz * av; if (Math.abs(u.v) > 1.6) u.v = 1.6; return } // solo lungo i propri sci
    const H = this.C.sede; if (H && l > 0.5) { if ((u.occhio = (u.occhio ?? 0) - dt) <= 0) { u.occhio = 0.15; u.gira = !H.libera(u.x, u.z, x, z, 0.2) } if (u.gira) { const Q = this.q, o = u === Q.a ? Q.b : Q.a; H.cammina(u, x, z, yaw, dt, [{ x: d.x, z: d.z, r: 0.72 }, ...(o ? [{ x: o.x, z: o.z, r: 0.6 }] : [])], 9); u.arrivato = false; return } } // qualcosa in mezzo: ci gira attorno, poi l'ultimo pezzo lo scivola
    let k = l > 0.9 ? limita(l * 0.5, 0, 3.2) : 0; if (k && H && !H.libera(u.x, u.z, x - hx * k, z - hz * k, 0.2)) k = 0; const ax = x - hx * k - u.x, az = z - hz * k - u.z, al = Math.hypot(ax, az) || 1, v = Math.min(Math.max(1.1, l * 1.5), 12), passo = Math.min(l, v * dt); let mx = ax / al, mz = az / al
    const px = u.x + mx * passo - d.x, pz = u.z + mz * passo - d.z, r = Math.hypot(px, pz), x0 = u.x, z0 = u.z; u.x += mx * passo; u.z += mz * passo; if (r < 0.72 && r > 0.01) { u.x += px / r * (0.72 - r); u.z += pz / r * (0.72 - r) } // non ti passa addosso
    if (H?.I.solido(u.x, u.z) && !H.I.solido(x0, z0)) { u.x = x0; u.z = z0; u.occhio = 0 } // né dentro un muro
    u.v = v; const punta = l > 1.1 ? Math.atan2(mx, mz) : yaw, g = verso(u.yaw, punta); u.yaw += g * Math.min(1, dt * (l > 1.1 ? 7 : 6)); u.curva = limita(g, -1, 1) * (l > 3 ? 0.6 : 0); if (l < 0.05 && Math.abs(verso(u.yaw, yaw)) < 0.03) { u.arrivato = true; u.yaw = yaw; u.v = 0 } else if (l < 0.05) u.v = 0
  }

  // ───────── Si parla
  parla(S) {
    const Q = this.q; Q.fase = 'parla'; Q.tf = 0; Q.a.arrivato = true; const persone = { a: new Voce(Q.a.chi, Q.a), ...(Q.b && { b: new Voce(Q.b.chi, Q.b) }) }; Q.persone = persone
    const T = (Q.colloquio = new Colloquio(Q.caso, { seconda: Q.b?.chi ?? null, resa: Q.resa, fa: (nome, q) => this.gesto(nome, q) })), H = S.R?.extra?.vivi?.H, D = (Q.D = new Dialogo(T.copione, { persone, x: T.x, tu: S.d })); D.evita = () => [Q.a, Q.b].filter((u) => u && u !== (D.chi === 'b' ? Q.b : Q.a)); if (H?.attivo) { Q.H = H; H.dialogo = D; H.dopo = null; H.cenni?.azzera?.() }
  }
  gesto(nome, q) {
    const Q = this.q; if (!Q) return; if (nome === 'fuga') { Q.deciso = 'fuga'; Q.D?.chiudi('fuga') } else if (nome === 'esito') { Q.deciso = 'esito'; Q.D?.chiudi('esito') } else if (nome === 'spinta') { Q.scossa = 0.5; Q.a.gesti.scossa = 0.5; this.C.suoni?.colpito?.(0.6) }
    else { Q.gesto = { nome, t: 0, dura: q?.pausa ?? 0.6, r: Math.random(), preso: false }; if (Q.D) { Q.D.piano = nome === 'zaino' || nome === 'sequestro' || nome === 'documento' || nome === 'rende' ? 'due' : 'spalla'; Q.D.cambi++; if ((nome === 'radio' || nome === 'sequestro') && Q.persone.b) Q.D.chi = 'b' /* si inquadra chi lo fa */ } if (nome === 'radio') this.C.suoni?.radio?.(); if (nome === 'sequestro') this.sequestra() }
  }
  /** Dentro un gesto: quando le mani si toccano la cosa cambia mano. */
  gestoPassa(dt, d) {
    const Q = this.q, g = Q.gesto; g.t += dt; const Z = this.C.A?.corpo?.()?.zaino ?? this.A?.corpo?.()?.zaino
    if (g.nome === 'zaino') { if (g.t > 1.1 && !g.preso) { g.preso = true; Z?.apri?.(); this.C.az.suoni?.neve?.(0.4) } if (g.t > g.dura - 0.25 && !Q.trovato) Z?.chiudi?.() }
    if ((g.nome === 'documento' || g.nome === 'rende') && !g.preso && g.t > g.dura * 0.55 && !this.manoSua(Q.a, Q.a.gesti.s > 0 ? 0 : 1, this.ma ??= new THREE.Vector3())) { g.preso = true; g.tp = g.t; Q.carta = g.nome === 'documento' ? 'loro' : 'mia' } // il corpo vero non c'è ancora: la carta passa lo stesso, se no alla fine non ha niente da ridarti
    if (g.t > g.dura) { if (g.nome === 'documento' && Q.carta === 'mia') Q.carta = 'loro'; if (g.nome === 'rende' && Q.carta === 'loro') Q.carta = 'mia'; if (g.nome === 'sequestro') Z?.chiudi?.(); Q.gesto = null; Q.ultimo = g.nome; Q.dopo = 0 } void d
  }
  sequestra() {
    const Q = this.q, az = this.C.az; for (const c of Q.caso.sequestro) { if (Q.tolti?.has(c)) continue; (Q.tolti ??= new Set()).add(c); if (c === 'arma') { az.armi?.via?.(); az.granate?.via?.() }
      const R = c === 'roba' && this.S?.R?.extra?.inGiro?.roba; if (R?.v) { R.casa(); for (const o of [...R.lista]) if (o.dove !== 'fuori') R.via(o); R.rifa(); R.salva() } // ti restano i tuoi
      this.filo.manda('sequestro', { cosa: c }) }
  }

  // ───────── Come finisce
  chiude(come) {
    const Q = this.q, C = this.C, K0 = Q.caso, d = this.S.d; if (come === 'fuga') return this.fugge()
    const E = K0.esito(); if (E.tipo === 'arresto') { K0.cerca(); E.sequestra = [...K0.sequestro] } if (E.sequestra.length) this.sequestra(); K0.ricorda(); this.salva(); this.reati.length = 0; Q.E = E; this.ultimo = E; this.filo.manda('fermo', { esito: E.tipo, livello: ESITI.indexOf(E.tipo), multa: E.multa })
    if (E.tipo === 'arresto') { // le manette: la scena di sempre, dal punto in cui siamo
      const { a, b, stelle, lato } = Q; this.lascia(true); for (const u of [a, b]) if (u) u.arrivato = false; C.arresto = { t: 0, come: 'fermo', stelle: Math.max(3, stelle), agente: a, guardia: b, r: d.rotta, multa: 0, lato }; return }
    if (E.tipo === 'valle' || E.tipo === 'skipass') { Q.fase = 'buio'; Q.tf = 0; return }
    this.paga(E); this.libera(); this.avvisa(E)
  }
  paga(E) { const m = Math.min(this.io.monete ?? 0, E.multa); if (m > 0) this.A.moneta?.(-m); E.pagata = m; return m }
  avvisa(E) { const t = { lascia: 'Puoi andare', ramanzina: 'Solo un avvertimento', multaPiccola: `Multa: ${E.pagata} monete`, multaGrande: `Multa: ${E.pagata} monete`, valle: E.pagata ? `A valle, multa di ${E.pagata} monete` : 'Ti hanno portato a valle', skipass: 'Skipass sospeso per tre minuti' }[E.tipo]; if (t) this.A.avviso?.(t, E.livello < 2 ? 'bene' : 'info', 2600) }
  /** Lasciano perdere: se ne vanno dritti sui loro sci, e tu riparti. */
  libera() {
    const Q = this.q, C = this.C, X = C.caccia; this.lascia(true); Object.assign(X, { stelle: 0, calore: 0, stato: 'quieto', presa: 0, perso: 0, visto: false, avvisato: 0, tuta: undefined, tregua: 6 }); X.voci.length = 0; C.stelle = 0; this.corsa = 0
    ;[Q.a, Q.b].forEach((u, i) => { if (u) { u.congedo = 3.4 + i; u.aspetta = 0.5 + 0.7 * i + caso(0, 0.4); u.arrivato = false; u.via = true; u.v = 0 } }); C.arresto = null; C.buio = 0; this.filo.lascia('arresto'); this.filo.manda('ricercato', { stelle: 0 }); C.az.riquadro?.stelle?.(0)
  }
  /** Il congedo: una spinta coi bastoni, dritto davanti; poi li riprende caccia.vaVia. */
  saluta(u, dt, d) { if (u.terra) { u.congedo = 0; return } u.t += dt; if ((u.aspetta -= dt) > 0) { u.v = 0; return } if (u.piede) { rientra(this.C.caccia, u, dt, d); return } u.congedo -= dt; u.v += (3.6 - u.v) * Math.min(1, dt * 0.9); const fuori = Math.sign((u.x - d.x) * Math.cos(u.yaw) - (u.z - d.z) * Math.sin(u.yaw)) || 1; if (Math.hypot(u.x - d.x, u.z - d.z) < 4) u.yaw += fuori * 0.16 * dt; const x = u.x + Math.sin(u.yaw) * u.v * dt, z = u.z + Math.cos(u.yaw) * u.v * dt; if (this.C.T.urto(x, z)) u.congedo = 0; else { u.x = x; u.z = z } u.curva = 0; u.vede = false }
  /** Via a metà discorso: un passo di vantaggio, e ricomincia l'inseguimento da dove siete. */
  fugge() {
    const Q = this.q, C = this.C, X = C.caccia, d = this.S.d; Q.caso.ricorda(); this.salva(); const era = Q.caso.reati.filter((r) => r.tipo !== 'sospetto'); this.lascia(true); C.arresto = null; this.filo.lascia('arresto'); this.reati = era.map((r) => ({ tipo: r.tipo, visto: Math.max(1, r.visto), t: this.t })); this.nota('fuga', 2); this.corsa = 0
    const s = limita(Math.max(X.stelle, Q.caso.grave ? 3 : 1) + (X.stelle ? 1 : 0), 1, 4); Object.assign(X, { stelle: s, calore: s, stato: 'insegue', visto: true, presa: 0, perso: 0, avvisato: 1, tregua: 0, ultimo: { x: d.x, z: d.z, r: d.rotta, v: d.v }, raggio: 26, attesa: 3 }); X.voci.length = 0
    for (const u of X.unita) if (!u.terra) { u.v = 0; u.attesa = 4; u.fiato = Math.max(u.fiato ?? 0, 18); u.arrivato = false; u.via = false } if (!d.piedi) d.v = Math.max(d.v, 6.5); d.immune = Math.max(d.immune ?? 0, 1.5); C.stelle = s; this.filo.manda('ricercato', { stelle: s }); C.az.riquadro?.stelle?.(s, true); C.suoni?.fischietto?.(); C.parla?.(Q.a, 'Ehi! Si fermi!', 1.8); this.filo.manda('fermo', { esito: 'fuga', livello: -1, multa: 0 })
  }
  /** A valle: buio, ci si ritrova alla stazione, liberi. */
  valle(S, dt, A) {
    const Q = this.q, C = this.C, t = Q.tf; C.buio = t < 1.2 ? liscio(0.1, 0.8, t) : 1 - liscio(1.4, 2.2, t); if (!Q.fatto && t >= 0.95) { Q.fatto = true; this.paga(Q.E); const [x, z, r] = C.valle(S.d); this.via(); (A.sposta ?? ((a, b, c) => S.giro.vai(a, b, c)))(x, z, r); C.congeda(); C.az.panico?.calma?.(); this.filo.manda('ricercato', { stelle: 0 }); C.az.riquadro?.stelle?.(0); Q.rotta = S.d.rotta; Q.a = Q.b = null }
    if (t > 2.3) { this.lascia(true); C.arresto = null; C.buio = 0; this.filo.lascia('arresto'); this.avvisa(Q.E) }
  }
  /** Chiude la scena e rimette a posto tutto quello che è suo. tieni: chi chiama pensa lui ad arresto e filo. */
  lascia(tieni = false) { const Q = this.q; if (!Q) return; this.q = null; if (Q.D && !Q.D.finito) Q.D.chiudi('interrotto'); if (Q.H && Q.H.dialogo === Q.D) Q.H.dialogo = Q.H.dopo = null; this.via(); (this.A?.corpo?.() ?? null)?.zaino?.chiudi?.(); for (const u of [Q.a, Q.b]) if (u?.gesti) u.gesti.esce = true; if (!tieni) { this.C.arresto = null; this.C.buio = 0; this.filo.lascia('arresto') } }

  // ───────── I corpi
  /** Che cosa fa ognuno adesso: pesi verso cui andare. */
  scegli(u, dt, T) {
    const Q = this.q, G = u.gesti, s = G.s, metti = (n, k = 1) => (T[mossa(n, s)] += k), io = u === Q?.a, D = Q?.D, parla = D?.riga?.chi === (io ? 'a' : 'b'), g = Q?.gesto; let k = 5
    if (u.v > 0.9 && !(Q && g && u.arrivato)) { if (u.v < 5.2) { const n = u.f; n.passo = (n.passo ?? n.i * 2.39) + dt * (4.4 + 0.98 * u.v); const b = 0.5 + 0.5 * Math.sin(n.passo); T[P.spingeA] = b; T[P.spingeB] = 1 - b } else { const c = limita(u.curva * 1.15, -1, 1); T[P.sinistra] = Math.max(0, c); T[P.destra] = Math.max(0, -c) } if (io && Q?.fase === 'arriva' && u.v < 5.2) { T[P.spingeA] *= 0.25; T[P.spingeB] *= 0.25; T[P.alt] = 0.75 } return 6 }
    if (G.esce || !Q) { T[P.fermo] = 1; return 5 }
    if (Q.fase === 'arriva') { if (io) T[P.alt] = 1; else T[P.fermo] = 1; return 6 }
    G.cambia -= dt; if (G.cambia < 0) { const L = io ? (parla ? ['apre', 'conta', 'calma', 'ascolta'] : ['ascolta', 'cintura', 'ascolta', 'cintura']) : ['intornoA', 'cintura', 'intornoB', 'ascolta', 'intornoA']; let n; do n = L[Math.random() * L.length | 0]; while (n === G.base && L.some((q) => q !== G.base)); G.base = n; G.lenta = caso(2.4, 4.2); G.cambia = io && parla ? caso(0.9, 1.9) : caso(2.2, 5.5) }
    if (io && parla !== G.parlava) { G.parlava = parla; G.cambia = Math.min(G.cambia, caso(0.05, 0.35)) }
    k = G.lenta ?? 3
    if (G.scossa > 0) { G.scossa -= dt; T[P.indietro] = 0.55; metti('calma', 0.45); return 11 }
    if (g) {
      const t = g.t, chiFruga = Q.b ?? Q.a
      if (io && g.nome === 'documento') { if (t < 0.45) metti('ascolta'); else if (!g.preso) metti('porge'); else metti(t < g.tp + 0.25 ? 'porge' : 'legge'); return 6.5 }
      if (io && g.nome === 'rende') { metti(Q.carta === 'loro' && (!g.preso || t < g.tp + 0.2) ? 'porge' : 'ascolta'); return 6.5 }
      if (u === chiFruga && (g.nome === 'zaino' || g.nome === 'sequestro')) { metti(g.nome === 'zaino' ? (t > 0.5 ? 'fruga' : 'ascolta') : t < 0.5 ? 'fruga' : 'legge'); return 6 }
      if (io && g.nome === 'taccuino') { const b = 0.5 + 0.5 * Math.sin(t * 9.5 + 2.1 * Math.sin(t * 2.7 + g.r * 6)); metti('scriveA', b); metti('scriveB', 1 - b); return 8 }
      if (g.nome === 'radio' && u === (Q.b ?? Q.a)) { T[P.radio] = 1; return 6 }
    }
    if (Q.caso.grave && io && !parla) { metti('calma', 0.7); metti('ascolta', 0.3); return k } metti(G.base); return k
  }
  /** Come carabinieri.veste, ma con le mosse in più quando il corpo è quello vero; da lontano restano quelle di servizio più simili. */
  veste(u, dt, d) {
    const C = this.C, G = u.gesti; if (u.terra || u.tipo !== 'sci' || C.arresto && !this.q) { this.molla(u); return this.suo.veste(u, dt, d) }
    const n = u.f ?? C.figura(u); if (!n) return; if (u.ronda && !u.ronda.finita) { C.restituisci(u) } C.agenti ?? this.agenti()
    const T = G.T, w = G.w, l = Math.hypot(u.x - d.x, u.z - d.z); T.fill(0); u.y = C.T.altezza(u.x, u.z); n.g.visible = l < 260; n.t = (n.t ?? 0) + dt; if (n.parla > 0 && (n.parla -= dt) <= 0 && n.fum) n.fum.visible = false; n.arma.visible = false; n.vc = u.v
    const k = this.scegli(u, dt, T), f = -Math.expm1(-dt * k * 1.8), y = G.y; let mie = 0; for (let i = 0; i < w.length; i++) { y[i] += (T[i] - y[i]) * f; w[i] += (y[i] - w[i]) * f; /* due volte: la mano parte piano e arriva piano */ if (i >= SERVIZIO) mie += w[i] }
    C.gente.posa(n, u.x, u.z, u.yaw, 0.035); const m = n.maglie[0].morphTargetInfluences; for (let i = 0; i < SERVIZIO; i++) n.w[i] = w[i]; n.w[P.fermo] += mie; for (let i = 1; i < SERVIZIO; i++) if (m) m[i - 1] = n.w[i]; C.gente.pesi?.(n, m); if (n.ombra !== (l < 45)) { n.ombra = l < 45; for (const q of n.maglie) q.castShadow = n.ombra }
    const c = C.az.scena?.c.position, chi = C.agenti[u.ronda ? (u.ronda.da.taglia === 4 ? 2 : 0) : n.i % 3], o = n.ossuto; if (o && !o.mosse?.sue) { o.mosse = [...this.mosse()]; o.mosse.sue = true; for (const q of ['porge', 'fruga']) for (const z of [1, -1]) { const i = mossa(q, z); o.mosse[i] = o.mosse[i].slice() } }
    if (o) this.tende(u, o, d); const e = espressione(n, chi, w, dt), p = this.q?.D?.riga; if (p?.chi && this.q[p.chi] === u && p.t < p.dura) e.viso.bocca = Math.max(e.viso.bocca, 0.16 + 0.2 * Math.sin(n.t * 17) * Math.sin(n.t * 5.3)) // senza voce incisa la bocca si muove lo stesso
    if (c && (n.ossuto || this.q?.fase !== 'parla')) C.veri.veste(n, e, w, Math.hypot(u.x - c.x, u.y + 1 - c.y, u.z - c.z), dt); if (G.esce && mie < 0.01) this.molla(u)
  }
  molla(u) { const n = u.f; if (n && u.gesti) for (let i = 0; i < SERVIZIO; i++) n.w[i] = u.gesti.w[i]; if (n?.ossuto) n.ossuto.mosse = this.mosse(); u.gesti = null }
  mosse() { return (this.C.punti = this.tutte ??= puntiDi([...mosseServizio(), ...mosseFermo()])) }
  agenti() { this.C.agenti = [5, 12, 23].map((seme, i) => ({ nome: `agente${i}`, spec: divisa(seme), colori: COLORI_DIVISA, mosse: this.mosse() })) }
  /** Le mani che devono arrivare a qualcosa ci arrivano davvero: il punto si ricalcola a ogni quadro. */
  tende(u, o, d) {
    const Q = this.q, G = u.gesti, s = G.s, g = Q?.gesto; if (!g) return; const v = s > 0 ? 0 : 1, m = this.pm ??= new THREE.Vector3(), corpo = this.A?.corpo?.()
    if ((g.nome === 'documento' || g.nome === 'rende') && u === Q.a) { const p = this.manoTua(); if (!p) return; o.g.updateWorldMatrix(true, false); g.manca = arriva(o.mosse[mossa('porge', s)], v, o.g.worldToLocal(m.copy(p)), s) }
    if (g.nome === 'zaino' && u === (Q.b ?? Q.a)) { const Z = corpo?.zaino?.mano; if (Z?.getWorldPosition) Z.getWorldPosition(m); else { const fx = Math.sin(d.rotta), fz = -Math.cos(d.rotta); m.set(d.x - fx * 0.24, (d.y ?? this.C.T.altezza(d.x, d.z)) + 1.22, d.z - fz * 0.24) } const X = o.mosse[mossa('fruga', s)]; o.g.updateWorldMatrix(true, false); const q = o.g.worldToLocal(m).clone(); q.z += 0.03 * Math.sin(g.t * 5.1); q.y += 0.025 * Math.sin(g.t * 3.7 + 1); g.manca = arriva(X, v, q, s); q.y -= 0.02; q.z += 0.13; q.x -= 0.05 * s; arriva(X, 1 - v, q, s) }
  }
  /** La tua mano dalla parte di chi parla. */
  manoTua() {
    const i = this.q.lato > 0 ? 1 : 0, t = this.A?.corpo?.(), g = t?.punti?.gomiti?.[i], p = t?.punti?.manine?.[i]; if (!g || !p) return this.A?.mano?.(i) ?? null
    const o = (this.mt ??= new THREE.Vector3()).copy(p).sub(g); return t.gruppo.localToWorld(o.multiplyScalar(0.12 / (o.length() || 1)).add(p)) // le punte delle dita, oltre il polso
  }
  manoSua(u, i, out) { const o = u?.f?.ossuto; if (!o || o.mix < 0.5 || !o.P?.punto) return null; const I = K.INDICE; o.P.punto(out, I[(i ? 'R' : 'L') + '_Hand'], 0, 0, 0); this.p2 ??= new THREE.Vector3(); o.P.punto(this.p2, I[(i ? 'R' : 'L') + '_Finger2'], 0, 0, 0); out.lerp(this.p2, 0.95); return out.applyMatrix4(o.g.matrixWorld) }

  // ───────── Le cose che passano di mano
  oggetti() {
    if (this.roba) return this.roba; const M = (g, c, r = 0.6) => { const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: c, roughness: r })); m.castShadow = true; return m }, S = this.C.M.scena
    const carta = new THREE.Group(); carta.add(M(new THREE.BoxGeometry(CARTA.w, 0.0014, CARTA.h), 0xf2f4f6, 0.35)); const riga = M(new THREE.BoxGeometry(CARTA.w * 0.98, 0.0016, 0.012), 0x1d6fb8, 0.35); riga.position.z = -0.016; const foto = M(new THREE.BoxGeometry(0.02, 0.0017, 0.024), 0x6c7a88); foto.position.set(-0.026, 0, 0.009); carta.add(riga, foto)
    const blocco = new THREE.Group(); blocco.add(M(new THREE.BoxGeometry(0.095, 0.012, 0.14), 0x1b1f27, 0.7)); const fogli = M(new THREE.BoxGeometry(0.088, 0.003, 0.13), 0xf4f1e6, 0.9); fogli.position.y = 0.0075; blocco.add(fogli); const penna = M(new THREE.CylinderGeometry(0.0036, 0.0024, 0.135, 8), 0x20344f, 0.4)
    const busta = new THREE.Group(); busta.add(M(new THREE.SphereGeometry(0.05, 14, 8).scale(0.78, 0.2, 1.05), 0x5c6b46, 0.8), M(new THREE.BoxGeometry(0.084, 0.0016, 0.022).translate(0, 0.001, 0.058), 0xdfe6ea, 0.3), M(new THREE.BoxGeometry(0.05, 0.0014, 0.03).translate(0, 0.0104, 0), 0xf2f4f6, 0.6)); /* una bustina chiusa, con l'etichetta: sta in una mano */ this.roba = { carta, blocco, penna, busta }; for (const o of Object.values(this.roba)) { o.visible = false; o.traverse((m) => (m.userData.condivisa = true)); S.add(o) } return this.roba
  }
  via() { if (this.roba) for (const o of Object.values(this.roba)) o.visible = false }
  cose(d) {
    const Q = this.q; if (!Q || !this.C.M.scena?.add) return; const R = this.oggetti(), g = Q.gesto, a = (this.ma ??= new THREE.Vector3()), b = (this.mb ??= new THREE.Vector3()), v = Q.a?.gesti?.s > 0 ? 0 : 1; this.via(); if (!Q.a) return
    const yaw = Q.a.yaw, mia = this.manoTua(), sua = this.manoSua(Q.a, v, a)
    if (g && (g.nome === 'documento' || g.nome === 'rende') && mia && sua) { g.dista = mia.distanceTo(sua); if (!g.preso && g.t > 0.7 && (g.dista < 0.025 || g.t > g.dura - 0.8)) { g.preso = true; g.tp = g.t; g.contatto = g.dista; (this.contatti ??= []).push({ gesto: g.nome, manca: +(Q.a.gesti.manca ?? 0).toFixed(3), metri: +g.dista.toFixed(3), t: +g.t.toFixed(2) }); Q.carta = g.nome === 'documento' ? 'loro' : 'mia' } else if (!g.preso && g.nome === 'documento' && g.t > 0.3) Q.carta = 'mia' }
    const metti = (o, p, h, giro = 0, inc = 0) => { o.position.copy(p); o.position.y += h; o.rotation.set(inc, yaw + giro, 0, 'YXZ'); o.visible = true }
    if (Q.carta === 'loro' && sua && g && (g.nome === 'documento' || g.nome === 'rende')) metti(R.carta, sua, 0.016, 0, -0.35); else if (Q.carta === 'mia' && mia && g && (g.nome === 'documento' || g.nome === 'rende') && (g.nome === 'documento' || g.t < (g.tp ?? 9) + 0.7)) metti(R.carta, mia, 0.016, Math.PI, -0.2)
    if (g?.nome === 'taccuino' && Q.a.gesti.w[mossa('scriveA', Q.a.gesti.s)] + Q.a.gesti.w[mossa('scriveB', Q.a.gesti.s)] > 0.55) { const L = this.manoSua(Q.a, 0, a), D = this.manoSua(Q.a, 1, b); if (L && D) { metti(R.blocco, L, 0.02, 0, -0.5); R.penna.position.copy(D); R.penna.position.y += 0.035; R.penna.rotation.set(0.5, yaw, 0.35, 'YXZ'); R.penna.visible = true } }
    if (g?.nome === 'sequestro' && Q.tolti?.size) { const u = Q.b ?? Q.a, p = this.manoSua(u, u.gesti.s > 0 ? 0 : 1, b); if (p) metti(R.busta, p, 0.0, 0.2, -0.3) } void d
  }

  // ───────── Tu e la camera
  /** Il busto si raddrizza; il braccio porge il documento, le mani stanno in vista se è grave. */
  vesti(p) {
    const Q = this.q; if (Q.fatto) return; const g = Q.gesto, dt = limita(Q.t - (Q.tv ?? Q.t), 0, 0.1); Q.tv = Q.t; const porge = g && (g.nome === 'documento' && (!g.preso || g.t < g.tp + 0.2) && g.t > 0.15 || g.nome === 'rende' && (!g.preso || g.t < g.tp + 0.3)) ? 1 : 0, alte = Q.caso.grave && Q.fase === 'parla' && !porge ? 1 : 0
    Q.kp = (Q.kp ?? 0) + (porge - (Q.kp ?? 0)) * -Math.expm1(-dt * 6); Q.ka = (Q.ka ?? 0) + (alte - (Q.ka ?? 0)) * -Math.expm1(-dt * 4.5); const su = liscio(0.2, 1, Q.t), v = Q.lato > 0 ? 'D' : 'S', B = p.braccia, m = (a, b, k) => a.map((q, i) => q + (b[i] - q) * k), x = Q.lato
    const riposo = { sopraS: [-0.3, -0.95, -0.02], sottoS: [-0.1, -0.86, 0.5], sopraD: [0.3, -0.95, -0.02], sottoD: [0.1, -0.86, 0.5] }, vista = { sopraS: [-0.5, -0.8, 0.34], sottoS: [-0.14, 0.72, 0.68], sopraD: [0.5, -0.8, 0.34], sottoD: [0.14, 0.72, 0.68] }, dai = { [`sopra${v}`]: [0.3 * x, -0.72, 0.62], [`sotto${v}`]: [0.32 * x, 0.02, 0.95] }
    p.spinge = 0; p.uovo = 0; p.punta = null; if (su > 0.3) p.mani = p.mani && Q.t < 0.3 ? p.mani : ['sciolta', 'sciolta']; if (Q.kp > 0.3 || Q.ka > 0.3) p.mani = [0, 1].map((i) => (Q.ka > 0.3 || i === (x > 0 ? 1 : 0) ? 'tesa' : 'sciolta'))
    p.braccia = Object.fromEntries(Object.keys(riposo).map((k) => { let q = m(B?.[k] ?? riposo[k], riposo[k], su); q = m(q, vista[k], Q.ka); return [k, dai[k] ? m(q, dai[k], Q.kp) : q] })); p.piega = (p.piega ?? 40) + (15 - (p.piega ?? 40)) * su; p.bustoAvanti = (p.bustoAvanti ?? 30) + (6 + 5 * Q.kp - (p.bustoAvanti ?? 30)) * su
  }
  /** Finché arrivano la camera scivola di lato; quando si parla la prende il palco. */
  regia(d, pos, mira) {
    const Q = this.q; if (Q.fatto || Q.fase === 'parla' && Q.H) return; const H = this.C.sede
    if (H) { // il primo punto da cui si vede davvero; davanti a un muro ci si avvicina
      const q = Q.posto; if (!q) return; const [av, di, su, ma, ml, mh] = q.vista.s, m = this.C.az.scena?.verticale ? 1.04 : 1, y = d.y ?? this.C.T.altezza(d.x, d.z), [px, pz] = punto(q, av * m, di * m), [mx, mz] = punto(q, ma, ml), A = [mx, y + mh, mz], B = [px, Math.max(y + su, this.C.T.altezza(px, pz) + 0.8), pz], w = Math.max(0.28, H.vista(A, B, true) / Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2])), k = liscio(0, 1.4, Q.t - q.da)
      q.stretta = w < q.stretta ? w : q.stretta + (w - q.stretta) * 0.04; for (const [i, n] of ['x', 'y', 'z'].entries()) { pos[n] += (A[i] + (B[i] - A[i]) * q.stretta - pos[n]) * k; mira[n] += (A[i] - mira[n]) * k } return
    }
    const k = liscio(0.1, 1.5, Q.t), fx = Math.sin(Q.rotta), fz = -Math.cos(Q.rotta), l = Q.lato, y = d.y ?? this.C.T.altezza(d.x, d.z), av = 0.4, di = -l * (this.C.az.scena?.verticale ? 6 : 5.8), x = d.x + fx * (av - 1.6) - fz * di, z = d.z + fz * (av - 1.6) + fx * di, h = Math.max(y + 1.7, this.C.T.altezza(x, z) + 0.8)
    pos.x += (x - pos.x) * k; pos.y += (h - pos.y) * k; pos.z += (z - pos.z) * k; mira.x += (d.x + fx * 0.5 - mira.x) * k; mira.y += (y + 1.1 - mira.y) * k; mira.z += (d.z + fz * 0.5 - mira.z) * k
  }
}
