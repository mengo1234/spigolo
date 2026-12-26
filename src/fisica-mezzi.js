// Come si muovono i mezzi pesanti: la motoslitta (260 kg più chi la guida) e il gatto delle nevi (9 tonnellate). Solo conti, niente disegno: si provano
// a tavolino con prove/fisica-mezzi.mjs. `T.h(x, z)` è la quota della neve, `T.fresca(x, z)` quanto è soffice (0 battuta … 1 alta).
// Rotta 0 = nord (−z), + = est, come per chi scia. Rollio + = la cima va a destra; beccheggio + = muso in su.
export const G = 9.81
const limita = (v, a, b) => Math.min(b, Math.max(a, v)), verso = (a) => Math.atan2(Math.sin(a), Math.cos(a)), tende = (dt, k) => 1 - Math.exp(-dt * k)

export const SLITTA = { massa: 340, vuota: 260, potenza: 60000, massima: 29, indietro: 2.6, baricentro: 0.55, mezza: 0.47, inerzia: 0.42, davanti: 1.42, dietro: -1.5, largo: 0.56, alto: 1.2 }
export const GATTO = { massa: 9000, massima: 5.6, indietro: 3.2, spinta: 1.5, giro: 0.62, davanti: 1.95, dietro: -3.5, largo: 1.98, lama: 2.15, lamaZ: 3.35, alto: 2.8 }

class Mezzo {
  constructor(T) { this.T = T; this.eventi = []; this.metti(0, 0, 0) }
  metti(x, z, rotta, v = 0) { Object.assign(this, { x, z, rotta, vx: Math.sin(rotta) * v, vz: -Math.cos(rotta) * v, vy: 0, om: 0, rollio: 0, wr: 0, becco: 0, wb: 0, aria: false, tAria: 0, sterzo: 0, pende: [0, 0], y: this.T.h(x, z), giu: false, molla: 0, wm: 0, cingolo: 0 }); this.suolo(1); return this }
  get v() { return this.vx * Math.sin(this.rotta) - this.vz * Math.cos(this.rotta) }
  get lato() { return this.vx * Math.cos(this.rotta) + this.vz * Math.sin(this.rotta) }
  /** Cambia la velocità lungo il muso (urti, frenate). */
  frena(v) { const l = this.lato, s = Math.sin(this.rotta), c = Math.cos(this.rotta); this.vx = s * v + c * l; this.vz = -c * v + s * l }
}

export class Slitta extends Mezzo {
  suolo(k) {
    const T = this.T, s = Math.sin(this.rotta), c = Math.cos(this.rotta), { x, z } = this, a = T.h(x + s, z - c), b = T.h(x - s, z + c), d = T.h(x + c * 0.5, z + s * 0.5), e = T.h(x - c * 0.5, z - s * 0.5)
    this.pende[0] += ((a - b) / 2 - this.pende[0]) * k; this.pende[1] += (d - e - this.pende[1]) * k; return (a + b) * 0.2 + (d + e) * 0.15 + T.h(x, z) * 0.3
  }
  /** c: { gas −1 … 1, sterzo −1 … 1, freno } */
  passo(dt, c) { const n = Math.max(1, Math.ceil(Math.min(dt, 0.1) / 0.0125)), h = Math.min(dt, 0.1) / n; for (let i = 0; i < n && !this.giu; i++) this.poco(h, c) }
  poco(h, { gas = 0, sterzo = 0, freno = false }) {
    const S = SLITTA, m = S.massa, s = Math.sin(this.rotta), c = Math.cos(this.rotta), fr = this.T.fresca(this.x, this.z); let vf = this.v, vl = this.lato; this.sterzo += (sterzo - this.sterzo) * tende(h, 9)
    const av = this.pende[0], la = this.pende[1], piano = 1 / Math.sqrt(1 + av * av + la * la); let aL = 0
    if (!this.aria) {
      // avanti: la potenza finché il cingolo tiene; nella fresca tiene meno e affonda
      const mu = 0.95 - 0.3 * fr, presa = mu * 0.82 * G * piano; let a = 0
      if (gas > 0) a = vf < -0.4 ? 0.5 * G : Math.min(S.potenza / (m * Math.max(3, vf)), presa) * gas * Math.max(0, 1 - (vf / S.massima) ** 4)
      else if (gas < 0) a = vf > 0.5 ? 0.62 * G * gas * piano : vf > -S.indietro ? 2.6 * gas : 0
      if (freno) a = a * 0.35 - Math.sign(vf) * Math.min(Math.abs(vf) / h, 0.30 * G)
      const spinto = Math.min(0.94, Math.abs(a) / (mu * G)); this.pattina = gas > 0 ? spinto * limita(1 - vf / 14, 0, 1) : 0
      const attrito = 0.35 + 1.1 * fr + 0.0018 * vf * vf + (Math.abs(gas) < 0.05 ? 1.5 : 0), giu = -G * av * piano
      if (Math.abs(vf) < 0.25 && Math.abs(gas) < 0.05 && Math.abs(giu) < 0.55 * G) vf = 0 // il cingolo fermo tiene
      else { const p = vf; vf += (a + giu) * h; const f = attrito * h; vf = Math.abs(vf) <= f && Math.sign(p) !== Math.sign(a + giu) ? 0 : vf - Math.sign(vf) * Math.min(Math.abs(vf), f) }
      // di lato: pattini e cingolo tengono finché possono, poi si derapa. Col freno tirato la coda va via; nella fresca, di traverso, ci si inciampa
      const tiene = (freno ? 0.26 : 0.86 * Math.sqrt(1 - spinto * spinto * 0.86)) + (Math.abs(vl) > 4 ? 0.55 * fr * limita((Math.abs(vl) - 4) / 3, 0, 1) : 0)
      vl -= G * la * piano * h; aL = -Math.sign(vl) * Math.min(Math.abs(vl) / h, tiene * G * piano); vl += aL * h
      // il muso: la curva che chiedono i pattini, fin dove tengono; di traverso il muso torna verso dove si va
      const chiede = vf * this.sterzo * 0.235 / (1 + (vf / 15) ** 2), regge = 0.8 * G * piano / Math.max(2, Math.abs(vf)), vuole = freno ? this.sterzo * Math.min(1.9, Math.abs(vf) * 0.3) : limita(chiede, -regge, regge) * (1 + 0.45 * this.pattina)
      const deriva = Math.abs(vf) > 3 ? Math.atan2(vl, Math.abs(vf)) : 0; this.om += (vuole + (freno ? 0.25 : 1.1) * deriva - this.om) * tende(h, freno ? 4.5 : 7)
      this.vx = s * vf + c * vl; this.vz = -c * vf + s * vl
    } else { this.om *= Math.exp(-h * 0.5); this.pattina = Math.max(0, gas); this.wb += 0.5 * gas * h * 0.6 }
    this.lat = aL
    // il rollio: la forza di lato sta in basso, il peso in alto. Chi guida si sporge dentro la curva e guadagna un poco
    if (this.aria) { this.rollio += this.wr * h; this.wr += (-this.rollio * 2.2 - this.sterzo * 0 - this.wr * 0.9) * h } else {
      const t = -aL * S.baricentro, sporge = 0.17 * Math.abs(this.sterzo) * limita(Math.abs(vf) / 5, 0, 1), segno = Math.sign(this.rollio || t), dentro = Math.sign(this.sterzo) === -segno ? sporge : 0
      const f = this.rollio, torna = G * ((S.mezza + dentro) * Math.cos(f) - S.baricentro * Math.abs(Math.sin(f)))
      if (!f) { if (Math.abs(t) > torna) { this.wr += (t - segno * torna) / S.inerzia * h; this.rollio = this.wr * h } else this.wr = 0 } else { this.wr += (t - segno * torna) / S.inerzia * h; this.wr *= Math.exp(-h * 0.8); const g = f + this.wr * h; if (g * f <= 0) { this.wr = Math.abs(this.wr) > 1.2 ? -this.wr * 0.15 : 0; this.rollio = 0 } else this.rollio = g }
    }
    if (Math.abs(this.rollio) > 1.05) return this.ribalta(Math.sign(this.rollio))
    this.rotta += this.om * h; this.x += this.vx * h; this.z += this.vz * h; this.cingolo += (vf + this.pattina * 7) * h
    // su e giù: si vola quando la neve scappa da sotto più in fretta di quanto si cade
    const terra = this.suolo(this.aria ? 1 : tende(h, 26)), vola = this.y + this.vy * h - 0.5 * G * h * h
    if (vola > terra + (this.aria ? 0 : 0.012 + 0.004 * Math.abs(vf))) { this.vy -= G * h; this.y = vola; if (!this.aria) { this.aria = true; this.tAria = 0; this.wb = limita(this.wb, -0.5, 0.5) } this.tAria += h; this.becco += this.wb * h; this.wb *= Math.exp(-h * 0.4) } else {
      const su = (terra - this.y) / h, colpo = this.aria ? Math.max(0, this.pende[0] * vf - this.vy) * piano : 0
      if (this.aria) { const t = this.tAria, storto = Math.abs(verso(this.becco - Math.atan(this.pende[0]))); this.aria = false; this.vy = this.pende[0] * vf; this.wm -= colpo * 0.75
        if (t > 0.18) this.eventi.push({ tipo: 'atterra', forza: colpo, t }); if (Math.abs(this.rollio) > 0.75 || storto > 0.95) return this.ribalta(Math.sign(this.rollio) || 1); if (colpo > 4) this.frena(this.v * limita(1 - (colpo - 4) * 0.06, 0.4, 1)) } else this.vy += (limita(su, -30, 14) - this.vy) * tende(h, 40)
      this.y = terra; const b = Math.atan(this.pende[0]); this.wb = (b - this.becco) * 9; this.becco += (b - this.becco) * tende(h, 14)
    }
    // le sospensioni: si schiacciano all'atterraggio, il muso si alza col gas
    this.wm += (-this.molla * 190 - this.wm * 15) * h; this.molla = limita(this.molla + this.wm * h, -0.16, 0.09)
  }
  ribalta(lato) { this.giu = true; this.eventi.push({ tipo: 'ribalta', lato, v: Math.hypot(this.vx, this.vz) }) }
}

export class Gatto extends Mezzo {
  suolo(k) { // il piano dei due cingoli: sei punti
    const T = this.T, s = Math.sin(this.rotta), c = Math.cos(this.rotta), { x, z } = this, p = (a, l) => T.h(x + s * a + c * l, z - c * a + s * l), Q = this.punti ??= [0, 0, 0, 0, 0, 0]
    Q[0] = p(1.7, -1.42); Q[1] = p(1.7, 1.42); Q[2] = p(0, -1.42); Q[3] = p(0, 1.42); Q[4] = p(-1.7, -1.42); Q[5] = p(-1.7, 1.42)
    const av = (Q[0] + Q[1] - Q[4] - Q[5]) / 6.8, la = (Q[1] + Q[3] + Q[5] - Q[0] - Q[2] - Q[4]) / 8.52; this.pende[0] += (limita(av, -1.1, 1.1) - this.pende[0]) * k; this.pende[1] += (limita(la, -1, 1) - this.pende[1]) * k
    const media = (Q[0] + Q[1] + Q[2] + Q[3] + Q[4] + Q[5]) / 6; return Math.max(media, (Q[2] + Q[3]) / 2 - 0.12) // sul dosso si appoggia in mezzo
  }
  /** c: { gas, sterzo, carico: quanta neve sta spingendo, m³ } */
  passo(dt, c) { const n = Math.max(1, Math.ceil(Math.min(dt, 0.1) / 0.02)), h = Math.min(dt, 0.1) / n; for (let i = 0; i < n; i++) this.poco(h, c) }
  poco(h, { gas = 0, sterzo = 0, carico = 0 }) {
    const K = GATTO, s = Math.sin(this.rotta), c = Math.cos(this.rotta), av = this.pende[0]; let v = this.v; this.sterzo += (sterzo - this.sterzo) * tende(h, 5)
    // l'idraulica tiene la velocità chiesta: in salita e con la neve davanti ne ha meno, da fermo non scivola
    const sale = av * Math.sign(gas || 1), piena = (gas > 0 ? K.massima : K.indietro) * limita(1 - 0.75 * Math.max(0, sale), 0.12, 1) * limita(1 - 0.055 * carico, 0.4, 1), vuole = sale > 0.95 && gas ? 0 : piena * gas
    const a = limita((vuole - v) * 2.6, -(gas ? K.spinta * 1.6 : 3), K.spinta); v += a * h; if (!gas && Math.abs(v) < 0.03) v = 0; this.spinge = a
    const perde = Math.abs(this.pende[1]) > 0.7 ? -G * this.pende[1] * 0.12 * h : 0, vl = (this.lato + perde) * Math.exp(-h * 9)
    const giro = this.sterzo * K.giro * (1 - 0.2 * Math.min(1, Math.abs(v) / K.massima)); this.om += (giro - this.om) * tende(h, 3.2); this.vx = s * v + c * vl; this.vz = -c * v + s * vl
    this.rotta += this.om * h; this.x += this.vx * h; this.z += this.vz * h
    const terra = this.suolo(tende(h, 5)); if (this.y > terra + 0.03) { this.vy -= G * h; this.y = Math.max(terra, this.y + this.vy * h); if (this.y === terra) { if (this.vy < -1.2) { this.eventi.push({ tipo: 'tonfo', forza: -this.vy }); this.wm += this.vy * 0.25 } this.vy = 0 } } else { this.y += (terra - this.y) * tende(h, 9); this.vy = 0 }
    this.becco += (Math.atan(this.pende[0]) - this.becco) * tende(h, 6); this.rollio += (-Math.atan(this.pende[1]) - this.rollio) * tende(h, 6)
    this.giri ??= [0, 0]; this.giri[0] += (v + this.om * 1.42) * h; this.giri[1] += (v - this.om * 1.42) * h // ogni cingolo per conto suo
    this.wm += (-this.molla * 90 - this.wm * 9 - a * 0.05) * h; this.molla = limita(this.molla + this.wm * h, -0.08, 0.05)
  }
}
