// Dove può scendere il pacco. Una radura vera: aperta, quasi piana, lontana da piste, funi, case, strade, acqua, salti di roccia e cose degli altri,
// e soprattutto raggiungibile sugli sci e con un'uscita in discesa: chi ci va non resta in un buco.
import { sulTorrente } from './arredo-pista.js'
import { limita } from './aereo-volo.js'
const { hypot, abs, floor } = Math
export const SPAZIO = { raggio: 12, pista: 9, ripido: 0.34, orlo: 0.55, piloni: 16, funi: 17, stazione: 52, rifugio: 40, bosco: 0.2, albero: 3, lago: 12 }

export class Luoghi {
  /** occupa(x, z, r): i posti già presi da percorsi e sorprese. */
  constructor(M, occupa = () => false) { this.M = M; this.occupa = occupa; this.dove = {}; this.lista = []; this.celle = new Map(); this.finito = false }
  /** Perché qui no: una parola, o null se va bene. Un punto solo, senza margine attorno. */
  vieta(x, z, vivo = false) {
    const { M } = this, S = SPAZIO; if (x < M.min[0] + 60 || z < M.min[1] + 60 || x > M.max[0] - 60 || z > M.max[1] - 60) return 'fuori'
    if (M.piste.vicina(x, z, this.dove).margine > -S.pista) return 'pista'
    const gx = (M.grezza(x + 3, z) - M.grezza(x - 3, z)) / 6, gz = (M.grezza(x, z + 3) - M.grezza(x, z - 3)) / 6; if (hypot(gx, gz) > S.ripido) return 'dirupo'
    if (M.coperto(x, z) > S.bosco) return 'bosco'
    for (const i of M.impianti) { const dx = x - i.valle[0], dz = z - i.valle[1], L = i.L ?? hypot(i.monte[0] - i.valle[0], i.monte[1] - i.valle[1]), ux = (i.monte[0] - i.valle[0]) / L, uz = (i.monte[1] - i.valle[1]) / L, t = dx * ux + dz * uz; if (t > -40 && t < L + 40 && abs(dx * uz - dz * ux) < S.funi) return 'funi'; if (hypot(dx, dz) < S.stazione || hypot(x - i.monte[0], z - i.monte[1]) < S.stazione) return 'stazione'; for (const p of i.piloni ?? []) if (hypot(p.x - x, p.z - z) < S.piloni) return 'pilone'; for (const a of i.annessi ?? []) if (hypot(a.x - x, a.z - z) < 24) return 'stazione' }
    for (const r of M.M.rifugi) if (hypot(r.p[0] - x, r.p[1] - z) < S.rifugio) return 'rifugio'
    for (const c of M.cannoni ?? []) for (const p of c.lista ?? []) if (hypot(p.x - x, p.z - z) < 6) return 'cannone'
    if (M.paese?.occupato(x, z)) return 'paese'
    const C = floor(x / 4) * 8192 + floor(z / 4); if (M.celleStrada?.has(C) || M.tettoStrada?.has(C)) return 'strada'
    const P = M.paesaggio; if (P?.centro && abs(x - P.centro[0]) < 150 && abs(z - P.centro[1]) < 130 && P.riva(x, z) < S.lago) return 'acqua'
    if (sulTorrente(M, x, z, 3)) return 'acqua'
    if (P?.sagome?.dentro?.(x, z, 1.2)) return 'roccia'
    if (M.battuto?.(x, z) > 0.1) return 'sentiero'
    if (M.corridoio?.(x, z, 6)) return 'trampolino'
    if (this.occupa(x, z, 6)) return 'preso'
    if (this.albero(x, z, S.albero)) return 'albero'
    if (vivo && M.urto(x, z)) return 'ostacolo'
    return null
  }
  /** Le piante vere del rilievo, a riquadri da 40 m tenuti da parte. */
  albero(x, z, r) {
    if (!this.M.alberiRilevati) return false; const T = 40
    for (let i = floor((x - r) / T); i <= floor((x + r) / T); i++) for (let j = floor((z - r) / T); j <= floor((z + r) / T); j++) { const k = i * 4096 + j; let L = this.celle.get(k); if (!L) { if (this.celle.size > 900) this.celle.clear(); this.celle.set(k, (L = [...this.M.alberiRilevati(i * T, j * T, T)])) } for (const [a, b] of L) if (abs(a - x) < r && abs(b - z) < r && hypot(a - x, b - z) < r) return true }
    return false
  }
  /** Tutto lo spiazzo: ovunque tocchi dentro il raggio, va bene. Torna null o il primo motivo. */
  spiazzo(x, z, vivo = false, r = SPAZIO.raggio) {
    let q = this.vieta(x, z, vivo); if (q) return q; const y = this.M.grezza(x, z)
    for (const f of [0.5, 1]) for (let a = 0; a < 8; a++) { const e = r * f, u = x + e * Math.sin(a * 0.785 + f), v = z + e * Math.cos(a * 0.785 + f); if (abs(this.M.grezza(u, v) - y) / e > SPAZIO.orlo) return 'dirupo'; if ((q = this.vieta(u, v, vivo))) return q }
    return null
  }
  /** Da qui a lì si scivola: scende sempre (o quasi), niente tronchi, muri o salti in mezzo. */
  scivola(x0, z0, x1, z1) {
    const { M } = this, L = hypot(x1 - x0, z1 - z0), n = Math.ceil(L / 6); let h = M.grezza(x0, z0); if (h - M.grezza(x1, z1) < 0.05 * L) return false
    for (let i = 1; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n, y = M.grezza(x, z), p = (h - y) / (L / n); if (p < -0.05 || p > 0.62 || M.coperto(x, z) > 0.45 || this.albero(x, z, 1.6) || M.paese?.occupato(x, z)) return false; h = y }
    return true
  }
  /** Un pezzo per volta: tutte le radure buone lungo le piste, con l'ingresso da monte e l'uscita a valle. */
  * cerca() {
    const { M } = this, P = [], h = (x, z) => M.grezza(x, z); let conta = 0
    for (const p of M.M.piste) { let resto = 10; for (let i = 0; i + 1 < p.p.length; i++) { const [ax, az] = p.p[i], [bx, bz] = p.p[i + 1], L = hypot(bx - ax, bz - az); let t = resto; for (; t < L; t += 34) P.push({ x: ax + (bx - ax) * t / L, z: az + (bz - az) * t / L, tx: (bx - ax) / L, tz: (bz - az) / L, w: (p.l?.[i] ?? p.w ?? 24) / 2, y: 0 }); resto = t - L } }
    for (const q of P) q.y = h(q.x, q.z)
    for (const q of P) for (const lato of [-1, 1]) for (const e of [24, 40, 58, 80]) {
      if (++conta % 6 === 0) yield; const f = lato * (q.w + e), x = q.x - q.tz * f, z = q.z + q.tx * f; if (this.lista.some((o) => hypot(o.x - x, o.z - z) < 30) || this.spiazzo(x, z)) continue; const y = h(x, z)
      let entra = null, esce = null
      for (const o of P) { const d = hypot(o.x - x, o.z - z); if (d < 26 || d > 170) continue; const giu = o.y - y; if (!entra && giu > 0.05 * d && this.scivola(o.x, o.z, x, z)) entra = o; else if (!esce && giu < -0.05 * d && this.scivola(x, z, o.x, o.z)) esce = o; if (entra && esce) break }
      if (entra && esce) { this.lista.push({ x, z, y, entra: [entra.x, entra.z], esce: [esce.x, esce.z] }); yield }
    }
    this.finito = true
  }
  /** Le radure adatte a chi sta in (x, z) con quella rotta, dalla migliore. gente(x, z, r): c'è qualcuno? */
  vicine(d, caso, gente = () => false, da = 110, fino = 460, quante = 5) { const bene = fino > 420 ? 230 : 175 // più vicino se si sa dove sarà chi scia: il telo si vede grande
    const y = d.y ?? this.M.grezza(d.x, d.z), fx = Math.sin(d.rotta ?? 0), fz = -Math.cos(d.rotta ?? 0), L = []
    for (const q of this.lista) { const dx = q.x - d.x, dz = q.z - d.z, D = hypot(dx, dz); if (D < da || D > fino) continue; const avanti = (dx * fx + dz * fz) / D, voto = 1.2 * avanti + 0.9 * limita((y - q.y) / 40, -1.2, 1) - abs(D - bene) / 260 + 0.7 * caso(); L.push([voto, q]) }
    L.sort((a, b) => b[0] - a[0]); const out = []; for (const [, q] of L) { if (out.length >= quante) break; if (!gente(q.x, q.z, SPAZIO.raggio + 6) && !this.spiazzo(q.x, q.z, true)) out.push(q) } return out
  }
}
