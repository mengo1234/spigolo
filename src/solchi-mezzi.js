// I mezzi non dipingono solo la neve: ci affondano. La motoslitta apre due tagli coi pattini e una trincea col cingolo, il gatto due piste larghe coi suoi.
// Sono gli stessi canali veri di chi scia (solchi.js): fondo, pareti, orli alzati. Le tacche dei tasselli le stampa sul fondo src/orme-mezzi.js.
import { Solchi, primaDelCoperchio } from './solchi.js'
import { limita } from './corpo.js'
import { GRANELLO, NUVOLA } from './spruzzi.js'

const caso = (a, b) => a + Math.random() * (b - a), liscio = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
/** Metri: quanto affonda sul battuto, quanto in più nella farina; avanti: dove tocca, dal centro del mezzo; punta: da lì al davanti; mezzo e largo come in solchi.js. */
export const AFFONDA = {
  pattini: { duro: 0.038, fresca: 0.13, avanti: 0.5, punta: 0.62, mezzo: 0.56, largo: 0.088, orlo: 0.03 },
  nastro: { duro: 0.05, fresca: 0.17, avanti: -0.62, punta: 0.72, mezzo: 0, largo: 0.215, orlo: 0.034 },
  cingoli: { duro: 0.075, fresca: 0.2, avanti: -0.7, punta: 2.35, mezzo: 1.47, largo: 0.61, orlo: 0.06 },
}
export class SolchiMezzi {
  constructor(mondo, quota) {
    const p = {}, m = (x, z) => mondo.piste.vicina(x, z, p).margine
    this.mondo = mondo; this.coppia = new Solchi(mondo.scena, mondo.matNeve, quota, m, 420); this.nastro = new Solchi(mondo.scena, mondo.matNeve, quota, m, 420); this.giu = 0; this.mezzo = null
  }
  /** Quanti metri fa finisce la parte scavata: da lì in poi basta l'impronta dipinta. */
  get lunghi() { return this.coppia.usa * 0.2 - 8 }
  alza() { this.coppia.azzera(); this.nastro.azzera(); this.ora = null }
  /**
   * q: il mezzo; f: la sua fisica; soffice 0–1; pari: sul battuto della fresa, niente canali. Torna { fondo, corre } per l'impronta sul fondo, o null se qui non si scava.
   * Il mezzo si abbassa di quanto scava (f.sotto), se no i pattini starebbero per aria sopra il loro solco.
   */
  segui(q, f, dt, soffice, pari) {
    const gatto = q.T.di === 'gatto', s = Math.sin(f.rotta), c = Math.cos(f.rotta), gira = Math.min(1, f.pattina ?? 0), no = f.aria || f.bagnato || pari || Math.abs(f.rollio ?? 0) > 0.7 || Math.abs(this.mondo.mossa?.quanto(f.x, f.z) ?? 0) > 0.012
    if (this.mezzo !== q) { this.alza(); this.mezzo = q; this.giu = 0; f.sotto = 0; primaDelCoperchio(q.visto.g) }
    const A = gatto ? AFFONDA.cingoli : AFFONDA.nastro, vuole = no ? 0 : A.duro + A.fresca * soffice + (gatto ? 0 : 0.07 * gira * (0.4 + soffice))
    this.giu += (vuole - this.giu) * (1 - Math.exp(-dt * (vuole > this.giu ? 5 : 14))); f.sotto = this.giu < 0.004 ? 0 : this.giu * 0.92
    if (no) { this.alza(); return null }
    const avanti = f.v >= -0.2 ? 1 : -1, piega = limita(f.sterzo ?? 0, -1, 1) * liscio(1, 7, Math.abs(f.v)), una = (S, P, prof) => {
      const a = avanti > 0 ? P.avanti : P.avanti - (gatto ? 0.6 : 0.35)
      S.segui({ x: f.x + s * a, z: f.z - c * a, dx: s * avanti, dz: -c * avanti, prof, mezzo: P.mezzo, largo: P.largo, orlo: P.orlo * (0.7 + 1.6 * soffice + 0.8 * Math.abs(piega)), fuori: -piega * avanti * 0.6, rotta: 0.22 + 0.5 * soffice, stretto: P === AFFONDA.pattini ? 0.7 * (1 - soffice) : 0, mucchio: 0, davanti: P.punta, molle: soffice }) }
    if (gatto) una(this.coppia, AFFONDA.cingoli, this.giu); else { una(this.nastro, AFFONDA.nastro, this.giu); una(this.coppia, AFFONDA.pattini, Math.min(this.giu, AFFONDA.pattini.duro + AFFONDA.pattini.fresca * soffice) * (1 + 0.35 * Math.abs(piega))) }
    return (this.ora = { fondo: this.giu, corre: (gatto ? this.coppia : this.nastro).s })
  }
  /** I pezzi che il cingolo strappa: la motoslitta li spara indietro quando pattina, dal gatto cadono le lastre pressate fra una costola e l'altra. */
  zolle(Z, f, dt, soffice, N, gatto) {
    const v = Math.abs(f.v), gira = Math.min(1, f.pattina ?? 0); if (!Z || f.aria || (v < 0.5 && gira < 0.1)) return
    const s = Math.sin(f.rotta), c = Math.cos(f.rotta), q = gatto ? 7 * liscio(0.3, 4, v) : (4 * liscio(3, 14, v) + 34 * gira + 10 * liscio(1.5, 5, Math.abs(f.lato ?? 0))) * (1 - 0.6 * soffice); let n = q * N * dt; n = Math.floor(n) + (Math.random() < n % 1 ? 1 : 0)
    for (let k = 0; k < n; k++) { const u = gatto ? (Math.random() < 0.5 ? -1 : 1) * 1.47 + caso(-0.55, 0.55) : caso(-0.2, 0.2), a = gatto ? -2.35 : -1.35, w = gatto ? caso(0.1, 0.6) : 1.5 + 7 * gira + caso(0, 1.5), t = Math.random()
      Z.lancia(f.x + s * a + c * u, f.y + (gatto ? caso(0.1, 0.8) : 0.12), f.z - c * a + s * u, (f.vx ?? s * f.v) * 0.45 - s * w + caso(-0.5, 0.5), gatto ? caso(0, 0.6) : caso(0.6, 2 + 2.6 * gira), (f.vz ?? -c * f.v) * 0.45 + c * w + caso(-0.5, 0.5), (gatto ? 0.018 : 0.010) + (gatto ? 0.075 : 0.05) * t ** 3, 9) }
  }
  /** Quello che i pattini buttano di lato: un filo basso da dritti, un ventaglio dal pattino di fuori in curva. */
  baffi(sp, f, dt, soffice, N) {
    const v = Math.abs(f.v); if (!sp || v < 1.5 || f.aria) return
    const s = Math.sin(f.rotta), c = Math.cos(f.rotta), piega = limita(f.sterzo ?? 0, -1, 1), q = liscio(1.5, 12, v)
    for (const l of [-1, 1]) {
      const fuori = Math.max(0, -l * piega), forza = q * (0.35 + 1.5 * fuori) * (0.5 + 0.9 * soffice) * N; let n = forza * 430 * dt; n = Math.floor(n) + (Math.random() < n % 1 ? 1 : 0)
      for (let k = 0; k < n; k++) { const nube = Math.random() < 0.22, a = caso(0.45, 1.1), u = l * (0.56 + 0.09), X = f.x + s * a + c * u, Z = f.z - c * a + s * u, w = l * caso(0.7, 2.2 + 3.4 * fuori + soffice), r = v * caso(0.55, 0.9)
        sp.lancia(X, f.y + 0.03, Z, s * r + c * w, caso(0.4, 1.3 + 1.7 * fuori + 0.8 * soffice), -c * r + s * w, nube ? caso(0.12, 0.3) : caso(0.010, 0.034), nube ? NUVOLA : GRANELLO, f.y - 0.12, nube ? 0.8 : undefined) }
      // in curva il taglio dello sci di fuori alza una lama di neve continua, che si rompe in alto
      const lama = fuori * q * (0.4 + soffice) * N; let m = lama * 260 * dt; m = Math.floor(m) + (Math.random() < m % 1 ? 1 : 0)
      for (let k = 0; k < m; k++) { const a = caso(-0.1, 0.9), u = l * 0.63, h = Math.random(); sp.lancia(f.x + s * a + c * u, f.y + 0.03, f.z - c * a + s * u, s * v * 0.72 + c * l * (1.6 + 3.2 * h), 1.2 + 3 * h, -c * v * 0.72 + s * l * (1.6 + 3.2 * h), h > 0.7 ? caso(0.16, 0.34) : caso(0.014, 0.05), h > 0.7 ? NUVOLA : GRANELLO, f.y - 0.14, h > 0.7 ? 0.75 : undefined, 0.8) }
    }
  }
  /** Dal cingolo: la motoslitta alza dietro un pennacchio (alto quando pattina o nella farina), il gatto una frangia che ricade dalle costole in cima al nastro. */
  coda(sp, f, dt, soffice, N, gatto) {
    const v = Math.abs(f.v), gira = Math.min(1, f.pattina ?? 0); if (!sp || f.aria || (v < 0.6 && gira < 0.1)) return
    const s = Math.sin(f.rotta), c = Math.cos(f.rotta), forza = gatto ? liscio(0.4, 5, v) * (0.4 + 0.8 * soffice) : (liscio(2, 16, v) * (0.35 + 0.9 * soffice) + 1.4 * gira); let n = forza * N * dt * (gatto ? 120 : 150); n = Math.floor(n) + (Math.random() < n % 1 ? 1 : 0)
    for (let k = 0; k < n; k++) { const nube = Math.random() < (gatto ? 0.14 : 0.24), h = Math.random(), a = gatto ? caso(-2.4, -2.15) : -1.38, u = gatto ? (Math.random() < 0.5 ? -1 : 1) * 1.47 + caso(-0.6, 0.6) : caso(-0.19, 0.19), y = gatto ? caso(0.15, 0.85) : caso(0.05, 0.2), w = gatto ? caso(0, 0.7) : (1.2 + 5 * gira + 0.12 * v) * (0.4 + h), su = gatto ? caso(-0.3, 0.7) : (0.7 + 2.4 * gira + 0.07 * v) * (0.4 + h)
      sp.lancia(f.x + s * a + c * u, f.y + y, f.z - c * a + s * u, s * (f.v * 0.5 - w) + caso(-0.4, 0.4), su, -c * (f.v * 0.5 - w) + caso(-0.4, 0.4), nube ? caso(0.18, 0.42) : caso(0.010, 0.036), nube ? NUVOLA : GRANELLO, f.y - 0.15, nube ? 0.55 : undefined) }
  }
}
