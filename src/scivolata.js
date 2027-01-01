// Scivolata in corsa e tuffo a terra, col comando di chi si abbassa («china», src/a-terra.js).
// Di corsa: premuto si scivola sulla neve e ci si rialza se si corre ancora, accovacciati se no, sdraiati se lo si tiene; in aria ci si butta a pancia in giù.
// Non c'è una durata: si va finché la neve, il pendio o un muro lo permettono. Prova: node prove/scivolata.mjs
import { limita } from './corpo.js'
import { GRANELLO, NUVOLA } from './spruzzi.js'

const liscio = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }, tra = (a, b, k) => a + (b - a) * k, giro = (a) => Math.atan2(Math.sin(a), Math.cos(a))
const mescola = (a, b, k) => { for (let i = 0; i < b.length; i++) a[i] = tra(a[i] ?? 0, b[i], k); return a }
export const CORRE = 2.7, FINE = 1.35 // m/s: da quanto si scivola, e quando ci si raccoglie
/** Quanto frena il fondo, in m/s²: neve battuta, fresca, ghiaccio, pavimento. */
export const frena = (d, duro) => duro && duro !== 'ghiaccio' ? 6.2 : tra(tra(2.7, .7, d.gelo ?? 0), 7.5, limita((d.fresca ?? 0) * .6 + (d.affondo ?? 0) * 1.6, 0, 1))

/** Gamba sinistra tesa davanti, la destra piegata sotto, busto indietro, una mano nella neve. Come GINOCCHIO in a-terra.js. */
export const GIU = { a: [.07, .255, .16], su: [.17, .86, .48], fr: [-.12, .47, -.87], p: [[-.13, .135, -.64], [.0, .115, -.17]], sc: [[-.1, .62, -.78], [-.80, .10, -.58]], gi: [[-.25, 1, -.1], [1, .35, -.55]], m: [[-.36, .74, -.14], [.50, .19, .44]], g: [[-.9, -.45, .3], [.75, .1, .65]], te: [-22, 0, 0] }
/** In volo verso terra: lungo disteso, le mani avanti. */
export const TUFFO = { su: [0, .12, -.993], fr: [0, -.993, -.12], p: [[-.15, .05, .95], [.17, -.03, .92]], sc: [[-.25, -.75, .6], [.25, -.75, .6]], gi: [[-.3, -1, .1], [.3, -1, .1]], m: [[-.2, -.10, -.86], [.22, -.12, -.84]], g: [[-1, -.2, .1], [1, -.2, .1]], te: [62, 0, 0] }

export class Scivolata {
  constructor(postura) { this.B = postura; this.k = 0; this.via = null; this.aria = 0; this.riposo = 0; this.fatte = 0 }
  /** Il comando si abbassa adesso. Torna vero se se ne occupa lei. */
  premi() {
    const P = this.B.d.piedi, d = this.B.d; if (!P || d.caduta || d.mezzo || d.scena || P.nuoto || P.modo || P.porta || P.semplice?.()) return false
    const v = Math.hypot(P.vx, P.vz)
    if (P.volo) { if (this.tuffo || v < 1.6) return false; this.tuffo = { t: 0 }; this.B.fatto = true; if (P.vy < 1.3) P.vy += .7; return true }
    if (this.via || this.riposo > 0 || v < CORRE || this.B.vuole || !this.B.puo()) return false
    const rotta = Math.atan2(P.vx, -P.vz); if (Math.abs(giro(rotta - d.rotta)) > .7) return false // di lato o all'indietro no
    // la spinta dell'ultimo passo vale solo se si veniva di corsa piena
    this.via = { t: 0, v: Math.min(Math.max(v, v * 1.08 + .25), 7), rotta, lato: (P.passi?.fase ?? 0) < .5 ? 1 : -1, x: d.x, z: d.z, segno: null }; this.B.vuole = 1; this.B.fatto = true; this.fatte++; return true
  }
  /** Dopo che a-piedi.js ha fatto i conti della velocità: qui la cambia chi scivola. */
  muovi(P, L, dt, pende) {
    const d = P.d, S = this.via; this.riposo = Math.max(0, this.riposo - dt)
    if (this.tuffo) this.tuffo.t += dt
    if (!S) return
    S.t += dt; const reale = Math.hypot(d.x - S.x, d.z - S.z) / Math.max(dt, 1e-3); S.x = d.x; S.z = d.z
    if (S.t > .1 && reale < S.v * .4) S.v = Math.min(S.v, reale + .2) // contro qualcosa: ci si ferma lì, non si spinge
    S.v += (-frena(d, P.suolo) - 9.8 * .8 * pende(S.rotta)) * dt; S.v = Math.min(S.v, 9.5)
    if (L && Math.hypot(L.x ?? 0, L.y ?? 0) > .3) S.rotta += limita(giro(P.yaw + Math.atan2(L.x, L.y) - S.rotta), -1, 1) * .55 * dt
    if (P.volo || d.caduta || S.v < FINE || L?.salto || !this.B.vuole /* il salto rimette in piedi: a-terra.js */ || P.porta) { this.fine(P, !!L?.salto || !this.B.vuole || !this.B.premuto && !!L?.corri && (L.y ?? 0) > .3 /* chi corre ancora si rialza correndo */); return }
    P.vx = Math.sin(S.rotta) * S.v; P.vz = -Math.cos(S.rotta) * S.v; d.rotta += giro(S.rotta - d.rotta) * Math.min(1, dt * 10); P.w = P.manca = 0
  }
  fine(P, salta = false) {
    this.via = null; this.riposo = .35; const B = this.B; P.passi?.metti(P.stato())
    if (salta || P.volo || P.d.caduta) B.vuole = 0; else if (B.premuto) B.vai(2); else B.vuole = 1
  }
  /** Appena si tocca terra: chi si era buttato è già disteso. */
  atterra(P) {
    if (!this.tuffo) return false; this.tuffo = null; const B = this.B, v = Math.hypot(P.vx, P.vz); B.q = 1.72; B.vuole = 2; if (!B.posto()) { B.vuole = 1; B.q = 1 }
    P.vx *= .45; P.vz *= .45; this.colpo = Math.min(1, v / 4); this.scia = .5; return true
  }
  /** Sopra tutte le altre pose. mira 0..1: le braccia le tiene l'arma. */
  posa(F, dt, mira = 0) {
    this.k = limita(this.k + (this.via ? dt / .24 : -dt / .36), 0, 1); this.aria = limita(this.aria + (this.tuffo ? dt / .3 : -dt / .2), 0, 1); const k = liscio(0, 1, this.k), a = liscio(0, 1, this.aria); if (this.via) this.era = this.via
    if (k > 0) {
      const S = this.era, K = GIU, sx = S.lato < 0, scossa = Math.sin(S.t * 41) * .006 * Math.min(1, S.v / 4), o = (v) => sx ? [-v[0], v[1], v[2]] : v, q = (i) => sx ? 1 - i : i, su = Math.sin(Math.PI * this.k) * .05, piano = 1 - liscio(1.4, 4.5, S.v), vaga = (w, n) => Math.sin(S.t * w + n) * (.35 + .65 * liscio(1, 4, S.v)) // più si rallenta più il busto torna su; il braccio libero tiene l'equilibrio
      F.fissi = null; mescola(F.a, [o(K.a)[0], K.a[1] + scossa + su, K.a[2]], k); mescola(F.su, o([K.su[0] + .035 * vaga(7.3, 1), K.su[1] + .1 * piano, K.su[2] - .2 * piano]), k); mescola(F.fr, o(K.fr), k); mescola(F.te, K.te, k)
      for (const i of [0, 1]) { const j = q(i), m = k * (1 - mira); mescola(F.p[i], [o(K.p[j])[0], K.p[j][1] + (j ? 0 : scossa * 2), K.p[j][2]], k); mescola(F.sc[i], o(K.sc[j]), k); mescola(F.gi[i], o(K.gi[j]), k); mescola(F.m[i], o(j ? [K.m[j][0], K.m[j][1] + .02 * vaga(19, 0), K.m[j][2] - .08 * piano] : [K.m[j][0] - .04 * vaga(7.3, 0), K.m[j][1] + .07 * vaga(6.1, 2), K.m[j][2] + .05 * vaga(5.2, 1)]), m); mescola(F.g[i], o(K.g[j]), m) }
    }
    if (a > 0) {
      const K = TUFFO, y = tra(F.a[1], .44, a); F.fissi = null; mescola(F.a, [0, y, .12], a); mescola(F.su, K.su, a); mescola(F.fr, K.fr, a); mescola(F.te, K.te, a)
      for (const i of [0, 1]) { const m = a * (1 - mira); mescola(F.p[i], [K.p[i][0], y + K.p[i][1], K.p[i][2]], a); mescola(F.sc[i], K.sc[i], a); mescola(F.gi[i], K.gi[i], a); mescola(F.m[i], [K.m[i][0], y + K.m[i][1], K.m[i][2]], m); mescola(F.g[i], K.g[i], m) }
    }
    return F
  }
  /** Neve che si alza e solco che resta. */
  neve(P, fx, dt) {
    const d = P.d, S = this.via, duro = P.suolo && P.suolo !== 'ghiaccio', sp = fx?.sp, c = this.colpo ?? 0; this.scia = Math.max(0, (this.scia ?? 0) - dt); this.colpo = 0; if (duro || (!S && !c && !(this.scia > 0))) return
    const v = S ? S.v : Math.hypot(P.vx, P.vz), r = S ? S.rotta : d.rotta, sx = Math.sin(r), sz = -Math.cos(r), y = P.neve(d.x, d.z), caso = (a) => (Math.random() * 2 - 1) * a, f = 1 - .8 * (d.gelo ?? 0)
    this.resto = (this.resto ?? 0) + dt * 60 * f * Math.min(1, v / 4) * (1 + (d.fresca ?? 0)) + c * 26
    for (; this.resto > 1; this.resto--) { const q = .1 + Math.random() * .6, l = caso(.16); sp?.lancia(d.x + sx * q - sz * l, y + .05, d.z + sz * q + sx * l, sx * v * .55 - sz * l * 6 + caso(.4), .5 + Math.random() * (.5 + .22 * v), sz * v * .55 + sx * l * 6 + caso(.4), .008 + Math.random() * .014, GRANELLO, y - .05) }
    if (Math.random() < dt * 14 * f || c > .3) sp?.lancia(d.x + sx * .5, y + .1, d.z + sz * .5, sx * v * .4, .5, sz * v * .4, .16 + .1 * (d.fresca ?? 0), NUVOLA, y - .05, .5)
    if (!S || !fx.impronta?.premi) return; const e = S.segno ??= { x: d.x, z: d.z }; if (Math.hypot(d.x - e.x, d.z - e.z) < .22) return
    const h = P.neve(e.x, e.z), fondo = .03 + .5 * (d.affondo ?? 0); fx.impronta.premi(e.x, h + .05, e.z, d.x, y + .05, d.z, .15, fondo * f, fondo + .02); fx.impronta.premi(e.x + sx * .6 + sz * .13, h + .05, e.z + sz * .6 - sx * .13, d.x + sx * .6 + sz * .13, y + .05, d.z + sz * .6 - sx * .13, .05, fondo * f, fondo + .02); fx.impronta.aggiorna?.(); S.segno = { x: d.x, z: d.z }; this.solchi = (this.solchi ?? 0) + 1
  }
}
