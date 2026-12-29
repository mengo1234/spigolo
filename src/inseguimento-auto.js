// L'inseguimento in macchina: se guidi un'auto rubata e i carabinieri lo sanno, arriva una pattuglia vera, con la stessa fisica della tua, sullo stesso ghiaccio.
// Si vince guidando meglio (la si perde di vista) o nascondendosi: fermi, a luci spente, lontano dalla strada o nel bosco. Può finire senza arresto.
// Chi decide quanto ti cercano resta inseguimento.js (Caccia); le figure degli agenti restano di carabinieri.js. Qui ci sono solo le auto. Non sperona mai e davanti alla gente si ferma.
import * as THREE from 'three'
import { Auto } from './fisica-auto.js'
import { davanti, Pilota, Rete } from './pilota.js'
import { ostacoli } from './riparte-auto.js'
import { sequenza } from './equipaggiamento-mezzi.js'
const limita = (v, a, b) => Math.min(b, Math.max(a, v)), AV = new THREE.Vector3(), SIN = new THREE.Vector3(), SU = new THREE.Vector3()
export const REGOLE = { parte: 3.5, nasce: [105, 200], vede: 95, buio: 34, ferme: 13, fermo: 2.4, via: 210 }
/** La matrice di un'auto dalla sua fisica, come in portiere-auto.js. */
export function matrice(f, m4) { const r = Math.PI - f.rotta, s = Math.sin(r), c = Math.cos(r), px = Math.atan(f.pende[1]); AV.set(s * Math.cos(f.becco), Math.sin(f.becco), c * Math.cos(f.becco)); SIN.set(c * Math.cos(px), -Math.sin(px), -s * Math.cos(px)); SIN.addScaledVector(AV, -SIN.dot(AV)).normalize(); SU.crossVectors(AV, SIN); return m4.makeBasis(SIN, SU, AV).setPosition(f.x, f.y - (f.sotto ?? 0), f.z) }

export class InseguimentoAuto {
  /** privata: { k, tinta }: non i carabinieri ma qualcun altro (strade-missioni.js). Niente sirena, niente agenti: se ti chiude fermo per un po', `presa` arriva a 1. */
  constructor(io, caso = Math.random, privata = null) { this.io = io; this.caso = caso; this.privata = privata; this.lista = []; this.t = 0; this.attesa = 0; this.finiti = { seminati: 0, fermati: 0 }; if (privata) return; const T = io.M.paese.traffico, era = T.prudenza, dopo = T.dopo; T.prudenza = (c) => (era?.(c) ?? 1) * (this.lista.some((v) => v.fa !== 'via' && Math.hypot(v.f.x - c.x, v.f.z - c.z) < 38) ? 0.35 : 1); T.dopo = (t) => { dopo?.(t); this.luci(t) } } // con la sirena dietro si rallenta e si lascia passare
  get T() { return this.io.M.paese.traffico }
  get rete() { const T = this.T.tratti; if (this.reteDi !== T) { this.reteDi = T; this.r = new Rete(T) } return this.r }
  get attivo() { return this.lista.some((v) => v.fa !== 'via') }
  comincia() { this.finta = null; this.cerca = true; this.seminato = false; this.presa = 0; this.attesa = 0; this.detto = true }
  smetti() { this.cerca = false; this.presa = 0 }
  /** La caccia di chi non è un carabiniere: la vista di inseguimento.js, conti suoi. */
  sua(C0, d, dt) { const C = this.finta ??= Object.assign(Object.create(C0), { stelle: 1, stato: 'insegue', ultimo: { x: d.x, z: d.z }, unita: [], presa: 0, perso: 0, attesa: 0, raggio: 26 }); C.stelle = this.cerca ? 1 : 0; if (this.cerca && (this.incontro || this.caccia_ > 55) && (C.perso += dt) > 15) { this.cerca = false; this.seminato = true; C.stelle = 0; this.presa = 0 } return C }
  passo(dt, d, S, A) {
    const io = this.io, forza = S.R?.extra?.azione?.carabinieri, C = this.privata ? forza && this.sua(forza.caccia, d, dt) : forza?.caccia; this.t += dt; this.A = A; this.lista = this.lista.filter((v) => this.T.auto.includes(v.c)); if (!C) return
    const q = io.G.q, guida = !!q?.auto && io.G.fase === 'guida', cerca = C.stelle > 0 && C.stato !== 'arresto' && !!C.ultimo
    if (guida && cerca) { this.dietro = true; C.attesa = Math.max(C.attesa, 2.5); if (!this.lista.some((v) => v.fa !== 'via') || this.lista.length < 2 && this.t - this.nata > 14 && (C.stelle >= 3 || !this.incontro)) { if ((this.attesa += dt) > REGOLE.parte && this.nasce(d, C, this.lista.some((v) => v.fa !== 'via') ? -1 : 1)) { this.attesa = 0; this.nata = this.t; if (!this.detto) { this.detto = true; A?.avviso?.('Una pattuglia ti cerca: seminala, o nasconditi a luci spente', 'occhio', 4200) } } } } // chi ti cerca in auto non arriva sugli sci
    let vista = false; for (const v of this.lista) { v.vede = cerca && v.fa !== 'via' && this.vede(v, d, q, C); vista ||= v.vede }
    if (vista) { C.ultimo = { x: d.x, z: d.z, r: d.rotta, v: d.v }; C.perso = 0; C.raggio = 26; this.persa = 0 } else if (cerca && this.attivo) { this.persa = (this.persa ?? 0) + dt; if (guida && !q.luci && d.v < 0.6 && !io.asfalto(d.x, d.z)) C.perso += dt * 1.2 } // rintanati: smettono prima
    if (vista) this.incontro = true; else if (guida && cerca) { // la targa gira per radio: finché non ti trovano la prima volta non si arrendono; poi, persa di vista, ci mettono un po' più che a piedi
      this.caccia_ = (this.caccia_ ?? 0) + dt; if (!this.incontro && this.caccia_ < 55) { C.perso = Math.min(C.perso, 3); if ((this.radio = (this.radio ?? 0) - dt) < 0 && (q.luci || d.v > 3)) { this.radio = 6; C.ultimo = { x: d.x, z: d.z, r: d.rotta, v: d.v } } } else if (q.luci || d.v > 3) C.perso = Math.max(0, C.perso - dt * 0.55) }
    if (vista !== this.eraVista) { if (vista && this.eraVista === false && this.persa !== undefined) A?.avviso?.(this.privata ? 'Ti ha visto' : 'Ti hanno visto', 'male', 1500); else if (!vista && this.eraVista) A?.avviso?.(this.privata ? 'Non ti vede più' : 'Non ti vedono più', 'info', 1800); this.eraVista = vista }
    for (const v of this.lista) { if (!cerca && v.fa !== 'via') { v.fa = 'via'; v.via = null } if (v.fa === 'via') this.torna(v, dt, d); else this.guida(v, dt, d, q, C, forza, guida); this.scrivi(v) }
    if (!cerca && this.dietro) { this.dietro = this.detto = this.incontro = false; this.caccia_ = 0; this.eraVista = undefined; if (C.stato === 'arresto') this.finiti.fermati++; else this.finiti.seminati++ }
    if (this.privata) { const v = this.lista.find((v) => v.fa !== 'via'), l = v ? Math.hypot(v.f.x - d.x, v.f.z - d.z) : 99; this.presa = this.cerca ? limita((this.presa ?? 0) + (l < 13 && d.v < 1.2 ? dt / 7 : -dt / 3), 0, 1) : 0; return }
    if (guida && C.presa > 0.9 && C.stato !== 'arresto') { C.presa = 0.9; this.giu(q, dt) } else if (!guida) this.scende = 0; this.sirena(dt, d)
  }
  /** Agenti alla portiera: si scende con le proprie gambe, poi vale quello che succede a piedi. */
  giu(q, dt) { const io = this.io; if (!this.scende) { this.A?.avviso?.('«Scenda dall’auto, mani bene in vista»', 'male', 2600); if (Math.abs(q.f.v) < 1) io.scendi() } this.scende = (this.scende ?? 0) + dt; if (this.scende > 4) this.caccia?.arresta?.('preso') }
  /** dietro: 1 alle spalle; −1 davanti, a tagliare la strada (la seconda, se la prima non ti ha ancora trovato). */
  nasce(d, C, dietro = 1) {
    const W = this.rete, a = W.presso(d.x, d.z), fx = Math.sin(d.rotta), fz = -Math.cos(d.rotta), [min, max] = REGOLE.nasce, L = []; W.tratti.forEach((t, i) => { if (t.P.length > 20) for (let k = 6; k < t.P.length - 6; k += 9) { const p = t.P[k], l = Math.hypot(p[0] - d.x, p[2] - d.z); if (l > min && l < max && !this.T.auto.some((c) => Math.hypot(c.x - p[0], c.z - p[2]) < 11)) L.push([dietro * (-(p[0] - d.x) * fx - (p[2] - d.z) * fz) / l + 0.5 * this.caso(), i, k]) } }); L.sort((x, y) => y[0] - x[0])
    for (const [, i, k] of L.slice(0, 5)) {
      const m = W.cammino({ i, k }, a); if (!m || m.m > 420 || m.P.length < 12) continue; const K = this.io.M.paese.macchine, p = m.P[0], q = m.P[8], X = this.privata, k4 = X?.k ?? 4, posa = K.nuova(300 + this.lista.length, X ?? { k: 4, banda: true, tinta: 0x142c58 }), f = new Auto(this.io.T, K.modelli[k4]).metti(p[0], p[2], Math.atan2(q[0] - p[0], p[2] - q[2]), 9)
      const c = { i, k, verso: 1, F: [], s: 0, v: 9, x: p[0], y: p[1], z: p[2], fx: 0, fz: 1, mezza: K.modelli[k4].lungo / 2, posa, servizio: X ? undefined : 'pattuglia', pilota: true, seme: 300 + this.lista.length, giro: 0, sterzo: 0, fermo: 0, brio: 1 }, v = { f, c, q: { f, c, m: K.modelli[k4], M: { X: 0.95 }, vita: 1, T: { di: 'auto' }, auto: true }, P: new Pilota(f, { mano: 1.2, bravura: 0.92 }), fa: 'insegue', t: 0, ogni: 0, occhio: 0, davanti: 99, ferma: 0 }
      v.P.segui(m.P); this.scrivi(v); this.T.auto.push(c); this.lista.push(v); return v
    } return null
  }
  vede(v, d, q, C) {
    const l = Math.hypot(v.f.x - d.x, v.f.z - d.z), buia = q?.auto && !q.luci && Math.abs(q.f.v) < 0.8; if (l > (buia ? REGOLE.buio : REGOLE.vede)) return false; if (buia && l > 9 && !this.io.asfalto(d.x, d.z) && C.T.coperto(d.x, d.z) > 0.3) return false
    if ((v.guardo = (v.guardo ?? 0) - 1) > 0) return v.vede; v.guardo = 8; const u = (this.u ??= { tipo: 'sci' }), n = l || 1; u.x = d.x + (v.f.x - d.x) / n * Math.min(l, 84); u.z = d.z + (v.f.z - d.z) / n * Math.min(l, 84); return C.vista(u, { x: d.x, z: d.z, nascosto: null })
  }
  /** Da che parte passare: la sua corsia, poi le altre; dove c'è gente mai. */
  corsia(v, O, dt) {
    const P = v.P, t = this.T.tratti[this.rete.presso(v.f.x, v.f.z).i], max = Math.max(0.3, (t?.m ?? 3.5) - 1.1), era = P.mano; let meglio = era, libero = -1
    for (const m of [era, 1.2, -1.6, 0, 2.4, -2.6]) { if (Math.abs(m) > max && m !== era) continue; P.mano = limita(m, -max, max); const l = davanti(P, O) - Math.abs(m - era) * 1.5 - (m < 0 ? 2 : 0); if (l > libero + 3) { libero = l; meglio = P.mano } if (l > 60) break } P.mano = era; v.mano = meglio; v.davanti = davanti(P, O); void dt
  }
  guida(v, dt, d, q, C, forza, guida) {
    const f = v.f, P = v.P, l = Math.hypot(f.x - d.x, f.z - d.z), x0 = f.x, z0 = f.z; this.caccia = C; v.t += dt; const T = C.ultimo, viva = v.vede || l < 12, a = viva ? d : T
    if (v.fuori) { // gli agenti sono scesi: l'auto aspetta; se scappi risalgono, e intanto prendi vantaggio
      P.passo(dt, { v: 0 }); v.fuori += dt; if (l > 30 || d.v > 5 && guida && v.fuori > 1) { for (const u of v.agenti ?? []) u.finito = true; if (v.agenti) { C.unita = C.unita.filter((u) => !v.agenti.includes(u)); v.agenti = null } if ((v.risale = (v.risale ?? 0) + dt) > 3.2) { v.fuori = v.risale = 0; v.ferma = 0; v.ogni = 0 } } return
    }
    if ((v.ogni -= dt) < 0) { v.ogni = viva ? 0.9 : 2.2; const W = this.rete, da = W.presso(f.x, f.z), al = W.presso(a.x, a.z); if (!viva && Math.hypot(f.x - T.x, f.z - T.z) < 24 || v.giro && P.resta > 10 && !viva) { if (!v.giro || P.resta < 12) { const L = W.tratti.flatMap((t, i) => [6, t.P.length - 7].filter((k) => k > 0 && Math.hypot(t.P[k][0] - T.x, t.P[k][2] - T.z) < 260).map((k) => ({ i, k }))), k = L[Math.floor(this.caso() * L.length)], m = k && W.cammino(da, k); if (m) { P.segui(m.P); v.giro = true } } } else { v.giro = false; const m = W.cammino(da, al); if (m) { P.segui(m.P); v.lungo = m.m } } v.sulla = al.d }
    if ((v.occhio -= dt) < 0) { v.occhio = 0.12; this.O = ostacoli(this.io, v.q, true).filter((o) => !o.tu || !guida); this.corsia(v, this.O, dt) } else v.davanti = Math.max(0, v.davanti - Math.abs(f.v) * dt); P.mano += limita(v.mano - P.mano, -3 * dt, 3 * dt)
    let vel = 11, meta = null; const via = v.lungo ?? l; if (viva) vel = via > 60 ? 21 : via > 22 ? d.v + 5.5 : l > REGOLE.ferme ? d.v + 1.8 : Math.max(Math.min(d.v, l * 0.9), Math.min(4, (l - 7) * 0.7)); else if (!v.giro) vel = 17
    if (viva && l < 32 && v.sulla < 9) { const s = Math.sin(d.rotta), c = -Math.cos(d.rotta), lato = (f.x - d.x) * s + (f.z - d.z) * c > 0 ? 1 : -1; meta = l < 11 && d.v > 2 ? null : [d.x + s * 7.2 * lato, d.z + c * 7.2 * lato]; if (l < 8.2 || Math.hypot(f.x - meta?.[0], f.z - meta?.[1]) < 2.2) vel = d.v < 1.5 ? 0 : Math.min(vel, d.v) } // si accosta dietro, a due passi: mai addosso
    if (viva && l < 5.4) vel = 0; if (viva && l < 45) { const s = Math.sin(f.rotta), c = -Math.cos(f.rotta), av = ((d.x - f.x) * s + (d.z - f.z) * c) / (l || 1), incontro = d.v * -(Math.sin(d.rotta) * s - Math.cos(d.rotta) * c); if (av > 0.6 && incontro > 0.5) vel = Math.min(vel, Math.sqrt(Math.max(0, l - 11 - incontro * 1.4) * 2.2)) } // muso contro muso: si ferma prima e ti sbarra la strada, non ti viene addosso
    const fuori = v.sulla > 12 && P.resta < 9; if (fuori && viva) vel = 0
    P.passo(dt, { v: vel, liberi: v.davanti, meta }); if (vel < 0.5 || v.davanti < 3) P.fermo = 0
    this.urta(v, x0, z0, dt); if (guida) this.tocca(v, q); f.eventi.length = 0; const vero = Math.hypot(f.vx, f.vz); v.ferma = vero < 0.7 && (viva && d.v < 1.2 && l < REGOLE.ferme || fuori && viva && l < 60) ? v.ferma + dt : 0
    if (v.ferma > REGOLE.fermo && !v.fuori && !this.privata) this.scendono(v, d, C, forza, l)
  }
  /** Le due lamiere non si passano mai attraverso: tre cerchi per auto, e chi insegue è quello che si sposta e si ferma. */
  tocca(v, q) {
    const f = v.f, g = q.f, R = 1.95, P = (o, L, k) => [o.x + Math.sin(o.rotta) * k * (L / 2 - 0.95), o.z - Math.cos(o.rotta) * k * (L / 2 - 0.95)], Lv = v.q.m.lungo, Lg = q.m?.lungo ?? 4.4; if (Math.hypot(f.x - g.x, f.z - g.z) > (Lv + Lg) / 2 + 0.5) return
    for (let giro = 0; giro < 3; giro++) { let max = 0, nx = 0, nz = 0; for (const a of [1, 0, -1]) for (const b of [1, 0, -1]) { const A = P(f, Lv, a), B = P(g, Lg, b), x = A[0] - B[0], z = A[1] - B[1], l = Math.hypot(x, z) || 0.01; if (R - l > max) { max = R - l; nx = x / l; nz = z / l } } if (max < 0.005) break; f.x += nx * max; f.z += nz * max; const k = f.vx * nx + f.vz * nz; if (k < 0) { f.vx -= nx * k; f.vz -= nz * k } v.toccata = (v.toccata ?? 0) + 1 }
  }
  /** Muri, pali e cose, come per la tua. Sta anche nella lista del traffico: mentre si prova va tolta di lì, se no sbatte contro sé stessa e non parte. */
  urta(v, x0, z0, dt) { const c = v.c, m = c.mezza; c.mezza = -9; try { this.io.G.urti?.passo?.(v.q, x0, z0, dt, false) } finally { c.mezza = m } }
  /** Due agenti giù dalle portiere: da qui in poi sono quelli di sempre. */
  scendono(v, d, C, forza, l) {
    const f = v.f, s = Math.sin(f.rotta), c = Math.cos(f.rotta); v.fuori = 0.01; v.agenti = [1, -1].map((k) => { const u = { tipo: 'sci', x: f.x + c * 1.5 * k + s * 0.4, z: f.z + s * 1.5 * k - c * 0.4, v: 0, yaw: Math.atan2(d.x - f.x, d.z - f.z), t: 0, fase: this.caso() * 6.28, indole: 1, fiato: 40, attesa: 2, n: (C.contati = (C.contati ?? 0) + 1), vede: true, curva: 0, senzaPistola: true }; C.unita.push(u); C.manda('arriva', { u }); return u }); forza?.suoni?.fischietto?.(); if (l < 40) this.A?.avviso?.('«Carabinieri! Spenga il motore!»', 'male', 2400)
  }
  /** Finita: sirena spenta, se ne va piano per la sua strada. */
  torna(v, dt, d) {
    const f = v.f, x0 = f.x, z0 = f.z, W = this.rete; v.agenti = null; if (!v.via || v.P.resta < 8) { const da = W.presso(f.x, f.z); let m = null, w = -1; W.tratti.forEach((t, i) => { if (t.viva !== false) for (const k of [6, t.P.length - 7]) if (t.P[k]) { const l = Math.hypot(t.P[k][0] - d.x, t.P[k][2] - d.z); if (l > w && l < 500) { const r = W.cammino(da, { i, k }); if (r && r.P.length > 10) { w = l; m = r } } } }); v.via = m?.P ?? W.tratti[da.i].P; v.P.segui(v.via); v.P.mano = 1.6 }
    if ((v.occhio -= dt) < 0) { v.occhio = 0.2; v.davanti = davanti(v.P, ostacoli(this.io, v.q)) } v.P.passo(dt, { v: 9, liberi: v.davanti }); if (v.davanti < 3) v.P.fermo = 0; this.urta(v, x0, z0, dt); f.eventi.length = 0; if (Math.hypot(f.x - d.x, f.z - d.z) > REGOLE.via) { const i = this.T.auto.indexOf(v.c); if (i >= 0) this.T.auto.splice(i, 1) }
  }
  scrivi(v) { const f = v.f, c = v.c; matrice(f, c.posa.m); Object.assign(c, { x: f.x, y: f.y, z: f.z, fx: Math.sin(f.rotta), fz: -Math.cos(f.rotta), v: Math.abs(f.v) }); c.posa.x = f.x; c.posa.z = f.z; c.posa.moto[0] = f.giro[0]; c.posa.moto[1] = -f.sterzo; c.posa.moto[2] = 1; c.posa.moto[3] = f.frena_ ? 1 : 0 }
  luci(t) { for (const v of this.lista) { const g = this.T.accessori?.get(v.c); if (!g) continue; const n = v.fa === 'via' ? 0 : sequenza(t * 1.1 + v.c.seme * 0.13); for (const [k, w] of [['sx', -1], ['dx', 1]]) { const o = g.getObjectByName(k); if (o) o.visible = n === w } g.matrix.copy(v.c.posa.m); g.matrixWorldNeedsUpdate = true } }
  /** Bitonale, più piano se è lontana. */
  sirena(dt, d) { if ((this.nota = (this.nota ?? 0) - dt) > 0) return; this.nota = 0.52; let m = 1e9; for (const v of this.lista) if (v.fa !== 'via') m = Math.min(m, Math.hypot(v.f.x - d.x, v.f.z - d.z)); const g = 0.085 / (1 + (m / 42) ** 2); if (g < 0.004) return; this.su = !this.su; this.A?.suono?.nota?.(this.su ? 660 : 495, 0.5, g) }
}
