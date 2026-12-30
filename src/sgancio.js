// Lasciare lì gli sci (o la tavola) e andare a piedi, e rimetterli. Il movimento con gli sci sta in attacco.js. Sulla tavola ci si china, si sgancia dietro, poi davanti, e la si gira a pancia in giù perché non scappi.
// La tavola si rimette al contrario. La camera scende dietro i talloni, così si vede. Il tempo e la frenata sono quelli di stacco.js.
import * as THREE from 'three'
import { limita } from './corpo.js'
import { posaIdeale } from './sciatore.js'
import { Stacco } from './stacco.js'
import { SOSTE, CLIC, dolce, dove, fotografa, LARGO, MEZZO, scorre, vesti } from './attacco.js'
import { posaDi } from './tavola-scena.js'
import { fotogramma, liscio as sf } from './posa-piedi.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), SUOLA = 0.13, TALLONE = 0.055, S0 = V()
const tra = (a, b, k) => a + (b - a) * k, mix = (a, b, k) => a.map((v, i) => tra(v, b[i], k)), gobba = (a, b, c, d, u) => sf(a, b, u) * (1 - sf(c, d, u))
/** Di quanto si finisce di fianco agli attrezzi, in metri. */
export const FIANCO = { tavola: 0.46 }
export const LASCIA = { sci: 2.9, tavola: 3.6 }, RIMETTI = { sci: 2.55, tavola: 3.1 }
const SCATTI = [[0.2, 1], [0.46, 1]] // tavola: dietro, davanti
const Xt = FIANCO.tavola // il corpo che lascia la tavola: [u, bacino x y z, quanto si china avanti, quanto sta su, quanto verso la tavola]
const CORPO = [[0, -0.03, 0.86, 0, 0.08, 1, 0], [0.11, -0.16, 0.56, 0.08, 0.62, 0.8, 0], [0.2, -0.16, 0.55, 0.08, 0.64, 0.78, 0], [0.31, 0.02, 0.72, -0.04, 0.4, 0.9, 0], [0.42, 0.08, 0.6, -0.05, 0.6, 0.8, 0], [0.48, 0.09, 0.59, -0.06, 0.62, 0.78, 0], [0.57, 0.36, 0.82, 0.08, 0.25, 0.97, 0], [0.71, Xt, 0.9, 0, 0.06, 1, 0], [0.82, Xt - 0.02, 0.43, 0.08, 0.62, 0.7, 0.42], [0.87, Xt - 0.02, 0.45, 0.07, 0.56, 0.75, 0.36], [1, Xt, 0.925, 0.02, 0.04, 1, 0]]

/** Prima di infilare lo scarpone nella tavola: u a cui ci si ferma (da 1 a 0), secondi, e che cosa si fa. Solo se c'è neve da togliere. */
export const PULIZIA = { mani: { u: 0.82, dura: 1.5 }, davanti: { u: 0.68, dura: 0.66 }, dietro: { u: 0.375, dura: 0.66 }, da: 0.2 }
/** Il tacco che batte due volte: [quanto è alto il piede 0..1, quanto è su la punta 0..1]. Sale piano, scende secco. */
export const batteTacco = (r) => { const q = (r * 2) % 1, p = r >= 1 ? 1 : q; return [r <= 0 || r >= 1 ? 0 : p < 0.62 ? sf(0, 0.6, p) : 1 - ((p - 0.62) / 0.38) ** 2, sf(0, 0.14, r) * (1 - sf(0.88, 1, r))] }
/** La mano che spazza la pedana davanti e poi quella dietro: { w quanto è lì, x dal lato dei talloni a quello delle punte, y, z, quale (0 davanti, 1 dietro), tocca }. */
export function passaMano(r) {
  const quale = r < 0.5 ? 0 : 1, q = r < 0.5 ? r / 0.44 - 0.14 : (r - 0.5) / 0.44, k = limita(q, 0, 1), tocca = q > 0.2 && q < 0.85, su = 0.07 * (1 - sf(0.05, 0.22, k) * (1 - sf(0.85, 1, k)))
  return { w: sf(0, 0.12, r) * (1 - sf(0.9, 1, r)), x: -0.05 + 0.2 * (quale ? 1 - sf(0.18, 0.88, k) : sf(0.18, 0.88, k)) /* la seconda torna indietro da dove la prima finisce */, y: 0.13 + su, z: tra(-0.25, 0.25, sf(0.43, 0.59, r)), quale, tocca }
}

export class Sgancio extends Stacco {
  constructor(verso, d, fine, { mezzo, aste } = {}) { super(verso, fine); this.tipo = d.attrezzo === 'tavola' ? 'tavola' : 'sci'; this.dura = (verso > 0 ? LASCIA : RIMETTI)[this.tipo]; this.mezzo = mezzo; this.aste = aste; this.passi = this.tipo === 'tavola' ? SCATTI : verso > 0 ? CLIC.lascia.map((s) => [s - 0.02, 1]) : CLIC.rimette.map((s) => [0.95 - s, 1]); if (verso < 0 && this.tipo === 'sci') this.soste = SOSTE; this.F = fotogramma(); this.lato = d.guardia === 'goofy' ? -1 : 1; this.fakie = d.fakie; this.cam = 0 }
  /** Sulla tavola ci si ferma a pulire: torna true finché dura. sporca: { mani, davanti, dietro } 0..1, lo dice la neve vera. */
  sosta(dt) {
    if (this.tipo !== 'tavola') return false; const F = this.ferme ??= { mani: 0, davanti: 0, dietro: 0 }
    for (const n of ['mani', 'davanti', 'dietro']) { const P = PULIZIA[n]; if (this.u <= P.u && this.u > P.u - 0.06 && F[n] < P.dura && (F[n] > 0 || (this.sporca?.[n] ?? 0) > PULIZIA.da)) { F[n] = Math.min(P.dura, F[n] + dt); return true } }
    return false
  }
  /** A che punto è ognuna, 0..1; 0 quando non si fa. */
  punto(n) { const r = (this.ferme?.[n] ?? 0) / PULIZIA[n].dura; return r < 1 ? r : 0 }
  /** Quello che la pulizia toglie davvero dalla neve attaccata (neve-attrezzi.js). */
  pulisce(nevi, dt, suona) {
    const D = this.lato > 0 ? 0 : 1, P = nevi.piedi, pedana = (i) => Math.max(P[i].q[2], P[i].q[3]); this.sporca = { mani: Math.max(pedana(0), pedana(1)), davanti: P[D].q[5], dietro: P[1 - D].q[5] }
    const r = this.punto('mani'); if (r > 0) { const m = passaMano(r); if (m.tocca) nevi.spazza(m.quale ? 1 - D : D, dt) }
    for (const [n, i] of [['davanti', D], ['dietro', 1 - D]]) { const c = Math.floor((this.ferme?.[n] ?? 0) / PULIZIA[n].dura * 2 + 1e-6), T = this.tacchi ??= {}; while ((T[n] ?? 0) < c) { T[n] = (T[n] ?? 0) + 1; nevi.batte(i, 0.62, true); suona?.() } }
  }
  /** Dove sta chi è sceso, rispetto agli attrezzi: { x, z, rotta }. */
  static accanto(q) { const l = q.tipo === 'tavola' ? FIANCO.tavola * (q.lato ?? 1) : (q.mezzo ?? MEZZO) + LARGO; return { x: q.x + Math.cos(q.rotta) * l, z: q.z + Math.sin(q.rotta) * l, rotta: q.rotta } }

  veste(scena, da, dt) {
    if (this.tipo !== 'tavola') { vesti(this, scena, da, dt); return }
    const d = scena.d, M = scena.ap, n = M.normale(d.x, d.z), g = scena.tu.gruppo, su = S0.copy(n) // la verticale vista dagli sci, che stanno sul pendio
    const f = V(Math.sin(d.rotta), 0, -Math.cos(d.rotta)); f.addScaledVector(su, -f.dot(su)).normalize(); const r = V().crossVectors(f, su); this.lx = limita(r.y / su.y, -0.7, 0.7); this.lz = limita(-f.y / su.y, -0.7, 0.7)
    this.tavola(scena, dt); g.updateMatrixWorld()
  }

  /** Piegati si apre dietro, il piede esce verso la neve; si apre davanti, e il passo gira il corpo nel verso della corsa; ci si accuccia e una mano ribalta la tavola. */
  tavola(scena, dt) {
    const u = this.u, P = posaDi(scena), l = this.lato, X = FIANCO.tavola; if (!this.via) { this.via = true; this.qui = dove(scena); if (this.verso < 0) scena.tu.sotto?.copy(this.qui.n); P.raccorda(scena.t, this.verso > 0 ? 0.25 : 0.4, this.verso < 0) } // da come stava davvero, sulla tavola o a piedi
    const terra = this.terra ??= [[X + 0.03, 0.19], [X + 0.085, -0.02], [X - 0.085, 0.02]].map(([x, z]) => this.neve(scena, l * x, z)), e = this.lx * l
    const onda = (a, b) => Math.sin(Math.PI * dolce(a, b, u)), dietro = dolce(0.23, 0.4, u), davanti = dolce(0.5, 0.67, u), passo = dolce(0.64, 0.77, u), gira = dolce(0.82, 0.91, u), th = Math.PI / 2 * dolce(0.5, 0.75, u), c = Math.cos(th), s = Math.sin(th), hT = (terra[1] + terra[2]) / 2
    const [ax, ay, az, chino, by, lato] = scorre(CORPO, u), giu = gobba(0.76, 0.82, 0.86, 0.92, u), kD = gobba(0.04, 0.12, 0.21, 0.28, u), kA = gobba(0.35, 0.42, 0.48, 0.55, u), A = [ax + e * ay, ay + hT * davanti, az + this.lz * ay], verso = (f, y, d) => [c * f - s * d, y, -s * f - c * d], da = (f, y, d) => { const v = verso(f, y, d); return [A[0] + v[0], A[1] + v[1], A[2] + v[2]] } // f: avanti a sé, d: verso il braccio davanti
    const giro = Math.PI * gira, alta = 0.12 * gira + 0.2 * Math.sin(giro), prende = giro < 2 ? giro : 2, orlo = [0.14 * Math.cos(prende) + 0.07, 0.07 + alta + 0.14 * Math.sin(prende) + 0.05, -0.2], su = verso(chino, by, lato), libera = dolce(0.5, 0.72, u)
    const f = { a: A, su: [su[0] + e, su[1], su[2] + this.lz], fr: verso(1, -0.35 * (1 - libera), 0), te: [-24 * Math.max(kD, kA) - 14 * giu, -30 * giu], c: [0, alta, 0], t: [0, 0, 180 * gira], diritto: true, curva: 0, galla: 0, carica: 0, w: 0,
      m: [mix(mix(mix(da(0.3, 0.1, 0.35), da(0.06, -0.06, 0.3), libera), [0.06, 0.2, -0.24], kA), orlo, giu), mix(mix(mix(da(0.28, 0.06, -0.3), da(0.06, -0.06, -0.3), libera), [0.06, 0.2, 0.24], kD), da(0.34, 0.16, -0.2), giu)],
      g: [mix(verso(0.2, -0.3, 0.9), verso(-0.75, -0.25, 0.6), libera), mix(verso(0.2, -0.3, -0.9), verso(-0.75, -0.25, -0.6), libera)], gi: [verso(1, 0.2, 0.2), verso(1, 0.2, -0.2)] }
    const piede = (x, y, z, giro, alza) => ({ w: 1, p: [x, y, z], giro, alza })
    if (u > this.passi[0][0]) f.libero = piede(tra(tra(0, X + 0.03, dietro), X + 0.085, passo), 0.13 * onda(0.23, 0.4) + 0.05 * onda(0.64, 0.77) + tra(tra(0.05, terra[0], dietro), terra[1], passo), tra(tra(0.275, 0.19, dietro), -0.02, passo), tra(-82, 0, passo), -0.35 * onda(0.23, 0.4) + 0.2 * onda(0.64, 0.77))
    if (u > this.passi[1][0]) f.avanti = piede(tra(0, X - 0.085, davanti), 0.15 * onda(0.5, 0.67) + tra(0.05, terra[2], davanti), tra(-0.275, 0.02, davanti), tra(-98, 0, dolce(0.52, 0.68, u)), -0.35 * onda(0.5, 0.67))
    const pm = this.punto('mani'); if (pm > 0) { // chinati verso la tavola, il petto gira e la mano da quella parte passa sulle due pedane
      const m = passaMano(pm), w = m.w; f.m[0] = mix(f.m[0], [m.x, m.y + hT, m.z], w); f.g[0] = mix(f.g[0], [0.3, 0.5, 0.6 * Math.sign(m.z || 1)], w); f.a = mix(f.a, [ax - 0.12 + e * ay, ay - 0.05 + hT, az + 0.05 + m.z * 0.25], w); f.su = mix(f.su, [-0.72 + e, 0.62, m.z * 1.1 - 0.05 + this.lz], w); f.fr = mix(f.fr, [-0.8, -0.45, -0.45 + m.z * 0.6], w); f.te = mix(f.te, [-26, m.z * 40], w) }
    for (const [n, chi] of [['davanti', 'avanti'], ['dietro', 'libero']]) { const r = this.punto(n), L = f[chi]; if (r > 0 && L) { const [h, punta] = batteTacco(r), a = 0.30 * punta; L.alza -= a; L.p = [L.p[0], L.p[1] + 0.085 * h + 0.169 * Math.sin(a), L.p[2]]; f.a = [f.a[0] - 0.012 * punta, f.a[1] - 0.012 * punta, f.a[2]] } }
    P.metti({ ...posaIdeale(0), rotta: 0, tempo: scena.t, vento: 0, mani: ['sciolta', 'sciolta'] }, f, l, { attrezzo: 'tavola', fakie: this.fakie, v: 0, spigolo: 0 }); if (this.verso < 0) P.ultima = { t: scena.t, W: fotografa(scena.tu) }
  }
  /** La neve vera sotto un punto accanto agli attrezzi, rispetto a dove sta il corpo. */
  neve(scena, x, z) { const M = scena.ap, p = V(x, 0, z).applyMatrix4(this.qui.qui); return limita(M.altezza(p.x, p.z) - (scena.d.affondo ?? 0) - p.y, -0.2, 0.2) }

  /** Bassa, dietro e di fianco: si vedono i talloni. Scesi, da lì la camera di chi cammina arriva piano (a-piedi.js). */
  inquadra(scena, pos, mira) {
    const d = scena.d, M = scena.ap, T = this.tipo === 'tavola', l = T ? this.lato : 1, v = scena.verticale ? 1.3 : 1, r = d.rotta, q = (dx, dy, dz) => { const x = d.x + Math.cos(r) * dx - Math.sin(r) * dz, z = d.z + Math.sin(r) * dx + Math.cos(r) * dz; return V(x, Math.max((d.y ?? M.altezza(d.x, d.z)) + dy, M.altezza(x, z) + 0.3), z) }
    const k = sf(0, 0.6, this.t) * (this.verso > 0 ? 1 : sf(0, 0.14, this.u)), gira = 0.12 * this.t
    pos.lerp(T ? q(l * (3 * v - gira), 1.12, 2 * v) : q(1.5 * v + gira * 0.6, 0.98, 3.1 * v - gira), k); mira.lerp(T ? q(l * 0.18, 0.74, 0) : q(0.16, 0.82, -0.1), k)
  }
  /** Gli attrezzi come sono adesso, da lasciare nel mondo: gli stessi pezzi, con le stesse geometrie. */
  copia(scena) {
    const tu = scena.tu, g = new THREE.Group(), prendi = (o) => { o.updateWorldMatrix(true, true); const c = o.clone(true); c.traverse((m) => { m.visible = true; m.userData = { ...m.userData, condivisa: true } }); o.matrixWorld.decompose(c.position, c.quaternion, c.scale); g.add(c); return c }
    if (this.tipo === 'tavola') prendi(scena.posaT.T.gruppo); else { for (const P of tu.piedi) prendi(P.userData.sci); for (const b of tu.bastoni) { const c = prendi(b), l = c.children.find((m) => m.geometry === tu.dita?.pezzi?.[tu.bastoni.indexOf(b)]?.appeso?.geometry); if (l) { l.geometry.computeBoundingBox(); l.rotation.x = 2.95; l.position.y = 0.168 } } } // il laccio, con nessuno che lo tiene, ricade lungo il manico
    return g
  }
}
