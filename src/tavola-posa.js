// Come sta il corpo sulla tavola: di fianco, ginocchia sopra le punte, testa che guarda dove si va. E poi il piede che spinge
// sul piano, i salti, le prese, le cadute coi piedi legati e il rialzarsi dalla neve, seduti o in ginocchio.
// Tutto è scritto per chi ha il petto a destra (F = +1) e la punta avanti (−z); per l'altro verso si specchia.
import * as THREE from 'three'
import { limita } from './corpo.js'
import { BRACCIA } from './sciatore.js'
import { DURATA } from './caduta.js'
import { accompagnaPresa, guidaPresa, presaLamina } from './presa-tavola.js'
import { guidaGinocchia } from './gambe-tavola.js'
import { faccia } from './tavola.js'
import { INDIETRO, PASSO, Tavola, giroPiede } from './tavola-3d.js'

const R = Math.PI / 180, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), COSCIA = 0.44, TIBIA = 0.43, SUOLA = 0.13, TALLONE = 0.055
const dolce = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }, tra = (a, b, k) => a + (b - a) * k
const mischia = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), unito = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l) }
const finte = (B) => !B || Object.keys(BRACCIA).every((k) => BRACCIA[k].every((q, i) => Math.abs(q - B[k][i]) < 1e-3))
const Y = V(0, 1, 0), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion()

/** Un fotogramma: a bacino · su busto · fr petto · m mani [avanti, dietro] · g gomiti · c centro tavola · t assetto della tavola in gradi [beccheggio, giro, rollio] · te testa [su, verso le spalle] · gi ginocchia */
const K = (quando, o) => ({ quando, gi: [[1, 0.25, -0.35], [1, 0.25, 0.35]], ...o })
// In piedi dopo la caduta: ci si dà la spinta e si torna giù sulle ginocchia.
const SU = K(3.0, { a: [-0.1, 0.62, 0.02], su: [0.5, 0.86, -0.05], fr: [0.9, -0.45, -0.2], m: [[0.28, 0.72, -0.42], [0.3, 0.7, 0.4]], g: [[-0.3, -0.5, -0.8], [-0.3, -0.5, 0.8]], c: [0, 0, 0], t: [0, 0, 0], te: [6, -35] })
/** Lamina delle punte: in avanti sulle mani, poi la pancia; ci si tira su dalle ginocchia. */
const FACCIA = [
  K(0, { a: [0.1, 0.78, 0], su: [0.55, 0.83, -0.05], fr: [0.83, -0.55, 0], m: [[0.62, 0.95, -0.3], [0.62, 0.9, 0.3]], g: [[0, -0.2, -1], [0, -0.2, 1]], c: [0, 0, 0], t: [0, 0, -18], te: [20, -20] }),
  K(0.28, { a: [0.36, 0.5, 0], su: [0.93, 0.3, 0], fr: [0.3, -0.95, 0], m: [[0.98, 0.16, -0.36], [1.0, 0.13, 0.34]], g: [[-0.1, 0.4, -0.9], [-0.1, 0.4, 0.9]], c: [-0.02, 0.05, 0], t: [0, 0, -52], te: [35, -10] }),
  K(0.62, { a: [0.42, 0.17, 0], su: [0.99, 0.1, 0.02], fr: [0.08, -1, 0], m: [[0.98, 0.08, -0.5], [1.12, 0.08, 0.32]], g: [[-0.3, 0.5, -0.9], [-0.3, 0.5, 0.9]], c: [-0.3, 0.42, 0], t: [8, 0, -118], te: [38, 14], gi: [[0.5, -0.8, -0.3], [0.5, -0.8, 0.3]] }),
  K(1.15, { a: [0.36, 0.17, 0], su: [0.98, 0.18, 0], fr: [0.18, -0.98, 0], m: [[0.9, 0.08, -0.46], [0.95, 0.08, 0.42]], g: [[-0.4, 0.5, -0.8], [-0.4, 0.5, 0.8]], c: [-0.36, 0.2, 0], t: [-4, 0, -98], te: [28, -8], gi: [[0.5, -0.8, -0.25], [0.5, -0.8, 0.25]] }),
  K(1.85, { a: [0.02, 0.43, 0], su: [0.78, 0.62, 0], fr: [0.62, -0.78, 0], m: [[0.72, 0.09, -0.3], [0.72, 0.09, 0.3]], g: [[-0.4, 0.3, -0.9], [-0.4, 0.3, 0.9]], c: [-0.2, 0.03, 0], t: [0, 0, -66], te: [20, 0], gi: [[1, -0.35, -0.2], [1, -0.35, 0.2]] }),
  K(2.5, { a: [-0.12, 0.5, 0], su: [0.8, 0.6, 0], fr: [0.6, -0.8, 0], m: [[0.52, 0.1, -0.24], [0.52, 0.1, 0.24]], g: [[-0.2, 0.2, -1], [-0.2, 0.2, 1]], c: [-0.04, 0, 0], t: [0, 0, -26], te: [10, -10] }), SU,
]
/** Lamina dei talloni: seduti di botto, sulla schiena con la tavola per aria; si resta seduti e ci si alza con una mano dietro. */
const SCHIENA = [
  K(0, { a: [-0.2, 0.74, 0], su: [0.1, 0.99, 0], fr: [0.99, -0.1, -0.1], m: [[0.2, 1.3, -0.5], [0.15, 1.25, 0.5]], g: [[0, 0.2, -1], [0, 0.2, 1]], c: [0, 0, 0], t: [0, 0, 16], te: [-5, -20] }),
  K(0.26, { a: [-0.4, 0.3, 0], su: [-0.35, 0.93, 0], fr: [0.93, 0.35, 0], m: [[-0.5, 0.35, -0.46], [-0.55, 0.3, 0.46]], g: [[-0.5, 0.4, -0.7], [-0.5, 0.4, 0.7]], c: [0.06, 0.06, 0], t: [0, 0, 44], te: [-20, 0] }),
  K(0.6, { a: [-0.42, 0.15, 0], su: [-0.96, 0.24, 0], fr: [0.24, 0.96, 0], m: [[-0.75, 0.16, -0.68], [-0.7, 0.14, 0.7]], g: [[0, 0.3, -1], [0, 0.3, 1]], c: [0.0, 0.62, 0.02], t: [6, 5, 84], te: [-34, 16], gi: [[0.5, 1, -0.4], [0.5, 1, 0.4]] }),
  K(1.05, { a: [-0.42, 0.15, 0], su: [-0.9, 0.42, 0], fr: [0.42, 0.9, 0], m: [[-0.55, 0.1, -0.62], [-0.55, 0.1, 0.62]], g: [[-0.2, 0.3, -1], [-0.2, 0.3, 1]], c: [0.1, 0.24, 0], t: [-3, 0, 52], te: [-26, -8], gi: [[0.5, 1, -0.4], [0.5, 1, 0.4]] }),
  K(1.7, { a: [-0.44, 0.15, 0], su: [0.12, 0.99, 0], fr: [0.99, -0.12, -0.1], m: [[0.0, 0.5, -0.34], [-0.62, 0.08, 0.34]], g: [[-0.2, -0.4, -0.9], [-0.5, 0.2, 0.8]], c: [0.1, 0.03, 0], t: [0, 0, 28], te: [4, -30], gi: [[0.4, 1, -0.4], [0.4, 1, 0.4]] }),
  K(2.45, { a: [-0.36, 0.3, 0.02], su: [0.5, 0.86, -0.08], fr: [0.86, -0.5, -0.15], m: [[0.34, 0.5, -0.4], [-0.5, 0.08, 0.36]], g: [[-0.2, -0.5, -0.8], [-0.7, 0.2, 0.6]], c: [0, 0, 0], t: [0, 0, 20], te: [6, -34], gi: [[0.7, 0.8, -0.35], [0.7, 0.8, 0.35]] }), SU,
]
const sfumaF = (a, b, k) => { const o = {}; for (const n of ['a', 'su', 'fr', 'c', 't', 'te']) o[n] = mischia(a[n], b[n], k); for (const n of ['m', 'g', 'gi']) o[n] = a[n].map((v, i) => mischia(v, b[n][i], k)); return o }

/** Le prese: quale mano (0 avanti, 1 dietro), dove sulla tavola [verso le punte, lungo la tavola], e come si mette il corpo. */
export const PRESE = {
  indy: { mano: 1, p: [0.13, 0.03], piega: 102, t: [6, 0, 10] }, melon: { mano: 0, p: [-0.13, -0.04], piega: 104, t: [-4, 0, -14] },
  method: { mano: 0, p: [-0.13, -0.06], piega: 74, t: [0, -16, -46], inarca: 1 }, nose: { mano: 0, p: [0.02, -0.7], piega: 90, t: [26, 0, 0], stende: 1 }, tail: { mano: 1, p: [0.02, 0.7], piega: 90, t: [-26, 0, 0], stende: 0 },
}

export class Posa {
  constructor(tu) { this.tu = tu; this.T = new Tavola(tu); this.testa = -62; this.apre = 24; this.F = 1; this.salti = 0; this.o = {} }

  /** Da chiamare al posto di tu.applica: p è la solita posa, d la discesa (o null: fermo, in seggiovia). */
  applica(p, d, dt = 0, extra = {}) {
    const F = d ? faccia(d) : extra.guardia === 'goofy' ? -1 : 1
    if (F !== this.F) { this.F = F; this.testa *= -1; this.apre *= -1 } // in switch cambia solo dove guardi: il corpo resta dov'è
    let f = d?.caduta ? this.caduta(p, d, F) : extra.cammina ? this.cammina(p, extra) : extra.seduto !== undefined ? this.seggiola(p, extra) : this.assetto(p, d, dt, F, extra)
    if (extra.seduto !== undefined) { this.prima = f; this.tPrima = 0 } else if (this.prima) { // dalla seggiola o dai passi alla scivolata, senza scatti: intanto il piede entra nell'attacco
      const k = dolce(0, 0.7, this.tPrima += dt), v = this.prima; if (k >= 1 || d?.caduta) this.prima = null
      else { const l = (a, b) => (a && (!b || a.w * (1 - k) > b.w) ? { ...a, w: a.w * (1 - k) } : b); f = { ...f, ...sfumaF(v, f, k), libero: l(v.libero, f.libero), avanti: l(v.avanti, null), diritto: k < 0.5 && v.diritto } }
    }
    this.metti(p, f, F, d, dt)
  }

  /** In piedi sulla tavola. */
  assetto(p, d, dt, F, { monte = 0 } = {}) {
    const k = (v) => 1 - Math.exp(-dt * v), aria = d?.aria ? dolce(0.05, 0.3, d.aria) : 0, spinge = d?.piedeFuori ?? 0, tr = d?.trav ?? 0, v = d?.v ?? 0
    const e = limita((d?.spigolo ?? p.spigolo) * F, -58, 58) * (1 - aria), lean = limita((d?.piega ?? 0) * F * 0.85 + e * 0.14 + monte * F, -52, 52) * (1 - aria), punte = dolce(0, 30, e), tall = dolce(0, 30, -e)
    // Allo stacco il comando di carica torna a zero in un fotogramma.
    // Rilascia solo il carico della coda, senza filtrare la posa in ingresso.
    const volo = d?.aria || 0
    if (!volo) this.coda = limita(d?.carica ?? 0, 0, 1)
    const carica = (this.coda ?? 0) * (1 - dolce(0, 0.20, volo))
    const raccolta = p.raccolta ?? 0, trick = d?.trick?.fatto && d.trick.t.presa ? d.trick : null, presa = trick ? PRESE[trick.t.presa] : null, w = presa ? dolce(0.0, 0.28, trick.aria - (trick.presaT ?? 0.02)) * (trick.giu ? Math.max(0, 1 - trick.giu / 0.18) : 1) * dolce(0, 0.32, p.tocca ?? 1) : 0
    // Anima riconosce i salti lunghi dopo 50 ms. Accompagna il solo
    // contributo automatico di distensione mentre la tavola si stacca.
    const scatto = p.dondolo && volo > 0.05 ? dolce(0.35, 0.75, volo + (p.tocca ?? 0)) * (1 - dolce(0.06, 0.26, volo)) * (1 - 0.50 * dolce(0.05, 0.19, volo)) : 0
    let piega = limita(p.piega + 26 * scatto * (1 - (p.uovo ?? 0)) + 6 + 10 * tall + 14 * carica + 24 * raccolta, 12, 112); piega = tra(piega, presa?.piega ?? 0, w); piega = tra(piega, 30, spinge)
    const tib = (4 + piega * 0.34) * R, cos = piega * R - tib, dritte = TIBIA * Math.cos(tib) + COSCIA * Math.cos(cos), h = Math.sqrt(Math.max(0.09, dritte * dritte - (PASSO * 0.62) ** 2)), dietro = -TIBIA * Math.sin(tib) + COSCIA * Math.sin(cos)
    // la tavola: sulla lamina si alza dall'altra parte; per l'ollie la coda si carica; in volo ci si gioca
    const sl = Math.sin(Math.abs(e) * R), su = sl * this.T.larga - 0.005 * Math.min(1, sl / 0.3), SOPRA = this.T.sopra, // la lamina incide mezzo centimetro
      pop = volo ? dolce(0, 0.12, volo) * (1 - dolce(0.12, 0.3, volo)) * dolce(0, 0.20, p.tocca ?? 1) : 0, tira = 0.2 * raccolta * (1 - w) + 0.16 * w
    const t = [10 * pop - 8 * raccolta * (1 - w), 0, -e]; if (w) for (let i = 0; i < 3; i++) t[i] = tra(t[i], presa.t[i], w)
    const c = [0, su + tira, 0]
    // il bacino: sopra la tavola, verso le punte o seduto indietro; la caviglia sta un po' dietro il centro del piede
    const L = lean * R, sx = -TALLONE + 0.07 * punte - dietro * (0.62 + 0.3 * tall) - 0.02, avanti = -0.03 - 0.1 * carica * -1 + 0.05 * tr * 0 - 0.05 * dolce(6, 20, v) + 0.1 * (d?.fresca ?? 0) * dolce(2, 8, v) // in fresca il peso sta sul piede dietro
    const alto = SUOLA + SOPRA - 0.02 + h * (1 - 0.0 * w) + tira * 0.35
    const a = [sx * Math.cos(L) + alto * Math.sin(L), alto * Math.cos(L) - sx * Math.sin(L), avanti - 0.1 * spinge]
    // busto: piegato verso le punte, resta più dritto delle gambe; le spalle si aprono verso valle
    const vx = (p.vita?.x ?? 0) * F, fa = limita(tra((((p.bustoAvanti ?? 26) + 8 * scatto) * 0.62 + 6 + 17 * tall - 7 * punte + 10 * raccolta) - 10 * vx, presa?.inarca ? -10 : 46, w), -14, 78) * R, ps = L * 0.52 + fa
    const vuole = tra(limita(24 - (p.giroSpalle ?? 0) * F * 0.9 + 16 * (d?.raccolto ?? 0) + 30 * tr * 0, -40, 66), 50, spinge); this.apre += (vuole - this.apre) * (dt ? k(9) : 1); const ap = this.apre * R
    const busto = unito([Math.sin(ps), Math.cos(ps), -0.07 - 0.1 * dolce(5, 18, v) * (1 - aria) + 0.16 * carica]), fr = [Math.cos(ap), -Math.sin(ps) * 0.6, -Math.sin(ap)]
    const guarda = -(90 - this.apre) * 0.86; this.testa += (limita(guarda - (p.testaG ?? 0) * 0.4 * F, -78, 60) - this.testa) * (dt ? k(7) : 1)
    // braccia: larghe e basse, quella davanti indica la strada; se le tue le muovi tu, comandi tu
    const petto = [a[0] + busto[0] * 0.47, a[1] + busto[1] * 0.47, a[2] + busto[2] * 0.47], B = p.braccia, mie = !finte(B) && !p.assetto, sole = mie && !p.mischia /* le tue comandano; con la stanchezza si mescolano a quelle di serie */, mu = Math.sin((p.tempo ?? 0) * 7) * aria, vel = dolce(4, 16, v)
    let m = [[petto[0] + 0.16 - 0.1 * punte + 0.1 * tall, petto[1] - 0.24 + 0.1 * vel + 0.22 * aria + 0.1 * mu, petto[2] - 0.47], [petto[0] + 0.05 + 0.16 * tall - 0.06 * punte, petto[1] - 0.25 + 0.06 * vel + 0.26 * aria - 0.1 * mu, petto[2] + 0.46]]
    if (p.uovo) { const u = p.uovo; m = [mischia(m[0], [petto[0] + 0.22, petto[1] - 0.3, petto[2] - 0.34], u), mischia(m[1], [petto[0] - 0.24, petto[1] - 0.22, petto[2] + 0.28], u)] }
    const E = p.vita && !sole && !w ? p.vita : null, q = E ? E.quieto * (1 - spinge) : 0; if (E) { // le braccia sono il bilanciere: una scende dove cadi, l'altra sale; da fermi pendono morbide
      const x = E.x * F * (1 - (p.uovo ?? 0)), z = E.z; m[0][0] -= 0.2 * x; m[1][0] -= 0.26 * x; m[0][1] += 0.16 * Math.abs(x) + 0.1 * z; m[1][1] += 0.24 * Math.abs(x) - 0.12 * z; m[0][2] -= 0.1 * Math.abs(x); m[1][2] += 0.12 * Math.abs(x) - 0.12 * z; m[0][0] += 0.12 * E.g * F; m[1][0] -= 0.14 * E.g * F
      if (q > 0) { const o = Math.sin(E.t * 1.7) * 0.012 * q; m[0] = mischia(m[0], [petto[0] + 0.1, petto[1] - 0.46 + o, petto[2] - 0.33], q * 0.85); m[1] = mischia(m[1], [petto[0] + 0.06, petto[1] - 0.47 - o, petto[2] + 0.33], q * 0.85) }
    }
    const g = [[-0.25, -0.5, -0.5], [-0.3, -0.5, 0.5]], gi = [[1, 0.12, -0.42 - 0.2 * tall], [1, 0.12, 0.42 - 0.35 * punte]]
    const f = { a, su: busto, fr, m, g, c, t, te: [(p.testaS ?? 0) * 0.5 - fa / R * 0.42 + 4, this.testa], gi, curva: Math.tan(Math.min(1, Math.abs(e) * R)) * (1 - tr) + 0, galla: (d?.fresca ?? 0) * dolce(1, 7, v) * (1 - aria), scarico: d?.aria ? dolce(0, 0.12, d.aria) : 0, carica: carica + pop * 0.7, w, presa, mie }
    if (spinge > 0) this.spinta(f, d, spinge)
    return f
  }

  /** Sul piano: il piede dietro si sgancia, spinge sulla neve dalla parte delle punte e torna avanti. */
  spinta(f, d, w) {
    const u = d.passata ?? 0, terra = u < 0.5, q = terra ? u * 2 : (u - 0.5) * 2, z = terra ? tra(-0.02, 0.56, q) : tra(0.56, -0.02, dolce(0, 1, q)), y = terra ? 0 : 0.13 * Math.sin(Math.PI * q)
    f.libero = { w, p: [0.285, y, z], giro: -38, alza: terra ? 0.5 * dolce(0.6, 1, q) : 0.5 * (1 - q) }
    f.a = [tra(f.a[0], 0.02, w), f.a[1] + 0.02 * w * Math.sin(u * 12.566), f.a[2] - 0.03 * w]; f.gi[1] = mischia(f.gi[1], [0.55, 0.1, -1], w); f.gi[0] = mischia(f.gi[0], [0.9, 0.1, -0.7], w)
    const s = Math.sin(u * 6.283) * 0.13 * w; f.m[0][2] += s; f.m[1][2] += s
  }

  /** In seggiovia: un piede solo legato, la tavola pende dal piede avanti e l'altro le sta accanto; `alzato` 0 seduti, 1 in piedi. In cabina la tavola sta fuori, nel portasci, e i piedi sono liberi.
      Le quote sono quelle del sedile (veicoli.js, PROFILO_SEDILE): le controlla prove/sedile.mjs. */
  seggiola(p, { seduto, passo = 0, cabina = false }) {
    const s = seduto, y = cabina ? 0.6 : 0.625, z = cabina ? 0.325 : 0.04, l = this.F
    const f = { a: [0, tra(0.96, y, s), tra(0, z, s)], su: unito([0, 1, tra(-0.12, 0.09, s)]), fr: [tra(0.5, 0, s), 0, -1], m: [[-0.2, tra(0.95, y + 0.18, s), tra(-0.25, z - 0.225, s)], [0.2, tra(0.95, y + 0.18, s), tra(-0.2, z - 0.225, s)]], g: [[-1, -0.4, 0.4], [1, -0.4, 0.4]], c: [0.02, 0, tra(0.12, -0.08, s)], t: [0, tra(0, 16, s), 0], te: [0, tra(-20, 0, s)], gi: [[tra(0.1, -0.12, s), 0.45, -1], [tra(0.25, 0.12, s), 0.45, -1]] }
    f.diritto = true; f.libero = { w: 1, p: [tra(0.24, 0.15, s), tra(0, 0.03, s), tra(0.05 + 0.3 * passo, -0.33, s)], giro: -12, alza: 0 }
    if (cabina) { f.c = [1.37 * l, 0.13 + this.T.F.dietro, 0.34]; f.t = [90, 90 * l, -4 * l]; f.avanti = { w: 1, p: [-0.11, 0, tra(0, -0.06, s)], giro: 6, alza: 0 }; Object.assign(f.libero, { p: [0.11, 0, tra(0, -0.1, s)], giro: -6 }) }
    return f
  }

  /** A piedi con gli scarponi morbidi: la tavola sotto il braccio, dalla parte del piede dietro. `posa` 0..1: la si mette a terra. */
  cammina(p, e) {
    const { k, fase, posa } = e.cammina, w = 1 - posa, P = [0, 1].map((i) => Math.sin(fase + i * Math.PI) * 0.3 * w), su = [0, 1].map((i) => Math.max(0, Math.cos(fase + i * Math.PI)) * 0.13 * w), rimb = 0.022 * Math.cos(fase * 2) * w
    const f = { a: [0.012 * Math.sin(fase) * w, tra(0.94, 0.8, dolce(0, 0.5, posa) * dolce(1, 0.6, posa)) + rimb, 0.02], su: unito([0.05 * w, 1, -0.08 - 0.42 * posa]), fr: unito([0.1 * Math.sin(fase) * w, 0, -1]), m: [[-0.27 - 0.03 * posa, tra(0.86, 0.72, posa), -0.06 + 0.8 * P[1]], [0.36, tra(0.82, 0.5, posa), -0.05 - 0.2 * posa]], g: [[-0.5, -0.3, 0.8], [0.6, 0.1, 0.8]],
      c: [tra(0.27, 0, posa), tra(0.98, 0, posa) + rimb, tra(-0.06, 0, posa)], t: [tra(-5, 0, posa), 0, tra(-93, 0, posa)], te: [6 + 22 * posa, 0], gi: [[-0.12, 0.3, -1], [0.12, 0.3, -1]], diritto: true, curva: 0, galla: 0, carica: 0, w: 0 }
    f.avanti = { w: 1, p: [-0.12, su[0], -P[0]], giro: 6, alza: 1.4 * su[0] }; f.libero = { w: 1, p: [0.13, su[1], -P[1]], giro: -6, alza: 1.4 * su[1] }
    if (k >= 1) return f
    const vai = (a, b) => ({ w: 1, p: mischia(a.p, b.p, k), giro: tra(a.giro, b.giro, k), alza: b.alza * k }), s = this.seggiola(p, e), o = { ...f, ...sfumaF(s, f, k), avanti: vai(s.avanti ?? f.avanti, f.avanti), libero: vai(s.libero, f.libero) }; return o
  }

  /** A terra coi piedi legati. Si scivola, la tavola finisce di traverso, ci si rialza e si riparte. */
  caduta(p, d, F) {
    const c = d.caduta; c.F ??= F; c.punte ??= c.causa === 'urto' || c.causa === 'busto' || c.causa === 'avanti' ? true : c.causa === 'controlamina' || c.causa === 'interno' ? c.lato * F > 0 : (c.v0 * 10 | 0) % 2 === 0
    const chiavi = c.punte ? FACCIA : SCHIENA, t = c.t; let i = 0; while (i < chiavi.length - 2 && t > chiavi[i + 1].quando) i++
    const f = sfumaF(chiavi[i], chiavi[i + 1], dolce(chiavi[i].quando, chiavi[i + 1].quando, t)), forza = limita(((c.v0 ?? 8) - 3) / 9, 0.35, 1.1)
    // gli arti rimbalzano con la botta e si fermano per ultimi
    const botta = forza * Math.exp(-Math.max(0, t - 0.3) * 3.2) * (t > 0.24 ? 1 : 0); f.m[0][1] += 0.16 * botta * Math.abs(Math.sin(t * 13)); f.m[1][1] += 0.2 * botta * Math.abs(Math.sin(t * 11 + 1)); f.c[1] += 0.12 * botta * Math.abs(Math.sin(t * 9)); f.te[0] -= 14 * botta * Math.sin(t * 15)
    // scivolando la tavola si mette di traverso, col corpo a monte; alla fine torna a guardare la discesa
    f.gira = (c.punte ? -1 : 1) * 82 * dolce(0.15, 1.2, t) * (1 - dolce(2.75, DURATA - 0.02, t)) + (forza > 0.8 && !c.punte ? 360 * dolce(0.3, 1.45, t) : 0)
    const k = dolce(0, 0.14, t) * (1 - dolce(DURATA - 0.42, DURATA, t)); if (k >= 0.999) return f
    const in_ = this.assetto(p, { ...d, caduta: null, spigolo: d.spigolo, aria: 0, trick: null, v: 0 }, 0, F), o = sfumaF(in_, f, k); o.gira = f.gira; return o
  }

  /** Dal fotogramma allo sciatore: specchia, lega i piedi alla tavola, prende la tavola con la mano. */
  metti(p, f, F, d, dt) {
    const S = (a) => V(a[0] * F, a[1], a[2]), D = F > 0 ? 0 : 1, I = 1 - D // D: quale piede (0 sinistro, 1 destro) sta davanti
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(f.t[0] * R, f.t[1] * R * F, f.t[2] * R * F, 'YXZ')), c = S(f.c); if (f.gira) q1.setFromAxisAngle(Y, f.gira * R * F)
    const SOPRA = this.T.sopra // la lamina non entra nella neve: se serve la tavola sale
    if (!f.diritto && !d?.aria) { const T = this.T; let sotto = 0; for (const x of [-T.larga, T.larga]) for (const z of [-0.55, 0.55]) sotto = Math.min(sotto, V(x, 0, z).applyQuaternion(q).y + c.y); if (d?.caduta) for (const x of [-0.165, 0.165]) for (const z of [-PASSO, PASSO]) sotto = Math.min(sotto, V(x, SOPRA + 0.012, z).applyQuaternion(q).y + c.y); c.y -= Math.min(0, sotto + 0.005 * Math.min(1, Math.abs(f.t[2]) / 17)) }
    const aperti = [0, 0], zeta = [], gira = [], fissi = [], piedi = []
    for (const i of [0, 1]) { const davanti = i === D; zeta[i] = davanti ? -PASSO : PASSO; gira[i] = giroPiede(F, davanti); fissi[i] = q.clone().multiply(q2.setFromAxisAngle(Y, gira[i])); piedi[i] = V(0, SOPRA - 0.0, zeta[i]).applyQuaternion(q).add(c).add(V(0, SUOLA - SOPRA + 0.0, TALLONE + INDIETRO).applyQuaternion(fissi[i])).add(V(0, SOPRA, 0).applyQuaternion(q)) }
    for (const [L, I] of [[f.libero, 1 - D], [f.avanti, D]]) if (L) { // il piede fuori dall'attacco
      // Si libera prima la cinghia, si supera la sponda, si gira il
      // piede. Il rientro percorre lo stesso arco in ordine inverso.
      const w = L.w, va = dolce(0.39, 0.88, w), alza = dolce(0.18, 0.49, w) * dolce(1, 0.78, w)
      const qa = new THREE.Quaternion().setFromEuler(new THREE.Euler(-L.alza, L.giro * R * F, 0, 'YXZ'))
      aperti[I] = dolce(0, 0.19, w)
      const caviglia = V(0, SUOLA, TALLONE)
      piedi[I].sub(caviglia.clone().applyQuaternion(fissi[I])).lerp(S(L.p), va)
      piedi[I].add(V((I ? -1 : 1) * 0.058 * va, 0.222, -0.058).applyQuaternion(fissi[I]).multiplyScalar(alza))
      fissi[I].slerp(qa, va)
      piedi[I].add(caviglia.applyQuaternion(fissi[I]))
    }
    const o = { a: S(f.a), su: S(f.su), fr: S(f.fr), m: [], g: [], gi: [] }; for (const n of ['m', 'g', 'gi']) { o[n][D] = S(f[n][0]); o[n][I] = S(f[n][1]) }
    let presa
    if (f.mie) this.tueBraccia(p, o)
    if (f.w > 0) { // la mano arriva davvero alla lamina: se non basta il braccio, ci si china
      const P = f.presa, j = P.mano ? I : D
      const t = presaLamina(this.T.F, f, F, j, q, c, d?.fakie)
      guidaPresa(this.tu, j, t, F, dt)
      presa = j ? [{ k: 0 }, t] : [t, { k: 0 }]
      const centroPrima = o.a.clone().addScaledVector(o.su, 0.47)
      const mira = t.p, su = o.su.clone().normalize(), x = V().crossVectors(o.fr, su).normalize()
      // Per la lamina dei talloni e le estremità ci si inclina di più
      // col busto per non chiudere tutta la gamba sul tallone.
      const rannicchia = P.p[0] > 0.1 || P.inarca, bacino = rannicchia ? 0.45 : 0.29, busto = rannicchia ? 0.8 : 1.3
      for (let n = 0; n < 5; n++) { const sp = o.a.clone().addScaledVector(su, 0.46).addScaledVector(x, j ? 0.17 : -0.17), v = mira.clone().sub(sp), l = v.length() - 0.5; if (l <= 0) break; v.normalize(); o.a.addScaledVector(v, l * bacino * f.w); su.addScaledVector(v, l * busto * f.w).normalize(); o.su.copy(su); o.fr.addScaledVector(su, -o.fr.dot(su)).normalize() }
      // La mano parte dal petto che sta già ruotando. Lasciarla ferma
      // nello spazio durante questa fase invertiva il piano del gomito.
      if (P.stende !== undefined) o.m[j].addScaledVector(centroPrima.sub(o.a).addScaledVector(o.su, -0.47), -0.6)
      o.m[j].lerp(mira, f.w ** 8)
      if (P.inarca) o.m[1 - j].lerp(V(F * 0.05, o.a.y + 1.05, P.mano ? -0.35 : 0.5), f.w)
    }
    if (!d?.caduta && !f.diritto) guidaGinocchia(o, piedi, fissi, 1 - dolce(0.1, 0.5, Math.max(f.avanti?.w ?? 0, f.libero?.w ?? 0)), this.tu.atleta)
    if (f.gira) for (const v of [o.a, o.su, o.fr, ...o.m, ...o.g, ...o.gi, ...piedi, c]) v.applyQuaternion(q1)
    if (f.gira) { q.premultiply(q1); for (const v of fissi) v.premultiply(q1) }
    const A = (v) => [v.x, v.y, v.z], C = this.C ??= { k: 1, sganci: [0, 0], cadute: [0, 0], sc: [[0, 0, -1], [0, 0, -1]], as: [[0, -1, 0], [0, -1, 0]] }
    Object.assign(C, { a: A(o.a), su: A(o.su), fr: A(o.fr), m: o.m.map(A), g: o.g.map(A), gi: o.gi.map(A), p: piedi.map(A), te: [f.te[0], f.te[1] * F], fissi, libere: !!d && !d.caduta, t: d?.caduta ? d.caduta.t : 9, s: d?.caduta?.s ?? 0, lato: F, causa: d?.caduta?.causa })
    const tiene = presa ? (...arg) => { p.tiene?.(...arg); return presa } : p.tiene
    this.T.metti(true); this.tu.applica({ ...p, tiene, spigolo: 0, spazza: 0, apre: 0, raccolta: 0, presa: null, caduto: C })
    if (presa) accompagnaPresa(this.tu, presa[0].k ? presa[0] : presa[1], dt)
    Object.assign(this.o, { aperti, centro: c, q, z: zeta, gira, rovescia: d?.fakie, curva: f.curva, galla: f.galla, carica: f.carica, scarico: f.scarico }); this.T.segui(this.o)
  }

  /** In modalità corpo le braccia sono le tue: la camera ti vede di fianco, quindi il verso della corsa è lo stesso degli sci. */
  tueBraccia(p, o) {
    const su = o.su.clone().normalize(), x = V().crossVectors(o.fr, su).normalize(), petto = o.a.clone().addScaledVector(su, 0.47), W = p.mischia
    for (const i of [0, 1]) {
      const l = i ? 'D' : 'S', a = p.braccia['sopra' + l], b = p.braccia['sotto' + l], sp = petto.clone().addScaledVector(x, i ? 0.172 : -0.172), go = sp.clone().add(V(a[0], a[1], -a[2]).multiplyScalar(0.285)), m = go.clone().add(V(b[0], b[1], -b[2]).multiplyScalar(0.25)), g = go.sub(sp.add(m).multiplyScalar(0.5))
      if (W) { o.m[i].lerp(m, W[i]); o.g[i].lerp(g, W[i]) } else { o.m[i].copy(m); o.g[i].copy(g) }
    }
  }
}
