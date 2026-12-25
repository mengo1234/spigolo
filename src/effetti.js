// Quello che gli sci fanno alla neve: ventaglio dalla lamina in curva, muro di neve in frenata, sbuffo allo
// stacco e botto all'atterraggio, nuvola pesante nella fresca, polvere nelle cadute. E le tracce che restano.
import { limita } from './corpo.js'
import { Spruzzi, GRANELLO, NUVOLA } from './spruzzi.js'
import { Tracce } from './tracce.js'

const liscio = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const tra = (a, b) => a + (b - a) * Math.random()
/** Quante particelle questo fotogramma, dato il ritmo al secondo (le frazioni escono a caso). */
let quota = 1 // secondo il livello di qualità
const quante = (ritmo, dt) => Math.floor(ritmo * quota * dt + Math.random())

export class Effetti {
  constructor(scena, mondo, sole) {
    this.mondo = mondo
    this.sp = new Spruzzi(scena, sole); this.tr = new Tracce(scena, mondo, sole)
    this.aria = 0; this.vy = 0; this.giu = false; this.botta = 0; this.colpo = 0
  }

  /** Quante particelle e quanto a lungo restano le tracce, secondo il livello di qualità. */
  quanto(particelle, tracce) { quota = particelle; this.sp.tetto(particelle); this.tr.lunga(tracce) }

  /** Cambio di posto (partenza, seggiovia, cartina): la matita si alza e l'aria si pulisce; le tracce restano. */
  salto() { this.tr.azzera(); this.sp.azzera(); this.aria = 0; this.giu = false; this.botta = 0 }

  /**
   * d: la discesa; piedi: due punti nel mondo; dir: dove puntano gli sci; uovo: quanto sei raccolto.
   * Torna la forza del colpo (0 se niente), per la macchina da presa.
   */
  scia(dt, d, piedi, dir, uovo = 0) {
    const M = this.mondo, sp = this.sp, v = d.v, fr = d.fresca ?? 0, e = limita(Math.abs(d.spigolo) / 55, 0, 1)
    const corsa = d.corsa ?? Math.atan2(dir.x, -dir.z), cx = Math.sin(corsa), cz = -Math.cos(corsa) // dove stai andando davvero
    const der = Math.abs(d.derapata ?? 0), uova = d.spazza ?? 0, sk = d.sbando ?? 0
    const lato = -Math.sign(d.derapata || d.spigolo) || 1, lx = -dir.z * lato, lz = dir.x * lato
    this.colpo = 0; this.botta = Math.max(0, this.botta - dt * 2.4)
    // ───── caduta: si solleva tutto, e poi si striscia
    if (d.caduta) {
      const f = piedi[0]
      if (!this.giu) { this.giu = true; this.scoppio(f, 34, 70, cx * v * 0.45, cz * v * 0.45, 1.5) }
      else if (v > 0.8) for (let i = quante(9 * Math.min(v, 14), dt); i > 0; i--) sp.lancia(f.x + tra(-0.6, 0.6), f.y + 0.1, f.z + tra(-0.6, 0.6), cx * v * 0.35 + tra(-1, 1), tra(0.3, 1.4), cz * v * 0.35 + tra(-1, 1), 0.2, NUVOLA, f.y - 0.05)
      this.aria = d.aria; this.tr.azzera(); return 0
    }
    this.giu = false
    // ───── in volo e ritorno sulla neve
    if (d.aria) {
      if (!this.aria) for (const f of piedi) this.scoppio(f, 3, 12, cx * v * 0.6, cz * v * 0.6, 0.45)
      this.aria = d.aria
      if (d.aria > 0.16) { this.tr.azzera(); return 0 } // i saltelli sulle gobbe non interrompono la traccia
    }
    if (this.aria && !d.aria) {
      const k = limita(this.aria * 1.25, 0, 1.5); this.aria = 0
      if (k > 0.2) { this.colpo = this.botta = k; for (const f of piedi) this.scoppio(f, Math.round(12 * k), Math.round(48 * k), cx * v * 0.42, cz * v * 0.42, 0.55 + 0.5 * k) }
    }
    // ───── la traccia
    const storti = Math.abs(dir.x * cz - dir.z * cx); this.fascia = storti > 0.26 ? (this.fascia ?? 0.2) + (0.84 * storti + 0.1 - (this.fascia ?? 0.2)) * (1 - Math.exp(-dt * 14)) : null
    if (this.fascia) this.tr.aggiungi([piedi[0].clone().lerp(piedi[1], 0.5)], dir.clone().set(cx, 0, cz), { largo: Math.min(1, 0.35 + storti * 0.8), fresca: fr, spigolo: d.spigolo / 55, botta: this.botta, mezza: this.fascia }) // sci di traverso: una fascia raschiata, larga quanto sono lunghi
    else this.tr.aggiungi(piedi, dir, { largo: Math.min(1, sk * 0.8 + der * 1.15 + uova * 0.3), fresca: fr, spigolo: d.spigolo / 55, botta: this.botta })
    if (v < 0.6) return this.colpo

    const gelo = d.gelo ?? 0, duro = (1 - fr * 0.6) * (1 - 0.55 * gelo) // sul ghiaccio la lamina morde poco
    // ───── il ventaglio della lamina: granelli dalla coda dello sci esterno, e dietro la farina
    const qc = liscio(2.5, 11, v) * (liscio(0.1, 0.85, e) * 1.15 + sk * 0.9) * duro * (1 - der)
    const sci = d.spigolo > 0 ? 0 : 1
    for (let i = quante(330 * qc * limita(v / 14, 0.5, 1.4), dt); i > 0; i--) {
      const f = piedi[Math.random() < 0.72 ? sci : 1 - sci], a = tra(-0.95, 0.15), fuori = tra(1.2, 4.8) * (0.55 + 0.6 * e), su = tra(0.7, 3.4) * (0.45 + 0.75 * e)
      sp.lancia(f.x + dir.x * a, f.y + 0.03, f.z + dir.z * a, cx * v * tra(0.45, 0.75) + lx * fuori, su, cz * v * tra(0.45, 0.75) + lz * fuori, tra(0.018, 0.048), GRANELLO, f.y - 0.1)
    }
    for (let i = quante(95 * qc, dt); i > 0; i--) {
      const f = piedi[sci], a = tra(-1.2, -0.35), fuori = tra(0.6, 2.6) * (0.5 + e)
      sp.lancia(f.x + dir.x * a + lx * 0.15, f.y + 0.1, f.z + dir.z * a + lz * 0.15, cx * v * tra(0.25, 0.5) + lx * fuori, tra(0.4, 1.7) * (0.4 + e), cz * v * tra(0.25, 0.5) + lz * fuori, 0.13 + 0.1 * e, NUVOLA, f.y - 0.04)
    }
    // ───── frenata: il muro di neve buttato avanti, nella direzione in cui scivoli
    const qf = liscio(0.08, 0.55, der) * liscio(0.8, 8, v)
    if (qf > 0.01) {
      for (let i = quante(520 * qf * limita(v / 10, 0.4, 1.4), dt); i > 0; i--) {
        const f = piedi[i & 1], a = tra(-0.75, 0.85), spinta = v * tra(0.75, 1.35) + tra(0, 1.5)
        sp.lancia(f.x + dir.x * a + cx * 0.15, f.y + 0.04, f.z + dir.z * a + cz * 0.15, cx * spinta + tra(-1.1, 1.1), tra(0.6, 3.6) * Math.min(1, v / 7), cz * spinta + tra(-1.1, 1.1), tra(0.018, 0.048), GRANELLO, f.y - 0.1)
      }
      for (let i = quante(170 * qf, dt); i > 0; i--) {
        const f = piedi[i & 1], a = tra(-0.7, 0.8), spinta = v * tra(0.55, 1.05)
        sp.lancia(f.x + dir.x * a + cx * 0.2, f.y + 0.1, f.z + dir.z * a + cz * 0.2, cx * spinta + tra(-0.8, 0.8), tra(0.3, 1.5), cz * spinta + tra(-0.8, 0.8), tra(0.15, 0.28), NUVOLA, f.y - 0.04, 1.15)
      }
    }
    // ───── spazzaneve: due piccoli sbuffi dalle lamine di dentro
    if (uova > 0.15) for (let i = quante(46 * uova * liscio(0.5, 6, v), dt); i > 0; i--) {
      const f = piedi[i & 1], l = i & 1 ? 1 : -1
      sp.lancia(f.x + dir.x * tra(-0.2, 0.5), f.y + 0.05, f.z + dir.z * tra(-0.2, 0.5), cx * v * 0.8 - dir.z * l * tra(0.2, 1.2), tra(0.2, 1), cz * v * 0.8 + dir.x * l * tra(0.2, 1.2), tra(0.03, 0.09), Math.random() < 0.3 ? NUVOLA : GRANELLO, f.y - 0.06)
    }
    // ───── il filo di neve dietro le code, anche andando dritto
    for (let i = quante(34 * liscio(5, 18, v) * duro, dt); i > 0; i--) {
      const f = piedi[i & 1]
      sp.lancia(f.x - dir.x * 0.85, f.y + 0.02, f.z - dir.z * 0.85, cx * v * 0.55 + tra(-0.7, 0.7), tra(0.2, 1.1), cz * v * 0.55 + tra(-0.7, 0.7), tra(0.015, 0.04), GRANELLO, f.y - 0.06)
    }
    if (gelo > 0.3 && sk + der > 0.25) for (let i = quante(120 * gelo * liscio(2, 9, v) * (sk + der), dt); i > 0; i--) { const f = piedi[i & 1], a = tra(-0.8, 0.8); sp.lancia(f.x + dir.x * a, f.y + 0.02, f.z + dir.z * a, cx * v * tra(0.8, 1.2) + tra(-1.6, 1.6), tra(0.2, 1.1), cz * v * tra(0.8, 1.2) + tra(-1.6, 1.6), tra(0.01, 0.022), GRANELLO, f.y - 0.05) } // schegge
    // ───── neve fresca: gli scarponi la spaccano, si alza una nuvola pesante che resta dietro; in curva va a muro
    if (fr > 0.05) {
      const q = fr * liscio(1.5, 9, v) * (1 - 0.45 * uovo) * (1 + 0.8 * limita(d.sprofonda ?? 0, 0, 1.5)) // quando affondi ne sposti di più
      for (let i = quante(64 * q * (1 + 1.3 * e), dt); i > 0; i--) {
        // le nuvole si aprono ai lati: in mezzo il solco dietro di te resta in vista
        const f = piedi[i & 1], a = tra(0.1, 1.1), x = f.x - dir.x * a, z = f.z - dir.z * a, fuori = (i & 1 ? 1 : -1) * tra(0.5, 1.9) + lato * e * tra(0, 4), y = M.altezza(x, z)
        sp.lancia(x, y + 0.12, z, cx * v * tra(0.4, 0.68) - dir.z * fuori, tra(0.3, 1.3 + 2.4 * e) * (1 - 0.45 * uovo), cz * v * tra(0.4, 0.68) + dir.x * fuori, 0.13 + 0.09 * q + 0.08 * e, NUVOLA, y - 0.03, 0.7)
      }
      for (let i = quante(120 * q, dt); i > 0; i--) {
        const f = piedi[i & 1], fuori = (i & 1 ? 1 : -1) * tra(0.4, 2.2) + lato * e * tra(0, 4)
        sp.lancia(f.x - dir.x * tra(-0.4, 0.8), f.y + 0.12, f.z - dir.z * tra(-0.4, 0.8), cx * v * tra(0.5, 0.8) - dir.z * fuori, tra(1, 3.6), cz * v * tra(0.5, 0.8) + dir.x * fuori, tra(0.03, 0.08), GRANELLO, f.y - 0.2)
      }
    }
    return this.colpo
  }

  /** Uno sbuffo tondo: n nuvole e g granelli attorno al punto f, trascinati avanti di (ax, az). */
  scoppio(f, n, g, ax, az, forza) {
    n *= Math.min(1, quota); g *= quota
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, r = tra(0.5, 3) * forza; this.sp.lancia(f.x + Math.cos(a) * 0.2, f.y + 0.08, f.z + Math.sin(a) * 0.2, ax + Math.cos(a) * r, tra(0.2, 1.3) * forza, az + Math.sin(a) * r, tra(0.14, 0.27) * (0.6 + 0.4 * forza), NUVOLA, f.y - 0.04) }
    for (let i = 0; i < g; i++) { const a = Math.random() * 6.283, r = tra(0.8, 4) * forza; this.sp.lancia(f.x + Math.cos(a) * 0.25, f.y + 0.05, f.z + Math.sin(a) * 0.25, ax * 1.2 + Math.cos(a) * r, tra(0.8, 4) * forza, az * 1.2 + Math.sin(a) * r, tra(0.02, 0.055), GRANELLO, f.y - 0.1) }
  }
}
