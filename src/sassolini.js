// Ghiaia e sassi veri sulla neve: sotto le rocce, attorno ai massi, sui dossi ventati, sul ciglio delle strade. Non in pista.
// Stanno fermi e non costano conti. Quando ci passi sopra schizzano da sotto gli sci e rotolano a valle (src/minuzie.js): graffio, suono, qualche scintilla.
// Quelli medi li sposti, ma ti fanno inciampare; i macigni (src/massi.js) ti fermano.
import * as THREE from 'three'
import { materiaSasso, sasso } from './minuzie.js'
import { perLivello } from './qualita.js'
import { Fumo, SCINTILLA } from './fumo.js'
import { SCIATORE } from './urti-conti.js'

/** fin: metri fin dove si vedono i sassolini; fitti: quanti se ne seminano. Lo stesso prato di sassi ovunque, sul telefono finisce prima. */
export const GHIAIA = { fin: 26, fitti: 1 }
const cambiati = new Set()
perLivello(GHIAIA, { leggera: { fin: 15, fitti: 0.55 }, media: { fin: 20, fitti: 0.8 }, ultra: { fin: 38, fitti: 1 } }, () => cambiati.forEach((f) => f()))
const LATO = 8, PASSO = 0.42, MEDIO = 0.09, tra = (a, b) => a + (b - a) * Math.random(), limita = (v, a, b) => Math.min(b, Math.max(a, v)), smooth = (a, b, x) => { const t = limita((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const caso = (x, z) => { const n = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return n - Math.floor(n) }
const Q = new THREE.Quaternion(), E = new THREE.Euler(), M = new THREE.Matrix4(), P = new THREE.Vector3(), S = new THREE.Vector3(), C = new THREE.Color()

export class Sassolini {
  /** U: src/urti.js (il mondo è U.M); minuzie: src/minuzie.js. */
  constructor(U, minuzie) {
    this.U = U; this.M = U.M; this.Z = minuzie; this.celle = new Map(); this.centro = [1e9, 0]; this.vista = (x, z) => this.M.fx?.tr?.quota(x, z) ?? this.M.altezza(x, z) /* la neve com'è disegnata, a facce di due metri e mezzo: un sasso di due dita ci affogherebbe */; this.conti = { schizzati: 0, inciampi: 0, fermati: 0 }; this.p = {}
    this.fino = { value: new THREE.Vector2(20, 26) }; this.finoGrandi = { value: new THREE.Vector2(44, 60) }
    const mat = (f) => { const q = materiaSasso(true); q.userData.uFino = f; return q }, piccoli = mat(this.fino), grandi = mat(this.finoGrandi)
    this.maglie = [[sasso(3, 1), piccoli, 1500], [sasso(8, 1), piccoli, 1500], [sasso(5, 3), grandi, 220], [sasso(12, 3), grandi, 220]].map(([g, m, n], i) => { const o = new THREE.InstancedMesh(g, m, n); o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); o.setColorAt(0, C.set('#fff')); o.count = 0; o.visible = false; o.frustumCulled = false; o.castShadow = i > 1; o.receiveShadow = true; o.userData.senzaPiede = true; this.M.scena.add(o); return o })
    this.scintille = new Fumo(this.M.scena); cambiati.add(() => { this.centro[0] = 1e9 })
  }
  rumore(x, z, c) { const d = (this.grana ??= this.M.paesaggio?.U?.uRumore?.value?.image?.data); if (!d) return 0; const u = (x * 256 % 256 + 256) % 256 | 0, v = (z * 256 % 256 + 256) % 256 | 0; return d[(v * 256 + u) * 4 + c] / 255 }
  /** Quanta ghiaia c'è qui, 0–1: gli stessi disegni della neve (src/aperto.js), così i sassi stanno dove il terreno è scoperto. */
  quanta(x, z, massi) {
    const M = this.M, L = M.paesaggio; M.piste?.vicina(x, z, this.p); const marg = this.p.margine ?? -99, K = (a, b) => M.celleStrada?.has(Math.floor(a / 4) * 8192 + Math.floor(b / 4)); let q = 0
    if (K(x, z)) { let orlo = 0; for (const [a, b] of [[3, 0], [-3, 0], [0, 3], [0, -3]]) if (!K(x + a, z + b)) orlo = 1; return orlo * 0.20 * smooth(0.35, 0.65, this.rumore(x / 11, z / 11, 0)) }
    if (marg > -1.5 || M.paese?.occupato(x, z)) return 0
    if (L?.pietrisco) { const u = Math.round((x - L.x0) / L.p), v = Math.round((z - L.z0) / L.p); if (u >= 0 && v >= 0 && u < L.w && v < L.h) { const c = v * L.w + u, sotto = Math.min(1, L.pietrisco[c] * 2.2 / 255), campo = smooth(0.56, 0.76, this.rumore(x / 23, z / 23, 3)) * smooth(0.02, 0.3, sotto); q = Math.max(q, campo * 0.75, L.roc[c] / 255 * 0.5) } }
    for (let k = 0; k < massi.length; k += 7) { const s = massi[k + 3], l = Math.hypot(massi[k] - x, massi[k + 2] - z); if (l < s * 2.6 + 0.8) q = Math.max(q, (1 - smooth(s * 0.5, s * 2.6 + 0.8, l)) * 0.5 * limita(s, 0.4, 1)) } // attorno ai massi, quello che il gelo ha staccato
    if (marg < -6) { const dosso = smooth(0.58, 0.74, this.rumore(x / 37, z / 37, 0) * 0.7 + this.rumore(x / 37, z / 37, 2) * 0.3); if (dosso > 0) q = Math.max(q, dosso * smooth(0.50, 0.68, this.rumore(x / 2.3, z / 2.3, 3) * 0.55 + this.rumore(x / 2.3, z / 2.3, 1) * 0.45) * 0.55) }
    return q * smooth(-1.5, -4, marg)
  }
  /** I sassi di un quadrato di 8 m: x, y, z, grande, giro, forma. Sempre gli stessi, decisi dalla posizione. */
  semina(i, j) {
    const k = j * 65536 + i, x0 = i * LATO, z0 = j * LATO, L = this.M.paesaggio, massi = [], out = []
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const f = L?.massiPer?.get(Math.floor((z0 + 4 + b * 7) / 80) * 4096 + Math.floor((x0 + 4 + a * 7) / 80)); if (f && !massi.di?.has(f)) { (massi.di ??= new Set()).add(f); for (let n = 0; n < f.length; n += 7) if (Math.abs(f[n] - x0 - 4) < 13 && Math.abs(f[n + 2] - z0 - 4) < 13) for (let q = 0; q < 7; q++) massi.push(f[n + q]) } }
    // prima si guarda il quadrato a maglie larghe: se non c'è niente non si semina
    const D = []; let c = 0; for (let v = 0; v <= 4; v++) for (let u = 0; u <= 4; u++) { const q = this.quanta(x0 + u * 2, z0 + v * 2, massi); D.push(q); c += q }
    if (c > 0.05) for (let v = 0; v < LATO / PASSO; v++) for (let u = 0; u < LATO / PASSO; u++) {
      const X = i * 131 + u, Z = j * 137 + v, x = x0 + (u + caso(X, Z)) * PASSO, z = z0 + (v + caso(Z + 31, X)) * PASSO, a = Math.min(3.999, (x - x0) / 2), b = Math.min(3.999, (z - z0) / 2), p = a | 0, r = b | 0, s = a - p, t = b - r, q = ((D[r * 5 + p] * (1 - s) + D[r * 5 + p + 1] * s) * (1 - t) + (D[r * 5 + p + 5] * (1 - s) + D[r * 5 + p + 6] * s) * t) * (0.35 + 1.3 * caso(Math.floor(x / 1.1) + 7, Math.floor(z / 1.1))) // a chiazze
      const d = caso(X + 17, Z + 5); if (d > q * GHIAIA.fitti) continue
      let dentro = false; for (let n = 0; n < massi.length && !dentro; n += 7) dentro = Math.hypot(massi[n] - x, massi[n + 2] - z) < massi[n + 3] * 0.62; if (dentro) continue // qui c'è già un macigno
      const w = caso(X + 3, Z + 71), g = w < 0.80 ? 0.018 + 0.030 * (w / 0.8) ** 2 : w < 0.972 ? 0.048 + 0.045 * (w - 0.8) / 0.172 : 0.11 + 0.15 * ((w - 0.972) / 0.028) ** 1.5
      out.push(x, this.vista(x, z) + g * 0.05, z, g, caso(Z, X) * 6.283, caso(X + 9, Z) < 0.5 ? 0 : 1)
    }
    const f = new Float32Array(out); this.celle.set(k, f); if (this.celle.size > 260) for (const [n] of this.celle) { const a = ((n % 65536) + 98304) % 65536 - 32768, b = Math.round((n - a) / 65536); if (Math.hypot(a * LATO - this.centro[0], b * LATO - this.centro[1]) > 140) this.celle.delete(n) } return f
  }
  cella(x, z) { return this.celle.get(Math.floor(z / LATO) * 65536 + Math.floor(x / LATO)) }
  /** Rimette i sassi attorno a (x, z): al più due quadrati nuovi per volta, i più vicini per primi. */
  aggiorna(x, z, tutto = false) {
    if (!tutto && !this.manca && Math.hypot(x - this.centro[0], z - this.centro[1]) < 3.5) return; if (!this.M.paesaggio?.massiPer) return
    const R = Math.max(GHIAIA.fin + 4, 34), n = [0, 0, 0, 0], lista = []; let nuovi = 0; this.manca = false; this.centro = [x, z]; this.fino.value.set(GHIAIA.fin * 0.72, GHIAIA.fin); this.finoGrandi.value.set(R * 0.8, R + 4)
    for (let j = Math.floor((z - R) / LATO); j <= Math.floor((z + R) / LATO); j++) for (let i = Math.floor((x - R) / LATO); i <= Math.floor((x + R) / LATO); i++) { const d = Math.hypot((i + 0.5) * LATO - x, (j + 0.5) * LATO - z); if (d < R + 5) lista.push([d, i, j]) }
    lista.sort((a, b) => a[0] - b[0])
    for (const [d, i, j] of lista) {
      let f = this.celle.get(j * 65536 + i); if (!f) { if (!tutto && nuovi >= 2) { this.manca = true; continue } nuovi++; f = this.semina(i, j) }
      for (let k = 0; k < f.length; k += 6) { const g = f[k + 3]; if (g <= 0 || (g < 0.032 && Math.hypot(f[k] - x, f[k + 2] - z) > GHIAIA.fin * 0.62)) continue; // i più piccoli, oltre i dodici metri, sono meno di un punto
        const t = (g > MEDIO ? 2 : 0) + f[k + 5]; if (t < 2 && d > GHIAIA.fin + 6) continue; const o = this.maglie[t]; if (n[t] >= o.instanceMatrix.count) continue; this.posa(o, n[t]++, f, k) }
    }
    this.maglie.forEach((o, t) => { o.count = n[t]; o.visible = n[t] > 0; o.instanceMatrix.needsUpdate = o.instanceColor.needsUpdate = true })
  }
  posa(o, i, f, k) { const g = f[k + 3], a = f[k + 4], c = 0.80 + 0.42 * caso(f[k], f[k + 2]); E.set(0.35 * Math.sin(a * 7), a, 0.35 * Math.cos(a * 5)); S.set(g, g * (0.85 + 0.3 * Math.sin(a * 3)), g); o.setMatrixAt(i, M.compose(P.set(f[k], f[k + 1], f[k + 2]), Q.setFromEuler(E), S)); o.setColorAt(i, C.setRGB(c, c * 0.985, c * 0.96)) }

  /** Chi scia è andato da (x0, z0) a dove sta adesso. Torna vero se un macigno l'ha fermato. */
  passa(d, x0, z0, ux, uz, su) {
    if (su > 0.25) return false; const U = this.U, v = d.v, x = d.x, z = d.z; if (this.macigni(d, x0, z0, ux, uz, v)) return true; if (v < 0.8) return false
    let n = 0, grossi = 0; const fatti = new Set()
    for (const [a, b] of [[x, z], [x0, z0], [x + 0.4, z + 0.4], [x - 0.4, z - 0.4], [x + 0.4, z - 0.4], [x - 0.4, z + 0.4]]) {
      const f = this.cella(a, b); if (!f || fatti.has(f)) continue; fatti.add(f)
      for (let k = 0; k < f.length; k += 6) {
        const g = f[k + 3]; if (g <= 0 || Math.abs(f[k] - x) > 1 || Math.abs(f[k + 2] - z) > 1 || U.passa(f[k], f[k + 2], x0, z0, d) > 0.24 + g * 0.5) continue
        f[k + 3] = 0; this.tolti = true; const y = f[k + 1], l = (f[k] - x) * -uz + (f[k + 2] - z) * ux, di = Math.sign(l) || 1, via = v * tra(0.35, 0.95), fuori = tra(0.3, 1.8) * (0.4 + v * 0.10) * di // schizza in avanti e di lato
        if (g > MEDIO) { grossi++; this.inciampa(d, f[k], y, f[k + 2], g, ux, uz, v, di); continue }
        n++; this.Z.lancia(f[k + 5] ? 'ghiaia2' : 'ghiaia', f[k], y + 0.03, f[k + 2], ux * via - uz * fuori, tra(0.5, 1.8) + v * tra(0.04, 0.16), uz * via + ux * fuori, g, 0.95)
        if (g > 0.028 && v > 5 && Math.random() < 0.16 + g * 3) this.scintilla(f[k], y + 0.02, f[k + 2], ux * v, uz * v, 2 + g * 60 | 0)
      }
    }
    if (n) { this.conti.schizzati += n; d.v *= 1 - Math.min(0.02, n * 0.0016); d.scossa = Math.max(d.scossa ?? 0, limita(0.03 + n * 0.012 + v * 0.002, 0, 0.16)); this.gratta(limita(0.12 + n * 0.07 + v * 0.012, 0, 0.7)); if (v > 3) U.sbuffo(x, U.h(x, z), z, ux * v * 0.4, uz * v * 0.4, 2, 0.6) }
    if (v > 2) { const c = this.Z.calcia(x, z, ux * v, uz * v); if (c) this.gratta(0.2 + 0.04 * c) }
    if (this.tolti) { this.tolti = false; this.centro[0] = 1e9 } return false
  }
  /** Un sasso medio: pesa qualche chilo, parte rotolando e ti fa perdere l'equilibrio. */
  inciampa(d, x, y, z, g, ux, uz, v, di) {
    const U = this.U, m = 2650 * 0.26 * g ** 3, resta = SCIATORE / (SCIATORE + m); this.Z.lancia('sasso', x, y + g * 0.25, z, ux * v * resta * tra(0.5, 0.8) - uz * di * tra(0.4, 1.4), 0.5 + v * 0.07, uz * v * resta * tra(0.5, 0.8) + ux * di * tra(0.4, 1.4), g, 1)
    const persa = v * (1 - resta) * 1.3 + Math.min(1.5, v * g * 0.55); d.v = Math.max(0.6, v - persa * 0.7); this.conti.inciampi++; this.scintilla(x, y + 0.03, z, ux * v, uz * v, 4 + v | 0); U.suona('pietra', limita(v / 13, 0.1, 0.9), x, z); this.gratta(0.5); U.suChi(d, persa, -uz * di, ux * di, 'scontro', true)
  }
  /** I macigni più bassi di quelli che src/paesaggio.js conosce già: fermano da mezzo metro in su, sotto si scavalcano con un sobbalzo. */
  macigni(d, x0, z0, ux, uz, v) {
    const U = this.U, f = this.M.paesaggio?.massiPer?.get(Math.floor(d.z / 80) * 4096 + Math.floor(d.x / 80)); if (!f) return false
    for (let k = 0; k < f.length; k += 7) {
      const s = f[k + 3], r = s * 0.44; if (s > 1.5 || s < 0.4 || Math.abs(f[k] - d.x) > 1.6 || Math.abs(f[k + 2] - d.z) > 1.6) continue; const l = U.passa(f[k], f[k + 2], x0, z0, d); if (l > r + 0.18) continue
      let nx = x0 - f[k], nz = z0 - f[k + 2]; const q = Math.hypot(nx, nz) || 1; nx /= q; nz /= q
      if (s < 0.85) { if (v < 1.5 || U.presoDaPoco('masso' + f[k], 1)) continue; const persa = Math.min(1.9, v * 0.05 + v * s * 0.13); d.v = Math.max(0.6, v - persa); this.conti.inciampi++; U.suona('pietra', limita(v / 14, 0.1, 0.8), f[k], f[k + 2]); this.gratta(0.6); this.scintilla(f[k], f[k + 1] + s * 0.6, f[k + 2], ux * v, uz * v, 5 + v | 0); U.suChi(d, persa, nx, nz, 'scontro', true); continue }
      if (ux * nx + uz * nz > 0.05 || q < r * 0.6) continue // te ne stai già andando, o ci sei nato dentro
      const persa = U.contro(d, f[k], f[k + 2], r + 0.18, nx, nz, ux, uz); if (persa > 0.8 && !U.presoDaPoco('masso' + f[k], 0.4)) { this.conti.fermati++; const y = U.h(d.x, d.z); U.suona('pietra', limita(persa / 12, 0.1, 1), f[k], f[k + 2]); U.sbuffo(f[k] + nx * r, y + 0.3, f[k + 2] + nz * r, nx * 2, nz * 2, 4 + persa | 0); this.scintilla(f[k] + nx * r, y + 0.1, f[k + 2] + nz * r, nx * 3, nz * 3, 6 + persa | 0); U.suChi(d, persa * 0.85, nx, nz) } return true
    }
    return false
  }
  /** La lamina sulla pietra: poche scintille corte e basse, nel verso della corsa. */
  scintilla(x, y, z, vx, vz, n) { for (let i = Math.min(18, n); i > 0; i--) this.scintille.lancia(SCINTILLA, x + tra(-0.04, 0.04), y, z + tra(-0.04, 0.04), vx * tra(0.2, 0.75) + tra(-1.3, 1.3), tra(0.4, 2.6), vz * tra(0.2, 0.75) + tra(-1.3, 1.3), tra(0.010, 0.022), tra(0.10, 0.34), 1, tra(0.55, 0.8), 0.28) }
  /** Il raschio degli sci sui sassi: un graffio aspro e qualche sassolino che ticchetta. */
  gratta(forza) {
    const s = this.U.suono, t = this.U.t; if (!s?.c || t - (this.suonato ?? -9) < 0.07) return; this.suonato = t
    s.soffio(s.grani, 'bandpass', 2300 * tra(0.75, 1.35), 0.42 * forza, 0.07 + 0.10 * forza); s.soffio(s.grani, 'highpass', 5200, 0.18 * forza, 0.05); for (let i = 0; i < 2; i++) s.nota(tra(1500, 3400), 0.018, 0.035 * forza, tra(0.02, 0.16))
  }
  passo(dt, d) { this.aggiorna(d.x, d.z); if (this.scintille.vivi) this.scintille.passo(dt) }
}
