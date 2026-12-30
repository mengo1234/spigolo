// La scia degli altri: solco e spruzzo dietro a ogni sciatore vicino, con la stessa neve di chi gioca ma più leggera.
// Un disegno solo per tutti: ognuno ha la sua penna (tracce.js). Chi muove uno sciatore chiama `segna` a ogni fotogramma e basta.
import { qualita } from './qualita.js'
import { Tracce } from './tracce.js'
import { GRANELLO, NUVOLA } from './spruzzi.js'

const TRACCIA = 130, SPRUZZO = 60 // fin dove da te, in metri
const tra = (a, b) => a + (b - a) * Math.random(), quante = (n) => Math.floor(n + Math.random())
const O = { rado: 1, largo: 0, fresca: 0, spigolo: 0, botta: 0, mezza: undefined }

export class Scie {
  constructor(scena, mondo, sole) { this.tr = new Tracce(scena, mondo, sole, 3600); this.penne = new WeakMap(); this.mondo = mondo; this.pesta = new Map(); // quante volte è già passato qualcuno in ogni quadretto
    this.via = qualita.suCambio?.(() => this.misura()); this.misura(); this.tr.mesh.material.uniforms.uLontano.value = 0.7 }
  misura() { this.tr.lunga(Math.min(3600, (qualita.ora?.tracce ?? 800) * 3.2)) } // un disegno solo: ogni pezzo sono 24 triangoli

  /**
   * chi: qualunque oggetto, è la sua penna · x, z, yaw: dove sta e dove puntano gli sci (0 = verso +z, come il gruppo 3D)
   * o: { v (m/s), curva (−1 … 1, + a destra), frena (0..1), plow (spazzaneve 0..1), tavola, taglia (1 = adulto), dist (metri da te), aria }
   */
  segna(chi, dt, x, z, yaw, o) {
    if (!o.aria) this.mondo.spruzzi?.contatto?.sciatore(chi, o.dist)
    let p = this.penne.get(chi); if (!p) this.penne.set(chi, (p = { ult: null, x, z, n: 0 }))
    const dx = x - p.x, dz = z - p.z, passo = Math.hypot(dx, dz); p.x = x; p.z = z
    if (o.aria || o.dist > TRACCIA || passo > 4) { p.ult = p.quota = null; return }
    const v = o.v ?? passo / Math.max(dt, 1e-3); if (v < 0.25 || passo < 1e-4) return
    const dir = { x: Math.sin(yaw), z: Math.cos(yaw) }, corsa = { x: dx / passo, z: dz / passo }, storto = Math.abs(dir.x * corsa.z - dir.z * corsa.x), t = o.taglia ?? 1, frena = Math.max(o.frena ?? 0, storto > 0.35 ? storto : 0), c = o.curva ?? 0
    const raspa = Math.min(1, Math.max(0, storto - 0.05) * 2.6) * Math.min(1, v / 3) // gli sci non puntano dove si va: la coda scivola in fuori, il solco si allarga e la neve si ammucchia
    O.spigolo = c; O.largo = Math.min(1, 0.55 * (o.plow ?? 0) + 0.2 * frena + 0.75 * raspa); O.rado = 1 + Math.min(1.4, Math.max(0, o.dist - 18) / 40); O.fresca = this.fresca(chi, p, x, z, dt); p.da_ = (p.da_ ?? 9) + passo; { const l = frena > (p.largo ? 0.22 : 0.46); if (l !== !!p.largo && p.da_ > 1.2) { p.largo = l; p.da_ = 0 } } /* due solchi o uno solo: chi sta sul filo non cambia a ogni passo */ O.mezza = o.tavola || p.largo ? (o.tavola ? 0.12 : 0.1) + 0.7 * frena * t : undefined
    if (O.mezza) { p.m = p.m ? p.m + (O.mezza - p.m) * (1 - Math.exp(-dt * 7)) : 0.16; O.mezza = p.m * Math.min(1, 0.25 + v / 2.5) } else p.m = 0 // si allarga scivolando e si stringe fermandosi, mai uno scalino
    O.forza = 1.25 / (1 + 0.15 * Math.min(4, this.passati(chi, x, z))) // chi segue nella stessa traccia la pesta un po': quanto pesa il segno sopra il segno lo decide già Tracce.gia
    const g = (0.11 + 0.16 * (o.plow ?? 0)) * t
    // Il solco lo fa uno sci lungo, non un punto: segue i piedi con mezzo sci di ritardo, e uno scarto secco diventa una piega.
    if (!p.ult || p.tx === undefined || Math.hypot(x - p.tx, z - p.tz) > 1.5) { p.tx = x; p.tz = z; p.dx = corsa.x; p.dz = corsa.z } else { const k = 1 - Math.exp(-passo / (0.38 * t)), ax = (x - p.tx) * k, az = (z - p.tz) * k, l = Math.hypot(ax, az); p.tx += ax; p.tz += az; if (l > 1e-5) { p.dx = ax / l; p.dz = az / l } }
    const X = p.tx, Z = p.tz, solco = { x: p.dx, z: p.dz }
    this.tr.aggiungi(O.mezza ? [{ x: X, z: Z }] : [{ x: X - dir.z * g, z: Z + dir.x * g }, { x: X + dir.z * g, z: Z - dir.x * g }], solco, O, p)
    // ── lo spruzzo: in curva dalla lamina di fuori, in frenata davanti a sé
    const sp = this.mondo.spruzzi; if (!sp || o.dist > SPRUZZO) { p.quota = null; return }
    const k = (qualita.ora?.particelle ?? 1) * dt * Math.min(1, v / 7) * (1 - 0.6 * o.dist / SPRUZZO), e = Math.min(1, Math.abs(c) * (0.7 + 1.1 * raspa)), lato = Math.sign(c) || 1, fx = dir.z * lato, fz = -dir.x * lato
    // Gli ultimi centimetri di lamina sollevano la neve. Due quote per
    // l'intero getto, anche in curva su una pista in contropendenza.
    const scala = chi.corpoVero?.P?.scala ?? t
    const coda = (o.tavola ? .72 : .76) * scala
    const fuori = (o.tavola ? .125 * t : g + .038 * t) * Math.min(1, e * 4)
    const bx = x + fx * fuori, bz = z + fz * fuori
    const y = this.mondo.altezza(bx, bz)
    const pendenza = (y - this.mondo.altezza(bx - dir.x * coda, bz - dir.z * coda)) / coda
    const dy = p.quota == null ? 0 : y - p.quota
    p.quota = y
    sp.scorre(dx, dy, dz, dt)
    for (let i = quante(k * (70 * e + 26 * O.fresca + 110 * frena + 14 * (o.plow ?? 0))); i > 0; i--) { const a = tra(-coda, .12 * scala), f = tra(0.8, 3) * (0.4 + e) * (1 - frena), s = v * tra(0.4, 0.8) * (1 + 0.4 * frena), quota = y + pendenza * a; sp.lancia(bx + dir.x * a, quota + 0.04, bz + dir.z * a, corsa.x * s + fx * f, tra(0.6, 2.4) * (0.4 + 0.6 * Math.max(e, frena)), corsa.z * s + fz * f, tra(0.016, 0.04), GRANELLO, quota - 0.06) }
    for (let i = quante(k * (30 * e * e + 26 * O.fresca + 46 * frena)); i > 0; i--) { const a = tra(-coda * 1.18, -.35 * coda), f = tra(0.4, 1.7) * e * (1 - frena), s = v * tra(0.25, 0.6) * (1 + 0.5 * frena), quota = y + pendenza * a; sp.lancia(bx + dir.x * a, quota + 0.1, bz + dir.z * a, corsa.x * s + fx * f, tra(0.3, 1.1), corsa.z * s + fz * f, 0.12 + 0.1 * Math.max(e, frena), NUVOLA, quota - 0.03, 0.8) }
    sp.scorre()
  }
  /** Quanti altri sono già passati di qui (quadretti di mezzo metro). */
  passati(chi, x, z) {
    const k = Math.floor(x * 2) * 131072 + Math.floor(z * 2), p = this.penne.get(chi); if (p.k === k) return p.n
    if (this.pesta.size > 9000) this.pesta.clear(); let n = 0; for (const o of [0, 1, -1, 131072, -131072]) n = Math.max(n, this.pesta.get(k + o) ?? 0)
    for (let i = 0; i < p.miei?.length; i++) if (p.miei[i] !== k) { const q = p.miei[i]; if (Math.abs(q - k) !== 1 && Math.abs(q - k) !== 131072) { this.pesta.set(q, (this.pesta.get(q) ?? 0) + 1); p.miei.splice(i--, 1) } }
    ;(p.miei ??= []).push(k); p.k = k; p.n += (n - p.n) * 0.5; return p.n
  }
  /** Fuori pista il solco è più fondo; il margine si guarda solo ogni tanto. */
  fresca(chi, p, x, z, dt) { if ((p.poi = (p.poi ?? 0) - dt) < 0 && this.mondo.piste?.vicina) { p.poi = 0.3; const m = this.mondo.piste.vicina(x, z, p.p ??= {}).margine; p.fr = Math.min(1, Math.max(0, (-0.5 - m) / 3)) } return p.fr ?? 0 }
  /** La penna si alza: chi salta, cade di colpo altrove o sparisce. */
  alza(chi) { const p = this.penne.get(chi); if (p) p.ult = p.quota = null }
  svuota() { this.tr.svuota(); this.penne = new WeakMap() }
}
