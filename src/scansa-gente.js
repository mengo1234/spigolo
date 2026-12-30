// Chi sta fermo in pista e gli arriva addosso qualcuno: se se ne accorge salta di lato, se no resta lì e viene preso. E nessuno resta mai dentro un mezzo.
// Vedere: ti ha davanti agli occhi. Sentire: un motore si sente anche di spalle, gli sci quasi no. Chi è distratto (seduto, al telefono, si allaccia) se ne accorge tardi o mai.
// Chi salta tardi non fa in tempo: l'urto resta quello vero (scontro.js, urti-mezzi.js), qui non si trucca niente. Chi scia decide in cervello.js.
import { PISTA } from './dicerie-segni.js'
import { protetto } from './armi.js'
import { SAGOME } from './urti-mezzi.js'
import { limita } from './corpo.js'

export const STRETTI = 0.5, CORPO = 0.30, OCCHI = 1.75 // metri: mezzo busto con le braccia; radianti: fin dove si vede con la coda dell'occhio
const TE = { largo: 0.34, su: 0.75, giu: -0.75 }, caso = (a, b) => a + Math.random() * (b - a), giro = (a) => Math.atan2(Math.sin(a), Math.cos(a)), uno = (L) => L[Math.random() * L.length | 0]
const FRASI = ['Occhio!', 'Ehi, ehi, ehi!', 'Attento!', 'Oh! Piano!', 'Via, via!', 'Ma sei matto?'], DISTRATTI = new Set(['seduto', 'allaccia', 'chiacchiera'])

/** Quanto è probabile che se ne accorga in tempo, 0 … 1. angolo: fra dove guarda e chi arriva; rumore: 0 sci, 1 motore. */
export const accorge = ({ angolo, rumore, distratto, sbaglia = 0 }) => { const a = Math.abs(angolo), vede = a < OCCHI ? 0.97 : 0.12, sente = 0.10 + 0.55 * rumore; return limita((1 - (1 - vede) * (1 - sente)) * (distratto ? 0.45 : 1) * (1 - 0.35 * sbaglia), 0, 1) }
/** Dove e quanto in fretta deve andare per togliersi: a metri davanti, l di fianco (dalla parte di chi arriva), v sua velocità. null se non serve. */
export function salto({ a, l, v, K, svelto }) {
  const manca = K.largo + CORPO + 0.5 - Math.abs(l), t = (a - K.su - CORPO) / Math.max(0.1, v); if (manca <= 0 || a < 0 || t > 2.1) return null
  return { lato: Math.abs(l) > 0.12 ? Math.sign(l) : 0, manca, t, passo: limita(manca / Math.max(0.22, t - 0.12), 1.6, svelto) }
}
/** Un corpo dentro la sagoma: di quanto e da che parte esce, [avanti, di fianco]. Di fianco, se appena si può: davanti a un mezzo non si scappa dritti. */
export function esce(a, l, K, r = CORPO) {
  const fianco = K.largo + r - Math.abs(l), su = K.su + r - a, giu = a - (K.giu - r); if (fianco <= 0 || su <= 0 || giu <= 0) return null
  if (fianco <= Math.min(su, giu) + 0.7) return [0, fianco * (Math.sign(l) || 1)]; return su < giu ? [su, 0] : [-giu, 0]
}

export class Scansa {
  constructor(G) { this.G = G; this.t = 0; this.io = { f: null, K: TE, rumore: 0 } }
  passo(dt, S) {
    const gente = S.gente, d = S.d, P = S.R?.extra?.azione?.panico; if (!gente?.lista || !d || !(dt > 0)) return; if (PISTA.di !== gente) { PISTA.di = gente; PISTA.lista = () => gente.lista } this.t += dt; const L = this.L ??= []; L.length = 0
    for (const q of this.G.lista) { if (q.perso || q.altrove) continue; const x = q.f?.x ?? q.x, z = q.f?.z ?? q.z; if (Math.hypot(x - d.x, z - d.z) > 70) continue; const o = q.scansa_ ??= { q, K: SAGOME[q.T.di], rumore: 0 }; o.x = x; o.z = z; o.y = q.f?.y; o.r = q.f?.rotta ?? Math.PI - q.giro; o.vx = q.f?.vx ?? 0; o.vz = q.f?.vz ?? 0; o.rumore = q.motore || q.chi ? 1 : 0; L.push(o) }
    if (!this.G.q && !d.caduta && !d.a && !S.giro?.salita) { const o = this.io; o.x = d.x; o.z = d.z; o.r = d.moto !== undefined && d.attrezzo === 'tavola' ? d.moto : d.rotta; o.vx = Math.sin(o.r) * d.v; o.vz = -Math.cos(o.r) * d.v; o.rumore = 0; L.push(o) }
    for (const n of gente.lista) {
      if (!n.vivo || n.giu > 0 || n.azione?.terra || n.lotta || n.recita || n.attore) continue
      for (const o of L) {
        const X = n.x - o.x, Z = n.z - o.z; if (Math.abs(X) > 45 || Math.abs(Z) > 45) continue; const s = Math.sin(o.r), c = Math.cos(o.r), a = X * s - Z * c, l = X * c + Z * s, v = Math.hypot(o.vx, o.vz)
        if (o.q && !(o.y - this.G.M.altezza(o.x, o.z) > 1.4)) { const e = esce(a, l, o.K); if (e) this.fuori(n, e, s, c, v, dt, P, gente) }
        if (!o.q && !d.aria) this.divisi(n, X, Z, d, gente)
        if (P && v > 2.4 && (n.stato === 'fermo' || n.stato === 'parte') && !protetto(n)) this.vede(n, o, v, P, gente)
      }
    }
  }
  /** Spinto fuori dalla sagoma, coi piedi che si spostano: chi è in piedi traballa e fa due passi, chi scia allarga. */
  fuori(n, [av, fi], s, c, v, dt, P, gente) {
    const m = Math.hypot(av, fi), k = Math.min(1, (3.2 + 1.3 * v) * dt / m), x = (s * av + c * fi) * k, z = (-c * av + s * fi) * k, az = n.azione
    if (!az && (n.stato === 'fermo' || n.stato === 'parte')) { gente.posa(n, n.x + x, n.z + z, n.yaw, n.tavola ? 0.065 : 0.035); if (n.scosso_ > this.t || protetto(n)) return; n.scosso_ = this.t + 3; P?.barcolla(n, { spinta: [(s * av + c * fi) / m * 2.4, (-c * av + s * fi) / m * 2.4], giro: fi * 0.6, zona: 'busto', parte: 'spalla' }) } else if (az?.pianta) gente.posa(n, n.x + x, n.z + z, n.yaw, n.tavola ? 0.065 : 0.035)
    else if (az?.linea !== undefined) az.linea += x * Math.cos(n.yaw) - z * Math.sin(n.yaw)
    else if (!n.classe) { const [, , tx, tz] = n.q.qui(n.s, []); n.scarto = (n.scarto ?? 0) + x * tz - z * tx; n.s = Math.max(1, n.s + x * tx + z * tz) }
  }
  /** Sugli sci: due corpi in piedi non stanno mai nello stesso posto. Ci si divide lo spazio e si perde un po' di slancio. */
  divisi(n, X, Z, d, gente) {
    const l = Math.hypot(X, Z); if (!(l < STRETTI)) return /* anche se una posizione non è un numero: non deve passare a chi scia */; const nx = l > 1e-3 ? X / l : Math.cos(d.rotta), nz = l > 1e-3 ? Z / l : Math.sin(d.rotta), m = STRETTI - l, a = n.azione, mio = 0.6; d.x -= nx * m * mio; d.z -= nz * m * mio; d.v *= 1 - 0.5 * Math.max(0, nx * Math.sin(d.rotta) - nz * Math.cos(d.rotta))
    const x = nx * m * (1 - mio), z = nz * m * (1 - mio); if (a?.linea !== undefined) a.linea += x * Math.cos(n.yaw) - z * Math.sin(n.yaw); else if (n.stato === 'fermo' || a?.pianta) gente.posa(n, n.x + x, n.z + z, n.yaw, n.tavola ? 0.065 : 0.035)
  }
  /** Se ne accorge? Lo si tira una volta sola per ogni arrivo; poi ci mette il suo tempo di reazione, e salta quando serve. */
  vede(n, o, v, P, gente) {
    if (n.azione && !['filma', 'telefona', 'sgrida', 'urla'].includes(n.azione.fa)) return; const ux = o.vx / v, uz = o.vz / v, X = n.x - o.x, Z = n.z - o.z, a = X * ux + Z * uz, l = X * -uz + Z * ux, C = n.C, S = salto({ a, l, v, K: o.K, svelto: [2.7, 3.6, 4.6][n.liv ?? 1] ?? 3.4 }); if (!S) return
    if (n.scorto?.o !== o || this.t > n.scorto.fine) {
      const angolo = giro(Math.atan2(-X, -Z) - (n.yaw ?? 0) - (n.sguardo ?? 0)), distratto = DISTRATTI.has(n.fai) || !!n.azione && n.azione.fa !== 'sgrida', si = Math.random() < accorge({ angolo, rumore: o.rumore, distratto, sbaglia: C?.sbaglia ?? 0.05 })
      n.scorto = { o, si, fine: this.t + 3.2, da: this.t + (C?.pronto ?? 0.35) * (Math.abs(angolo) < OCCHI ? 1 : 1.7) + caso(0, 0.12) + (n.fai === 'seduto' ? 0.35 : 0) }; if (si) { n.guardaTe = 2.5; n.occhiata = null }
    }
    if (!n.scorto.si || this.t < n.scorto.da) return; if (C?.duro && S.t > 0.9) return // il testardo aspetta l'ultimo momento
    const lato = S.lato || (Math.random() < 0.5 ? -1 : 1), gelo = Math.random() < (C?.sbaglia ?? 0) * 0.5; n.scorto.si = false
    if (gelo) { gente.mente.fa(n, 'sbraccia', 1.4); return } // si blocca, con le braccia per aria
    P.schiva(n, { x: -uz * lato, z: ux * lato, manca: S.manca + caso(0, 0.35), passo: S.passo, forte: limita(v / 14, 0, 1), dice: Math.random() < 0.55 ? uno(FRASI) : null })
  }
}
