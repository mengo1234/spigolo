// Coi pattini ai piedi: un modo di stare in `mondo.pedone`, come nuoto.js. Stessi comandi di chi cammina, stessa camera; sotto ci sono le lame di pattini-conti.js.
//   levetta = dove andare (rapporto alla camera) · corsa = spinte lunghe · indietro di colpo = frenata di traverso · salto = tiro di mazza o piroetta
// `mano(F, dt)` lo può mettere chi dà qualcosa in mano (hockey-lago.js): riscrive mani e busto del fotogramma.
import * as THREE from 'three'
import { limita } from './corpo.js'
import { posaIdeale, BRACCIA } from './sciatore.js'
import { posaDi } from './tavola-scena.js'
import { misto } from './posa-piedi.js'
import { cadi, posaCaduta, aTerra } from './caduta.js'
import { GRANELLO, NUVOLA } from './spruzzi.js'
import { Pattinata, posaPattini, figura } from './pattini-conti.js'
import { lamaPattino } from './lago-cose.js'
import { vivo } from './vivo.js'

const giro = (a) => Math.atan2(Math.sin(a), Math.cos(a)), liscio = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }, caso = (a, b) => a + Math.random() * (b - a)
const PIATTO = { altezza: () => 0, normale: () => PIATTO.n, n: new THREE.Vector3(0, 1, 0) }, E = new THREE.Euler(0, 0, 0, 'YXZ'), V = new THREE.Vector3()
export const CAVIGLIA = 0.13, TALLONE = 0.055

export class Pattini {
  constructor(P, vita) {
    const d = P.d; Object.assign(this, { P, vita, L: vita.L, S: new Pattinata(d.x, d.z, d.rotta), O: figura(), fissi: [new THREE.Quaternion(), new THREE.Quaternion()], era: [null, null], gratta: 0, t: 0, mano: null, metri: 0 }); this.S.vx = P.vx; this.S.vz = P.vz
    P.modo = this; P.volo = P.vy = P.carico = 0; P.porta = null; P.fuso = null; this.prima = this.copia(P.F); vivo.manda('pattini', { che: 'su', x: d.x, z: d.z })
  }
  copia(F) { const C = {}; for (const k of ['m', 'g', 'p', 'gi', 'sc']) C[k] = F[k].map((v) => [...v]); return C }
  /** Via i pattini: si torna a camminare, dal posto dove si è. */
  toglie() { const { P } = this, d = P.d; P.lasciaModo(); P.raccordo = { F: this.copia(P.F), t: 0 }; P.vx = P.vz = 0; d.v = 0; P.passi.metti(P.stato()); vivo.manda('pattini', { che: 'giu', x: d.x, z: d.z }) }
  sfila() { for (const l of this.lame ?? []) l.removeFromParent(); this.lame = null; this.vita.hockey?.esce() }
  get pattini() { return true }

  passo(m, dt) {
    const { P, S, L } = this, d = P.d, M = P.M; dt = Math.min(dt, 0.05); this.t += dt; P.t += dt; d.immune = Math.max(d.immune ?? 0, 0.6); d.derapata = d.sbando = d.giro = d.spazza = d.spigolo = d.raccolto = 0; d.corsa = undefined; d.fresca = d.affondo = 0; d.gelo = 0.9; d.aria = 0; d.vy = 0
    if (L.aperta(d.x, d.z)) { this.toglie(); P.vx = S.vx; P.vz = S.vz; L.tuffa(d, { v: S.v, da: 'piedi', giu: 0.6 }); return P.nuoto ? P.nuoto.passo(m, dt) : null }
    if (L.dentro(d.x, d.z) <= 0 && L.riva(d.x, d.z) > 0.7) { this.toglie(); P.G.A?.avviso?.('Pattini tolti: di qui si cammina', 'info', 1600); return null }
    const x0 = S.x = d.x, z0 = S.z = d.z
    if (d.caduta) { aTerra(d, dt); const k = Math.exp(-dt * 0.55); S.vx *= k; S.vz *= k; S.x += S.vx * dt; S.z += S.vz * dt; this.vita.ferma(S, x0, z0, 0.3); if (!d.caduta) { S.forza = 0; S.traverso = 0 } } else {
      const fermo = d.trattieni || d.scena || P.legato > 0; d.trattieni = false; P.legato = Math.max(0, (P.legato ?? 0) - dt); const c = fermo ? null : m?.passo ?? (m?.leva ? null : P.marcia.leggi(m, dt)); if (c?.gira) P.yaw += c.gira * 1.7 * dt
      const lx = c?.x ?? 0, ly = c?.y ?? 0, q = Math.min(1, Math.hypot(lx, ly)); this.comando = { x: lx, y: ly, q, verso: q > 0.05 ? P.yaw + Math.atan2(lx, ly) : null, salto: !!c?.salto }
      if (c?.salto) this.salto?.()
      const lento = M.lago.gelo.attivo ? M.lago.gelo.lento : 1; S.passo(dt, { verso: this.comando.verso, quanto: q, corri: !!c?.corri, frena: !!this.frena, tetto: 8.6 * lento, guarda: this.guarda ?? null })
      this.vita.scosta(S, dt); const colpo = this.vita.ferma(S, x0, z0, 0.22); if (colpo > 1.2) { vivo.manda('hockey', { che: 'sponda', x: S.x, z: S.z, forza: limita(colpo / 8, 0, 1), corpo: true }); M.urti?.scrolla?.('legno', limita(colpo / 9, 0.1, 0.7), S.x, S.z) } if (colpo > 6.6) { d.x = S.x; d.z = S.z; d.v = colpo; d.immune = 0; cadi(d, 'scontro', 0.6) }
      this.neve(dt)
    }
    this.metri += Math.hypot(S.x - x0, S.z - z0); d.x = S.x; d.z = S.z; d.rotta = S.rotta; d.v = S.v; d.y = L.quota(d.x, d.z, M.altezza(d.x, d.z)); d.piega = S.piega * 57.3; d.max = Math.max(d.max ?? 0, d.v); d.s = -d.z; d.ripido = 0; P.vx = S.vx; P.vz = S.vz; P.w = S.w; P.corpoY = d.y; P.suolo = P.duro = 'ghiaccio'; P.volo = 0; M.piste.vicina(d.x, d.z, d.dove); P.ultimo = Object.assign(P.ultimo ?? {}, { x: d.x, z: d.z, y: d.y }); P.guida(dt, this.comando ?? null); return null
  }
  /** Le lame di traverso grattano: polvere di ghiaccio bassa, nel verso in cui si andava, e i solchi restano. */
  tasto(c) { this.colpo?.(c) }
  neve(dt) {
    const { S, P } = this, sp = P.scena?.fxAp?.sp, y = this.L.livello + 0.025; if (S.spinto !== this.spinti) { this.spinti = S.spinto; vivo.manda('pattini', { che: 'spinta', x: S.x, z: S.z, forza: limita(0.3 + S.forza * 0.6, 0, 1), piede: S.spinto & 1 }) }
    if (S.gratta > 1.2) { if (!this.suona) vivo.manda('pattini', { che: 'frena', x: S.x, z: S.z, forza: limita(S.v / 8, 0.15, 1) }); this.suona = true } else if (S.gratta < 0.4) this.suona = false
    if (!sp) return; for (this.gratta += dt * S.gratta * S.v * 26; this.gratta >= 1; this.gratta--) { const i = Math.random() < 0.5 ? 0 : 1, p = this.era[i]; if (!p) continue; const k = caso(0.35, 1); sp.lancia(p.x + caso(-0.1, 0.1), y, p.z + caso(-0.1, 0.1), S.vx * k + caso(-0.6, 0.6), caso(0.4, 1.9) * Math.min(1, S.v / 4), S.vz * k + caso(-0.6, 0.6), Math.random() < 0.16 ? caso(0.05, 0.12) : caso(0.005, 0.014), Math.random() < 0.16 ? NUVOLA : GRANELLO, y) }
  }
  fotogramma(F, dt) {
    const { S, P } = this, O = (posaPattini(S, this.O), this.chino?.(this.O), this.O), cb = Math.cos(O.busto), sb = Math.sin(O.busto), cr = Math.cos(O.rolla), sr = Math.sin(O.rolla), sg = Math.sin(O.gira), cg = Math.cos(O.gira); F.fusi = null; F.libere = false
    F.a = [O.a[0], O.a[1] + 0.055, -O.a[2]]; F.su = [sr * cb, cr * cb, -sb]; F.fr = [sg, -sb * cg, -cb * cg]; const occhi = limita(giro(P.yaw - P.d.rotta) * 38, -52, 52); F.te = [limita(O.busto * 40 + (P.alza ?? 0) * 18, -20, 40), occhi * (P.scena?.libera ? 1 : 0) + 17 * Math.max(0, 1 - S.v / 0.6) * Math.sin(S.t * 0.53) * Math.sin(S.t * 0.19 + 1)] /* da fermi ci si guarda attorno */
    for (const i of [0, 1]) {
      const l = i ? 1 : -1, q = O.p[i]; E.set(-q.punta, -q.r, -q.rolla); const Q = this.fissi[i].setFromEuler(E); V.set(0, CAVIGLIA, TALLONE).applyQuaternion(Q); F.p[i] = [q.x + V.x, q.y + V.y, -q.z + V.z - TALLONE]
      V.set(0, 0, -1).applyQuaternion(Q); F.sc[i] = [V.x, V.y, V.z]; F.gi[i] = [Math.sin(q.r) + l * 0.12 + sr * 0.4, 0.15, -1]; F.m[i] = [O.m[i][0], O.m[i][1] + 0.055, -O.m[i][2]]; F.g[i] = [l * 0.32, -0.45, 0.9]
    }
    F.fissi = this.fissi; F.k = 1; F.sganci = [1, 1]; F.cadute = [0, 0]; F.nascosta = true; this.mano?.(F, dt)
    if (this.prima) { const w = 1 - liscio(0, 0.45, this.t); if (w <= 0) this.prima = null; else for (const k of ['m', 'g']) for (const i of [0, 1]) misto(F[k][i], this.prima[k][i], w) }
    P.M.lago.gelo.trema(F, 1 - liscio(0.2, 1.4, S.v), !this.mano, dt); return F
  }
  disegna(scena, dt) {
    const { P, S, L } = this, d = P.d, tu = scena.tu, F = P.F; P.scena = scena; tu.chi = d; tu.gruppo.rotation.order = 'XYZ'; const T = d.attrezzo === 'tavola' ? posaDi(scena).T : null; T?.metti(true); if (T) T.gruppo.visible = false; else scena.posaT?.T.metti(false); P.spoglia(tu, true); P.sottoPiede = null
    if (!this.lame || this.lame[0].parent !== tu.piedi[0]) { this.sfila(); this.lame = tu.piedi.map((p) => { const l = lamaPattino(); p.add(l); return l }) }
    this.fotogramma(F, dt); const p = { ...posaIdeale(0), rotta: 0, spigolo: 0, tempo: scena.t, vento: 0, braccia: BRACCIA, sparisce: [1, 1], tiene: this.mano && this.tiene ? () => this.tiene : undefined, mani: this.mano ? ['bastone', 'bastone'] : ['sciolta', 'sciolta'], scalzo: 1 }; d.vesti?.(p); p.sparisce = [1, 1]; let q = p
    if (d.caduta) { q = posaCaduta(p, d.caduta); if (q.caduto) { q.caduto.sganci = [1, 1]; q.caduto.cadute = [0, 0]; q.caduto.nascosta = true } } else q.caduto = F
    tu.applica(q); if (T) T.segui(P.sotto ??= { aperti: [1, 1], centro: new THREE.Vector3(0, -9, 0), q: new THREE.Quaternion(), z: [-0.27, 0.27], gira: [0, 0] })
    tu.colloca(d.x, d.z, PIATTO, d.rotta, L.dentro(d.x, d.z) > 0 ? L.livello + 0.004 : d.y); tu.gruppo.updateMatrixWorld(true); P.dopo?.(tu, dt)
    if (!d.caduta) this.solca(tu); else this.era[0] = this.era[1] = null
    const fx = scena.fxAp; fx.trAp?.azzera?.(); fx.solchi?.azzera?.(); fx.tr?.azzera?.(); fx.zolle?.aggiorna(dt, 0); fx.sp?.scorre?.(); fx.scrolla?.(dt, d, tu); P.inquadra(scena, dt)
  }
  /** Le lame a terra incidono: il segno passa esattamente dove sta la lama disegnata. */
  solca(tu) {
    for (const i of [0, 1]) { const q = this.O.p[i], l = this.lame[i]; if (q.y > 0.012) { this.era[i] = null; continue } l.getWorldPosition(V); this.era[i] = this.vita.solchi.lama(this.era[i], V, this.S.gratta * (this.S.v > 0.4 ? 1 : 0), this.S.rotta) }
  }
}
