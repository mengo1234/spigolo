// La gente ferma nelle scene, col corpo vero di persone.js: chi aspetta e chi si sistema alle stazioni, il pubblico al traguardo, chi balla in mezzo alla pista.
//   aspetta({ nome, G, suolo, gente: [{ x, y, z, giro, fa }], ripiego })   una stazione segna chi ha e la maglia vecchia, che resta solo finché i corpi non sono pronti o si è lontani
//   new Aspettano(mondo).passo(x, z)
//   new InScena(mondo, 'pubblico' | 'ballerino', lista).passo(d, dt)       lista: [{ x, z, rotta, n, colpito }] nel mondo; chi ha il corpo vero ha p.vera
import * as THREE from 'three'
import { ADESSO } from './edifici-livelli.js'
import { GentePaese } from './gente-paese.js'
import { AZIONI, B, liscio } from './movimenti.js'

const lim = (v, a, b) => Math.min(b, Math.max(a, v)), caso = (a, b = 0) => { const n = Math.sin(a * 91.7 + b * 47.3) * 24634.6345; return n - Math.floor(n) }, FERMI = { dritti: () => 0 }
const via = (P, g) => { const i = P.gruppi.indexOf(g); if (g.pronto) g.spegni(); else g.via = true; if (i >= 0) P.gruppi.splice(i, 1) }
const sparisce = (p) => { p.rif.stato = 'via'; p.liv = p.prima = 4; p.mix = 1; p.nuovo = false; p.allarme = null; p.posto = null }
const guardaTe = (p, k = 0.9) => { const e = p.gruppo.eroe; p.corpo.guarda(e.x, e.y + 1.5, e.z, k) }, daTe = (p) => Math.hypot(p.gruppo.eroe.x - p.corpo.x, p.gruppo.eroe.z - p.corpo.z)
const mani = (c, L) => L.forEach(([i, x, y, z, dita, palmo]) => { c.mano(i, x * (i ? -1 : 1), y, z); if (palmo) c.palmo(i, palmo[0] * (i ? -1 : 1), palmo[1], palmo[2], palmo[3] * (i ? -1 : 1), palmo[4], palmo[5]); c.dita(i, dita, dita * 0.7) })

// ───────── Chi aspetta
const LISTA = [], TIPI = ['sciatore', 'sciatrice', 'anni80', 'sciatore', 'sciatrice', 'montanaro']
export const aspetta = (q) => { LISTA.push(q); return q }
export class Aspettano {
  constructor(mondo) { this.M = mondo }
  passo(x, z) {
    const P = this.M.persone; if (!P?.gruppo) return
    for (const q of LISTA) {
      if (q.tolta || !q.G.parent) continue; const e = q.G.matrixWorld.elements, d = Math.hypot(e[12] - x, e[14] - z)
      if (!q.g && d < 170) this.nasce(q, P); else if (q.g && d > 230) { via(P, q.g); q.palco.removeFromParent(); q.g = null } if (q.ripiego) q.ripiego.visible = !q.g?.pronto
    }
  }
  nasce(q, P) {
    const palco = q.palco = new THREE.Group(); q.G.updateWorldMatrix(true, false); q.G.matrixWorld.decompose(palco.position, palco.quaternion, palco.scale); palco.name = 'chi aspetta'; this.M.scena.add(palco); palco.updateMatrixWorld(true)
    q.g = P.gruppo({ G: palco, nome: q.nome, seme: q.seme ?? 31, suolo: q.suolo, gente: q.gente.map((o, i) => ({ tipo: TIPI[(i + (q.seme ?? 0)) % TIPI.length], seme: (q.seme ?? 31) * 13 + i * 29 + 5, x: o.x, y: o.y, z: o.z, giro: o.giro, fa: 'sta', sul: true, energia: 0.45, cose: [['X', 'scio'], ['X', 'scio']], recita: (p, dt, eng) => this.aspettaIl(q, o, p, dt, eng) })) })
  }
  /** In fila con gli sci in spalla: cambia piede, guarda avanti, l'orologio, chi arriva. */
  aspettaIl(q, o, p, dt, eng) {
    const c = p.corpo, m = p.m; c.vx = c.vz = 0; AZIONI.sta(c, p.t, m); m.ts = (m.ts ?? 0) - dt; const l = daTe(p); if (m.ts < 0) { const r = Math.random(); m.guardaA = l < 6 && r < 0.45 ? 'te' : r < 0.6 ? 'avanti' : r < 0.8 ? 'lato' : 'polso'; m.ts = m.guardaA === 'polso' ? 2.4 : 2 + 4 * Math.random(); m.dalato = Math.random() < 0.5 ? -1 : 1; m.da = p.t }
    const g = o.giro, a = m.guardaA === 'lato' ? g + m.dalato * 0.9 : g; if (m.guardaA === 'te') guardaTe(p); else c.guarda(c.x + Math.sin(a) * 6, c.y + (m.guardaA === 'polso' ? 0.9 : 1.6), c.z + Math.cos(a) * 6, 0.8)
    if (m.guardaA === 'polso') { const w = liscio(0, 0.5, p.t - m.da) * liscio(2.4, 1.9, p.t - m.da); if (w > 0.02) { c.mano(0, 0.30 - 0.20 * w, 0.92 + 0.30 * w, 0.12 + 0.20 * w); c.palmo(0, -0.9, 0.1, 0.4, 0, -1, 0.1) } }
    GentePaese.prototype.sci.call(FERMI, p, eng, dt)
  }
}

// ───────── Pubblico e ballerini
const QUANTI = { pubblico: { leggera: 10, media: 16, alta: 26, ultra: 26 }, ballerino: { leggera: 8, media: 14, alta: 22, ultra: 30 } }, ROSA = { pubblico: ['sciatore', 'sciatrice', 'montanaro', 'piumino', 'sciatrice', 'nonno', 'sciatore', 'piumino', 'anni80', 'nonna'], ballerino: ['sciatore', 'sciatrice', 'anni80', 'piumino', 'tirolese', 'sciatrice', 'sciatore', 'montanaro'] }
const LONTANO = 95, LASCIA = 110
export class InScena {
  constructor(mondo, tipo, lista) { this.M = mondo; this.tipo = tipo; this.lista = lista; this.t = 0; this.palco = new THREE.Group(); this.palco.name = 'gente in scena: ' + tipo; mondo.scena.add(this.palco) }
  nasce(d) {
    const P = this.M.persone, n = Math.min(this.lista.length, (QUANTI[this.tipo][ADESSO.nome] ?? 16)), R_ = ROSA[this.tipo], y = this.M.altezza(d.x, d.z); this.palco.position.set(d.x, y, d.z); this.palco.updateMatrixWorld(true)
    const suolo = (x, z) => this.M.altezza(x + this.palco.position.x, z + this.palco.position.z) - this.palco.position.y, balla = this.tipo === 'ballerino'
    this.g = P.gruppo({ G: this.palco, nome: 'scena ' + this.tipo, seme: balla ? 907 : 811, suolo, scene: { nasce: (g) => g.gente.forEach(sparisce), muore: () => { for (const p of this.lista) p.vera = null } }, gente: [...Array(n)].map((_, i) => ({ tipo: R_[i % R_.length], seme: (balla ? 907 : 811) + i * 37, pedule: true, x: 0, z: 0, y: 0, giro: 0, fa: balla ? 'balla' : 'sta', sul: true, energia: 0.5 + 0.5 * caso(i, 3), ...(balla && i % 3 === 0 ? { m: { bicchiere: 1 }, cose: [['R', 'boccale']] } : {}), assente: () => true, recita: (p, dt, eng) => (balla ? this.balla(p, dt, eng) : this.tifa(p, dt, eng)) })) })
  }
  /** A ogni fotogramma: i corpi vanno a chi è più vicino. Torna true quando ci sono. */
  passo(d, dt) {
    this.t += dt; const P = this.M.persone; if (!P?.gruppo || !this.lista.length) return false; if (!this.g) { let l = 1e9; for (const p of this.lista) l = Math.min(l, Math.hypot(p.x - d.x, p.z - d.z)); if (l < LONTANO + 60) this.nasce(d); return false } if (!this.g.pronto) return false
    const L = []; for (const p of this.lista) { const l = Math.hypot(p.x - d.x, p.z - d.z); if (l < (p.vera ? LASCIA : LONTANO)) L.push([l - (p.vera ? 8 : 0), p]) } L.sort((a, b) => a[0] - b[0]); const si = new Set(L.slice(0, this.g.gente.length).map((q) => q[1]))
    for (const p of this.lista) if (p.vera && !si.has(p)) { sparisce(p.vera); p.vera = null } const liberi = this.g.gente.filter((p) => !p.posto)
    for (const p of si) if (!p.vera) { const v = liberi.pop(); if (!v) break; this.metti(v, p) } return true
  }
  metti(v, p) { const c = v.corpo, g = this.palco.position; p.vera = v; v.posto = p; v.rif.stato = 'festa'; v.nuovo = true; v.allarme = null; c.nuovo = true; c.x = v.d.x = p.x - g.x; c.z = v.d.z = p.z - g.z; c.y = v.d.y = c.suolo(c.x, c.z); c.giro = v.d.giro = Math.PI - p.rotta }
  /** Urtato: perde l'equilibrio, si riprende, e te lo dice con le mani. */
  urtato(p, c, T) {
    const o = p.posto; if (!o?.colpito) return false; o.da ??= p.t; const t = p.t - o.da; if (t > 5) return false; const w = liscio(0, 0.18, t) * liscio(1.5, 0.7, t), b = Math.sin(t * 9) * w; T[B.sx] -= 16 * w; T[B.ginocchia] += 0.10 * w; T[B.stupore] = w
    if (t < 1.4) mani(c, [[0, 0.62, 1.15 + 0.2 * b, 0.10, 0.1], [1, 0.62, 1.15 - 0.2 * b, 0.10, 0.1]]); else { guardaTe(p); const s = Math.sin(p.t * 6); mani(c, [[1, 0.32, 1.42 + 0.08 * s, 0.38, 0.75]]); T[B.broncio] = 0.8; T[B.sorriso] = 0; T[B.bocca] = 0.25 + 0.25 * s } return true
  }
  balla(p, dt) { const c = p.corpo, o = p.posto; if (!o) return; c.vx = c.vz = 0; c.y = c.suolo(c.x, c.z); if (o.colpito && (o.da === undefined || p.t - o.da < 5)) { AZIONI.sta(c, p.t, p.m); this.urtato(p, c, c.T); return } p.m.b = this.t * 2.05; const u = p.d.giro + 0.5 * Math.sin(this.t * 0.31 + p.seme); c.giro += Math.atan2(Math.sin(u - c.giro), Math.cos(u - c.giro)) * Math.min(1, dt * 2); AZIONI.balla(c, p.t, p.m) }
  /** Chi tifa segue chi arriva: batte le mani, alza le braccia, grida con le mani a imbuto, saluta col pugno. Ognuno ha il suo tempo. */
  tifa(p, dt) {
    const c = p.corpo, T = c.T, m = p.m, s = p.seme; if (!p.posto) return; c.vx = c.vz = 0; c.y = c.suolo(c.x, c.z); AZIONI.sta(c, p.t, m); const l = daTe(p); guardaTe(p, l < 70 ? 0.95 : 0.4)
    m.ts = (m.ts ?? caso(s) * 3) - dt; if (m.ts < 0) { const r = Math.random(), caldo = lim(1.25 - l / 60, 0.25, 1); m.come = r > caldo ? 'sta' : ['batte', 'batte', 'braccia', 'imbuto', 'pugno'][Math.random() * 5 | 0]; m.ts = 2 + 3 * Math.random(); m.da = p.t; m.quanto ??= 0 }
    const w = m.quanto = liscio(0, 0.35, p.t - (m.da ?? 0)) * liscio(0, 0.4, m.ts), f = 6.2 + 2 * caso(s, 2), b = Math.sin(p.t * f + s), su = (y) => 0.95 + (y - 0.95) * w; if (!m.come || m.come === 'sta' || w < 0.03) return
    if (m.come === 'batte') { const a = 0.035 + 0.10 * (0.5 + 0.5 * b), k = 0.22 * (1 - w); mani(c, [[0, a + k, su(1.30), 0.30, 0.08, [-0.35, 0.75, 0.55, -1, 0, 0]], [1, a + k, su(1.28), 0.30, 0.08, [-0.35, 0.75, 0.55, -1, 0, 0]]]) }
    else if (m.come === 'braccia') { mani(c, [[0, 0.32 + 0.05 * b, su(1.95 + 0.05 * b), 0.12, 0.1], [1, 0.34 - 0.05 * b, su(1.92 - 0.05 * b), 0.12, 0.1]]); T[B.ginocchia] += 0.035 * w * (0.5 + 0.5 * b) }
    else if (m.come === 'imbuto') mani(c, [[0, 0.09 + 0.2 * (1 - w), su(1.55), 0.17, 0.2, [-0.2, 0.85, 0.35, -0.9, 0, -0.2]], [1, 0.09 + 0.2 * (1 - w), su(1.55), 0.17, 0.2, [-0.2, 0.85, 0.35, -0.9, 0, -0.2]]])
    else mani(c, [[1, 0.30, su(1.72 + 0.16 * b), 0.20, 0.95]])
    T[B.bocca] = w * (m.come === 'imbuto' ? 0.65 : 0.3 + 0.2 * b); T[B.sorriso] = m.come === 'imbuto' ? 0.1 : 0.7 * w
  }
  togli() { for (const p of this.lista) p.vera = null; const P = this.M.persone; if (this.g && P) via(P, this.g); this.palco.removeFromParent() }
}
