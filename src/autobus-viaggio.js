// Il giocatore sull'autobus: si sale dalla porta davanti quando è alla fermata, si cammina nel corridoio, ci si siede, si prenota la fermata e si scende.
// Nasce in strade-vive.js. Si aggancia a `mondo.pedone` (a-piedi.js): finché si è a bordo passo e disegno del corpo li fa questo file, nelle coordinate
// dell'autobus (x a sinistra, y in su, z in avanti), e la matrice dell'autobus li porta nel mondo. Così a bordo si cammina davvero, anche in curva.
//   const V = new ViaggioAutobus(vive)      V.passo(dt)      V.c   l'autobus su cui si è, o null      V.stato  'sale' | 'piedi' | 'siede' | 'seduto' | 'alza' | 'scende'
import * as THREE from 'three'
import { posaIdeale, BRACCIA } from './sciatore.js'
import { posaDi } from './tavola-scena.js'
import { Passi, andatura, fotogramma, liscio, misto, aTerraPer, cadenza } from './posa-piedi.js'
import { avanzaScarponi, passoScarponi } from './passo-scarponi.js'
import { fotogrammaAuto } from './guida-auto.js'
import { fuoriDallaCabina } from './vetro-vivo.js'
import { MANIGLIE, PALI, pavimento, PIANO, PORTE } from './autobus-misure.js'
import { nascondiTesta } from './testa-nascosta.js'
import { sottoLePlafoniere } from './bordo-autobus.js'

const limita = (v, a, b) => Math.min(b, Math.max(a, v)), giro = (a) => Math.atan2(Math.sin(a), Math.cos(a)), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const DRITTO = { altezza: () => 0, n: V(0, 1, 0), normale: () => DRITTO.n }, M1 = new THREE.Matrix4(), M2 = new THREE.Matrix4(), S1 = V(), A = V(), B = V()
const CORRIDOIO = -0.03
/** Dove può stare il centro del corpo: la zona libera davanti, il corridoio, i due vani delle porte. */
const LIBERO = [[-0.84, -0.02, -0.36, 3.12], [-0.84, -0.34, 3.0, 3.72], [-0.06, 0.0, -3.42, 3.0]], VANI = PORTE.map(({ z, l }) => [-1.75, -0.8, z - l + 0.2, z + l - 0.2])
const dentro = (R, x, z) => R.some(([a, b, c, d]) => x >= a && x <= b && z >= c && z <= d)

/** Quanto un palo o una maniglia copre la vista di una camera in (x, z) che guarda verso (fx, fz): 0 = niente davanti. */
export const copre = (x, z, fx, fz) => { let v = 0; for (const L of [PALI, MANIGLIE]) for (const [px, pz] of L) { const s = (px - x) * fx + (pz - z) * fz, t = Math.abs((px - x) * fz - (pz - z) * fx); if (s > -0.05 && s < 1.1) v += (1.1 - s) * Math.max(0, 1 - t / (0.14 + 0.45 * s)) } return v }
/** Di quanto spostare di lato la camera da seduti, perché non finisca dietro una maniglia o un palo. */
function largo(C, fx, fz, l) { let m = 0, voto = Infinity; for (let i = -7; i <= 7; i++) { const q = i * 0.05, x = C[0] + q; if (Math.abs(x) > 0.8) continue; const v = copre(x - fx * l, C[2] - fz * l, fx, fz) + Math.abs(q) * 0.35; if (v < voto) { voto = v; m = q } } return m }

export class ViaggioAutobus {
  constructor(vive) { this.vive = vive; this.io = vive.io; vive.T.viaggio = this; this.c = null; this.stato = null; this.P = null; this.passi = new Passi(); this.F = fotogramma(); this.viaggi = 0 }
  get T() { return this.vive.T }
  /** Seduti, e quindi si può scegliere come guardare: da dietro (come alla guida) o coi propri occhi. La scelta è quella di vista-dentro.js. */
  get siede() { return !!this.c && this.stato === 'seduto' }
  get mezzo() { return this.vive.mezzi.bus }
  /** Una volta per ogni pedone: a bordo comandiamo noi, a terra resta tutto com'era. */
  aggancia(P) {
    this.P = P; const passo = P.passo.bind(P), disegna = P.disegna.bind(P), via = P.via.bind(P), monta = P.monta.bind(P), T = this.T, io = this
    P.passo = (m, dt) => (io.c ? io.cammina(m, dt) : passo(m, dt)); P.disegna = (sc, dt) => (io.c ? io.disegna(sc, dt) : disegna(sc, dt)); P.via = () => { io.lascia(); return via() }; P.monta = () => { io.lascia(); return monta() }; P.offri((x, z) => io.offre(x, z)); const vicino = P.vicino.bind(P); P.vicino = () => (io.c ? io.offre(P.d.x, P.d.z) || null : vicino()) // a bordo contano solo i posti e le porte: «Chiedi scusa» a un passeggero copriva «Scendi»
    if (T.autobusAgganciato) return; T.autobusAgganciato = true; const libero = T.libero.bind(T), occupata = T.occupata.bind(T) // chi è a bordo non è un pedone davanti al muso
    T.libero = (c, O) => libero(c, io.c ? O.filter((o, i) => i > 1) : O); T.occupata = (c, o) => { if (!io.c) return occupata(c, o); const v = T.vx, w = T.vz; T.vx = T.vz = 0; const r = occupata(c, o); T.vx = v; T.vz = w; return r }
  }
  passo(dt) {
    const P = this.io.M.pedone; if (P && P !== this.P) { this.lascia(); this.aggancia(P) } const c = this.c; if (!c) return
    if (!this.T.auto.includes(c)) return void this.giu(); if (!P.attivo) return void this.lascia()
    if (this.stato === 'sale' || this.stato === 'scende') { if (c.ferma) c.ferma.t = Math.min(c.ferma.t, 6); c.porte = true } // con te sul gradino non si parte
    if (c.via && c.v < 0.2 && !this.arrivo) { this.arrivo = true; c.porte = true; this.dice('CAPOLINEA') } if (this.arrivo) c.porte = true
    const qua = c.s + Math.max(7, c.v * c.v / 3.2 + 4); if (this.chiesta && !c.ferma && !c.fine && !c.dare && this.largo(c, qua)) { c.ferma = { s: qua, t: 0 }; this.chiesta = false; this.arriva = true } // ci si ferma dove le porte non danno su un muro
    if (this.arriva && c.porte) { this.arriva = false; this.dice(null) }
  }
  dice(t) { this.mezzo?.scrive?.(t) }
  suona(n) { const s = this.vive.A?.suono; if (s?.nota) { s.nota(n ? 1245 : 988, 0.22, 0.10); s.nota(n ? 988 : 784, 0.34, 0.09, 0.2) } }

  // ───────── Quello che si può fare qui
  offre(x, z) {
    const P = this.P, c = this.c ?? this.T.auto?.find((q) => q.bus && q.proprio); if (!c || !P?.attivo) return null
    if (!this.c) { if (!c.porte || c.v > 0.1 || P.nuoto || !this.mezzo?.g.visible) return null; const [a, b] = this.locale(c, x, z); if (a > -1.2 || a < -4 || b < -1 || b > 5.6) return null; const q = this.mondo(c, -1.6, PORTE[0].z); return { x: q[0], z: q[1], r: 5, prima: 1.2, nome: 'Sali sull’autobus', figura: 'freccia', fai: () => this.sali(c) } }
    const qui = { x, z, r: 9, prima: 99, figura: 'freccia' }, s = this.stato, muove = !c.porte && !this.chiesta && !this.arriva && !this.arrivo
    if (s === 'seduto') return { ...qui, nome: 'Alzati', fai: () => this.alzati() }; if (s !== 'piedi') return null
    const porta = this.porta(); if (porta && c.porte && c.v < 0.1) return { ...qui, nome: 'Scendi', fai: () => this.scendi(porta) }; const posto = this.posto()
    if (porta && muove) return { ...qui, figura: 'mano', nome: 'Prenota la fermata', fai: () => this.prenota() }; if (posto) return { ...qui, figura: 'persona', nome: 'Siediti', fai: () => this.siediti(posto) }
    return muove ? { ...qui, figura: 'mano', nome: 'Prenota la fermata', fai: () => this.prenota() } : null
  }
  locale(c, x, z) { const e = c.posa.m.elements, dx = x - e[12], dz = z - e[14]; return [dx * e[0] + dz * e[2], (dx * e[8] + dz * e[10]) / Math.hypot(e[8], e[10])] }
  mondo(c, x, z) { const e = c.posa.m.elements; return [e[12] + e[0] * x + e[8] * z, e[14] + e[2] * x + e[10] * z] }
  porta() { return PORTE.find((p) => this.x < -0.12 && Math.abs(this.z - p.z) < p.l + 0.35) ?? null }
  /** Il posto libero più comodo da qui: mai in una fila dove c'è già qualcuno, e dalla parte dove si guarda. */
  posto() {
    const L = this.vive.bordo.posti, tutti = this.mezzo?.posti ?? []; let meglio = null, voto = 1; const lato = Math.sin(this.occhi()) // verso x positivo = la sinistra dell'autobus
    for (const p of tutti) { const d = Math.abs(p.z + 0.2 - this.z), accanto = L.find((q) => q.z === p.z && q.x * p.x > 0); if (d > 0.62 || accanto?.chi) continue; const v = d - 0.3 * lato * Math.sign(p.x) - (p.corridoio ? 0 : 0.08); if (v < voto) { voto = v; meglio = p } } return meglio
  }
  /** Dove si guarda, nelle coordinate dell'autobus. */
  occhi() { return giro(this.P.yaw - this.volta) }
  prenota() { this.chiesta = true; this.dice('FERMATA PRENOTATA'); this.suona(1) }
  siediti(p) { this.stato = 'siede'; this.sedia = [p.x, p.y, p.z]; this.k = 0; this.tappe = [[CORRIDOIO, p.z + 0.34], [p.x, p.z + 0.34]]; this.mio = this.vive.bordo.posti.find((q) => q.z === p.z && q.x * p.x > 0); if (this.mio) this.mio.chi = this } // la fila è occupata: nessuno ti si siede addosso
  libera() { if (this.mio?.chi === this) this.mio.chi = null; this.mio = null }
  alzati() { this.stato = 'alza' }
  scendi(p) { this.stato = 'scende'; this.tappe = [[-0.62, p.z], [-1.05, p.z], [-1.85, p.z]] }
  sali(c) {
    const P = this.P, d = P.d; this.c = c; this.stato = 'sale'; [this.x, this.z] = this.locale(c, d.x, d.z); this.volta = this.gira0(c); this.r = giro(d.rotta - this.volta); this.vx = this.vz = this.w = this.manca = 0; this.arrivo = this.chiesta = this.arriva = false; this.t = 0; this.k = 0; this.tiene = [0, 0]; this.scossa = [0, 0]; this.v0 = 0; this.yy = null; this.viaggi++; this.attesa = 0
    const z = PORTE[0].z; this.tappe = this.z < z - 1 && this.x > -1.6 ? [[-1.95, this.z + 0.4]] : []; this.tappe.push([-1.75, z], [-1.04, z], [-0.62, z], [-0.42, 2.45]); this.passi.metti(this.stato_()); P.volo = P.vy = P.carico = 0; P.porta = null; this.suona(0)
  }
  /** La quota della terra. Mentre i pavimenti si preparano terreno() ridà la y che riceve: con null, in un paese sotto lo zero, ridava null e chi scendeva finiva in cielo. */
  terra(x, z) { const P = this.P, a = P.attesa; P.attesa = 0; const h = P.terreno(x, z, null); P.attesa = a; return h }
  /** Si può mettere piede in (x, z)? Niente muri, e la terra all'altezza della strada `y`. */
  libero(x, z, y) { const M = this.io.M; return Math.abs(this.terra(x, z) - y) < 0.45 && !M.paese.muro?.(x, z) && !M.paese.macchine?.urto?.(x, z) }
  /** Oltre il ciglio la terra resta più o meno alla quota della strada: dove sale o scende di molto c'è un muro o un parapetto (strade.js). */
  piano(x, z, y) { const h = this.io.M.altezza(x, z) - y; return h > -1.4 && h < 1.8 }
  /** Davanti alle due porte c'è posto, se l'autobus si ferma in `s`? */
  largo(c, s) {
    const a = this.T.su(c, s - 0.5), b = this.T.su(c, s + 0.5), l = Math.hypot(b.x - a.x, b.z - a.z); if (l < 0.3) return true; const fx = (b.x - a.x) / l, fz = (b.z - a.z) / l, X = (a.x + b.x) / 2, Z = (a.z + b.z) / 2, y = this.terra(X, Z)
    return [-4.3, 0, 4.3].every((q) => this.piano(X + fx * q - fz * 9.3, Z + fz * q + fx * 9.3, y)) && PORTE.every((p) => [-1.75, -2.35].every((q) => this.libero(X + fx * p.z + fz * q, Z + fz * p.z - fx * q, y)))
  }
  /** Fuori dal bordo, coi piedi per terra accanto alla porta. */
  giu() {
    const P = this.P, d = P.d, c = this.c, r = this.r + this.volta; let yaw = P.yaw; if (!c) return; const y = c.posa.m.elements[13], X = Math.min(this.x, -1.75); let [x, z] = this.mondo(c, X, this.z)
    const lato = this.piano(...this.mondo(c, -9.3, this.z), y); if (!lato || !this.libero(x, z, y)) for (const [a, b] of [...(lato ? [[-1.55, 0], ...[1, -1, 2, -2, 3, -3, 4.5, -4.5].map((q) => [-1.6, q])] : []), [0, 5.6 - this.z], [0, -5.8 - this.z], [2, 0], [2, 2], [2, -2]]) { const [u, v] = this.mondo(c, a, this.z + b); if (this.libero(u, v, y)) { x = u; z = v; break } } // contro un muro: il primo punto buono attorno all'autobus
    { const f = giro(yaw - this.volta), s = Math.sin(f); if (s < 0.2) yaw = this.volta + (Math.cos(f) > 0 ? 0.2 : Math.PI - 0.2) } // la camera sta alle spalle: guardando via dall'autobus ci finirebbe dentro, allora si guarda lungo la fiancata
    this.lascia(); P.ultimo = { x, z, y: this.terra(x, z) }; d.x = x; d.z = z; P.scendi(giro(r)); P.yaw = yaw; P.d.immune = 1.5
  }
  lascia() { if (!this.c) return; this.c = null; this.P.porta = null; this.libera(); this.stato = null; this.dice(null); this.occhio(this.sc, false); if (this.sc?.tu) this.sc.tu.interno = 0 }

  // ───────── Un passo, nelle coordinate dell'autobus
  gira0(c) { const e = c.posa.m.elements; return Math.atan2(-e[8], e[10]) }
  stato_() { return Object.assign(this.ora ??= {}, { x: this.x, z: this.z, rotta: this.r, vx: this.vx, vz: this.vz, v: Math.hypot(this.vx, this.vz), alza: 0, guardia: 0, w: this.w, manca: this.manca }) }
  suolo(x, z) { const p = pavimento(x, z); if (p !== null) return p; const [a, b] = this.mondo(this.c, x, z); return limita(this.terra(a, b) - this.c.posa.m.elements[13], -0.4, 0.4) }
  cammina(m, dt) {
    const P = this.P, d = P.d, c = this.c; dt = Math.min(dt, 0.05); this.t += dt; P.t += dt; d.immune = Math.max(d.immune ?? 0, 0.6); d.derapata = d.sbando = d.giro = d.piega = d.spazza = d.spigolo = d.raccolto = d.aria = d.vy = 0; d.corsa = undefined; d.fresca = d.affondo = d.gelo = 0; d.caduta = null; P.corto = Math.max(0, P.corto - dt / 8)
    const legato = d.trattieni || d.scena; d.trattieni = false; const L = legato ? null : m?.passo ?? (m?.leva ? null : P.marcia.leggi(m, dt)), volta = this.gira0(c), dv = giro(volta - this.volta); this.volta = volta; P.yaw += dv; if (L?.gira) P.yaw += L.gira * 1.9 * dt
    { const lat = limita(-dv / Math.max(dt, 1e-3) * c.v, -4, 4), acc = limita((c.v - this.v0) / Math.max(dt, 1e-3), -5, 5), k = 1 - Math.exp(-dt * 4); this.v0 = c.v; this.scossa[0] += (lat - this.scossa[0]) * k; this.scossa[1] += (acc - this.scossa[1]) * k } // la curva e la frenata si sentono
    const q = Math.min(1, Math.hypot(L?.x ?? 0, L?.y ?? 0)); let verso = this.occhi() + Math.atan2(L?.x ?? 0, L?.y ?? 0), tetto = 0, ferma = null
    if (this.stato === 'seduto') { if (q > 0.55 && (this.voglia = (this.voglia ?? 0) + dt) > 0.25) this.alzati(); else if (q <= 0.55) this.voglia = 0 }
    if (this.stato === 'alza') { this.k = Math.max(0, this.k - dt / 0.95); if (this.k <= 0) { this.stato = 'siede'; this.sedia = null; this.tappe = [[CORRIDOIO, this.z]]; this.libera() } }
    const T = this.tappe?.[0]; if (['sale', 'siede', 'scende'].includes(this.stato)) {
      if (T && this.stato !== 'scende' && this.attesa < 6 && this.gente(0.62)) { this.attesa += dt; tetto = 0 } else if (T) { const l = Math.hypot(T[0] - this.x, T[1] - this.z), ultima = this.tappe.length === 1; verso = Math.atan2(T[0] - this.x, this.z - T[1]); tetto = ultima || this.stato === 'siede' ? Math.min(1.15, l * 3 + 0.12) : 1.2; if (this.stato === 'siede' && Math.abs(this.z - T[1]) < 0.08) ferma = Math.PI; if (l < (ultima || this.stato === 'siede' ? 0.05 : 0.16)) { this.tappe.shift(); if (!this.tappe.length) tetto = 0 } }
      else if (this.stato === 'sale') this.stato = 'piedi'; else if (this.stato === 'scende') { this.giu(); return null }
      else if (this.sedia) { ferma = Math.PI; if (this.k > 0 || Math.abs(giro(Math.PI - this.r)) < 0.08 && this.passi.p.every((f) => f.giu && f.su < 0.01)) { this.r = Math.PI; this.vx = this.vz = 0; this.k = Math.min(1, this.k + dt / 1.05); if (this.k >= 1) { this.stato = 'seduto'; this.voglia = 0 } } } else this.stato = 'piedi'
    } else if (this.stato === 'piedi' && q > 0.05) tetto = (q < 0.72 ? 1.0 * q / 0.72 : L.corri ? 1.9 : 1.35)
    if (!this.k) {
      // prima ci si gira, poi si va; di fianco (nella fila dei sedili) si cammina senza girarsi
      const cerca = ferma ?? (tetto > 0.02 ? verso : null), e = cerca === null ? 0 : giro(cerca - this.r), prima = this.r, vuole = limita(e * 9, -5.2, 5.2); this.w += limita(vuole - this.w, -40 * dt, 40 * dt); if (cerca === null) this.w *= Math.exp(-dt * 14); this.r = giro(this.r + this.w * dt); this.manca = e; this.w = giro(this.r - prima) / dt
      if (ferma === null) tetto *= 1 - 0.9 * liscio(0.5, 1.8, Math.abs(e)); const k = 1 - Math.exp(-dt * 9); this.vx += (Math.sin(verso) * tetto - this.vx) * k; this.vz += (-Math.cos(verso) * tetto - this.vz) * k; if (!tetto && Math.hypot(this.vx, this.vz) < 0.04) this.vx = this.vz = 0
      const x0 = this.x, z0 = this.z; this.x += this.vx * dt; this.z += this.vz * dt; if (this.stato === 'piedi') this.muri(x0, z0, dt)
    } else this.vx = this.vz = this.w = this.manca = 0
    avanzaScarponi(this.finto(), dt, this.stato_(), (i, f, v) => P.suoni?.('passo', limita(0.16 + v * 0.1, 0, 0.5), d), cadenza, aTerraPer)
    if (this.stato === 'piedi' && this.x < -1.0 && c.porte && c.v < 0.1) { const p = PORTE.find((p) => Math.abs(this.z - p.z) < p.l); if (p) { this.stato = 'scende'; this.tappe = [[-1.85, p.z]] } } // chi cammina fuori dalla porta scende
    P.porta = this.offre(d.x, d.z) ? null : (this.niente ??= { x: 0, z: 0, rotta: 0, fine() {} }) // finché non c'è niente da fare il tasto tace: se no poserebbe gli sci sul pavimento
    const [x, z] = this.mondo(c, this.x, this.z), y = c.posa.m.elements[13] + this.suolo(this.x, this.z); Object.assign(d, { x, z, y, s: -z, v: 0, ripido: 0, rotta: giro(this.r + volta) }); P.vx = P.vz = P.w = 0; this.io.M.piste?.vicina(x, z, d.dove); P.ultimo = Object.assign(P.ultimo ?? {}, { x, z, y }); this.guida(dt); return null
  }
  /** Quello che ferma: sedili, fiancate, pali; la porta chiusa. Contro si scivola di lato. */
  muri(x0, z0, dt) {
    const aperta = this.c.porte && this.c.v < 0.1, R = aperta ? [...LIBERO, ...VANI] : LIBERO; if (!dentro(R, x0, z0)) { this.x = x0 + limita(CORRIDOIO - x0, -0.9 * dt, 0.9 * dt); this.z = z0; return } const x = this.x, z = this.z
    if (!dentro(R, x, z)) { if (dentro(R, x, z0)) this.z = z0; else if (dentro(R, x0, z)) this.x = x0; else { const verso = Math.sign(CORRIDOIO - x0) * Math.min(Math.abs(CORRIDOIO - x0), Math.abs(z - z0) * 1.2); /* verso il corridoio si entra di spalla */ this.x = x0 + verso; this.z = dentro(R, x0 + verso, z) ? z : z0; if (!dentro(R, this.x, this.z)) this.x = x0 } }
    for (const [a, b] of PALI) { const dx = this.x - a, dz = this.z - b, l = Math.hypot(dx, dz) || 1, m = a > 0 ? 0.13 : 0.21; if (l < m) { const X = a + dx / l * m, Z = b + dz / l * m; if (dentro(R, X, Z)) { this.x = X; this.z = Z } } }
    { const q = this.gente(0.42, true); if (q) { const m = (0.42 - q[2]) / (q[2] || 1) * Math.min(1, dt * 8), X = this.x - q[0] * m, Z = this.z - q[1] * m; if (dentro(R, X, Z)) { this.x = X; this.z = Z } } } // ci si fa da parte per chi passa
    this.vx = (this.x - x0) / dt; this.vz = (this.z - z0) / dt
  }
  /** Qualcuno in piedi a bordo entro r metri, davanti a dove si va; senza `tutti` chi è dietro non conta. */
  gente(r, tutti = false) {
    const B = this.vive.bordo, G = B?.G, T = this.tappe?.[0]; if (!G) return null; for (const p of B.dentro) { const f = p.m.bus?.f; if (!f || f === 'seduto' || f === 'siede') continue; const [x, z] = this.locale(this.c, p.corpo.x + G.ox, p.corpo.z + G.oz), dx = x - this.x, dz = z - this.z, l = Math.hypot(dx, dz); if (l < r && (tutti || T && dx * (T[0] - this.x) + dz * (T[1] - this.z) > 0)) return [dx, dz, l] } return null
  }
  finto() { const P = this.P, f = this.f ??= { d: {}, volo: 0, slitta: 0, guardia: 0, dentro: true, sulLegno: true }; f.passi = this.passi; f.d.attrezzo = P.d.attrezzo; return f }
  /** Lo sguardo lo giri tu; seduti non oltre le spalle. */
  guida() { const P = this.P, C = P.scena?.libera; if (C && (C.giro || C.su)) { P.yaw += C.giro; P.alza = limita(P.alza + C.su, -0.8, 0.6); C.giro = C.su = 0; P.quiete = 0 } if (this.k > 0.5) { const e = giro(this.occhi() - Math.PI); P.yaw += limita(e, -2.1, 2.1) - e } }

  // ───────── Disegno
  /** Il corpo in piedi o in cammino, coi piedi sul pavimento o sui gradini; poi, se serve, seduto. */
  corpo(dt) {
    const P = this.P, F = this.F, o = this.stato_(), Q = this.passi.p, su = (x, z) => this.suolo(x, z)
    for (const f of Q) { const qui = su(f.x, f.z), vai = f.giu ? qui : Math.max(qui, su(f.x + this.vx * 0.12, f.z + this.vz * 0.12)); f.base = f.base == null || Math.abs(f.base - vai) > 1 ? vai : f.giu ? f.base + (qui - f.base) * (1 - Math.exp(-dt * 40)) : Math.max(f.base + (vai - f.base) * (1 - Math.exp(-dt * 18)), qui - 0.02) }
    const h0 = Math.min(Q[0].base, Q[1].base), y = (su(this.x, this.z) + (Q[0].base + Q[1].base) / 2) / 2; this.yy = this.yy == null ? y : this.yy + (y - this.yy) * (1 - Math.exp(-dt * 12)); this.quota = Math.min(h0, this.yy)
    o.y = this.yy; o.quota = this.quota; o.t = P.t; o.gira = 0; o.spinta = 0; o.china = 0; o.prima = limita(this.manca * 0.3, -0.35, 0.35); o.testaS = P.alza * 22; o.testaG = limita(giro(this.occhi() - this.r) * 40, -55, 55) * (1 - liscio(0.8, 1.6, o.v)); o.suola = P.d.attrezzo === 'tavola' ? 0.13 : undefined
    const sotto = this.finto(); sotto.sottoPiede = (x, z) => Q[Math.hypot(Q[0].x - x, Q[0].z - z) < Math.hypot(Q[1].x - x, Q[1].z - z) ? 0 : 1].base; andatura(F, this.passi, o, sotto.sottoPiede); passoScarponi(F, sotto, o, aTerraPer(o.v))
    this.anca = this.anca == null || Math.abs(this.anca - F.a[1]) > 0.3 ? F.a[1] : this.anca + (F.a[1] - this.anca) * (1 - Math.exp(-dt * 14)); F.a[1] = Math.min(F.a[1], this.anca) // chi si ferma a metà passo si raddrizza piano, senza mai tirare le gambe
    const c = Math.cos(this.r), s = Math.sin(this.r), verso = (x, z) => [x * c + z * s, z * c - x * s] // dall'autobus al corpo
    { const w = (1 - this.k), n = this.c.v > 1 ? 0.010 * Math.sin(P.t * 2.3) + 0.006 * Math.sin(P.t * 5.1) : 0, [a, b] = verso(-this.scossa[0] * 0.030 + n, -this.scossa[1] * 0.030); F.su[0] += a * w; F.su[2] += b * w; F.a[0] += a * 0.25 * w; F.a[2] += b * 0.25 * w; const l = Math.hypot(...F.su); for (const i of [0, 1, 2]) F.su[i] /= l }
    this.reggi(F, o, verso, dt); if (this.k > 0) this.seduto(F); return F
  }
  /** Fermi in piedi ci si tiene: al palo più vicino, se no a una maniglia. La mano lascia quando si cammina. */
  reggi(F, o, verso, dt) {
    const fermo = this.stato === 'piedi' && o.v < 0.2; if (!fermo) this.presa = null
    else if (!this.presa && (this.sta = (this.sta ?? 0) + dt) > 0.35) { let m = null, voto = 0.74; for (const [L, y, peso] of [[PALI, 1.98, 0], [MANIGLIE, 2.155, 0.14]]) for (const [x, z] of L) { const [a, b] = verso(x - this.x, z - this.z), l = Math.hypot(a, b) + peso + (b > 0.22 ? 0.3 : 0); if (l < voto) { voto = l; m = { x, z, y, i: a > 0 ? 1 : 0, palo: !peso } } } this.presa = m } if (o.v > 0.2) this.sta = 0
    if (this.presa) this.ultima = this.presa; const G = this.ultima; for (const i of [0, 1]) this.tiene[i] = limita(this.tiene[i] + (this.presa?.i === i ? dt / 0.45 : -dt / 0.3), 0, 1); if (!G) return
    const i = G.i, k = liscio(0, 1, this.tiene[i]); if (k <= 0) return; const [a, b] = verso(G.x - this.x, G.z - this.z), l = i ? 1 : -1, spalla = [F.a[0] + l * 0.18, F.a[1] + 0.46, F.a[2]], p = [a, G.y - this.quota, b], v = p.map((q, j) => q - spalla[j]), n = Math.hypot(...v) || 1
    misto(F.m[i], p.map((q, j) => q - v[j] / n * 0.08), k); misto(F.g[i], [l * 0.75, -0.75, 0.15], k)
  }
  /** Seduti: bacino sul cuscino, schiena appoggiata, piedi sul pavimento, mani sulle cosce. */
  seduto(F) {
    const p = this.sedia ?? this.ultimaSedia; if (!p) return; this.ultimaSedia = p; const k = liscio(0, 1, this.k), bx = p[0], bz = p[2] - 0.045, y = p[1] + 0.105, zp = p[2] + 0.45, inerzia = this.scossa, sinistra = [1, -1]
    const b = { p: [bx, y, bz], psi: 0, lean: -13 - inerzia[1] * 1.3, fianco: -inerzia[0] * 1.2, stretto: 0, piedi: sinistra.map((s, i) => ({ p: [bx + s * 0.125, PIANO, zp - 0.05 * i], psi: s * 7, giu: 1, u: 0 })), mani: sinistra.map((s) => ({ p: [bx + s * 0.135, y + 0.125, bz + 0.36], k: 0, dove: null })), guarda: [bx, y + 0.7, bz + 4] }
    const C = fotogrammaAuto(b), sposta = (v) => [v[0] + this.x, v[1] - this.quota, v[2] + this.z] // fotogrammaAuto parla dall'origine dell'autobus, girata di mezzo giro: qui l'origine è ai tuoi piedi
    const f = Math.sin(Math.PI * k) * (this.stato === 'alza' ? 0.34 : 0.26) // ci si china in avanti per sedersi e per alzarsi
    misto(F.a, sposta(C.a), k); for (const n of ['su', 'fr']) misto(F[n], C[n], k); F.su[2] -= f; { const l = Math.hypot(...F.su); for (const i of [0, 1, 2]) F.su[i] /= l } for (const i of [0, 1]) { misto(F.p[i], sposta(C.p[i]), liscio(0, 0.5, k)); misto(F.m[i], sposta(C.m[i]), k); misto(F.g[i], [i ? 0.8 : -0.8, -0.6, 0.35], k); misto(F.sc[i], C.sc[i], k); misto(F.gi[i], [i ? 0.12 : -0.12, 0.6, -1], k); if (F.fissi) F.fissi[i].slerp(C.fissi[i], k) }
    const g = limita(-giro(this.occhi() - Math.PI) * 57.3 * -0.75, -62, 62); F.te = [F.te[0] * (1 - k) + (12 + this.P.alza * 25) * k, F.te[1] * (1 - k) + g * k]
  }
  disegna(sc, dt) {
    const P = this.P, d = P.d, tu = sc.tu, W = M1.copy(this.mezzo.g.matrix); this.sc = sc; P.scena = sc; tu.chi = d; tu.gruppo.rotation.order = 'XYZ'; const T = d.attrezzo === 'tavola' ? posaDi(sc).T : null; T?.metti(true); if (T) T.gruppo.visible = false; else sc.posaT?.T.metti(false); P.spoglia(tu, true); P.sottoPiede = null
    const F = this.corpo(dt), pugno = this.presa && this.tiene[this.presa.i] > 0.55, p = { ...posaIdeale(0), rotta: 0, spigolo: 0, tempo: sc.t, vento: 0, braccia: BRACCIA, sparisce: [1, 1], mani: [0, 1].map((i) => (pugno && this.presa.i === i ? 'pugno' : 'sciolta')), scalzo: 1 }; F.fusi = null; F.libere = false; d.vesti?.(p); p.sparisce = [1, 1]; p.caduto = F; sc.gesto?.via(); tu.interno = sottoLePlafoniere(this.x); tu.applica(p); sc.gesto?.segui(tu)
    tu.colloca(this.x, this.z, DRITTO, this.r, this.quota); tu.gruppo.updateMatrix(); M2.multiplyMatrices(W, tu.gruppo.matrix).decompose(tu.gruppo.position, tu.gruppo.quaternion, S1); tu.gruppo.updateMatrixWorld(true); tu.gruppo.visible = true; if (T) T.segui(P.sotto ??= { aperti: [1, 1], centro: V(0, -9, 0), q: new THREE.Quaternion(), z: [-0.27, 0.27], gira: [0, 0] })
    P.corpoY = tu.gruppo.position.y; const fx = sc.fxAp; if (fx) { fx.trAp?.azzera?.(); fx.solchi?.azzera?.(); fx.tr?.azzera?.(); fx.zolle?.aggiorna(dt, 0); fx.sp?.scorre?.() } this.inquadra(sc, dt, W)
  }
  /** Da dentro: la testa sparisce, la camera vede da vicino e i fiocchi restano fuori dai vetri. */
  occhio(sc, si, testa = false) {
    if (!sc) return; if (si !== !!this.dentro) { this.dentro = si; if (si) { this.vicino = sc.c.near; sc.c.near = 0.05; fuoriDallaCabina(sc) } else { sc.c.near = this.vicino; this.v1 = 0; sc.salta = true } sc.c.updateProjectionMatrix() } fuoriDallaCabina.metri.value = si ? 2.2 : 0
    const via = si && testa; if (via === !!this.senza) return; this.senza = via; const tu = sc.tu, D = tu.viso?.teste?.[1], t = tu.atleta?.taglio; nascondiTesta(tu, via ? sc.c : null); if (D) D.visible = !via; if (t) { if (via) { this.collo = t.value; t.value = 9 } else t.value = this.collo }
  }
  /** In piedi la camera sta alle spalle, dentro l'autobus; seduti si guarda coi propri occhi. */
  inquadra(sc, dt, W) {
    const P = this.P, d = P.d, a = this.occhi(), e = limita(-0.10 + P.alza, -0.85, 0.6), ce = Math.cos(e), f = [Math.sin(a) * ce, Math.sin(e), -Math.cos(a) * ce], fuori = this.x < -1.05, giu = liscio(0.35, 0.95, this.k); this.miei = this.miei == null || this.k <= 0 ? +!!this.scelta?.vuole : this.miei + limita(+!!this.scelta?.vuole - this.miei, -dt / 0.35, dt / 0.35); const da = giu * liscio(0, 1, this.miei), dietro = giu - da
    // in piedi: il punto sopra la spalla, e quanto ci si può allontanare senza bucare lamiera, tetto e sedili
    const alto = (this.yy ?? PIANO) + 1.50 - 0.10 * dietro, C = [limita(this.x * (1 - 0.45 * dietro) + 0.2 * Math.cos(a) * (1 - dietro), // seduti ci si sposta verso il corridoio: sopra gli schienali, non dentro il finestrino
      Math.min(-0.8, this.x), 0.8), alto, this.z + 0.2 * Math.sin(a)]; if (dietro > 0) { const v = largo(C, Math.sin(a), -Math.cos(a), this.l ?? 1.4); this.scosta = this.scosta == null ? v : this.scosta + (v - this.scosta) * (1 - Math.exp(-dt * 4)); C[0] += this.scosta * dietro } else this.scosta = null; let l = 0.25; const D = this.x < -0.5 ? 2.6 : 1.7, aperte = this.c.porte; for (let q = 0.25; q <= D; q += 0.05) { const x = C[0] - f[0] * q, y = C[1] - f[1] * q, z = C[2] - f[2] * q; if (x < -1.34 ? y < 0.6 : x < -0.98 ? !aperte || y > 2.28 || y < 0.7 || !PORTE.some((p) => Math.abs(z - p.z) < p.l - 0.1) : x > 0.98 || y > 2.60 || y < (x < -0.5 && aperte ? 1.2 : 1.75) || z < -3.95 || z > 3.45 + (x < -0.5 ? 0.4 : 0) || (z > 2.5 && x > 0.05)) break; l = q } // la porta aperta lascia passare anche la camera
    this.l = this.l == null || l < this.l ? l : this.l + (l - this.l) * (1 - Math.exp(-dt * 4)); const pos = A.set(C[0] - f[0] * this.l, C[1] - f[1] * this.l, C[2] - f[2] * this.l)
    const k = Math.max(da, 1 - liscio(0.5, 0.95, this.l)) // contro una parete la camera finirebbe nella spalla: si guarda coi propri occhi
    if (k > 0) { M2.copy(W).invert(); const o = sc.tu.testa.getWorldPosition(B).applyMatrix4(M2), O = this.vista ??= o.clone(); O.lerp(o, 1 - Math.exp(-dt * 14)); const av = 0.05 + 0.13 * (1 - da); pos.lerp(B.set(O.x + Math.sin(a) * av, O.y + 0.03 - 0.12 * (1 - da), O.z - Math.cos(a) * av), k) } else this.vista = null
    const testa = k > 0.55 || this.l < 0.55; pos.y += 0.0012 * Math.min(1, this.c.v / 4) * Math.sin(sc.t * 47); const mira = B.set(pos.x + f[0] * 4, pos.y + f[1] * 4, pos.z + f[2] * 4).applyMatrix4(W).clone(); pos.applyMatrix4(W); const p = pos.clone()
    this.occhio(sc, !fuori || k > 0, testa); sc.yaw = P.yaw; d.regia?.(p, mira); sc.fissa = !!d.ripresa?.(p, mira); const era = sc.campo; sc.campo = era + 14; sc.allarga(dt, 0); sc.campo = era; sc.salta = !this.eraFuori || !fuori; this.eraFuori = fuori; sc.inquadra(p, mira, dt, 18, 0)
  }
}
