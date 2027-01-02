// Le persone in mezzo agli urti. Due cose che prima si attraversavano:
//  · i pezzi che volano (assi, stanghe, macerie, tavoli, sci persi) prendono chi trovano: te e gli altri, in pista e ai rifugi, secondo peso, velocità e altezza;
//  · chi ruzzola sbatte contro reti, staccionate, tronchi e muri, falcia chi è in piedi (te compreso) e la gente dei rifugi.
// Bambini, allievi e maestri: il pezzo o il corpo perde prima la corsa verso di loro. I conti sono quelli di scontro-conti.js.
import { protetto } from './armi.js'
import { protetti } from './bambini-salvi.js'
import { calcolaUrto, daSpinta } from './scontro-conti.js'
import { controFermo } from './urti-conti.js'
import { PIEGHEVOLE } from './neve-rami.js'
import { perLivello } from './qualita.js'

export const GENTE = { vicino: 32, pezzi: 40 } // fin dove si guarda (m), quanti pezzi al quadro
perLivello(GENTE, { leggera: { vicino: 20, pezzi: 14 }, media: { vicino: 26, pezzi: 26 }, ultra: { vicino: 40, pezzi: 70 } })
const TU = 85, LUI = 74, limita = (v, a, b) => Math.min(b, Math.max(a, v))
/** Che cosa fa a una persona un pezzo che le dà `J` chili per metro al secondo, all'altezza `alto` dai piedi. */
export function colpito(J, vx, vz, alto, yaw = 0, o = {}) { const b = J / LUI, l = Math.hypot(vx, vz) || 1; return { ...daSpinta(vx / l * b, vz / l * b, { yaw, su: Math.max(0, alto - 0.82), ma: LUI, ...o }), b, modo: b < 0.07 ? 'niente' : b < 1.05 ? 'barcolla' : 'cade' } }

export class UrtiGente {
  constructor(U) { Object.assign(this, { U, presi: new WeakMap(), orme: new WeakMap(), conti: { pezzi: 0, cadute: 0, barriere: 0, tu: 0 } }) }
  get M() { return this.U.M }
  /** Lo stesso pezzo non prende due volte la stessa persona. */
  gia(c, chi) { let s = this.presi.get(c); if (!s) this.presi.set(c, (s = new Set())); if (s.has(chi)) return true; s.add(chi); return false }

  passo(dt, d, gente, S) { if (!(dt > 0) || !d) return; this.voli(dt, d, gente, S); if (gente && S) this.ruzzoli(dt, d, gente, S) }

  // ───────── I pezzi che volano
  /** Chi c'è attorno: { x, y, z, tipo, n }. Si fa una volta al quadro, solo se qualcosa vola. */
  attorno(d, gente) {
    const L = [], R = GENTE.vicino, dentro = (x, z) => Math.abs(x - d.x) < R && Math.abs(z - d.z) < R; for (const n of gente?.lista ?? []) if (n.vivo && !protetto(n) && !n.azione?.terra && !n.giu && dentro(n.x, n.z)) L.push({ x: n.x, z: n.z, y: n.y ?? this.U.h(n.x, n.z), tipo: 'pista', n, w: [Math.sin(n.yaw ?? 0) * (n.vc ?? 0), Math.cos(n.yaw ?? 0) * (n.vc ?? 0)] })
    for (const r of this.M.persone?.vicine?.(d.x, d.z, R) ?? []) if (r.stato !== 'giu') L.push({ x: r.x, z: r.z, y: r.y ?? this.U.h(r.x, r.z), tipo: 'festa', n: r, w: [0, 0] })
    if (!d.mezzo && !d.scena) L.push({ x: d.x, z: d.z, y: d.y ?? this.U.h(d.x, d.z), tipo: 'tu', n: d, w: this.corsa(d) }); return L
  }
  corsa(d) { if (d.piedi?.attivo) return [d.piedi.vx ?? 0, d.piedi.vz ?? 0]; const r = d.caduta?.direzione ?? (d.attrezzo === 'tavola' ? d.moto : undefined) ?? d.rotta; return [Math.sin(r) * d.v, -Math.cos(r) * d.v] }
  *volanti() { // quello che si muove davvero, il più pesante non conta prima: basta che sia in moto
    let n = 0; const sf = this.M.persone?.sfuse; for (const q of sf?.svegli ?? []) { const c = q.c; if (q.via || q.fisso || c.dorme || c.massa < 0.35 || c.v[0] ** 2 + c.v[1] ** 2 + c.v[2] ** 2 < 2.6) continue; yield [c, sf.t - q.nato, q.preda?.di]; if (++n > GENTE.pezzi) return }
    for (const p of this.U.schegge?.svegli ?? []) { const c = p.c; if (c.dorme || c.massa < 0.35 || c.v[0] ** 2 + c.v[2] ** 2 < 2.6) continue; yield [c, this.U.t - (p.nato ??= this.U.t), null]; if (++n > GENTE.pezzi) return }
    for (const g of this.U.corpi) { const c = g.c; if (c.dorme || c.v[0] ** 2 + c.v[2] ** 2 < 2.6) continue; yield [c, this.U.t - g.nato, null, true]; if (++n > GENTE.pezzi) return }
  }
  voli(dt, d, gente, S) {
    let L = null; for (const [c, eta, di, dicasa] of this.volanti()) {
      const [x, y, z] = c.p; if (Math.abs(x - d.x) > GENTE.vicino || Math.abs(z - d.z) > GENTE.vicino) continue; this.scansa(c, gente)
      L ??= this.attorno(d, gente); const r0 = c.raggio + 0.3
      for (const q of L) {
        if (Math.abs(q.x - x) > r0 || Math.abs(q.z - z) > r0 || q.n === di || (dicasa && q.tipo !== 'festa')) continue // i pezzi di urti.js con te e con la pista hanno già i loro conti (detriti, strada)
        const { P, r } = this.U.vicino(c, q.x, q.z), dx = P[0] - q.x, dz = P[2] - q.z, l = Math.hypot(dx, dz) || 1e-3, R = Math.min(r, 0.35) + 0.24; if (l > R || P[1] + r < q.y + 0.12 || P[1] - r > q.y + 1.75) continue
        const N = [dx / l, 0, dz / l], K = [P[0] - N[0] * Math.min(r, l), limita(P[1], q.y + 0.15, q.y + 1.7), P[2] - N[2] * Math.min(r, l)], u = c.punto(...K), vr = [u[0] - q.w[0], u[2] - q.w[1]], vn = -(vr[0] * N[0] + vr[1] * N[2]); if (vn < 1.1 || (eta < 0.25 && q.tipo === 'tu')) continue // appena nato davanti a te: sei tu che l'hai rotto
        if (this.gia(c, q.n)) continue; const J = c.urta(K, N, [q.w[0], 0, q.w[1]], q.tipo === 'tu' ? TU : LUI, 0.15, 0.3); if (J > 0) this.prende(q, J, -N[0], -N[2], K, c, S)
      }
    }
  }
  /** Da lì a un bambino, a un allievo o a un maestro: prima di arrivarci il pezzo perde la corsa verso di lui, e cade. */
  scansa(c, gente) { const r = 0.95 + c.raggio, v = Math.hypot(c.v[0], c.v[2]); for (const k of protetti(this.M, gente?.lista, c.p[0], c.p[2], r + v * 0.12)) { const dx = k.x - c.p[0], dz = k.z - c.p[2], l = Math.hypot(dx, dz) || 1, a = (c.v[0] * dx + c.v[2] * dz) / l; if (a > 0) { c.v[0] -= dx / l * a; c.v[2] -= dz / l * a } if (l < r) { c.v[0] -= dx / l * 0.6; c.v[2] -= dz / l * 0.6; for (let i = 0; i < 3; i++) c.w[i] *= 0.7 } } }
  prende(q, J, ux, uz, K, c, S) {
    const U = this.U, alto = K[1] - q.y, { n, tipo } = q; this.conti.pezzi++; U.suona('corpo', limita(J / 90, 0.06, 0.9), q.x, q.z); U.suona(c.materia, limita(J / 120, 0.04, 0.5), q.x, q.z)
    if (tipo === 'tu') { this.conti.tu++; const b = J / TU; n.scossa = Math.max(n.scossa ?? 0, limita(0.08 + b * 0.35, 0, 0.8)); if (n.piedi?.attivo) { const P = n.piedi; P.botta = Math.max(P.botta ?? 0, limita(b * 0.5, 0.15, 0.7)); P.vx += ux * b; P.vz += uz * b; return } if (b > 0.25 && !n.caduta && !(n.immune > 0)) U.suChi(n, b * 1.5, ux, uz, 'scontro', true); return }
    const yaw = tipo === 'festa' ? this.giro(n) : n.yaw ?? 0, u = colpito(J, ux, uz, alto, yaw), vy = u.giu ? Math.min(1.6, u.vy) : 0.2
    if (tipo === 'festa') { if (u.modo !== 'niente') this.M.persone.butta(n, { vx: ux * u.b * 1.3, vy, vz: uz * u.b * 1.3, come: 'scontro' }); return }
    if (u.modo === 'cade') { U.travolge(n, ux * u.b * 1.4, uz * u.b * 1.4, u.b, S); return } const P = S?.R?.extra?.azione?.panico; if (u.modo === 'barcolla' && P?.barcolla(n, u)) return; n.tregua = Math.max(n.tregua ?? 0, 1)
  }
  giro(r) { const p = this.M.persone?.di?.(r); return p ? (p.corpo?.giro ?? 0) + (p.gruppo?.angolo ?? 0) : 0 }

  // ───────── Chi ruzzola
  ruzzoli(dt, d, gente, S) {
    const metti = (n) => { const a = n.azione; if (!a?.terra || Math.abs(n.x - d.x) > GENTE.vicino * 1.6 || Math.abs(n.z - d.z) > GENTE.vicino * 1.6) return; const v = Math.hypot(a.vx, a.vz), o = this.orme.get(a); if (v < 0.5) { if (o) { o[0] = a.x; o[1] = a.z } return } const x0 = o?.[0] ?? a.x, z0 = o?.[1] ?? a.z; if (Math.hypot(a.x - x0, a.z - z0) < 3) this.ferma(n, a, x0, z0, v); const v2 = Math.hypot(a.vx, a.vz); if (v2 > 1.2) { this.falcia(n, a, d, v2, S); this.folla(n, a, Math.hypot(a.vx, a.vz)) } if (o) { o[0] = a.x; o[1] = a.z } else this.orme.set(a, [a.x, a.z]) }
    for (const n of gente.lista) if (n.vivo) metti(n); for (const u of S.R?.extra?.azione?.carabinieri?.caccia.unita ?? []) if (u.f && u.terra) metti(u.f)
  }
  /** Il primo ostacolo sul tratto appena fatto: barriere, tronchi, muri. Si rompe se l'energia basta, se no ci si resta contro. */
  ferma(n, a, x0, z0, v) {
    const U = this.U, B = this.M.barriere, y = U.h(a.x, a.z) + Math.max(0, a.h ?? 0), b = B?.tocca(x0, z0, a.x, a.z, y + 0.15)
    if (b && !(this.M.brecce?.aperto?.(b.px, b.pz))) { const vn = -(a.vx * b.nx + a.vz * b.nz); if (vn > 0) return this.barriera(n, a, b, vn) }
    for (const t of this.M.boschi?.carico?.attorno ?? []) { if (t.h < PIEGHEVOLE) continue; const r = 0.3 + 0.013 * t.h, dx = a.x - t.x, dz = a.z - t.z, l = Math.hypot(dx, dz) || 1e-3; if (l > r || (a.h ?? 0) > t.h) continue; const nx = dx / l, nz = dz / l, vn = -(a.vx * nx + a.vz * nz); a.x = t.x + nx * r; a.z = t.z + nz * r; if (vn <= 0) return; this.rimbalza(a, nx, nz, vn); this.botta(n, a, vn, 'legno'); const s = this.M.boschi.carico.trova(t.x, t.z, 0.05); if (s && !s.rotto) this.M.boschi.carico.colpo(s, 0.5 * LUI * vn * vn, -nx, -nz, vn); return }
    const m = U.ostacolo(a.x, a.z); if (!m || U.ostacolo(x0, z0)) return; let nx = x0 - a.x, nz = z0 - a.z, l = Math.hypot(nx, nz); if (l < 1e-4) { nx = -a.vx; nz = -a.vz; l = Math.hypot(nx, nz) || 1 } nx /= l; nz /= l
    // da che parte è libero: si prova lungo i due assi, così di striscio si scivola e non ci si pianta
    const X = !U.ostacolo(a.x, z0), Z = !U.ostacolo(x0, a.z); if (X !== Z) { nx = X ? 0 : Math.sign(x0 - a.x) || 0; nz = X ? Math.sign(z0 - a.z) || 0 : 0 } const vn = -(a.vx * nx + a.vz * nz); if (X !== Z) { if (X) a.z = z0; else a.x = x0 } else { a.x = x0; a.z = z0 } if (vn <= 0) return
    this.rimbalza(a, nx, nz, vn); this.botta(n, a, vn, 'legno'); this.M.brecce?.urtaVetro?.(a.x, U.h(a.x, a.z) - 0.5, a.z, -nx, -nz, 0.5 * LUI * vn * vn)
  }
  rimbalza(a, nx, nz, vn) { const c = controFermo({ v: vn, pieno: 1 }), k = vn + c.indietro; a.vx += nx * k; a.vz += nz * k; a.vx *= 0.8; a.vz *= 0.8 }
  botta(n, a, vn, materia, rotto = false) { const U = this.U; if (vn < 1 || U.presoDaPoco(a, 0.35)) return; this.conti.barriere++; U.suona('corpo', limita(vn / 9, 0.08, 1), a.x, a.z); U.suona(materia, limita(vn / 11, 0.05, 1), a.x, a.z, rotto); U.sbuffo(a.x, U.h(a.x, a.z) + 0.3, a.z, 0, 0, 3 + vn | 0) }
  barriera(n, a, b, vn) {
    const U = this.U, B = this.M.barriere, rete = b.s.tipo === 'rete' || b.s.tipo === 'corda', ux = -b.nx, uz = -b.nz, posto = () => { a.x = b.px + b.nx * 0.4; a.z = b.pz + b.nz * 0.4 }
    if (rete && b.s.maglia) { // la maglia fa la borsa e lo restituisce: lo ferma, non lo rimanda in pista di colpo
      posto(); if (!U.presoDaPoco(b.s, 0.3)) { const R = B.rete(b.s), c = R.colpo(b.px, b.pz, ux, uz); c.a = limita(vn * 0.07, 0.05, 0.75); c.w = limita(vn * 0.5, 0, 4); c.tenuto = false } a.vx += b.nx * vn * 1.06; a.vz += b.nz * vn * 1.06; a.vx *= 0.55; a.vz *= 0.55; return this.botta(n, a, vn, 'stoffa')
    }
    if (rete) { a.vx *= 0.75; a.vz *= 0.75; return }
    const R = vn > 1.2 && !U.presoDaPoco(b.s, 0.25) ? U.pezziVeri?.colpo(b, ux, uz, vn, LUI) : null
    if (R?.passa) { const k = Math.sqrt(Math.max(0.04, 1 - 2 * R.spesa / (LUI * vn * vn))); a.vx *= k; a.vz *= k; return this.botta(n, a, vn, b.s.tipo === 'ferro' ? 'metallo' : 'legno', true) }
    posto(); this.rimbalza(a, b.nx, b.nz, vn); this.botta(n, a, vn, b.s.tipo === 'ferro' ? 'metallo' : 'legno'); if (!R) this.M.brecce?.urtaVetro?.(b.px, U.h(b.px, b.pz) - 0.5, b.pz, ux, uz, 0.5 * LUI * vn * vn)
  }
  /** Ti arriva addosso uno che ruzzola: ti porta via le gambe, o ti sbilancia. A terra tutti e due li tiene separati scontro.js. */
  falcia(n, a, d, v, S) {
    if (d.caduta || d.mezzo || d.scena || d.immune > 0 || (d.aria && (d.y ?? 0) - this.U.h(d.x, d.z) > 0.6)) return; const dx = d.x - n.x, dz = d.z - n.z, l = Math.hypot(dx, dz) || 1e-3; if (l > 0.75 || (a.h ?? 0) > 1.6) return
    const w = this.corsa(d), rx = a.vx - w[0], rz = a.vz - w[1], r = Math.hypot(rx, rz), va = (rx * dx + rz * dz) / l; if (va < 1.2 || (a.vx * dx + a.vz * dz) / l < 0.6 || this.U.presoDaPoco(n, 1.2)) return // gli vai addosso tu: quello è scontro.js
    const u = calcolaUrto({ v: [a.vx, a.vz], w, b: (dx * rz - dz * rx) / r, ma: LUI, mb: TU, yaw: Math.PI - (d.rotta ?? 0), scivola: true }); this.conti.tu++; this.U.suona('corpo', limita(u.vn / 9, 0.1, 1), d.x, d.z); a.vx -= u.n[0] * u.persa * 0.8; a.vz -= u.n[1] * u.persa * 0.8; d.scossa = Math.max(d.scossa ?? 0, limita(u.forza * 0.12, 0.1, 0.9))
    if (d.piedi?.attivo) { const P = d.piedi; P.vx += u.spinta[0] * 0.6; P.vz += u.spinta[1] * 0.6; P.botta = Math.max(P.botta ?? 0, limita(u.forza / 6, 0.2, 0.9)); return }
    this.U.suChi(d, u.forza * (u.zona === 'gambe' ? 1.35 : 1), u.n[0], u.n[1], 'scontro', true); if (d.caduta) { const X = w[0] + u.spinta[0], Z = w[1] + u.spinta[1]; d.v = Math.hypot(X, Z); if (d.v > 0.01) d.caduta.direzione = Math.atan2(X, -Z) } void S
  }
  /** La gente in piedi del paese e dei rifugi. Quella in pista la prende già `catena`. */
  folla(n, a, v) { for (const r of this.M.persone?.vicine?.(a.x, a.z, 0.62) ?? []) { if (r.stato === 'giu' || (r.y != null && Math.abs(r.y - this.U.h(a.x, a.z)) > 0.9)) continue; const dx = r.x - a.x, dz = r.z - a.z, l = Math.hypot(dx, dz) || 1, va = (a.vx * dx + a.vz * dz) / l; if (va < 1 || this.U.presoDaPoco(r, 1.2)) continue; const k = va * LUI / (2 * LUI) * 1.1; this.M.persone.butta(r, { vx: (dx / l * 0.6 + a.vx / v * 0.4) * k, vy: 0.3, vz: (dz / l * 0.6 + a.vz / v * 0.4) * k, come: 'scontro' }); a.vx *= 0.5; a.vz *= 0.5; this.conti.cadute++; this.U.suona('corpo', limita(va / 9, 0.1, 0.9), r.x, r.z) } }
}
