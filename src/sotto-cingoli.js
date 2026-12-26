// Quello che il gatto delle nevi si prende sotto: gli alberi si piegano spinti dalla lama o dal muso, scricchiolano, perdono neve e rami, poi si spezzano.
// Il fusto caduto, se ci si passa sopra con i cingoli, si appiattisce e va in pezzi: ciocchi di tronco, rami, aghi e corteccia. I pezzi sono corpi veri
// (src/schegge.js), quindi la lama li raccoglie come tutto il resto (src/carico-lama.js). Gli alberelli più bassi non si rompono: restano coricati.
import * as THREE from 'three'
import { PIEGHEVOLE } from './neve-rami.js'
import { perLivello } from './qualita.js'
import { vivo } from './vivo.js'

export const SCHIACCIA = { insieme: 5, rami: 7, ciocchi: 4, minuzie: 1, strada: 1.3 } // strada: metri di cingolo che servono a fare a pezzi un fusto
perLivello(SCHIACCIA, { leggera: { rami: 4, ciocchi: 3, minuzie: 0.4 }, media: { rami: 5, ciocchi: 3, minuzie: 0.7 }, ultra: { insieme: 7, rami: 10, ciocchi: 5, minuzie: 1.5 } })
const limita = (v, a, b) => Math.min(b, Math.max(a, v)), tra = (a, b) => a + (b - a) * Math.random(), Q = new THREE.Quaternion(), Y = new THREE.Quaternion(), V = new THREE.Vector3(), X1 = new THREE.Vector3(1, 0, 0)
/** Di quanto si piega (radianti) prima di spezzarsi un albero alto h: uno giovane quasi a terra, uno grande appena. */
export const fino = (h) => limita(1.32 - 0.115 * h, 0.26, 1.1)
/** Sotto questa altezza è solo una frusta: si corica e basta. */
export const FRUSTA = 1.7
/** Il raggio del fusto a un terzo dell'altezza, in metri. */
export const grosso = (h) => 0.022 + 0.0105 * h

export class SottoCingoli {
  constructor(G) { this.G = G; this.piegati = []; this.dossi = []; this.nd = 0 }
  get C() { return this.G.M.boschi?.carico }
  /** Il gatto q arriva contro l'albero s. serve: i joule che gli costa spezzarlo. Torna falso se sono già troppi. */
  prendi(q, s, chi, serve = 0) {
    if (this.piegati.length >= SCHIACCIA.insieme || !this.C) return false; if (this.piegati.some((p) => p.s === s)) return true
    const f = q.f, n = this.entra(q, s), si = Math.sin(f.rotta), co = Math.cos(f.rotta), v = n.lato ? [co * n.lato, si * n.lato] : [si * n.verso, -co * n.verso]
    this.piegati.push({ s, q, chi, serve, asse: n.lato ? 'l' : 'a', segno: n.lato || n.verso, dx: v[0], dz: v[1], a: Math.max(0, (s.a ?? 0) * ((s.ax ?? 0) * v[0] + (s.az ?? 0) * v[1])), scatto: 0.1, stacco: Math.max(0, n.pen - 0.1) }); this.G.M.urti.conti.piegati++; return true
  }
  /** Quanto l'albero è entrato nella sagoma, e da che parte: davanti, dietro o di fianco. */
  entra(q, s, asse = null, segno = 1) {
    const [a, l] = this.G.urti.nel(q.f, s.x, s.z), su = 3.35 - a, giu = a + 3.4, di = 2.05 - Math.abs(l), N = this.N ??= {}
    N.dentro = su > -0.35 && giu > -0.35 && di > -0.4
    if (!asse) { const verso = q.f.v < -0.05 ? -1 : 1, av = verso > 0 ? su : giu; N.lato = av > 1.3 && di < av ? Math.sign(l) || 1 : 0; N.verso = verso; N.pen = N.lato ? di : av } else N.pen = asse === 'l' ? 2.05 - l * segno : segno > 0 ? su : giu
    return N
  }
  passo(dt) {
    const C = this.C; this.nd = 0; if (!C || dt <= 0) return
    for (let i = this.piegati.length - 1; i >= 0; i--) {
      const p = this.piegati[i], { s, q } = p; if (s.rotto || q.perso || !q.f) { this.piegati.splice(i, 1); continue }
      const N = this.entra(q, s, p.asse, p.segno), pen = N.pen - p.stacco, alto = 0.95 + 0.55 * Math.max(0, q === this.G.q ? this.G.lama.b : 0), basso = s.h < FRUSTA
      if (!N.dentro || pen < -0.3) { this.piegati.splice(i, 1); s.ax = p.dx; s.az = p.dz; s.a = p.a; s.w = 0; s.resta = basso && p.a > 0.7 ? 0.62 : p.a > fino(s.h) * 0.6 ? 0.16 : 0; C.svegli.add(s); setTimeout(() => this.G.urti.giu?.delete(p.chi), 700); continue }
      const vuole = limita(pen / alto * 0.85, 0, 1.38); p.a += (Math.max(p.a, vuole) - p.a) * (1 - Math.exp(-dt * 13)); if (vuole < p.a) p.a += (vuole - p.a) * (1 - Math.exp(-dt * 3))
      C.svegli.delete(s); s.ax = p.dx; s.az = p.dz; s.a = p.a; s.w = 0; C.riscrivi(s)
      while (p.a > p.scatto) { this.scricchiola(p); p.scatto += s.h < PIEGHEVOLE ? 0.2 : 0.07 }
      if (!basso && p.a > fino(s.h)) { this.piegati.splice(i, 1); this.spezza(p) }
    }
    for (const q of this.G.lista) if (q.f && !q.perso && q.visto?.g?.visible !== false) this.cingoli(q, dt)
  }
  /** Le fibre cominciano a cedere: uno schiocco, un po' di neve, un ramo dalla parte della lama. */
  scricchiola(p) {
    const { s } = p, C = this.C, U = this.G.M.urti, v = Math.abs(p.q.f.v), m = U.minuzie; U.suona('legno', limita(0.12 + p.a * 0.35, 0, 0.6), s.x, s.z); const T = Math.random() * 12 | 0; C.scarica(s, T / 4 | 0, T % 4, 0.7, v * 0.3, p.dx, p.dz)
    if (s.h >= PIEGHEVOLE) { const L = C.rami?.lista(s.tipo); if (L) for (let i = 0, k = 1 + (Math.random() * (L.length - 1) | 0); i < L.length; i++, k = k % (L.length - 1) + 1) if (L[k] && !(((s.via ?? 0) >> (k - 1)) & 1) && -(Math.cos(L[k].a - s.giro) * p.dx + Math.sin(L[k].a - s.giro) * p.dz) > -0.2) { C.rami.rompi(s.io * 24, k, p.dx, p.dz, 1.5 + v * 0.5); break } }
    for (let i = 0; i < 3 * SCHIACCIA.minuzie; i++) m.lancia('scorza', s.x + tra(-0.15, 0.15), s.y + tra(0.4, 1.1), s.z + tra(-0.15, 0.15), -p.dx * tra(0, 1.4) + tra(-0.7, 0.7), tra(0.3, 1.8), -p.dz * tra(0, 1.4) + tra(-0.7, 0.7), tra(0.02, 0.06), 1)
  }
  /** Cede: il fusto parte da come era piegato e finisce di cadere in avanti. */
  spezza(p) {
    const { s, q } = p, C = this.C, G = this.G, U = G.M.urti, f = q.f, v = Math.abs(f.v), grande = s.h >= PIEGHEVOLE, h = s.h, e = C.rompi(s, p.dx, p.dz, Math.max(1, v * 0.4)); if (!e) return
    const c = e.c, l = p.a; Q.setFromAxisAngle(V.set(p.dz, 0, -p.dx), l).multiply(Y.set(0, Math.sin(s.giro / 2), 0, Math.cos(s.giro / 2))); c.q = [Q.x, Q.y, Q.z, Q.w]; const k = h * e.meta; c.p = [s.x + p.dx * Math.sin(l) * k, s.y + 0.25 + h * 0.06 + Math.cos(l) * k, s.z + p.dz * Math.sin(l) * k]
    const g = grande ? 0.35 : 1 + v * 0.2; c.v = [f.vx * 0.7, 0.2, f.vz * 0.7]; c.w = [p.dz * g, tra(-0.3, 0.3), -p.dx * g]
    U.conti.rotti++; U.suona('legno', grande ? 1 : 0.6, s.x, s.z, true); U.sbuffo(s.x, s.y + 0.4, s.z, p.dx * v * 0.4, p.dz * v * 0.4, 8 + h * 1.5 | 0, 1 + h * 0.05); const r = grosso(h)
    for (let i = 0; i < (5 + h) * SCHIACCIA.minuzie; i++) U.minuzie.lancia(i % 3 ? 'scheggia' : 'scorza', s.x + tra(-r, r), s.y + tra(0.25, 0.7), s.z + tra(-r, r), p.dx * tra(0, 2.4) + tra(-1.2, 1.2), tra(0.6, 2.8), p.dz * tra(0, 2.4) + tra(-1.2, 1.2), tra(0.04, 0.08 + r * 0.5), 1); this.aghi(s.x, s.y + h * 0.4, s.z, 8 + h * 2, h * 0.12, p.dx * v * 0.4, p.dz * v * 0.4)
    if (grande) { const resta = Math.sqrt(Math.max(0, v * v - 1.6 * p.serve / 9000)); G.urti.spende(f, v, resta); G.urti.colpo(q, Math.max(1.4, v - resta), s.x, s.z, p.dx, p.dz, 'legno'); vivo.manda('albero-giu', { x: s.x, z: s.z }) }
  }
  aghi(x, y, z, n, r, vx = 0, vz = 0) { const m = this.G.M.urti.minuzie; for (let i = n * SCHIACCIA.minuzie | 0; i > 0; i--) m.lancia('aghi', x + tra(-r, r), y + tra(-r, r) * 0.6, z + tra(-r, r), vx + tra(-1, 1), tra(0.2, 1.6), vz + tra(-1, 1), tra(0.05, 0.13), 1) }

  // ───────── Sotto i cingoli
  /** Quanta parte del segmento sta sotto un cingolo, da 0 a 1. mezza: metà lunghezza lungo l'asse `lungo` del corpo. */
  sotto(f, c, mezza, lungo, n = 7) {
    let k = 0; for (let i = 0; i < n; i++) { const t = (i / (n - 1) * 2 - 1) * mezza, g = lungo ? c.gira(0, t, 0) : c.gira(t, 0, 0), [a, l] = this.G.urti.nel(f, c.p[0] + g[0], c.p[2] + g[2]), y = c.p[1] + g[1] - f.y; if (a < 2.5 && a > -2.5 && Math.abs(l) > 0.7 && Math.abs(l) < 2.2 && y < 0.75 && y > -1.2) k++ } return k / n
  }
  cingoli(q, dt) {
    const f = q.f, C = this.C, U = this.G.M.urti, v = Math.hypot(f.vx, f.vz), G = q.T.di === 'gatto', L = this.G.lama.cose?.vicini
    const vicino = (c, r) => { const x = c.p[0] - f.x, z = c.p[2] - f.z; return x * x + z * z < (r + 4) * (r + 4) && c.p[1] < f.y + 1.2 }, sulla = (c) => { if (q !== this.G.q || !L) return false; for (const o of L) if (o.c === c) return o.sopra > 0; return false }
    for (let i = C.extra.length - 1; i >= 0; i--) {
      const e = C.extra[i], c = e.c; if (!vicino(c, e.h * 0.5) || sulla(c)) continue; this.segna(c, e.h * e.meta, true, grosso(e.h) * (e.piatto ?? 1) + e.h * 0.02); if (!G || v < 0.1) continue; const s = this.sotto(f, c, e.h * e.meta, true); if (!s) continue
      const prima = e.peso ?? 0; e.peso = prima + v * dt / SCHIACCIA.strada * Math.min(1, 0.45 + s); e.piatto = 1 - 0.62 * Math.min(1, e.peso) ** 0.6; for (let k = 0; k < 3; k++) { c.v[k] *= 0.8; c.w[k] *= 0.8 } if (c.dorme) C.riposa(e)
      if ((prima * 5 | 0) !== (e.peso * 5 | 0)) { U.suona('legno', 0.35 + 0.3 * Math.random(), c.p[0], c.p[2], true); this.ramo(e, tra(-0.3, 0.9), v); this.aghi(c.p[0], c.p[1], c.p[2], 6, e.h * 0.25); U.sbuffo(c.p[0], c.p[1], c.p[2], f.vx * 0.2, f.vz * 0.2, 5) }
      if (e.peso >= 1) { this.frantuma(e, v); if (q === this.G.q && this.G.d) this.G.d.scossa = Math.max(this.G.d.scossa ?? 0, 0.12 + e.h * 0.012) }
    }
    const S = U.schegge; for (const nome of ['ciocco', 'ramo', 'ramoCiuffo', 'ramoNudo']) for (const p of S.tipi[nome].pezzi) {
      if (!p || !vicino(p.c, 1) || sulla(p.c)) continue; const c = p.c, tronco = nome === 'ciocco'; if (tronco) this.segna(c, p.scala[0] / 2, false, p.scala[1] * 0.1); if (!G || v < 0.1 || p.schiacciato || !this.sotto(f, c, p.scala[0] * 0.45, false, 3)) continue
      p.peso = (p.peso ?? 0) + v * dt; if (p.peso < 0.6) continue; p.schiacciato = true
      if (!tronco) { p.scala = [p.scala[0], p.scala[1] * 0.35, p.scala[2] * 1.12]; c.p[1] -= 0.03; S.scrivi(p); this.aghi(c.p[0], c.p[1] + 0.1, c.p[2], 4, 0.3); continue }
      if (p.scala[0] < 0.55) continue; const m = p.scala[0] / 2, g = c.gira(m / 2, 0, 0), qv = [...c.q]; p.scala = [m * 0.96, p.scala[1], p.scala[2]]; c.mezzi = [m * 0.48, c.mezzi[1], c.mezzi[2]]; c.massa /= 2; c.palline = null; const P = [...c.p]; for (let k = 0; k < 3; k++) c.p[k] = P[k] - g[k]; c.dorme = false; c.quieto = 0; S.svegli.add(p); S.scrivi(p) // il ciocco si spacca a metà
      const n = this.ciocco(P[0] + g[0], P[1] + g[1], P[2] + g[2], qv, m * 0.96, p.scala[1] * 0.1, [tra(-0.6, 0.6), 0.7, tra(-0.6, 0.6)]); if (n) n.schiacciato = true; U.suona('legno', 0.6, P[0], P[2], true); for (let i = 0; i < 6 * SCHIACCIA.minuzie; i++) U.minuzie.lancia('scheggia', P[0], P[1] + 0.05, P[2], tra(-1.6, 1.6), tra(0.5, 2.2), tra(-1.6, 1.6), tra(0.04, 0.1), 1)
    }
  }
  ciocco(x, y, z, q, lungo, r, v) { const k = r / 0.1; return this.G.M.urti.schegge.lancia('ciocco', x, y, z, ...v, { scala: [lungo, k, k], q, gira: 0.3, massa: Math.max(1.5, 3.14 * r * r * lungo * 700) }) }
  /** Un ramo che si strappa dal fusto caduto all'altezza t (da −1 a 1). */
  ramo(e, t, v) {
    const U = this.G.M.urti, g = e.c.gira(0, t * e.h * e.meta, 0), R = this.C.rami?.lista(e.tipo)?.findLast?.((r) => r && !r.secco), nome = R?.ciuffi ? 'ramoCiuffo' : R?.nudo ? 'ramoNudo' : 'ramo', L = limita(e.h * tra(0.17, 0.27) * (1.15 - 0.5 * t), 0.35, 2.2), a = Math.random() * 6.28, k = limita(0.75 + 0.3 * (e.tinta?.[0] ?? 1), 0.6, 1.1), n = Math.min(255, Math.round(k * 255)).toString(16).padStart(2, '0')
    U.schegge.lancia(nome, e.c.p[0] + g[0] + Math.cos(a) * L * 0.3, e.c.p[1] + g[1] + 0.15, e.c.p[2] + g[2] + Math.sin(a) * L * 0.3, Math.cos(a) * tra(0.6, 1.8), tra(0.8, 1.6 + v * 0.15), Math.sin(a) * tra(0.6, 1.8), { colore: `#${n}${n}${n}`, scala: [L, L * 0.95, L * 0.95], q: [0, Math.sin(-a / 2), 0, Math.cos(a / 2)], gira: 0.35, massa: 0.5 + 0.55 * L * L })
  }
  /** Il fusto va in pezzi. */
  frantuma(e, v) {
    const c = e.c, h = e.h, U = this.G.M.urti, lungo = h * e.meta * 2 * 0.82, n = limita(Math.round(lungo / 1.05), 2, SCHIACCIA.ciocchi), A = c.gira(0, 1, 0); Q.setFromUnitVectors(X1, V.set(...A).normalize()); const q = [Q.x, Q.y, Q.z, Q.w], da = -h * e.meta
    for (let i = 0; i < n; i++) { const t = da + lungo * (i + 0.5) / n, r = grosso(h) * (1.15 - 0.75 * (i + 0.5) / n); this.ciocco(c.p[0] + A[0] * t, c.p[1] + A[1] * t + 0.05, c.p[2] + A[2] * t, q, lungo / n * 0.97, r, [tra(-0.5, 0.5), tra(0.3, 0.9), tra(-0.5, 0.5)]) }
    for (let i = Math.round(SCHIACCIA.rami * limita(h / 4, 0.5, 1)); i > 0; i--) this.ramo(e, tra(-0.6, 1), v)
    this.aghi(c.p[0], c.p[1] + 0.1, c.p[2], 14 + h * 3, h * 0.3); for (let i = 0; i < (8 + h) * SCHIACCIA.minuzie; i++) { const t = tra(-0.8, 0.8) * h * e.meta; U.minuzie.lancia(i % 2 ? 'scheggia' : 'scorza', c.p[0] + A[0] * t, c.p[1] + A[1] * t + 0.08, c.p[2] + A[2] * t, tra(-1.4, 1.4), tra(0.5, 2.2), tra(-1.4, 1.4), tra(0.03, 0.11), 1) }
    U.suona('legno', 1, c.p[0], c.p[2], true); U.sbuffo(c.p[0], c.p[1], c.p[2], 0, 0, 10 + h | 0, 1.1); this.C.togli(e); vivo.manda('schianto', { x: c.p[0], y: c.p[1], z: c.p[2], dx: 0, dz: 0, v, h })
  }

  // ───────── Il mezzo ci sale sopra
  segna(c, mezza, lungo, r) { if (this.nd >= 12) return; const g = lungo ? c.gira(0, mezza, 0) : c.gira(mezza, 0, 0), D = this.dossi[this.nd] ??= {}; if (c.p[1] - this.G.M.altezza(c.p[0], c.p[2]) > 0.9) return; this.nd++; D.x = c.p[0] - g[0]; D.z = c.p[2] - g[2]; D.dx = g[0] * 2; D.dz = g[2] * 2; D.l = D.dx * D.dx + D.dz * D.dz || 1; D.r = Math.min(0.3, r * 1.7) }
  /** Quanto si alza il terreno dove c'è un tronco: ci ballano sopra cingoli e pattini. */
  dosso(x, z) { let h = 0; for (let i = 0; i < this.nd; i++) { const D = this.dossi[i], t = limita(((x - D.x) * D.dx + (z - D.z) * D.dz) / D.l, 0, 1), d = Math.hypot(x - D.x - D.dx * t, z - D.z - D.dz * t); if (d < 0.7) h = Math.max(h, D.r * (1 - (d / 0.7) ** 2)) } return h }
}
