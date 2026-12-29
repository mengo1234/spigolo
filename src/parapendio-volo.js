// Il volo in parapendio, senza grafica: una vela da 27 m² sopra una persona appesa a sette metri. Portanza e resistenza vere, il corpo che pendola sotto,
// i freni che rallentano e poi stallano, il peso spostato che fa girare, il colpo di freni che appoggia piano a terra.
//   v.passo(dt, { peso, freno, spinta })   peso −1..1 (+ destra) · freno 0..1 · spinta 0..1 (la pedalina: più veloce e più giù)
//   v.fase  'stesa' → 'gonfia' → 'corsa' → 'vola' → 'giu'   ·   v.stato 'bene' | 'stallo' | 'riprende' | 'chiusa'
import { limita, liscio } from './parapendio-aria.js'
const { hypot, sin, cos, max, min, exp, atan2, sqrt, abs, sign, PI } = Math, g = 9.81
export const VELA = { massa: 98, ala: 27, densa: 1.02, cavi: 6.7, cl: 0.62, clFreno: 0.98, clMax: 1.6, cd: 0.041, cdLift: 0.062, freno: 0.94, regge: 1.15, gonfia: 2.3, corre: 7.2, peso: 0.34, tira: 0.30, duro: 3.4, brutto: 5.6 } // chili · m² · aria in quota · metri di funi · portanze · resistenze · dove comincia lo stallo e per quanto regge · secondi per portarla sopra la testa · quanto si corre · rollio dal peso e dai freni · m/s verticali: si sente, si cade
export const FASI = ['stesa', 'gonfia', 'corsa', 'vola', 'giu']
const verso = (a) => atan2(sin(a), cos(a))

export class Volo {
  /** suolo(x, z): la neve. aria: AriaDiVolo (o niente: aria ferma). sci: scivola invece di correre. */
  constructor({ suolo, aria = null, sci = true, caso = Math.random }) { Object.assign(this, { suolo, aria, sci, caso }); this.eventi = []; this.w = [0, 0, 0]; this.azzera() }
  azzera() { Object.assign(this, { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, rotta: 0, rollio: 0, vr: 0, freno: 0, peso: 0, spinta: 0, fase: 'stesa', stato: 'bene', t: 0, ts: 0, su: 0, becco: 0, vb: 0, pendolo: 0, vp: 0, carico: 1, va: 0, troppo: 0, posa: false, chiusa: 0, lato: 1, guasto: 0, alto: 0, h: 0, sale: 0, massimo: 0, durata: 0, strada: 0, daTerra: 0 }); this.eventi.length = 0 }
  metti(x, z, rotta, v = 0) { this.azzera(); this.x = x; this.z = z; this.y = this.suolo(x, z); this.rotta = rotta; this.vx = sin(rotta) * v; this.vz = -cos(rotta) * v; return this }
  dici(tipo, q = {}) { this.eventi.push({ tipo, ...q }) }
  pende() { const e = 1.4, s = this.suolo, y = s(this.x, this.z); return [(s(this.x + e, this.z) - s(this.x - e, this.z)) / (2 * e), (s(this.x, this.z + e) - s(this.x, this.z - e)) / (2 * e), y] }
  /** Tira le bretelle: la vela comincia a salire. */
  tira() { if (this.fase !== 'stesa') return false; this.fase = 'gonfia'; this.t = 0; this.dici('tira'); return true }
  passo(dt, c = {}) { dt = min(dt, 0.1); const n = max(1, Math.ceil(dt / 0.0125)); for (let i = 0; i < n; i++) this.mezzo(dt / n, c) }
  mezzo(dt, c) {
    this.t += dt; const va = (k, a, tempo) => { this[k] += (a - this[k]) * (1 - exp(-dt / tempo)) }; va('freno', limita(c.freno ?? 0, 0, 1), 0.13); va('peso', limita(c.peso ?? 0, -1, 1), 0.22); va('spinta', limita(c.spinta ?? 0, 0, 1), 0.4)
    if (this.fase === 'stesa') return void this.terra(dt, 0)
    this.aria?.in(this.x, this.y + 4, this.z, this.w); const W = this.w
    if (this.fase === 'gonfia') { // sale se l'aria le entra: camminando in avanti e col vento in faccia
      const fronte = this.vx * sin(this.rotta) - this.vz * cos(this.rotta) - (W[0] * sin(this.rotta) - W[2] * cos(this.rotta)); this.su = min(1, this.su + dt / VELA.gonfia * limita(0.35 + fronte * 0.24, 0.12, 1.7)); this.terra(dt, 2.6 + 1.4 * this.su); if (this.su >= 1) { this.fase = 'corsa'; this.t = 0; this.dici('sopra') } else if (this.t > 9) { this.fase = 'giu'; this.t = 0; this.dici('ricade') } return
    }
    if (this.fase === 'giu') { this.su = max(0, this.su - dt * 0.75); this.rollio *= exp(-dt * 3); this.becco *= exp(-dt * 2); return void this.terra(dt, 0) }
    this.vola(dt, W, c)
  }
  /** Coi piedi o con gli sci sulla neve. passo: a che velocità si vuole andare correndo. */
  terra(dt, passo) {
    const [a, b, y] = this.pende(), S = sin(this.rotta), C = -cos(this.rotta), giu = -(a * S + b * C); let v = this.vx * S + this.vz * C
    if (this.sci) { v += (g * giu / hypot(1, giu) - 0.35 - 0.006 * v * v) * dt; if (passo > v) v = min(passo, v + 3.2 * dt); else if (!passo) v = max(0, v - 2.4 * dt) } else v += (passo - v) * (1 - exp(-dt * 2.2))
    this.vx = S * v; this.vz = C * v; this.vy = -giu * v; this.x += this.vx * dt; this.z += this.vz * dt; this.y = this.suolo(this.x, this.z); this.h = 0; void y
  }
  vola(dt, W, c) {
    const S0 = sin(this.rotta), C0 = -cos(this.rotta), ax = this.vx - W[0], ay = this.vy - W[1], az = this.vz - W[2], V = max(0.5, hypot(ax, ay, az)), q = 0.5 * VELA.densa * VELA.ala * V * V, terra = this.fase === 'corsa', b = terra ? max(this.freno, 0.44) : this.freno; this.va = V
    // quanto porta: freni giù piega il bordo di dietro, la pedalina abbassa il muso
    let cl = VELA.cl * (1 - 0.34 * this.spinta) + VELA.clFreno * b ** 1.15; const vMin = sqrt(2 * VELA.massa * g / (VELA.densa * VELA.ala * VELA.clMax))
    if (this.stato === 'bene' || this.stato === 'chiusa') { // troppo piano: la vela cede e cade all'indietro
      const cede = b > VELA.freno ? 1 : b > 0.72 && V < vMin * 0.93 ? 0.9 : -1.6; if (b < 0.6 || this.h > 40) { if (this.posa) this.troppo = min(this.troppo, VELA.regge * 0.4); this.posa = false } /* chi molla i freni non deve stallare per la frenata di prima */ else if (this.h < 7) this.posa = true; this.troppo = limita(this.troppo + cede * dt, 0, this.posa ? 4 : 2.2); if (this.troppo > VELA.regge && !this.posa && !terra) { this.stato = 'stallo'; this.ts = 0; this.troppo = 0; this.dici('stallo', { h: this.h }) } // chi frena a fondo da meno di sette metri si sta posando: non precipita, anche se il pendio gli scende sotto
    }
    let cd = VELA.cd + VELA.cdLift * cl * cl + 0.035 * b ** 3 + 0.012 * this.spinta
    if (this.posa && !terra) { const k = liscio(VELA.regge, 3, this.troppo); cl *= 1 - 0.12 * k; cd += 0.34 * k } // tenuta a lungo, la vela scende dritta come un paracadute
    this.ts += dt
    if (this.stato === 'stallo') { cl = 0.34; cd = 1.0; this.vb += (-0.75 - this.becco) * 22 * dt; if (b < 0.35 && this.ts > 0.35) { this.stato = 'riprende'; this.ts = 0; this.vb += 2.6; this.dici('riprende') } }
    else if (this.stato === 'riprende') { const k = liscio(0.15, 1.5, this.ts); cl = 0.22 + (cl - 0.22) * k; cd = 0.35 + (cd - 0.35) * liscio(0, 0.8, this.ts); if (this.ts > 1.6) { this.stato = 'bene'; this.dici('ripresa', { h: this.h }) } }
    // un colpo d'aria da sopra con la vela scarica: mezza ala si chiude e gira da quella parte
    const calo = (this.wy0 ?? W[1]) - W[1]; this.wy0 = W[1]; this.colpo = (this.colpo ?? 0) * exp(-dt * 3.5) + max(0, calo); if (this.stato === 'bene' && !terra && this.colpo > 2.5 && b < 0.18 && this.h > 25) { this.stato = 'chiusa'; this.ts = 0; this.chiusa = 0.5; this.lato = this.caso() < 0.5 ? -1 : 1; this.colpo = 0; this.dici('chiude', { lato: this.lato }) }
    if (this.stato === 'chiusa') { const aiuta = b > 0.2 && b < 0.8 ? 2.2 : 0.7; this.chiusa -= dt * 0.28 * aiuta; cl *= 1 - 0.55 * max(0, this.chiusa); cd += 0.10 * max(0, this.chiusa); if (this.chiusa <= 0) { this.chiusa = 0; this.stato = 'bene'; this.dici('riapre') } }
    if (cl > VELA.clMax) cl = VELA.clMax
    // rollio: il peso sposta il seggiolino, il freno interno frena mezza ala
    const vuole = limita(this.peso * (VELA.peso + VELA.tira * limita(0.45 + b, 0, 1)) + this.lato * this.chiusa * 0.8, -0.72, 0.72); this.vr += ((vuole - this.rollio) * 5.2 - this.vr * 3.6) * dt; this.rollio += this.vr * dt
    // forze: la portanza sta di traverso all'aria e si inclina col rollio
    const ux = ax / V, uy = ay / V, uz = az / V, o = hypot(ux, uz) || 1e-6, rx = -uz / o, rz = ux / o, nx = -ux * uy / o, ny = o, nz = -uz * uy / o, cr = cos(this.rollio), sr = sin(this.rollio), L = q * cl, D = q * cd
    const m = VELA.massa, Fx = L * (nx * cr + rx * sr) - D * ux, Fy = L * ny * cr - D * uy, Fz = L * (nz * cr + rz * sr) - D * uz; this.carico += (hypot(Fx, Fy, Fz) / (m * g) - this.carico) * (1 - exp(-dt * 9))
    const vy0 = this.vy; this.vx += Fx / m * dt; this.vy += (Fy / m - g) * dt; this.vz += Fz / m * dt
    // il corpo sotto la vela smorza le salite e discese a onda
    if (this.stato !== 'stallo') { const k = 1 - exp(-dt * 0.55); this.vy += (W[1] - this.scende(V, cl, cd) - this.vy) * k * 0.6 }
    const vo = hypot(this.vx - W[0], this.vz - W[2]); if (vo > 1.2 && this.stato !== 'stallo') this.rotta += verso(atan2(this.vx - W[0], -(this.vz - W[2])) - this.rotta) * (1 - exp(-dt * 7)); else if (this.stato === 'stallo') this.rotta += this.peso * 0.8 * dt
    // il pendolo: quando si frena si va avanti, quando si accelera si resta indietro; la vela fa il contrario
    const acc = ((this.vx * S0 + this.vz * C0) - (this.v0 ?? (this.vx * S0 + this.vz * C0))) / dt; this.v0 = this.vx * sin(this.rotta) - this.vz * cos(this.rotta); this.vb += (-(this.becco - limita(-0.10 * b + 0.05 * this.spinta, -0.3, 0.2)) * 7 - this.vb * 2.6 - limita(acc, -12, 12) * 0.05) * dt; this.becco = limita(this.becco + this.vb * dt, -1.15, 0.8)
    this.vp += (-this.pendolo * g / VELA.cavi * 1.6 - this.vp * 1.1 - limita(acc, -12, 12) * 0.10) * dt; this.pendolo = limita(this.pendolo + this.vp * dt, -0.7, 0.7); void vy0
    const x0 = this.x, z0 = this.z; this.x += this.vx * dt; this.y += this.vy * dt; this.z += this.vz * dt; const [pa, pb, y] = this.pende(); this.h = this.y - y; this.strada += hypot(this.x - x0, this.z - z0); this.sale += (this.vy - this.sale) * (1 - exp(-dt * 1.6))
    if (this.fase === 'corsa') this.corsa(dt, pa, pb, y, c); else { this.durata += dt; this.alto = max(this.alto, this.h); if (this.h <= 0 && this.durata > 0.05) this.tocca(pa, pb, y) }
  }
  /** Quanto si scende in aria ferma con questo assetto. */
  scende(V, cl, cd) { return V * cd / hypot(cl, cd) }
  /** Ancora a terra, con la vela sopra la testa: si corre finché porta. */
  corsa(dt, a, b, y, c) {
    const S = sin(this.rotta), C = -cos(this.rotta), giu = -(a * S + b * C), ferma = (c.freno ?? 0) > 0.9 && this.t > 0.6
    if (this.h > 0) { this.daTerra += dt; if (this.h > 0.15 && this.daTerra > 0.3) { this.fase = 'vola'; this.durata = 0; this.yv = this.y; this.dici('stacca', { v: this.va }) } return } // i piedi sfiorano: ancora un passo e si vola
    this.daTerra = 0; this.y = y; let v = this.vx * S + this.vz * C; const vai = ferma ? 0 : VELA.corre * (0.8 + 0.3 * limita(giu * 3, 0, 1)); if (this.sci) v += (g * giu / hypot(1, giu) - 0.2) * dt
    if (ferma) v = max(0, v - 4 * dt); else if (v < vai) v = min(vai, v + (this.sci ? 3.6 : 6.5) * dt);  this.rotta += this.peso * 0.55 * dt; this.vx = S * v; this.vz = C * v; this.vy = max(this.vy, -giu * v); this.durata = 0
    if (ferma && v < 0.4 || this.t > 22) { this.fase = 'giu'; this.t = 0; this.dici('rinuncia') }
  }
  /** I piedi toccano: conta quanto si scendeva rispetto alla neve e quanto si correva. */
  tocca(a, b, y) {
    if (this.durata < 3 && this.freno < 0.8 && this.stato === 'bene' && -(-a * this.vx + this.vy - b * this.vz) / hypot(a, 1, b) < VELA.duro) { this.fase = 'corsa'; this.t = min(this.t, 12); this.y = y; this.h = 0; this.daTerra = 0; return } // un balzo in rincorsa non è un atterraggio
    const S = sin(this.rotta), C = -cos(this.rotta), l = hypot(a, 1, b), botta = max(0, -(-a * this.vx + this.vy - b * this.vz) / l), corre = hypot(this.vx, this.vz), storto = abs(this.rollio), troppo = this.sci ? 15 : 8.5
    const come = botta > VELA.brutto || this.stato === 'stallo' && botta > 4 || storto > 0.5 && botta > 1.5 || corre > troppo ? 'brutto' : botta > VELA.duro || corre > troppo * 0.8 || storto > 0.32 ? 'duro' : botta < 1.7 ? 'morbido' : 'bene'
    this.y = y; this.h = 0; this.fase = 'giu'; this.t = 0; this.colpo0 = botta; const v = max(0, this.vx * S + this.vz * C); this.vx = S * v; this.vz = C * v; this.vy = 0; this.dici('atterra', { come, botta, corre, storto, durata: this.durata, strada: this.strada, dislivello: (this.yv ?? y) - y })
  }
  get v() { return hypot(this.vx, this.vz) }
}
