// Quello che la lama del gatto spinge e porta oltre alla neve: tronchi abbattuti, cartelli, panche, tavoli, pezzi di staccionata, macerie.
// Sono gli stessi corpi rigidi di urti.js, sfuse.js e neve-rami.js: qui si aggiunge solo il contatto con l'acciaio, la forma vera della lama che si muove,
// fra loro, e con la cabina. Niente si incolla: un tronco preso storto si sbilancia e cade, inclinando la lama tutto scivola giù.
import * as THREE from 'three'
import { perLivello } from './qualita.js'
import { limita } from './corpo.js'
import { LAMA } from './gatti.js'

export const CARICO = { quanti: 22, giri: 3, attrito: 0.62, regge: 2600, impasto: 9 }
perLivello(CARICO, { leggera: { quanti: 8, giri: 2 }, media: { quanti: 14, giri: 2 }, ultra: { quanti: 34, giri: 4 } })
const PIEGA = 1.5, SA = Math.sin(0.42), CA = Math.cos(0.42), A0 = -0.54, A1 = 0.96
const PEZZI = new Set(['tubo', 'asse', 'lamiera', 'sci', 'ciocco', 'ramo', 'ramoNudo', 'ramoCiuffo'])
const M4 = new THREE.Matrix4(), INV = new THREE.Matrix4(), PRIMA = new THREE.Matrix4(), V = new THREE.Vector3(), W = new THREE.Vector3()
const K = [0, 0, 0], N = [0, 0, 0], U = [0, 0, 0], T = [0, 0, 0]

/** Dalla lama a un punto (coordinate della lama): quanto è lontano dall'acciaio, e in T da che parte si esce. Infinity se non c'entra. */
export const CORDOLO = 0.3 // la neve che resta sul coltello quando si alza, metri: fa da sponda e non lascia rotolare via i tronchi
export function dallaLama(x, y, z, r, neve = null, sponda = false) {
  const ax = Math.abs(x); if (ax > LAMA.mezza + r * 0.6 || y < -r || y > 1.12 + r) return Infinity
  const ala = Math.max(0, ax - PIEGA) / CA; if (sponda && y > -0.12 && y < r && ax < LAMA.mezza) { const av = z - (LAMA.z - Math.cos(A0) * 0.44 + 0.34 + ala * SA); if (av > 0.05 && av < CORDOLO + r * 0.5) { T[0] = 0; T[1] = 1; T[2] = 0; return y } }
  const a = limita(Math.asin(limita((y - 0.42) / 0.78, -1, 1)), A0, A1), sy = Math.sin(a) * 0.78 + 0.42, sz = LAMA.z - Math.cos(a) * 0.44 + 0.34 + ala * SA
  let ny = -Math.sin(a) * 0.44 / 0.78, nz = Math.cos(a); if (y < sy - 1e-3 || y > sy + 1e-3) { ny = y - sy; nz = z - sz; const l = Math.hypot(ny, nz); if (l < 1e-4) return Infinity; T[0] = 0; T[1] = ny / l; T[2] = nz / l; return l } // sotto il coltello o sopra la griglia conta solo l'orlo
  const l = Math.hypot(ny, nz), k = ala > 0 ? 1 : 0; T[0] = -Math.sign(x) * SA * k; T[1] = ny / l * (k ? CA : 1); T[2] = nz / l * (k ? CA : 1); const d = (z - sz) * T[2] - (neve ? neve(x, limita((a / 1.5) + 0.36, 0, 1)) * 0.55 : 0); return d < -0.7 ? Infinity : d
}
/** I punti con cui un corpo tocca: palline larghe quanto il suo spessore, distese sulla faccia grande. Un tronco usa solo il fusto. */
function punti(c, fusto) {
  if (c.palline) return c.palline; const m = c.mezzi, o = [0, 1, 2].sort((i, j) => m[j] - m[i]), [a, b, k] = o, r = fusto ? limita(m[k] * 0.22, 0.1, 0.34) : Math.max(0.03, m[k]), A = Math.max(0, m[a] - r), B = fusto ? 0 : Math.max(0, m[b] - r), na = Math.min(7, 1 + Math.ceil(2 * A / 0.45)), nb = Math.min(3, 1 + Math.ceil(2 * B / 0.5)), L = []
  for (let i = 0; i < na; i++) for (let j = 0; j < nb; j++) { const p = [0, 0, 0]; p[a] = na > 1 ? (i / (na - 1) * 2 - 1) * A : 0; p[b] = nb > 1 ? (j / (nb - 1) * 2 - 1) * B : 0; L.push(p) } L.r = r; return c.palline = L
}

export class CaricoLama {
  constructor(G) { Object.assign(this, { G, vicini: [], massa: 0, pezzi: 0, spinge: 0, cerca: 0, di: null, prima: new THREE.Matrix4(), t: 0 }) }
  /** Tutti i corpi sciolti del gioco qui attorno, con il modo di svegliarli e di ridisegnarli. */
  raccogli(x, z) {
    const M = this.G.M, L = this.vicini, max = CARICO.quanti; for (const o of L) o.via = true; const metti = (c, chi, di, giu = 0) => { const l = Math.hypot(c.p[0] - x, c.p[2] - z) - c.raggio * 0.6; if (l > 5.5) return; const q = L.find((q) => q.c === c); if (q) { q.via = false; q.l = l } else L.push({ c, chi, di, l, giu, sopra: 0, toccato: 0, via: false }) }
    for (const g of M.urti?.giu ?? []) metti(g.c, g, 'urti'); for (const q of M.persone?.sfuse?.tutte ?? []) if (q.c.massa > 0.8) metti(q.c, q, 'sfuse'); for (const e of M.boschi?.carico?.extra ?? []) if (e.c) metti(e.c, e, 'rami')
    for (const o of this.G.lama?.slitte.lista ?? []) metti(o.corpo, o, 'mezzi'); const K = M.urti?.schegge?.tipi; for (const k in K) if (PEZZI.has(k)) for (const p of K[k].pezzi) if (p) metti(p.c, p, 'schegge') // assi e lamiere dei muri sfondati, sci persi
    for (let i = L.length - 1; i >= 0; i--) if (L[i].via) L.splice(i, 1); if (L.length > max) { L.sort((a, b) => (b.sopra - a.sopra) || a.l - b.l); L.length = max }
  }
  sveglia(o) { const M = this.G.M; o.c.dorme = false; o.c.quieto = 0; if (o.di === 'urti') { M.urti.corpi.add(o.chi); const R = o.chi.R; if (R) { R.x = o.c.p[0]; R.z = o.c.p[2]; R.t = M.urti.t } } else if (o.di === 'sfuse') M.persone.sfuse.svegli.add(o.chi); else if (o.di === 'schegge') M.urti.schegge.svegli.add(o.chi); else if (o.di === 'mezzi') return; else M.boschi.carico.svegli.add(o.chi) }
  disegna(o) { const M = this.G.M; if (o.di === 'urti') M.urti.posa(o.chi); else if (o.di === 'sfuse') { if (!o.chi.via) M.persone.sfuse.scrivi(o.chi) } else if (o.di === 'schegge') M.urti.schegge.scrivi(o.chi); else if (o.di === 'mezzi') { if (o.chi.corpo) this.G.lama.slitte.mostra(o.chi) } else M.boschi.carico.riposa(o.chi) }

  passo(q, dt, lama) {
    this.t += dt; if (dt <= 0) return; const P = q.visto.pala; P.updateWorldMatrix(true, false); M4.copy(P.matrixWorld).multiply(W0); if (this.di !== q) { this.di = q; this.prima.copy(M4); this.vicini.length = 0; this.cerca = 0 }
    INV.copy(M4).invert(); PRIMA.copy(this.prima).multiply(INV); this.prima.copy(M4) // dove stava un istante fa lo stesso punto dell'acciaio
    if ((this.cerca -= dt) < 0) { this.cerca = 0.15; V.set(0, 0.4, LAMA.z).applyMatrix4(M4); this.raccogli(V.x, V.z) }
    let massa = 0, pezzi = 0, spinge = 0; if (!this.vicini.length) { this.massa = this.pezzi = this.spinge = 0; return }
    const n = q.visto.neve, neve = n?.g.visible ? (x, v) => n.gonfia(x, v) : null, alza = lama.b > (this.b ?? lama.b) + 1e-4, svuota = lama.apre > 0.05, basso = lama.b < 0.5, sponda = lama.b > 0.3 && !svuota; this.b = lama.b
    for (const o of this.vicini) { o.tocca = 0; if (o.di === 'sfuse' && o.chi.via) o.toccato = 0 }
    for (let g = 0; g < CARICO.giri; g++) {
      for (const o of this.vicini) if (!(o.di === 'sfuse' && o.chi.via)) { this.lama(o, dt, o.di === 'mezzi' ? null : neve, sponda) /* 260 chili nella neve ci affondano */; this.scafo(q, o, dt) }
      for (let i = 0; i < this.vicini.length; i++) for (let j = i + 1; j < this.vicini.length; j++) this.fra(this.vicini[i], this.vicini[j])
    }
    for (const o of this.vicini) {
      const c = o.c; if (o.tocca) { o.toccato = this.t; this.sveglia(o); if (o.tocca > c.massa * 1.6 && !(o.zitto > this.t)) { o.zitto = this.t + 0.35; this.G.M.urti?.suona(c.materia, limita(o.tocca / 900 + 0.12, 0, 0.9), c.p[0], c.p[2]) } }
      // mentre la lama sale da terra prende la neve con tutto quello che c'è dentro: il pezzo viene su in quel cuscino, tirato verso l'acciaio, poi è solo appoggiato
      const preso = this.t - o.toccato < 0.35; if (alza && !svuota) {
        W.fromArray(c.p).applyMatrix4(INV); if (basso) o.preso = o.preso || Math.abs(W.x) < LAMA.mezza - 0.1 && W.z > LAMA.z - 0.3 && W.z < LAMA.z + 1.35 + Math.min(0.5, c.raggio * 0.2) && W.y < (o.di === 'rami' ? 2.4 : 1.5) && W.y > -0.7
        if (o.preso) { const r = punti(c, o.di === 'rami').r, dy = limita((0.24 + r - W.y) * 3, 0, 1.3), dz = limita((LAMA.z + 0.2 + r - W.z) * 3, -1.6, 0); V.fromArray(c.p); this.va(V, dt, U); W.set(0, dy, dz); const l = W.length(); W.transformDirection(M4).multiplyScalar(l); const k = 1 - Math.exp(-dt * CARICO.impasto * limita(900 / c.massa, 0.4, 1)); for (let i = 0; i < 3; i++) { c.v[i] += (U[i] + W.getComponent(i) - c.v[i]) * k; c.w[i] *= 1 - k * 0.7 } c.v[1] += 9.81 * dt * 0.85; o.toccato = this.t; this.sveglia(o); if (o.di === 'rami' && !basso) o.impiglia = true }
      } else o.preso = false
      if (o.di === 'rami' && preso && !svuota) { // un fusto spezzato non sta in piedi: si corica di traverso alla lama, dalla parte dove già pende
        const g = c.gira(0, 1, 0); if (Math.abs(g[1]) > 0.3) { V.set(...g).transformDirection(INV); o.verso ??= Math.abs(V.x) > 0.08 ? Math.sign(V.x) : (W.fromArray(c.p).applyMatrix4(INV).x > 0 ? -1 : 1); W.set(-V.z * 0.6, 0, -o.verso * Math.sign(g[1])).transformDirection(M4); const k = dt * 5.5; for (let i = 0; i < 3; i++) c.w[i] += W.getComponent(i) * k; o.toccato = this.t; this.sveglia(o) }
        // la chioma è impigliata nella neve spinta: il fusto non scappa di fianco, si porta verso il mezzo
        const x = W.fromArray(c.p).applyMatrix4(INV).x; V.fromArray(c.p); this.va(V, dt, U); V.set(1, 0, 0).transformDirection(M4); const vuole = limita(-x * 1.6, -1.5, 1.5), ha = (c.v[0] - U[0]) * V.x + (c.v[1] - U[1]) * V.y + (c.v[2] - U[2]) * V.z, k = (vuole - ha) * (1 - Math.exp(-dt * 6)); for (let i = 0; i < 3; i++) c.v[i] += V.getComponent(i) * k
        // spinto sta davanti alla lama, non sul cofano; alzato resta infilato nella neve che ha sotto finché non si rovescia
        W.fromArray(c.p).applyMatrix4(INV); const r = punti(c, true).r, vz = o.impiglia ? limita((LAMA.z + 0.22 + r - W.z) * 3, -1.6, 1.6) : Math.max(0, limita((LAMA.z + 0.4 + r - W.z) * 3, 0, 2)); if (o.impiglia || vz > 0) { const f = 1 - Math.exp(-dt * 8), vy = limita((0.3 + r - W.y) * 3, -1, 1.2); V.set(0, 0, 1).transformDirection(M4); const a = (c.v[0] - U[0]) * V.x + (c.v[1] - U[1]) * V.y + (c.v[2] - U[2]) * V.z; for (let i = 0; i < 3; i++) c.v[i] += V.getComponent(i) * (vz - a) * f; if (o.impiglia) { c.v[1] += 9.81 * dt * 0.8 + (U[1] + vy - c.v[1]) * f; for (let i = 0; i < 3; i++) c.w[i] *= 1 - f * 0.4; o.toccato = this.t; this.sveglia(o) } } } else if (o.di === 'rami') { if (svuota && (o.impiglia || o.scivola > this.t)) { if (o.impiglia) o.scivola = this.t + 1.6; V.set(0, 0, 1).transformDirection(M4); const a = c.v[0] * V.x + c.v[2] * V.z - q.f.vx * V.x - q.f.vz * V.z, k = Math.max(0, 1.7 - a) * (1 - Math.exp(-dt * 7)); c.v[0] += V.x * k; c.v[2] += V.z * k; this.sveglia(o) /* la neve che cola se lo porta giù davanti */ } o.impiglia = false }
      // alzata, la lama sta inclinata all'indietro: calcinacci, assi e cartelli restano nella conca anche quando il gatto frena o torna indietro
      if (o.di !== 'mezzi' && o.di !== 'rami' && !svuota && lama.b > 0.3 && (preso || o.sopra)) { W.fromArray(c.p).applyMatrix4(INV); const r = Math.min(0.5, punti(c, false).r); if (Math.abs(W.x) < LAMA.mezza + 0.1 && W.y > -0.3 && W.y < 1.8 && W.z < LAMA.z + 1.2 + r && W.z > LAMA.z - 0.5) {
        const f = 1 - Math.exp(-dt * 12), vz = limita((LAMA.z + 0.26 + r - W.z) * 3, -1.8, 0); V.fromArray(c.p); this.va(V, dt, U); V.set(0, 0, 1).transformDirection(M4); c.v[0] += (U[0] + V.x * vz - c.v[0]) * f; c.v[2] += (U[2] + V.z * vz - c.v[2]) * f; if (U[1] > c.v[1]) c.v[1] += (U[1] - c.v[1]) * f; for (let i = 0; i < 3; i++) c.w[i] *= 1 - f * 0.5; o.toccato = this.t; this.sveglia(o) } }
      if (o.di === 'mezzi') this.motoslitta(o, q, dt, preso, svuota, alza && !basso)
      const su = preso && c.p[1] - this.G.M.altezza(c.p[0], c.p[2]) > 0.55 && lama.b > 0.3; o.sopra = su ? 1 : 0; if (su) { massa += c.massa; pezzi++; c.aTerra = false } else if (preso) spinge += c.massa
      if (o.tocca || preso) this.disegna(o)
    }
    this.massa = massa; this.pezzi = pezzi; this.spinge += (spinge - this.spinge) * Math.min(1, dt * 5)
  }
  /** Una motoslitta spinta si gira di traverso e resta davanti all'acciaio invece di scavalcarlo; alzata, sta piantata nella neve che ha sotto finché non si rovescia. */
  motoslitta(o, q, dt, preso, svuota, su) {
    const c = o.c; V.set(0, 0, 1).transformDirection(M4); if (svuota) { if (o.impiglia) o.scivola = this.t + 1.4; o.impiglia = false; if (o.scivola > this.t) { const a = (c.v[0] - q.f.vx) * V.x + (c.v[2] - q.f.vz) * V.z, k = Math.max(0, 1.9 - a) * (1 - Math.exp(-dt * 7)); c.v[0] += V.x * k; c.v[2] += V.z * k; this.sveglia(o) } return }
    if (!preso) return; if (su) o.impiglia = true; o.chi.infossa = 1
    W.fromArray(c.p).applyMatrix4(INV); const x = W.x, y = W.y, z = W.z, [, ay, az] = c.mezzi, f = 1 - Math.exp(-dt * 8), tiene = o.impiglia, vz = limita((LAMA.z + 0.12 + c.mezzi[0] - z) * 4, tiene ? -1.6 : 0, 2.4), vx = limita((limita(x, -LAMA.mezza + az * 0.8, LAMA.mezza - az * 0.8) - x) * 2, -1.2, 1.2); V.fromArray(c.p); this.va(V, dt, U)
    V.set(0, 0, 1).transformDirection(M4); if (tiene || vz > 0) { const a = (c.v[0] - U[0]) * V.x + (c.v[1] - U[1]) * V.y + (c.v[2] - U[2]) * V.z; for (let i = 0; i < 3; i++) c.v[i] += V.getComponent(i) * (vz - a) * f }
    if (tiene || vx) { V.set(1, 0, 0).transformDirection(M4); const a = (c.v[0] - U[0]) * V.x + (c.v[2] - U[2]) * V.z; for (let i = 0; i < 3; i++) c.v[i] += V.getComponent(i) * (vx - a) * f * 0.6 }
    if (tiene) { c.v[1] += 9.81 * dt * 0.8 + (U[1] + limita((0.12 + ay - y) * 3, -1, 1.2) - c.v[1]) * f; o.toccato = this.t; this.sveglia(o) } else if (y > ay + 0.25) c.v[1] -= Math.max(0, c.v[1] - U[1]) * f + 4 * dt // non ci sale sopra
    const g = c.gira(0, 0, 1), h = c.gira(0, 1, 0); V.set(...g).transformDirection(INV); o.verso ??= Math.sign(V.x) || 1; W.set(-h[2] * 1.2, 0, h[0] * 1.2); W.y = limita((g[2] * M4.elements[0] - g[0] * M4.elements[2]) * o.verso, -1, 1) * 1.6 // dritta sui pattini, e di traverso
    const k = dt * (tiene ? 16 : 9), smorza = 1 - f * (tiene ? 0.7 : 0.35); c.w[0] = (c.w[0] + W.x * k) * smorza; c.w[1] = (c.w[1] + W.y * k) * smorza; c.w[2] = (c.w[2] + W.z * k) * smorza
  }
  /** La velocità dell'acciaio nel punto v del mondo. */
  va(v, dt, out) { W.copy(v).applyMatrix4(PRIMA); out[0] = limita((v.x - W.x) / dt, -14, 14); out[1] = limita((v.y - W.y) / dt, -6, 6); out[2] = limita((v.z - W.z) / dt, -14, 14); return out }
  lama(o, dt, neve, sponda) {
    const c = o.c, L = punti(c, o.di === 'rami'), r = L.r; let fondo = 0, nx = 0, ny = 0, nz = 0
    for (const p of L) {
      const g = c.gira(...p); V.set(c.p[0] + g[0], c.p[1] + g[1], c.p[2] + g[2]); W.copy(V).applyMatrix4(INV); const d = dallaLama(W.x, W.y, W.z, r, neve, sponda); if (d > r) continue; if (o.di === 'mezzi' && !o.impiglia) { T[1] = Math.min(0, T[1]); T[2] = Math.max(T[2], 0.3); const l = Math.hypot(...T); for (let i = 0; i < 3; i++) T[i] /= l } // tanto pesante non risale la curva dell'acciaio: va avanti
      W.set(...T).transformDirection(M4); N[0] = W.x; N[1] = W.y; N[2] = W.z; if (r - d > fondo) { fondo = r - d; nx = N[0]; ny = N[1]; nz = N[2] }
      for (let i = 0; i < 3; i++) K[i] = c.p[i] + g[i] - N[i] * r; V.fromArray(K); const J = c.urta(K, N, this.va(V, dt, U), Infinity, 0.04, neve ? CARICO.attrito + 0.2 : CARICO.attrito); o.tocca = Math.max(o.tocca, J, 1e-3)
    }
    if (fondo > 0.008) { const s = Math.min(0.14, (fondo - 0.006) * 0.55); c.p[0] += nx * s; c.p[1] += ny * s; c.p[2] += nz * s }
  }
  /** La cabina e i cingoli visti da sopra: un tronco che scavalca la lama ci sbatte, non ci passa in mezzo. */
  scafo(q, o, dt) {
    const c = o.c, f = q.f; if (c.p[1] < f.y + 0.6) return; const s = Math.sin(f.rotta), k = Math.cos(f.rotta), L = punti(c, o.di === 'rami'), r = L.r
    for (const p of L) {
      const g = c.gira(...p), x = c.p[0] + g[0], y = c.p[1] + g[1] - f.y, z = c.p[2] + g[2], a = (x - f.x) * s - (z - f.z) * k, l = (x - f.x) * k + (z - f.z) * s; if (Math.abs(l) > 2.05 + r || a > 2.1 + r || a < -2.6) continue
      if (y > 0.75 && y < 1.15 + r) { N[0] = 0; N[1] = 1; N[2] = 0; this.spinta(c, g, r, 1.15 + r - y, f, dt) } else if (Math.abs(l) < 0.95 + r && y > 1 && y < 2.55 + r && a > 0.4) { const su = 2.55 + r - y, av = 1.75 + r - a; if (av <= 0) continue; const sopra = su < av; N[0] = sopra ? 0 : s; N[1] = sopra ? 1 : 0; N[2] = sopra ? 0 : -k; this.spinta(c, g, r, Math.min(su, av), f, dt) }
    }
  }
  spinta(c, g, r, fondo, f) { for (let i = 0; i < 3; i++) K[i] = c.p[i] + g[i] - N[i] * r; U[0] = f.vx; U[1] = 0; U[2] = f.vz; c.urta(K, N, U, Infinity, 0.08, 0.4); const s = Math.min(0.1, fondo * 0.4); for (let i = 0; i < 3; i++) c.p[i] += N[i] * s }
  /** Due pezzi fra loro, come capsule: si accatastano. */
  fra(a, b) {
    const p = a.c, q = b.c, dx = q.p[0] - p.p[0], dy = q.p[1] - p.p[1], dz = q.p[2] - p.p[2], R = p.raggio + q.raggio; if (dx * dx + dy * dy + dz * dz > R * R || (p.dorme && q.dorme) || (this.t - a.toccato > 1 && this.t - b.toccato > 1)) return
    const A = p.asse(), B = q.asse(), ra = a.di === 'rami' ? punti(p, true).r : A.r, rb = b.di === 'rami' ? punti(q, true).r : B.r, u = A.a, w = B.a, uu = dot(u, u), ww = dot(w, w), uw = dot(u, w), ud = u[0] * dx + u[1] * dy + u[2] * dz, wd = w[0] * dx + w[1] * dy + w[2] * dz, D = uu * ww - uw * uw
    let s = D > 1e-6 ? limita((ud * ww - wd * uw) / D, -1, 1) : 0, t = ww > 1e-8 ? limita((s * uw - wd) / ww, -1, 1) : 0; if (uu > 1e-8) s = limita((t * uw + ud) / uu, -1, 1)
    const nx = dx + w[0] * t - u[0] * s, ny = dy + w[1] * t - u[1] * s, nz = dz + w[2] * t - u[2] * s, l = Math.hypot(nx, ny, nz), fondo = ra + rb - l; if (fondo <= 0) return
    if (l < 1e-3) { N[0] = 0; N[1] = -1; N[2] = 0 } else { N[0] = -nx / l; N[1] = -ny / l; N[2] = -nz / l } const X = [p.p[0] + u[0] * s - N[0] * ra, p.p[1] + u[1] * s - N[1] * ra, p.p[2] + u[2] * s - N[2] * ra]
    const Va = p.punto(...X), Vb = q.punto(...X), rel = [Va[0] - Vb[0], Va[1] - Vb[1], Va[2] - Vb[2]], vn = dot(rel, N); if (vn < 0) { const ia = p.leggero(X, N), ib = q.leggero(X, N), j = -1.05 * vn / (ia + ib), J = [N[0] * j, N[1] * j, N[2] * j], tx = rel.map((e, i) => e - vn * N[i]), v = Math.hypot(...tx); if (v > 1e-3) { const g = Math.min(0.45 * j, v / (ia + ib) * 0.7); for (let i = 0; i < 3; i++) J[i] -= tx[i] / v * g } p.spingi(J, ...X); q.spingi(J.map((e) => -e), ...X) }
    const m = p.massa + q.massa, k = Math.min(0.08, fondo * 0.35); for (let i = 0; i < 3; i++) { p.p[i] += N[i] * k * q.massa / m; q.p[i] -= N[i] * k * p.massa / m } this.sveglia(a); this.sveglia(b); const tt = Math.max(a.toccato, b.toccato) - 0.06; a.toccato = Math.max(a.toccato, tt); b.toccato = Math.max(b.toccato, tt)
  }
}
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], W0 = new THREE.Matrix4().makeTranslation(-LAMA.perno[0], -LAMA.perno[1], -LAMA.perno[2])
