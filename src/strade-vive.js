// Quello che rende vive le strade: l'autobus che apre le porte e carica la gente con gli sci, lo spazzaneve che pulisce e sparge sale, la prudenza di chi guida sul ghiaccio.
// Nasce in guida-auto.js e lavora sul traffico di traffico.js: i due mezzi sono auto `c` come le altre, ma `nascosta`, e al loro posto si vede il modello di mezzi-strada.js.
import * as THREE from 'three'
import { AUTOBUS, costruisciAutobus, costruisciSpazzaneve, SPAZZANEVE } from './mezzi-strada.js'
import { Bordo, sottoLePlafoniere } from './bordo-autobus.js'
import { FondoStrada } from './fondo-strada.js'
import { LUCE } from './luce.js'
import { AZIONI } from './movimenti.js'
import { ViaggioAutobus } from './autobus-viaggio.js'
const caso = (a, b) => a + Math.random() * (b - a)
const posa = (modello) => ({ k: 5, m: new THREE.Matrix4(), moto: [0, 0, 1, 0], x: 0, z: 0, s: 0.4, c: new THREE.Color(1, 1, 1), modello, chi: null })

export class StradeVive {
  constructor(io) {
    this.io = io; const T = this.T = io.M.paese.traffico, F = T.bus; this.fondo = new FondoStrada(T.tratti, (x, z) => !!F && Math.hypot(x - F.x, z - F.z) < 34); this.mezzi = {}; this.t = 0; this.bordo = new Bordo(io); this.viaggio = new ViaggioAutobus(this); this.pausa = 6
    T.proprio = { bus: () => posa(AUTOBUS), spazza: () => posa(SPAZZANEVE) }; T.prudenza = (c) => { const f = this.fondo.che(c.x + c.fx * 5, c.z + c.fz * 5); return f === 'ghiaccio' ? 0.62 : f === 'battuta' ? 0.74 : 1 }
  }
  /** I due mezzi si costruiscono a fette, un paio di millesimi per fotogramma e uno alla volta: tutto insieme si sentirebbe. */
  mezzo(che) {
    if (this.mezzi[che]) return this.mezzi[che]; this.cantiere ??= che === 'bus' ? costruisciAutobus() : costruisciSpazzaneve(); const t0 = performance.now(); let r; do r = this.cantiere.next(); while (!r.done && performance.now() - t0 < 2); if (!r.done) return null
    const m = this.mezzi[che] = r.value; this.cantiere = null; m.g.matrixAutoUpdate = false; m.g.visible = false; this.io.M.scena.add(m.g); return m
  }
  /** Chi guida: una persona vera al posto di guida, le mani sul volante che seguono lo sterzo. */
  autista(m, che) {
    const P = this.io.P; if (m.autista || !P?.gruppo) return; const q = m.guida, [vx, vy, vz] = q.volante, posa = { fa: 'sta', bicchiere: 1, tavolo: 0.545, quota: 0.45 }
    m.autista = P.gruppo({ G: m.palco, nome: 'autista', seme: che === 'bus' ? 311 : 523, suolo: () => q.y, gente: [{ tipo: 'montanaro', x: q.x, z: q.z, y: q.y, giro: 0, energia: 0.4, seme: che === 'bus' ? 311 : 523, recita: (p) => { const c = p.corpo, k = c.k || 1, st = Math.max(-1.1, Math.min(1.1, (m.sterzo ?? 0) * 2.4)); c.vx = c.vz = 0; c.y = q.y; AZIONI.siede(c, p.t, posa); c.panca = null; for (const i of [0, 1]) { const s = i ? -1 : 1, a = (i ? Math.PI - 0.35 : 0.35) - st, r = 0.215; const su = q.pende ? Math.sin(q.pende) : 0.52, giu = q.pende ? Math.cos(q.pende) : -0.85; c.mano(i, (vx - q.x + Math.cos(a) * r) / k, (vy - q.y + Math.sin(a) * r * su + 0.02) / k, (vz - q.z + Math.sin(a) * r * giu - 0.05) / k, 1); c.palmo(i, -s * 0.25, 0.25, 0.9, -s * 0.8, -0.4, 0); c.dita(i, 0.85, 0.7); c.gomito(i, s * 0.6, -1, -0.2) } } }] })
  }
  passo(dt, d, S, A) {
    const T = this.T, U = LUCE.uFresca.value; this.t += dt; this.A = A; this.fondo.passo(dt, d.x, d.z, U.x, U.z); if (!T.auto) return
      const bus = T.auto.find((c) => c.bus && c.proprio), sp = T.auto.find((c) => c.spazza); if (!this.mezzi.bus) this.mezzo('bus'); else if (!this.mezzi.spazza) this.mezzo('spazza')
    this.bordo.segui(this.mezzi.bus ? bus : null, dt, d)
    if (T.vive?.length && !sp && (this.pausa -= dt) < 0) { this.pausa = 8; if (U.z > 0.02 || U.x > 0.12 || Math.random() < 0.22) T.nasciSpazza?.(d.x, d.z) }
    this.disegna('bus', bus, dt, d); this.disegna('spazza', sp, dt, d); this.viaggio.passo(dt); if (sp) this.pulisce(sp, dt, d, U)
  }
  disegna(che, c, dt, d) {
    const m = this.mezzi[che]; if (!m) return; const si = !!c && Math.hypot(c.x - d.x, c.z - d.z) < 330; m.g.visible = si; if (!si) return; this.autista(m, che); if (che === 'bus') for (const p of m.autista?.gente ?? []) p.interno = sottoLePlafoniere(0); m.sterzo = c.sterzo ?? 0
    m.g.matrix.copy(c.posa.m); m.g.matrixWorldNeedsUpdate = true; if (che === 'bus') { const era = this.aperte ?? 0; this.aperte = m.muovi(c, dt, { porte: !!c.porte, sci: this.bordo.sci }); if (c.porte && era === 0 || !c.porte && era === 1) this.sbuffo(c, d) } else m.muovi(c, dt, { giu: true, t: this.t, porta: this.carico ?? 0 })
  }
  /** L'aria compressa delle porte. */
  sbuffo(c, d) { const s = this.A?.suono, l = Math.hypot(c.x - d.x, c.z - d.z), v = 0.35 / (1 + (l / 9) ** 2); if (s?.soffio && s.buf && v > 0.01) s.soffio(s.buf, 'bandpass', 2600, v, 0.55) }
  // ───────── Lo spazzaneve
  pulisce(c, dt, d, U) {
    const T = this.T, x = c.x + c.fx * 3.4, z = c.z + c.fz * 3.4; if (c.v < 0.2) { this.carico = (this.carico ?? 0) * Math.exp(-dt); return }
    let b = this.dove; const cerca = (i, da, a) => { const P = T.tratti[i].P; for (let k = Math.max(0, da); k <= Math.min(P.length - 1, a); k++) { const l = (P[k][0] - x) ** 2 + (P[k][2] - z) ** 2; if (!b || l < b.l) b = { i, k, l } } }; if (b) { const { i, k } = b; b = null; cerca(i, k - 8, k + 8) } if (!b || b.l > 40) { b = null; T.tratti.forEach((t, i) => cerca(i, 0, t.P.length)) } if (!b || b.l > 60) return
    const prima = this.dove?.i === b.i ? this.dove.k : b.k, P = T.tratti[b.i].P, p = P[b.k], q = P[Math.min(P.length - 1, b.k + 1)], verso = (q[0] - p[0]) * c.fx + (q[2] - p[2]) * c.fz >= 0 ? 1 : -1; for (let k = Math.min(prima, b.k); k <= Math.max(prima, b.k); k++) this.fondo.pulisci(b.i, k, verso); this.dove = b
    // la neve che la lama butta a destra, il sale dietro
    const sp = this.io.M.spruzzi, l = Math.hypot(x - d.x, z - d.z), neve = Math.min(1, U.x * 1.6 + U.z * 0.8); this.carico = (this.carico ?? 0) + ((0.12 + 0.88 * neve) - (this.carico ?? 0)) * Math.min(1, dt * 0.5); if (!sp || l > 130) return
    const rx = -c.fz, rz = c.fx, y = c.y + 0.05, n = dt * 60 * (0.6 + 5 * neve) * Math.min(1, c.v / 5) * (l > 60 ? 0.4 : 1); for (let k = n; k > 0; k--) { if (k < 1 && Math.random() > k) break; const s = caso(-0.2, 1.7), nube = Math.random() < 0.35; sp.lancia(x + rx * s - c.fx * 0.35 * s, y + caso(0.1, 0.6), z + rz * s - c.fz * 0.35 * s, c.fx * c.v * 0.5 + rx * caso(2.5, 5.5), caso(1.2, 3), c.fz * c.v * 0.5 + rz * caso(2.5, 5.5), nube ? caso(0.25, 0.6) : caso(0.02, 0.07), nube ? 1 : 0, y - 0.1, nube ? 0.7 : 1) }
    for (let k = 0; k < 2; k++) if (Math.random() < dt * 50) sp.lancia(c.x - c.fx * 3.5, y + 0.75, c.z - c.fz * 3.5, -c.fx * 1.5 + caso(-3, 3), caso(-0.2, 0.5), -c.fz * 1.5 + caso(-3, 3), 0.018, 0, y)
    // il ferro che raschia
    if ((this.raschia = (this.raschia ?? 0) - dt) < 0) { this.raschia = 0.42; const s = this.A?.suono, v = 0.16 / (1 + (l / 16) ** 2); if (s?.soffio && s.buf && v > 0.006) s.soffio(s.buf, 'bandpass', 520 + 90 * Math.sin(this.t * 3), v, 0.7) }
  }
}
