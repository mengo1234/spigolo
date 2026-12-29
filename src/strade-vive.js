// Quello che rende vive le strade: l'autobus che apre le porte e carica la gente con gli sci, lo spazzaneve che pulisce e sparge sale, la prudenza di chi guida sul ghiaccio.
// Nasce in guida-auto.js e lavora sul traffico di traffico.js: i due mezzi sono auto `c` come le altre, ma `nascosta`, e al loro posto si vede il modello di mezzi-strada.js.
import * as THREE from 'three'
import { AUTOBUS, autobus, SPAZZANEVE, spazzaneve } from './mezzi-strada.js'
import { FondoStrada } from './fondo-strada.js'
import { LUCE } from './luce.js'
import { AZIONI } from './movimenti.js'
import { ViaggioAutobus } from './autobus-viaggio.js'
const gira = (a) => Math.atan2(Math.sin(a), Math.cos(a))
const caso = (a, b) => a + Math.random() * (b - a), GRADINO = 0.36, PIANO = 0.65
const posa = (modello) => ({ k: 5, m: new THREE.Matrix4(), moto: [0, 0, 1, 0], x: 0, z: 0, s: 0.4, c: new THREE.Color(1, 1, 1), modello, chi: null })

export class StradeVive {
  constructor(io) {
    this.io = io; const T = this.T = io.M.paese.traffico, F = T.bus; this.fondo = new FondoStrada(T.tratti, (x, z) => !!F && Math.hypot(x - F.x, z - F.z) < 34); this.mezzi = {}; this.t = 0; this.gente = 5; this.sci = 3; this.dentro = null; this.pausa = 6
    this.viaggio = new ViaggioAutobus(this)
    T.proprio = { bus: () => posa(AUTOBUS), spazza: () => posa(SPAZZANEVE) }; T.prudenza = (c) => { const f = this.fondo.che(c.x + c.fx * 5, c.z + c.fz * 5); return f === 'ghiaccio' ? 0.62 : f === 'battuta' ? 0.74 : 1 }
  }
  mezzo(che) { let m = this.mezzi[che]; if (!m) { m = this.mezzi[che] = che === 'bus' ? autobus() : spazzaneve(); m.g.matrixAutoUpdate = false; m.g.visible = false; this.io.M.scena.add(m.g) } return m }
  passo(dt, d, S, A) {
    const T = this.T, U = LUCE.uFresca.value; this.t += dt; this.A = A; this.fondo.passo(dt, d.x, d.z, U.x, U.z); if (!T.auto) return
    // uno alla volta, e solo quando servono: costruirli tutti e due insieme si sentirebbe
    const bus = T.auto.find((c) => c.bus && c.proprio), sp = T.auto.find((c) => c.spazza); if (!this.mezzi.bus) this.mezzo('bus'); else if (!this.mezzi.spazza) this.mezzo('spazza')
    if (T.vive?.length && !sp && (this.pausa -= dt) < 0) { this.pausa = 8; if (U.z > 0.02 || U.x > 0.12 || Math.random() < 0.22) T.nasciSpazza?.(d.x, d.z) }
    this.disegna('bus', bus, dt, d); this.disegna('spazza', sp, dt, d); this.viaggio.passo(dt); if (bus) this.fermata(bus, dt); if (sp) this.pulisce(sp, dt, d, U)
  }
  disegna(che, c, dt, d) {
    const m = this.mezzi[che]; if (!m) return; const si = !!c && Math.hypot(c.x - d.x, c.z - d.z) < 330; m.g.visible = si; if (!si) { if (che === 'bus') m.viaggiano(this.io.M.persone, dt, 1e9, 0, 0); return }
    m.g.matrix.copy(c.posa.m); m.g.matrixWorldNeedsUpdate = true; if (che === 'bus') { const era = this.aperte ?? 0; this.aperte = m.muovi(c, dt, { porte: !!c.porte, gente: this.gente, sci: this.sci }); m.viaggiano(this.io.M.persone, dt, Math.hypot(c.x - d.x, c.z - d.z), this.gente, c.sterzo); if (c.porte && era === 0 || !c.porte && era === 1) this.sbuffo(c, d) } else m.muovi(c, dt, { giu: true, t: this.t, porta: this.carico ?? 0 })
  }
  /** L'aria compressa delle porte. */
  sbuffo(c, d) { const s = this.A?.suono, l = Math.hypot(c.x - d.x, c.z - d.z), v = 0.35 / (1 + (l / 9) ** 2); if (s?.soffio && s.buf && v > 0.01) s.soffio(s.buf, 'bandpass', 2600, v, 0.55) }
  // ───────── L'autobus
  /** Chi sale e chi scende: la gente è quella di gente-paese.js, che alla fermata aspetta già. Qui il gradino, la porta vera e il conto di chi c'è a bordo. */
  fermata(c, dt) {
    const G = this.io.M.paese.gente; if (!G?.gruppo?.pronto || !G.portiera) return; if (this.G !== G) this.adatta(G)
    let n = 0, sci = 0; for (const p of G.gruppo.gente) { if (p.rif.stato !== 'via') p.pulito = false; else if (p.liv === 4 && p.mix >= 1 && !p.pulito) p.pulito = p.vista = true /* persone.js scordava in aria il berretto di chi sparisce */; const s = p.m?.piano?.[p.m.n]; if (p.rif.stato === 'via' && s?.da === 'bus') { n++; if (p.d.sci) sci++ } }
    if (this.dentro !== null && c.porte) { this.gente = Math.max(1, Math.min(18, this.gente + n - this.dentro)); this.sci = Math.max(0, Math.min(9, this.sci + sci - this.conSci)); if (n > this.dentro) this.saliti = (this.saliti ?? 0) + n - this.dentro; else if (n < this.dentro) this.scesi = (this.scesi ?? 0) + this.dentro - n } this.dentro = n; this.conSci = sci
    if (!c.porte) return; this.fila = (this.fila ?? []).filter((p) => p.rif.stato === 'festa' && p.m?.piano?.[p.m.n]?.k === 'bus'); const [fx, fz] = this.accanto(c, -0.5); let esce = false; for (const p of G.gruppo.gente) if (p.rif.stato === 'festa' && !this.fila.includes(p) && p.m?.piano?.[p.m.n]?.k !== 'bus' && Math.hypot(p.corpo.x + G.ox - fx, p.corpo.z + G.oz - fz) < 1.2) esce = true
    this.esce = esce ? (this.esce ?? 0) + dt : 0; if (this.fila.length) c.trattieni = true; else if (this.eraFila) c.trattieni = false; this.eraFila = this.fila.length > 0
  }
  /** Alla porta uno per volta: prima chi scende, poi chi sale. Gli altri aspettano in fila lungo la fiancata, dietro la porta. Prima si spingevano tutti verso lo stesso punto e non saliva più nessuno. */
  sale(p, c, dt, G) {
    const L = (this.fila ??= []); if (!L.includes(p)) L.push(p); const n = L.indexOf(p), b = p.corpo, m = p.m, x = b.x + G.ox, z = b.z + G.oz, tocca = n === 0 && !(this.esce > 0 && this.esce < 5), davanti = this.accanto(c, -0.55), porta = this.accanto(c, 0.42)
    if (tocca && !m.sulgradino && Math.hypot(davanti[0] - x, davanti[1] - z) < 0.22) m.sulgradino = true; const q = tocca ? (m.sulgradino ? porta : davanti) : this.accanto(c, -0.75 - 0.12 * (n % 2), -0.6 - 0.85 * (n + (n === 0 ? 1 : 0))), dx = q[0] - x, dz = q[1] - z, l = Math.hypot(dx, dz)
    if (m.sulgradino && l < 0.15) { m.sulgradino = false; m.v = 0; L.splice(n, 1); G.avanti(p); return }
    const v = l < 0.1 ? 0 : Math.min(p.d.passo, 0.3 + l * 1.4); m.v = (m.v ?? 0) + (v - (m.v ?? 0)) * Math.min(1, dt * 4); const u = Math.min(m.v * dt, l), y = () => { const s = b.suolo(b.x, b.z); b.y += Math.max(-3 * dt, Math.min(3 * dt, s - b.y)) }
    if (l >= 0.1) { b.vx = dx / l * m.v; b.vz = dz / l * m.v; b.x += dx / l * u; b.z += dz / l * u; b.giro += gira(Math.atan2(dx, dz) - b.giro) * Math.min(1, dt * 6); y(); AZIONI.cammina(b, p.t, m) } else { b.vx = b.vz = 0; const w = this.accanto(c, 0.6); b.giro += gira(Math.atan2(w[0] - x, w[1] - z) - b.giro) * Math.min(1, dt * 3); y(); AZIONI.sta(b, p.t, (m.posa ??= { mani: p.d.sci ? undefined : ['tasche', 'conserte'][p.seme % 2] })) }
  }
  accanto(c, fuori, lungo = 0) { const l = -(AUTOBUS.largo / 2) + fuori * 1, z = 0.35 + lungo; return [c.x + c.fx * z + c.fz * l, c.z + c.fz * z - c.fx * l] }
  adatta(G) {
    this.G = G; const era = G.portiera.bind(G); G.portiera = (a, lato = 1, lungo) => (a.bus && a.proprio && lato < 0 ? this.accanto(a, 0.42) : era(a, lato, lungo))
    const bus = G.bus?.bind(G); if (bus) G.bus = (p, s, dt) => { const c = G.pulmino(); if (c?.proprio && c.porte && c.v < 0.1) { p.m.via = null; return this.sale(p, c, dt, G) } p.m.sulgradino = false; return bus(p, s, dt) }
    for (const p of G.gruppo.gente) { const c = p.corpo, s = c.suolo; c.suolo = (x, z) => s(x, z) + this.gradino(x + G.ox, z + G.oz) }
  }
  /** Quanto si sta sollevati dentro la porta dell'autobus. */
  gradino(x, z) { const c = this.T.auto.find((q) => q.bus && q.proprio); if (!c?.porte) return 0; const dx = x - c.x, dz = z - c.z, av = dx * c.fx + dz * c.fz, la = -(dx * c.fz - dz * c.fx); if (Math.abs(av - 0.35) > 0.66 || la > 1.32 || la < 0) return 0; return la > 1.12 ? GRADINO * (1.32 - la) / 0.2 : la > 0.98 ? GRADINO : PIANO }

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
