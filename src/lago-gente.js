// La gente del lago. Chi pattina usa la stessa fisica di chi gioca; ogni figura passa da lago-pose.js al corpo di movimenti.js.
// I bambini stanno solo nel loro angolo col muretto di neve, vicino a riva e con un adulto accanto: lontano dal campo, dalle corsie e dal ghiaccio sottile.
import * as THREE from 'three'
import { AZIONI, B } from './movimenti.js'
import { Pattinata, figura, posaPattini, LAMA } from './pattini-conti.js'
import { giro, vestiFigura } from './lago-pose.js'
import { ANELLO, PICCOLI } from './lago-ghiaccio.js'
import { fermaPiccoli } from './hockey-conti.js'
import { dice } from './gente-pista.js'

export const PUNTO = { x: 0, y: 0, z: 0 }
/** Un gruppo con l'origine in (x, z), sul ghiaccio. */
export function radice(vita, x, z, nome) { const G = new THREE.Group(); G.position.set(x, vita.y, z); G.name = nome; vita.M.scena.add(G); G.updateMatrixWorld(true); return G }
/** Quello che serve per far pattinare una persona: S nel mondo, il corpo nel gruppo. */
export class Lame {
  constructor(vita, S, G) { this.vita = vita; this.S = S; this.G = G; this.O = figura(); this.lame = [{}, {}]; this.era = [null, null] }
  /** Porta il corpo dove sta la pattinata e lo mette in posa. Chi scappa riprende da dove si è fermato. */
  posa(p, dt, sopra = null) {
    const { S, O } = this, c = p.corpo, k = c.k; c.riposo(); c.x = S.x - this.G.position.x; c.z = S.z - this.G.position.z; c.y = LAMA.alta; c.vx = S.vx; c.vz = S.vz; c.giro = Math.PI - S.rotta; posaPattini(S, O, k); sopra?.(O, c); vestiFigura(c, O, LAMA.alta, dt); c.T[B.bocca] = 0.12 * S.forza; c.dita(0, 0.45, 0.3); c.dita(1, 0.45, 0.3)
    this.metti()
  }
  metti() { const { S, O } = this, s = Math.sin(S.rotta), k = Math.cos(S.rotta); for (const i of [0, 1]) { const q = O.p[i], l = this.lame[i], z = q.z + 0.03; l.x = S.x + k * q.x + s * z; l.z = S.z + s * q.x - k * z; l.y = q.y; l.r = S.rotta + q.r; l.rolla = q.rolla; if (q.y < 0.012) { this.era[i] = this.vita.solchi.lama(this.era[i], l, S.v > 0.4 ? S.gratta : 0, S.rotta) } else this.era[i] = null } }
}
/** Un fumetto per una persona di un gruppo, con le regole di tutti (parlata.js). */
export class Voce {
  constructor(vita) { this.vita = vita; this.L = new Map() }
  di(p, testo, secondi = 2.6, peso = 1, motivo = 'lago') { let n = this.L.get(p); if (!n) { n = { g: new THREE.Group(), i: p.seme, x: 0, z: 0, persona: p, gruppo: {}, tipo: /^nonn/.test(p.d.tipo) ? 'testardo' : undefined /* età e sesso, per la voce */ }; this.vita.M.scena.add(n.g); this.L.set(p, n) } this.segui(p, n); return dice(n, testo, secondi, 0.55, peso, motivo) }
  segui(p, n) { const c = p.corpo, e = p.gruppo.G.position; n.x = n.g.position.x = c.x + e.x; n.z = n.g.position.z = c.z + e.z; n.g.position.y = e.y + c.y + 1.7 * c.k }
  passo(dt) { for (const [p, n] of this.L) { if (!(n.parla > 0)) continue; n.parla -= dt; if (n.parla <= 0) { if (n.fum) n.fum.visible = false } else this.segui(p, n) } }
}

const FRASI = ['Senti che tonfo? È lui che lavora.', 'Finché canta, tiene.', 'Di là dalla corda non ci vado neanche legato.', 'Domani gela ancora, si allarga.']
export class GenteLago {
  constructor(vita) {
    this.vita = vita; this.voce = new Voce(vita); this.t = 0; this.persone = []; const G = this.G = radice(vita, 396, 484, 'lago: chi pattina'), q = (x, z) => ({ x: x - 396, z: z - 484 }), recita = (f) => (p, dt) => f.call(this, p, dt)
    this.gruppo = vita.M.persone.gruppo({ G, nome: 'lago', seme: 401, suolo: () => 0, scene: { nasce: (g) => this.nasce(g), muore: () => { this.persone = [] }, dopo: () => vita.dopoGente(this.gruppo) }, gente: [
      { tipo: 'sciatrice', ...q(ANELLO.x + ANELLO.a - 3, ANELLO.z), giro: 0, fa: 'sta', gioca: true, recita: recita(this.gira) }, { tipo: 'montanaro', ...q(ANELLO.x - 6, ANELLO.z + 6), giro: 1, fa: 'sta', gioca: true, recita: recita(this.gira) }, { tipo: 'piumino', ...q(ANELLO.x - 8, ANELLO.z + 5), giro: 1, fa: 'sta', gioca: true, recita: recita(this.gira) },
      { tipo: 'bambina', ...q(PICCOLI.x + 1.5, PICCOLI.z), giro: 0, fa: 'sta', recita: recita(this.piccolo) }, { tipo: 'bambino', ...q(PICCOLI.x - 1.5, PICCOLI.z + 1), giro: 2, fa: 'sta', recita: recita(this.piccolo) }, { tipo: 'sciatore', ...q(PICCOLI.x - 1.2, PICCOLI.z - 2.4), giro: 0.4, fa: 'sta', recita: recita(this.veglia) },
      { tipo: 'nonno', ...q(379.6, 472), giro: 1.6, fa: 'parla', m: { mani: 'tasche' }, vicini: [7], cose: [] }, { tipo: 'nonna', ...q(380.4, 473.2), giro: 2.6, fa: 'parla', vicini: [6], cose: [] }] })
  }
  nasce(g) { this.persone = g.gente.slice(0, 6).filter((_, i) => i !== 5).map((p, i) => { const S = new Pattinata(p.d.x + 396, p.d.z + 484, 0), L = new Lame(this.vita, S, this.G); p.lagoL = L; p.giro0 = i * 2.1; L.p = p; return L }) }
  /** In tondo sull'anello, ognuno col suo passo; ogni tanto si lascia correre, ogni tanto una curva stretta. */
  gira(p, dt) {
    const { S } = p.lagoL, X = (S.x - ANELLO.x) / (ANELLO.a - 2.6), Z = (S.z - ANELLO.z) / (ANELLO.b - 2.4), a = Math.atan2(Z, X) - 0.38 / (1 + 0.05 * S.v), r = 1 + 0.16 * Math.sin(p.t * 0.21 + p.giro0), x0 = S.x, z0 = S.z; let tx = ANELLO.x + Math.cos(a) * (ANELLO.a - 2.6) * r, tz = ANELLO.z + Math.sin(a) * (ANELLO.b - 2.4) * r; { const dx = tx - PICCOLI.x, dz = tz - PICCOLI.z, m = Math.hypot(dx, dz) || 1, R = PICCOLI.r + 2; if (m < R) { tx = PICCOLI.x + dx / m * R; tz = PICCOLI.z + dz / m * R } } /* si gira al largo dal muretto dei piccoli */ const corre = Math.sin(p.t * 0.17 + p.giro0 * 2) > -0.62, e = p.gruppo.eroe, qx = e.x + 396 - S.x, qz = e.z + 484 - S.z, l = Math.hypot(qx, qz)
    let v = Math.atan2(tx - S.x, -(tz - S.z)), frena = false; if (l < 3 && l > 0.1) { const b = giro(Math.atan2(qx, -qz) - v); if (Math.abs(b) < 0.7) { v -= Math.sign(b || 1) * (0.8 - Math.abs(b)); frena = l < 1.1 && S.v > 1 } } for (const o of this.persone) if (o.S !== S && !o.p.rif.bambino) { const dx = S.x - o.S.x, dz = S.z - o.S.z, m = Math.hypot(dx, dz) || 1; if (m < 1) { S.x += dx / m * dt * 0.8; S.z += dz / m * dt * 0.8 } }
    S.passo(dt, { verso: v, quanto: corre ? 0.85 : 0.58 /* anche chi si lascia andare passa il peso, piano */, frena, tetto: 2.9 + 0.9 * (p.seme % 3), calma: 0.55 }); fermaPiccoli(S, x0, z0, 0.35); p.lagoL.posa(p, dt)
  }
  /** Passettini, braccia larghe: si va verso un punto lì vicino e si resta dentro il muretto. */
  piccolo(p, dt) {
    const { S } = p.lagoL; if (!p.meta0 || Math.hypot(p.meta0[0] - S.x, p.meta0[1] - S.z) < 0.7 || (p.quando = (p.quando ?? 0) - dt) < 0) { const a = Math.random() * 6.28, r = Math.random() * (PICCOLI.r - 2.2); p.meta0 = [PICCOLI.x + Math.cos(a) * r, PICCOLI.z + Math.sin(a) * r]; p.quando = 7 }
    S.passo(dt, { verso: Math.atan2(p.meta0[0] - S.x, -(p.meta0[1] - S.z)), quanto: 0.6, tetto: 1.05 }); const X = S.x - PICCOLI.x, Z = S.z - PICCOLI.z, l = Math.hypot(X, Z), R = PICCOLI.r - 1.1; if (l > R) { S.x = PICCOLI.x + X / l * R; S.z = PICCOLI.z + Z / l * R; S.vx *= 0.3; S.vz *= 0.3 }
    p.lagoL.posa(p, dt, (O) => { const o = Math.sin(p.t * 3.1 + p.seme) * 0.05 + Math.sin(p.t * 7.3) * 0.02; O.rolla += o; O.busto += 0.06 + o * 0.6; for (const i of [0, 1]) { const s = i ? 1 : -1; O.m[i][0] += s * 0.11; O.m[i][1] += 0.02 + s * o * 2.4; O.m[i][2] -= 0.05 } }); { const c = p.corpo; for (const i of [0, 1]) { const s = i ? -1 : 1; c.palmo(i, s * 0.72, -0.3, 0.6, s * -0.1, -0.95, -0.28); c.dita(i, 0.18, 0.35) } c.T[B.sorriso] = 0.8 } /* braccia larghe e basse, mani aperte in giù: come sul filo */
  }
  /** Chi tiene d'occhio i piccoli: li segue con lo sguardo, mani pronte. */
  veglia(p, dt) { const c = p.corpo; c.vx = c.vz = 0; AZIONI.sta(c, p.t, p.m); const b = p.gruppo.gente[3 + (Math.sin(p.t * 0.3) > 0 ? 1 : 0)]?.corpo; if (b) { c.guarda(b.x, b.y + 1, b.z, 0.9); c.giro += giro(Math.atan2(b.x - c.x, b.z - c.z) - c.giro) * Math.min(1, dt * 1.4) } c.T[B.sx] += 5 }
  passo(dt, d) { this.t += dt; this.voce.passo(dt); if (!this.gruppo.pronto || this.t < (this.poi ?? 6)) return; this.poi = this.t + 18; const p = this.gruppo.gente[6 + (Math.random() * 2 | 0)]; if (p && Math.hypot(d.x - 380, d.z - 472) < 14) this.voce.di(p, FRASI[(this.nF = (this.nF ?? -1) + 1) % FRASI.length], 3.4) }
}
