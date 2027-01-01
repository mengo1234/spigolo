// Accovacciarsi e sdraiarsi a piedi, con un solo comando («china»): un tocco fra in piedi e accovacciato, tenuto giù ci si sdraia; da sdraiato un tocco porta in ginocchio, tenuto (o il salto) rimette in piedi.
// Qui stanno lo stato, i tempi e la posa del corpo; chi mira (armi.js) legge `fermezza`, `occhio` e `giu`. Sugli sci ci si può solo abbassare, da fermi. Prova: node prove/a-terra.mjs
import * as THREE from 'three'
import { limita } from './corpo.js'
import { vivo } from './vivo.js'
import { Scivolata } from './scivolata.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), liscio = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }, tra = (a, b, k) => a + (b - a) * k
const mescola = (a, b, k) => { for (let i = 0; i < b.length; i++) a[i] = tra(a[i] ?? 0, b[i], k); return a }
export const TENUTO = .32, STRISCIA = .55, CHINO = 1.15 // secondi per «tenuto giù»; metri al secondo da sdraiato e da accovacciato

/** In ginocchio sul destro, il gomito sinistro sopra il ginocchio alzato. x a destra, y in su, −z avanti, come in posa-piedi.js. */
export const GINOCCHIO = { a: [.05, .39, .20], p: [[-.15, .074, -.27], [.16, .15, .50]], sc: [[-.12, 0, -1], [.1, -.86, -.5]], gi: [[-.22, .8, -.8], [.42, -1, -.55]], m: [[-.2, .62, -.42], [.34, .52, -.2]], g: [[-.7, -.5, .3], [.8, -.3, .5]] }
/** Passo da accovacciati: il bacino basso, i piedi li mettono i passi. */
export const BASSO = .60
/** A pancia in giù: gambe aperte, punte in fuori, gomiti a terra sotto le spalle. */
export const STESO = { a: [.03, .168, .30], su: [0, .07, -.9975], fr: [0, -.9975, -.07], p: [[-.30, .085, 1.12], [.34, .085, 1.10]], sc: [[-.80, -.28, .5], [.80, -.28, .5]], gi: [[-1, -.25, .1], [1, -.25, .1]], m: [[-.14, .12, -.58], [.16, .12, -.56]], g: [[-1, .12, .3], [1, .12, .3]], te: [80, 0, 0] }

const A = V(), C = V(), U = V(), W = V(), P2 = (q, i) => q.d.piedi ? q.sotto?.[i] ?? 0 : 0
/** Porta il gomito `g` almeno a `min` da terra girandolo attorno alla linea spalla–polso: il braccio resta lungo uguale. */
export function alzaGomito(spalla, polso, g, polo, min, fuori = null) {
  if (g.y >= min) return g; A.subVectors(polso, spalla).normalize(); C.subVectors(g, spalla); C.copy(A).multiplyScalar(W.subVectors(g, spalla).dot(A)).add(spalla); W.subVectors(g, C); const r = W.length(); if (r < .005) return g
  U.set(0, 1, 0).addScaledVector(A, -A.y); const l = U.length(); if (l < .05) return g; U.divideScalar(l); const k = limita((min - C.y) / (r * l), -1, 1); if (fuori) W.addScaledVector(fuori, r).addScaledVector(A, -W.dot(A)); W.addScaledVector(U, -W.dot(U)); if (W.lengthSq() < 1e-8) W.crossVectors(A, U); W.normalize()
  polo?.copy(U).multiplyScalar(k).addScaledVector(W, Math.sqrt(1 - k * k)); return g.copy(C).addScaledVector(U, r * k).addScaledVector(W, r * Math.sqrt(1 - k * k))
}

export class Postura {
  constructor(mondo, d) { this.slancio = new Scivolata(this); Object.assign(this, { M: mondo, d, vuole: 0, q: 0, premuto: false, giuDa: 0, fatto: false, corsa: 0, fermo: 0, n: V(0, 1, 0), traccia: 0, avviso: null }); vivo.su('comando', Object.assign((c) => { if (c.che === 'china') this.comando(!!c.giu) }, { soli: ['china'] })) }
  /** 0 in piedi · 1 accovacciato · 2 sdraiato, coi passaggi in mezzo. */
  get giu() { return this.q } get steso() { return liscio(1, 2, this.q) } get chino() { return liscio(0, 1, this.q) }
  /** Quanto trema chi mira: in piedi 1, in ginocchio la metà, sdraiato un quinto. */
  get fermezza() { return this.q <= 1 ? tra(1, .5, this.chino) : tra(.5, .2, this.steso) }
  /** Altezza dell'occhio dal suolo e quanto sta avanti al centro del corpo. */
  get occhio() { const k = this.steso; return this.o ??= [0, 0], this.o[0] = tra(tra(1.42, 1.0, this.chino), .285, k), this.o[1] = tra(.3, .42, k), this.o }
  comando(giu) {
    if (giu) { if (this.premuto) return; this.premuto = true; this.giuDa = 0; this.fatto = false; this.slancio.premi() /* di corsa si scivola, in aria ci si butta */; return }
    if (!this.premuto) return; this.premuto = false; if (this.fatto) return // il lungo è già scattato
    this.vai(this.vuole === 1 ? 0 : 1)
  }
  /** Chiede una posizione; torna quella che si può davvero. */
  vai(k) { if (k === 2 && !this.posto()) { k = this.vuole === 2 ? 1 : this.vuole || 1; this.avviso = 'Qui non c’è posto per sdraiarsi' } if (k && !this.puo()) k = 0; this.vuole = k; return k }
  puo() { const d = this.d, P = d.piedi; return !d.caduta && !d.aria && !d.mezzo && !d.scena && !(P && this.M.pedone?.semplice?.()) /* manette, zaino aperto: il corpo lo muove un altro */ && (P ? !P.nuoto && !P.modo && !P.porta && !P.volo : (d.v ?? 0) < 1.2 && !d.trick) }
  /** C'è posto per tutto il corpo? Niente acqua, scale, muri, roccia o pendio da cui si scivola. */
  posto() {
    const d = this.d, P = d.piedi; if (!P || !this.puo()) return false; const s = Math.sin(d.rotta), c = -Math.cos(d.rotta), h = (x, z) => (P.terreno ? P.terreno(x, z, d.y) : this.M.altezza(x, z)), y0 = h(d.x, d.z), Q = [], L = this.M.lago; let prima = null
    for (const k of [-1.1, -.55, 0, .5, .95]) { const x = d.x + s * k, z = d.z + c * k; if (k && P.muro?.(x, z)) return false; if (L?.vale && L.aperta?.(x, z)) return false; const y = h(x, z); Q.push(y - y0); if (prima && Math.abs(y - prima[0]) / (k - prima[1]) > .72) return false; prima = [y, k] }
    if (P.duro || P.suolo) { let salti = 0; for (let k = -1.1; k < .95; k += .1) salti = Math.max(salti, Math.abs(h(d.x + s * (k + .1), d.z + c * (k + .1)) - h(d.x + s * k, d.z + c * k))); if (salti > .09) return false } // i gradini
    return Math.max(...Q.map((y, i) => Math.abs(y - tra(Q[0], Q[4], i / 4)))) < .22 // niente gobbe sotto la pancia
  }
  /** Colpito da sdraiato: resta giù un momento, non scatta in piedi. */
  colpito() { this.fermo = Math.max(this.fermo, 1.6); if (this.vuole === 2) this.ferita = 1 }
  passo(dt, salto = false) {
    const d = this.d, P = d.piedi; this.fermo = Math.max(0, this.fermo - dt); this.ferita = Math.max(0, (this.ferita ?? 0) - dt / 1.2)
    if (this.premuto && !this.fatto && (this.giuDa += dt) >= TENUTO) { this.fatto = true; this.vai(this.vuole === 2 ? 0 : P ? 2 : 1) }
    if (salto && this.vuole) this.vai(this.vuole - 1)
    if (this.vuole && !this.puo()) this.vuole = 0; if (this.vuole === 2 && !P) this.vuole = 1
    if (d.caduta) { this.q = Math.max(0, this.q - dt * 4); d.basso = this.q; return }
    const v = this.fermo > 0 && this.vuole < this.q ? 0 : this.q > 1 || (this.q === 1 && this.vuole === 2) ? 1 / .85 : 1 / .42; this.q = this.vuole > this.q ? Math.min(this.vuole, this.q + dt * v) : Math.max(this.vuole, this.q - dt * v * .85); d.basso = this.q
    // il piano su cui si sta: il corpo segue il pendio, da testa a piedi e di lato
    if (P && this.q > .01) { const s = Math.sin(d.rotta), c = -Math.cos(d.rotta), h = (x, z) => (P.terreno ? P.terreno(x, z, d.y) : this.M.altezza(x, z)), a = (h(d.x + s * .7, d.z + c * .7) - h(d.x - s * .8, d.z - c * .8)) / 1.5, l = (h(d.x - c * .35, d.z + s * .35) - h(d.x + c * .35, d.z - s * .35)) / .7, k = Math.max(this.steso, this.slancio.k)
      const n = (this.nv ??= V()).set(-(s * a - c * l) * k, 1, -(c * a + s * l) * k).normalize(); this.n.lerp(n, 1 - Math.exp(-dt * 14)).normalize() } else this.n.set(0, 1, 0)
    // in ginocchio il corpo resta dritto: quanto sale o scende la neve sotto il piede davanti, il ginocchio e la punta dietro
    if (P && this.q > .01 && this.q < 1.99) { const s = Math.sin(d.rotta), c = -Math.cos(d.rotta), h = (x, z) => (P.terreno ? P.terreno(x, z, d.y) : this.M.altezza(x, z)), y0 = h(d.x, d.z), D = this.sotto ??= [0, 0], k = 1 - Math.exp(-dt * 14); for (const i of [0, 1]) { const [x, , z] = GINOCCHIO.p[i]; D[i] += (limita(h(d.x - c * x - s * z, d.z + s * x - c * z) - y0, -.2, .2) - D[i]) * k } }
    if (P) this.corsa += (d.v ?? 0) * dt
  }
  /** Quanto forte si può andare: `t` la velocità che si voleva. */
  tetto(t) { return this.q < .02 || this.slancio.via ? t : Math.min(t, this.q <= 1 ? tra(5, CHINO, this.chino) : tra(CHINO, this.q > 1.95 ? STRISCIA : .12, this.steso)) * (this.ferita > .3 ? .3 : 1) }
  /** Il suolo per chi appoggia il corpo (a-piedi.js): piatto in piedi, inclinato come la neve da sdraiati. */
  suolo(piatto) { return this.q > 1 || this.slancio.k > 0 ? (this.S ??= { altezza: () => 0, normale: () => this.n }) : piatto }
  /** La posa, sopra quella dei passi e di chi mira. `mira` 0..1: le braccia le tiene l'arma. */
  posa(F, { v = 0, mira = 0, alza = 0 } = {}) {
    if (this.q < .004) return F; const c = this.chino, s = this.steso, va = liscio(.08, .5, v) * (1 - s), g = c * (1 - va) // fermo si va in ginocchio, camminando si resta bassi sulle gambe
    const onda = Math.sin(Math.PI * limita(this.q - 1, 0, 1)) // mentre ci si stende le mani arrivano a terra per prime
    F.a[1] = tra(F.a[1], Math.min(F.a[1], BASSO), c); if (va * c > 0) { const k = va * c * (1 - mira * .7); F.su = [F.su[0], F.su[1] * .86, F.su[2] - .46 * k]; F.fr = [F.fr[0], F.fr[1] - .46 * k, F.fr[2]]; F.te[0] += 24 * k }
    if (g > 0) { const K = GINOCCHIO, k = g * (1 - s); if (k > .02) F.fissi = null; F.affonda = [Math.max(0, -P2(this, 0)) * g * (1 - s), Math.max(0, -P2(this, 1)) * g * (1 - s)]; mescola(F.a, K.a, g); for (const i of [0, 1]) { const su = P2(this, i), [x, y, z] = K.p[i], q = su / Math.abs(z); mescola(F.p[i], [x, y + su, z], g); mescola(F.sc[i], i ? K.sc[i] : [K.sc[i][0], K.sc[i][1] + q, K.sc[i][2]], g); mescola(F.gi[i], K.gi[i], g); const l = g * (1 - mira); mescola(F.m[i], K.m[i], l); mescola(F.g[i], K.g[i], l) } const era = Math.asin(limita(-F.su[2], -1, 1)), su = era + tra(.14, .34, mira) * g, lato = Math.hypot(F.fr[0], F.fr[2]) || 1; F.su = [F.su[0], Math.cos(su), -Math.sin(su)]; F.fr = [F.fr[0] / lato * Math.cos(su), -Math.sin(su), F.fr[2] / lato * Math.cos(su)]; F.te[0] += (su - era) * 57.3 * .9 } // chi mira si china sul ginocchio alzato
    if (s > 0) {
      const K = STESO, f = this.corsa / .42 * Math.PI, w = liscio(.06, .3, v), b = Math.sin(f) * w; F.fissi = null; F.sciolto = s
      mescola(F.a, [K.a[0] + .025 * b, K.a[1] + .05 * onda, K.a[2]], s); mescola(F.su, [-.06 * b, K.su[1], K.su[2]], s); mescola(F.fr, [0, K.fr[1], K.fr[2]], s); mescola(F.te, [K.te[0] + alza - 18 * (this.ferita ?? 0), F.te[1] * .4 + 7 * b, mira ? F.te[2] * 1.5 : 0], s)
      for (const i of [0, 1]) { const l = i ? 1 : -1, q = b * l, su = Math.max(0, q) // striscia: la gamba si raccoglie di lato e spinge, il braccio opposto va avanti
        mescola(F.p[i], [K.p[i][0] + l * .10 * su, K.p[i][1] + .02 * su, K.p[i][2] - .30 * su], s); mescola(F.sc[i], K.sc[i], s); mescola(F.gi[i], [K.gi[i][0] + l * 1.6 * su, K.gi[i][1], K.gi[i][2]], s)
        const k = s * (1 - mira); mescola(F.m[i], [K.m[i][0], K.m[i][1] + .03 * Math.max(0, -q), K.m[i][2] + .10 * q - .05], k); mescola(F.g[i], [K.g[i][0], K.g[i][1] + .5 * Math.max(0, q), K.g[i][2]], k) } }
    return F
  }
  /** Le tracce nella neve: la pancia, i gomiti, le ginocchia. Una volta quando ci si stende, poi ogni palmo strisciando. */
  lascia(tu, fx, dt) {
    const I = fx?.impronta, d = this.d; if (this.q < 1.93) { this.segnato = null; return } if (!I?.premi || d.piedi?.duro) return
    const e = this.segnato; if (e && Math.hypot(e.x - d.x, e.z - d.z) < .16) return; this.segnato = { x: d.x, z: d.z }
    const P = tu.punti, W = (p, giu = 0) => tu.gruppo.localToWorld(p.clone().setY(p.y - giu)), preme = (a, b, r, peso, fondo) => I.premi(a.x, a.y, a.z, b.x, b.y, b.z, r, peso, fondo); if (!P) return
    preme(W(P.anche, -.02), W(P.petto, .02), .16, .03, .10); const B = tu.atleta?.braccia; for (const i of [0, 1]) { const g = B?.[i]?.gomito ?? P.gomiti?.[i]; if (g) preme(W(g), W(g), .06, .03, .08); if (P.ginocchia?.[i] && P.cav?.[i]) preme(W(P.ginocchia[i]), W(P.cav[i]), .07, .02, .07) } I.aggiorna?.(); this.tracce = (this.tracce ?? 0) + 1
  }
}
