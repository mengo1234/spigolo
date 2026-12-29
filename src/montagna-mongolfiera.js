// La mongolfiera col cavo di frenata: passa bassa sulla pista, spinta dall'aria, e la sua fune striscia sulla neve. Se la prendi e tieni il suo passo, il tuo peso la porta giù nella radura.
// Il gioco è la tensione: se ti fermi di colpo la fune si tende e scappa, se la segui la mongolfiera scende. Se tiri dritto, il pilota butta la zavorra, accende i fornelli e se ne va: resta un sacco nella neve.
// Fatto «mongolfiera»: { stato: 'arriva'|'presa'|'scappa'|'atterra'|'zavorra'|'via'|'sacco', x, y, z, dist, tensione, premio }; e «bruciatore» { x, y, z, forza } a ogni fiammata, per chi fa il suono.
import * as THREE from 'three'
import { maglia, scegli } from './aereo-materia.js'
import { Steso } from './aereo-forme.js'
import { limita, liscio } from './aereo-volo.js'
import { AZIONI, B } from './movimenti.js'
import { alone } from './strane-forme.js'
import { senzaPiede } from './luce.js'
import { orlo } from './montagna-neve.js'
import { BOCCA, cesto, CIMA, fiamma, gonna, LARGO, pallone, sacco } from './montagna-pallone.js'
const { PI, sin, cos, abs, atan2, hypot, max, min, floor, exp } = Math, V = new THREE.Vector3(), W = new THREE.Vector3()
export const PALLONE = { alta: 12.5, bassa: 2.4, fune: 25, nodi: 34, v: 6.6, presa: 2.8, premio: 18 } // metri del cesto sulla neve quando passa e quando la tieni bassa · lunghezza del cavo · m/s · a che distanza si afferra

/** Un cavo vero: pende dal cesto, striscia sulla neve, si tende nella mano. */
export class Fune {
  constructor(n, lunga) { this.n = n; this.passo = lunga / (n - 1); this.P = new Float64Array(n * 3); this.O = new Float64Array(n * 3) }
  posa(x, y, z, dx, dz, quota) { for (let i = 0; i < this.n; i++) { const l = i * this.passo, giu = min(l, max(0, y - quota(x, z))), u = l - giu, a = x - dx * u, b = z - dz * u; this.P.set([a, u ? quota(a, b) + 0.03 : y - giu, b], i * 3) } this.O.set(this.P) }
  /** capo: dove è legata; mano: dove la tieni, o null. */
  muovi(dt, capo, mano, quota, w) {
    const T = mano ? this.prendi(capo, mano) : (this.tengo = 0), i0 = min(this.n - 2, floor(T)), ft = T - i0
    if (!mano) this.presa = null; else { // chi afferra porta la fune alla mano in mezzo secondo: uno scatto frusterebbe la coda in aria
      const P = this.P, a = i0 * 3, q = this.presa ??= { t: 0, d: [0, 1, 2].map((j) => P[a + j] * (1 - ft) + P[a + 3 + j] * ft - mano[j]) }; q.t += dt; const k = 1 - liscio(0, 0.5, q.t); if (k > 0) mano = mano.map((v, j) => v + q.d[j] * k)
    }
    const { P, O, n } = this, passi = dt > 0.024 ? 2 : 1, h = dt / passi; for (let s = 0; s < passi; s++) {
      for (let i = 1; i < n; i++) { const o = i * 3, terra = quota(P[o], P[o + 2]) + 0.03, giu = P[o + 1] <= terra + 0.02, f = giu ? exp(-5 * h) : exp(-0.5 * h); const vx = (P[o] - O[o]) * f, vy = (P[o + 1] - O[o + 1]) * f, vz = (P[o + 2] - O[o + 2]) * f; O[o] = P[o]; O[o + 1] = P[o + 1]; O[o + 2] = P[o + 2]; P[o] += vx + (giu ? 0 : w[0] * 0.25 * h * h); P[o + 1] += vy - 9.8 * h * h; P[o + 2] += vz + (giu ? 0 : w[2] * 0.25 * h * h) }
      for (let k = 0; k < 14; k++) { P[0] = capo[0]; P[1] = capo[1]; P[2] = capo[2]; if (mano) { const a = i0 * 3, b = a + 3, m = (1 - ft) ** 2 + ft ** 2; for (let j = 0; j < 3; j++) { const e = (mano[j] - P[a + j] * (1 - ft) - P[b + j] * ft) / m; P[a + j] += e * (1 - ft); P[b + j] += e * ft } } for (let i = 0; i + 1 < n; i++) { const a = i * 3, b = a + 3, dx = P[b] - P[a], dy = P[b + 1] - P[a + 1], dz = P[b + 2] - P[a + 2], l = hypot(dx, dy, dz) || 1e-6, e = (l - this.passo) / l * 0.5; if (l < this.passo && k) continue; P[a] += dx * e; P[a + 1] += dy * e; P[a + 2] += dz * e; P[b] -= dx * e; P[b + 1] -= dy * e; P[b + 2] -= dz * e } }
      for (let i = 1; i < n; i++) { const o = i * 3, t = quota(P[o], P[o + 2]) + 0.03; if (P[o + 1] < t) P[o + 1] = t; const x = P[o] - O[o], y = P[o + 1] - O[o + 1], z = P[o + 2] - O[o + 2], e = 11 * h / (hypot(x, y, z) || 1); if (e < 1) { O[o] = P[o] - x * e; O[o + 1] = P[o + 1] - y * e; O[o + 2] = P[o + 2] - z * e } }
    }
  }
  /** Il punto da stringere: quello che, dal pallone fin lì, è lungo quanto la distanza; il resto è coda e striscia. */
  prendi(capo, mano) { const v = limita(hypot(mano[0] - capo[0], mano[1] - capo[1], mano[2] - capo[2]) * 1.015 / this.passo, 3, this.n - 1); this.tengo = this.tengo ? this.tengo + limita(v - this.tengo, -0.04, 0.04) : v; return this.tengo }
  capo(o = {}) { const k = (this.n - 1) * 3; o.x = this.P[k]; o.y = this.P[k + 1]; o.z = this.P[k + 2]; return o }
}

/** Le pieghe del telo a terra, a y metri dalla bocca e t di traverso: creste lunghe, altre di traverso, crespe minute e una sacca d'aria rimasta sotto. */
const cresta = (a, n) => (1.006 - Math.sqrt(sin(a) ** 2 + 0.012)) ** n
const pieghe = (y, t) => { const a = t + 0.55 * sin(y * 0.55 + 1.3) + 0.22 * sin(y * 1.7), b = y * 0.78 + 0.95 * sin(t * 0.62 + 0.5); return 0.05 + 0.55 * cresta(a * 1.22, 1.5) * (0.55 + 0.45 * sin(y * 0.8 + t * 0.4)) + 0.42 * cresta(b, 2) * (0.6 + 0.4 * sin(t * 1.1)) + 0.13 * cresta(t * 2.7 + y * 1.3 + sin(y), 2) + 0.42 * exp(-(((y - 10.5) / 3) ** 2) - ((t - 1.6) / 2.3) ** 2) }
/** L'ombra ovale vista dall'alto; k: quanto il bordo si perde, da 0 (vicino alla neve) a 1 (in alto). La tela è larga 34 metri. */
const ovale = (k) => (x, N) => { const R = N / 34 * LARGO, s = N / 34 * (1.3 + 4.6 * k), g = x.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, R + s); x.clearRect(0, 0, N, N); for (let i = 0; i <= 12; i++) { const u = i / 12, e = 1 - liscio(R - s, R + s, u * (R + s)); g.addColorStop(u, `rgba(34,60,104,${e.toFixed(3)})`) } x.fillStyle = g; x.fillRect(0, 0, N, N) }
export class Mongolfiera {
  constructor(R) { this.R = R; this.id = 'mongolfiera'; this.peso = 2.4; this.riposo = 1500; this.stato = 'no'; this.x = this.y = this.z = 0 }
  get attivo() { return ['passa', 'cala'].includes(this.stato) || this.stato === 'giu' && this.t < 30 || this.stato === 'via' && this.t < 20 }
  adatto(k) { return ['no', 'giu'].includes(this.stato) && this.R.aereo.luoghi.finito && k.notte < 0.3 && k.ora > 7.5 && k.ora < 18.5 && !['nevicata', 'bufera', 'nebbia'].includes(k.tempo) && ['pista', 'rifugio'].includes(k.zona) }
  /** Il giro: un tratto della tua pista, poi fuori verso una radura dove si arriva sciando. Mai vicino a una fune. */
  inizia(k) {
    const { R } = this, { M, vie } = R, d = k.d, q = vie.qui(d.x, d.z, 260); if (!q) return false; const w = R.soffio(d.x, d.z, 20); if (hypot(w[0], w[2]) > 6.5) return false
    for (const r of R.aereo.luoghi.lista) {
      const D = hypot(r.x - d.x, r.z - d.z); if (D < 110 || D > 620 || R.gente(r.x, r.z, 14) || R.aereo.luoghi.spiazzo(r.x, r.z, true)) continue
      const s1 = this.metro(q.v, r.entra, q.s + 130, min(q.v.lunga - 6, q.s + 460)); if (s1 < 0) continue; const da = q.s + (d.v > 2 ? 62 : 42), T = this.traccia(q.v, da, s1, r); if (!this.sgombro(T)) continue
      Object.assign(this, { via: q.v, T, r, u: 0, v: PALLONE.v, h: PALLONE.alta + 5, stato: 'passa', t: 0, tiene: false, tesa: 0, tenuta: 0, lascia: 0, fuoco: 0, soffia: 2, caldo: 0, sgonfia: 0, dondola: 0, vd: 0, prese: 0, giro: R.caso() * 6, sacchi: 2, fermo: 0 }); this.metti(); const o = this.a(0); this.fune = new Fune(PALLONE.nodi, PALLONE.fune); this.fune.posa(this.x, this.y + 0.4, this.z, o.tx, o.tz, (x, z) => M.altezza(x, z)); this.sacco = null; this.congeda(); this.dici('arriva'); return true
    } return false
  }
  metro(v, [x, z], da, a) { let m = 15, b = -1; for (let s = da; s <= a; s += 6) { const [p, q] = v.p(s), d = hypot(p - x, q - z); if (d < m) { m = d; b = s } } return b }
  traccia(v, da, a, r) { const P = []; for (let s = da; s < a - 24; s += 10) P.push(v.p(s)); const [x0, z0] = v.p(max(da, a - 24)), [x1, z1] = v.p(a); for (let i = 0; i <= 14; i++) { const t = i / 14, k = 1 - t; P.push([k * k * x0 + 2 * k * t * x1 + t * t * r.x, k * k * z0 + 2 * k * t * z1 + t * t * r.z]) } const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return { P, L, lunga: L.at(-1) } }
  sgombro({ P }) { const { M } = this.R; return P.every(([x, z]) => !M.impianti.some((i) => { const l = hypot(i.monte[0] - i.valle[0], i.monte[1] - i.valle[1]) || 1, ux = (i.monte[0] - i.valle[0]) / l, uz = (i.monte[1] - i.valle[1]) / l, dx = x - i.valle[0], dz = z - i.valle[1], t = dx * ux + dz * uz; return t > -30 && t < l + 30 && abs(dx * uz - dz * ux) < 15 }) && !M.paese?.occupato(x, z) && !(M.M.rifugi ?? []).some((r) => hypot(r.p[0] - x, r.p[1] - z) < 26)) }
  a(u, o = this.oa ??= {}) { const { P, L, lunga } = this.T; u = limita(u, 0, lunga); let i = 0; while (i + 2 < L.length && L[i + 1] < u) i++; const t = (u - L[i]) / (L[i + 1] - L[i] || 1), [ax, az] = P[i], [bx, bz] = P[i + 1], l = hypot(bx - ax, bz - az) || 1; o.x = ax + (bx - ax) * t; o.z = az + (bz - az) * t; o.tx = (bx - ax) / l; o.tz = (bz - az) / l; return o }
  metti() { const o = this.a(this.u); this.x = o.x; this.z = o.z; this.tx = o.tx; this.tz = o.tz; const g = (x, z) => this.R.M.altezza(x, z), q = (g(o.x, o.z) + g(o.x + o.tx * 9, o.z + o.tz * 9) + g(o.x - o.tx * 9, o.z - o.tz * 9)) / 3, k = liscio(1, 5, this.h); this.y = g(o.x, o.z) * (1 - k) + q * k + this.h }
  dici(stato, altro = {}) { const d = this.R.k.d; this.R.manda('mongolfiera', { stato, x: this.x, y: this.y, z: this.z, dist: d ? hypot(d.x - this.x, d.z - this.z) : 999, tensione: this.tesa, ...altro }) }
  accendi(sec) { if (this.fuoco <= 0) this.R.manda('bruciatore', { x: this.x, y: this.y + 3, z: this.z, forza: 1, dura: sec }); this.fuoco = max(this.fuoco, sec) }
  passo(dt, k) {
    if (this.sacco) this.saccoATerra(dt, k); if (this.stato === 'no') return; const { R } = this, { M } = R, d = k.d, g = (x, z) => M.altezza(x, z); this.t += dt; this.fuoco = max(0, this.fuoco - dt); this.caldo += ((this.fuoco > 0 ? 1 : 0) - this.caldo) * min(1, dt * 9); const y0 = this.y, x0 = this.x, z0 = this.z
    if (this.stato === 'passa') this.vai(dt, k, d, g)
    else if (this.stato === 'via') { const w = R.soffio(this.x, this.z, 40), e = min(1, this.t / 6), l = hypot(w[0], w[2]) || 1, v = max(3.5, l); this.x += (this.tx * this.v * (1 - e) + w[0] / l * v * e) * dt; this.z += (this.tz * this.v * (1 - e) + w[2] / l * v * e) * dt; let serve = 0; for (const s of [15, 40]) serve = max(serve, M.grezza(this.x + w[0] / l * s, this.z + w[2] / l * s) + (M.coperto(this.x + w[0] / l * s, this.z + w[2] / l * s) > 0.1 ? 22 : 9) - this.y); this.vy = (this.vy ?? 0) + (limita(2.6 + serve * 0.35, 1.6, 7) - (this.vy ?? 0)) * min(1, dt * 0.9); this.y += this.vy * dt; if ((this.soffia -= dt) < 0) { this.soffia = 4 + 3 * R.caso(); this.accendi(2.2) } if (this.sacchi && this.t > (3 - this.sacchi) * 1.5) { this.sacchi--; this.lancia ??= []; this.lancia.push({ x: this.x + 0.8, y: this.y + 0.4, z: this.z, vx: this.tx * this.v * 0.6, vy: 0.5, vz: this.tz * this.v * 0.6 }) } if (this.t > 75 || hypot(this.x - d.x, this.z - d.z) > 900) { this.chiudi(true); return } }
    else if (this.stato === 'cala') this.cala(dt, d, g)
    else if (this.stato === 'giu') { this.sgonfia = min(1, max(0, this.t - 4) / 15); if (this.t > 40 && hypot(this.x - d.x, this.z - d.z) > 220) { this.chiudi(); return } }
    // il cesto pende: resta indietro quando il pallone accelera
    const vx = (this.x - x0) / dt, vz = (this.z - z0) / dt; if (this.stato !== 'giu') { this.ax = (this.ax ?? 0) + ((vx - (this.vx0 ?? vx)) / dt - (this.ax ?? 0)) * min(1, dt * 2); this.vx0 = vx; this.az = (this.az ?? 0) + ((vz - (this.vz0 ?? vz)) / dt - (this.az ?? 0)) * min(1, dt * 2); this.vz0 = vz } else this.ax = this.az = 0
    for (const s of this.lancia ?? []) { s.vy -= 9.8 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; const y = g(s.x, s.z); if (s.y <= y) { s.giu = true; R.neve?.tonfo(s.x, y, s.z, 0.3, 0.7); if (!this.sacco && !M.piste.vicina(s.x, s.z, {}).nulla) this.sacco = { x: s.x, z: s.z, eta: 0, trovato: false }; this.dici('zavorra', { x: s.x, y, z: s.z }) } } this.lancia = this.lancia?.filter((s) => !s.giu)
    const w = R.soffio(this.x, this.z, 6); this.fune?.muovi(min(dt, 0.05), [this.x + this.tx * -0.6, this.y + 0.5, this.z - this.tz * 0.6], this.tiene ? this.mano(k) : null, g, w)
  }
  mano(k) { const g = this.R.mani?.pugno?.(1, PUGNI[1]); if (g) return [g.p.x, g.p.y, g.p.z]; const h = R0(this.R.A), d = k.d; return h ? [h.x, h.y, h.z] : [d.x + cos(d.rotta) * 0.35, (d.y ?? this.R.M.altezza(d.x, d.z)) + 1.05, d.z + sin(d.rotta) * 0.35] }
  vai(dt, k, d, g) {
    if (vicinoA(this, d)) { const Q = this.R.S?.R?.extra?.gare; if (Q && !Q.attiva && !Q.griglia) Q.tregua = max(Q.tregua ?? 0, 1) } // accanto al pallone un cancello di gara non parte da solo
    const { T } = this, resta = T.lunga - this.u, vista = hypot(d.x - this.x, d.z - this.z), c = this.fune.capo(this.oc ??= {}), D = hypot(d.x - c.x, d.z - c.z), lungo = (this.x - d.x) * this.tx + (this.z - d.z) * this.tz; this.lascia = max(0, this.lascia - dt)
    if (!this.tiene && k.puoToccare && !d.caduta && !(d.aria > 0.4) && !this.lascia && D < PALLONE.presa && (d.v ?? 0) > 0.4) { this.tiene = true; this.tesa = 0.25; this.prese++; this.dici('presa') }
    let v
    if (this.tiene) {
      const vd = (d.v ?? 0) * (sin(d.rotta ?? 0) * this.tx - cos(d.rotta ?? 0) * this.tz), arrivo = resta < 14 // quanto vai nella sua direzione
      v = arrivo ? 0.4 * resta : limita(0.35 * PALLONE.v + 0.65 * vd + (15 - lungo) * 0.12, 1.5, 14); const strappo = arrivo ? (vista > 21 ? 0.6 : -0.5) : (this.v - vd) / 3.4 - 0.40 + max(0, hypot(vista, this.y + 0.5 - (d.y ?? g(d.x, d.z)) - 1.05) - PALLONE.fune) * 0.25; this.tesa = limita(this.tesa + strappo * dt, 0, 1.05); this.tenuta += dt; this.h = max(PALLONE.bassa * (resta < 30 ? 0.35 : 1), this.h - (0.42 + 1.0 * this.tesa) * dt)
      if (d.v < 9.5 && !arrivo) d.v = min(9.5, d.v + this.tesa * 1.6 * dt) // e intanto ti tira
      if (this.tesa >= 1 || !k.puoToccare || d.caduta || d.aria > 0.6 || vista > PALLONE.fune + 3) { this.tiene = false; this.lascia = 1.6; this.dici('scappa') }
      if (arrivo && this.h <= 1.2 && resta < 5) { this.tiene = false; this.stato = 'cala'; this.t = 0; this.vy = -0.55; return }
    } else {
      const dietro = lungo; v = dietro > 34 && dietro < 130 ? 4.2 : dietro < 8 ? 9 : PALLONE.v; if (this.tenuta && this.h < 5) v = min(v, 4.5); this.tesa = max(0, this.tesa - dt); this.h += (PALLONE.alta + (this.t < 6 ? 2 : 0) - this.h) * min(1, dt * (this.h > PALLONE.alta ? 0.4 : 0.06)); if (resta < 14) { v = 0.5 * resta; this.fermo += dt; if (this.fermo > (this.tenuta > 4 ? 22 : 9)) { this.stato = 'via'; this.t = 0; this.accendi(4); this.soffia = 6; this.dici('via'); return } }
    }
    this.v += (v - this.v) * min(1, dt * (this.tiene ? 1.1 : 0.6)); this.u += this.v * dt; if ((this.soffia -= dt) < 0) { this.soffia = (this.tiene ? 9 : 5.5) + 3 * this.R.caso(); this.accendi(this.tiene ? 0.7 : 1.6) } this.metti()
  }
  /** Giù: tocca, rimbalza piano, striscia un metro e si ferma. */
  cala(dt, d, g) {
    this.vy -= 0.5 * dt; const y = g(this.x, this.z); this.y += this.vy * dt; this.h = this.y - y; if (this.y <= y) { const c = -this.vy; this.y = y; this.toccate = (this.toccate ?? 0) + 1; this.R.neve?.tonfo(this.x, y, this.z, 0.9, limita(0.6 + c * 0.5, 0.5, 1.4), this.tx * 2, this.tz * 2); if (c > 0.35 && this.toccate < 3) { this.vy = c * 0.42; if (this.toccate === 1) this.dici('atterra', { premio: PALLONE.premio + (this.prese === 1 ? 6 : 0), prese: this.prese }) } else { this.stato = 'giu'; this.t = 0; this.toccate = 0; const w = this.R.soffio(this.x, this.z, 12), l = hypot(w[0], w[2]) || 1; this.cade = this.versoLibero(w[0] / l, w[2] / l) } }
    this.v *= exp(-dt * 1.2); const nx = this.x + this.tx * this.v * dt, nz = this.z + this.tz * this.v * dt; if (!this.R.M.urto(nx, nz)) { this.x = nx; this.z = nz }
  }
  /** Il pallone si stende dove lo porta il vento, ma non su chi gioca e non in salita. */
  versoLibero(wx, wz) { const { M } = this.R, d = this.R.k.d; let b = [wx, wz], m = -9; for (let i = 0; i < 16; i++) { const a = i * PI / 8, x = sin(a), z = cos(a), dx = d.x - this.x, dz = d.z - this.z, l = hypot(dx, dz) || 1, q = x * wx + z * wz - 1.6 * max(0, (x * dx + z * dz) / l) * (l < 25 ? 1 : 0) - 3 * abs(M.grezza(this.x + x * 14, this.z + z * 14) - M.grezza(this.x, this.z)) / 14 - (M.coperto(this.x + x * 12, this.z + z * 12) > 0.1 ? 2 : 0); if (q > m) { m = q; b = [x, z] } } return b }
  saccoATerra(dt, k) { const q = this.sacco, D = hypot(q.x - k.d.x, q.z - k.d.z); q.eta += dt; if (k.interagisce && !q.trovato && q.eta > 3 && D < 3.5 && (k.d.v ?? 0) < 6) { q.trovato = true; this.dici('sacco', { x: q.x, y: k.d.y, z: q.z, premio: 4 }) } if (q.eta > 900 && D > 200) { this.sacco = null; this.saccoM?.removeFromParent(); this.saccoM = null } }
  // ───────── Quello che si vede
  crea() {
    const g = this.g = new THREE.Group(); g.name = 'mongolfiera'; g.userData.inAria = true; this.sotto = new THREE.Group(); this.vimini = maglia(cesto(1)); this.sotto.add(this.vimini); this.tela = maglia(pallone(1)); this.gonnella = maglia(gonna()); this.su = new THREE.Group(); this.su.add(this.tela, this.gonnella); g.add(this.sotto, this.su)
    const m = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending }); this.lingue = [-0.19, 0.19].map((x) => { const f = new THREE.Mesh(fiamma(), m); f.position.set(x, BOCCA - 1.42, 0); senzaPiede(f); this.sotto.add(f); return f }); this.bagliore = alone('#ffb04a', 6); this.bagliore.position.y = BOCCA + 0.9; this.sotto.add(this.bagliore)
    this.cavo = maglia(tuboFune(PALLONE.nodi * 10, 8)); this.cavo.frustumCulled = false; this.ombra = new Steso(34, 14, ovale(0), { misura: 128 }); this.ombra.m.visible = false; this.R.scena.add(g, this.cavo, this.ombra.m)
  }
  disegna(dt, camera) {
    this.saccoSi(); if (this.stato === 'no') { if (this.g) this.g.visible = this.cavo.visible = this.ombra.m.visible = false; return } if (!this.g) this.crea(); const { g } = this, D = hypot(this.x - camera.position.x, this.z - camera.position.z), t = this.t; g.visible = true; this.cavo.visible = D < 260 && this.stato !== 'giu'
    scegli(this.vimini, cesto, D, [26, 90]); if (!this.piega) scegli(this.tela, pallone, D, [70, 230])
    g.position.set(this.x, this.y, this.z); g.rotation.y = this.giro += dt * (this.stato === 'giu' || this.stato === 'cala' ? 0 : 0.045 + 0.05 * sin(t * 0.21)); const c = cos(this.giro), s = sin(this.giro), ax = limita((this.ax ?? 0) * 0.03, -0.12, 0.12) + 0.012 * sin(t * 1.1), az = limita((this.az ?? 0) * 0.03, -0.12, 0.12) + 0.012 * sin(t * 0.83 + 1), lx = ax * c - az * s, lz = ax * s + az * c, giu = this.stato === 'giu' ? 0 : 1; this.sotto.rotation.set(-lz * giu, 0, lx * giu); this.su.rotation.set(-lz * 0.4 * giu, 0, lx * 0.4 * giu)
    if (this.stato === 'giu') { const { M } = this.R, e = 0.7, nx = (M.altezza(this.x - e, this.z) - M.altezza(this.x + e, this.z)) / (2 * e), nz = (M.altezza(this.x, this.z - e) - M.altezza(this.x, this.z + e)) / (2 * e), k = liscio(0, 0.8, t); this.sotto.quaternion.setFromUnitVectors(V.set(0, 1, 0), W.set(nx * c - nz * s, 1, nx * s + nz * c).normalize()).slerp(new THREE.Quaternion(), 1 - k); this.stendi(dt) }
    const f = this.caldo * (0.86 + 0.14 * sin(t * 47) * sin(t * 31)); for (const q of this.lingue) { q.visible = f > 0.02; q.scale.set(1, 2.6 * f * (0.92 + 0.08 * sin(t * 39 + q.position.x * 9)), 1) } this.bagliore.visible = f > 0.02; this.bagliore.material.opacity = 0.55 * f; this.bagliore.scale.setScalar(5 + 2 * f)
    // la fune, liscia fra un nodo e l'altro
    if (this.cavo.visible) this.fila(); const N = this.R.neve; if (N && this.fune && this.stato === 'passa' && !this.tiene && D < 120) { const o = this.fune.capo(this.od ??= {}); if (this.v > 2) N.striscio(o.x, o.y, o.z, this.tx * this.v * 0.5, this.tz * this.v * 0.5, 0.5, 26 * dt) }
    // bassissima, l'aria mossa e il fondo del cesto alzano la neve
    if (N && this.stato === 'passa' && this.h < 4) N.striscio(this.x, this.R.M.altezza(this.x, this.z), this.z, this.tx * this.v * 0.7, this.tz * this.v * 0.7, 2.4, 22 * (1 - this.h / 4) * dt); this.pilota(D); this.suNeve(camera)
  }
  /** L'ombra del pallone: in alto larga, chiara e senza bordo, vicino alla neve più scura e raccolta; quando il pallone tocca terra diventa quella vera. */
  suNeve(camera) {
    const o = this.ombra, { M } = this.R, C = M.cielo, S = C?.sole, alto = this.stato === 'giu' ? 0 : this.y - M.grezza(this.x, this.z), vera = alto < 0.6; this.tela.castShadow = this.gonnella.castShadow = vera
    const forza = S ? (1 - (C.T?.grigio ?? 0)) * liscio(0.10, 0.28, S.y) * (1 - (C.notte ?? 0)) : 0; if (vera || forza < 0.03) { o.m.visible = false; return }
    const meta = this.y + (BOCCA + CIMA) / 2; let x = this.x, z = this.z; for (let i = 0; i < 4; i++) { const h = min(260, max(0, (meta - M.grezza(x, z)) / S.y)); x = this.x - S.x * h; z = this.z - S.z * h }
    const D = hypot(x - camera.position.x, z - camera.position.z), k = liscio(0.6, 13, alto), q = Math.round(k * 12); o.m.visible = D < 620; if (!o.m.visible) return
    if (q !== this.sfuma) { this.sfuma = q; const c = o.t.image; ovale(q / 12)(c.getContext('2d'), c.width); o.t.needsUpdate = true }
    o.mat.opacity = (0.58 - 0.26 * k) * forza * (1 - liscio(420, 620, D)); o.metti(x, z, atan2(S.x, S.z), D < 160 ? (u, v) => M.altezza(u, v) : (u, v) => M.grezza(u, v), D < 160 ? 0.06 : 0.35, min(2.6, hypot(LARGO, (CIMA - BOCCA) / 2 * hypot(S.x, S.z) / max(0.2, S.y)) / LARGO))
  }
  /** I punti per cui passa la fune: i nodi, e dove la si tiene i due pugni veri, dritta dentro ognuno. Torna quanti sono. */
  punti() {
    const F = this.fune, P = F.P, n = PALLONE.nodi, C = this.punti_ ??= new Float64Array((n + 6) * 3), a = this.tiene && F.tengo ? this.R.mani?.pugno?.(0, PUGNI[0]) : null, b = a && this.R.mani.pugno(1, PUGNI[1]); let m = 0; const ci = (x, y, z) => { C[m++] = x; C[m++] = y; C[m++] = z }
    if (!b) { C.set(P); return n }
    const passa = (g, l) => ci(g.p.x + g.asse.x * l, g.p.y + g.asse.y * l, g.p.z + g.asse.z * l), da = P[0] - b.p.x, db = P[1] - b.p.y, dc = P[2] - b.p.z, sa = a.asse.x * da + a.asse.y * db + a.asse.z * dc < 0 ? -1 : 1, sb = b.asse.x * da + b.asse.y * db + b.asse.z * dc < 0 ? -1 : 1, via = 0.42 / F.passo
    for (let i = 0; i < min(n, F.tengo - via); i++) ci(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); passa(a, 0.05 * sa); passa(a, -0.05 * sa); passa(b, 0.05 * sb); passa(b, -0.05 * sb); for (let i = Math.ceil(F.tengo + 0.25); i < n; i++) ci(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); return m / 3
  }
  fila() {
    const n = this.punti(), P = this.punti_, G = this.cavo.geometry.attributes, A = G.position.array, N = G.normal.array, l = 8, k = A.length / (l * 3), r = 0.013; let o = 0, gia = -1, L = 1, a0 = 0, a1 = 0, a2 = 0, b0 = 0, b1 = 0, b2 = 0
    for (let i = 0; i < k; i++) {
      const u = i / (k - 1) * (n - 1), q = min(n - 2, floor(u)), t = u - q, b = q * 3, c = b + 3
      if (q !== gia) { // le tangenti seguono la lunghezza del tratto: nodi vicini e lontani si raccordano senza nodi né cappi
        gia = q; const a = max(0, q - 1) * 3, d = min(n - 1, q + 2) * 3; L = hypot(P[c] - P[b], P[c + 1] - P[b + 1], P[c + 2] - P[b + 2]); a0 = P[c] - P[a]; a1 = P[c + 1] - P[a + 1]; a2 = P[c + 2] - P[a + 2]; let h = L / (hypot(a0, a1, a2) || 1); a0 *= h; a1 *= h; a2 *= h; b0 = P[d] - P[b]; b1 = P[d + 1] - P[b + 1]; b2 = P[d + 2] - P[b + 2]; h = L / (hypot(b0, b1, b2) || 1); b0 *= h; b1 *= h; b2 *= h
      }
      const t2 = t * t, t3 = t2 * t, h1 = 2 * t3 - 3 * t2 + 1, h2 = t3 - 2 * t2 + t, h3 = 3 * t2 - 2 * t3, h4 = t3 - t2, g1 = 6 * t2 - 6 * t, g2 = 3 * t2 - 4 * t + 1, g4 = 3 * t2 - 2 * t
      const x = h1 * P[b] + h2 * a0 + h3 * P[c] + h4 * b0, y = h1 * P[b + 1] + h2 * a1 + h3 * P[c + 1] + h4 * b1, z = h1 * P[b + 2] + h2 * a2 + h3 * P[c + 2] + h4 * b2; let bx = g1 * (P[b] - P[c]) + g2 * a0 + g4 * b0, by = g1 * (P[b + 1] - P[c + 1]) + g2 * a1 + g4 * b1, bz = g1 * (P[b + 2] - P[c + 2]) + g2 * a2 + g4 * b2; const V9 = hypot(bx, by, bz) || 1; bx /= V9; by /= V9; bz /= V9
      const h = hypot(bx, bz) || 1, sx = bz / h, sz = -bx / h, ux = -by * bx / h, uz = -by * bz / h
      for (let j = 0; j < l; j++) { const f = GIRO[j * 2], g = GIRO[j * 2 + 1], X = sx * f + ux * g, Y = h * g, Z = sz * f + uz * g; N[o] = X; N[o + 1] = Y; N[o + 2] = Z; A[o] = x + X * r; A[o + 1] = y + Y * r; A[o + 2] = z + Z * r; o += 3 }
    }
    G.position.needsUpdate = G.normal.needsUpdate = true
  }
  /** L'aria esce: il pallone si piega sottovento, si affloscia e diventa un lenzuolo a pieghe sulla neve, con uno sbuffo lungo tutto l'orlo. */
  stendi(dt) {
    const u = this.sgonfia; if (u <= 0 || this.steso) return; const { M } = this.R, [wx, wz] = this.cade; if (!this.piega) this.prepara(wx, wz)
    // lungo: verso dove cade; lato: di traverso. Le pieghe non cambiano: stanno già nelle tabelle, qui si mescolano soltanto
    const { lun, lat, alt, nl, nt, ny, onda, corpo, pie, pil, sopra, fx, fz } = this.piega, G = this.tela.geometry.attributes, A = G.position.array, N = G.normal.array, ang = liscio(0, 0.52, u) * PI / 2 * 0.985, sa = sin(ang), ca = cos(ang), vuoto = liscio(0.12, 1, u), pieno = 1 - vuoto, piatto = 1 - 0.955 * vuoto, gonfio = 1 - 0.9 * vuoto, griglia = this.rG
    for (let i = 0, o = 0; i < lun.length; i++, o += 3) {
      const y = alt[i], l = lun[i], r = 1 - 0.30 * vuoto * (1 - y / (CIMA - BOCCA)), L = y * sa + l * ca * r + 0.95 * sa, H = y * ca - l * sa * r + BOCCA * (1 - sa) + 1.4 * sa, T = lat[i] * (1 + 0.20 * vuoto) + 0.62 * vuoto * onda[i]; let Y = H * (1 - sa) + (-l + 6.3 * corpo[i] * gonfio) * sa * piatto
      if (sa > 0.05) { const a = max(0, min(23.99, L + 3)), b = max(0, min(21.99, T + 11)), p = a | 0, q = b | 0, h = a - p, k = b - q, e = p * 23 + q, base = (griglia[e] * (1 - k) + griglia[e + 1] * k) * (1 - h) + (griglia[e + 23] * (1 - k) + griglia[e + 24] * k) * h + 0.04 + vuoto * (0.05 + sopra[i]); if (base > Y) Y = base }
      A[o] = L * fx + T * fz; A[o + 1] = Y; A[o + 2] = L * fz - T * fx; const su = sopra[i] ? vuoto : -vuoto, a = (nl[i] * ca + ny[i] * sa) * pieno + pie[i] * vuoto, b = (ny[i] * ca - nl[i] * sa) * pieno + su, c = nt[i] * pieno * (1 - vuoto * 0.7) + pil[i] * vuoto, m = 1 / (Math.sqrt(a * a + b * b + c * c) || 1); N[o] = (a * fx + c * fz) * m; N[o + 1] = b * m; N[o + 2] = (a * fz - c * fx) * m
    }
    G.position.needsUpdate = G.normal.needsUpdate = true; this.su.position.y = 0; this.su.rotation.set(0, 0, 0); if (u >= 1) this.steso = true
    const q = this.R.neve; if (q && u > 0.3 && u < 0.95) { const lx = wz, lz = -wx, k = sin((u - 0.3) / 0.65 * PI); for (const l of [-1, 1]) { const m = 3 + 12 * this.R.caso(), px = this.x + wx * m + lx * l * 6.6, pz = this.z + wz * m + lz * l * 6.6; q.striscio(px, M.altezza(px, pz), pz, lx * l * 2.6, lz * l * 2.6, 5, 60 * k * dt) } if (!this.botto && u > 0.42) { this.botto = true; const px = this.x + wx * 14, pz = this.z + wz * 14; q.tonfo(px, M.altezza(px, pz), pz, 3.2, 1.2, wx * 3, wz * 3) } }
  }
  /** Una volta sola, quando tocca terra: dove sta ogni punto rispetto a dove il pallone cadrà, le sue pieghe, e la neve che troverà sotto. */
  prepara(wx, wz) {
    const g = pallone(1).clone(), P = g.attributes.position.array, Q = g.attributes.normal.array, n = P.length / 3, so = g.attributes.grana?.array, stoffa = so?.[2], c = cos(this.giro), s = sin(this.giro), fx = wx * c - wz * s, fz = wx * s + wz * c, F = this.piega = { fx, fz }; for (const k of ['lun', 'lat', 'alt', 'nl', 'nt', 'ny', 'onda', 'corpo', 'pie', 'pil', 'sopra']) F[k] = new Float32Array(n) // mentre si muove basta la maglia di mezzo, tutta insieme: a pezzi si aprirebbero le cuciture
    this.tela.geometry = g; this.tela.frustumCulled = false; this.gonnella.visible = false
    for (let i = 0; i < n; i++) { const x = P[i * 3], y = P[i * 3 + 1] - BOCCA, z = P[i * 3 + 2], l = x * fx + z * fz, t = x * fz - z * fx, v = y / (CIMA - BOCCA), o = sin(v * 19 + t * 1.1) * 0.5 + sin(t * 2.7 + v * 7) * 0.3 + sin(v * 41 - t * 2) * 0.2; F.lun[i] = l; F.lat[i] = t; F.alt[i] = y; F.nl[i] = Q[i * 3] * fx + Q[i * 3 + 2] * fz; F.nt[i] = Q[i * 3] * fz - Q[i * 3 + 2] * fx; F.ny[i] = Q[i * 3 + 1]; F.onda[i] = o; F.corpo[i] = sin(min(1, v * 1.15) * PI); if (l < 0) { const k = liscio(0, 1.3, -l) * (0.35 + 0.65 * sin(min(1, v + 0.1) * PI)), h = pieghe(y, t), e = 0.09; F.sopra[i] = 0.02 + h * k + (so && so[i * 4 + 2] !== stoffa ? 0.045 : 0); F.pie[i] = -(pieghe(y + e, t) - h) / e * k; F.pil[i] = -(pieghe(y, t + e) - h) / e * k } }
    const m = 23, A = this.rG = new Float32Array(25 * m); for (let i = 0; i < 25; i++) for (let j = 0; j < m; j++) { const L = i - 3, T = j - 11, x = L * fx + T * fz, z = L * fz - T * fx; A[i * m + j] = this.R.M.altezza(this.x + x * c + z * s, this.z - x * s + z * c) - this.y }
  }
  /** Chi pilota: un adulto nel cesto. In volo tiene la leva dei fornelli e guarda giù; quando tocca terra saluta. */
  pilota(D) {
    const N = this.R.M.persone; if (!N?.gruppo) return; if (D > 200) { this.congeda(); return } if (!this.squadra) this.squadra = N.gruppo({ G: (() => { const G = new THREE.Object3D(); this.sotto.add(G); return G })(), nome: 'mongolfiera', seme: 977, suolo: () => 0.09, gente: [{ tipo: 'montanaro', fa: 'sta', x: -0.08, z: -0.12, y: 0.09, sul: true, recita: (p, dt) => { const c = p.corpo, d = this.R.k.d; if (p.rif.stato !== 'festa' || !d) return; const dx = d.x - this.x, dz = d.z - this.z, v = atan2(dx, dz) - this.giro; c.vx = c.vz = 0; c.x = -0.08; c.z = -0.12; c.y = 0.09; c.giro += atan2(sin(v - c.giro), cos(v - c.giro)) * min(1, dt * 1.6); AZIONI.sta(c, p.t, p.m); if (this.stato === 'giu' && this.t < 9 || this.tiene && this.tenuta < 3) { c.mano(1, -0.34, 1.62 + 0.03 * sin(p.t * 3), 0.22, 0); c.palmo(1, 0, 1, 0.1, 0, 0, 1); c.gomito(1, -0.6, -0.5, -0.1) } else { c.mano(0, 0.12, 1.86 - (this.caldo > 0.3 ? 0.07 : 0), 0.14, 0); c.dita(0, 0.8, 0.8); c.T[B.by] -= 0.01 } } }] })
  }
  congeda() { const g = this.squadra; this.squadra = null; if (!g) return; const N = this.R.M.persone; g.via = true; if (g.pronto) g.spegni(); const i = N?.gruppi?.indexOf(g) ?? -1; if (i >= 0) N.gruppi.splice(i, 1); g.G.removeFromParent() }
  saccoSi() {
    const { M } = this.R, L = this.lancia ?? []; this.cadono ??= []; while (this.cadono.length < L.length) { const m = maglia(sacco()); this.R.scena.add(m); this.cadono.push(m) } this.cadono.forEach((m, i) => { m.visible = i < L.length; if (L[i]) { m.position.set(L[i].x, L[i].y, L[i].z); m.rotation.z = L[i].y * 0.7 } })
    const q = this.sacco; if (q && !this.saccoM) { const g = this.saccoM = new THREE.Group(), m = maglia(sacco()), o = maglia(orlo(0.36, 0.32, 0.07, 3)); m.rotation.set(0.5, 1, 0.9); m.position.y = -0.02; g.add(m, o); g.position.set(q.x, M.altezza(q.x, q.z), q.z); this.R.scena.add(g) } else if (!q && this.saccoM) { this.saccoM.removeFromParent(); this.saccoM = null }
  }
  urto(x, z) { return this.stato === 'giu' && hypot(x - this.x, z - this.z) < 1.05 ? [this.x, this.z] : null }
  salva() { const q = this.sacco; return q && !q.trovato ? { x: Math.round(q.x * 100) / 100, z: Math.round(q.z * 100) / 100 } : null }
  riprendi(q) { if (q && Number.isFinite(q.x) && Number.isFinite(q.z)) this.sacco = { x: q.x, z: q.z, eta: 0, trovato: false } }
  chiudi(tieniSacco) { this.stato = 'no'; this.tiene = false; this.congeda(); if (this.g) { this.g.removeFromParent(); this.cavo.removeFromParent(); this.cavo.geometry.dispose(); this.ombra.togli(); this.sfuma = undefined; this.lingue.forEach((f) => f.geometry.dispose()); if (this.piega) this.tela.geometry.dispose(); this.g = null } this.piega = this.rG = this.fune = null; this.steso = this.botto = false; this.lancia = null; if (!tieniSacco) this.sacco = null }
}
const PUGNI = [0, 1].map(() => ({ p: new THREE.Vector3(), asse: new THREE.Vector3() }))
const GIRO = [0, 1, 2, 3, 4, 5, 6, 7].flatMap((j) => [cos(j * PI / 4), sin(j * PI / 4)])
const vicinoA = (e, d) => e.tiene || hypot(e.x - d.x, e.z - d.z) < 60
const R0 = (A) => { const h = A?.mano?.(1); return h && Number.isFinite(h.x) && abs(h.x) > 0.01 ? h : null }
/** Un tubo sottile a k sezioni da l lati, con la sostanza della corda: i punti li mette fila(). */
function tuboFune(k, l) { const g = new THREE.CylinderGeometry(1, 1, 1, 6, 1), m = sacco(), G = m.attributes, n = k * l, o = new THREE.BufferGeometry(), I = []; g.dispose(); const A = (z) => new Float32Array(n * z); o.setAttribute('position', new THREE.BufferAttribute(A(3), 3)); o.setAttribute('normal', new THREE.BufferAttribute(A(3), 3)); const C = A(4), T = A(4), U = A(2); for (let i = 0; i < n; i++) { C.set([0.78, 0.70, 0.52, 0], i * 4); T.set([(i % l) / l * 2, floor(i / l) * 9, 11, 0], i * 4); U.set([G.uv.array[0], G.uv.array[1]], i * 2) } o.setAttribute('color', new THREE.BufferAttribute(C, 4)); o.setAttribute('grana', new THREE.BufferAttribute(T, 4)); o.setAttribute('vento', new THREE.BufferAttribute(A(4), 4)); o.setAttribute('uv', new THREE.BufferAttribute(U, 2)); for (let i = 0; i + 1 < k; i++) for (let j = 0; j < l; j++) { const a = i * l + j, b = i * l + (j + 1) % l; I.push(a, b, a + l, b, b + l, a + l) } o.setIndex(I); return o }
