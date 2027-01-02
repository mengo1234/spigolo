// Bomba si siede al fuoco con i Krampus: un posto libero, il tasto degli attacchi, e si sta lì con loro. Le sedute hanno un padrone: se torna, rivuole la sua.
// La camminata resta di a-piedi.js: qui si usano solo i suoi agganci (`offri`, `porta`, `sopra`, `regia`). Chi è seduto si alza appena si muove la levetta.
//   const S = new Siediti(K)   S.aggancia(pedone)   S.passo(dt, occupato)   S.su: la seduta presa o null   S.stato: 'va' | 'siede' | 'seduto' | 'alza'
import * as THREE from 'three'
const { hypot, max, min, sin, cos, atan2, PI, abs, exp } = Math, gira = (a) => atan2(sin(a), cos(a)), lim = (x, a, b) => min(b, max(a, x)), dolce = (t) => t * t * (3 - 2 * t)

/** avanti: dove si mettono i piedi, dal centro della seduta verso il fuoco; mano: da quanto lontano la si prende; largo: quanto dev'essere sgombra; torna: a quanti metri il padrone si ferma; aspetta: secondi fra due richieste. */
export const SIEDITI = { avanti: .46, mano: 1.5, largo: .8, torna: 2.3, aspetta: 7, giu: 1.15, su: .9 }

/** Il corpo da seduto sopra il fotogramma di chi è in piedi: i piedi restano dove sono, il bacino va indietro e giù. k 0-1, alto: il sedile sopra i piedi, caldo 0-1: mani verso le fiamme, t: il tempo. Gli assi sono quelli di a-piedi.js: x a destra, z indietro. */
export function posaSeduta(F, { k, alto = .44, caldo = 0, t = 0, alza = false, testa = 0, su = 0 }) {
  const w = dolce(lim(k, 0, 1)), china = (.26 - .08 * caldo + .012 * sin(t * 1.35)) + sin(PI * w) * (alza ? .50 : .38), mix = (a, b, q = w) => { for (const i of [0, 1, 2]) a[i] += (b[i] - a[i]) * q }, bx = .012 * sin(t * .43), a = [bx, alto + .105, SIEDITI.avanti - .03]
  mix(F.a, a); mix(F.su, [0, cos(china), -sin(china)], min(1, w * 2.5)); mix(F.fr, [0, -sin(china), -cos(china)], min(1, w * 2.5)); const sfrega = caldo * max(0, sin(t * .31) - .55) * 2.2
  for (const i of [0, 1]) { const l = i ? 1 : -1, v = .022 * sin(t * 9) * l * min(1, sfrega), stretto = .15 - .085 * min(1, sfrega), gin = [l * .17, alto + .17, .06], fuoco = [l * stretto, alto + .44 + v + .01 * sin(t * .9 + i), -.20 - v]
    mix(F.m[i], gin.map((q, j) => q + (fuoco[j] - q) * dolce(caldo))); mix(F.g[i], [l * .85, -.62, .30]); mix(F.gi[i], [l * .16, .6, -1]) }
  F.te = [(F.te?.[0] ?? 0) * (1 - w) + (china * 40 + su) * w, (F.te?.[1] ?? 0) * (1 - w) + testa * w]; return F
}

const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), M4 = new THREE.Matrix4()
/** Le mani aperte verso le fiamme: le dita in su e in avanti, i palmi che guardano il fuoco. Negli assi della mano di mani-addosso.js: z dal palmo al polso, x dal lato del dorso (a sinistra è girato). */
export function palmi(T, { w, alto = .44, t = 0 }) {
  for (const i of [0, 1]) { const l = i ? 1 : -1, q = T[i], onda = .05 * sin(t * .8 + i * 1.3); Z.set(l * .18, -.66 + onda, .74).normalize(); X.set(l * .10, .74, .66); X.addScaledVector(Z, -X.dot(Z)).normalize().multiplyScalar(l); Y.crossVectors(Z, X); q.q.setFromRotationMatrix(M4.makeBasis(X, Y, Z)); q.p.set(l * (.135 + .01 * sin(t * .7)), alto + .47 + .012 * sin(t * .9 + i), -.19); q.polo.set(l * .6, -.8, .25); q.k = w } return T
}

export class Siediti {
  /** K: il Krampus di krampus.js. terra(x, z): la quota di dove si sta. */
  constructor(K, { terra = () => 0 } = {}) { Object.assign(this, { K, terra, P: null, su: null, stato: null, k: 0, t: 0, caldo: 0, vuole: 0, poi: 4, voglia: 0, chiesto: 0, prossimo: 0, da: 0 }); let n = 977; this.caso = K.caso === Math.random ? Math.random : () => (n = (n * 1664525 + 1013904223) >>> 0) / 4294967296 }
  get B() { return this.K.banda }
  /** Il punto dei piedi davanti a una seduta, girati verso il fuoco. */
  piedi(s) { return { x: s.x + SIEDITI.avanti * sin(s.giro), z: s.z - SIEDITI.avanti * cos(s.giro), rotta: s.giro } }
  /** Nessuno ci sta sopra e nessuno ci sta andando. */
  libera(s) { return !this.K.L.some((k) => !k.nascosto && !k.capanna && hypot(k.x - s.x, k.z - s.z) < SIEDITI.largo || k.sta === s && k.stato !== 'scia' || (k.meta === s || k.strada?.includes(s)) && hypot(k.x - s.x, k.z - s.z) < 6) }
  /** La seduta libera più a portata di mano. Da dietro no: ci si girerebbe attraverso il ceppo. */
  cerca(x, z) {
    let m = null, v = 9; for (const s of this.B.P.fuoco) { if (s.piedi) continue; const q = this.piedi(s), l = hypot(q.x - x, q.z - z); if (l > SIEDITI.mano || l >= v) continue; const av = (x - s.x) * sin(s.giro) - (z - s.z) * cos(s.giro); if (av < .05 && l > .3 || !this.libera(s)) continue; m = s; v = l } return m
  }
  puo() { const P = this.P, d = P?.d; return !!P?.attivo && !P.nuoto && !P.modo && !P.volo && !d.caduta && !d.scena && !this.K.lite.accesa && !this.K.con }
  offre(x, z) {
    if (this.su) return { x, z, r: 9, prima: 99, figura: 'freccia', nome: 'Alzati', fai: () => this.alzati() }; if (!this.puo() || this.K.lite.freddo > 0) return null
    const s = this.cerca(x, z); if (!s) return null; const q = this.piedi(s); return { x: q.x, z: q.z, r: SIEDITI.mano + .1, nome: 'Siediti', figura: 'persona', fai: () => this.siediti(s) }
  }
  siediti(s) { if (!this.puo() || !this.libera(s)) return false; const q = this.piedi(s); this.su = s; this.stato = 'va'; this.volta = true; this.k = 0; this.voglia = 0; this.P.porta = this.meta = { ...q, fine: () => { if (this.su !== s) return; this.meta = null; this.stato = 'siede'; this.qui = q } }; return true }
  alzati() { if (this.stato === 'va') return this.via(); if (this.su && this.stato !== 'alza') { this.stato = 'alza'; this.voglia = 0 } }
  /** Subito, senza gesti: una caduta, gli sci, il mondo che cambia. */
  via() { if (this.meta && this.P?.porta === this.meta) this.P.porta = null; this.su = this.stato = this.meta = this.qui = null; this.volta = false; this.giroV = 0; this.k = 0; this.caldo = 0; this.da = 0; this.chiesto = 0 }
  /** Una volta per ogni pedone. */
  aggancia(P) {
    if (!P || P === this.P) return; if (this.su) this.via(); this.P = P; const io = this, passo = P.passo.bind(P), sopra = P.sopra, regia = P.regia
    P.passo = (m, dt) => { if (io.P !== P || !io.qui) return passo(m, dt); const r = passo(io.leva(m, dt), dt); io.tieni(); return r }
    P.sopra = Object.assign((F, p, dt) => { if (io.P === P && io.k > 0 && !P.d.caduta) io.posa(F); sopra?.call(P, F, p, dt) }, sopra)
    P.regia = (pos, mira, dt) => { regia?.call(P, pos, mira, dt); if (io.P === P && io.k > 0) { const g = .36 * dolce(io.k); pos.y -= g; mira.y -= g * 1.15 } }
    this.mani = [0, 1].map(() => ({ k: 0, p: new THREE.Vector3(), q: new THREE.Quaternion(), polo: new THREE.Vector3(), presa: 'sciolta' }))
    P.offri((x, z) => (io.P === P ? io.offre(x, z) : null))
  }
  /** Da seduti la levetta non fa camminare: se insiste ci si alza. */
  leva(m, dt) {
    const L = m?.passo, q = hypot(L?.x ?? 0, L?.y ?? 0); if (this.stato === 'seduto' || this.stato === 'siede') { if (L?.salto || q > .5 && (this.voglia += dt) > .2) this.alzati(); else if (q <= .5) this.voglia = 0 } return { ...m, passo: { x: 0, y: 0, corri: false, salto: false } }
  }
  /** Le mani passano da chi veste il corpo, dopo armi e guanti: se tengono già qualcosa restano lì. */
  veste() {
    const d = this.P.d, io = this; if (d.vesti?.siediti) return; const prima = d.vesti; d.vesti = Object.assign((p) => { prima?.call(d, p); const w = dolce(lim(io.caldo, 0, 1)) * dolce(io.k); if (!io.su || io.P?.d !== d || w < .01 || d.caduta || p.tiene) return; p.tiene = () => palmi(io.mani, { w, alto: io.alto(), t: io.t }) }, prima, { siediti: true })
  }
  /** I piedi non si spostano, qualunque cosa spinga. */
  tieni() { const d = this.P.d, q = this.qui; if (!q || d.caduta) return; d.x = q.x; d.z = q.z; d.rotta = q.rotta; d.v = 0; this.P.vx = this.P.vz = 0 }
  /** Mentre ci si siede la camera viene alle spalle, così si vedono il fuoco e chi c'è attorno. Se la muovi tu, comandi tu. */
  occhi(dt, P) { if (!this.volta) return; if (P.quiete < dt * 1.5) { this.volta = false; return } const e = gira(this.su.giro + .22 - P.yaw); if (this.stato === 'alza' || abs(e) < .02) { this.volta = false; return } const v = lim(e * 2.6, -2.1, 2.1); this.giroV = (this.giroV ?? 0) + (v - (this.giroV ?? 0)) * (1 - exp(-dt * 5)); P.yaw += this.giroV * dt }
  /** Il sedile sopra i piedi. */
  alto() { const d = this.P.d, s = this.su; return lim((s.alto ?? .44) + this.terra(s.x, s.z) - this.terra(d.x, d.z), .25, .62) + (d.affondo ?? 0) }
  posa(F) { const P = this.P, d = P.d; if (!this.su) return; posaSeduta(F, { k: this.k, alto: this.alto(), caldo: this.caldo, t: this.t, alza: this.stato === 'alza', testa: lim(gira(P.yaw - d.rotta) * 43, -62, 62), su: (P.alza ?? 0) * 25 }) }
  passo(dt, occupato = false) {
    if (!(dt > 0)) return; this.t += dt; const P = this.P; if (!this.su) { this.k = 0; return } const d = P.d
    if (!P.attivo || P.nuoto || P.modo || d.caduta || P.volo) return this.via(); this.occhi(dt, P); if (this.stato === 'va') { if (P.porta !== this.meta) { if (!this.qui) this.via() } return }
    if (hypot(d.x - this.qui.x, d.z - this.qui.z) > 1.2) return this.via() // l'hanno portato altrove
    if (this.stato === 'siede') { this.k = min(1, this.k + dt / SIEDITI.giu); if (this.k >= 1) { this.stato = 'seduto'; this.da = 0; this.K.manda('seduto', { id: 'bomba', x: this.su.x, z: this.su.z }, {}) } } else if (this.stato === 'alza') { this.k = max(0, this.k - dt / SIEDITI.su); if (!this.k) return this.via() }
    this.veste(); if (this.stato !== 'seduto') { this.caldo *= exp(-dt * 5); return } this.da += dt; if ((this.poi -= dt) < 0) { this.vuole = this.vuole ? 0 : 1; this.poi = this.vuole ? 5 + 9 * this.caso() : 3 + 6 * this.caso() } this.caldo += (this.vuole - this.caldo) * (1 - exp(-dt * 1.8))
    if (this.K.falo) this.K.falo.invitato = true; if (!occupato) { this.saluto(); this.padrone(dt) }
  }
  /** Chi ti è seduto accanto se ne accorge: un cenno, una volta sola. */
  saluto() { if (this.detto === this.su || this.da < .7) return; this.detto = this.su; const A = this.K.accorge, w = this.K.L.filter((k) => A.libero(k) && !k.meta && hypot(k.x - this.su.x, k.z - this.su.z) < 2.6).sort((a, b) => hypot(a.x - this.su.x, a.z - this.su.z) - hypot(b.x - this.su.x, b.z - this.su.z))[0]; if (w) { w.nota.att = max(w.nota.att, .7); w.nota.su = true; w.nota.guarda = 2; A.fa(w, this.K.b(w) < 1 && (w.nota.indole.duro ?? .5) > .7 ? 'annusa' : 'mento', {}, true) } }
  /** Il posto è di qualcuno. Se torna si ferma davanti a te e lo rivuole; se non ti alzi dopo due volte ci resta male e va a mangiare. Coi bambini vicini o da amico te lo lascia. */
  padrone(dt) {
    const K = this.K, B = this.B, s = this.su, k = B.L.find((k) => B.P.fuoco[k.i] === s); if (!k || k.fase || k.lite || k.nascosto || k.capanna || k.fermo) return; const va = k.meta === s || k.strada?.includes(s), l = hypot(k.x - s.x, k.z - s.z); if (!va || l > SIEDITI.torna) return
    const q = k.nota, buono = K.M.bimbi(k.x, k.z, 14) || K.b(k) >= 2; k.aspetta = max(k.aspetta ?? 0, .25); k.v = 0; k.gira = atan2(s.x - k.x, -(s.z - k.z)); B.volta(k, k.gira, dt); q.att = max(q.att, .8); q.su = true; q.guarda = max(q.guarda, .5)
    if (this.t < this.prossimo || abs(gira(k.gira - k.rotta)) > .6) return; if (buono || this.chiesto >= 2) { K.accorge.fa(k, buono ? 'mento' : 'braccia', {}, true); if (!buono) K.lite.offende(k, .25); this.chiesto = 0; this.prossimo = this.t + 3; k.meta = null; k.strada = []; k.aspetta = 0; B.comincia(k, 'mangia'); K.manda('postoPerso', k, { buono }); return }
    this.chiesto++; this.prossimo = this.t + SIEDITI.aspetta * (.8 + .5 * this.caso()); K.accorge.fa(k, 'via', { lato: 1 }, true); K.manda('postoMio', k, { volta: this.chiesto })
  }
}
