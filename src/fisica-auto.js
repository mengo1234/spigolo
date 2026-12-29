// Come va un'auto: due assi, quattro gomme invernali, un motore. Solo conti, niente disegno: si prova a tavolino con prove/fisica-auto.mjs.
// Le forze nascono dove la gomma tocca: striscia di lungo e di lato insieme, e quello che dà di lungo non lo dà più di lato. Da qui vengono da sole le ruote
// che pattinano in salita, la coda che parte col freno a mano o in discesa, il muso che va dritto a chi frena e sterza sul ghiaccio.
// Stessa faccia dei mezzi di fisica-mezzi.js (x z y rotta vx vz v lato pende rollio becco aria giu eventi passo): rotta 0 = nord (−z), + = est.
//   T.h(x, z) quota · T.fresca(x, z) 0 battuta … 1 alta · T.fondo(x, z) 'asfalto' | 'ghiaccio' | 'neve' (se manca: neve)
export const G = 9.81
const limita = (v, a, b) => Math.min(b, Math.max(a, v)), tende = (dt, k) => 1 - Math.exp(-dt * k), PASSO = 1 / 240

/** Quanto tiene la gomma (`mu`), quanto resta quando striscia, quanto striscia prima di dare il massimo (m/s, più una parte della velocità), quanto frena il fondo. */
export const FONDI = {
  asfalto: { mu: 0.94, striscia: 0.90, cede: 0.35, quota: 0.05, rotola: 0.014 },
  ghiaccio: { mu: 0.12, striscia: 0.82, cede: 0.30, quota: 0.05, rotola: 0.011 },
  battuta: { mu: 0.42, striscia: 0.90, cede: 0.45, quota: 0.09, rotola: 0.026 },
  fresca: { mu: 0.31, striscia: 0.95, cede: 0.60, quota: 0.14, rotola: 0.062 },
}
const VOCI = Object.keys(FONDI.asfalto)
/** Dalla neve battuta alla fresca si passa a poco a poco, mai di scatto. */
export function fondo(nome, fresca = 0, o = {}) { const A = FONDI[nome] ?? FONDI.battuta, k = nome === 'asfalto' || nome === 'ghiaccio' ? limita(fresca, 0, 1) * 0.35 : limita(fresca, 0, 1), B = FONDI.fresca; for (const v of VOCI) o[v] = A[v] + (B[v] - A[v]) * k; return o }

/** Le otto carrozzerie di auto.js: massa, motore (W), spinta massima alle ruote (N), quanta ne va davanti, altezza del peso. */
export const TIPI = {
  compatta: { massa: 1080, potenza: 55000, spinta: 4300, davanti: 1, alto: 0.52, massima: 42 }, 'due-volumi': { massa: 1280, potenza: 81000, spinta: 5400, davanti: 1, alto: 0.53, massima: 50 },
  berlina: { massa: 1500, potenza: 118000, spinta: 6600, davanti: 0, alto: 0.51, massima: 58 }, familiare: { massa: 1520, potenza: 110000, spinta: 6300, davanti: 1, alto: 0.55, massima: 54 },
  suv: { massa: 1830, potenza: 135000, spinta: 9000, davanti: 0.5, alto: 0.68, massima: 52 }, furgoncino: { massa: 1950, potenza: 90000, spinta: 7200, davanti: 1, alto: 0.80, massima: 42 },
  pickup: { massa: 2050, potenza: 125000, spinta: 9400, davanti: 0.42, alto: 0.74, massima: 46 }, fuoristrada: { massa: 1720, potenza: 95000, spinta: 9200, davanti: 0.5, alto: 0.76, massima: 40 },
}
const STERZO = 0.60, INDIETRO = 7, RUOTA = 46, BUCA = 0.85

export class Auto {
  /** `m`: il modello di macchine.json ({ nome, largo, lungo, assi: [[y, z, raggio], …] }). */
  constructor(T, m) {
    this.T = T; this.m = m; this.S = TIPI[m.nome] ?? TIPI['due-volumi']; this.a = m.assi[0][1]; this.b = -m.assi[1][1]; this.raggio = m.assi[0][2]; this.carreggiata = m.largo * 0.41; this.eventi = []; this.F = [{}, {}]; this.metti(0, 0, 0)
  }
  metti(x, z, rotta, v = 0) {
    Object.assign(this, { x, z, rotta, vx: Math.sin(rotta) * v, vz: -Math.cos(rotta) * v, vy: 0, om: 0, rollio: 0, becco: 0, aria: false, tAria: 0, sterzo: 0, volante: 0, pende: [0, 0], giu: false, molla: 0, wm: 0, cassa: [0, 0], wc: [0, 0], ruote: [v, v], giro: [0, 0], fuma: [0, 0], acc: 0, lat: 0, buca: 0, giri: 0, frena_: false, retro: false, su: 0 }); this.centro = null
    this.y = this.T.h(x, z); this.suolo(1); this.y = this.terra; this.becco = Math.atan(this.pende[0]); return this
  }
  get v() { return this.vx * Math.sin(this.rotta) - this.vz * Math.cos(this.rotta) }
  get lato() { return this.vx * Math.cos(this.rotta) + this.vz * Math.sin(this.rotta) }
  /** Cambia la velocità lungo il muso (urti). Le ruote la seguono. */
  frena(v) { const l = this.lato, s = Math.sin(this.rotta), c = Math.cos(this.rotta); this.vx = s * v + c * l; this.vz = -c * v + s * l; this.ruote[0] = this.ruote[1] = v }
  /** Quanto pattinano le ruote, 0 … 1: per il suono, la neve che vola e la guida. */
  get pattina() { return limita(Math.max(this.fuma[0], this.fuma[1]) / 6, 0, 1) }
  suolo(k) { // il piano dei quattro appoggi
    const { T, a, b, x, z } = this, w = this.carreggiata, s = Math.sin(this.rotta), c = Math.cos(this.rotta), p = (u, l) => T.h(x + s * u + c * l, z - c * u + s * l), A = p(a, -w), B = p(a, w), C = p(-b, -w), D = p(-b, w), L = a + b
    this.pende[0] += (limita((A + B - C - D) / (2 * L), -1.4, 1.4) - this.pende[0]) * k; this.pende[1] += (limita((B + D - A - C) / (4 * w), -1.4, 1.4) - this.pende[1]) * k
    const m = (A + B) / 2 * (b / L) + (C + D) / 2 * (a / L); return (this.terra = Math.max(m, T.h(x, z) - 0.16)) - this.buca * 0.13 // sul dosso la pancia tocca
  }
  /** c: { gas −1 … 1, sterzo −1 … 1, freno: il freno a mano, folle } */
  passo(dt, c) {
    // passi sempre uguali: a 30, 60 o 120 fotogrammi al secondo l'auto fa la stessa strada. Il resto si tiene per il prossimo giro.
    this.resto = Math.min((this.resto ?? 0) + Math.min(dt, 0.1), 0.12); while (this.resto >= PASSO - 1e-9 && !this.giu) { this.resto -= PASSO; this.poco(PASSO, c) }
  }
  poco(h, { gas = 0, sterzo = 0, freno = false }) {
    const { S, a, b, pende: P, ruote: R } = this, m = S.massa, L = a + b, I = m * a * b * 1.05, s = Math.sin(this.rotta), c = Math.cos(this.rotta); let vf = this.v, vl = this.lato
    // il volante: chi gira forte lo sterza meno, e quando la coda scappa le mani lo riportano da sole un po' verso dove si sta andando
    const va = Math.abs(vf), deriva = va > 2.5 && vf > 0 ? Math.atan2(vl, va) : 0, vuole = limita(sterzo, -1, 1) * STERZO / (1 + (va / 15) ** 1.6) + limita(deriva * 0.62 - this.om * 0.05, -0.42, 0.42) * limita((va - 2.5) / 4, 0, 1)
    this.sterzo += (limita(vuole, -STERZO, STERZO) - this.sterzo) * tende(h, 9); const d = this.sterzo, cd = Math.cos(d), sd = Math.sin(d); this.volante = d / STERZO
    if (this.aria) { this.om *= Math.exp(-h * 0.3); this.fuma[0] = this.fuma[1] = 0; this.vola(h, s, c); return }
    const piano = 1 / Math.sqrt(1 + P[0] * P[0] + P[1] * P[1]), peso = m * G * piano
    // il fondo sotto ciascun asse: metà auto può stare sull'asfalto e metà nella neve
    this.fresca = 0; for (const i of [0, 1]) { const u = i ? -b : a, x = this.x + s * u, z = this.z - c * u, fr = this.T.fresca(x, z); this.fresca += fr / 2; fondo(this.T.fondo?.(x, z) ?? 'battuta', fr, this.F[i]) }
    const tr = limita(this.acc * m * S.alto / L, -peso * 0.3, peso * 0.3), N = [Math.max(peso * 0.12, peso * b / L - tr), Math.max(peso * 0.12, peso * a / L + tr)]
    // gas, freno e retro: la stessa leva. In avanti si frena, da quasi fermi si va indietro
    let coppia = 0, frena = 0; const piu = gas > 0.02, meno = gas < -0.02, dondola = this.buca > 0.1 ? 9 : 0
    if (piu) { if (vf < -0.6 - dondola) frena = gas; else { coppia = gas; this.retro = false } } else if (meno) { if (vf > 0.6 + dondola) frena = -gas; else { coppia = gas; this.retro = true } }
    this.frena_ = frena > 0.05; let Fx = 0, Fy = 0, M = 0
    for (const i of [0, 1]) {
      const K = this.F[i], u0 = vf, w0 = vl + (i ? -b : a) * this.om, u = i ? u0 : u0 * cd + w0 * sd, w = i ? w0 : w0 * cd - u0 * sd, quota = i ? 1 - S.davanti : S.davanti; let T = 0
      if (coppia > 0) T = coppia * Math.min(S.spinta, S.potenza / Math.max(2.5, Math.abs(R[i]))) * quota * limita((Math.min(S.massima, va * 1.25 + 1.6 + 7.4 * coppia) - R[i]) / 3, 0, 1)
      else if (coppia < 0) T = coppia * S.spinta * 0.75 * quota * limita((R[i] + 0.5 - INDIETRO * coppia) / 2, 0, 1)
      else T = -Math.sign(R[i]) * Math.min(Math.abs(R[i]) * 160, 420) * quota // il motore trattiene
      // strisciata: di quanto la gomma scorre sul fondo, di lungo e di lato. Le gomme dietro sono un po' più consumate: sulla neve è la coda che parte
      const sl = R[i] - u, tot = Math.hypot(sl, w), cede = K.cede + K.quota * Math.max(Math.abs(u), 0), tiene = K.mu * N[i] * (i ? 0.92 : 1), oltre = tot / cede, forza = tiene * (oltre < 1 ? oltre * (2 - oltre) : 1 - (1 - K.striscia) * limita((oltre - 1) / 3, 0, 1)), k = tot > 1e-6 ? forza / tot : 2 * tiene / cede
      if (i && freno) R[1] = 0 // il freno a mano inchioda dietro
      else { // la ruota: motore, freno (senza bloccare: c'è l'antibloccaggio) e quello che le rende il fondo
        const J = RUOTA + (quota ? 22 : 0); let r = (R[i] + h / J * (T + k * u)) / (1 + h * k / J); if (frena) { const f = frena * tiene * 1.0 * h / J * 1.35, basso = Math.abs(u) * 0.88; r = Math.abs(r) > basso ? Math.sign(r) * Math.max(basso, Math.abs(r) - f * 3) : r } R[i] = r
      }
      const sv = R[i] - u, tt = Math.hypot(sv, w), kk = Math.min(k, tt > 1e-6 ? tiene / tt : k), fu = kk * sv, fw = -kk * w, fx = i ? fu : fu * cd - fw * sd, fy = i ? fw : fu * sd + fw * cd
      Fx += fx; Fy += fy; M += (i ? -b : a) * fy; this.fuma[i] = Math.abs(sv) > cede ? Math.abs(sv) : 0; this.giro[i] += R[i] * h / this.raggio
    }
    // il fondo che trattiene: la neve alta di più, e di traverso si accumula contro la fiancata
    const fr = this.fresca, rot = (this.F[0].rotola + this.F[1].rotola) / 2 * peso, aria = 0.42 * vf * va; let ff = Fx - aria - G * m * P[0] * piano, fl = Fy - G * m * P[1] * piano
    // la buca: chi pattina da fermo nella neve alta scava. Il fondo diventa una conca: si esce dondolando avanti e indietro, o col gas leggero che la spiana
    if (fr > 0.45 && va < 1.6 && Math.abs(gas) > 0.6 && this.pattina > 0.2) { if (!this.centro) this.centro = [this.x, this.z]; this.buca = Math.min(1, this.buca + h * 0.55 * this.pattina) } else if (this.buca > 0) this.buca = Math.max(0, this.buca - h * (0.05 + (Math.abs(gas) > 0.05 && Math.abs(gas) < 0.6 ? 0.22 : 0) + va * 0.12))
    if (this.buca > 0 && this.centro) { const o = (this.x - this.centro[0]) * s - (this.z - this.centro[1]) * c; if (Math.abs(o) > BUCA) { if (this.buca > 0.25) this.eventi.push({ tipo: 'esce-buca' }); this.buca = 0; this.centro = null } else ff -= m * G * 0.34 * this.buca * Math.sin(Math.PI * o / BUCA) } else this.centro = null
    const attrito = rot + peso * 0.10 * fr * limita(va / 9, 0, 1), ferma = va < 0.12 && Math.abs(vl) < 0.12
    if (ferma && !coppia && Math.hypot(ff - Fx, fl - Fy) < peso * (freno || frena || !gas ? (freno ? this.F[1].mu * N[1] / peso : (this.F[0].mu * N[0] + this.F[1].mu * N[1]) / peso) : 0) + rot) { vf = vl = 0; this.om *= Math.exp(-h * 20); R[0] = R[1] = 0; this.acc *= 0.9; this.lat *= 0.9 } else {
      const v0 = vf, l0 = vl; vf += ff / m * h; vf = Math.abs(vf) <= attrito / m * h ? 0 : vf - Math.sign(vf) * attrito / m * h; vl += fl / m * h; vl -= limita(vl, -1, 1) * fr * 0.09 * G * h
      this.om += (M / I - this.om * (0.35 + 1.1 * fr)) * h; this.om = limita(this.om, -2.9, 2.9); this.acc += (((vf - v0) / h + G * P[0] * piano) - this.acc) * tende(h, 14); this.lat += (((vl - l0) / h + G * P[1] * piano) - this.lat) * tende(h, 14)
    }
    this.vx = s * vf + c * vl; this.vz = -c * vf + s * vl; this.rotta += this.om * h; this.x += this.vx * h; this.z += this.vz * h
    this.giri += (limita(0.16 + (coppia ? 0.16 * Math.abs(coppia) : 0) + 0.68 * marcia(Math.max(Math.abs(R[0]) * (S.davanti > 0), Math.abs(R[1]) * (S.davanti < 1))), 0, 1) - this.giri) * tende(h, 8)
    // si appoggia, vola se il terreno scappa, si ribalta solo su un fianco ripidissimo o ricadendo storta
    const T1 = this.suolo(tende(h, 24)), y = this.y + this.vy * h - G * h * h / 2
    if (y > T1 + 0.05 + 0.004 * va) { this.aria = true; this.tAria = 0; this.vy -= G * h; this.y = y; this.wb = limita((Math.atan(P[0]) - this.becco) * 3, -0.35, 0.35) } else { this.vy += (limita((T1 - this.y) / h, -30, 14) - this.vy) * tende(h, 40); this.y += (T1 - this.y) * tende(h, 45); this.becco += (Math.atan(P[0]) - this.becco) * tende(h, 16) }
    const storta = Math.abs(P[1]) + Math.abs(this.lat) * 0.02; this.su = storta > 1.12 ? this.su + h : 0; if (this.su > 0.35) return this.ribalta(-Math.sign(P[1]))
    this.molle(h)
  }
  /** La cassa sulle molle: affonda il muso in frenata, si corica fuori dalla curva. */
  molle(h) {
    const [B, Q] = this.cassa, W = this.wc, vb = limita(this.acc * 0.0085, -0.07, 0.07), vr = limita(-this.lat * 0.0105, -0.085, 0.085); W[0] += ((vb - B) * 90 - W[0] * 9) * h; W[1] += ((vr - Q) * 80 - W[1] * 8) * h; this.cassa[0] += W[0] * h; this.cassa[1] += W[1] * h; this.rollio = this.cassa[1]
    this.wm += (-this.molla * 170 - this.wm * 13) * h; this.molla = limita(this.molla + this.wm * h, -0.11, 0.07)
  }
  vola(h, s, c) {
    this.x += this.vx * h; this.z += this.vz * h; this.rotta += this.om * h; this.vy -= G * h; this.y += this.vy * h; this.tAria += h; this.becco += this.wb * h; const T1 = this.suolo(1); this.molle(h); if (this.y > T1) return
    const vf = this.vx * s - this.vz * c, P = this.pende, colpo = Math.max(0, P[0] * vf - this.vy) / Math.sqrt(1 + P[0] ** 2), storto = Math.abs(this.becco - Math.atan(P[0])); this.aria = false; this.y = T1; this.vy = P[0] * vf; this.wm -= colpo * 0.45; if (this.tAria > 0.15) this.eventi.push({ tipo: 'atterra', forza: colpo, t: this.tAria })
    if (storto > 1.1 || Math.abs(P[1]) > 1.2) return this.ribalta(-Math.sign(P[1]) || 1); if (colpo > 6) this.frena(vf * limita(1 - (colpo - 6) * 0.05, 0.45, 1))
  }
  ribalta(lato) { this.giu = true; this.eventi.push({ tipo: 'ribalta', lato, v: Math.hypot(this.vx, this.vz) }) }
}
/** Dove sta l'ago dentro la marcia, 0 … 1, alla velocità delle ruote. */
export function marcia(v) { const M = [0, 5, 10, 17, 26, 37, 60]; let i = 1; while (i < M.length - 1 && v > M[i]) i++; return i === 1 ? limita(v / M[1], 0, 1) : limita(0.42 + 0.58 * (v - M[i - 1]) / (M[i] - M[i - 1]), 0, 1) }
