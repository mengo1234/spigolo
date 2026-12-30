// Quando nevica la gente dei rifugi si comporta da gente: chi ha il cappuccio se lo tira su, chi è in maglione o in dirndl si infila il giubbotto,
// chi è vicino a una porta entra. Ognuno a modo suo e quando gli viene, mai tutti insieme. Chi non si vede lo si ritrova già coperto (o già dentro):
// il gesto lo fa solo chi hai davanti. Quando smette i cappucci scendono, chi era dentro esce e torna al suo posto. La stoffa la muove cappuccio-su.js.
import { B, liscio } from './movimenti.js'
import * as THREE from 'three'
import { PorteVive } from './porta-viva.js'
import { nevica, scuoti } from './manto-gente.js'
import { copri, DISEGNO, INDICE, POSTO } from './persone-corpo.js'
import { orlo } from './cappuccio-su.js'
import { ARIA_VIVA } from './spruzzi.js'
import { cambia } from './panico-piedi.js'
import { faiPosto, lascia, lasciaPanca } from './lascia-panca.js'

export const DURA = { cappuccio: 2.3, giubbotto: 3.1, giu: 2.0, scrolla: 1.7 } // secondi dei gesti
const TINTE = [[0x1d4a7a, 0x15304f], [0x7a1f24, 0x2a1418], [0x2c4a34, 0x1c2c22], [0x23262c, 0x23262c], [0xa8651c, 0x3a2a1c], [0x4a5866, 0x2a3038], [0x5a2f52, 0x2a1a2a], [0xb9b2a2, 0x3a3f49]]
const SENZA = ['montanaro', 'nonno', 'nonna', 'tirolese', 'dirndl', 'cameriere', 'cameriera', 'dj', 'bagnante', 'bagnina']
const FERMI = ['sta', 'parla', 'beve', 'fuma', 'balla', 'siede', 'selfie', 'scalda', 'brinda', 'cammina'] // con questi il gesto ci sta
const lerp = (a, b, k) => a + (b - a) * k, caso = (n) => { let h = Math.imul(Math.floor(n * 64) ^ 0x9e3779b9, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return (h >>> 0) / 4294967296 }

// Il copione del DJ guida solo le mani al banco. Con la neve continua
// a vestirsi sul palco come prima, senza abbandonare il posto.
const copioneFisso = d => d.recita && d.fa !== 'dj'
/** Chi gira per il paese segue un copione, ma il cappuccio se lo tira su lo stesso: quando ha le mani libere e non è in mezzo a una scenetta. */
const delPaese = (p) => p.gruppo.nome === 'paese', disturba = (p) => !!p.m.storia || p.saluta > 0

/** Aggiunge al vestiario il giubbotto da mettersi se nevica: finché non serve non si disegna. Da chiamare prima di tinteggiare e cucire. */
export function preparaGiubbotto(spec, seme, d = {}) {
  if (copioneFisso(d) || spec.bambino || !SENZA.includes(spec.tipo) || spec.capi.some((c) => c.n === 'cappuccio')) return spec
  const [a, b] = TINTE[seme * 5 % TINTE.length], G = POSTO.giaccone, C = POSTO.cappuccio, piuma = seme % 3 === 0
  spec.capi.push({ n: piuma ? 'piumino' : 'giacca', posto: G, disegno: piuma ? DISEGNO.trapunta : DISEGNO.liscio, gonfia: .008 }, { n: 'cappuccio', posto: C, disegno: piuma ? DISEGNO.trapunta : DISEGNO.liscio })
  for (const [s, h] of [[G, a], [G + 1, b], [G + 2, 0xe8e8e4], [G + 3, b], [G + 4, b], [C, a], [C + 1, b], [C + 2, a]]) spec.tinte.push([s, h, .7]); spec.portato = true; return spec
}

/** Le mani seguono il busto, non la stanza: chi è seduto o chinato ha la testa più in basso. Porta il bersaglio di adesso della mano i nel sistema del busto, senza che si muova. */
const Q3 = [0, 0, 0]
function sulBusto(c, i) {
  const T = c.T, o = i ? B.R : B.L, m = T[i ? B.mR : B.mL], P = c.posa, s = INDICE.Spine2 * 3, w = INDICE.Spine2 * 4, r = P.r; Q3[0] = T[o]; Q3[1] = T[o + 1]; Q3[2] = T[o + 2]; if (m < .001) return Q3
  const x = (Q3[0] - P.P[s]) * m, y = (Q3[1] - P.P[s + 1]) * m, z = (Q3[2] - P.P[s + 2]) * m, a = -P.R[w], b = -P.R[w + 1], d = -P.R[w + 2], e = P.R[w + 3], tx = 2 * (b * z - d * y), ty = 2 * (d * x - a * z), tz = 2 * (a * y - b * x), n = 1 - m // la parte che già segue il busto resta com'è
  Q3[0] = r[s] + x + e * tx + b * tz - d * ty + (T[o] - r[s]) * n; Q3[1] = r[s + 1] + y + e * ty + d * tx - a * tz + (T[o + 1] - r[s + 1]) * n; Q3[2] = r[s + 2] + z + e * tz + a * ty - b * tx + (T[o + 2] - r[s + 2]) * n; return Q3
}
// Come sta la mano sinistra mentre porta l'orlo: [quando, gomito xyz, dita xyz, palmo xyz]. Dove sta lo dice la stoffa (orlo() in cappuccio-su.js): la prende da sopra la spalla, dietro al collo, passa accanto all'orecchio e lo assesta sulla fronte
const GIRO = [
  [0, .60, .10, .75, -.10, -.66, -.72, -.30, -.62, .60],
  [.38, .88, -.05, .45, -.35, .05, -.90, -.90, -.20, .30],
  [.68, .98, -.30, .30, -.62, .66, -.10, -.60, -.70, -.10],
  [.88, .85, -.52, .38, -.72, .42, .18, -.30, -.60, -.70],
  [1, .72, -.72, .34, -.62, .62, .10, -.45, -.25, -.85]]
const PALMO = .085, PRESA = [.78, .20], QUI = [0, 0, 0]
/** Un punto di riposo della testa, detto nelle misure del busto: l'orlo su va con la testa, le mani si contano dal busto. */
function dallaTesta(c, p, w) {
  if (w <= 0) return p; const P = c.posa, h = INDICE.Head, b = INDICE.Spine2, gira = (q, s, x, y, z) => { const o = q * 4, X = P.R[o] * s, Y = P.R[o + 1] * s, Z = P.R[o + 2] * s, W = P.R[o + 3], tx = 2 * (Y * z - Z * y), ty = 2 * (Z * x - X * z), tz = 2 * (X * y - Y * x); return [x + W * tx + Y * tz - Z * ty, y + W * ty + Z * tx - X * tz, z + W * tz + X * ty - Y * tx] }
  const u = gira(h, 1, p[0] - P.r[h * 3], p[1] - P.r[h * 3 + 1], p[2] - P.r[h * 3 + 2]), v = gira(b, -1, ...[0, 1, 2].map((a) => u[a] + P.P[h * 3 + a] - P.P[b * 3 + a])); for (let a = 0; a < 3; a++) p[a] += (v[a] + P.r[b * 3 + a] - p[a]) * w; return p
}
const ORLO_SU = .704, TIRA = [.26, .76], DITO = new THREE.Vector3(), SPINA = new THREE.Vector3(), TESTA = new THREE.Vector3() // a questa salita l'orlo è già sulla fronte: dopo si stende solo la tela dietro
/** Quanto è su la stoffa: la portano le dita. Fra le posizioni appena più avanti sceglie quella in cui l'orlo sta più vicino a dove le mani sono davvero; il resto della tela segue da solo. */
export function segue(c, su, f, giu, dt, libere, forma = 'guscio', testa = 0) {
  if (giu && su > ORLO_SU && f < TIRA[0] + .06) return Math.min(su, 1 - (1 - ORLO_SU) * liscio(.05, TIRA[0] + .04, f)) // mentre le mani vanno a prenderlo la tela dietro si allenta
  if (f < TIRA[0] - .02) return su; const P = c.posa, b = INDICE.Spine2 * 3, h = INDICE.Head * 3; let meglio = su, voto = 1e9
  if (giu && su > ORLO_SU) return Math.max(ORLO_SU, su - dt / .30)
  if (f > TIRA[1] + .06) return giu ? Math.max(0, su - dt / .25) : su + Math.min(1.6 * dt, Math.max(0, ORLO_SU + (1 - ORLO_SU) * liscio(TIRA[1] + .06, .97, f) - su)) // le mani sono arrivate: la tela dietro si stende piano
  for (let n = 0; n <= 7; n++) { const q = giu ? Math.max(0, su - n * .006) : Math.min(ORLO_SU, su + n * .006), w = liscio(.05, .7, q); let d = 0
    for (const i of [0, 1]) { if (!libere[i]) continue; const p = orlo(forma, q, PRESA[i], testa, QUI); P.punto(SPINA, 'Spine2', p[0] - P.r[b], p[1] - P.r[b + 1], p[2] - P.r[b + 2]); P.punto(TESTA, 'Head', p[0] - P.r[h], p[1] - P.r[h + 1], p[2] - P.r[h + 2]); P.punto(DITO, i ? 'R_Finger1' : 'L_Finger1'); d += SPINA.lerp(TESTA, w).distanceToSquared(DITO) }
    if (d < voto - 1e-7) { voto = d; meglio = q } }
  return meglio
}
/** Le mani tirano su il cappuccio: salgono davanti al petto, prendono l'orlo ai lati del collo, lo portano sopra la testa e lo assestano sulla fronte. I gomiti restano bassi e larghi. f 0..1. */
export function gestoCappuccio(c, f, libere, giu = false, forma = 'guscio', testa = 0) {
  const T = c.T, k = giu ? 1 - f : f, prende = liscio(0, .25, f), lascia = 1 - liscio(.79, 1, f), w = Math.min(prende, lascia), due = libere[0] && libere[1]
  for (const i of [0, 1]) {
    if (!libere[i]) continue; const s = i ? -1 : 1, o = i ? B.R : B.L, dopo = due ? (i === (c.seme & 1) ? .035 : 0) : 0 /* una mano parte un attimo dopo l'altra */, a = liscio(.24 + dopo, .74 + dopo, k); let j = 0; while (j < GIRO.length - 2 && a > GIRO[j + 1][0]) j++; const A = GIRO[j], Z = GIRO[j + 1], u = (a - A[0]) / (Z[0] - A[0]), q = (n) => { const p = GIRO[Math.max(0, j - 1)][n], v = GIRO[Math.min(GIRO.length - 1, j + 2)][n]; return .5 * (2 * A[n] + (Z[n] - p) * u + (2 * p - 5 * A[n] + 4 * Z[n] - v) * u * u + (3 * A[n] - p - 3 * Z[n] + v) * u * u * u) } // una curva sola, senza spigoli
    const [bx, by, bz] = sulBusto(c, i), giro = Math.sin(Math.PI * w), su = ORLO_SU * liscio(giu ? 1 - TIRA[1] : TIRA[0], giu ? 1 - TIRA[0] : TIRA[1], k), p = dallaTesta(c, orlo(forma, su, PRESA[i], testa, QUI), liscio(.05, .7, su)), l = PALMO / Math.hypot(q(4), q(5), q(6))
    c.mano(i, lerp(bx, p[0] - s * q(4) * l, w) + s * .06 * giro, lerp(by, p[1] - q(5) * l, w) + .07 * giro, lerp(bz, p[2] - q(6) * l, w) + .15 * giro /* passa davanti al petto e sopra la spalla, non dentro */, 0)
    const g = liscio(.05, .5, w); c.gomito(i, lerp(T[o + 3], s * q(1), g), lerp(T[o + 4], q(2), g), lerp(T[o + 5], q(3), g)); if (w > .02) { const e = liscio(.25, .8, w); c.palmo(i, lerp(T[o + 6], s * q(4), e), lerp(T[o + 7], q(5), e), lerp(T[o + 8], q(6), e), lerp(T[o + 9], s * q(7), e), lerp(T[o + 10], q(8), e), lerp(T[o + 11], q(9), e)) }
    const presa = liscio(.20, .28, f) * (1 - liscio(.80, .88, f)); c.dita(i, .22 + .62 * presa, .2 + .5 * presa)
  }
  const cala = Math.sin(Math.PI * liscio(.28, .86, f)); T[B.tx] += 13 * cala; T[B.sx] += 5 * cala; T[B.tz] += (c.seme & 1 ? 3 : -3) * cala; T[B.spL] += 7 * w * (libere[0] ? 1 : .3); T[B.spR] += 7 * w * (libere[1] ? 1 : .3); T[B.broncio] = Math.max(T[B.broncio], .25 * w); T[B.occhi] = Math.max(T[B.occhi], .55 * liscio(.42, .55, k) * (1 - liscio(.70, .82, k)) * w)
}
/** Il giubbotto: braccio destro nella manica, giro dietro la schiena, braccio sinistro, strattone al bavero, cerniera. f 0..1. */
export function gestoGiubbotto(c, f) {
  const T = c.T, w = liscio(0, .07, f) * (1 - liscio(.95, 1, f)), via = (i, L) => { let k = 0; while (k < L.length - 2 && f > L[k + 1][0]) k++; const a = L[k], b = L[k + 1], u = liscio(a[0], b[0], f), [x, y, z] = sulBusto(c, i); c.mano(i, lerp(x, lerp(a[1], b[1], u), w), lerp(y, lerp(a[2], b[2], u), w), lerp(z, lerp(a[3], b[3], u), w), 0) }
  via(1, [[0, -.30, 1.02, .10], [.10, -.36, 1.10, -.20], [.27, -.60, 1.16, .16], [.40, -.13, 1.36, .19], [.68, -.10, 1.37, .19], [.78, -.02, .93, .20], [.86, -.02, .92, .20], [.97, -.02, 1.40, .18], [1, -.02, 1.40, .18]])
  via(0, [[0, .20, 1.16, .20], [.12, -.08, 1.38, .17], [.30, -.10, 1.40, .15], [.46, .30, 1.02, -.24], [.66, .60, 1.14, .14], [.74, .10, 1.37, .19], [.82, .05, .90, .20], [.95, .05, .90, .20], [1, .10, .95, .18]])
  if (w > .2) { for (const i of [0, 1]) { const s = i ? -1 : 1, dietro = i ? liscio(.02, .10, f) * (1 - liscio(.14, .22, f)) : liscio(.36, .45, f) * (1 - liscio(.50, .58, f)); c.gomito(i, s * .9, -.5, lerp(.1, -.9, dietro)); c.dita(i, .7, .6) } }
  const r = liscio(.04, .20, f) * (1 - liscio(.28, .40, f)), l = liscio(.32, .48, f) * (1 - liscio(.62, .72, f)), su = Math.sin(Math.PI * liscio(.66, .78, f))
  T[B.sy] += -15 * r + 17 * l; T[B.sz] += 5 * r - 6 * l; T[B.ty] += -16 * r + 14 * l; T[B.spL] += 12 * su + 6 * l; T[B.spR] += 12 * su + 6 * r; T[B.tx] += 13 * liscio(.76, .84, f) * (1 - liscio(.93, 1, f)); T[B.ginocchia] += .02 * (r + l)
}

/** Ci si scrolla la neve di dosso: spallucce svelte, la testa che si scuote, e una mano che spazza la spalla opposta. f 0..1. */
export function gestoScrolla(c, f, libere, seme) {
  const T = c.T, w = liscio(0, .14, f) * (1 - liscio(.84, 1, f)), trema = Math.sin(f * 44) * liscio(.05, .16, f) * (1 - liscio(.42, .60, f)), i = libere[1] ? 1 : libere[0] ? 0 : -1
  T[B.ty] += 15 * trema; T[B.tz] += 5 * trema; T[B.sy] += -7 * trema; T[B.spL] += 9 * Math.abs(trema) + 5 * w; T[B.spR] += 9 * Math.abs(trema) + 5 * w; T[B.tx] += 9 * w; T[B.occhi] = Math.max(T[B.occhi], .7 * w * (1 - liscio(.5, .65, f)))
  if (i < 0) return; const s = i ? -1 : 1, o = i ? B.R : B.L, k = liscio(.40, .54, f) * (1 - liscio(.88, 1, f)), u = .5 + .5 * Math.cos(liscio(.52, .90, f) * Math.PI * 4) // due passate, dal collo alla spalla
  const [bx, by, bz] = sulBusto(c, i); c.mano(i, lerp(bx, -s * lerp(.215, .10, u), k), lerp(by, lerp(1.445, 1.535, u), k), lerp(bz, lerp(.075, .055, u), k) + .06 * Math.sin(Math.PI * k), 0); if (k > .2) { c.gomito(i, s * .5, -.6, .9); c.palmo(i, 0, -.5, -.8, -s * .8, .3, .2); c.dita(i, .15, .2) } T[B.ty] += -s * -10 * k; T[B.sy] += s * 6 * k
}
const PUNTO = new THREE.Vector3(), POSATE = ['forchetta', 'coltello', 'cucchiaio'], POSA = .26 // quanto dura posare, in parti del gesto
/** La posata appoggiata sul tavolo: `M` è la matrice in mano, `c` lo stato del cappuccio (c.posa.w quanto è posata). */
export function posataSulTavolo(M, S, alto, k) {
  const e = M.elements, w = S.w; if (!(w > 0)) { S.m = null; return }
  if (!S.m) { const l = Math.hypot(e[0], e[2]) || 1, x = e[0] / l * k, z = e[2] / l * k; S.m = [x, 0, z, 0, z, 0, -x, 0, 0, k, 0, 0, e[12], alto + .006, e[14], 1] } // distesa, nel verso in cui la teneva
  for (let i = 0; i < 15; i++) e[i] += (S.m[i] - e[i]) * w
}

export class AlRiparo {
  constructor(persone) { this.vive = new PorteVive(); this.P = persone; this.nevica = this.tira = false; this.vento = 0; this.t = 0; this.volta = 0 }
  passo(dt) {
    const n = this.P.mondo?.nevicata?.cade ?? 0; this.t += dt; nevica(n, dt); this.vive.passo(dt)
    const era = this.nevica; const C = this.P.mondo?.cielo, su = C?.fronte?.allarme(C.qui[0], C.qui[2]) ?? 0 /* si copre già quando il muro è vicino */; if (n > .30 || su > .75) this.nevica = true; else if (n < .08 && su < .1) this.nevica = false; const tirava = this.tira; const w = C?.qui && ARIA_VIVA.campo?.soffio(C.qui[0], C.qui[2], 1.4), v = w ? Math.hypot(w[0], w[2]) : 0; this.vento += (v - this.vento) * (1 - Math.exp(-dt / (v > this.vento ? 3 : 40))); /* m/s: una raffica si sente subito, e ci si scopre solo quando è calma da un pezzo */ if (this.vento > 4.2) this.tira = true; else if (this.vento < 2.2) this.tira = false; if (era !== this.nevica || !this.nevica && tirava !== this.tira) this.volta++
  }
  /** Le porte del rifugio a cui appartiene il gruppo, nel sistema del gruppo: [x, z, verso fuori x, z]. */
  porte(g) {
    if (g.porte && (g.porte.length || this.t < g.porteFra)) return g.porte; g.porteFra = this.t + 6; const L = [], w = g.G.matrixWorld.elements, V = (x, z) => { const dx = x - w[12], dz = z - w[14], l = w[0] * w[0] + w[2] * w[2]; return [(dx * w[0] + dz * w[2]) / l, (dx * w[8] + dz * w[10]) / l] }
    for (const c of this.P.mondo?.case ?? []) { if (!c.terra?.soglie || Math.hypot(c.p[0] - w[12], c.p[1] - w[14]) > 45) continue; const k = Math.cos(c.rot), s = Math.sin(c.rot)
      const ante = c.terra.soglie.filter(([x, z]) => c.terra.cardini?.some((k) => k[7] > 1.7 && k[6] < 1.6 && Math.hypot(k[0] - x, k[2] - z) < 1.1)); for (const [x, z, nx, nz] of ante.length ? ante : c.terra.soglie) { /* si entra dalle porte, non dalle vetrate */ const [a, b] = V(c.p[0] + x * k + z * s, c.p[1] - x * s + z * k), [e, f] = V(c.p[0] + (x + nx) * k + (z + nz) * s, c.p[1] - (x + nx) * s + (z + nz) * k); if (Math.hypot(a, b) < 24) L.push([a, b, e - a, f - b]) } }
    return (g.porte = L)
  }
  /** Una persona nuova nasce già come il tempo vuole. */
  nasce(p) { const s = p.spec, haC = s.capi.some((c) => c.n === 'cappuccio'); p.cop = { su: 0, gi: s.portato ? 0 : 1, haC, alza: haC && (!s.cappello || ['fascia', 'berretto'].includes(s.cappello)) && !s.casco, fa: null, f: 0, volta: -1, fra: 0 }; this.scrivi(p) }
  scrivi(p) { const c = p.cop; copri(p.riga, c.su, c.gi, (p.spec.portato ? 1 : 0) + (p.spec.cappello === 'berretto' ? .22 : 0)) }
  nascosta(p) { return !p.davanti || p.liv >= 3 || p.dist > 70 }
  /** Che cosa farà questa persona, deciso una volta per nevicata. */
  decide(p) {
    const c = p.cop, d = p.d, r = caso(p.seme * 3.7 + this.volta * 11.3), occupato = d.sul || ['dj', 'fisa', 'male', 'gioca', 'angelo', 'dorme', 'sdraio'].includes(d.fa)
    c.volta = this.volta; c.fra = 1 + 15 * caso(p.seme * 1.9 + this.volta * 5.1); c.vuole = null
    if (p.spec.bambino) return
    if (copioneFisso(d)) { if (delPaese(p) && c.alza && !p.spec.portato) { if (this.nevica || this.tira) { if (c.su < 1 && r < (this.nevica ? .75 : .5)) c.vuole = 'copre' } else if (c.su > .5) { c.vuole = 'giu'; c.fra += 4 } } return }
    if (!this.nevica && this.tira && !p.dentro) { if (r < .6 && !occupato && c.gi >= 1 && c.alza && c.su < 1) { c.vuole = 'copre'; c.fra += 6 } return } // col vento forte si copre un po' di gente, chi prima e chi dopo; al riparo non va nessuno
    if (!this.nevica) { c.vuole = p.dentro ? 'esce' : c.su > .5 ? 'giu' : null; c.fra += p.dentro ? 10 : 4; return }
    const porta = !occupato && !d.via && r < .42 && this.vicina(p); if (porta) { c.vuole = 'entra'; p.porta = porta; return }
    c.vuole = 'copre'
  }
  /** Uno dei vicini di panca può alzarsi e andare dentro anche lui? */
  puoAlzarsi(q) { const d = q.d; return !!q.cop && q.rif.stato === 'festa' && !q.allarme && !q.spec.bambino && !q.rif.bambino && !copioneFisso(d) && !d.sul && !d.via && !['dj', 'fisa', 'male', 'gioca', 'angelo', 'dorme', 'sdraio'].includes(d.fa) && !!q.corpo.siede && !!q.m.panca && !!this.vicina(q) }
  vicina(p) { let m = 20, q = null; for (const o of this.porte(p.gruppo)) { const l = Math.hypot(o[0] - p.d.x, o[1] - p.d.z); if (l < m) { m = l; q = o } } return q }
  /** Prima che il corpo si muova (persone.js, vive): decide e fa partire. Torna vero se la persona se ne va dal suo posto. */
  pensa(p, dt) {
    const c = p.cop; if (!c) return false; if (c.volta !== this.volta) { if (!this.volta) return false; this.decide(p) }
    if (!c.vuole || c.fa) return false; const via = this.nascosta(p); if (!via && copioneFisso(p.d) && disturba(p)) return false; if ((c.fra -= dt * (via ? 4 : 1)) > 0) return false
    const v = c.vuole; if (p.saluta > 0 && !via) return false
    if (v === 'entra' && !via && p.corpo.siede && p.m.panca && !lasciaPanca(this.P, p)) { // chiuso sulla panca: si alza prima chi sta in fondo, e intanto si aspetta
      const si = (c.attesa = (c.attesa ?? 0) + 1) < 60 && faiPosto(this.P, p, (q) => this.puoAlzarsi(q), (q) => { if (q.cop.vuole !== 'entra') { q.cop.vuole = 'entra'; q.cop.fra = .5 + .8 * caso(q.seme); q.porta = this.vicina(q) } }); if (si) c.fra = .5; else { c.attesa = 0; c.vuole = 'copre' } return false
    }
    if (v === 'entra') { c.vuole = null; c.attesa = 0; p.lasciate = false; if (via || !p.lascia) p.corpo.siede = 0; p.saluta = 0; p.tf = 0; if (via) { this.sparisce(p); return true } p.rif.stato = 'entra'; p.passa = 0; return true }
    if (via) { c.vuole = null; if (v === 'copre') { c.gi = 1; if (c.alza) c.su = 1 } else if (v === 'giu') { c.su = 0; if (p.spec.portato) c.gi = 0 } this.scrivi(p); return false }
    if (v === 'copre' && c.gi < 1) { if (!this.libere(p, 2) || p.d.via) { c.fra = 3; if (!p.d.via && !p.cose.some((q) => q.lato !== 'T' && q.lato !== 'Z' && !q.via)) c.vuole = null; return false } c.fa = 'giubbotto'; c.f = 0; return false }
    const posa = this.daPosare(p); if (posa === false && (v === 'giu' || c.alza && c.su < 1)) { c.fra = 2.5; return false } // mani piene e nessun tavolo: si aspetta
    c.vuole = null; c.posa = null; if (v === 'copre' && c.alza && c.su < 1) c.fa = 'cappuccio'; else if (v === 'giu') c.fa = 'giu'; else return false
    c.f = posa ? -POSA : 0; if (posa) c.posa = { q: posa, i: posa.lato === 'R' ? 1 : 0 }; return false
  }
  /** Con tutte e due le mani occupate: la posata da appoggiare sul tavolo prima del gesto, `false` se non c'è dove posare, `null` se una mano è già libera. */
  daPosare(p) {
    if (copioneFisso(p.d)) return this.libere(p, 1) ? null : false
    const m = p.cose.filter((q) => !q.via && (q.lato === 'L' || q.lato === 'R' || q.lato === 'X' && q.tipo !== 'coperta' && q.tipo !== 'boccone')); if (!m.some((q) => q.lato === 'X') && m.length < 2) return null
    const L = m.filter((q) => POSATE.includes(q.tipo)); return p.d.fa === 'siede' && L.length ? L.find((q) => (q.lato === 'R' ? 1 : 0) === (p.seme & 1)) ?? L[0] : false
  }
  /** Le mani che non reggono niente. */
  libere(p, quante = 0) { const o = [true, true]; if (copioneFisso(p.d)) { for (const q of p.cose) if (q.via) continue; else if (q.lato === 'L' || q.lato === 'R') o[q.lato === 'R' ? 1 : 0] = false; else if (q.lato === 'X' && q.tipo === 'scio') o[1] = false /* gli sci in spalla li tiene la destra */; else if (q.lato === 'X' && q.h.visto) o[0] = o[1] = false } else for (const q of p.cose) if (!q.via && (q.lato === 'L' || q.lato === 'R')) o[q.lato === 'R' ? 1 : 0] = false; else if (!q.via && q.lato === 'X') o[0] = o[1] = false; if (!FERMI.includes(p.d.fa)) return quante ? false : [false, false]; return quante ? (o[0] ? 1 : 0) + (o[1] ? 1 : 0) >= quante : o }
  /** Dopo l'azione della persona: il gesto passa sopra a quello che stava facendo con le mani. */
  gesto(p, dt) {
    const c = p.cop, O = p.corpo.posa._orli; if (!c) return; this.stacca(p, O)
    if (!c.fa && !c.vuole && O?.neve > .5 && p.dist < 45 && p.davanti && p.rif.stato === 'festa' && !p.d.recita && (c.scrolla = (c.scrolla ?? 2 + 9 * Math.random()) - dt) < 0) { c.scrolla = 14 + 26 * Math.random(); if (FERMI.includes(p.d.fa) && !(p.saluta > 0)) { c.fa = 'scrolla'; c.f = 0 } }
    if (!c.fa) return; const C = p.corpo; c.f += dt / DURA[c.fa] * (.88 + .3 * caso(p.seme * 2.3)); const g = c.f, fine = c.posa ? 1 + POSA : 1, f = Math.min(1, Math.max(0, g))
    if (c.posa) { // la mano scende accanto al piatto, lascia la posata, e alla fine torna a prenderla lì
      const i = c.posa.i, o = i ? B.R : B.L, T = C.T, w = liscio(-POSA, -.06, g) * (1 - liscio(1.06, fine, g)); T[o] = lerp(T[o], (i ? -1 : 1) * .23, w); T[o + 1] = lerp(T[o + 1], ((p.m.tavolo ?? .783) + .035) / C.k, w); T[o + 2] = lerp(T[o + 2], Math.max(.30, T[o + 2]), w); c.posa.w = liscio(-.07, .01, g) * (1 - liscio(.99, 1.07, g))
    }
    if (c.fa === 'scrolla') { gestoScrolla(C, f, this.libere(p), p.seme); if (f > .08 && f < .9) scuoti(O, dt * (f < .5 ? 1.6 : .9)) } else if (c.fa === 'giubbotto') { scuoti(O, dt * 1.2); gestoGiubbotto(C, f); c.gi = Math.max(.01, liscio(.08, .97, f) * .5 + Math.min(1, Math.max(0, (f - .08) / .89)) * .5) } else { const o = this.libere(p); if (c.posa) o[c.posa.i] = true; else if (!o[0] && !o[1]) o[p.seme & 1] = true; /* con le posate in mano ne basta una */ const stoffa = [p.spec.capi.some((q) => q.n === 'cappuccio' && q.disegno === DISEGNO.trapunta) ? 'piumino' : 'guscio', p.spec.cappello === 'berretto' ? 1 : 0]; gestoCappuccio(C, f, o, c.fa === 'giu', ...stoffa); if (c.fa === 'giu' && f > .25) scuoti(O, dt * 3.2); c.su = segue(C, c.su, f, c.fa === 'giu', dt, o, ...stoffa) }
    if (g >= fine) { const era = c.fa; c.fa = null; c.posa = null; if (era === 'scrolla') return; if (era === 'giubbotto') { c.gi = 1; if (c.alza) { c.vuole = 'copre'; c.fra = .25 } } else c.su = era === 'giu' ? 0 : 1 } this.scrivi(p)
  }
  /** La neve che si stacca cade a grumi, da dove stava: testa e spalle. */
  stacca(p, O) {
    if (!O?.persa) return; if (p.dist > 26 || !p.davanti) { O.persa = 0; return } const S = this.P.schizzi, g = p.gruppo; let n = Math.min(7, Math.floor(O.persa * 150)); if (!n) return; O.persa -= n / 150; const w = g.G.matrixWorld.elements
    while (n--) { const testa = Math.random() < .42, l = Math.random() - .5; p.corpo.posa.punto(PUNTO, testa ? 'Head' : l > 0 ? 'L_UpperArm' : 'R_UpperArm', testa ? l * .22 : 0, testa ? .16 + .05 * Math.random() : .055, testa ? -.10 + .2 * Math.random() : .06 * l); PUNTO.applyMatrix4(g.G.matrixWorld)
      S.butta(PUNTO.x, PUNTO.y, PUNTO.z, l * 1.1, .25 * Math.random(), (Math.random() - .5) * 1.0, '#f3f7fd', .0035 + .009 * Math.random() ** 2, w[13] + p.corpo.y, 1.3) }
  }
  sparisce(p) { p.dentro = true; p.corre = 0; p.rif.stato = 'via'; p.tf = 0; p.cop.gi = p.spec.portato ? 0 : 1; p.cop.su = 0; this.scrivi(p) }
  /** L'anta vera della porta di questa persona (porta-viva.js), se c'è. */
  anta(p) { if (p.anta === undefined) { const q = p.porta; PUNTO.set(q[0], 0, q[1]).applyMatrix4(p.gruppo.G.matrixWorld); p.anta = this.vive.vicina(PUNTO.x, PUNTO.z) } return p.anta?.rotta ? null : p.anta }
  /** Cammina fino alla porta, aspetta il suo turno, che l'anta si apra, e ci passa dentro. */
  entra(p, dt, AZIONI) {
    const P = this.P, c = p.corpo, q = p.porta; p.tf += dt; if (p.gruppo.calma < 1 && !p.corre) { p.lascia = null; this.rinuncia(p); P.reagisce(p); return }
    if (p.corre) p.lascia = null; if (p.lascia) { if (lascia(P, p, dt)) { p.tf = 0; return } p.tf = 0; p.avvio = .35 } // prima si esce dalla panca
    const A = this.anta(p), k = !A || p.passa || Math.hypot(q[0] - c.x, q[1] - c.z) > 3.6 ? 0 : this.vive.turno(A, p), libera = !A || k === 0 && A.aperta; if (A && p.passa) this.vive.turno(A, p)
    const m = .78 + .62 * k, l = k ? (k & 1 ? .34 : -.3) : 0, x = p.passa ? q[0] - q[2] * .75 : q[0] + q[2] * m + q[3] * l, z = p.passa ? q[1] - q[3] * .75 : q[1] + q[3] * m - q[2] * l, d0 = Math.hypot(x - c.x, z - c.z)
    if (p.corre && !p.passa) { const e = p.gruppo.eroe, calda = p.gruppo.daTe && e && Math.hypot(e.x - c.x, e.z - c.z) < 5; if (calda || p.tf > 3.2 + 2.5 * caso(p.seme * 1.7) && !(k === 0 && A?.f > .3)) { this.rinuncia(p); return cambia(P, p) } } // chi scappa non fa la fila: se è chiuso o c'è ressa cerca altro
    if (!p.passa && d0 < .38) { if (libera) { p.passa = 1; p.soglia = c.y } else { c.vx = c.vz = 0; c.giro += Math.atan2(Math.sin(Math.atan2(-q[2], -q[3]) - c.giro), Math.cos(Math.atan2(-q[2], -q[3]) - c.giro)) * Math.min(1, dt * 5); p.vero = 0; if (p.corre) { p.m.come = 'sobbalzo'; p.m.f = p.tf; p.m.gesto = p.seme & 3; p.m.scossa = 0; AZIONI.paura(c, p.t, p.m) } else AZIONI.sta(c, p.t, p.m); if (p.tf > 70) { this.rinuncia(p); this.sparisce(p) } return } } // aspetta il suo turno, voltato verso la porta
    const d = P.versoPunto(p, x, z, p.corre ? Math.max(1.5, Math.min(p.corre, 1.2 + d0 * 1.6)) : Math.min(1.25 + .3 * caso(p.seme), p.avvio = (p.avvio ?? 9) + dt * .75), dt, !!p.passa || p.tf < .8); if (p.passa) c.y = p.soglia; if (p.corre) { p.m.basso = .4; p.m.copre = p.m.indietro = p.m.incia = p.m.scossa = 0; AZIONI.corre(c, p.t, p.m) } else AZIONI.cammina(c, p.t, p.m)
    if (p.passa && d < .25 || p.tf > 70) { this.rinuncia(p); this.sparisce(p) }
  }
  rinuncia(p) { if (p.anta) this.vive.passato(p.anta, p); p.anta = undefined }
  /** Chi era dentro torna fuori dalla porta, a piedi, quando non nevica più. */
  esce(p, dt) {
    const c = p.cop; if (c.volta !== this.volta) this.decide(p)
    if (p.dentroPaura) { if (p.gruppo.calma < 19 + 16 * caso(p.seme * 4.1)) return; p.dentroPaura = false; c.vuole = 'esce'; c.fra = 0; if (p.fuga) { p.fuga.strada = null; p.fuga.cercata = false } } // si era rifugiato dentro: esce quando fuori tace da un pezzo
    if (c.vuole !== 'esce' || (c.fra -= dt) > 0) return; const q = p.porta, A = q && p.dist < 60 ? this.anta(p) : null; if (A && (this.vive.turno(A, p) || !A.aperta)) return; c.vuole = null; p.dentro = false; if (A) A.vuole = 1.3; this.rinuncia(p)
    if (!q || p.dist > 90) return p.aCasa(); const C = p.corpo; const s = A ? -.35 : .3; C.x = q[0] + q[2] * s; C.z = q[1] + q[3] * s; C.y = C.suolo(q[0] + q[2] * .6, q[1] + q[3] * .6); C.giro = Math.atan2(q[2], q[3]); C.nuovo = true; C.siede = 0; p.vero = 0; p.lasciate = false; p.rif.stato = 'riparo'; p.ritorno = true; p.tf = 0
  }
}
