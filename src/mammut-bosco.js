// Il mammut del bosco: la madre dei cuccioli del tunnel. Bruca, gira nella sua radura, ti guarda, barrisce. Se le spari o le vai addosso carica: ci si scansa di lato.
// Quando hai salvato i cuccioli dai lupi (tunnel-cuccioli.js) due di loro stanno qui con lei.
import { forme, Mammut } from './mammut.js'
import { cadi } from './caduta.js'
import { cuccioli } from './tunnel-cuccioli.js'
import { vivo } from './vivo.js'

const { sin, cos, abs, max, min, hypot, PI, atan2, exp } = Math, lim = (x, a, b) => min(b, max(a, x)), giro = (a) => atan2(sin(a), cos(a))
export const RADURA = { x: -250, z: 450, largo: 13 }
export const REGOLE_MAMMUT = { vede: 32, stretto: 8, carica: 7.6, rinuncia: 34, avvisa: 1.7, colpi: 6, premio: 50, scansata: 15 } // metri · m/s · metri dalla radura · secondi di preavviso prima della carica

export class MammutBosco {
  constructor(R, dove = RADURA) { Object.assign(this, { R, D: dove, m: null, L: [], stato: 'bruca', t: 0, prende: 0, colpi: 0 }); this.zitto = vivo.su('sparo', (e) => this.sparo(e)) }
  nasce() {
    this.chiesto = true; const { M } = this.R, quota = (x, z) => M.altezza(x, z), { D } = this
    forme(1).then((F) => { if (this.morto) return; const m = this.m = new Mammut(F, { alto: 3.1, quota, gusci: 14, seme: 5 }); Object.assign(m, { x: D.x, z: D.z, rotta: 2 }); m.o.visible = false; m.tocca = (x, z) => { this.orma(x, z, 0.40, 0.17); this.R.neve?.tonfo?.(x, quota(x, z), z, 0.4, 0.35, 0, 0); if (this.vicino < 45) { const s = this.R.A?.suono; if (s?.buf) s.soffio(s.buf, 'lowpass', 75, 0.16 * (1 - this.vicino / 50), 0.18) } }; this.R.scena.add(m.o) })
  }
  figli() { const T = this.R.A?.record?.tunnel?.cuccioli; if (!T?.salvi || this.L.length || this.chiama) return; this.chiama = true; const { M } = this.R; forme(0).then((F) => { if (this.morto) return; for (const i of [0, 1]) { const m = new Mammut(F, { alto: i ? 0.92 : 1.12, quota: (x, z) => M.altezza(x, z), gusci: 12, seme: i + 1 }); m.x = this.m.x + 2 * (i ? 1 : -1); m.z = this.m.z + 3; m.i = i; m.tocca = (x, z) => this.orma(x, z, 0.13, 0.07); this.R.scena.add(m.o); this.L.push(m) } }) }
  va(s) { if (this.stato === s) return; this.stato = s; this.t = 0; if (s === 'avvisa' || s === 'barrisce') this.barrito() ; vivo.manda('mammut', { stato: s, x: this.m.x, z: this.m.z }) }
  /** Il piede sprofonda e la neve resta schiacciata: la stessa neve che si scava camminando, solo vicino a chi gioca. */
  orma(x, z, r, giu) { const I = this.R.M.fx?.impronta, o = this.occhio; if (!I || !o || hypot(o.x - x, o.z - z) > 22) return; const y = I.quota(x, z); I.premi(x, y - giu + r, z, x, y - giu + r, z, r, 0, giu + 0.01); I.aggiorna?.() }
  /** Il barrito: basso e lungo, e la neve cade dagli alberi attorno. */
  barrito() { const { A, M } = this.R, s = A?.suono, m = this.m; for (const [f, d, v, q] of [[178, 0.5, 0.20, 0], [266, 0.9, 0.22, 0.16], [356, 0.7, 0.13, 0.22], [214, 0.7, 0.15, 0.85]]) s?.nota?.(f, d, v * lim(1.2 - (this.vicino ?? 99) / 130, 0, 1), q); if (s?.buf) s.soffio(s.buf, 'bandpass', 480, 0.18 * lim(1.2 - (this.vicino ?? 99) / 130, 0.01, 1), 1.2); for (let i = 0; i < 6; i++) { const a = i * PI / 3 + m.rotta; M.nevicata?.scuoti?.(m.x + 12 * sin(a), m.z + 12 * cos(a), { base: 2, alto: 9, largo: 3, forza: 0.7, vx: 0, vz: 0 }) } }
  sparo({ x, y, z, dx, dy, dz, da }) {
    const m = this.m; if (!m || da !== 'tu' || hypot(x - m.x, z - m.z) > 160) return; const l = hypot(dx, dy, dz) || 1, a = m.x - x, b = m.quota(m.x, m.z) + 2 - y, c = m.z - z, t = max(0, (a * dx + b * dy + c * dz) / l), preso = hypot(a - dx / l * t, b - dy / l * t, c - dz / l * t) < 1.7
    if (preso) { this.colpi++; m.spavento = 1; this.R.neve?.tonfo?.(m.x, m.quota(m.x, m.z) + 2.4, m.z, 0.3, 0.3, 0, 0) } // il pelo è spesso: si arrabbia, dopo un po' se ne va
    if (this.stato !== 'carica' && this.stato !== 'avvisa' && this.stato !== 'fugge') this.va(this.colpi >= REGOLE_MAMMUT.colpi ? 'fugge' : preso || hypot(x - m.x, z - m.z) < 45 ? 'avvisa' : 'barrisce') }
  passo(dt, k, camera) {
    const { R, D } = this, d = k.d; if (!d) return; const l0 = hypot(d.x - D.x, d.z - D.z); if (!this.chiesto && l0 < 420) this.nasce(); const m = this.m; if (!m) return; if (l0 > 300) { m.o.visible = false; for (const c of this.L) c.o.visible = false; if (this.stato !== 'bruca' || this.colpi) { this.stato = 'bruca'; this.colpi = 0; m.x = D.x; m.z = D.z; m.v = 0 } return }
    this.figli(); this.t += dt; const Rg = REGOLE_MAMMUT, dx = d.x - m.x, dz = d.z - m.z, l = this.vicino = hypot(dx, dz), a = atan2(dx, -dz), S = this.stato, casa = hypot(m.x - D.x, m.z - D.z), libero = k.puoToccare && !d.caduta; let vuole = 0, verso = null, giraMax = 0.7
    if (S === 'bruca' || S === 'cammina') {
      m.guarda = l < Rg.vede ? d : null; m.alza = S === 'bruca' && sin(this.t * 0.55) > 0.55 ? 0.55 : 0
      if (l < 26 && libero && !R.A?.record?.mammut) { if (R.A?.record) { R.A.record.mammut = 1; R.A.salva?.() } R.A?.moneta?.(Rg.premio); R.A?.avviso?.(`Un mammut, qui! +${Rg.premio}`, 'bene', 3200); this.va('barrisce') } else if (l < Rg.stretto && libero) this.va('avvisa')
      else if (S === 'bruca' && this.t > 9) { const g = this.giro = (this.giro ?? 0) + 2.2; for (let i = 0; i < 8; i++) { const w = g + i * 0.7, x = D.x + sin(w) * D.largo * 0.8, z = D.z + cos(w) * D.largo * 0.8; if (!R.M.urto(x, z)) { this.meta = { x, z }; break } } this.va('cammina') }
      if (S === 'cammina') { const g = this.meta; if (!g || hypot(g.x - m.x, g.z - m.z) < 1.5 || this.t > 25) this.va('bruca'); else { verso = atan2(g.x - m.x, m.z - g.z); vuole = 1.3 } }
    } else if (S === 'barrisce') { m.guarda = d; m.alza = this.t < 2.2 ? 1 : 0; verso = l < 60 ? a : null; if (this.t > 3.2) this.va('bruca') }
    else if (S === 'avvisa') { m.guarda = d; m.alza = this.t < 1.1 ? 1 : 0; m.spavento = 1; verso = a; giraMax = 2.2; if (this.t > Rg.avvisa) { this.via = m.rotta; this.schivata = false; this.va(l < 60 ? 'carica' : 'bruca') } }
    else if (S === 'carica') { m.guarda = null; m.alza = 0; m.spavento = 1; vuole = Rg.carica; verso = a; giraMax = l > 9 ? 0.75 : 0.12 // vicino non gira più: chi si scansa si salva
      const av = dx * sin(m.rotta) - dz * cos(m.rotta), di = abs(dx * cos(m.rotta) + dz * sin(m.rotta)); if (libero && av > 0 && av < 2.6 && di < 1.25 && (d.aria || 0) < 1) { const vx = sin(m.rotta) * m.v, vz = -cos(m.rotta) * m.v; if (cadi(d, 'urto', undefined, 0.75, undefined)) { d.vy = 2.2; vivo.manda('mammut', { stato: 'preso', x: d.x, z: d.z, vx, vz }) } this.va('barrisce') }
      else if (av < -1 && !this.schivata) { this.schivata = true; if (l < 7 && libero) { R.A?.moneta?.(Rg.scansata); R.A?.avviso?.(`Scansato! +${Rg.scansata}`, 'bene', 2200) } this.va('barrisce') } else if (this.t > 7 || casa > Rg.rinuncia) this.va('barrisce') }
    else if (S === 'fugge') { m.guarda = null; m.spavento = 1; vuole = 6; verso = atan2(-dx, dz); giraMax = 1.2; if (this.t > 9) { this.colpi = 0; this.va('cammina') } }
    if (S !== 'avvisa' && S !== 'carica' && S !== 'fugge') { m.spavento *= exp(-dt * 0.8); if (casa > D.largo + 5 && !verso) { verso = atan2(D.x - m.x, m.z - D.z); vuole = 1.5 } }
    if (verso !== null) { const g = giro(verso - m.rotta); m.rotta += lim(g, -giraMax * dt, giraMax * dt); if (S === 'cammina') vuole *= lim(1.4 - abs(g), 0.25, 1) } m.v += lim(vuole - m.v, -6 * dt, 3.6 * dt)
    { const x = m.x + sin(m.rotta) * m.v * dt, z = m.z - cos(m.rotta) * m.v * dt, u = m.v > 0.05 && R.M.urto(x + sin(m.rotta) * 1.7, z - cos(m.rotta) * 1.7); if (u) { m.v *= 0.2; m.rotta += 1.2 * dt; if (S === 'carica') { R.M.nevicata?.scuoti?.(x, z, { base: 2, alto: 9, largo: 3, forza: 1, vx: 0, vz: 0 }); this.va('barrisce') } else if (S === 'cammina') this.va('bruca') } else { m.x = x; m.z = z } }
    if (l < 1.6 && S !== 'carica') { const q = l || 1; d.x = m.x + dx / q * 1.6; d.z = m.z + dz / q * 1.6 } // non le si passa dentro
    const luce = 0.03; m.U.uDentro.value.set(luce, luce * 1.1, luce * 1.25); const o = this.occhio = camera?.position ?? d; m.lontano(hypot(o.x - m.x, o.z - m.z)); m.passo(dt)
    for (const c of this.L) { const w = m.rotta + PI + (c.i ? 0.75 : -0.75), tx = m.x + sin(w) * 3.4, tz = m.z - cos(w) * 3.4, e = hypot(tx - c.x, tz - c.z), g = giro(atan2(tx - c.x, c.z - tz) - c.rotta), corre = e > 1.3; c.guarda = l < 25 ? d : m; if (corre) c.rotta += lim(g, -2.4 * dt, 2.4 * dt); c.v += lim((corre ? lim(e * 0.9, 0.8, 5.5) * lim(1.5 - abs(g), 0.1, 1) : 0) - c.v, -6 * dt, 4 * dt); c.x += sin(c.rotta) * c.v * dt; c.z -= cos(c.rotta) * c.v * dt; c.spavento = m.spavento; c.gioia = max(0, sin(this.t * 0.3 + c.i * 2)) * 0.8; c.alza = sin(this.t * 0.7 + c.i * 3) > 0.9 ? 1 : 0; c.lontano(hypot(o.x - c.x, o.z - c.z)); c.passo(dt) }
    if (l < 14 && this.L.length && libero && !this.salutati) { this.salutati = true; cuccioli.voce(R, 0.8, 540) }
  }
  butta() { this.morto = true; this.zitto?.(); this.m?.butta(); for (const c of this.L) c.butta() }
}
