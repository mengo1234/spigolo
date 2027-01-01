// A piedi, senza sci: si cammina, si corre, si salta il minimo, si affonda nella fresca e si scivola sul duro. La camera sta dietro le spalle e la giri tu.
// Il corpo resta `S.d`: x, z, y, v, rotta li aggiorna questo file, così cartina, guida, armi e gente non sanno che gli sci non ci sono.
//
// `mondo.pedone` è l'aggancio per tutti: { attivo, x, z, y, v, rotta }. In più `pedone.offri(f)`: f(x, z) dice se lì c'è qualcosa da prendere o da
// montare — { x, z, r, nome, figura, fai() } o null — e il tasto degli attacchi lo fa (sci-lasciati.js per gli sci, chi fa i mezzi per i mezzi).
import * as THREE from 'three'
import { limita } from './corpo.js'
import { posaIdeale, BRACCIA } from './sciatore.js'
import { posaCaduta, aTerra, cadi } from './caduta.js'
import { neveSotto } from './neve.js'
import { posaDi } from './tavola-scena.js'
import { NUVOLA, GRANELLO } from './spruzzi.js'
import { perLivello } from './qualita.js'
import { Passi, andatura, fotogramma, inAria, liscio, misto, aTerraPer, cadenza } from './posa-piedi.js'
import { passoScarponi, avanzaScarponi } from './passo-scarponi.js'
import { dolce, fondi } from './attacco.js'
import { contattiPedone } from './contatti-pedone.js'
import { Calpestio } from './calpestio.js'
import { Nuoto } from './nuoto.js'
import { disteso } from './sci-lasciati.js'
import { Postura } from './a-terra.js'
import { Scavalca } from './scavalca.js'

const tra2 = (a, b, k) => a + (b - a) * k, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), g = 9.81, giro = (a) => Math.atan2(Math.sin(a), Math.cos(a)), tra = (a, b) => a + (b - a) * Math.random()
const DRITTO = { altezza: () => 0, n: V(0, 1, 0), normale: () => DRITTO.n }, A = V(), CENTRO = V()
export const PASSO = { piano: 1.4, svelto: 3.1, corsa: 4.7, salto: 2.95, slancio: 0.75 } // slancio: quanto salta di più chi prende la rincorsa
const MIE = { granelli: 9, orme: 1 }
perLivello(MIE, { leggera: { granelli: 3, orme: 0 }, media: { granelli: 6 }, ultra: { granelli: 14 } })
const STIVALE = { v: 99, resta: 0.75 } // nella fresca lo scarpone va giù dritto: niente galleggiamento

/** Camminare sul posto davanti alla fotocamera: ogni ginocchio che sale è un passo, piegarsi di lato gira. */
export class Marcia {
  constructor() { this.t = 9; this.passi = 0; this.lato = 0; this.v = 0 }
  leggi(m, dt) {
    if (!m) return { x: 0, y: 0 }; this.t += dt; const q = (m.piegaS ?? 0) - (m.piegaD ?? 0), l = q > 15 ? 1 : q < -15 ? -1 : 0
    if (l && l !== this.lato) { const f = 1 / limita(this.t, 0.22, 1.2); this.v += ((this.t > 1.2 ? 0.6 : f * 0.42) - this.v) * 0.6; this.t = 0; this.lato = l }
    if (this.t > 0.75) this.v *= Math.exp(-dt * 6); if (this.v < 0.05) this.v = 0
    const b = (m.busto ?? 0) + (m.gambe ?? 0) * 0.5; return { x: 0, y: Math.min(1, this.v), corri: this.v > 1.05, gira: Math.abs(b) > 5 ? limita((Math.abs(b) - 5) / 16, 0, 1) * Math.sign(b) : 0 }
  }
}

export class Pedone {
  constructor(mondo, giroDi) {
    this.M = mondo; this.G = giroDi; this.d = giroDi.d; this.attivo = false; this.dentro = false; this.passi = new Passi(); this.F = fotogramma(); this.marcia = new Marcia(); this.offerte = []; this.ora = {}
    Object.assign(this, { vx: 0, vz: 0, vy: 0, volo: 0, yaw: 0, alza: 0, quiete: 9, t: 0, gira: 0, spinta: 0, w: 0, manca: 0, prima: 0, guardia: 0, botta: 0, corpoY: null })
    this.calp = new Calpestio(mondo); this.scavalca = new Scavalca(this); this.corto = 0; this.suolo = ''
    this.neve = (x, z) => this.terreno(x, z, this.d.y); // sopra uno sci lasciato si sta un po' più alti
    this.appoggi = (x, z) => { const P = this.passi.p, i = Math.hypot(P[0].x - x, P[0].z - z) < Math.hypot(P[1].x - x, P[1].z - z) ? 0 : 1; return P[i].base ?? this.neve(x, z) } // sul duro ogni scarpone sta in piano sul suo gradino
    this.postura = new Postura(mondo, this.d); this.disteso = disteso; mondo.pedone = this
  }
  /** La quota su cui si cammina, da y in su di un gradino: la neve, o i pavimenti veri degli edifici (calpestio.js). */
  terreno(x, z, y, sale) {
    const C = this.calp, Q = this.M.lago; let h = this.M.altezza(x, z); { const q = Q ? Q.quota(x, z, h) : h, ghiaccio = q > h; h = q + Math.max(this.rialzo?.(x, z) ?? 0, this.M.paese?.sopraAsfalto?.(x, z) ?? 0); this.duro = ghiaccio ? 'ghiaccio' : '' } /* il ghiaccio del lago: sull-acqua.js */ if (!C.pronto && this.attesa > 0 && y > h) return y /* i pavimenti stanno arrivando: si resta dove si era */; if (y == null) return h; { const S = this.M.paesaggio?.sagome, p = S ? S.cima(x, z) : -Infinity; if (p > h + 0.02 && p <= y + (sale ?? 0.36)) { h = p; this.duro = 'pietra' } } /* sulle rocce si sale, un gradino per volta (sagome.js) */ if (!C.pronto) { const t = this.M.terrazze?.trova(x, z, y); if (t && t.y > h) { this.duro = 'legno'; return t.y } return h }
    const n = C.nastro(x, z, y, sale), q = C.piano(x, z, y, sale); let m = q ? q.y : -1e9, che = q?.di; if (n && n.y > m) { m = n.y; che = 'metallo' }
    if (m > -1e8 && ((this.M.vano && this.M.vano(x, z, h) < h - 1) || h > y + 1.2)) { this.duro = che; return m } // nel vano delle scale la neve sopra la testa non conta
    if (m > h - 0.03) { this.duro = che; return Math.max(h, m) } return h
  }
  get x() { return this.d.x } get z() { return this.d.z } get y() { return this.d.y ?? this.neve(this.d.x, this.d.z) } get v() { return this.d.v } get rotta() { return this.d.rotta }
  offri(f) { this.offerte.push(f); return () => { const i = this.offerte.indexOf(f); if (i >= 0) this.offerte.splice(i, 1) } }
  /** La cosa più vicina che si può prendere, o null. */
  vicino() { let meglio = null, voto = 1e9; for (const f of this.offerte) { const q = f(this.d.x, this.d.z); if (!q) continue; const l = Math.hypot(q.x - this.d.x, q.z - this.d.z); if (l < (q.r ?? 2.2) && l - (q.prima ?? 0) < voto) { voto = l - (q.prima ?? 0); meglio = q } } return meglio }

  /** Da adesso si va a piedi, da qui. */
  scendi(rotta = this.d.rotta) {
    const d = this.d, U = this.ultimo; this.attivo = true; this.nuoto = null; this.lasciaModo(); this.dentro = false; d.piedi = this; d.v = 0; d.trick = null; d.uovo = 0; d.corsa = undefined; d.aria = 0; d.vy = 0; d.y = U && Math.hypot(U.x - d.x, U.z - d.z) < 1 ? U.y : null; this.carico = 0; this.attesa = d.y == null ? 0 : 3; d.tonfo = null; d.rotta = rotta
    this.vx = this.vz = this.vy = this.volo = this.w = this.manca = this.prima = 0; this.yaw = rotta; this.alza = 0; this.quiete = 9; this.corpoY = null; this.rilascioPasso = null; this.guardia = 0; this.porta = null; this.passi.metti(this.stato())
  }
  /** Chi è appena sceso dagli attacchi: i piedi restano dove li ha posati e il corpo riparte da quella posa (attacco.js). */
  eredita(W) { this.sceso = 0; this.fuso = W && { W, t: 0 }; if (W) for (const i of [0, 1]) { const f = this.passi.p[i], { p, q } = W.piedi[i], a = V(0, 0, -1).applyQuaternion(q); f.x = p.x; f.z = p.z; f.r = Math.atan2(a.x, -a.z) } }
  /** I primi istanti a piedi: busto, mani e scarponi lasciano piano la posa con cui si è usciti dagli attacchi. */
  riparte(F, tu, o, dt) {
    const f = this.fuso, d = this.d; if (!f.t) tu.sotto?.set(0, 1, 0); const k = 1 - dolce(0, 0.45, f.t += dt), c = Math.cos(d.rotta), s = Math.sin(d.rotta), qui = new THREE.Matrix4().makeBasis(V(c, 0, s), V(0, 1, 0), V(-s, 0, c)).setPosition(d.x, o.quota - (d.affondo ?? 0), d.z), inv = qui.clone().invert(); if (k <= 0) { this.fuso = null; return }
    fondi(F, f.W, inv, k); const gira = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().extractRotation(inv)); f.w ??= [1, 1]; F.fusi = { q: [], w: f.w }
    for (const i of [0, 1]) { f.w[i] = this.passi.p[i].giu ? Math.min(f.w[i], k) : f.w[i] * Math.exp(-dt * 14); const { p, q } = f.W.piedi[i], r = gira.clone().multiply(q), a = V(0, 0.13, 0.055).applyQuaternion(r).add(p.clone().applyMatrix4(inv)); F.fusi.q[i] = r
      // I passi a terra hanno la rotazione della suola già calcolata.
      // Ripartono dall’ultimo orientamento legato agli attacchi, come F.p.
      if (F.fissi) F.fissi[i].slerp(r, f.w[i])
      if (this.passi.p[i].giu) misto(F.p[i], [a.x, a.y, a.z], f.w[i]) }
  }
  /** Di nuovo sugli sci: chi sta fermo non parte da solo. */
  monta() { const d = this.d; this.ultimo = null; this.nuoto = null; this.lasciaModo(); if (this.M.festa?.dentro && Math.abs((d.y ?? 0) - this.M.festa.dentro.y) > 0.3) this.M.festa.dentro = null; this.attivo = this.dentro = false; d.piedi = null; this.porta = null; Object.assign(d, { v: 0, y: null, vy: 0, aria: 0, spigolo: 0, giro: 0, sbando: 0, corsa: undefined, moto: undefined, derapata: 0, sprofonda: 0 }) }
  /** Portato altrove dal gioco (cartina, gara, impianto): gli sci tornano ai piedi da soli. `dentro`: sei entrato in un rifugio a piedi. */
  via() { this.nuoto = null; this.lasciaModo(); if (this.dentro) { this.d.piedi = null; this.attivo = false; return } if (this.attivo) { this.monta(); this.tornano?.() } }
  /** Uscito dal rifugio: si resta a piedi, gli sci sono dove li avevi lasciati. */
  esce() { if (!this.dentro) return false; this.scendi(this.d.rotta); return true }
  /** In acqua (sull-acqua.js): da qui comanda nuoto.js, finché non si è di nuovo in piedi sul ghiaccio. */
  tuffa(lago, o) { this.lasciaModo(); return this.nuoto = new Nuoto(this, lago, o) }
  /** Un altro modo di muoversi al posto dei passi: { passo(m, dt), disegna(scena, dt), sfila() }. */
  lasciaModo() { const m = this.modo; this.modo = null; m?.sfila?.() }
  stato() { const d = this.d, o = this.ora; o.x = d.x; o.z = d.z; o.rotta = d.rotta; o.vx = this.vx; o.vz = this.vz; o.v = Math.hypot(this.vx, this.vz); o.alza = Math.min(0.2, (d.affondo ?? 0) * 0.75); o.guardia = this.guardia; o.w = this.w; o.manca = this.manca; return o }

  /** Un fotogramma. m.passo: { x, y, corri, salto } dalle levette (corpo: si marcia sul posto). */
  passo(m, dt) {
    if (this.nuoto) return this.nuoto.passo(m, dt) // src/nuoto.js
    if (this.modo) return this.modo.passo(m, dt) // coi pattini (pattini.js), al tiro del birillo (birilli-ghiaccio.js)
    this.pugni?.difesa.leva(m.passo); const d = this.d, M = this.M; dt = Math.min(dt, 0.05); if (M.lago?.vale && !this.volo && !this.porta && M.lago.aperta(d.x, d.z) && M.lago.tuffa(d, { v: d.v, da: d.caduta ? 'caduta' : 'piedi', giu: this.botta * 5 })) return this.nuoto.passo(m, dt)
    this.postura.passo(dt, !!m?.passo?.salto); if (this.postura.q > .3 && m?.passo) m.passo = { ...m.passo, salto: false } // da chini il salto rimette in piedi: src/postura.js
    this.t += dt; d.immune = Math.max(d.immune ?? 0, 0.6); d.derapata = d.sbando = d.giro = d.piega = d.spazza = 0; d.spigolo = 0; d.corsa = undefined; d.raccolto = 0; d.aria = 0
    M.paesaggio?.sagome?.prepara(d.x, d.z)
    const p = M.piste.vicina(d.x, d.z, d.dove); neveSotto(d, M, p, dt, STIVALE); const gelido = M.lago?.gelo.attivo ? M.lago.gelo.lento : 1; let x0 = d.x, z0 = d.z
    this.attesa -= dt; const pronti = this.calp.pronto; this.calp.passo(d.x, d.z, d.y ?? M.altezza(d.x, d.z), this.vx, this.vz); if (pronti && !this.calp.pronto && this.suolo) this.attesa = 1.5; this.festa(d); const terra = this.neve(d.x, d.z), duro = (this.suolo = this.volo ? '' : this.duro); if (duro) { d.fresca = d.affondo = 0; d.gelo = duro === 'ghiaccio' ? 0.6 : 0 } else if (M.paese?.asfalto?.has(Math.floor(d.x / 4) * 8192 + Math.floor(d.z / 4))) d.fresca = d.affondo = 0; this.sulLegno = !!duro; const fr = d.fresca
    const N = !this.volo && !d.caduta && this.calp.pronto && d.y != null ? this.calp.nastro(d.x, d.z, d.y) : null; if (N && Math.abs(N.y - terra) < 0.03) { const a = N.vx * dt, b = N.vz * dt; d.x += a; d.z += b; x0 += a; z0 += b; for (const f of this.passi.p) { f.x += a; f.z += b } this.nastro = N.su ? 1 : -1 } else { if (this.nastro && N === null) { this.vx += (this.eraN?.[0] ?? 0) * 0.8; this.vz += (this.eraN?.[1] ?? 0) * 0.8 } this.nastro = 0 } this.eraN = this.nastro ? [N.vx, N.vz] : null // la scala mobile porta anche chi sta fermo
    if (d.caduta) { this.scavalca.via = null; aTerra(d, dt); if (!d.caduta) { d.v = 0; this.vx = this.vz = 0; this.passi.metti(this.stato()) } else { this.vx = Math.sin(d.rotta) * d.v; this.vz = -Math.cos(d.rotta) * d.v } d.x += this.vx * dt; d.z += this.vz * dt; this.urta(x0, z0, dt); d.s = -d.z; d.y = this.neve(d.x, d.z); this.volo = this.vy = 0; return null }
    if (this.scavalca.via) return this.scavalca.passo(dt)
    const P = this.porta, L = d.trattieni || d.scena || this.legato > 0 ? null : m?.passo ?? (m?.leva ? null : this.marcia.leggi(m, dt)); d.trattieni = false; this.legato = Math.max(0, (this.legato ?? 0) - dt)
    let lx = L?.x ?? 0, ly = L?.y ?? 0, quanto = Math.min(1, Math.hypot(lx, ly)), verso = this.yaw + Math.atan2(lx, ly), tetto = 0
    if (L?.gira) this.yaw += L.gira * 1.9 * dt
    if (quanto > 0.02) tetto = L.corri ? PASSO.corsa * Math.max(0.6, quanto) : quanto < 0.72 ? PASSO.piano * quanto / 0.72 : PASSO.piano + (PASSO.svelto - PASSO.piano) * (quanto - 0.72) / 0.28
    if (P) { // il gioco ti porta a un punto preciso (gli sci da rimettere): si va lì e ci si gira giusti
      const l = Math.hypot(P.x - d.x, P.z - d.z); P.t = (P.t ?? 0) + dt; if (l > 0.06 && l < (P.l ?? 1e9) - 0.05) { P.l = l; P.t = 0 } verso = Math.atan2(P.x - d.x, d.z - P.z); tetto = l > 0.05 ? Math.min((P.svelto ?? this.svelto?.()) ? PASSO.corsa * 0.8 : PASSO.piano, l * 3.4 + 0.15) : 0; quanto = tetto ? 1 : 0
      if (l < 0.35) d.rotta += giro(P.rotta - d.rotta) * Math.min(1, dt * 8); if ((l < 0.06 && Math.abs(giro(P.rotta - d.rotta)) < 0.12) || P.t > 3.5) { // 3,5 s senza avvicinarsi: è bloccato. Chi arranca nella fresca invece ci arriva coi suoi piedi
         d.x = P.x; d.z = P.z; d.rotta = P.rotta; this.vx = this.vz = d.v = 0; this.porta = null; P.fine(); return null }
    }
    // la neve e il pendio: in salita si rallenta, nella fresca si arranca, sul duro ripido lo scarpone non tiene
    const gx = duro ? 0 : (this.neve(d.x + 0.7, d.z) - this.neve(d.x - 0.7, d.z)) / 1.4, gz = duro ? 0 : (this.neve(d.x, d.z + 0.7) - this.neve(d.x, d.z - 0.7)) / 1.4, G = Math.hypot(gx, gz), su = duro ? limita(this.neve(d.x + Math.sin(verso) * 0.45, d.z - Math.cos(verso) * 0.45) - this.neve(d.x - Math.sin(verso) * 0.45, d.z + Math.cos(verso) * 0.45), -0.7, 0.7) : gx * Math.sin(verso) - gz * Math.cos(verso); this.salita = su
    this.fiatone(dt, !!L?.corri && quanto > 0.02, su, fr)
    tetto *= (1 - 0.6 * fr * Math.min(1, (d.affondo ?? 0) / 0.35 + 0.3)) * (duro ? limita(1 - Math.abs(su) * 0.75, 0.5, 1) : limita(1 - su * 1.25, 0.35, 1.12)) * (1 - 0.35 * (this.fiacco ?? 0)); if (this.scoppiato) tetto = Math.min(tetto, PASSO.piano * (1 - 0.3 * fr)); if (this.carico > 0) tetto *= 0.8; tetto *= gelido; if (!P) tetto = this.postura.tetto(tetto)
    const presa = (this.volo ? 0.7 : (9.5 - 3 * fr) * (1 - 0.74 * d.gelo) * limita(1.25 - G * 0.9, 0.4, 1)), k = 1 - Math.exp(-dt * presa), ax = this.vx, az = this.vz, v0 = Math.hypot(ax, az), corpo = !P && this.mira == null
    // si cammina dove guarda il bacino: chi cambia strada prima frena, si gira sui piedi e poi riparte; più va forte, più larga è la curva
    if (corpo) {
      let e = tetto ? giro(verso - d.rotta) : 0; if (Math.abs(e) > 2.6 && this.w * e < -0.5) e -= Math.sign(e) * Math.PI * 2 // mezzo giro: si finisce dalla parte in cui si era cominciato
      const forza = this.volo ? 8 : (46 - 20 * liscio(1.5, 5, v0)) * (1 - 0.5 * d.gelo) * (1 - 0.3 * fr), cima = this.volo ? 2 : tra2(6, 3.4, liscio(0.8, 5, v0)) * (1 - 0.25 * fr), a = Math.abs(e), vuole = Math.sign(e) * Math.min(cima, a * 11, Math.sqrt(2 * forza * 0.55 * a))
      this.w += limita(vuole - this.w, -forza * dt, forza * dt); if (!e && Math.abs(this.w) < 0.02) this.w = 0; d.rotta += this.w * dt; this.manca = tetto ? giro(verso - d.rotta) : 0
      tetto *= tra2(1, v0 > 2.4 ? 0.2 : 0.08, liscio(0.45, 1.75, a))
    }
    const guida = corpo && !this.volo ? d.rotta : verso, tx = Math.sin(guida) * tetto, tz = -Math.cos(guida) * tetto, spunto = P ? 99 : this.volo ? 6 : (tetto > v0 ? 5.5 : 9) + 4 * liscio(2, 4.5, v0), qx = (tx - ax) * k, qz = (tz - az) * k, quanta = Math.hypot(qx, qz), c = quanta > spunto * dt ? spunto * dt / quanta : 1
    this.vx += qx * c; this.vz += qz * c
    if (!this.volo) { const tiene = duro || M.lago?.argine(d.x, d.z) ? 9 : 0.62 + 0.5 * fr - 0.46 * d.gelo - 0.08 * liscio(3, 5, d.v), slitta = Math.max(0, G - tiene) * g * dt; if (G > 0.01 && !P) { this.vx -= gx / G * slitta; this.vz -= gz / G * slitta } this.slitta = limita(slitta / dt / 2 + d.gelo * Math.hypot(tx - this.vx, tz - this.vz) * 0.2, 0, 1) }
    if (!P) M.nevicata?.bufera?.piede(this, dt)
    this.postura.slancio.muovi(this, L, dt, (r) => duro ? (this.neve(d.x + Math.sin(r) * .4, d.z - Math.cos(r) * .4) - this.neve(d.x - Math.sin(r) * .4, d.z + Math.cos(r) * .4)) / .8 : gx * Math.sin(r) - gz * Math.cos(r)) // scivolata in corsa: src/scivolata.js
    let v = Math.hypot(this.vx, this.vz); if (!tetto && v < 0.05) { this.vx = this.vz = v = 0 }
    // da che parte guarda il corpo: dove va; se mira o tira pugni, dove guardi tu
    if (!corpo) { const guarda = this.mira ?? (v > 0.25 && !(P && Math.hypot(P.x - d.x, P.z - d.z) < 0.35) ? verso : null), prima = d.rotta; if (guarda !== null) d.rotta += giro(guarda - d.rotta) * (1 - Math.exp(-dt * (this.mira != null ? 16 : 8))); this.w = limita(giro(d.rotta - prima) / dt, -7, 7); this.manca = guarda === null ? 0 : giro(guarda - d.rotta) }
    this.gira += (limita(this.w * v * 0.07, -0.21, 0.21) - this.gira) * Math.min(1, dt * 9) // ci si butta dentro la curva, quanto chiede la velocità
    this.prima += (limita(this.mira != null ? 0 : this.manca * 0.45, -0.5, 0.5) - this.prima) * (1 - Math.exp(-dt * 13)) // occhi e spalle girano per primi
    this.spinta += (limita(((this.vx - ax) * Math.sin(d.rotta) - (this.vz - az) * Math.cos(d.rotta)) / dt * 1.3, -9, 11) - this.spinta) * Math.min(1, dt * 9)
    d.x += this.vx * dt; d.z += this.vz * dt; this.urta(x0, z0, dt); v = Math.hypot(this.vx, this.vz)
    // su e giù: il saltino, e i gradini della neve
    d.y ??= terra; const h = this.terreno(d.x, d.z, d.y, this.volo ? 0.3 : undefined)
    this.voglia = L?.salto ? 0.16 : Math.max(0, (this.voglia ?? 0) - dt) // premuto un attimo prima di toccare terra vale lo stesso
    if (this.voglia && !this.volo && !this.carico && !P) { if (this.scavalca.prova(v)) { this.voglia = this.cerca_ = 0; return null } if (this.scavalca.bordo && v > .6 && (this.cerca_ = (this.cerca_ ?? 0) + dt) < .13) this.voglia = Math.max(this.voglia, .05) /* c'è un bordo lì davanti: un attimo, e il posto giusto per la mano si trova al passo dopo */; else { this.voglia = this.cerca_ = 0; this.carico = 1e-4 } } // davanti a un ostacolo basso non si salta: lo si scavalca
    if (this.carico && !this.volo) { // prima si piegano le ginocchia, poi si stacca: chi corre salta più lungo e più alto, nella fresca o senza fiato molto meno
      if ((this.carico += dt) > 0.075) { const r = liscio(1.5, 4.6, v); this.carico = 0; this.vy = (PASSO.salto + PASSO.slancio * r) * (1 - 0.34 * fr) * (1 - 0.3 * (this.fiacco ?? 0)); this.volo = 1e-4; this.slancio = r; this.saltati = (this.saltati ?? 0) + 1 + fr; this.corto = Math.min(1, this.corto + 0.05 + 0.08 * fr); this.suoni?.('salto', 0.5); for (const i of [0, 1]) this.posato(i, this.passi.p[i], 1.5 + 2 * fr) }
    }
    if (this.volo) { this.volo += dt; this.vy -= g * dt; d.y += this.vy * dt; if (d.y <= h && this.vy < 0) { const c = -this.vy; d.y = h; this.volo = this.vy = 0; this.suolo = this.duro; if (c > 7.6 - 0.8 * !!this.duro + 2.4 * fr) { d.immune = 0; d.cade ??= true; d.v = Math.max(v, 1); if (cadi(d, 'atterraggio', undefined, Math.min(1, (c - 6) / 7))) return null } /* da troppo in alto le gambe non bastano */ this.botta = Math.min(1, c / 6); this.postura.slancio.atterra(this); this.passi.metti(this.stato()); for (const i of [0, 1]) this.posato(i, this.passi.p[i], c) } }
    else if (d.y - h > 0.45) { this.volo = 1e-4; this.vy = 0; this.slancio = 0 } else d.y = h
    this.ultimo = Object.assign(this.ultimo ?? {}, { x: d.x, z: d.z, y: d.y })
    this.botta = Math.max(0, this.botta - dt * 3.4); d.v = v; d.max = Math.max(d.max ?? 0, v); d.s = -d.z; d.ripido = Math.atan(G) * 57.3
    if (this.postura.slancio.via) this.passi.metti(this.stato()); else if (!this.volo) avanzaScarponi(this, dt, this.stato(), (i, f, q) => this.posato(i, f, q), cadenza, aTerraPer)
    if (!this.volo) this.sposta(dt)
    this.guida(dt, L); return null
  }
  /** Il fiato corto della corsa: si accumula correndo, molto prima nella neve alta e in salita, e passa camminando. Finito quello si va al passo finché non torna. */
  fiatone(dt, corri, su, fr) {
    const corre = !this.volo && corri && !this.scoppiato && this.d.v > 1 ? 1 : 0, sale = Math.max(0, su), k = corre ? (1 / 22) * (1 + 1.6 * fr + 2.2 * sale) : this.d.v > 0.8 ? 0.035 * fr + 0.05 * sale - 1 / 15 : -1 / 8
    this.corto = limita(this.corto + dt * k * (1 + 0.6 * (this.fiacco ?? 0) * (k > 0)), 0, 1); if (this.corto >= 1) this.scoppiato = true; else if (this.corto < 0.45) this.scoppiato = false
  }
  /** Sulla pedana di una festa: chi ci sale coi piedi sta alla sua quota, come chi ci arriva con gli sci. */
  festa(d) {
    const F = this.M.festa; if (!F?.posti || d.y == null || !this.calp.pronto) return; let qui = null
    for (const q of F.posti) if (q.scena && Math.abs(q.x - d.x) < 14 && Math.abs(q.z - d.z) < 14) { const c = Math.cos(q.rot), s = Math.sin(q.rot), a = d.x - q.x, b = d.z - q.z; if (Math.abs(a * c - b * s) < q.w / 2 && Math.abs(a * s + b * c) < q.d / 2 && d.y > q.y - 0.1) qui = q }
    if (F.dentro !== qui) { F.dentro = qui; F.salendo = false }
  }

  /** Quello che ferma chi cammina: attorno a tronchi e pali si passa più stretti che con gli sci ai piedi. */
  /** Sulla terrazza: tavoli, panche e botti si girano attorno. */
  mobile(x, z) { for (const q of this.M.mobili?.vicini?.(x, z, 0.3) ?? []) { const e = q.m.elements, X = x - q.x, Z = z - q.z, u = X * e[0] + Z * e[2], w = X * e[8] + Z * e[10]; if (Math.abs(u) < q.a + 0.2 && Math.abs(w) < q.b + 0.2) return [q.x, q.z] } return null }
  muro(x, z) {
    const roccia = this.M.paesaggio?.sagome?.scalino(x, z, this.d.y ?? this.M.altezza(x, z)); if (roccia) return Object.assign([x - roccia.nx, z - roccia.nz], { n: roccia })
    if (this.calp.pronto) { const M = this.M; M.aPiedi = true; const u = M.urto(x, z); M.aPiedi = false; if (!u || M.lago?.vale && M.lago.suoUrto(u)) return null; const r = Math.hypot(x - u[0], z - u[1]); return r > 0.55 && r < 1.72 ? null : u } // i muri veri li sente calpestio.js
    const M = this.M, T = M.terrazze?.trova(x, z, this.d.y ?? null); let u; if (T) { M.terrazze.su = true; if (M.terrazze.parapetto(T)) return M.terrazze.su = false, [x, z] }
    if (!T && !M.festa?.dentro) { const q = M.festa?.sotto(x, z, 0.25); if (q) return [q.x, q.z] } // il bordo alto della pedana: non ci si infila sotto
    if (M.festa?.dentro) M.tu = this.d; try { u = M.urto(x, z) } finally { M.tu = null; if (M.terrazze) M.terrazze.su = false } if (u && M.lago?.vale && M.lago.suoUrto(u)) u = null
    if (T || M.festa?.dentro) return u ?? this.mobile(x, z); if (!u) return null; const r = Math.hypot(x - u[0], z - u[1]); return r > 0.55 && r < 1.72 ? null : u }
  /** Muri, tronchi, reti, persone: ci si ferma e si scivola di fianco. */
  urta(x0, z0, dt) {
    const d = this.d, M = this.M; M.festa?.cammina(d); let u = this.muro(d.x, d.z); this.urtato = (this.urtato ?? 0) - dt
    if (u) {
      const x = d.x, z = d.z, corre = Math.hypot(this.vx, this.vz); if (corre > 1.6 && !(this.urtato > 0)) { this.urtato = 0.7; M.urti?.scrolla(u.n ? 'pietra' : 'legno', limita(corre / 7, 0.15, 0.8), (d.x + u[0]) / 2, (d.z + u[1]) / 2) }
      const n = u.n, q0 = n ? (x - x0) * n.nx + (z - z0) * n.nz : 0; if (q0 < 0) { d.x = x - n.nx * q0 * 1.05; d.z = z - n.nz * q0 * 1.05 } else d.z = z0 // contro la pietra si scivola lungo il suo fianco
      if (q0 < 0 && this.muro(d.x, d.z)) { d.x = x; d.z = z0 }
      if (this.muro(d.x, d.z)) { d.x = x0; d.z = z; if (this.muro(d.x, d.z)) { d.x = x0; d.z = z0; if (this.muro(x0, z0)) { const a = x0 - u[0], b = z0 - u[1], l = Math.hypot(a, b) || 1; d.x += a / l * dt * 2.5; d.z += b / l * dt * 2.5 } } }
      this.vx = (d.x - x0) / dt; this.vz = (d.z - z0) / dt; const v = Math.hypot(this.vx, this.vz), q = Math.hypot(x - x0, z - z0) / dt; if (v > q && v > 0) { this.vx *= q / v; this.vz *= q / v }
    }
    const dove = d.rotta, v = d.v; d.rotta = Math.atan2(this.vx, -this.vz); d.v = Math.hypot(this.vx, this.vz); if (M.barriere) M.barriere.aPiedi = this.calp.pronto; const preso = M.barriere?.ferma(d, x0, z0, dt); if (M.barriere) M.barriere.aPiedi = false; if (preso) { this.vx = (d.x - x0) / dt; this.vz = (d.z - z0) / dt; const q = Math.hypot(this.vx, this.vz); if (q > 5) { this.vx *= 5 / q; this.vz *= 5 / q } } d.rotta = dove; d.v = v
    M.lago?.vita?.fermaPedone(this, x0, z0, dt)
    contattiPedone(this,x0,z0,dt)
    if (this.calp.pronto) { // i muri veri: ci si striscia lungo
      const y = d.y ?? this.neve(d.x, d.z), n = Math.max(1, Math.ceil(Math.hypot(d.x - x0, d.z - z0) / 0.1)), q = { x: x0, z: z0 }, mx = (d.x - x0) / n, mz = (d.z - z0) / n; let preso = false
      for (let i = 0; i < n; i++) { const a = q.x, b = q.z; q.x += mx; q.z += mz; if (this.calp.spingi(q, y)) { preso = true; if (Math.hypot(q.x - a, q.z - b) > 0.35) { q.x = a; q.z = b; break } } }
      if (preso) { const v0 = Math.hypot(this.vx, this.vz); d.x = q.x; d.z = q.z; this.vx = (d.x - x0) / dt; this.vz = (d.z - z0) / dt; const v = Math.hypot(this.vx, this.vz); if (v > v0) { this.vx *= v0 / v; this.vz *= v0 / v } }
    }
    const a = M.min, b = M.max; if (a) { d.x = limita(d.x, a[0] + 30, b[0] - 30); d.z = limita(d.z, a[1] + 30, b[1] - 30) }
  }

  /** Il piede che avanza raso terra si porta via quello che trova: cocci, bicchieri, posate (Sfuse.piede). */
  sposta(dt) { const F = this.M.persone?.sfuse; if (!F?.tutte.length) return; this.era ??= [{}, {}]; for (const i of [0, 1]) { const f = this.passi.p[i], e = this.era[i]; if (!f.giu && f.su < 0.11 && e.x !== undefined) F.piede(f.x, this.neve(f.x, f.z) + f.su, f.z, Math.PI - f.r, (f.x - e.x) / dt, (f.z - e.z) / dt, false); e.x = f.x; e.z = f.z } }
  /** Un piede che si posa: l'orma, lo sbuffo, lo scricchiolio. */
  posato(i, f, v) {
    if (this.postura.q > 1.2) return // da sdraiati non si fanno orme: la traccia è della pancia
    const d = this.d, S = this.scena, fx = S?.fxAp; this.toccati = (this.toccati ?? 0) + 1; this.suoni?.('passo', limita(0.3 + v * 0.13, 0, 1), d); { const P = this.M.persone; P?.sfuse?.piede(f.x, this.neve(f.x, f.z), f.z, Math.PI - f.r, this.vx, this.vz, true) } if (!fx) return
    const legno = this.M.nevicata?.legno?.piede(d, i, f, v), y = legno ? this.neve(f.x, f.z) : fx.impronta?.nuda(f.x, f.z) ?? this.neve(f.x, f.z), sx = Math.sin(f.r), sz = -Math.cos(f.r), giu = 0.012 + 0.014 * Math.min(1, v / 4) + (d.affondo ?? 0), duro = d.gelo ?? 0
    if (!legno && !this.suolo) this.scena.tu?.attrezzi?.nevi?.passoNeve(i, 1 - 0.75 * duro, this.M.nevicata?.umida ?? 0) // si pigia sotto la suola: neve-attrezzi.js
    if (legno) { const P = this.M.nevicata.posata; for (let n = Math.round(MIE.granelli * 0.4 * P); n > 0; n--) fx.sp.lancia(f.x + tra(-0.07, 0.07), y + 0.02, f.z + tra(-0.07, 0.07), this.vx * tra(0.1, 0.5) + tra(-0.4, 0.4), tra(0.15, 0.6), this.vz * tra(0.1, 0.5) + tra(-0.4, 0.4), tra(0.006, 0.014), GRANELLO, y); return } // sul legno l'orma la fa src/orme-legno.js
    if (this.suolo && !legno) { if (v > 1.4) fx.sp.lancia(f.x, this.neve(f.x, f.z) + 0.02, f.z, this.vx * 0.2 + tra(-0.3, 0.3), tra(0.2, 0.5), this.vz * 0.2 + tra(-0.3, 0.3), 0.007, GRANELLO, this.neve(f.x, f.z)); return } // sul legno e sulla pietra cade solo la neve attaccata alle suole
    const fonda = MIE.orme && fx.impronta && ((d.affondo ?? 0) > 0.05 || fx.impronta.quota(f.x, f.z) - y > 0.04) // o dentro un cumulo; nella neve fonda la conca scavata; in pista la suola incisa (passi-neve.js), a ogni livello di qualità
    if (!fonda && !this.M.paese?.asfalto?.has(Math.floor(f.x / 4) * 8192 + Math.floor(f.z / 4)) && fx.scarponi?.metti(f.x + sx * 0.02, f.z + sz * 0.02, sx, sz, 1 - 0.7 * duro, { umida: this.M.lago?.gelo?.attivo ? this.M.lago.gelo.bagno * (1 - 0.7 * this.M.lago.gelo.brina) : 0 }) && this.M.persone?.orme) this.M.persone.orme.fatte++
    if (fonda && duro < 0.7) { fx.impronta.premi(f.x - sx * 0.085, y + 0.055, f.z - sz * 0.085, f.x + sx * 0.13, y + 0.055, f.z + sz * 0.13, 0.062, giu * (1 - 0.8 * duro), giu + 0.01); fx.impronta.aggiorna() }
    for (let n = Math.round(MIE.granelli * (0.25 + 0.3 * Math.min(v, 5) + 1.4 * d.fresca) * (1 - 0.6 * duro)); n > 0; n--) fx.sp.lancia(f.x + tra(-0.06, 0.06) + sx * 0.1, y + 0.03, f.z + tra(-0.06, 0.06) + sz * 0.1, this.vx * tra(0.1, 0.6) + tra(-0.5, 0.5), tra(0.2, 0.7 + 0.22 * v), this.vz * tra(0.1, 0.6) + tra(-0.5, 0.5), tra(0.008, 0.02), GRANELLO, y - 0.05)
    if (d.fresca > 0.25) fx.sp.lancia(f.x, y + 0.06, f.z, this.vx * 0.3, 0.35, this.vz * 0.3, 0.13 + 0.08 * d.fresca, NUVOLA, y - 0.05, 0.5)
  }

  /** La camera guarda dove vuoi tu; camminando torna piano alle spalle. */
  guida(dt, L) {
    const C = this.scena?.libera; if (C) { if (C.giro || C.su) { this.yaw += C.giro; this.alza = limita(this.alza + C.su, -0.75, 0.6); C.giro = C.su = 0; this.quiete = 0 } }
    this.quiete += dt; const d = this.d; if (this.mira != null && !C) return
    if (!C) { this.yaw += 0; return } if (this.quiete > 1.4 && d.v > 0.6 && L) { const a = giro(d.rotta - this.yaw), k = Math.min(1, (this.quiete - 1.4) * 0.8) * (1 - Math.abs(a) / Math.PI); this.yaw += a * (1 - Math.exp(-dt * 1.5 * k)); this.alza *= Math.exp(-dt * 0.8 * k) }
  }

  // ───────── Disegno: chiamato da scena.js al posto di sci, scia e camera
  disegna(scena, dt) {
    if (this.nuoto) return this.nuoto.disegna(scena, dt)
    if (this.modo) return this.modo.disegna(scena, dt)
    const d = this.d, M = this.M, tu = scena.tu, F = this.F, T = d.attrezzo === 'tavola' ? posaDi(scena).T : null, o = this.stato(); this.scena = scena; tu.chi = d; tu.gruppo.rotation.order = 'XYZ'
    T?.metti(true); if (T) T.gruppo.visible = false; else scena.posaT?.T.metti(false); this.spoglia(tu, true)
    const duro = this.suolo && !this.volo && !d.caduta, B = this.passi.p; this.sottoPiede = duro ? this.appoggi : null
    if (duro) for (const f of B) { // il piede in aria passa sopra lo spigolo del gradino dopo
      const qui = this.neve(f.x, f.z), vai = f.giu ? qui : Math.max(qui, this.neve(f.x + this.vx * 0.09, f.z + this.vz * 0.09)); f.base = f.base == null || Math.abs(f.base - vai) > 1 ? vai : f.giu ? f.base + (qui - f.base) * (1 - Math.exp(-dt * 40)) : Math.max(f.base + (vai - f.base) * (1 - Math.exp(-dt * 16)), qui - 0.02)
    } else for (const f of B) f.base = null
    const h0 = duro ? Math.min(B[0].base, B[1].base) : Math.min(this.neve(B[0].x, B[0].z), this.neve(B[1].x, B[1].z)), y = duro ? (d.y + (B[0].base + B[1].base) / 2) / 2 : d.y ?? this.neve(d.x, d.z); this.corpoY = this.corpoY == null || scena.salta || this.volo ? y : this.corpoY + (y - this.corpoY) * (1 - Math.exp(-dt * 14))
    o.suola = T ? 0.13 : undefined; o.y = this.corpoY; o.quota = this.volo ? y : Math.min(h0, this.corpoY); o.t = this.t; o.gira = this.gira; o.spinta = this.spinta; o.china = Math.max(this.botta * 0.62, (this.carico ?? 0) / 0.075 * 0.34, 0.12 * liscio(0.5, 1, this.corto)); /* le ginocchia: prima di staccare, all'atterraggio, e col fiato corto */ o.testaS = this.alza * 22; o.prima = this.prima; { const cerca = limita(Math.abs(this.prima) * 4, 0, 1), occhi = this.mira != null ? 0 : limita(giro(this.yaw - d.rotta) * 40, -55, 55) * (1 - liscio(1, 3, o.v)) * (scena.libera ? 1 : 0); o.testaG = occhi + (this.prima * 130 - occhi) * cerca }
    andatura(F, this.passi, o, this.sottoPiede ?? this.neve)
    passoScarponi(F, this, o, aTerraPer(o.v))
    if (this.volo) { const s = o.suola ?? 0.074; F.p[0] = [-0.11, s, 0.055]; F.p[1] = [0.11, s, 0.055]; F.a[1] = 0.97; inAria(F, { volo: this.volo, vy: this.vy, slancio: this.slancio }); this.scavalca.posa(F) }
    const p = { ...posaIdeale(0), rotta: 0, spigolo: 0, tempo: scena.t, vento: 0, braccia: BRACCIA, sparisce: [1, 1], mani: ['sciolta', 'sciolta'], scalzo: 1 }; { const R = this.raccordo; if (R) { const w = 1 - dolce(0, 0.4, R.t += dt); if (w <= 0 || d.caduta || this.volo) this.raccordo = null; else for (const k of ['m', 'g', 'p', 'gi', 'sc']) for (const i of [0, 1]) misto(F[k][i], R.F[k][i], w) } /* appena usciti dall'acqua */ const G = M.lago?.gelo; if (G?.tremore > 0.02 && !d.caduta) G.trema(F, 1 - liscio(0.2, 1.4, o.v), !this.pugni && !this.fuso && !this.raccordo, dt) } this.sopra?.(F, p, dt)
    F.fusi = null; if (this.fuso) this.riparte(F, tu, o, dt)
    d.vesti?.(p); d.posaCubi?.(p); if (d.caduta || this.volo) scena.gesto?.via(); scena.gesto?.posa(p, F); p.sparisce = [1, 1]; if (p.mani) p.mani = p.mani.map((q) => (q === 'bastone' && !this.pugni ? 'sciolta' : q ?? 'sciolta'))
    F.libere = !!p.tiene; if (!d.caduta) { p.inPiedi?.(F) /* chi mira o ricarica gira busto e testa: src/armi.js */; this.postura.posa(F, { v: o.v, mira: p.tieneForte ?? 0, alza: p.alzaTesta ?? 0 }); this.postura.slancio.posa(F, dt, p.tieneForte ?? 0) } let q = p; const mangia = scena.d === d && (d.avantiPetto = null, d.ritocca)
    if (d.caduta) { q = posaCaduta(p, d.caduta); if (q.caduto) { q.caduto.sganci = [1, 1]; q.caduto.cadute = [0, 0]; q.caduto.nascosta = true } }
    else if (this.semplice?.()) { // si mangia, o ci sono le manette: comandano le braccia di chi le muove
      const w = liscio(0.05, 1, o.v); q = { ...p, base: 0.62, piega: 9 + 8 * w, bustoAvanti: Math.min(16, p.bustoAvanti ?? 9), passi: F.p.map((f) => -f[2] + F.a[2]), alzaS: Math.max(0, F.p[0][1] - (o.suola ?? 0.074)), alzaD: Math.max(0, F.p[1][1] - (o.suola ?? 0.074)), caduto: null }; if (mangia) q = d.ritocca(q, dt) ?? q
    } else { if (mangia) d.ritocca({ ...p, caduto: F }, dt); q.caduto = F }
    tu.applica(q); scena.gesto?.segui(tu); if (T) { const c = this.sotto ??= { aperti: [1, 1], centro: V(0, -9, 0), q: new THREE.Quaternion(), z: [-0.27, 0.27], gira: [0, 0] }; T.segui(c) }
    tu.colloca(d.x, d.z, d.caduta ? M : this.postura.suolo(DRITTO), d.rotta, (d.caduta ? y : o.quota) - (d.affondo ?? 0) * (1 - .8 * this.postura.steso)); tu.gruppo.updateMatrixWorld(true); this.postura.lascia(tu, scena.fxAp, dt); this.postura.slancio.neve(this, scena.fxAp, dt); this.dopo?.(tu, dt)
    const fx = scena.fxAp; fx.trAp?.azzera?.(); if (d.caduta) fx.strisci?.(d); fx.solchi?.azzera?.(); fx.tr?.azzera?.(); fx.zolle.aggiorna(dt, d.fresca ?? 0); fx.impronta?.aggiorna(); fx.sp.scorre?.(); fx.scrolla?.(dt, d, tu); this.inquadra(scena, dt)
  }
  /** Sci e bastoni si vedono solo quando ci sono. */
  spoglia(tu, si) { if (this.nudo === si && this.nudoDi === tu) { if (si) for (const P of tu.piedi) P.userData.sci.visible = false; return } this.nudo = si; this.nudoDi = tu; for (const P of tu.piedi) P.userData.sci.visible = !si; const T = tu.tavola3d; if (T) T.gruppo.visible = !si; if (T?.addosso && !si) for (const P of tu.piedi) P.userData.sci.visible = false }

  inquadra(scena, dt) {
    const d = this.d, M = this.M, alto = scena.verticale, corre = liscio(2.5, 5, d.v), giuCaduta = d.caduta ? 0.45 : 0, D = (alto ? 3.9 : 3.7) + 0.5 * corre, lato = (alto ? 0.2 : 0.46) * (1 - 0.4 * corre) + (alto ? 0.3 : 0.55) * (this.spalla ?? 0), a = this.yaw, e = limita(-0.16 + this.alza, -0.95, 0.62), fx = Math.sin(a), fz = -Math.cos(a), y = (this.corpoY ?? this.y) - (d.affondo ?? 0) * 0.8
    this.cy = this.cy == null || scena.salta ? y : this.cy + (y - this.cy) * (1 - Math.exp(-dt * 7)); CENTRO.set(d.x - fz * lato, this.cy + 1.36 - giuCaduta - .34 * this.postura.chino - .42 * this.postura.steso, d.z + fx * lato)
    let l = D; const ce = Math.cos(e), se = Math.sin(e); for (let q = 0.5; q <= D; q += 0.35) { const x = CENTRO.x - fx * ce * q, z = CENTRO.z - fz * ce * q; if (this.calp.pronto ? this.calp.tocca(x, CENTRO.y - se * q, z) || M.paesaggio?.sagome?.cima(x, z) > CENTRO.y - se * q - 0.2 : this.muro(x, z) && CENTRO.y - se * q < M.altezza(x, z) + 3.5) { l = Math.max(1.5, q - 0.3); break } } this.dist = this.dist == null || scena.salta || l < this.dist ? l : this.dist + (l - this.dist) * (1 - Math.exp(-dt * 3)) // un muro alle spalle: la camera si avvicina
    const pos = V(CENTRO.x - fx * ce * this.dist, CENTRO.y - se * this.dist + 0.35 * liscio(0, 1.8, D - this.dist), CENTRO.z - fz * ce * this.dist), suolo = this.terreno(pos.x, pos.z, pos.y, 0.2) + 0.35; if (pos.y < suolo) pos.y = suolo
    const mira = V(CENTRO.x + fx * ce * 4, CENTRO.y + se * 4, CENTRO.z + fz * ce * 4); scena.yaw = a; scena.allarga(dt, d.v * 1.6); d.regia?.(pos, mira); this.regia?.(pos, mira, dt); scena.fissa = !!d.ripresa?.(pos, mira); scena.inquadra(pos, mira, dt, this.quiete < 0.2 ? 60 : 3 + 13 * liscio(0.2, 1.4, this.sceso = (this.sceso ?? 9) + dt), 0); const giu = scena.molleggia(dt); scena.scuoti(d, giu)
  }
}
