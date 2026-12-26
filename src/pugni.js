// Le mani a piedi: il pugno (carica corta, colpo col fianco, peso che arriva), la neve raccolta e pigiata, la palla tirata.
// Chi lo prende barcolla; al secondo, o se arrivi di corsa, cade. Bambini e scuola di sci: mai, nemmeno per sbaglio (`protetto`).
import * as THREE from 'three'
import { limita } from './corpo.js'
import { protetto } from './armi.js'
import { PallaInMano, RAGGIO } from './palle-neve.js'
import { LANCIO, PUGNO, RACCOGLI, lancia, liscio, pugno, raccoglie } from './posa-piedi.js'
import { GRANELLO, NUVOLA } from './spruzzi.js'
import { vivo } from './vivo.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), giro = (a) => Math.atan2(Math.sin(a), Math.cos(a)), tra = (a, b) => a + (b - a) * Math.random(), POSTO = new THREE.Matrix4(), DURA = RACCOGLI + 0.75

export class Pugni {
  constructor(ped) { this.P = ped; ped.pugni = this; this.mano = 0; this.u = 9; this.coda = 0; this.neve = 9; this.palla = null; this.tira = 9; this.carica = 0; this.presi = new WeakMap(); this.L = []; this.t = 0; this.puo = true; ped.sopra = (F, p, dt) => this.sopra(F, p, dt); ped.dopo = (tu, dt) => this.dopo(tu, dt) }
  get libere() { const A = this.az; return !(A?.armi.arma || A?.granate.ho) }
  get occupate() { return this.u < PUGNO.fine || this.neve < DURA || this.tira < LANCIO.fine }
  azzera() { this.u = this.neve = this.tira = 9; this.coda = 0; this.via(); this.P.guardia = 0; this.P.mira = null }
  via() { this.ho = false; if (this.palla) this.palla.g.visible = false }

  comando({ che, giu }) {
    if (!giu || !this.P.attivo || !this.puo || this.P.d.caduta || this.P.porta) return
    if (che === 'spara' && this.libere) { if (this.ho && this.neve >= DURA * 0.85) this.lancio(); else if (this.neve >= DURA) { if (this.u < PUGNO.fine - 0.12) this.coda = 0.25; else this.colpo() } }
    else if (che === 'usa' && this.libere && !this.ho && !this.occupate && !this.P.volo) this.raccogli()
  }
  colpo() { const m = this.vicino(2.3, 1.1); this.u = 0; this.dato = false; this.coda = 0; this.mano = 1 - this.mano; this.chi = m; this.P.mira = m ? Math.atan2(m.x - this.P.d.x, this.P.d.z - m.z) : this.P.scena?.libera ? this.P.yaw : this.P.d.rotta; this.ferma = 1.5; this.P.suoni?.('fendente') }
  raccogli() { this.palla ??= new PallaInMano(); this.neve = 0; this.ho = true; this.palla.g.visible = false; this.nata = false }
  lancio() { this.tira = 0; this.partita = false; this.ferma = 0.9; const m = this.mirato(); this.verso = m; this.P.mira = m ? Math.atan2(m.x - this.P.d.x, this.P.d.z - m.z) : this.P.yaw }

  /** Chi c'è davanti entro r metri e `largo` radianti. */
  vicino(r, largo) {
    const d = this.P.d, S = this.S, a0 = this.P.scena?.libera && d.v < 1 ? this.P.yaw : d.rotta; let m = null, voto = 9
    const prova = (tipo, o, x, z, y, alto) => { const l = Math.hypot(x - d.x, z - d.z), a = Math.abs(giro(Math.atan2(x - d.x, d.z - z) - a0)); if (l > r || (a > largo && l > 0.5)) return; const v = l + a * 0.8; if (v < voto) { voto = v; m = { tipo, o, x, z, y, alto, l } } }
    for (const q of this.az?.armi.bersagli(S, this.az.carabinieri?.lista) ?? []) prova(q.vietato ? 'vietato' : q.tipo, q.o, q.x, q.z, q.y, q.alto); this.L.length = 0; for (const q of this.P.M.persone?.vicine?.(d.x, d.z, r, this.L) ?? []) if (q.stato !== 'giu') prova(protetto(q) ? 'vietato' : 'festa', q, q.x, q.z, q.y, q.alto); return m
  }
  /** Il bersaglio della palla: il più vicino a dove guardi. */
  mirato() {
    const d = this.P.d, a0 = this.P.yaw; let m = null, voto = 0.17; const prova = (o, x, y, z) => { const l = Math.hypot(x - d.x, z - d.z), a = Math.abs(giro(Math.atan2(x - d.x, d.z - z) - a0)); if (l < 30 && l > 1 && a < voto) { voto = a; m = { o, x, y, z, l } } }
    for (const q of this.az?.armi.bersagli(this.S, this.az.carabinieri?.lista) ?? []) if (!q.vietato) prova(q.o, q.x, q.y + q.alto * 0.72, q.z); this.L.length = 0; for (const q of this.P.M.persone?.vicine?.(d.x, d.z, 30, this.L) ?? []) if (!protetto(q)) prova(q, q.x, q.y + (q.alto ?? 1.7) * 0.72, q.z); return m
  }

  passo(S, dt, az) {
    this.S = S; this.az = az; this.t += dt; const P = this.P, d = P.d; if (!P.attivo) { if (this.ho || this.occupate) this.azzera(); return }
    if (d.caduta) { this.azzera(); return } if (this.ho && !this.libere) this.via()
    const era = this.u; this.u += dt; this.neve += dt; this.tira += dt; if (this.coda > 0) { this.coda -= dt; if (this.u > PUGNO.fine - 0.1) this.colpo() }
    if (this.u < PUGNO.fine) { P.legato = Math.max(P.legato ?? 0, 0.05); if (this.chi && this.chi.l > 0.85 && this.u < PUGNO.arriva) { const k = Math.min(4, (this.chi.l - 0.7) / PUGNO.arriva); P.vx = Math.sin(P.mira) * k; P.vz = -Math.cos(P.mira) * k } } // un passo dentro il colpo
    if (era < PUGNO.arriva && this.u >= PUGNO.arriva && !this.dato) { this.dato = true; this.arriva(era === 0) }
    if (this.neve < RACCOGLI + 0.25) { P.legato = Math.max(P.legato ?? 0, 0.05); if (!this.nata && this.neve > 0.26) { this.nata = true; this.palla.nasci(true, V(0, -0.25, 0)); this.graffia() } }
    if (this.tira >= LANCIO.parte && !this.partita && this.ho && this.tira < 1) { this.partita = true; this.parte() }
    const mira = !!az?.armi.miraOra || !!az?.granate.premuto; if (mira) { P.yaw += (az.armi.dx ?? 0) * 1.5 * dt; P.mira = P.yaw } else if (!this.occupate) { this.ferma = Math.max(0, (this.ferma ?? 0) - dt); if (!this.ferma || d.v > 1.2) P.mira = null }
    P.spalla = (P.spalla ?? 0) + ((this.chi && this.u < 1.6 ? 1 : 0) - (P.spalla ?? 0)) * (1 - Math.exp(-dt * 7)); P.guardia += ((this.u < PUGNO.fine || (this.ferma > 0 && this.dato) ? 1 : 0) - P.guardia) * (1 - Math.exp(-dt * (this.u < PUGNO.fine ? 26 : 7))); this.palla?.passo(dt)
  }

  arriva() {
    const P = this.P, d = P.d, m = this.vicino(1.55, 1), a = d.rotta, fx = Math.sin(a), fz = -Math.cos(a), az = this.az; if (!m) return; if (m.tipo === 'vietato') { d.scossa = 0; return }
    const y = m.y + Math.min(1.45, m.alto * 0.82), x = m.x - fx * 0.16, z = m.z - fz * 0.16, prima = this.presi.get(m.o), corsa = this.velocita > 3.2, giu = corsa || (prima && this.t - prima < 6) || m.tipo === 'carabiniere', sp = P.scena?.fxAp.sp; this.presi.set(m.o, this.t)
    d.scossa = Math.min(1, (d.scossa ?? 0) + 0.35); P.vx *= 0.2; P.vz *= 0.2; P.suoni?.('botta', giu ? 1 : 0.75); navigator.vibrate?.(giu ? 45 : 28)
    if (sp) for (let i = 0; i < 12; i++) sp.lancia(x, y + tra(-0.1, 0.1), z, fx * tra(0.4, 2.2) + tra(-0.7, 0.7), tra(0.2, 1.6), fz * tra(0.4, 2.2) + tra(-0.7, 0.7), i % 4 ? 0.012 : 0.07, i % 4 ? GRANELLO : NUVOLA, y - 1.6)
    const e = { x, y, z, vx: fx * (giu ? 2.6 : 1.1), vy: giu ? 0.9 : 0.2, vz: fz * (giu ? 2.6 : 1.1), come: 'scontro', forza: giu ? 0.8 : 0.35, k: 0, parte: 'testa' }
    if (giu || m.tipo === 'pupazzo' || m.tipo === 'cubo') { az.travolto(this.S, m.tipo === 'cubo' ? 'pupazzo' : m.tipo, m.o, e); if (m.tipo === 'gente') P.M.urti?.perde?.(m.o, e, 2.6); this.ultimo = { giu: true, chi: m.o }; return }
    this.ultimo = { giu: false, chi: m.o }; if (m.tipo === 'gente') this.barcolla(m.o, fx, fz); else { P.M.persone?.spavento?.(m.x, m.z, 1.2, 'scontro'); vivo.manda('paura', { x: m.x, z: m.z, r: 5, perche: 'rissa' }) } vivo.manda('reato', { tipo: 'rissa', x: m.x, z: m.z, gravita: 1, chi: m.tipo })
  }
  /** Il primo pugno: fa un passo indietro, si piega e si copre. */
  barcolla(n, fx, fz) { const p = this.az.panico; if (n.servizio) return; p.comincia(n, 'accuccia', { scontro: true, dura: 1.6, pianta: true, alto: 1.4, spinto: [fx * 2.4, fz * 2.4], da: this.t }) }
  spinge(n, dt) { const a = n.azione, s = a?.spinto; if (!s) return; const k = Math.exp(-dt * 6); if (Math.hypot(...s) < 0.06) { a.spinto = null; return } const x = n.x + s[0] * dt, z = n.z + s[1] * dt; if (!this.P.M.urto(x, z)) this.S.gente.posa(n, x, z, n.yaw, n.tavola ? 0.065 : 0.035); s[0] *= k; s[1] *= k; n.corpo.rotation.x = -0.24 * Math.min(1, Math.hypot(...s) / 2) }

  graffia() { const P = this.P, d = P.d, fx = P.scena?.fxAp, x = d.x + Math.sin(d.rotta) * 0.46, z = d.z - Math.cos(d.rotta) * 0.46, y = P.neve(x, z); P.suoni?.('neve', 0.8); if (!fx) return; fx.impronta?.premi(x - 0.07, y + 0.07, z, x + 0.07, y + 0.07, z, 0.07, 0.045, 0.085); fx.impronta?.aggiorna(); for (let i = 0; i < 16; i++) fx.sp.lancia(x + tra(-0.14, 0.14), y + 0.05, z + tra(-0.14, 0.14), tra(-0.6, 0.6), tra(0.4, 1.7), tra(-0.6, 0.6), i % 5 ? tra(0.01, 0.025) : 0.1, i % 5 ? GRANELLO : NUVOLA, y - 0.05) }
  /** La palla parte dalla mano: arco giusto per chi hai davanti, o dritta dove guardi. */
  parte() {
    const P = this.P, d = P.d, m = this.verso, o = this.dove?.clone() ?? V(d.x, P.y + 1.8, d.z), a = m ? Math.atan2(m.x - o.x, o.z - m.z) : P.yaw, forte = 17; let su = 3.2 + 9 * limita(P.alza, -0.4, 0.5), v = forte
    if (m) { const l = Math.hypot(m.x - o.x, m.z - o.z), T = Math.max(0.05, l / v); su = (m.y - o.y) / T + 4.905 * T } this.via(); this.az.crea(); this.az.granate.palla({ x: o.x, y: o.y, z: o.z, vx: Math.sin(a) * v, vy: su, vz: -Math.cos(a) * v }); this.tirate = (this.tirate ?? 0) + 1; P.suoni?.('fendente'); vivo.manda('lancio', { x: d.x, z: d.z, che: 'palla' })
  }

  // ───────── Sul corpo
  sopra(F, p, dt) {
    const P = this.P; this.velocita = P.d.v; if (this.neve < DURA) { this.st = this.nata ? this.palla.stretta : 0; const { giu } = raccoglie(F, this.neve, this.st); p.mani = giu > 0.5 ? ['neve', 'neve'] : ['sciolta', 'pallaNeve'] } else if (this.ho || this.tira < LANCIO.fine) { lancia(F, this.tira < LANCIO.fine ? this.tira : -1); p.mani = ['sciolta', this.ho ? 'pallaNeve' : 'tesa'] }
    if (P.guardia > 0.02 && !this.ho) p.mani = ['bastone', 'bastone']
    if (this.u < PUGNO.fine) { const m = this.chi, alto = F.a[1] + 0.44; let y = alto; if (m) y = limita(m.y + Math.min(1.5, m.alto * 0.84) - (P.corpoY ?? P.y), 0.9, 1.6); pugno(F, this.u, this.mano, [this.mano ? 0.02 : -0.02, y, -0.68], 1) }
  }
  dopo(tu) {
    if (!this.palla || !this.ho) return; const g = this.palla.g; g.visible = this.nata && this.neve > RACCOGLI * 0.7; if (g.parent !== tu.gruppo) tu.gruppo.add(g); if (this.neve < DURA - 0.1) { const m = tu.punti.manine; g.position.copy(m[0]).add(m[1]).multiplyScalar(0.5) } else { tu.dita.dove(1, 'pallaNeve', POSTO); g.position.setFromMatrixPosition(POSTO) } this.dove = tu.gruppo.localToWorld(g.position.clone())
  }
}
