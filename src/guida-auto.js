// Le auto si rubano e si guidano: qui la scena di furto-auto.js trova un'auto vera, persone vere e il protagonista, e poi si parte.
// Tutto il resto (comandi, urti, peso, salite e discese) è quello dei mezzi di guidare.js: l'auto diventa il mezzo `q` del momento, e dove i mezzi della neve fanno
// diversamente si passa di qui. Nasce in autisti.js, che lo muove a ogni fotogramma.
//   cand   l'auto più vicina che si può prendere: modello tagliato e persone vere già pronti prima di arrivarci
//   mie    quelle già prese, con la loro fisica
import * as THREE from 'three'
import { Auto } from './fisica-auto.js'
import { APERTA, avanza, busto, corona, liscio, misure, porta, posto, prepara, scena, scendeDa, specchio, tempi, USCITA } from './furto-auto.js'
import { aBordo, frase, passeggero, PAZIENZA, Ricordi, rubabile, serratura } from './occupanti-auto.js'
import { AutoVera, tagliato } from './portiere-auto.js'
import { cose } from './abitacolo.js'
import { AZIONI, B, Corpo } from './movimenti.js'
import { INDICE } from './persone-corpo.js'
import { ammacca } from './danni.js'
import { SAGOME } from './urti-mezzi.js'
import { REGOLE_GUIDA } from './guidare.js'
import { Solchi } from './solchi.js'
import { reggeGhiaccio } from './peso.js'
import { ghiaccio } from './neve.js'
import { dice } from './gente-pista.js'
import { vivo } from './vivo.js'
import { disegnabile } from './guardia.js'
import * as Riparte from './riparte-auto.js'
import { StradeVive } from './strade-vive.js'
import { InseguimentoAuto } from './inseguimento-auto.js'
import { Lavori } from './strade-missioni.js'
import { MARCIAPIEDE, cordolo } from './passeggio.js'
import { Guida } from './presa-volante.js'
import { comodo, sulVolante } from './mani-comandi.js'

const R = Math.PI / 180, limita = (v, a, b) => Math.min(b, Math.max(a, v)), V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), caso = (a, b) => a + Math.random() * (b - a), gira = (a) => Math.atan2(Math.sin(a), Math.cos(a))
const NOMI = { compatta: 'Utilitaria', 'due-volumi': 'Due volumi', berlina: 'Berlina', familiare: 'Familiare', suv: 'Suv', furgoncino: 'Furgoncino', pickup: 'Pick-up', fuoristrada: 'Fuoristrada' }
export const REGOLE_AUTO = { cerca: 20, monta: 15, molla: 30, vicino: 1.75, millesimi: 3, ferma: 0.45, tieni: 3, aspetta: 10, sfila: 6.5 }
const M1 = new THREE.Matrix4(), M2 = new THREE.Matrix4(), Q1 = new THREE.Quaternion(), P1 = V3(), P2 = V3(), P3 = V3(), GIRA = new THREE.Matrix4().makeRotationY(Math.PI)

// ───────── Dai conti ai corpi
/** Dall'auto al suo gruppo: posto, verso e pendenza. Le ossa non cambiano. */
export function nelGruppo(P, nel) { const a = P.giro; const e = nel.elements, y = Math.atan2(e[8], e[10]); P1.set(P.x, 0, P.z).applyMatrix4(nel); P.x = P1.x; P.y = P1.y; P.z = P1.z; P.giro += y; P.piega = -Math.asin(limita(e[9], -1, 1)) * Math.cos(a); P.lato = Math.asin(limita(e[1], -1, 1)) * Math.cos(a) }
/** Una persona della folla nella posa `b` (coordinate dell'auto). `nel`: matrice dall'auto al suo gruppo, se l'auto si è mossa. */
export function vesti(P, b, nel = null, o = {}) {
  const k = P.scala, I = INDICE, a = b.psi * R, c = Math.cos(a), s = Math.sin(a), r = P.r, dentro = (v) => { const x = v[0] - b.p[0], z = v[2] - b.p[2]; return [(x * c - z * s) / k, v[1] / k, (x * s + z * c) / k] }
  P.x = b.p[0]; P.y = 0; P.z = b.p[2]; P.giro = a; P.piega = P.lato = 0; P.bx = -r[I.Pelvis * 3]; P.by = b.p[1] / k - r[I.Pelvis * 3 + 1]; P.bz = -r[I.Pelvis * 3 + 2]
  for (const l of ['L', 'R']) for (const n of ['_Clavicle', '_UpperArm', '_Forearm', '_Hand']) P._dritta(I[l + n]) // come le gambe: la spalla somma il suo giro a quello che trova, e dopo un'ora al volante era tutta storta
  P.metti(I.Pelvis, b.lean * 0.72, 0, -b.fianco * 0.7); P.metti(I.Spine, b.lean * 0.12, 0, -b.fianco * 0.12); P.metti(I.Spine1, b.lean * 0.1, 0, -b.fianco * 0.1); P.metti(I.Spine2, b.lean * 0.06, 0, -b.fianco * 0.08)
  let tx = -b.lean * 0.55, ty = 0; if (b.guarda) { const g = dentro(b.guarda), h = b.p[1] / k + 0.62; ty = limita(Math.atan2(g[0], g[2]) / R, -62, 62); tx = limita(-Math.atan2(g[1] - h, Math.hypot(g[0], g[2])) / R - b.lean, -32, 34) } P.metti(I.Neck, tx * 0.4, ty * 0.45, 0); P.metti(I.Head, tx * 0.6, ty * 0.55, 0); P.avanti()
  for (const i of [0, 1]) { const f = b.piedi[i], p = dentro(f.p), l = i ? 'R' : 'L', alza = f.giu ? 0 : Math.sin(Math.PI * f.u) * 16; P.piede(l, p[0], p[1], p[2], f.psi - b.psi, alza, i ? -0.25 : 0.25 - 0.4 * (o.stretto ?? 0), 1, 1, 0.15 + 0.95 * liscio(0.12, 0.34, p[2]) * liscio(0.75, 0.55, b.p[1])) } // seduto coi piedi avanti il ginocchio sta in su: puntando solo in avanti, schiena indietro, finiva sotto la portiera
  for (const i of [0, 1]) {
    const m = b.mani[i], l = i ? 'R' : 'L', w = i ? -1 : 1; if (o.volante && m.dove === 'volante' && m.k > 0.95) { sulVolante(P, l, o.volante, w * (o.mani ?? 74) * R + (o.gira ?? 0), dentro, [w * (0.6 - 0.45 * (o.stretto ?? 0)), -1, -0.35]); continue } // il palmo sulla corona: mani-comandi.js
    const p = dentro(m.p), A = P.M[l].braccio * 3, d = [p[0] - P.P[A], p[1] - P.P[A + 1], p[2] - P.P[A + 2]], n = Math.hypot(...d) || 1, su = p[1] > P.P[A + 1] + 0.02, tiene = m.k > 0.5 && m.dove
    P.mano(l, p[0] - d[0] / n * 0.085, p[1] - d[1] / n * 0.085, p[2] - d[2] / n * 0.085, w * (0.6 - 0.45 * (o.stretto ?? 0)), -1, -0.35)
    if (su) P.palmo(l, w * 0.05, 1, 0.1, 0, 0, 1); else if (m.dove === 'volante') P.palmo(l, -w * 0.35, 0.45, 0.8, -w, -0.1, 0.3); else P.palmo(l, d[0] / n, d[1] / n, d[2] / n, -w * 0.9, -0.4, 0)
    P.dita(l, tiene ? 0.85 : su ? 0.06 : 0.32, tiene ? 0.7 : 0.2)
  }
  P.viso(o.viso ?? {}); P.avanti()
  if (nel) nelGruppo(P, nel)
}
/** Da una posa scritta a mano alla vita normale (o alla caduta) senza scatti: per `dura` secondi si sfuma dalla foto dell'ultima posa. */
export function libera(c, dura = 0.4) {
  const P = c.posa, F = { q: Float32Array.from(P.q), x: P.x, y: P.y, z: P.z, giro: P.giro, piega: P.piega, lato: P.lato, bx: P.bx, by: P.by, bz: P.bz }; let t = 0; c.nuovo = true
  c.quadro = function (dt, riga) {
    Corpo.prototype.quadro.call(this, dt, -1); t += dt; const k = 1 - liscio(0, dura, t); if (k <= 0) { delete this.quadro; if (riga >= 0) P.scrivi(riga); return }
    for (let i = 0; i < F.q.length; i += 4) { let d = 0; for (let j = 0; j < 4; j++) d += P.q[i + j] * F.q[i + j]; const g = d < 0 ? -k : k; let n = 0; for (let j = 0; j < 4; j++) { P.q[i + j] = P.q[i + j] * (1 - k) + F.q[i + j] * g; n += P.q[i + j] ** 2 } n = Math.sqrt(n) || 1; for (let j = 0; j < 4; j++) P.q[i + j] /= n }
    for (const n of ['x', 'y', 'z', 'bx', 'by', 'bz', 'piega', 'lato']) P[n] += (F[n] - P[n]) * k; P.giro += gira(F.giro - P.giro) * k; P.avanti(); if (riga >= 0) P.scrivi(riga)
  }
}
/** Il protagonista nella stessa posa: il fotogramma di corpo intero di sciatore.js (x a destra, −z avanti), nell'auto girata di mezzo giro. */
export function fotogrammaAuto(b, vai) {
  const h = (v) => [-v[0], v[1], -v[2]], D = b.B ?? busto(b), dir = (o, y, z) => h([0, 1, 2].map((k) => D.l[k] * o + (k === 1 ? y : 0) + D.fr[k] * z)), C = { k: 1, t: 9, s: 0, lato: 0, causa: '', a: h(b.p), su: h(D.su), fr: h(D.fr), m: [], g: [], p: [], gi: [], sc: [], as: [[0, -1, 0.1], [0, -1, 0.1]], te: [0, 0], fissi: [], sganci: [1, 1], cadute: [0, 0], nascosta: true, libere: true, sciolto: 1 }
  for (const i of [0, 1]) {
    const m = b.mani[i], w = i ? -1 : 1, sp = [0, 1, 2].map((k) => b.p[k] + D.l[k] * w * 0.172 + D.su[k] * 0.458), d = m.p.map((v, k) => v - sp[k]), n = Math.hypot(...d) || 1; C.m[i] = h(m.p.map((v, k) => v - d[k] / n * 0.075)); C.g[i] = dir(w * (i ? 0.7 : 0.7 - 0.65 * (b.stretto ?? 0)), -0.8, -0.35); if (b.stretto) { const k = b.stretto, u = Math.hypot(d[1], d[2]) || 1, g = h([i ? -0.3 : -0.08, -Math.max(0.05, d[2]) / u, d[1] / u]); C.g[i] = C.g[i].map((v, j) => v + (g[j] - v) * k) } /* al volante il gomito piega sempre verso il basso, di traverso al braccio: nelle auto basse la mano è quasi sopra la spalla, e una direzione fissa lo mandava fuori dal finestrino */
    const stretto = b.stretto ?? 0, largo = w * 0.12 * (1 - stretto) - (i ? 0 : 0.10 * stretto), su = 0.2 + 0.9 * stretto // da seduti le ginocchia stanno in alto e strette, se no quella verso la portiera la passa da parte a parte
    const f = b.piedi[i], a = f.psi * R, av = [Math.sin(a), 0, Math.cos(a)], alza = f.giu ? 0 : 0.35 * Math.sin(Math.PI * f.u); C.p[i] = h([f.p[0] - av[0] * 0.055, f.p[1] + 0.074, f.p[2] - av[2] * 0.055]); C.sc[i] = h([av[0], -alza, av[2]]); C.gi[i] = h([av[0] * 0.5 + D.fr[0] * 0.6 + D.l[0] * largo, su, av[2] * 0.5 + D.fr[2] * 0.6 + D.l[2] * largo])
    C.fissi[i] = new THREE.Quaternion().setFromEuler(new THREE.Euler(-alza, -a, 0, 'YXZ'))
  }
  if (b.guarda) { const g = b.guarda.map((v, k) => v - b.p[k] - D.su[k] * 0.72), sx = D.l[0] * g[0] + D.l[2] * g[2], av = D.fr[0] * g[0] + D.fr[2] * g[2]; C.te = [limita(Math.atan2(g[1], Math.hypot(sx, av)) / R + b.lean * 0.7, -30, 35), limita(-Math.atan2(sx, av) / R, -65, 65)] } else C.te = [b.lean * 0.6, 0]
  if (vai) for (const n in vai) C[n] = vai[n]; return C
}
const VERSI = ['su', 'fr'], PUNTI2 = ['m', 'p'], VERSI2 = ['g', 'gi', 'sc', 'as']
/** Da dov'era il corpo a piedi: gli stessi punti, visti dall'auto. */
export function daPiedi(F, tu, W) { const m = M1.copy(W).invert().multiply(tu.gruppo.matrixWorld).clone(), r = new THREE.Matrix4().extractRotation(m), p = (v) => P1.set(...v).applyMatrix4(m).toArray(), d = (v) => P1.set(...v).applyMatrix4(r).toArray(), o = { a: p(F.a), te: [...(F.te ?? [0, 0])] }; for (const n of VERSI) o[n] = d(F[n]); for (const n of PUNTI2) o[n] = F[n].map(p); for (const n of VERSI2) if (F[n]) o[n] = F[n].map(d); const q = new THREE.Quaternion().setFromRotationMatrix(r); o.fissi = [0, 1].map((i) => { const v = o.sc?.[i] ?? [0, 0, -1]; return F.fissi?.[i] ? q.clone().multiply(F.fissi[i]) : new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.atan2(-v[0], -v[2]), 0)) }); return o }
export function sfuma(C, da, k) { const t = (a, b) => { for (let i = 0; i < a.length; i++) a[i] += (b[i] - a[i]) * k }; for (const n of ['a', 'te', ...VERSI]) if (da[n]) t(C[n], da[n]); for (const n of [...PUNTI2, ...VERSI2]) if (da[n]) for (const i of [0, 1]) t(C[n][i], da[n][i]); for (const i of [0, 1]) C.fissi[i].slerp(da.fissi[i], k) }

/** Quattro cilindri: due voci, il soffio, il giro che sale e la frizione che stacca a ogni marcia. */
class MotoreAuto {
  constructor(S, f) {
    this.giri = 0.12; const c = this.c = S?.c; if (!c || !S.g) { this.muto = true; return } const peso = f.S.massa, g = this.g = c.createGain(), F = this.f = c.createBiquadFilter(); this.basso = 34 - (peso - 1000) * 0.007; g.gain.value = 0; F.type = 'lowpass'; F.frequency.value = 260; F.Q.value = 0.8; F.connect(g).connect(S.g)
    this.o = [[1, 'sawtooth', 0.30], [0.5, 'square', 0.32], [2.01, 'triangle', 0.35]].map(([m, tipo, v]) => { const o = c.createOscillator(), a = c.createGain(); o.type = tipo; o.frequency.value = 20 * m; a.gain.value = v; o.connect(a).connect(F); o.start(); return [o, m] })
    if (S.buf) { const n = this.n = c.createBufferSource(), b = c.createBiquadFilter(), a = this.na = c.createGain(); n.buffer = S.buf; n.loop = true; b.type = 'bandpass'; b.frequency.value = this.banda = 700; b.Q.value = 0.6; this.b = b; a.gain.value = 0; n.connect(b).connect(a).connect(S.g); n.start() }
    const t = c.currentTime; for (let i = 0; i < 4; i++) { g.gain.setValueAtTime(0.01, t + i * 0.11); g.gain.linearRampToValueAtTime(0.07, t + i * 0.11 + 0.05) } this.da = t + 0.46 // l'avviamento
  }
  passo(dt, f, c, q) {
    if (this.muto) return; const v = Math.abs(f.ruote[f.S.davanti >= 0.5 ? 0 : 1]), marcia = v < 5 ? 0 : v < 10 ? 1 : v < 17 ? 2 : v < 26 ? 3 : 4, G = [0, 5, 10, 17, 26, 48], gas = Math.abs(limita(c.gas, -1, 1)), vuole = limita(0.10 + 0.80 * (marcia ? 0.35 + 0.65 * (v - G[marcia]) / (G[marcia + 1] - G[marcia]) : v / 5) + gas * 0.10, 0.1, 1); this.giri += (vuole - this.giri) * (1 - Math.exp(-dt * 7)); f.giri = this.giri
    if (this.c.currentTime < this.da || (this.sosta = (this.sosta ?? 0) - dt) > 0) return; this.sosta = 0.04; const t = this.c.currentTime, rotto = q.vita < 0.45 ? 1 + 0.1 * Math.sin(t * 23) : 1, h = (this.basso + 130 * this.giri) * rotto; for (const [o, m] of this.o) o.frequency.setTargetAtTime(h * m, t, 0.04)
    this.f.frequency.setTargetAtTime(240 + 1100 * this.giri * (0.35 + 0.65 * gas), t, 0.05); this.g.gain.setTargetAtTime(0.05 + 0.05 * gas + 0.04 * this.giri, t, 0.05)
    this.na?.gain.setTargetAtTime(0.012 * Math.min(1, v / 20) + 0.07 * f.pattina + 0.05 * limita(Math.abs(f.lato) / 5, 0, 1), t, 0.07); this.b?.frequency.setTargetAtTime(f.fresca > 0.2 ? 420 : 900 + 500 * f.pattina, t, 0.1)
  }
  spegni() { if (this.muto) return; const t = this.c.currentTime; this.g.gain.setTargetAtTime(0, t, 0.09); this.na?.gain.setTargetAtTime(0, t, 0.08); for (const [o] of this.o) o.stop(t + 0.6); this.n?.stop(t + 0.6); this.muto = true }
}

const C_X = (q) => q.M.X + 0.5 // dove si mette chi rivuole la sua auto: accanto alla portiera di guida
/** Nelle auto piccole chi guida tiene ginocchio e gomito lontani dalla portiera. */
/** Quanto chi siede alla guida deve tenere ginocchia e gomito lontani dalla portiera: 1 nelle auto piccole. */
export const stretto = (M) => limita((0.42 - (M.X - M.siede.o)) / 0.12, 0, 1)
const TOCCA = ['L_Hand', 'R_Hand', 'L_Foot', 'R_Foot', 'L_Forearm', 'R_Forearm', 'Head']
const SPAZIO = 0.7 // metri liberi fra la fiancata e chi è a terra: si rialza senza toccare l'auto
const DURO = 0.045 // la caduta di cadere.js è fatta per la neve, dove il corpo entra di qualche centimetro
export class GuidaAuto {
  constructor(G) {
    this.G = G; this.cand = null; this.mie = []; this.n = 0; this.guarda = 0; this.ora = 0; this.ricordi = new Ricordi(); this.gruppi = []; this.voci = new Map(); this.conti = { furti: 0, scesi: 0 }
    this.T = { h: (x, z) => this.sopra(x, z, G.T.h(x, z), this.quotaAuto(x, z)), fresca: (x, z) => (this.asfalto(x, z) ? 0 : G.peso.fresca(x, z)), fondo: (x, z) => this.fondo(x, z) }; this.celle = [{}, {}]; this.aggancia()
  }
  get M() { return this.G.M } get P() { return this.G.M.persone } get d() { return this.G.d }

  // ───────── L'aggancio: dove i mezzi della neve fanno diversamente
  aggancia() {
    const G = this.G, io = this, era = (o, n) => o[n].bind(o), suo = () => !!G.q?.auto
    SAGOME.auto ??= { massa: 1500, su: 2.25, giu: -2.25, largo: 0.92, alto: 1.4, prove: [[2.2, 0], [2.1, 0.8], [2.1, -0.8], [0, 0.95], [0, -0.95], [-2.1, 0.8], [-2.1, -0.8], [-2.2, 0]] }
    const usa = era(G, 'usa'), cartello = era(G, 'cartello'), passo = era(G, 'guidaPasso'), scendi = era(G, 'scendi'), accanto = era(G, 'accanto'), fuori = era(G, 'fuori'), ingombra = era(G, 'ingombra'), traccia = era(G, 'traccia'), vista = era(G, 'scena'), molla = era(G, 'molla')
    G.usa = () => { if (suo()) return io.usa(); if (!G.q && G.puo?.auto && !G.cannone.e) return io.premi(G.puo); return usa() }
    G.cartello = () => { io.scegli(); return io.cartello() || cartello() }
    G.guidaPasso = (dt) => (!suo() ? passo(dt) : G.fase === 'furto' ? io.rubaPasso(dt) : G.fase === 'scende' ? io.scendePasso(dt) : io.guidaPasso(dt, passo))
    G.scendi = (via = null) => (suo() && !via ? io.scendi() : scendi(via)); G.accanto = () => (suo() ? io.accanto() : accanto()); G.fuori = (via = null) => { const q = suo() ? G.q : null; if (q) { q.motore = false; G.motore?.spegni?.(); G.motore = null } fuori(via); if (q && !via && q.uscita) { this.d.rotta = q.uscita.rotta; const P = this.M.pedone; if (P) P.yaw = this.G.sc?.yaw ?? q.uscita.rotta } }
    G.molla = () => { const q = suo() ? G.q : null; molla(); if (q) io.interrotto(q) }
    G.ingombra = (x, z, tranne = G.q) => ingombra(x, z, tranne) ?? io.ingombra(x, z, tranne); G.traccia = (q, x0, z0, dt) => (q.auto ? io.traccia(q, dt) : traccia(q, x0, z0, dt)); G.scena = (sc, dt, p) => (suo() ? io.scena(sc, dt, p) : vista(sc, dt, p))
    { const p = G.peso, f = era(p, 'passo'); p.passo = (q, dt) => (q.auto ? io.peso(q, dt, f) : f(q, dt)) } { const p = G.danni, f = era(p, 'botta'); p.botta = (q, k, dove) => (q.auto ? io.botta(q, k, dove) : f(q, k, dove)) }
    for (const o of [G.danni, G.scansa]) { const f = era(o, 'passo'); o.passo = (...a) => { const n = G.lista.length; G.lista.push(...io.mie); try { return f(...a) } finally { G.lista.splice(n, io.mie.length) } } } // fumo e gente che si scansa valgono anche per le auto
  }
  asfalto(x, z) { return !!this.M.paese?.asfalto?.has(Math.floor(x / 4) * 8192 + Math.floor(z / 4)) || this.spiazzo(x, z) > 0.3 }
  /** Quanto si è dentro un piazzale o un parcheggio, 0 fuori … 1 sul pulito: il manto lì è steso un palmo sopra il terreno e sfuma ai bordi (paese.js, `parcheggio`). */
  spiazzo(x, z) {
    let k = 0; const L = this.M.paese?.spiazzi; if (L) for (const [a, b, w, d, g] of L) { const dx = x - a, dz = z - b; if (dx * dx + dz * dz > (w * w + d * d) / 4 + 60) continue; const r = g * Math.PI / 180, c = Math.cos(r), s = Math.sin(r), o = Math.min((w + 3) / 2 - Math.abs(dx * c - dz * s), (d + 3) / 2 - Math.abs(dx * s + dz * c)); if (o > 0.3) k = Math.max(k, Math.min(1, (o - 0.3) / 1.2)) } return k
  }
  /** Sul marciapiede della valle: la quota delle lastre, o null. */
  lastre(x, z) { const P = this.M.paese?.gente?.P; if (!P?.strada) return null; const q = P.strada(x, z, this.lastra_ ??= {}), S = MARCIAPIEDE; return q.n === 0 && q.lato === S.lato && q.d >= q.m && q.d < q.m + S.largo && x > S.x0 && x < S.x1 ? q.y + cordolo(x) + 0.012 : null }
  fondo(x, z) { // si chiede centinaia di volte al secondo quasi nello stesso punto: basta ogni mezzo metro
    const k = Math.round(x * 2) * 65536 + Math.round(z * 2); for (const c of this.celle) if (c.k === k) return c.v; const p = this.dove ??= {}, m = this.M; let v = 'battuta'
    if (this.G.peso.dentro(x, z) > 0) v = 'ghiaccio'; else if (this.asfalto(x, z)) { v = this.vive?.fondo.che(x, z) ?? 'asfalto'; if (v === 'asfalto' && this.vive?.fondo.lavoro) return v } else if (ghiaccio(m, x, z, m.piste.vicina(x, z, p).margine) > 0.5) v = 'ghiaccio'
    const c = this.celle[this.gc = 1 - (this.gc ?? 0)]; c.k = k; c.v = v; return v
  }

  /** L'asfalto più vicino: { y, d dalla mezzeria, m mezza larghezza } o null. Il terreno sotto le strade è scavato apposta (aperto.js), quindi `altezza` lì sta fino a mezzo metro sotto quello che si vede. */
  via(x, z) {
    const T = this.M.paese?.traffico?.tratti; if (!T?.length) return null; if (this.vieDi !== T) { this.vieDi = T; this.vie = new Map(); T.forEach((t) => t.P.forEach(([a, , c], k) => { const q = Math.floor(a / 8) * 8192 + Math.floor(c / 8), l = this.vie.get(q); if (l) l.push(t, k); else this.vie.set(q, [t, k]) })) }
    const i0 = Math.floor(x / 8), j0 = Math.floor(z / 8); let t = null, k = 0, min = 81; for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) { const l = this.vie.get(i * 8192 + j); if (l) for (let n = 0; n < l.length; n += 2) { const p = l[n].P[l[n + 1]], e = (p[0] - x) ** 2 + (p[2] - z) ** 2; if (e < min) { min = e; t = l[n]; k = l[n + 1] } } } if (!t) return null
    const o = this.via_ ??= {}; o.d = 99; o.m = t.m; for (const n of [k - 1, k]) { const a = t.P[n], b = t.P[n + 1]; if (!a || !b) continue; const ex = b[0] - a[0], ez = b[2] - a[2], u = limita(((x - a[0]) * ex + (z - a[2]) * ez) / (ex * ex + ez * ez || 1), 0, 1), d = Math.hypot(x - a[0] - ex * u, z - a[2] - ez * u); if (d < o.d) { o.d = d; o.y = a[1] + (b[1] - a[1]) * u } } o.y += 0.05 * Math.max(0, 1 - o.d / o.m); return o
  }
  /** La quota dove si appoggia davvero: `h` è il terreno, sulla strada vale l'asfalto e ai lati si torna piano al terreno.
   *  Nei tornanti il terreno può stare più di 2,5 m sotto l'asfalto: lì conta da dove si arriva (`y`). Chi è già a quell'altezza resta sulla strada, chi è sotto ci passa sotto. */
  sopra(x, z, h, y) {
    let k = this.spiazzo(x, z); if (k) { const v = this.via(x, z); if (v && Math.abs(v.y - h) < 0.9) k *= liscio(v.m - 0.4, v.m + 0.1, v.d) } /* dove passa la strada il manto del piazzale non c'è */ const l = this.lastre(x, z), t = h + 0.105 * k; if (l !== null && l - h < 1.2) return Math.max(t, l); return Math.max(t, this.carreggiata(x, z, h, y)) }
  /** Sul duro: carreggiata, piazzale o lastre. Qui la neve non cede sotto i piedi. */
  duro(x, z) { if (this.spiazzo(x, z) > 0.3 || this.lastre(x, z) !== null) return true; const v = this.via(x, z); return !!v && v.d < v.m + 0.15 && v.y > this.M.altezza(x, z) - 0.05 }
  carreggiata(x, z, h, y) { const v = this.via(x, z); if (!v || v.y <= h || v.y - h > 2.5 && !(y > v.y - 1.2 && v.d < v.m + 1.2)) return h; const [a, b] = v.y - h < 0.9 ? [v.m + 1.5, this.spiazzo(x, z) > 0.3 ? v.m + 2.4 : v.m + 4] : [v.m + 0.4, v.m + 1.2]; return h + (v.y - h) * (1 - liscio(a, b, v.d)) }
  suolo(x, z, y) { return this.sopra(x, z, this.M.altezza(x, z), y) }
  /** A che quota sta l'auto che passa di lì. */
  quotaAuto(x, z) { const q = this.G.q?.auto ? this.G.q : null; if (q?.f && Math.hypot(q.f.x - x, q.f.z - z) < 7) return q.f.y; for (const o of this.mie) if (Math.hypot(o.f.x - x, o.f.z - z) < 7) return o.f.y; const e = this.nata; if (e && Math.hypot(e[12] - x, e[14] - z) < 7) return e[13] /* appena presa: era sull'asfalto */ }

  // ───────── Ogni fotogramma
  passo(dt, S, A) {
    this.S = S; this.A = A; this.ora += dt; const d = S.d, G = this.G; if (G.q && S.R?.extra?.inGiro) S.R.extra.inGiro.passato = 0; /* chi è salito a piedi scende a piedi: gli sci non tornano da soli mentre si guida */ if (!this.P || !d) return; if (!this.vive && this.M.paese?.traffico?.nasciSpazza) this.vive = new StradeVive(this); this.vive?.passo(dt, d, S, A); if (this.vive) { (this.insegue ??= new InseguimentoAuto(this)).passo(dt, d, S, A); (this.lavori ??= new Lavori(this)).passo(dt, d, S, A) }
    if (!this.filtrata) { this.filtrata = true; const P = this.P, era = P.vicine.bind(P); P.vicine = (x, z, r, L = []) => { const n = L.length; era(x, z, r, L); for (let i = L.length - 1; i >= n; i--) if (L[i].aBordo) L.splice(i, 1); return L } } // chi è seduto in macchina non è per strada
    { const P = this.M.pedone; if (P && this.calca !== P) { this.calca = P; const era = P.rialzo; const terra = P.terreno?.bind(P); if (terra) P.terreno = (...a) => { const y = terra(...a); if (!P.duro && this.duro(a[0], a[1])) P.duro = 'pietra'; return y }; P.rialzo = (x, z) => { const r = era?.(x, z) ?? 0, h = this.M.altezza(x, z); return Math.max(r, this.sopra(x, z, h, P.d?.y) - h) } } } // anche a piedi si cammina sull'asfalto, non sotto
    if (!G.q && (this.guarda -= dt) < 0) { this.guarda = 0.2; this.cerca(d) } if (this.cand) this.segui(this.cand, dt, d)
    for (const q of [...this.mie]) { const l = Math.hypot(q.f.x - d.x, q.f.z - d.z); q.vera.g.visible = !q.perso && l < REGOLE_GUIDA.vede; if (q === G.q || q.perso) continue; if (q.ripresa && !q.autista) Riparte.parte(this, q, dt); if (!q.autista) this.daSola(q, dt, l); else if (Riparte.guida(this, q, dt, l)) { q.vera.togli(); this.mie.splice(this.mie.indexOf(q), 1); this.togli(q.g) } }
    { const q = G.q; if (q?.auto && q.quote?.k > 0 && G.fase !== 'furto') q.quote.k = Math.max(0, q.quote.k - dt / 0.5) }
    { const T = this.M.paese?.traffico; if (T) T.ferme = this.mie.filter((q) => q !== G.q && !q.perso).map((q) => q.f) } for (const g of [...this.gruppi]) this.persone(g, dt, d); if (this.mie.length > REGOLE_AUTO.tieni) { const v = this.mie.filter((q) => q !== G.q && !q.ripresa && Math.hypot(q.f.x - d.x, q.f.z - d.z) > 70)[0]; if (v) { v.vera.togli(); this.mie.splice(this.mie.indexOf(v), 1) } }
  }
  /** L'auto più vicina che si può prendere: in strada, o parcheggiata. */
  cerca(d) {
    const K = this.M.paese?.macchine, T = this.M.paese?.traffico; if (!K?.modelli || !d.piedi) { if (this.cand && !this.cand.va && !this.cand.sgrida) this.lascia(this.cand); return } let meglio = null, min = REGOLE_AUTO.cerca
    const prova = (o, p, x, z) => { const l = Math.hypot(x - d.x, z - d.z) - (this.cand && (this.cand.c === o || this.cand.p === o) ? 2.5 : 0); if (l < min) { min = l; meglio = [o, p] } }
    for (const c of T?.auto ?? []) if (!c.bus && !c.servizio && !c.pilota && !c.spazza && !c.esce && this.bordo(c.posa, c.seme, c)) prova(c, c.posa, c.x, c.z)
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const p of K.celle.get((Math.floor(d.x / 16) + i) * 8192 + Math.floor(d.z / 16) + j) ?? []) prova(p, p, p.x, p.z)
    const C = this.cand; if (C?.va || C?.sgrida && Math.hypot(C.posa.x - d.x, C.posa.z - d.z) < 40) return; if (C && (!meglio || (C.c ?? C.p) !== meglio[0]) && (meglio || Math.hypot(C.posa.x - d.x, C.posa.z - d.z) > REGOLE_AUTO.molla)) this.lascia(C); if (!this.cand && meglio) this.prendi(...meglio)
  }
  /** Chi c'è a bordo; null se non si può rubare (bambino a bordo: il comando non compare e nessuno viene toccato). */
  bordo(p, seme, c) { const m = this.M.paese.macchine.modelli[p.k]; p.cose ??= cose(p.s * 977 + p.k, m.dentro, { ferma: !p.chi, accanto: p.chi?.[1] > 0 }); const via = c?.sta > 0, B = aBordo({ seme, chi: via ? null : p.chi, cose: p.cose, s: p.s, dietro: !!this.mis(m).dietro, ladro: this.ricordi.ladro(seme, this.ora) }); return rubabile(B) ? B : null }
  mis(m) { return (this.misura ??= new Map()).get(m) ?? (this.misura.set(m, misure(m, m.dentro)), this.misura.get(m)) }
  prendi(o, p) {
    const traffico = !!o.posa, seme = traffico ? o.seme : Math.round(p.x * 7.3 + p.z * 13.7), m = this.M.paese.macchine.modelli[p.k], B = this.bordo(p, seme, traffico ? o : null); if (!B) return; const M = this.mis(m)
    const C = this.cand = { auto: true, id: 9000 + this.n++, T: { di: 'auto', nome: NOMI[m.nome] ?? 'Auto', tipo: 'auto', pezzi: [] }, c: traffico ? o : null, p: traffico ? null : p, posa: p, m, M, B, seme, serra: B.vuota && !traffico && !p.prestata ? serratura(seme) : 'aperta', attesa: 0, stanca: 0 }; C.lavoro = this.monta(C)
  }
  V(C, lato) { return { vuota: C.B.vuota, come: C.B.vuota ? 'vuota' : C.B.guida.come === 'riparte' ? 'strattone' : C.B.guida.come, lato, aperta: C.serra === 'accostata' && lato > 0 ? 0.35 : 0 } }
  *monta(C) {
    C.taglio = yield* tagliato(C.m, C.M); yield; for (const l of [1, -1]) if (l > 0 || !C.B.altri.some((a) => a.posto === 'd')) yield* prepara(C.M, this.V(C, l)); yield* prepara(C.M, { vuota: true, lato: 1, aperta: 0 }); yield* prepara(C.M, { vuota: true, lato: -1, aperta: 0 })
    if (C.B.altri.length) { scendeDa(0, C.M, false); yield; if (C.M.dietro) scendeDa(0, C.M, true); yield }
    const K = this.M.paese.macchine; C.vera = new AutoVera(K, C.posa, C.M, C.taglio, C.posa.cose); C.vera.g.visible = false; C.vera.posa(C.posa.m); this.M.scena.add(C.vera.g); yield
    if (!C.B.vuota) this.gente(C); C.fatto = true
  }
  /** Le persone vere di quell'auto, sedute al loro posto. */
  gente(C) {
    const palco = new THREE.Group(); palco.name = 'gente-auto'; palco.matrixAutoUpdate = false; palco.matrix.copy(C.posa.m); palco.updateMatrixWorld(true); this.M.scena.add(palco); const g = { palco, C, chi: [], t: 0, parte: null, ferma: 0, auto: null }, M = C.M
    const tutti = [{ ...C.B.guida, posto: 's', capo: true }, ...C.B.altri], suolo = (x, z) => { P2.set(x, 0, z).applyMatrix4(palco.matrixWorld); return this.suolo(P2.x, P2.z, P2.y) - P2.y };
    g.gruppo = this.P.gruppo({ G: palco, nome: 'auto', seme: C.seme, suolo, gente: tutti.map((o) => { const P = o.posto.length > 1 ? M.dietro : M, l = o.posto.endsWith('d') ? -1 : 1, q = { ...o, lato: l, dietro: o.posto.length > 1, stato: 'siede', t: 0 }; if (q.posto === 'ds') q.lato = 1; g.chi.push(q); const E = C.posa.equipaggio?.[o.posto]; /* chi si vedeva guidare: gente-ferma.js */ return { tipo: E?.tipo ?? o.tipo, mestiere: E?.mestiere, pedule: true, x: l * P.siede.o, z: P.siede.z, y: 0, giro: 0, seme: E?.seme ?? o.seme, energia: 0.6, recita: (p, dt) => this.recita(g, q, p, dt) } }) }); C.g = g; this.gruppi.push(g)
  }
  segui(C, dt, d) {
    if (C.lavoro) { const fine = performance.now() + REGOLE_AUTO.millesimi * (Math.hypot(C.posa.x - d.x, C.posa.z - d.z) < 6 ? 2 : 1); try { do { if (C.lavoro.next().done) { C.lavoro = null; break } } while (performance.now() < fine) } catch (e) { console.warn('[auto]', e); this.lascia(C); return } }
    const l = Math.hypot(C.posa.x - d.x, C.posa.z - d.z), c = C.c; if (c && !(this.M.paese.traffico.auto.includes(c))) { this.lascia(C); return }
    if (c && !C.va) { // una persona alla portiera: si aspetta un momento, poi si va
      const vicina = this.G.puo === C || (d.piedi && l < 2.9); C.stanca = Math.max(0, C.stanca - dt); if (vicina && c.v < 0.8 && !C.stanca && !C.B.vuota) { c.trattenuta = true; C.attesa += dt; const parte = C.B.guida.come === 'riparte'; if (C.attesa > (parte ? PAZIENZA.riparte : PAZIENZA.altri)) { C.attesa = 0; C.stanca = 6; c.trattenuta = false; c.davanti = undefined; c.passa = 2; if (parte) this.parla(C.g, 0, this.ricordi.ladro(C.seme, this.ora) ? 'ancora' : 'riparte') } else if (C.attesa > 0.5 && !C.saluto && C.montata) { C.saluto = true; if (!parte) this.parla(C.g, 0, 'saluto') } } else { c.trattenuta = false; if (!vicina) C.attesa = Math.max(0, C.attesa - dt) }
    }
    if (C.fatto && !C.montata && l < REGOLE_AUTO.monta && (C.B.vuota || C.g?.gruppo.pronto) && (this.pronti(C) || (C.aspetta = (C.aspetta ?? 0) + dt) > REGOLE_AUTO.aspetta)) { C.montata = true; C.vera.g.visible = true; this.nascondi(C, true); if (C.serra === 'accostata') C.vera.porta('s', 0.35) }
    if (c && C.montata && C.g?.gruppo.pronto) Riparte.sgrida(this, C, dt, d, l)
    if (C.montata) { C.vera.posa(C.posa.m); C.vera.muovi(...C.posa.moto); C.vera.g.updateMatrixWorld(true) } if (C.g) { C.g.palco.matrix.copy(C.posa.m); C.g.palco.updateMatrixWorld(true) }
  }
  /** L'auto vera prende il posto di quella del traffico solo quando la scheda grafica sa già disegnarla tutta: se no restavano per qualche secondo le persone sedute per aria. */
  pronti(C) {
    const sc = this.G.sc ?? this.M.pedone?.scena, g = sc?.guardia; if (!g?.accesa) return true; let si = true; const ora = g.ora; g.ora ??= this.M.scena
    C.vera.g.traverse((o) => { if (o.material) for (const m of [o.material].flat()) if (!g.vede(m, o, g.camera ?? sc.c, g.dove ?? null)) si = false }); if (C.g && !disegnabile(C.g.palco)) si = false; g.ora = ora; return si
  }
  nascondi(C, si) { const K = this.M.paese.macchine; if (C.c) C.c.nascosta = si; else { const i = K.posti.indexOf(C.p); if (si && i >= 0) K.posti.splice(i, 1); else if (!si && i < 0) K.posti.push(C.p); K.da = [1e9, 1e9] } }
  lascia(C) { if (this.cand === C) this.cand = null; if (C.montata) this.nascondi(C, false); if (C.c) C.c.trattenuta = false; C.vera?.togli(); if (C.g) this.togli(C.g) }
  togli(g) { const i = this.gruppi.indexOf(g); if (i >= 0) this.gruppi.splice(i, 1); const P = this.P, j = P.gruppi.indexOf(g.gruppo); if (g.gruppo.pronto) g.gruppo.spegni(); else g.gruppo.via = true; if (j >= 0) P.gruppi.splice(j, 1); g.palco.removeFromParent(); for (const q of g.chi) q.voce?.g.removeFromParent() }

  // ───────── Il comando
  /** Un punto dell'auto (di fianco, da terra) nel mondo. */
  nel(m, x, z, o = P3) { return o.set(x, 0, z).applyMatrix4(m) }
  libero(C) { const m = C.vera?.g.matrixWorld ?? C.posa.m, y0 = this.nel(m, 0, 0).y; return (x, z) => { const p = this.nel(m, x, z), a = p.x, b = p.z; if (this.M.paese?.muro?.(a, b) || Math.abs(this.suolo(a, b, y0) - y0) > 0.6) return false; return !this.auto(a, b, C) } }
  /** C'è un'altra auto in quel punto? */
  auto(x, z, C) {
    const dentro = (px, pz, fx, fz, w = 1.0, l = 2.35) => { const a = x - px, b = z - pz; return Math.abs(a * fx + b * fz) < l && Math.abs(a * fz - b * fx) < w }, K = this.M.paese.macchine
    for (const c of this.M.paese.traffico?.auto ?? []) if (c !== C?.c && dentro(c.x, c.z, c.fx, c.fz)) return true; for (const q of this.mie) if (q !== C && !q.perso && dentro(q.f.x, q.f.z, Math.sin(q.f.rotta), -Math.cos(q.f.rotta))) return true
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const p of K.celle.get((Math.floor(x / 16) + i) * 8192 + Math.floor(z / 16) + j) ?? []) { const e = p.m.elements; if (p !== C?.p && dentro(p.x, p.z, e[8], e[10])) return true } return false
  }
  /** Qualcuno a piedi, o un'auto che passa, dove si apre quella portiera? */
  passa(q, lato) { const m = (q.vera?.g.matrixWorld ?? q.posa.m), p = this.nel(m, lato * (q.M.X + 0.5), q.M.z0 + 0.55), x = p.x, z = p.z; this.chiPassa ??= []; this.chiPassa.length = 0; if (this.P.vicine(x, z, 0.75, this.chiPassa).length) return true; for (const c of this.M.paese.traffico?.auto ?? []) if (c !== q.c && c.v > 0.5) { const a = x - c.x, b = z - c.z, av = a * c.fx + b * c.fz; if (av > -2.4 && av < 2.4 + c.v * 1.4 && Math.abs(a * c.fz - b * c.fx) < 1.35) return true } return false }
  /** Il passo del tempo nella scena della portiera: prima di aprirla si aspetta chi passa (ma non per sempre), e quando si cambia idea il movimento rallenta e riparte, non scatta. */
  ritmo(q, dt, verso, chiusa) { if (q.verso_ !== verso) { q.slancio = q.verso_ === undefined ? 1 : 0.08; q.verso_ = verso } q.slancio = Math.min(1, q.slancio + dt * 3.2); if (chiusa && (q.attende ?? 0) < 3.5 && this.passa(q, q.lato)) { q.attende = (q.attende ?? 0) + dt; return 0 } return dt * q.slancio }
  /** Da che parte si può salire: quella della portiera più vicina, se c'è posto; 0 se nessuna. */
  da(C) {
    const d = this.d, m = C.vera.g.matrixWorld, L = [1, -1].map((l) => { const p = this.nel(m, l * (C.M.X + 0.45), C.M.z0 + 0.1); return [Math.hypot(p.x - d.x, p.z - d.z), l] }).sort((a, b) => a[0] - b[0]); const pieno = C.g ? C.g.chi.some((a) => a.posto === 'd' && a.stato === 'siede') : C.B.altri.some((a) => a.posto === 'd')
    for (const [l, lato] of L) if (l < REGOLE_AUTO.vicino && !(lato < 0 && pieno) && posto(C.M, this.libero(C), lato, C.f || C.B.vuota)) return lato; return 0
  }
  scegli() {
    const G = this.G, S = this.S, d = this.d; if (!S || !d) return; if (this.cand?.va) { G.puo = this.cand; return } if (G.puo?.auto) G.puo = null; if (G.q || G.puo || !d.piedi || G.giro.salita || G.giro.stacco || d.caduta || d.aria || d.scena || d.v > 5 || S.R.extra.azione?.occupato || S.R.extra.gare.attiva || d.trattieni) return
    const C = this.cand; let o = null; if (C?.montata && !C.sgrida && !C.lavoro && (!C.c || C.c.v < REGOLE_AUTO.ferma) && (C.lato = this.da(C))) o = C; else for (const q of this.mie) if (!q.perso && !q.ripresa && Math.abs(q.f.v) < 0.5 && Math.hypot(q.f.x - d.x, q.f.z - d.z) < 3.4 && (q.lato = this.da(q))) { o = q; break } if (o) { G.puo = o; G.spara = null }
  }
  cartello() {
    const G = this.G, q = G.q?.auto ? G.q : !G.q && G.puo?.auto ? G.puo : null; if (!q || G.cannone.e || !G.box) return false; const dentro = G.q === q, ruba = !dentro && !q.f && !q.B.vuota, cosa = `auto${q.id}${dentro ? G.fase : 'fuori'}${q.va ? 'va' : ''}${q.s?.molla ? 'm' : ''}${document.body.dataset.leva}`; if (cosa === G.scritto) return true
    G.scritto = cosa; const su = !dentro || G.fase !== 'scende', t = (k, n, f = '') => `<button type="button" ${k === 'usa' ? 'data-usa' : 'tabindex="-1"'} class="${f}">${G.segno(k)}${n}</button>`; G.box.classList.toggle('su', su); if (!su) return true
    G.box.innerHTML = dentro ? (G.fase === 'furto' ? t('usa', q.s?.molla ? 'Riprendi' : 'Lascia stare') : t('usa', 'Scendi') + t('salto', 'Freno a mano') + t('trick', 'Luci') + t('parla', 'Clacson')) : t('usa', q.va ? 'Lascia stare' : `${ruba ? 'Ruba' : 'Sali'} <small>${q.T.nome}</small>`, 'forte'); return true
  }

  // ───────── La scena
  /** Premuto «usa» accanto all'auto: si va alla portiera, a piedi, e da lì comincia. */
  premi(C) {
    const P = this.M.pedone; if (C.va) { C.va = false; if (P) P.porta = null; if (C.c) C.c.trattenuta = false; return } const lato = C.lato || this.da(C); if (!lato || !P?.attivo) return
    C.va = true; C.lato = lato; if (C.c) { C.c.trattenuta = true; C.c.v = 0 } C.V = C.f ? { vuota: true, lato, aperta: 0 } : this.V(C, lato); const io = specchio(scena(0, C.M, C.V).io, lato), m = C.vera.g.matrixWorld, p = this.nel(m, io.p[0], io.p[2]).clone(), a = io.psi * R, v = this.nel(m, io.p[0] + Math.sin(a), io.p[2] + Math.cos(a)).sub(p)
    P.porta = { x: p.x, z: p.z, rotta: Math.atan2(v.x, -v.z), fine: () => this.inizia(C) }; this.controlla = C
  }
  inizia(C) {
    const G = this.G, d = this.d; if (!C.va) return; C.va = false; const q = C
    if (!C.f) { // da qui l'auto è un mezzo: esce dal traffico o dal suo posto
      const e = this.nata = C.posa.m.elements.slice(), f = new Auto(this.T, C.m).metti(e[12], e[14], Math.atan2(e[8], -e[10]), 0), T = this.M.paese.traffico; Object.assign(C, { f, visto: { g: C.vera.g, telaio: C.vera.telaio, segui() {} }, vita: 1, motore: false, luci: C.posa.moto[2] > 0, penna: {}, porte: {}, quote: { p: C.vera.g.position.clone(), q: C.vera.g.quaternion.clone(), k: 1 } })
      if (C.c) { const i = T.auto.indexOf(C.c); if (i >= 0) T.auto.splice(i, 1); if (C.c.posto) C.c.posto.preso = null } else { const K = this.M.paese.macchine, k = K.celle.get(Math.floor(C.p.x / 16) * 8192 + Math.floor(C.p.z / 16)), i = k?.indexOf(C.p); if (i >= 0) k.splice(i, 1) }
      this.cand = null; this.mie.push(C); if (C.g) { C.g.auto = C; C.g.t = 0 } }
    q.s = { t: 0, molla: false, esito: null }; q.verso_ = q.attende = undefined; q.Ts = tempi(q.V); q.fatti = new Set(); q.uscita = null; q.serrata = !q.presa && q.serra === 'chiusa'; const tu = this.M.pedone?.scena?.tu; q.daDove = tu ? { tu, F: this.M.pedone.F, t: 0 } : null
    const via = () => { d.piedi?.via(); G.q = q; G.giro.mezzo = G; G.fase = 'furto'; G.t = 0; G.lato = -q.lato; q.preso = true; d.v = 0; document.body.classList.add('guida'); this.mettiIo(q); return null }; G.giro.staccati(1, via)
  }
  una(q, n, t, fa) { if (q.s.t >= t && !q.fatti.has(n)) { q.fatti.add(n); fa() } }
  suona(che, k, x, z) { this.M.urti?.suona?.(che, k, x, z) }
  rubaPasso(dt) {
    const G = this.G, q = G.q, T = q.Ts, f = q.f, s = q.s, vuota = q.V.vuota; if (G.puo) G.puo = null; if (q.serrata && s.t > T.maniglia - 0.06 && !s.molla) { s.molla = true; this.A?.avviso?.('Chiusa a chiave', 'occhio', 1600); this.suona('metallo', 0.12, f.x, f.z) }
    avanza(s, this.ritmo(q, dt, s.molla ? -1 : 1, !s.molla && s.t > T.maniglia - 0.12 && s.t < T.maniglia - 0.02), T, vuota); q.vera.porta(q.lato > 0 ? 's' : 'd', porta(s.t, q.M, q.V, T)); const nome = q.lato > 0 ? 's' : 'd'; q.porte[nome] = 0
    if (s.verso > 0) {
      this.una(q, 'scatto', T.maniglia, () => this.suona('metallo', 0.2, f.x, f.z)); this.una(q, 'botto', T.chiude - 0.05, () => this.suona('metallo', 0.42, f.x, f.z))
      if (!vuota) { this.una(q, 'grida', T.maniglia + 0.35, () => this.parla(q.g, 0, q.V.come)); this.una(q, 'reato', T.afferra, () => this.reato(q, 1.5)); this.una(q, 'fuori', T.spinge, () => this.caccia(q)) } else if (!q.mia && !q.p?.prestata) this.una(q, 'reato', T.siede, () => this.reato(q, 0.7))
    }
    this.mettiIo(q); if (!s.esito) return
    if (s.esito === 'dentro') { q.mia = q.presa = true; q.vera.porta(nome, 0); G.fase = 'guida'; G.t = 0; q.motore = q.vita > 0.12; G.motore = q.motore ? new MotoreAuto(this.A?.suono, f) : null; q.luci = true; q.vera.luci = true; q.parte = null; q.stato = 'mia'; this.conti.furti++; if (!q.motore) this.A?.avviso?.('Non parte più: è distrutta', 'occhio', 2000); return }
    if (s.esito === 'fuori') q.porte[nome] = porta(s.t, q.M, q.V, T); this.scendeQui(q); if (s.esito === 'lascia' && !vuota && !q.fatti.has('fuori')) this.restituisci(q)
  }
  reato(q, gravita) { vivo.manda('reato', { tipo: 'furto', cosa: 'auto', x: q.f.x, z: q.f.z, gravita }); if (!q.B.vuota) this.ricordi.segna(q.seme, this.ora) }
  /** Chi guidava è fuori: cade o resta in piedi, e la strada se ne accorge. */
  caccia(q) { const g = q.g, o = g?.chi[0], p = g?.gruppo.gente[0]; if (!p) return; this.fuori(g, o, p); if (o.cade) { g.gruppo.ostacoli = [{ x: 0, z: 0, w: 2 * (q.M.X + SPAZIO), d: q.m.lungo, giro: 0 }] /* la caduta (cadere.js) sa dov'è l'auto */; const v = specchio({ p: [0, 0, 0], psi: 0, lean: 0, fianco: 0, piedi: [{ p: [0, 0, 0], psi: 0 }, { p: [0, 0, 0], psi: 0 }], mani: [{ p: [0, 0, 0] }, { p: [0, 0, 0] }], vel: [1.35, -1.75] }, q.lato).vel; P1.set(v[0], 0, v[1]).transformDirection(g.palco.matrixWorld).multiplyScalar(2.2); this.P.butta(p.rif, { vx: P1.x, vy: 0.3, vz: P1.z, come: 'scontro' }) } this.M.paese.traffico?.spavento(q.f.x, q.f.z, 38); vivo.manda('sfrattato-mezzo', { x: q.f.x, z: q.f.z }) }
  /** Ripensarci prima di toccare qualcuno: l'auto torna al suo guidatore, che se ne va. */
  restituisci(q) {
    const T = this.M.paese.traffico, i = this.mie.indexOf(q); if (i >= 0) this.mie.splice(i, 1); if (!q.c) return; q.f = null; q.c.trattenuta = false; q.c.davanti = undefined; q.c.v = 0; T.auto.push(q.c); q.c.paura = { t: 0, modo: 'scappa', s: q.c.s, fra: 0.4, dura: 9 }; if (q.g) q.g.auto = null; q.stanca = 9; this.cand = q; q.visto = null
  }
  /** Rimette il giocatore in piedi dove la scena lo ha lasciato. */
  scendeQui(q) { const b = this.corpo(q); q.uscita = this.dov(q, b); this.G.fuori(); q.s = null }
  dov(q, b) { const m = q.vera.g.matrixWorld, p = this.nel(m, b.p[0], b.p[2]).clone(), a = b.psi * R, v = this.nel(m, b.p[0] + Math.sin(a), b.p[2] + Math.cos(a)).sub(p); return { x: p.x, z: p.z, rotta: Math.atan2(v.x, -v.z) } }
  accanto() { const q = this.G.q, M = q.M; if (q.uscita) return [q.uscita.x, q.uscita.z]; const L = this.libero(q); q.vera.g.updateMatrixWorld(true); for (const [x, z] of [[1, 0], [-1, 0], [1, -1.4], [-1, -1.4]]) if (L(x * (M.X + 0.8), M.z0 + z)) { const p = this.nel(q.vera.g.matrixWorld, x * (M.X + 0.8), M.z0 + z); return [p.x, p.z] } const p = this.nel(q.vera.g.matrixWorld, 0, -3); return [p.x, p.z] }
  corpo(q) { return specchio(scena(q.s.t, q.M, q.V).io, q.lato) }
  mettiIo(q) { const d = this.d, o = this.dov(q, this.corpo(q)), f = q.f; Object.assign(d, { x: o.x, z: o.z, s: -o.z, y: f.y, rotta: o.rotta, v: 0, vy: 0, aria: 0, spigolo: 0, giro: 0, piega: 0, sbando: 0, derapata: 0, spazza: 0, corsa: undefined, rischio: 0, mezzo: this.G, caduta: null }); d.immune = Math.max(d.immune ?? 0, 0.5); this.M.piste.vicina(d.x, d.z, d.dove) }
  interrotto(q) { q.s = null; q.uscita = null; const n = q.lato > 0 ? 's' : 'd'; q.porte[n] = Math.max(q.porte[n] ?? 0, q.vera.aperte[n]); if (q.g?.chi[0]?.stato === 'siede') this.togli(q.g) }

  // ───────── Scendere
  usa() { const G = this.G, q = G.q; if (G.fase === 'furto') { if (!q.serrata) q.s.molla = !q.s.molla; return } if (G.fase === 'scende' && !q.tirato && q.s) { q.risale = !q.risale; return } /* ci si ripensa anche scendendo: si torna su dal punto in cui si è */ if (G.fase !== 'guida' || q.f.aria) return; if (Math.abs(q.f.v) > 1.4) { this.A?.avviso?.('Fermati per scendere', 'occhio', 1300); return } this.scendi() }
  scendi() {
    const G = this.G, q = G.q, L = this.libero(q); q.vera.g.updateMatrixWorld(true); const seduto = q.g?.chi.some((o) => o.posto === 'd' && o.stato === 'siede'), va = [1, -1].filter((l) => !(l < 0 && seduto) && posto(q.M, L, l, true)), lato = va.find((l) => !this.passa(q, l)) ?? va[0] ?? 0; q.risale = false; q.verso_ = q.attende = undefined; if (!lato) { this.A?.avviso?.('Qui la portiera non si apre', 'occhio', 1600); return }
    G.motore?.spegni(); G.motore = null; q.motore = false; q.lato = lato; q.V = { vuota: true, lato, aperta: 0 }; q.Ts = tempi(q.V); q.s = { t: q.Ts.tutto, molla: false, esito: null }; q.f.frena(0); G.fase = 'scende'; G.t = 0; this.conti.scesi++ }
  /** Chi rivuole la sua auto apre la portiera e ti tira giù: la discesa di sempre, più svelta, e in fondo uno spintone. */
  sfila(q) {
    const G = this.G; q.vera.g.updateMatrixWorld(true); if (G.q !== q || G.fase !== 'guida' || q.f.aria || Math.abs(q.f.v) > 0.5 || !posto(q.M, this.libero(q), 1, true)) return false
    G.motore?.spegni(); G.motore = null; q.motore = false; q.lato = 1; q.V = { vuota: true, lato: 1, aperta: 0 }; q.Ts = tempi(q.V); q.s = { t: q.Ts.tutto, molla: false, esito: null }; q.f.frena(0); q.porte.s = 0; q.tirato = true; G.fase = 'scende'; G.t = 0; this.A?.avviso?.('Si è ripreso la sua auto', 'occhio', 2200); return true
  }
  /** Giù di lato e all'indietro: l'anta è incernierata davanti, dritto di fianco la si passava da parte a parte. */
  buttaGiu(q) { q.tirato = false; const e = q.vera.g.matrixWorld.elements, l = Math.hypot(e[0], e[2]) || 1, a = Math.hypot(e[8], e[10]) || 1, x = e[0] / l * 0.72 - e[8] / a * 0.70, z = e[2] / l * 0.72 - e[10] / a * 0.70, u = this.dov(q, this.corpo(q)); q.uscita = { ...u, x: u.x - e[8] / a * 0.30, z: u.z - e[10] / a * 0.30 }; this.G.fuori({ v: 2.2, dx: x, dz: z }); q.porte.s = APERTA; q.vera.porta('s', APERTA); q.s = null }
  scendePasso(dt) { const G = this.G, q = G.q, T = q.Ts, n = q.lato > 0 ? 's' : 'd', prima = q.s.t; q.f.passo(dt, { gas: 0, sterzo: 0, freno: true }); if (q.risale) { q.s.t = Math.min(T.tutto, q.s.t + this.ritmo(q, dt, 1, false) * 1.5) } else q.s.t = Math.max(0, q.s.t - (q.tirato ? dt * 2.3 : this.ritmo(q, dt, -1, q.s.t < T.chiude + 0.06 && q.s.t > T.chiude - 0.1) * 1.7)); if (prima > T.chiude - 0.1 && q.s.t <= T.chiude - 0.1) this.suona('metallo', 0.2, q.f.x, q.f.z); if (prima > 0.55 && q.s.t <= 0.55) this.suona('metallo', 0.4, q.f.x, q.f.z); q.vera.porta(n, porta(q.s.t, q.M, q.V, T)); this.mettiIo(q); q.vera.segui(q.f); if (q.risale && prima < T.chiude - 0.05 && q.s.t >= T.chiude - 0.05) this.suona('metallo', 0.42, q.f.x, q.f.z); if (q.risale && q.s.t >= T.tutto) { q.risale = false; q.s = null; q.vera.porta(n, 0); G.fase = 'guida'; G.t = 0; q.motore = q.vita > 0.12; G.motore = q.motore ? new MotoreAuto(this.A?.suono, q.f) : null; return } if (q.tirato && q.s.t <= 1.5) return this.buttaGiu(q); if (q.s.t <= 0) this.scendeQui(q) }

  // ───────── La guida
  guidaPasso(dt, passo) {
    const G = this.G, q = G.q, f = q.f; if (G.colpi.has('trick')) { q.luci = !q.luci; G.colpi.delete('trick') } if (q.vita <= 0.05 && q.motore) { q.motore = false; G.motore?.spegni(); G.motore = null; this.A?.avviso?.('Il motore si è spento per sempre', 'occhio', 2000) }
    passo(dt); if (G.q !== q) return; if (f.buca > 0.5 && !q.detto) { q.detto = true; this.A?.avviso?.('Impantanata: dondola avanti e indietro', 'occhio', 2600) } else if (f.buca < 0.05) q.detto = false
    const g = q.g; if (g && g.parte === null && Math.abs(f.v) > 0.8) g.parte = g.t
  }
  peso(q, dt, base) { const D = this.G.peso.dentro(q.f.x, q.f.z); if (D > 0 && !q.rotto && reggeGhiaccio(D, q.f.S.massa)) { q.f.sotto = (q.f.sotto ?? 0) * Math.exp(-dt * 5); q.f.bagnato = false; return false } const T = q.T, P = this.G.peso, neve = P.fresca; q.T = { ...T, di: 'gatto' }; P.fresca = (x, z) => (this.asfalto(x, z) ? 0 : neve.call(P, x, z)) /* sulla strada spalata le ruote non affondano */; try { return base(q, dt) } finally { q.T = T; P.fresca = neve } } // stesse regole d'acqua e di ghiaccio, col peso suo
  botta(q, quanto, dove) {
    if (quanto <= 0) return; const prima = q.vita; q.vita = Math.max(0, q.vita - quanto * 0.7); if (!q.vera) return; /* pattuglia e fuoristrada: si disegnano come il traffico */ if (dove) { const t = q.vera.telaio; t.updateWorldMatrix(true, false); const I = M1.copy(t.matrixWorld).invert(), p = P1.set(dove.x, dove.y, dove.z).applyMatrix4(I).clone(), dir = P2.set(dove.dx, 0, dove.dz).transformDirection(I).clone(), prof = limita((dove.vn - 2.5) * 0.03, 0.03, 0.24); p.set(limita(p.x, -q.m.largo / 2, q.m.largo / 2), limita(p.y, 0.35, 1.0), limita(p.z, -q.m.lungo / 2, q.m.lungo / 2))
      for (const n of Object.values(q.vera.pezzi)) { let prima_ = null; for (const o of n.children) if (o.userData.guscio) { const A = o.geometry.attributes; if (!o.userData.sua) { for (const a of ['position', 'normal']) o.geometry.setAttribute(a, prima_ ? prima_[a] : A[a].clone().setUsage(THREE.DynamicDrawUsage)); o.userData.sua = true } if (!prima_) { prima_ = o.geometry.attributes; ammacca(o, p.clone(), dir, prof, 0.62) } } } /* vetri e vernice hanno gli stessi vertici: si piegano una volta sola */ q.storto = limita((q.storto ?? 0) + (p.x > 0 ? -1 : 1) * prof * 0.18, -0.14, 0.14) }
    if (prima > 0.5 && q.vita <= 0.5) this.A?.avviso?.('Il motore fuma', 'occhio', 1500)
  }
  /** Un'auto senza nessuno: rotola finché si ferma, le portiere si richiudono. */
  daSola(q, dt, l) { const f = q.f; if (l < 200 && (Math.hypot(f.vx, f.vz) > 0.02 || f.aria || (q.quieta = (q.quieta ?? 0) + dt) < 1)) { const x0 = f.x, z0 = f.z; f.passo(dt, { gas: 0, sterzo: 0, freno: true }); if (Math.hypot(f.x - x0, f.z - z0) > 1e-4) { this.G.urti.passo(q, x0, z0, dt, false); q.quieta = 0 } f.eventi.length = 0; if (this.G.peso.passo(q, dt)) q.perso = true } if (q.quote?.k > 0 && !q.presa) return; q.vera.luci = q.luci; this.porte(q, dt); q.vera.segui(f) }
  porte(q, dt) { for (const n in q.porte) if (q.porte[n] > 0) { const v = Math.abs(q.f.v); q.porte[n] = Math.max(0, q.porte[n] - dt * (v > 1.5 ? 2.6 : 0)); q.vera.porta(n, q.porte[n]); if (!q.porte[n]) this.suona('metallo', 0.3, q.f.x, q.f.z) } }
  ingombra(x, z, tranne) { for (const q of this.mie) { const f = q.f; if (!f || q === tranne || q.perso || Math.abs(f.x - x) > 5 || Math.abs(f.z - z) > 5) continue; const s = Math.sin(f.rotta), c = Math.cos(f.rotta), dx = x - f.x, dz = z - f.z, av = dx * s - dz * c, la = dx * c + dz * s, L = q.m.lungo / 2 + 0.25, W = q.M.X + 0.3; if (Math.abs(av) < L && Math.abs(la) < W) { const k = limita(av, W - L, L - W); return [f.x + s * k, f.z - c * k] } } return null }

  /** Due solchi veri sotto le gomme, la neve che le ruote sollevano, i sassolini di ghiaccio quando pattinano. */
  traccia(q, dt) {
    const f = q.f, M = this.M, sp = M.spruzzi, s = Math.sin(f.rotta), c = Math.cos(f.rotta), v = Math.hypot(f.vx, f.vz), duro = this.asfalto(f.x, f.z) || M.piste && this.G.peso.dentro(f.x, f.z) > 0, molle = f.fresca, tr = M.fx?.tr
    if (M.matNeve && tr) { const p = {}, S = this.solchi ??= new Solchi(M.scena, M.matNeve, (x, z) => tr.quota(x, z), (x, z) => M.piste.vicina(x, z, p).margine, 420); if (duro || f.aria || f.bagnato || Math.abs(M.mossa?.quanto?.(f.x, f.z) ?? 0) > 0.012) { if (S.tratto) S.azzera() } else { const av = f.v >= -0.2 ? 1 : -1, l = v || 1, dx = v > 1 ? f.vx / l : s * av, dz = v > 1 ? f.vz / l : -c * av, trav = limita(Math.abs(f.lato) / (v + 0.5), 0, 1); S.segui({ x: f.x - s * f.b * av, z: f.z + c * f.b * av, dx, dz, prof: 0.032 + 0.15 * molle + 0.05 * f.pattina, mezzo: f.carreggiata * (1 - 0.35 * trav), largo: 0.115 + 0.16 * trav, orlo: 0.02 + 0.05 * molle + 0.03 * trav, fuori: limita(f.lato * 0.12, -0.6, 0.6), rotta: 0.2 + 0.5 * molle + 0.2 * f.pattina, stretto: 0, mucchio: 0, davanti: 0.4, molle }) } }
    if (!sp || f.aria || duro && molle < 0.05) return; const N = REGOLE_GUIDA.neve, soffice = 0.45 + molle
    for (const i of [0, 1]) { const u = i ? -f.b : f.a, gira = f.fuma[i], n0 = (Math.min(7, v * 0.22) * soffice + Math.min(9, gira * 1.5) + Math.min(9, Math.abs(f.lato) * 1.5)) * N * dt * 60 * 0.5; let n = Math.floor(n0) + (Math.random() < n0 % 1 ? 1 : 0)
      for (; n > 0; n--) { const l = Math.random() < 0.5 ? -1 : 1, nube = Math.random() < 0.3, w = 0.6 + gira * 0.55, k = Math.sign(f.ruote[i] - f.v) || 1; sp.lancia(f.x + s * (u - 0.25) + c * l * f.carreggiata, f.y + 0.08, f.z - c * (u - 0.25) + s * l * f.carreggiata, f.vx * 0.45 - s * w * k + c * f.lato * 0.45 + caso(-0.6, 0.6), caso(0.5, 1.5 + 0.05 * v + gira * 0.22), f.vz * 0.45 + c * w * k + s * f.lato * 0.45 + caso(-0.6, 0.6), nube ? caso(0.18, 0.5) : caso(0.012, 0.045), nube ? 1 : 0, f.y - 0.12, nube ? 0.7 : undefined) } }
    const Z = M.fx?.zolle; if (Z && f.pattina > 0.15 && Math.random() < f.pattina * 22 * dt * N) { const l = Math.random() < 0.5 ? -1 : 1, u = f.S.davanti >= 0.5 && f.fuma[0] >= f.fuma[1] ? f.a : -f.b; Z.lancia(f.x + s * u + c * l * f.carreggiata, f.y + 0.1, f.z - c * u + s * l * f.carreggiata, f.vx * 0.4 - s * caso(2, 6), caso(0.8, 2.6), f.vz * 0.4 + c * caso(2, 6), caso(0.012, 0.045), 8) }
  }

  // ───────── Le persone
  parla(g, i, che) { const q = g?.chi[i]; if (q) this.dici(g, i, frase(che, q.seme + (q.parole = (q.parole ?? 0) + 1)), 2.6) }
  dici(g, i, testo, dura = 3.4) { const q = g?.chi[i], p = g?.gruppo.gente[i]; if (!p) return; const n = q.voce ??= { g: new THREE.Group(), x: 0, z: 0, t: 0, persona: p, auto: true }; if (!n.g.parent) this.M.scena.add(n.g); this.segueVoce(q, p); n.t = dura + 0.4; dice(n, testo, dura, q.stato === 'siede' ? 1.75 : 2.2) }
  segueVoce(q, p) { const n = q.voce; if (!n) return; p.corpo.posa.punto(P1, 'Pelvis'); P1.applyMatrix4(p.gruppo.G.matrixWorld); n.g.position.set(P1.x, this.suolo(P1.x, P1.z), P1.z); n.x = P1.x; n.z = P1.z }
  persone(g, dt, d) {
    const G = g.gruppo, C = g.C, q = g.auto; if (!G.pronto) { if (q && !G.monta) this.togli(g); return } const v = q ? Math.abs(q.f.v) : 0, vivo_ = !!q; if (vivo_) { g.t += dt; g.ferma = g.parte !== null && v < 0.5 ? g.ferma + dt : 0; if (g.ferma === 0 && g.parte !== null) g.corsa = true }
    if (q) { if (q === this.G.q && this.G.fase === 'guida') { this.poggia(q); this.viaggia(g, q) } else q.vera.g.updateMatrixWorld(true) } const nel = q ? M2.copy(g.palco.matrixWorld).invert().multiply(q.vera.telaio.matrixWorld).clone() : null, T = q?.Ts; let dentro = 0
    G.gente.forEach((p, i) => {
      const o = g.chi[i], c = p.corpo; if (!o) return; if (o.voce) { this.segueVoce(o, p); if ((o.voce.t -= dt) < 0 && o.voce.fum) o.voce.fum.visible = false } if (o.stato === 'fuori') { const st = p.rif.stato; if (st === 'giu') o.giu = true; else if (o.capo && st !== 'via' && st !== 'festa' && (o.dopo === 'riprende' || o.dopo === 'sgrida' || o.giu)) { p.rif.stato = 'festa'; p.reaz = p.fuga = null; p.vero = p.rientra = 0; o.giu = false } /* chi si rialza da una spinta di suo scappa: questo invece vuole la sua auto */ if (o.dopo === 'riprende') p.allarme = null; return } dentro++; p.rif.aBordo = true; p.allarme = null; p.rientra = 0; if (p.rif.stato !== 'festa') p.rif.stato = 'festa'
      let b, viso = {}; if (o.capo && !q && o.esce !== undefined && o.risale === undefined) { if (o.esce >= USCITA) { this.fuori(g, o, p); o.dopo = 'sgrida'; o.t = 0; return } b = Riparte.scende(this, g, o, p, dt); viso = { broncio: 0.6 } } else if (o.risale !== undefined && (q || g.C.sgrida)) { b = Riparte.siede(this, g, o, dt); viso = { broncio: 0.7 } } else if (o.capo) { const s = q?.s, V = q?.V && !q.V.vuota ? q.V : this.V(C, 1), t = s && q.V && !q.V.vuota ? Math.min(s.t, T.spinge) : 0, l = V.lato; b = specchio(scena(t, C.M, V).lui, l); if (!s || t < 0.4) { const e = this.vicino(g, d); if (e) b.guarda = e } viso = t > 0.6 ? { stupore: V.come === 'reagisce' ? 0.1 : 0.8, bocca: 0.35 + 0.3 * Math.sin(t * 9), broncio: 0.7 } : {} }
      else {
        const e = q ? passeggero(o, g.t, { afferra: q.V.vuota ? 1e9 : tempi(q.V).afferra, siede: tempi(q.V).siede, parte: g.parte, ferma: g.corsa ? g.ferma : 0, occupata: o.uscito === undefined && ((this.G.fase === 'furto' && this.G.q === q && o.lato === q.lato) || g.chi.some((x) => x !== o && x.lato === o.lato && x.uscito !== undefined && g.t - x.uscito < 2)) }) : { fase: 'siede', u: 0 }, u = e.fase === 'siede' ? 0 : Math.min(e.u, USCITA); o.uq = u
        if (e.fase === 'fuori') { q.porte[o.posto] = scendeDa(USCITA, C.M, o.dietro).porta; this.fuori(g, o, p); return } if (e.fase === 'scende' && !o.detto) { o.detto = true; this.parla(g, i, o.fa) } if (q && g.parte !== null && e.fase === 'siede' && (o.urla = (o.urla ?? 1) - dt) < 0) { o.urla = 7; this.parla(g, i, 'resta') }
        const S = scendeDa(u, C.M, o.dietro); if (q && e.fase === 'scende') q.vera.porta(o.posto, S.porta); b = specchio(S, o.lato); if (q) viso = { stupore: 0.9, bocca: 0.2 + 0.2 * Math.sin(g.t * 7 + i), broncio: 0.5 }; if (u < 0.2) b.guarda = q && !q.V.vuota ? [C.M.siede.o, 1.1, C.M.siede.z] : undefined
      }
      o.b = b; const P = c.posa, k = o.capo ? stretto(C.M) * (q ? 1 - liscio(0.2, 0.9, q.s?.t ?? 9) : 1) : 0; if (k) b.p[0] -= 0.045 * k; { const w = o.posto.length > 1 || o.esce !== undefined || o.risale !== undefined ? 0 : o.capo ? (q ? 1 - liscio(0.2, 0.9, q.s?.t ?? 9) : 1) : 1 - liscio(0, 0.5, o.uq ?? 0); if (w) { const m = o.accomoda ??= comodo(P, C.M, o.posto); b.p[1] += m.y * w; b.p[2] += m.z * w; b.lean += m.lean * w } } /* seduto come lo si vedeva passare: gente-ferma.js */ vesti(P, b, nel, { viso, stretto: k, volante: o.capo ? C.M.volante : null }); if (o.foto) { const k = 1 - liscio(0, 0.4, o.fotoT += dt); if (k > 0) Riparte.verso(P, o.foto, k); else o.foto = null } c.x = P.x; c.z = P.z; c.y = P.y; c.giro = P.giro; c.vx = c.vz = 0; c.quadro = (h, riga) => { if (riga >= 0) P.scrivi(riga) }
    })
    this.scosta(g, dt)
    if (q && !dentro) { const l = Math.hypot(g.palco.matrix.elements[12] - d.x, g.palco.matrix.elements[14] - d.z); if (l > 170) this.togli(g) } else if (q && g.corsa) { const l = P1.setFromMatrixPosition(g.palco.matrixWorld).distanceTo(q.vera.g.position); if (l > 55) this.riancora(g, q) }
  }
  /** Chi è fuori non passa attraverso gli altri: ci si fa da parte, e chi è a terra ha più posto. Sull'asfalto il corpo non affonda come nella neve. */
  scosta(g, dt) {
    const L = g.gruppo.gente.filter((p, i) => g.chi[i]?.stato === 'fuori' && p.rif.stato !== 'via'), k = Math.min(1, dt * 7)
    for (const p of L) { const c = p.corpo, su = p.fis?.su, vuole = p.rif.stato === 'giu' && this.duro_(g, c) ? DURO * (su ? Math.max(0, 1 - su / 1.6) : 1) : 0; if (vuole && !c.rialzata) { const era = c.suolo; c.rialzata = { h: 0 }; c.suolo = (x, z) => era(x, z) + c.rialzata.h } if (c.rialzata) c.rialzata.h += (vuole - c.rialzata.h) * Math.min(1, dt * 12) }
    for (const p of L) if (p.fis?.su && g.C?.M) { const c = p.corpo, l = Math.sign(c.x) || 1, X = g.C.M.X + 0.14; let e = 0; for (const o of TOCCA) { c.posa.punto(P2, o); if (Math.abs(P2.z) < g.C.posa.modello.lungo / 2) e = Math.max(e, X - P2.x * l) } if (e > 0) c.x += l * Math.min(e, dt * 0.35) } // mani e piedi di chi si rialza restano fuori dalla lamiera
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
      const a = L[i], b = L[j], A = a.corpo, B = b.corpo, ga = a.rif.stato === 'giu', gb = b.rif.stato === 'giu', min = ga || gb ? 0.92 : 0.66; if (ga && gb) continue; let x = B.x - A.x, z = B.z - A.z; const l = Math.hypot(x, z); if (l >= min) continue
      if (l < 0.02) { x = Math.cos(i + j * 2); z = Math.sin(i + j * 2) } else { x /= l; z /= l } const s = (min - l) * k; A.x -= x * s * (ga ? 0 : gb ? 1 : 0.5); A.z -= z * s * (ga ? 0 : gb ? 1 : 0.5); B.x += x * s * (gb ? 0 : ga ? 1 : 0.5); B.z += z * s * (gb ? 0 : ga ? 1 : 0.5) }
  }
  duro_(g, c) { P2.set(c.x, 0, c.z).applyMatrix4(g.palco.matrixWorld); return this.duro(P2.x, P2.z) }
  /** Tutti seduti e l'auto cammina: il loro punto d'appoggio viaggia con l'auto, se no corpi e cappelli restano indietro di un fotogramma. Appena uno è a terra sta fermo, perché lui vive lì. */
  viaggia(g, q) { if (g.auto !== q || !g.chi.every((o) => o.stato === 'siede' && o.uscito === undefined && !(o.risale > -0.7))) return false; g.palco.matrix.copy(q.vera.g.matrixWorld); g.palco.updateMatrixWorld(true); return true }
  quanto(g, c, q) { P2.set(c.x, 0, c.z).applyMatrix4(g.palco.matrixWorld); return Math.hypot(P2.x - q.f.x, P2.z - q.f.z) }
  vicino(g, d) { M1.copy(g.palco.matrixWorld).invert(); P1.set(d.x, (d.y ?? this.suolo(d.x, d.z)) + 1.5, d.z).applyMatrix4(M1); return Math.hypot(P1.x, P1.z) < 6 ? P1.toArray() : null }
  /** Lontano da dov'è successo: chi è rimasto a terra si perde di vista, chi è a bordo viaggia con l'auto. */
  riancora(g, q) { g.gruppo.gente.forEach((p, i) => { if (g.chi[i].stato === 'fuori') { p.rif.stato = 'via'; p.d.assente = () => true } }); g.palco.matrix.copy(q.vera.g.matrixWorld); g.palco.updateMatrixWorld(true) }
  /** Un corpo smette di seguire la scena e vive di suo. */
  fuori(g, o, p) { const c = p.corpo, P = c.posa; o.stato = 'fuori'; o.t = 0; p.rif.aBordo = false; c.x = p.d.x = P.x; c.z = p.d.z = P.z; c.giro = p.d.giro = P.giro; c.y = p.d.y = c.suolo(c.x, c.z); c.vx = c.vz = 0; P.y = c.y; delete c.quadro; libera(c, 0.45); this.P.aggiornaRif?.(p) }
  /** Chi è fuori: scappa, protesta, telefona, aiuta. */
  recita(g, o, p, dt) {
    if (o.stato !== 'fuori') return; const c = p.corpo, T = c.T, e = g.gruppo.eroe, m = p.m; o.t += dt; let fa = o.capo ? o.dopo ?? 'telefona' : o.fa; const dx = e.x - c.x, dz = e.z - c.z, l = Math.hypot(dx, dz) || 1
    const verso = (a, k = 6) => { c.giro += gira(a - c.giro) * Math.min(1, dt * k) }, vai = (x, z, v) => { const a = Math.atan2(x, z); let b = a; for (const q of [0, 0.7, -0.7, 1.4, -1.4]) { P2.set(c.x + Math.sin(a + q) * 1.1, 0, c.z + Math.cos(a + q) * 1.1).applyMatrix4(g.palco.matrixWorld); if (!this.M.paese?.urto?.(P2.x, P2.z) && !this.ingombra(P2.x, P2.z)) { b = a + q; break } } verso(b, 7); const w = c.vv = Math.min(v, (c.vv ?? 0) + dt * 4); c.vx = Math.sin(c.giro) * w; c.vz = Math.cos(c.giro) * w; c.x += c.vx * dt; c.z += c.vz * dt; c.y = c.suolo(c.x, c.z) }, fermo = () => { c.vx = c.vz = 0; c.vv = 0; c.y = c.suolo(c.x, c.z) }
    const suaAuto = g.auto; if (o.capo && fa !== 'riprende' && suaAuto && !suaAuto.ripresa && o.t > 9 && p.rif.stato !== 'giu' && Riparte.puo(this, suaAuto) && this.quanto(g, c, suaAuto) < 30) { fa = o.dopo = 'riprende'; o.rincorre = 0; o.perde = o.sua = false; o.t = 0 } // l'hai lasciata lì: torna a prendersela, qualunque cosa stesse facendo
    if (suaAuto?.ripresa && !suaAuto.autista && (o.capo || suaAuto.ripresa.chiama) && !o.perde && this.G.q !== suaAuto) { // risale, ognuno al suo posto
      if (o.risale === undefined && o.capo && !suaAuto.ripresa.chiama && suaAuto.ripresa.t > 0.4) { suaAuto.ripresa.chiama = true; if (g.chi.length > 1) this.parla(g, 0, 'sali') } if (!o.capo && !o.torna) { o.torna = true; this.parla(g, g.chi.indexOf(o), 'torna') }
      const m2 = Riparte.sale(this, g, o, p); if (m2) { if (suaAuto.ripresa.t > 20 && o.capo) { suaAuto.ripresa = null; o.perde = true; o.dopo = 'telefona'; o.t = 0; return } vai(m2.x, m2.z, m2.l > 2 ? 2.9 : m2.l > 0.8 ? 1.5 : 0.9); if (m2.l > 2) AZIONI.corre(c, p.t, m); else AZIONI.cammina(c, p.t, m) } return
    }
    if (fa === 'sgrida' && g.C.sgrida) { // è sceso a protestare: ti viene davanti, te le dice tutte e torna in macchina
      const s = g.C.sgrida; if (s.torna) { const v = Riparte.sale(this, g, o, p); if (v) { vai(v.x, v.z, v.l > 0.8 ? 1.5 : 0.9); AZIONI.cammina(c, p.t, m) } return }
      if (l > 2.1 && o.t < 9 && !s.n) { vai(dx / l, dz / l, 1.6); AZIONI.cammina(c, p.t, m); T[B.broncio] = 0.6; return } if (!s.n) { s.n = 1; s.da = o.t; this.dici(g, 0, s.testi[0]) } else if (s.n < 3 && o.t - s.da > 3.6 * s.n) { this.dici(g, 0, s.testi[s.n]); s.n++ } else if (o.t - s.da > 10.6) s.fine = true
      fermo(); verso(Math.atan2(dx, dz), 5); AZIONI.sta(c, p.t, m); c.guarda(e.x, e.y + 1.5, e.z, 0.9); const b = Math.sin(p.t * 6), a = Math.sin(p.t * 1.1 + o.seme); if (a > 0) { c.mano(0, 0.34, 1.12 + 0.07 * b, 0.34); c.palmo(0, 0.3, 0.3, 0.9, 0, 1, 0.2); c.dita(0, 0.1); c.mano(1, -0.34, 1.12 + 0.07 * b, 0.34); c.palmo(1, -0.3, 0.3, 0.9, 0, 1, 0.2); c.dita(1, 0.1) } else { c.mano(1, -0.42, 1.22 + 0.05 * b, 0.40); c.palmo(1, -0.4, 0.2, 0.9, 0, 0, 1); c.dita(1, 0.8, 0.3) } T[B.bocca] = 0.25 + 0.25 * Math.sin(p.t * 9); T[B.broncio] = 0.7; return
    }
    if (fa === 'riprende') { // rincorre la sua auto; se la raggiunge ferma batte sul vetro e tira la portiera, finché non riparti
      const q = g.auto, f = q?.f; o.rincorre = (o.rincorre ?? 0) + dt; if (!f || q.perso || o.perde || o.rincorre > 45) fa = 'telefona'; else {
        const mio = this.G.q === q, furto = mio && this.G.fase === 'furto', N = M1.copy(g.palco.matrixWorld).invert().multiply(q.vera.g.matrixWorld)
        if (mio && q.tirato) { // ti ha per la giacca: sta dietro la portiera e ti segue mentre esci
          const b = this.corpo(q), a = P2.set(Math.max(b.p[0], q.M.X + 0.2) + 0.15, 0, b.p[2] - 0.72).applyMatrix4(N).sub(P1.set(c.x, 0, c.z)), k = Math.min(1, 2.6 * dt / (Math.hypot(a.x, a.z) || 1)); c.x += a.x * k; c.z += a.z * k; c.vx = c.vz = 0; c.y = c.suolo(c.x, c.z); const w = P1.set(b.p[0], 0, b.p[2]).applyMatrix4(N); verso(Math.atan2(w.x - c.x, w.z - c.z), 10); AZIONI.sta(c, p.t, m); c.mano(0, 0.12, 1.16, 0.46); c.mano(1, -0.12, 1.20, 0.46); c.dita(0, 0.9); c.dita(1, 0.9); T[B.sx] += 8; T[B.bocca] = 0.5; T[B.broncio] = 1; T[B.sorriso] = 0; return
        }
        P2.set(C_X(q), 0, q.M.z0 + 0.12).applyMatrix4(q.vera.g.matrixWorld).applyMatrix4(M1.copy(g.palco.matrixWorld).invert()); const x = P2.x - c.x, z = P2.z - c.z, L = Math.hypot(x, z) || 1; if (L > 45) { o.perde = true; o.t = 0 } if (mio) o.sua = false
        if (!mio && (o.sua || L < 1.5)) { if (!o.sua) { o.sua = true; o.t = 0; o.rincorre = 0; o.batte = 0; o.detto2 = false } fa = 'protesta'; if (o.t > Riparte.RIPARTE.sfogo && Riparte.puo(this, q)) { q.ripresa = { t: 0 }; q.strada = undefined; this.parla(g, 0, 'ripresa') } else if (o.t > 6) { o.perde = true; o.dopo = 'telefona'; o.t = 0 } /* rotta o fuori strada: non le resta impalato accanto */ } // l'auto è vuota: le resta accanto e ce l'ha con te
        else {
        if ((o.grida = (o.grida ?? 0.6) - dt) < 0) { o.grida = 3.4; this.parla(g, g.chi.indexOf(o), 'riprende') }
        if (!furto && L > (o.batte ? 0.7 : 0.35)) { o.batte = 0; vai(x / L, z / L, L > 1.5 ? 4.4 : 2); AZIONI.corre(c, p.t, m); T[B.bocca] = 0.5; T[B.broncio] = 0.9; return }
        if (!furto) { o.batte = (o.batte ?? 0) + dt; const e = q.vera.g.matrixWorld.elements, w = P1.set(-e[0], 0, -e[2]).transformDirection(M1); fermo(); verso(Math.atan2(w.x, w.z), 9); AZIONI.sta(c, p.t, m); const b = Math.max(0, Math.sin(p.t * 11)), tira = o.batte % 4 > 2.2; if (tira && o.batte > REGOLE_AUTO.sfila && this.sfila(q)) return; c.mano(0, 0.16, 1.32, 0.30 + 0.12 * b); c.dita(0, 1); if (tira) { c.mano(1, -0.18, 0.92, 0.40 - 0.08 * b); c.dita(1, 0.85) } else { c.mano(1, -0.16, 1.32, 0.42 - 0.12 * b); c.dita(1, 1) }
          T[B.bocca] = 0.35 + 0.3 * b; T[B.broncio] = 1; T[B.sorriso] = 0; T[B.sx] += 6; if (tira && Math.abs(f.v) < 0.8) { q.porte.s = 0.05 + 0.13 * b; q.vera.porta('s', q.porte.s) } if (b > 0.95 && !o.colpo) { o.colpo = true; this.suona('metallo', 0.16, f.x, f.z) } else if (b < 0.1) o.colpo = false; return }
        fa = 'protesta' } } }
    if (fa === 'scappa' && o.t < 7) { vai(-dx / l, -dz / l, 3.3); AZIONI.corre(c, p.t, m); return } if (fa === 'scappa') { fermo(); verso(Math.atan2(dx, dz), 3); AZIONI.sta(c, p.t, m); return }
    if (fa === 'aiuta') { const a = g.gruppo.gente[0]?.corpo, x = a ? a.x - c.x : 0, z = a ? a.z - c.z : 0, q = Math.hypot(x, z); if (a && g.chi[0].stato === 'fuori' && q > 0.95 && o.t < 14) { vai(x / q, z / q, 1.6); AZIONI.cammina(c, p.t, m); return } fermo(); if (a) verso(Math.atan2(x, z)); AZIONI.sta(c, p.t, m); if (g.gruppo.gente[0]?.rif.stato === 'giu') { T[B.brx] += 22; T[B.sx] += 18; T[B.ginocchia] += 0.12; c.mano(0, 0.16, 0.95, 0.5); c.mano(1, -0.16, 0.95, 0.5); c.dita(0, 0.2); c.dita(1, 0.2) } return }
    fermo(); verso(Math.atan2(dx, dz), 5); AZIONI.sta(c, p.t, m); if (l < 25) c.guarda(e.x, e.y + 1.5, e.z, 0.9)
    if (fa === 'telefona' && o.t > 1) { c.mano(1, -0.11, 1.60, 0.07); c.palmo(1, 0.05, 0.9, 0.35, 0.95, 0, -0.1); c.dita(1, 0.55, 0.4); T[B.bocca] = Math.max(0, 0.3 * Math.sin(p.t * 9)); if (o.t > 4 && !o.chiamato) { o.chiamato = true; this.parla(g, g.chi.indexOf(o), 'telefona'); this.S?.R?.extra?.azione?.carabinieri?.chiamata?.([this.d.x, this.d.z]) } }
    else if (fa === 'protesta' && o.t < 16) { const b = Math.sin(p.t * 7.5), a = Math.sin(p.t * 1.3 + o.seme); c.mano(1, -0.30, 1.52 + 0.10 * b, 0.36); c.palmo(1, 0.1, 0.9, 0.35, 0.2, 0, 1); c.dita(1, a > 0 ? 0.85 : 0.1, 0.4); if (a < -0.2) { c.mano(0, 0.32, 1.30 + 0.06 * b, 0.34); c.palmo(0, 0.2, 0.5, 0.8, 0, 1, 0.2); c.dita(0, 0.1) } T[B.bocca] = 0.3 + 0.3 * b; T[B.broncio] = 0.9; T[B.sorriso] = 0; T[B.sx] += 5; if (o.t > 1.5 && !o.detto2) { o.detto2 = true; this.parla(g, g.chi.indexOf(o), 'protesta') } }
    if (l < 5 && o.t > 25 && !o.visto) { o.visto = true; this.parla(g, g.chi.indexOf(o), 'ancora') }
  }

  // ───────── Quello che si vede
  /** L'auto dov'è la sua fisica; nel primo mezzo secondo si sfuma dalla quota della strada a quella delle ruote. */
  poggia(q) { const V = q.vera; V.segui(q.f); if (q.quote?.k > 0) { const k = q.quote.k, w = k * k * (3 - 2 * k); V.g.position.lerp(q.quote.p, w); V.g.quaternion.slerp(q.quote.q, w) } V.g.updateMatrixWorld(true) }
  scena(sc, dt, posaIdeale) {
    const G = this.G, q = G.q, f = q.f, tu = sc.tu; G.sc = sc; tu.chi = sc.d; sc.saliva = false; sc.trAp.ult = null; const guida = G.fase === 'guida'; q.vera.luci = q.luci; if (guida || G.fase === 'scende') { this.poggia(q); this.porte(q, dt) } if (guida && q.g && q.g.gruppo.pronto && this.viaggia(q.g, q)) for (const p of q.g.gruppo.gente) if (p.vista && p.cose.length) this.P.posaCose?.(p, 0)
    q.vera.g.updateMatrixWorld(true); const W = M2.multiplyMatrices(guida ? q.vera.telaio.matrixWorld : q.vera.g.matrixWorld, GIRA).clone(), giraV = guida ? -f.volante * 1.15 : 0
    const b = guida ? this.alVolante(q, giraV) : this.corpo(q), C = fotogrammaAuto(Object.assign(b, { stretto: guida ? 1 : q.s && q.Ts ? liscio(q.Ts.siede - 0.35, q.Ts.siede, q.s.t) : 0 })); if (q.daDove) { const D = q.daDove; D.foto ??= daPiedi(D.F, tu, W); D.t += dt; const k = 1 - liscio(0, 0.4, D.t); if (k > 0) sfuma(C, D.foto, k); else q.daDove = null }
    const tien = guida ? 1 : q.V && G.fase === 'furto' ? liscio(q.Ts.chiude + 0.1, q.Ts.tutto, q.s?.t ?? 0) : 0, p = { ...posaIdeale(0), rotta: 0, spigolo: 0, tempo: sc.t, vento: 0, sparisce: [1, 1], scalzo: 1, mani: b.mani.map((m) => (m.k > 0.5 && m.dove ? 'pugno' : 'sciolta')), caduto: C }; if (tu.dita?.pronte && tien > 0.02) { const g = q.guida ??= new Guida(q.M.volante, { fianco: q.M.X - 0.075 }); g.passo(dt, giraV); p.tiene = (t, petto, assS, su) => g.posa(t, petto, assS, su, tien); if (tien > 0.5) p.mani = [0, 1].map((i) => g.dita(i, tu.dita.tipo)) }
    this.M.pedone?.spoglia?.(tu, true); tu.gruppo.rotation.order = 'XYZ'; tu.applica(p); W.decompose(tu.gruppo.position, tu.gruppo.quaternion, P1); tu.gruppo.updateMatrixWorld(true); tu.gruppo.visible = true; sc.posaPrima = tu.posa; if (guida) this.inquadra(sc, dt, q); else this.inquadraScena(sc, dt, q)
  }
  /** Seduto al volante: il corpo sente le curve e le frenate, i piedi stanno sui pedali. */
  alVolante(q, giraV) { const M = q.M, S = M.guido, f = q.f, l = limita(f.lat * 0.9, -7, 7), a = limita(f.acc * 0.9, -7, 8), retro = f.retro && f.v < -0.3, ped = M.volante.z + 0.12, b = { p: [S.o, S.y, S.z], psi: 0, lean: S.lean - a * 0.6, fianco: l, piedi: [{ p: [S.o + 0.11, M.piano, ped], psi: 6, giu: 1, u: 0 }, { p: [S.o - 0.10, M.piano, ped + (f.frena_ ? -0.02 : 0.02)], psi: -4, giu: 1, u: 0 }], mani: [1, -1].map((w) => ({ p: corona(M.volante, w * 74 * R, giraV), k: 1, dove: 'volante' })), guarda: [S.o - f.volante * 2.2, S.y + 0.72, S.z + (retro ? -4 : 5)] }; b.B = busto(b); return b }
  inquadra(sc, dt, q) {
    const f = q.f, M = this.M, v = Math.hypot(f.vx, f.vz), va = v > 2 ? Math.atan2(f.vx, -f.vz) : f.rotta, d1 = gira(va - f.rotta), vai = Math.abs(d1) < 1.6 ? f.rotta + d1 * 0.55 : f.rotta; if (sc.salta) sc.yaw = f.rotta; sc.yaw += gira(vai - sc.yaw) * (1 - Math.exp(-dt * 3))
    const s = Math.sin(sc.yaw), c = -Math.cos(sc.yaw), k = (sc.verticale ? 1.2 : 1) * (0.8 + q.m.lungo * 0.05), die = (6.1 + 0.035 * v) * k, alt = (1.35 + q.m.alto * 0.62) * k, av = (M.altezza(f.x + s * 14, f.z + c * 14) - M.altezza(f.x, f.z)) / 14; sc.pendio = sc.salta || sc.pendio === undefined ? av : sc.pendio + (av - sc.pendio) * (1 - Math.exp(-dt * 2)); const m = limita(sc.pendio, -0.6, 0.35), px = f.x - s * die, pz = f.z - c * die, y = f.y
    const pos = V3(px, Math.max(y - die * m * 0.62 + alt, this.suolo(px, pz) + 1.2), pz), mira = V3(f.x + s * 4.5, y + 4.5 * m + 1.0, f.z + c * 4.5); sc.allarga(dt, v * 0.85); const giu = sc.molleggia(dt); sc.fissa = !!sc.d.ripresa?.(pos, mira); sc.inquadra(pos, mira, dt, 9, limita(f.lato * 0.006, -0.05, 0.05)); sc.c.position.y += giu + (0.0015 + v * 0.0003) * Math.sin(sc.t * 83); if (!sc.fissa) sc.libera?.applica(sc.c, V3(f.x, y + 1.2, f.z), (a, z) => M.altezza(a, z))
  }
  /** Durante la scena: di tre quarti dietro, dalla parte della portiera, abbastanza vicino da vedere le mani. */
  inquadraScena(sc, dt, q) {
    const m = q.vera.g.matrixWorld, M = this.M, l = q.lato, t = q.s?.t ?? 0, T = q.Ts, k = liscio(T.gira, T.tutto, t), p = P1.set(l * (q.M.X + 3.1 - 1.9 * k), 1.75 + 0.5 * k, q.M.z0 - 2.7 - 2.2 * k).applyMatrix4(m).clone(), a = P2.set(l * (q.M.X + 0.25) * (1 - k), 1.05, q.M.z0 + 0.25 + 1.5 * k).applyMatrix4(m).clone(); p.y = Math.max(p.y, this.suolo(p.x, p.z) + 1.1)
    sc.yaw = Math.atan2(a.x - p.x, p.z - a.z); sc.allarga(dt, 0); const giu = sc.molleggia(dt); sc.fissa = !!sc.d.ripresa?.(p, a); sc.inquadra(p, a, dt, 3.6, 0); sc.c.position.y += giu; if (!sc.fissa) sc.libera?.applica(sc.c, a, (x, z) => M.altezza(x, z))
  }
}
