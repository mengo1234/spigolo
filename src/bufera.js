// La bufera che si sente e che porta via le cose. Il vento c'è già (vento.js: brezza, folate, riparo dei dossi): qui diventa una forza, quando il tempo è «bufera».
//   · chi scia: l'aria si prende rispetto a dove vai. Contro frena, alle spalle spinge, di fianco ti fa scarrocciare; per aria molto di più. Non fa mai cadere e non ferma mai.
//   · chi cammina: si china, contro fatica, nelle raffiche forti viene spostato.
//   · le cose: a ogni raffica volano tovaglioli, berretti, posate e boccali; si rovesciano sedie, lavagne, sdraio, slitte e tavolini. Restano corpi veri (sfuse.js, mobili.js) e il vento continua a spingerli.
//   · si vede meno mentre la raffica passa, e dai tetti la neve parte in lunghe strisce.
// Dietro una casa si sta al riparo. Vicino ai bambini non vola niente di pesante, e chi è seduto a un tavolo se lo tiene.
import { LUCE } from './luce.js'
import { VENTO } from './vento.js'
import { ARIA_VIVA, VELO, NUVOLA } from './spruzzi.js'
import { perLivello } from './qualita.js'

/** Per ogni raffica: quante cose leggere e quanti mobili partono al massimo · strisce di neve dai tetti al secondo · veli di neve che attraversano la vista al secondo */
export const PORTA = { cose: 12, mobili: 2, tetti: 26, veli: 46 }
perLivello(PORTA, { leggera: { cose: 4, mobili: 1, tetti: 6, veli: 10 }, media: { cose: 8, mobili: 1, tetti: 14, veli: 24 }, ultra: { cose: 20, mobili: 3, tetti: 44, veli: 80 } })
const FONDO = 8, RAFFICA = 14, K = 0.0042, TETTO = 1.9 // metri al secondo di vento fisso e in più nella folata · resistenza dell'aria per chilo · accelerazione massima
// chi si muove, con quanta aria (m/s) si rovescia
const VOLA = { sedia: 12, panca: 18, lavagna: 14, sdraio: 14, slitta: 13, tondo: 15, botte: 21, ombrellone: 18 }
const tra = (a, b) => a + (b - a) * Math.random(), limita = (v, a, b) => Math.min(b, Math.max(a, v)), liscio = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }

/** L'altezza del tetto, dalla sua forma vera (senza la scritta che ci sta sopra). */
function colmo(R) { let h = 0; for (const o of R.children) if (o.isMesh && !o.isInstancedMesh && o.geometry.attributes.position) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); h = Math.max(h, o.geometry.boundingBox.max.y + o.position.y) } return h || 7 }

export class Bufera {
  constructor(N) { this.N = N; this.ap = N.ap; this.d = null; this.forza = 0; this.t = 0; this.qui = 0; this.o = [0, 0, 0]; this.resta = { cose: 0, mobili: 0, capo: 0 }; this.attesa = 0; this.volati = new WeakMap(); this.conti = { cose: 0, mobili: 0, berretti: 0 } }
  /** Quanto si è riparati da una casa sopravento, 0..1. */
  riparo(x, z) { let r = 0; for (const c of this.ap.case ?? []) { const a = x - c.p[0], b = z - c.p[1]; if (Math.abs(a) > 30 || Math.abs(b) > 30) continue; const giu = a * VENTO.x + b * VENTO.z, lato = Math.abs(a * VENTO.z - b * VENTO.x); if (giu > 3) r = Math.max(r, (1 - liscio(14, 28, giu)) * (1 - liscio(5, 9, lato))) } return r }
  /** Il vento in un punto: [x, z, m/s]. */
  in(x, z, o = this.o) {
    const f = this.forza; if (f <= 0) { o[0] = o[1] = o[2] = 0; return o }
    const F = ARIA_VIVA.campo?.folata?.(x, z) ?? VENTO.qui, t = this.t, v = f * (FONDO * (0.8 + 0.25 * Math.sin(t * 0.9 + x * 0.05) + 0.15 * Math.sin(t * 2.3 + z * 0.07)) + RAFFICA * Math.min(1.15, F)) * (1 - 0.75 * this.riparo(x, z))
    const a = 0.22 * Math.sin(t * 0.37) + 0.1 * Math.sin(t * 1.3 + x * 0.04), c = Math.cos(a), s = Math.sin(a); o[0] = (VENTO.x * c - VENTO.z * s) * v; o[1] = (VENTO.x * s + VENTO.z * c) * v; o[2] = v; return o
  }
  /** Quanto spinge l'aria chi si muove a (vx, vz), oltre alla resistenza che c'è già: [ax, az]. */
  spinta(x, z, vx, vz) {
    const [wx, wz, w] = this.in(x, z); if (w < 0.1) return null; const rx = wx - vx, rz = wz - vz, r = Math.hypot(rx, rz), v = Math.hypot(vx, vz); let ax = K * (r * rx + v * vx), az = K * (r * rz + v * vz); const l = Math.hypot(ax, az); if (l > TETTO) { ax *= TETTO / l; az *= TETTO / l } return [ax, az]
  }
  /** Chi scia o va in tavola, dopo il suo passo. */
  scia(d, dt) {
    this.d = d; if (this.forza <= 0 || d.caduta || d.trattieni) return; const a = d.corsa ?? (d.attrezzo === 'tavola' ? d.moto : undefined) ?? d.rotta, ux = Math.sin(a), uz = -Math.cos(a), S = this.spinta(d.x, d.z, ux * d.v, uz * d.v); if (!S) return
    const lungo = S[0] * ux + S[1] * uz, lato = -S[0] * uz + S[1] * ux, minimo = Math.min(d.v, 4) // lato: verso destra
    d.v = limita(d.v + lungo * dt, minimo, 28); const via = lato * (d.aria ? 0.8 : 0.3) * dt; d.x -= uz * via; d.z += ux * via; if (!d.aria && !d.derapata) d.rotta += lato * 0.012 * dt * Math.min(1, d.v / 6)
    this.sente(d, S, dt)
  }
  /** Chi cammina. P: a-piedi.js. */
  piede(P, dt) {
    this.d = P.d; if (this.forza <= 0 || P.volo > 0.8 || P.d.caduta) return; const d = P.d, S = this.spinta(d.x, d.z, P.vx, P.vz); if (!S) return; const w = this.o[2], ferma = P.d.v < 0.2 ? liscio(15, 21, w) : 1 // da fermi si resiste, finché si può
    P.vx += S[0] * 5 * ferma * dt; P.vz += S[1] * 5 * ferma * dt; P.spinta -= (S[0] * Math.sin(d.rotta) - S[1] * Math.cos(d.rotta)) * 4.6 * Math.min(1, dt * 9); this.sente(d, S, dt)
  }
  /** Quanto si sente, 0..1: la vista ondeggia (scena.js, `scuoti`). Sale svelta con la raffica e cala piano. */
  sente(d, S, dt) { const q = Math.min(1, Math.hypot(S[0], S[1]) / TETTO), r = d.raffica ?? 0; d.raffica = r + (q - r) * (1 - Math.exp(-dt * (q > r ? 5 : 1.5))) }

  passo(dt, T) {
    const f = this.forza = liscio(1.4, 2.4, T.vento); if (f <= 0) { if (this.d?.raffica) this.d.raffica = 0; if (this.velata) { this.velata = false; LUCE.uAria.value.x = 1 / T.foschia } return }
    this.t += dt; this.qui += (VENTO.qui - this.qui) * (1 - Math.exp(-dt * 2.5)); this.velata = true; LUCE.uAria.value.x = (0.75 + 1.5 * f * this.qui) / T.foschia
    const d = this.d, forte = VENTO.qui; if (!d) return
    if (forte < 0.25) this.pronta = true; else if (this.pronta && forte > 0.4) { this.pronta = false; this.resta = { cose: PORTA.cose, mobili: PORTA.mobili, capo: 1 } } // ogni raffica ha la sua parte
    this.tetti(d, dt, forte * f); this.muro(d, dt, f); this.trascina(dt)
    if (forte > 0.4 && (this.attesa -= dt) < 0) { this.attesa = 0.16; this.porta(d) }
  }
  /** Quello che parte. */
  porta(d) {
    const P = this.ap.persone, F = P?.sfuse, R = this.resta; if (!F) return; const o = [0, 0, 0]
    if (R.cose > 0) { const L = F.posate(d.x, d.z, 32); if (L.length) { const [g, q] = L[Math.random() * L.length | 0], w = this.in(q.x, q.z, o)[2]; if (w > 11 && Math.random() < limita((w - 8) / 14, 0, 1)) { const s = F.smuovi(g, q, [o[0] * tra(0.2, 0.45), tra(0.6, 2.4), o[1] * tra(0.2, 0.45)]); if (s) { R.cose--; this.conti.cose++ } } } }
    if (R.cose > 0) for (const q of F.tutte) if (q.c.dorme && !q.fisso && !q.R.mobile && q.R.aria > 0.4 && Math.random() < 0.3 && this.in(q.c.p[0], q.c.p[2], o)[2] > 13) { F.spingi(q, [o[0] * 0.25, tra(0.8, 2), o[1] * 0.25]); if (--R.cose <= 0) break } // e quello che era già per terra riparte
    if (R.mobili > 0) { const L = [...this.ap.mobili?.vicini?.(d.x, d.z, 32) ?? []].filter((q) => VOLA[q.o.tipo] && !(q.o.tipo === 'ombrellone' && !q.o.aperto) && !(q.o.tipo === 'panca' && !q.o.birra) && this.t - (this.volati.get(q) ?? -1e9) > 80 && Math.hypot(q.x - d.x, q.z - d.z) > 1.5)
      const q = L[Math.random() * L.length | 0]; if (q && this.in(q.x, q.z, o)[2] > VOLA[q.o.tipo] && !this.bimbi(q.x, q.z) && !P.vicine(q.x, q.z, q.raggio + 0.7).length) { const m = q.o.massa ?? q.T.massa(q.o), v = o[2] * limita(4.5 / (m + 6), 0.08, 0.32), J = [o[0] / o[2] * v * m, v * m * 0.18, o[1] / o[2] * v * m]; this.volati.set(q, this.t); if (this.ap.mobili.stacca(q, { J, K: [q.x, q.y + q.alto * 0.85, q.z] }).length) { R.mobili--; this.conti.mobili++; this.ap.urti?.scrolla?.('legno', 0.7, q.x, q.z, { x: q.x, z: q.z, base: q.y, alto: q.alto, largo: q.raggio }) } } }
    if (R.capo > 0) { const L = P.vicine(d.x, d.z, 26), r = L[Math.random() * L.length | 0], p = r && r.stato !== 'giu' && P.di?.(r), c = p && p.cose.find((c) => c.lato === 'T' && !c.via && c.mondo && c.h.visto && !c.tipo.startsWith('casco')); if (c && this.in(r.x, r.z, o)[2] > 15) { const s = F.lancia(c.tipo, c.mondo, [o[0] * 0.4, tra(1.4, 2.8), o[1] * 0.4]); if (s) { c.via = true; P.cose.nascondi(c.h); c.sfusa = s; R.capo--; this.conti.berretti++ } } }
  }
  /** Un bambino vicino, o sottovento sulla strada che la cosa farebbe. */
  bimbi(x, z) { for (const g of this.ap.persone?.gruppi ?? []) if (g.pronto) for (const p of g.gente) if (p.rif.bambino) { const a = p.rif.x - x, b = p.rif.z - z, giu = a * VENTO.x + b * VENTO.z; if (Math.hypot(a, b) < 3 || (giu > 0 && giu < 14 && Math.abs(a * VENTO.z - b * VENTO.x) < 4)) return true } return false }
  /** Il vento continua a spingere quello che è per aria o rotola: le cose leggere e larghe corrono con lui. */
  trascina(dt) {
    const F = this.ap.persone?.sfuse; if (!F) return; const o = [0, 0, 0]
    for (const q of F.svegli) { if (q.fisso) continue; const c = q.c, k = Math.min(3, (q.R.aria ?? 0.05) * 1.6 + 0.12 / (c.massa + 0.25)); this.in(c.p[0], c.p[2], o); const h = 1 - Math.exp(-k * dt); c.v[0] += (o[0] - c.v[0]) * h; c.v[2] += (o[1] - c.v[2]) * h; if (q.R.aria > 0.5 && !q.R.mobile) c.v[1] += o[2] * 0.22 * tra(0, 1.3) * Math.min(1, k) * dt }
  }
  /** Il muro di neve: veli larghi e nuvole basse che attraversano la vista di corsa, da sopravento. Radi fra una raffica e l'altra, fitti nella raffica. */
  muro(d, dt, f) {
    const sp = this.ap.fx?.sp; if (!sp) return; const o = [0, 0, 0]
    for (let n = Math.floor(PORTA.veli * f * (0.3 + 1.1 * this.qui) * dt + Math.random()); n > 0; n--) {
      const su = tra(4, 30), lato = tra(-24, 24), x = d.x - VENTO.x * su - VENTO.z * lato, z = d.z - VENTO.z * su + VENTO.x * lato, w = this.in(x, z, o)[2]; if (w < 5) continue
      const y = this.ap.altezza(x, z), basso = Math.random() < 0.55, g = tra(0.75, 1.1), X = x + o[0] * 0.5, Z = z + o[1] * 0.5, sale = (this.ap.altezza(X, Z) - y) / 0.5 // segue il pendio
      sp.lancia(x, y + (basso ? tra(0.1, 0.8) : tra(0.8, 3.6)), z, o[0] * g, sale + tra(-0.3, 0.7), o[1] * g, basso ? tra(0.5, 1.1) : tra(1.1, 2.4), basso && Math.random() < 0.4 ? NUVOLA : VELO, y - 4, tra(1.3, 2.2), 1)
    }
  }
  /** La neve strappata dai colmi dei tetti. */
  tetti(d, dt, forte) {
    const sp = this.ap.fx?.sp; if (!sp || this.N.posata < 0.05) return; for (const c of this.ap.case ?? []) { if (!c.o || Math.abs(c.p[0] - d.x) > 70 || Math.abs(c.p[1] - d.z) > 70) continue
      const s = Math.sin(c.rot), k = Math.cos(c.rot), base = c.o.children[0].position.y, alto = (c.colmo ??= colmo(c.o.children[0])) - 0.25; for (let n = Math.floor(PORTA.tetti * forte * dt + Math.random()); n > 0; n--) { const u = tra(-1, 1), v = tra(-6, 6), X = c.p[0] + u * k + v * s, Z = c.p[1] - u * s + v * k, g = tra(0.45, 0.8), w = FONDO + RAFFICA * forte; sp.lancia(X, base + alto + tra(-0.4, 0.3), Z, VENTO.x * w * g, tra(-0.4, 0.8), VENTO.z * w * g, tra(0.35, 1), Math.random() < 0.75 ? VELO : NUVOLA, base, tra(0.8, 1.5), 1) } }
  }
}
