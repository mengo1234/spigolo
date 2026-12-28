// Sopra l'acqua del lago. Vicino a riva c'è il ghiaccio, piatto e scivoloso; dove non regge più c'è acqua libera, e chi ci arriva forte ci plana sopra.
// Non c'è una velocità di soglia: `z` dice quanto si è immersi (metri), la portanza cresce col quadrato della velocità e l'acqua tira indietro sempre di più
// quanto più si affonda. Sotto gli 8 m/s con gli sci (6 con la tavola) il peso vince e in un secondo si è in acqua: da lì comanda nuoto.js.
//   mondo.lago.passo(d, m, dt)   vero se il passo l'ha fatto lui: un aggancio solo, in cima a DiscesaLibera.passo (libero.js)
//   mondo.lago.aperta(x, z)      lì una persona va in acqua
//   mondo.lago.quota(x, z, h)    dove si appoggia chi cammina, se lì c'è il lago
import * as THREE from 'three'
import { limita } from './corpo.js'
import { spigoloDa, chinato, raccoltoDa } from './fisica.js'
import { attrito, frenando, leggiFreno } from './frenata.js'
import { Gelo } from './gelo.js'
import { perLivello } from './qualita.js'
import { vivo } from './vivo.js'

const g = 9.81, RAD = Math.PI / 180, SU = new THREE.Vector3(0, 1, 0), liscio = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }, giro = (a) => Math.atan2(Math.sin(a), Math.cos(a)), caso = (a, b) => a + Math.random() * (b - a)
export const PERSONA = 85, AFFONDA = 0.75
/** Che cosa scivola sull'acqua: area bagnata (m²), portanza, larghezza che fa resistenza, kg, quanto è lento ad affondare (N·s/m), quanto l'acqua regge da ferma (N per metro). */
export const CARENE = {
  sci: { area: 0.2, cl: 0.12, larga: 0.2, massa: PERSONA, lento: 900, regge: 340, gira: 0.3, raggio: 22 },
  tavola: { area: 0.31, cl: 0.14, larga: 0.3, massa: PERSONA, lento: 980, regge: 380, gira: 0.36, raggio: 12 },
  slitta: { area: 1.2, cl: 0.12, larga: 0.62, massa: 340, lento: 6200, regge: 1500 },
}
const MIE = { spruzzi: 1, scia: 1 }
perLivello(MIE, { leggera: { spruzzi: 0.4, scia: 0 }, media: { spruzzi: 0.7 }, ultra: { spruzzi: 1.6 } })

const bagnata = (z) => Math.min(1, z / 0.12) * (1 - 0.45 * liscio(0.2, 0.7, z))
/** Un passo di planata: `s` ha z e v. assetto 1 = seduto bene; di meno quando le punte vanno sotto o si sta troppo di spigolo. Torna la portanza su peso. */
export function plana(s, C, dt, assetto = 1, freno = 0) {
  const n = Math.max(1, Math.ceil(dt / 0.0045)), h = dt / n, W = C.massa * g; let L = 0
  for (let i = 0; i < n; i++) {
    const Q = 500 * s.v * s.v, f = bagnata(s.z); L = Q * C.cl * C.area * f * assetto
    s.z = Math.max(0.012, s.z + (W - L - C.regge * s.z) / C.lento * h)
    const a = (Math.min(L, W) * (0.085 + 0.06 * (1 - assetto)) + Q * (0.004 * C.area * f + 0.5 * C.larga * Math.max(0, s.z - 0.1))) / C.massa + freno
    s.v = Math.max(0, s.v - a * h)
  }
  return L / W
}

/** La scia: un nastro di schiuma steso sull'acqua, che si allarga e svanisce. */
class Scia {
  constructor(scena, y, n = 70) {
    this.n = n; this.y = y; this.punti = []; const g = this.g = new THREE.BufferGeometry(), I = []; this.P = new Float32Array(n * 9); this.C = new Float32Array(n * 12).fill(1); for (let i = 0; i < n - 1; i++) for (const k of [0, 1]) { const a = i * 3 + k; I.push(a, a + 3, a + 1, a + 1, a + 3, a + 4) }
    g.setAttribute('position', new THREE.BufferAttribute(this.P, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('color', new THREE.BufferAttribute(this.C, 4).setUsage(THREE.DynamicDrawUsage)); g.setIndex(I)
    this.o = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xe6f1f5, vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide })); this.o.frustumCulled = false; this.o.renderOrder = 2; this.o.visible = false; this.o.userData.senzaPiede = true; scena.add(this.o)
  }
  passo(dt, x, z, larga, forza) {
    const L = this.punti; for (const p of L) { p.t += dt; p.l += dt * 0.55 * Math.exp(-p.t * 0.5) } while (L.length && L[L.length - 1].t > 5) L.pop()
    if (forza > 0 && (!L.length || Math.hypot(L[0].x - x, L[0].z - z) > 0.45)) { L.unshift({ x, z, l: larga, k: forza, t: 0 }); if (L.length > this.n) L.pop() } else if (!forza && L.length && L[0].k) L.unshift({ ...L[0], k: 0 })
    if (!(this.o.visible = L.length > 1)) return
    for (let i = 0; i < this.n; i++) {
      const p = L[Math.min(i, L.length - 1)], a = L[Math.max(0, Math.min(i, L.length - 1) - 1)], b = L[Math.min(L.length - 1, i + 1)], dx = b.x - a.x, dz = b.z - a.z, m = Math.hypot(dx, dz) || 1, nx = -dz / m, nz = dx / m, k = i < L.length ? p.k * Math.max(0, 1 - p.t / 5) ** 1.6 : 0
      for (const q of [0, 1, 2]) { const u = (q - 1) * p.l; this.P.set([p.x + nx * u, this.y + 0.016, p.z + nz * u], (i * 3 + q) * 3); this.C[(i * 3 + q) * 4 + 3] = q === 1 ? k * 0.3 : k * 0.7 * (0.7 + 0.3 * Math.sin(i * 2.1 + q * 3)) }
    }
    this.g.attributes.position.needsUpdate = this.g.attributes.color.needsUpdate = true
  }
}

export class Lago {
  constructor(peso) { this.peso = peso; this.M = peso.M; this.s = { z: 0, v: 0 }; this.vale = false; this.gelo = new Gelo(this); this.su = false; this.galleggia = null; this.M.lago = this }
  get livello() { return this.M.paesaggio.livello }
  get nuoto() { return this.M.pedone?.nuoto ?? null }
  /** Metri dalla riva (negativi dentro), da una griglia di un metro riempita man mano: il conto vero passa in rassegna tutto il contorno e costa dodici volte tanto. */
  riva(x, z) {
    const P = this.M.paesaggio, L = 220, K = this.carta ??= new Float32Array(L * L).fill(NaN), u = x - P.centro[0] + L / 2, v = z - P.centro[1] + L / 2, i = Math.floor(u), j = Math.floor(v); if (i < 0 || j < 0 || i >= L - 1 || j >= L - 1) return P.riva(x, z)
    const q = (a, b) => { const k = b * L + a; return K[k] === K[k] ? K[k] : (K[k] = P.riva(a + P.centro[0] - L / 2, b + P.centro[1] - L / 2)) }, p = u - i, r = v - j; return (q(i, j) * (1 - p) + q(i + 1, j) * p) * (1 - r) + (q(i, j + 1) * (1 - p) + q(i + 1, j + 1) * p) * r
  }
  dentro(x, z) { return this.peso.dentro(x, z) }
  buco(x, z) { return this.peso.buchi.some((b) => Math.hypot(b.x - x, b.z - z) < b.r * 0.85) }
  /** Qui il ghiaccio non c'è o non regge `massa` kg. */
  aperta(x, z, massa = PERSONA) { const D = this.dentro(x, z); return D > 0 && (!this.peso.regge(D, massa) || this.buco(x, z)) }
  /** Il ghiaccio copre anche l'orlo dove il terreno resta sotto l'acqua. */
  quota(x, z, h) { const P = this.M.paesaggio; if (!P?.centro || h > P.livello || Math.abs(x - P.centro[0]) > 100 || Math.abs(z - P.centro[1]) > 80) return h; return this.riva(x, z) < 1.6 ? P.livello + 0.02 : h }
  /** L'urto finto con cui il mondo tiene tutti fuori dal lago (massi.js): chi può entrarci lo salta. */
  suoUrto(u) { const c = this.M.paesaggio?.centro; return !!(u && c && u[0] === c[0] && u[1] === c[1]) }
  /** Sull'argine, a pochi metri dall'acqua: lì ci si arrampica con le mani, perché chi è uscito non resti chiuso sotto una sponda ripida. */
  argine(x, z) { const c = this.M.paesaggio?.centro; return this.vale && !!c && Math.abs(x - c[0]) < 105 && Math.abs(z - c[1]) < 85 && Math.abs(this.riva(x, z)) < 7 }
  /** Da che parte è la riva più vicina: un verso lungo 1. */
  fuori(x, z) { const R = this.M.paesaggio, e = 0.6; let a = this.riva(x + e, z) - this.riva(x - e, z), b = this.riva(x, z + e) - this.riva(x, z - e); const l = Math.hypot(a, b); if (l < 0.25) { a = x - R.centro[0]; b = z - R.centro[1] } const m = Math.hypot(a, b) || 1; return [a / m, b / m] }

  // ───────── Con gli sci o la tavola
  passo(d, m, dt) {
    if (!this.vale || d.piedi || d.mezzo || d.trattieni) return false; const D = this.dentro(d.x, d.z)
    if (D <= 0 || this.M.altezza(d.x, d.z) > this.livello + 0.02) { if (this.su) this.lascia(d); return false }
    const libera = this.aperta(d.x, d.z)
    if (d.aria || (!libera && d.caduta)) { this.su = false; return false } // in volo, o steso sul ghiaccio: il passo di sempre
    if (libera && this.peso.tetto(d.x, d.z, d.y) !== null) return false
    dt = Math.min(dt, 0.05); if (d.caduta) { this.tuffa(d, { v: d.v, da: 'caduta' }); return true }
    leggiFreno(d, m, dt); this.verso(d, m, dt, libera ? CARENE[d.attrezzo === 'tavola' ? 'tavola' : 'sci'].gira : 0.42)
    const s = this.s, C = CARENE[d.attrezzo === 'tavola' ? 'tavola' : 'sci'], piega = m ? (m.piegaS != null ? (m.piegaS + m.piegaD) / 2 : m.piega ?? 45) : 45, prima = this.su; d.pieg = piega; d.raccolto = raccoltoDa(piega)
    const aria = 0.0068 * d.v * d.v * (d.raccolto > 0 ? Math.min(1 - 0.45 * d.raccolto, chinato(m)) : chinato(m)), punte = m ? limita(((m.bustoAvanti ?? 28) - 42) / 26, 0, 1) : 0, taglio = liscio(16, 50, Math.abs(d.spigolo)), tira = Math.abs(d.derapata ?? 0) + (d.spazza ?? 0)
    d.fresca = d.affondo = 0; d.sbando = Math.max(0, (d.sbando ?? 0) * (1 - dt * 6)); d.lastra = 0
    if (libera) {
      if (!prima) { this.su = true; s.z = Math.max(s.z, d.sotto === undefined ? 0.02 : limita(0.02 + 0.02 * (d.impatto ?? 0) * (d.volato > 0.2), 0.02, 0.35)); this.t = 0; this.schizza(d, 10, 0.8); if (d.v > 5) vivo.manda('acqua', { che: 'plana', x: d.x, z: d.z, forza: limita(d.v / 20, 0, 1) }) }
      s.v = d.v; this.k = plana(s, C, dt, (1 - 0.55 * punte) * (1 - 0.5 * taglio) * (1 - 0.35 * Math.min(1, tira)), aria + 3 * tira); d.v = s.v; d.gelo = 0; this.t += dt
      d.plana = { z: s.z, k: this.k }; this.scia(d, dt, C)
      if (s.z > AFFONDA || d.v < 0.6) { this.avanti(d, dt); this.tuffa(d, { v: d.v, da: 'planata' }); return true }
    } else {
      if (prima) { this.su = false; d.plana = null; if (s.z > 0.3) { this.tuffa(d, { v: d.v * 0.4, da: 'bordo' }); return true } if (s.z > 0.1) d.v *= 0.75 }
      s.z = Math.max(0, s.z - dt * 2); d.gelo = 0.9; const [ux, uz] = this.fuori(d.x, d.z), esce = Math.sin(d.rotta) * ux - Math.cos(d.rotta) * uz
      d.v = Math.max(0, d.v - (g * 0.018 + aria + 0.35 * attrito(d, 1)) * dt); d.spingi(m, dt, 0.6)
      if (!frenando(d)) { if (esce > 0.1 && d.v < 2.6) d.v = Math.min(2.6, d.v + 1.6 * dt); else if (d.v < 1.2) d.rotta += giro(Math.atan2(ux, -uz) - d.rotta) * Math.min(1, dt * 1.1) } // fermi sul ghiaccio ci si gira piano verso riva e si spinge coi bastoni
    }
    this.avanti(d, dt); return true
  }
  /** Sul ghiaccio e sull'acqua la lamina non morde: si gira poco e largo. */
  verso(d, m, dt, quanto) {
    const T = d.attrezzo === 'tavola', C = CARENE[T ? 'tavola' : 'sci']; let dir = d.corsa ?? d.rotta, off = T ? giro(d.rotta - dir) : 0; d.corsa = undefined; d.moto = undefined; d.trav = 0
    d.spigolo += ((m ? spigoloDa(m) : 0) - d.spigolo) * (1 - Math.exp(-dt * 14)); const e = Math.abs(d.spigolo) * RAD; d.giro = Math.sign(d.spigolo) * Math.min(1, e / 0.55) * Math.min(1.1, Math.max(d.v, 2.5) / C.raggio) * quanto; dir += d.giro * dt; d.piega = Math.atan(d.v * Math.abs(d.giro) / g) / RAD * Math.sign(d.spigolo || 1)
    if (T) { const mira = Math.abs(off) > Math.PI / 2 ? Math.PI : 0; off += giro(mira - off) * (1 - Math.exp(-dt * 5)); if (Math.abs(off) > 0.02) d.corsa = dir } d.rotta = dir + off
  }
  avanti(d, dt) {
    const a = d.corsa ?? d.rotta; d.x += Math.sin(a) * d.v * dt; d.z -= Math.cos(a) * d.v * dt; d.s = -d.z; d.max = Math.max(d.max ?? 0, d.v); d.ripido = 0; d.y = this.livello + 0.02 - (this.su ? this.s.z : 0); d.vy = 0; d.aria = 0; d.sotto = undefined; d.spinta = 0
    this.M.piste.vicina(d.x, d.z, d.dove)
  }
  lascia(d) { this.su = false; d.plana = null; this.s.z = 0; if (d.v > 2) vivo.manda('acqua', { che: 'riva', x: d.x, z: d.z, forza: limita(d.v / 20, 0, 1) }) }

  /** Le ali d'acqua ai lati, più larghe quanto più si va forte, e la schiuma dietro. */
  scia(d, dt, C) {
    const sp = this.M.spruzzi, v = d.v, z = this.s.z, a = d.corsa ?? d.rotta, s = Math.sin(a), c = Math.cos(a), y = this.livello
    if (MIE.scia) { this.nastro ??= new Scia(this.M.scena, y); this.nastro.fresco = true; this.nastro.passo(dt, d.x - s * 0.5, d.z + c * 0.5, 0.16 + C.larga * 0.5 + z * 0.8, limita(v / 9, 0.25, 1)) }
    if (!sp) return; const quanti = (30 + 14 * v) * (0.6 + 2 * z) * MIE.spruzzi * dt, piega = limita(d.spigolo / 45, -1, 1)
    for (let i = quanti + Math.random(); i >= 1; i--) { const l = Math.random() < 0.5 + 0.35 * piega ? 1 : -1, nube = Math.random() < 0.3, f = v * caso(0.12, 0.3) + 0.6; sp.lancia(d.x + c * l * C.larga * 0.6 - s * caso(-0.5, 0.7), y + 0.03, d.z + s * l * C.larga * 0.6 + c * caso(-0.5, 0.7), s * v * caso(0.25, 0.6) + c * l * f, caso(0.5, 1.1) + v * caso(0.05, 0.17), -c * v * caso(0.25, 0.6) + s * l * f, nube ? caso(0.12, 0.34) : caso(0.012, 0.045), nube ? 1 : 0, y - 0.05) }
  }
  schizza(q, n, forza) { this.peso.schizzi({ x: q.x, y: this.livello, z: q.z, vx: q.vx ?? 0, vz: q.vz ?? 0 }, Math.round(n * MIE.spruzzi), forza) }

  // ───────── In acqua
  /** Si finisce a mollo: gli attrezzi si staccano, da qui si nuota. `da`: planata, bordo, caduta, piedi, mezzo. */
  tuffa(d, { v = 0, da = 'piedi', giu = 0 } = {}) {
    const P = this.M.pedone, D = this.dentro(d.x, d.z); if (!P) return false
    const a = d.corsa ?? d.rotta, conSci = !d.piedi && !P.dentro, rotta = a, I = this.peso.G.S?.R?.extra?.inGiro; this.su = false; d.plana = null; this.s.z = 0; d.caduta = null; d.trick = null; d.aria = 0; d.corsa = undefined
    if (D < 11.5 && !this.buco(d.x, d.z) && da !== 'mezzo') { this.peso.buco(d.x, d.z, 1.1); if (da === 'piedi') this.peso.G.A?.avviso?.('Il ghiaccio ha ceduto!', 'occhio', 1700) }
    if (conSci) { if (I) { I.fase = I.mano = null; I.G.stacco = null } this.attrezzi(d, I) } else if (I?.mano) I.posa?.(1)
    const yaw = P.attivo ? P.yaw : rotta; if (!P.attivo) { P.ultimo = null; P.scendi(rotta) } P.yaw = yaw; P.scena ??= I?.scena; if (this.peso.G.giro) this.peso.G.giro.riposo = 2
    P.tuffa(this, { vx: Math.sin(a) * v, vz: -Math.cos(a) * v, giu: Math.max(giu, 0.8 + v * 0.18) }); this.gelo.bagna(0.7)
    this.schizza({ x: d.x, z: d.z, vx: Math.sin(a) * v, vz: -Math.cos(a) * v }, 34 + v * 4, 0.9 + v * 0.05); if (conSci) vivo.manda('piedi', { giu: true, x: d.x, z: d.z }); vivo.manda('acqua', { che: 'tonfo', da, x: d.x, z: d.z, forza: limita(0.35 + v / 14 + giu / 12, 0, 1) }); return true
  }
  /** Un posto a riva dove il paio si posa: terra sopra l'acqua, piana, libera. */
  posto(x, z) {
    const P = this.M.paesaggio, M = this.M, O = P.contorno.map(([a, b]) => [a, b, Math.hypot(a - x, b - z)]).sort((a, b) => a[2] - b[2])
    for (const ripido of [0.35, 0.7, 9]) for (const [a, b] of O) { const [u, w] = this.fuori(a, b); for (let l = 2.4; l < 9; l += 1.1) { const X = a + u * l, Z = b + w * l; if (P.riva(X, Z) < 1.7) continue; const h = M.altezza(X, Z); if (h < P.livello + 0.15 || M.urto(X, Z)) continue; if (Math.hypot(M.altezza(X + 1, Z) - M.altezza(X - 1, Z), M.altezza(X, Z + 1) - M.altezza(X, Z - 1)) / 2 < ripido) return [X, Z] } }
    return [O[0][0], O[0][1]]
  }
  /** Sci e bastoni galleggiano fino a riva e restano lì, col loro segno, come quelli lasciati a mano (in-giro.js, sci-lasciati.js). */
  attrezzi(d, I) {
    if (!I) return null; const { disteso } = I.P, tipo = d.attrezzo === 'tavola' ? 'tavola' : 'sci', id = I.addosso?.id ?? I.miei(tipo), lato = d.guardia === 'goofy' ? -1 : 1, [x, z] = this.posto(d.x, d.z), rotta = I.lungo(x, z, d.rotta), roba = I.addosso?.roba, mio = !I.addosso
    if (roba) roba.dove = 'fuori'; else if (I.roba.v) I.roba.v.mio = 'fuori'
    const q = I.lasciati.lascia({ x, z, rotta, tipo, id, lato, mio, furto: !mio, segnato: true, roba, g: disteso(id, x, z, rotta, this.M) }), y = this.livello
    this.approda(); const o = disteso(id, d.x, d.z, d.rotta, { normale: () => SU.clone(), altezza: () => y - 0.03 }), G = new THREE.Group(); G.position.set(d.x, 0, d.z); o.position.set(-d.x, 0, -d.z); G.add(o); this.M.scena.add(G); for (const p of q.paio.tutti) p.o.visible = false
    this.galleggia = { G, q, I, t: 0, da: [d.x, d.z], a: [x, z], dura: limita(Math.hypot(x - d.x, z - d.z) / 1.3, 4, 30) }; return q
  }
  approda() { const F = this.galleggia; if (!F) return; F.G.removeFromParent(); for (const p of F.q.paio?.tutti ?? []) p.o.visible = true; this.galleggia = null }

  // ───────── Ogni fotogramma, da Peso.sciatore
  mondo(d, dt, S, A) {
    const F = this.galleggia; if (F) { F.t += dt; const u = limita(F.t / F.dura, 0, 1), k = u * u * (3 - 2 * u), x = F.da[0] + (F.a[0] - F.da[0]) * k, z = F.da[1] + (F.a[1] - F.da[1]) * k; F.G.position.set(x, 0.025 * Math.sin(F.t * 1.7), z); F.G.rotation.y = 0.5 * Math.sin(F.t * 0.35); if (u >= 1 || this.dentro(x, z) <= 0.5 || Math.hypot(d.x - F.a[0], d.z - F.a[1]) < 6 || !F.I.esiste(F.q)) this.approda() }
    if (this.nastro) { if (!this.nastro.fresco) this.nastro.passo(dt, 0, 0, 0, 0); this.nastro.fresco = false }
    if (this.su && (d.piedi || d.mezzo || this.dentro(d.x, d.z) <= 0)) { this.su = false; d.plana = null; this.s.z = 0 } // portati altrove dalla cartina
    this.gelo.passo(dt, d, S)
  }
}
