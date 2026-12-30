// Le tue difese a mani vuote: la guardia tenuta su, la parata all'ultimo momento, la schivata. Niente tasti nuovi: «mira» senza un'arma alza la guardia, il salto con la guardia su schiva dove spingi la levetta.
// Le braccia fermano il colpo ma si stancano: quando non ne possono più la guardia cade e per un attimo si prende tutto.
import { limita } from './corpo.js'

const giro = (a) => Math.atan2(Math.sin(a), Math.cos(a))
/** giusta: quanto prima del colpo va alzata la guardia per scoprirlo; riposo: quanto deve essere rimasta giù perché valga; rotta: quanto resta giù quando le braccia cedono. */
export const DIFESA = { accesa: false /* finché la guardia non è pulita da vedere, in gioco c'è solo la mira */, giusta: 0.24, riposo: 0.45, rotta: 1.4, schiva: 0.42, vuota: 0.34, lungo: 0.72, pausa: 0.6 }
/** Quanto stanca le braccia ogni colpo, su 1. */
const COSTO = { jab: 0.12, diretto: 0.2, gancio: 0.25, corpo: 0.22, spinta: 0.3, calcio: 0.3, palla: 0.08, verghe: 0.2, fionda: 0.12, catena: 0.34, forcone: 0.42, slittino: 0.4, pala: 0.48, mazza: 0.55 }

export class Difesa {
  constructor(pugni) { this.G = pugni; this.leve = { x: 0, y: 0 }; this.accesa = DIFESA.accesa; this.azzera() }
  azzera() { this.vuole = false; this.su = false; this.t = 9; this.giu = 9; this.stanca = 0; this.rotta = 0; this.urto = 0; this.via = null; this.aspetta = 0; this.calda = 0 }
  comando(giu) { this.vuole = !!giu }
  /** Si sta litigando: c'è qualcuno della rissa a pochi passi che non scappa, o ti hanno appena menato. Fuori da qui «mira» e il salto restano quelli di sempre. */
  get lite() { if (!this.accesa) return false; if (this.calda > 0) return true; const G = this.G, d = G.P.d; for (const v of G.lotta.vivi ?? []) { if (v.morto || v.R?.morto || ['scappa', 'vattene', 'scusa'].includes(v.R?.fase)) continue; const q = v.punto('petto', this.q1 ??= {}); if (Math.hypot(q.x - d.x, q.z - d.z) < 4.5) return true } return false }
  get puo() { const G = this.G, P = G.P; return this.lite && P.attivo && G.puo && G.libere && !G.ho && !P.volo && !P.porta && !P.d.caduta && !G.lotta.tu.attivo && !this.rotta && G.u >= G.C.M.resta }
  /** Le levette di questo istante, prima che le legga il passo: in guardia si va piano, e il salto diventa la schivata. */
  leva(m) {
    if (!m) return; this.leve.x = m.x ?? 0; this.leve.y = m.y ?? 0; if (this.via) { m.salto = false; return } if (!this.su) return
    if (m.salto) { m.salto = false; this.schiva() } m.corri = false; m.x *= 0.5; m.y *= 0.5
  }
  /** Da che parte sta chi hai davanti, entro tre metri. */
  davanti() { const G = this.G, d = G.P.d, T = G.lotta, v = [T.turno, T.chi].find((q) => q && !q.morto && !q.basso?.()), q = v?.punto('petto', this.q ??= {}) ?? G.krampus(d.x, d.z, 3); return q && Math.hypot(q.x - d.x, q.z - d.z) < 3 ? Math.atan2(q.x - d.x, d.z - q.z) : null }
  schiva() {
    const G = this.G, P = G.P, d = P.d, L = this.leve; if (this.aspetta > 0 || G.u < G.C.M.resta) return false; const a0 = P.mira ?? P.yaw, a = Math.hypot(L.x, L.y) > 0.3 ? P.yaw + Math.atan2(L.x, L.y) : a0 + Math.PI, lato = Math.sin(a - a0), s = lato < 0 ? -1 : 1
    this.via = { t: 0, a, s, lato, x: d.x + Math.sin(a) * DIFESA.lungo, z: d.z - Math.cos(a) * DIFESA.lungo }; this.aspetta = DIFESA.schiva + DIFESA.pausa; this.stanca = Math.min(0.95, this.stanca + 0.06); G.u = 9; G.coda = 0; G.affondo = { avanti: s > 0 ? 1 : 0, t: 0, T: 0.24, lungo: DIFESA.lungo, fine: { x: this.via.x, z: this.via.z, rotta: a0 }, ritmo: 1 }; P.suoni?.('fendente'); G.lotta.trema(0.25, 50); return true
  }
  /** Prima che il corpo si muova. */
  passo(dt) {
    const G = this.G, P = G.P, d = P.d; this.dt = dt; if (!P.attivo) this.vuole = false; this.aspetta = Math.max(0, this.aspetta - dt); this.calda = Math.max(0, this.calda - dt); this.rotta = Math.max(0, this.rotta - dt); this.urto *= Math.exp(-dt * 9)
    const su = this.vuole && this.puo; if (su && !this.su) { this.pronta = this.giu > DIFESA.riposo; this.t = 0 } this.su = su; if (su) { this.t += dt; this.giu = 0 } else if (this.rotta) this.giu = 0; else this.giu += dt; this.stanca = Math.max(0, this.stanca - dt * (su ? 0.06 : 0.22))
    const V = this.via; if (V && ((V.t += dt) > DIFESA.schiva || !P.attivo || d.caduta || G.lotta.tu.attivo)) this.via = null; else if (V) { P.legato = Math.max(P.legato ?? 0, 0.05); const x = V.x - d.x, z = V.z - d.z, l = Math.hypot(x, z), resta = 0.26 - V.t, k = resta > 0 ? Math.min(4.6, l / Math.max(dt, resta * 0.8)) / (l || 1) : 0; if (k) { P.vx = x * k; P.vz = z * k } else { P.vx *= 0.6; P.vz *= 0.6 } }
    if (this.su || this.via) { P.mira = this.davanti() ?? P.yaw; G.ferma = 0.4 }
  }
  /** Come ti trova un colpo che va in quel verso: 'schiva', 'para' o null. Solo una domanda: non cambia niente. */
  stato(x, z) { if (this.via && this.via.t < DIFESA.vuota) return 'schiva'; if (!this.su) return null; const a = this.G.P.d.rotta; return -(x * Math.sin(a) - z * Math.cos(a)) / (Math.hypot(x, z) || 1) > 0.3 ? 'para' : null }
  /** Il colpo arriva. Torna null se passa (magari più debole), altrimenti quanto si ferma la mano di chi l'ha dato. */
  riceve(e, chi) {
    const G = this.G, P = G.P, T = G.lotta, R = chi?.R, come = this.stato(e.x, e.z); this.calda = 6; this.esito = come; if (!come) return null
    if (come === 'schiva') { T.suoni('fendente', 0.8); if (R) { R.attesa = Math.max(R.attesa ?? 0, 0.9); R.vx += e.x * 0.5; R.vz += e.z * 0.5; R.barcolla = Math.max(R.barcolla ?? 0, 0.35) } return 0 }
    if (this.pronta && this.t < DIFESA.giusta) { this.esito = 'giusta'; this.pronta = false; this.urto = -0.8; T.suoni('stoffa', 1); T.suoni('attacco', 0.35); T.trema(0.5, 60); if (R) { R.vx -= e.x * 0.8; R.vz -= e.z * 0.8; R.barcolla = 0.6; R.attesa = 1.4; R.va?.('preso', 0.75) } return 0.1 } // deviato: lui resta aperto
    this.stanca += (COSTO[e.che] ?? 0.25) * (e.forza ?? 1); if (this.stanca >= 1) { this.esito = 'rotta'; this.rotta = DIFESA.rotta; this.stanca = 0.6; this.su = false; e.forza = (e.forza ?? 1) * 0.7; T.suoni('fiato', 1); return null } // le braccia non reggono più
    this.urto = 0.4 + 0.6 * Math.min(1, (COSTO[e.che] ?? 0.25) * 2.4); P.vx += e.x * 0.9 * this.urto; P.vz += e.z * 0.9 * this.urto; T.suoni('stoffa', 0.9); T.suoni('petto', 0.35); T.trema(0.4, 80); T.scossa({ che: 'jab', x: e.x, z: e.z }); return 0.05
  }
  /** Sul corpo: le mani salgono a coprire il viso, si chiudono quando arriva il colpo; nella schivata il busto esce di lato e si abbassa. */
  sopra(F) {
    const k = this.k = (this.k ?? 0) + ((this.su ? 1 : 0) - (this.k ?? 0)) * (1 - Math.exp(-(this.dt ?? 0.016) * 22)), V = this.via, w = V ? Math.sin(Math.PI * limita(V.t / DIFESA.schiva, 0, 1)) : 0, u = this.urto
    if (k > 0.01) for (const i of [0, 1]) { const s = i ? 1 : -1, y = F.a[1] + 0.55 - 0.05 * this.stanca, q = [s * 0.085, y, -0.25 + 0.09 * u]; for (let j = 0; j < 3; j++) F.m[i][j] += (q[j] - F.m[i][j]) * k; const g = [s * 0.42, -0.95, -0.12]; for (let j = 0; j < 3; j++) F.g[i][j] += (g[j] - F.g[i][j]) * k }
    if (k > 0.01) { F.a[1] -= 0.045 * k; F.su[2] -= 0.09 * k - 0.1 * u * k; F.te[0] -= 9 * k }
    if (w > 0.01) { const di = V.lato, avanti = Math.cos(V.a - (this.G.P.mira ?? V.a)); F.a[1] -= 0.10 * w; F.a[0] += 0.05 * di * w; F.su[0] += 0.30 * di * w; F.su[2] += 0.16 * -avanti * w - 0.08 * Math.abs(di) * w }
  }
}

/** Dove vuoi colpire: lo dice dove guardi e dove spingi la levetta. Guardando dritto e senza levetta decide la serie, come sempre. */
export function scelta(alza = 0, x = 0) { return { quota: alza > 0.13 ? 'testa' : alza < -0.45 ? 'gamba' : alza < -0.17 ? 'corpo' : null, mano: x > 0.5 ? 1 : x < -0.5 ? 0 : null } }
