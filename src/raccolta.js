// Raccogliere la neve: ci si china, le mani a coppa affondano davanti e scavano verso di sé, poi ci si rialza pigiandola in fretta.
// Il solco resta: è scritto nella stessa neve delle impronte (impronta.js), con gli orli, le briciole che ci rotolano e il fondo compatto.
// Qui la posa (solo conti: x a destra, y in su, −z avanti) e lo scavo. Tutto dura poco meno di due secondi.
import { limita } from './corpo.js'
import { liscio, misto } from './posa-piedi.js'
import { GRANELLO, NUVOLA } from './spruzzi.js'

/** Secondi: le mani entrano nella neve, scavano fino a `esce`, ci si rialza fino a `su`, la palla è fatta a `fine`. */
const LENTO = 1.5, VELOCE = { entra: 0.17, esce: 0.42, su: 0.66, fine: 1.16 } // le pose sono scritte sui tempi svelti: qui si rallentano tutte insieme
export const RACCOLTA = Object.fromEntries(Object.entries(VELOCE).map(([k, v]) => [k, v * LENTO]))
const caso = (a, b) => a + (b - a) * Math.random(), R = 0.058

/** Quanto si scava, in metri: due dita dove la neve è battuta, una spanna nella fresca, niente sul ghiaccio. */
export const affonda = (fresca = 0, gelo = 0) => (0.055 + 0.13 * limita(fresca, 0, 1)) * (1 - 0.8 * limita(gelo, 0, 1))
/** Dove sono le mani nello scavo, 0..1, e quanto sono dentro 0..1. */
export const scavo = (s) => { const u = s / LENTO, Q = VELOCE; return { via: liscio(Q.entra, Q.esce, u), dentro: liscio(Q.entra - 0.03, Q.entra + 0.06, u) * (1 - liscio(Q.esce - 0.05, Q.esce + 0.05, u)) } }

/** La posa. suolo: quanto la neve sotto le mani è più alta dei piedi; fondo: quanto si scava; lato: di quanto ci si sposta di fianco (non sempre nello stesso buco). */
export function raccoglie(F, u, stretta, { suolo = 0, fondo = 0.06, lato = 0 } = {}) {
  const { via, dentro } = scavo(u); u /= LENTO; const Q = VELOCE, giu = liscio(0, 0.19, u) * (1 - liscio(Q.esce, Q.su, u)), pigia = liscio(Q.esce + 0.1, Q.su, u), tira = Math.sin(Math.PI * via)
  const molla = liscio(Q.fine - 0.07, Q.fine, u), tiene = pigia * (1 - giu) * (1 - molla); F.a[1] -= 0.42 * giu; F.a[0] -= 0.05 * giu; F.a[2] += (0.13 + 0.05 * via) * giu; misto(F.su, [0.05 + lato * 0.75, 0.62 + 0.08 * via, -0.66], giu); misto(F.fr, [0.35 + lato * 0.8, -0.7, -0.62], giu); misto(F.fr, [0.52, -0.1, -0.85], tiene); F.te[0] += 24 * giu - 16 * pigia; F.te[1] += 14 * giu + 10 * tiene // gli occhi vanno prima alla neve, poi alla palla
  const o = 0.03 + 0.045 * (1 - stretta), y = F.a[1] + 0.31 - 0.015 * stretta, gira = pigia * (1 - giu) * (1 - 0.55 * stretta)
  for (const i of [0, 1]) {
    const l = i ? 1 : -1, x = lato + l * (0.165 - 0.105 * via), z = -0.5 + 0.24 * via // accanto al ginocchio destro, così si vedono anche da dietro: larghe e avanti, poi verso di sé e insieme, a coppa
    misto(F.m[i], [x, suolo + 0.075 - (fondo + 0.02) * dentro + 0.03 * (1 - dentro) * (1 - via), z], giu)
    misto(F.m[i], [0.33 + l * o + 0.012 * Math.sin(u * 15.5), y + l * 0.03 * gira * Math.sin(u * 15.5), -0.24 - l * 0.034 * gira * Math.cos(u * 15.5)], tiene) // pigiano, girano, ripigiano
    misto(F.g[i], [l * 0.95, -0.35 + 0.25 * stretta, 0.2 + 0.2 * tira * giu], Math.max(giu, tiene))
  }
  if (molla > 0) { misto(F.m[1], [0.24, F.a[1] + 0.16, -0.26], molla); misto(F.g[1], [0.7, -0.6, 0.3], molla) } // finita: resta nella destra, come la aspetta lancio.js
  return { giu, pigia, dentro }
}

/** Lo scavo sulla neve vera: segue le due mani fotogramma per fotogramma. */
export class Raccolta {
  constructor(ped) { this.P = ped; this.da = [null, null]; this.lato = 0; this.colpi = 0 }
  via() { const d = this.P.d; this.da[0] = this.da[1] = null; this.colpi = 0; this.eraS = 0; this.sotto = false; this.lato = caso(0.3, 0.4); // sempre a destra, fuori dal ginocchio e dallo zaino, mai nello stesso buco
    this.fondo = affonda(d.fresca, d.gelo) }
  /** Quanto la neve sotto le mani è più alta dell'origine del corpo. */
  suolo() { const d = this.P.d, c = Math.cos(d.rotta), s = Math.sin(d.rotta), x = d.x + c * this.lato + s * 0.4, z = d.z + s * this.lato - c * 0.4; return limita(this.P.neve(x, z) - this.P.ora.quota, -0.4, 0.4) }
  /** mani: le due posizioni nel mondo. */
  scava(u, mani, trema) {
    const P = this.P, fx = P.scena?.fxAp, { dentro, via } = scavo(u); if (!fx || dentro < 0.12) { this.da[0] = this.da[1] = null; return } const d = P.d, I = fx.impronta, fr = limita(d.fresca ?? 0, 0, 1), S = Math.sin(d.rotta), C = Math.cos(d.rotta)
    if (!this.sotto) { this.sotto = true; P.suoni?.('neve', 0.75 + 0.35 * fr); trema?.(0.3, 90) }
    for (const i of [0, 1]) {
      const m = mani[i], y = P.neve(m.x, m.z), p = [m.x + S * 0.05, y + R - this.fondo * dentro, m.z - C * 0.05], q = this.da[i] ?? p // le dita stanno davanti al polso
      if (I) I.premi(q[0], q[1], q[2], p[0], p[1], p[2], R, 0.008, this.fondo + 0.012); this.da[i] = p
      for (let k = 0; k < 3; k++) { const v = caso(0.2, 0.9), a = caso(-0.7, 0.7); fx.sp.lancia(p[0] + caso(-0.05, 0.05), y + 0.02, p[2] + caso(-0.05, 0.05), -S * v + C * a, caso(0.3, 1.2 + 0.6 * fr), C * v + S * a, caso(0.008, 0.022), GRANELLO, y - 0.03) }
      if (Math.random() < 0.35) { const l = i ? 1 : -1; fx.zolle?.lancia(p[0] + C * l * 0.07, y + 0.05, p[2] + S * l * 0.07, C * l * caso(0.15, 0.6) - S * 0.3, caso(0.3, 0.9), S * l * caso(0.15, 0.6) + C * 0.3, caso(0.008, 0.012 + 0.018 * (0.4 + fr)), 14) } // gli orli si sbriciolano: i pezzi restano lì
    }
    if (I) I.aggiorna(); if (Math.random() < 0.3 + 0.4 * fr) { const p = this.da[0]; fx.sp.lancia(p[0], p[1] + 0.06, p[2], -S * 0.2, 0.35, C * 0.2, 0.1 + 0.12 * fr, NUVOLA, p[1] - 0.1) } return via
  }
  /** Pigiarla: a ogni stretta la neve in più schizza fra le dita e cade. */
  pigia(stretta, dove, trema) {
    const era = this.eraS ?? 0; this.eraS = stretta; const P = this.P, sp = P.scena?.fxAp?.sp; if (!sp || !dove) return
    if (stretta > 0.55 && era <= 0.55) { this.colpi++; P.suoni?.('neve', 0.34); trema?.(0.13, 45); const y = P.neve(dove.x, dove.z); for (let k = 0; k < 9; k++) { const a = Math.random() * 6.283, v = caso(0.15, 0.7); sp.lancia(dove.x + Math.cos(a) * 0.06, dove.y + caso(-0.05, 0.03), dove.z + Math.sin(a) * 0.06, Math.cos(a) * v, caso(-0.2, 0.7), Math.sin(a) * v, caso(0.007, 0.018), GRANELLO, y) } }
  }
}
