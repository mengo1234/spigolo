// Un solo posto per tutti gli urti. Chi scia (o una persona che ruzzola) va contro qualcosa: qui si decide che cosa succede alla cosa e a chi la prende.
// Un oggetto si iscrive con una scheda in urti-conti.js (massa, soglie in joule, materiale) e una riga: `scorta.ostacolo(x, z, raggio).e = esemplare`.
// Piano oscilla, medio si piega o si stacca e scivola, forte si spezza. Quello che è rotto resta dov'è e torna su quando sei lontano.
// Finché non si urta niente non c'è nessun conto da fare: gli insiemi degli svegli sono vuoti.
import { BASSA } from './sagome.js'
import * as THREE from 'three'
import { cadi } from './caduta.js'
import { protetto } from './armi.js'
import { cedi, devia, protetti } from './bambini-salvi.js'
import { Frantumi } from './frantumi.js'
import { Schegge, MISURE } from './schegge.js'
import { AMMACCA, calcola, controFermo, datiUrto, toccaCerchio, Corpo, effetto, LARGO, molla, MORBIDO, pienezza, scambio, SCHEDE, SCIATORE } from './urti-conti.js'
import { suonaRami, suonaUrto } from './urti-suoni.js'
import { PIEGHEVOLE } from './neve-rami.js'
import { scorta } from './scorta.js'
import { Minuzie } from './minuzie.js'
import { uscita } from './salita.js'
import { UrtiGente } from './urti-gente.js'
import { PezziVeri } from './urti-pezzi.js'
import { RamiRotti } from './rami-rotti.js'
import { Sassolini } from './sassolini.js'
import { formaPalina } from './bordi.js'
import { vivo } from './vivo.js'
import { materiaGente } from './attrezzi-gente.js'
import { lanciaSci, sciDi } from './sci-sganciati.js'
import { geometriaBastone } from './attacchi.js'
import { laccioSteso } from './laccio-gente.js'
import { contattiSci } from './contatti-sci.js'
import { unite } from './attrezzi-forme.js'
import { misura } from './sfuse.js'
import { Scontri } from './scontro.js'
import { daSpinta } from './scontro-conti.js'
import { SCI } from './attrezzi-grafiche.js'
import { avanza, sporgenti, intera } from './appoggi.js'
import { presa, scivola, segue, sopra } from './sui-massi.js'

const ASTE = new Map() // i bastoncini di chi scia, una forma per disegno
const BOSCO = 0.62 // nel bosco si perdona: un tronco ti ferma, ma per volare giù ci vuole una botta vera; e dopo una botta, per tre secondi, ancora di più
const LONTANO = 110, SU = new THREE.Vector3(0, 1, 0), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), V = new THREE.Vector3(), A = new THREE.Vector3()
const tra = (a, b) => a + (b - a) * Math.random(), limita = (v, a, b) => Math.min(b, Math.max(a, v)), verso = (a) => Math.atan2(Math.sin(a), Math.cos(a))
const COLORE = { legno: '#a9763f', metallo: '#aab2b8', plastica: '#e9e7e0', stoffa: '#e9e7e0', gomma: '#1c1e21' }

export class Urti {
  constructor(mondo) {
    Object.assign(this, { M: mondo, S: scorta(mondo.scena), corpi: new Set(), giu: new Set(), mosse: new Set(), ammaccati: new Set(), storia: [], t: 0, conti: { sfiorati: 0, piegati: 0, staccati: 0, rotti: 0 }, giaPreso: new Map() })
    this.h = (x, z) => mondo.altezza(x, z); const qui = {}; this.neve = (x, z) => { const k = limita((-0.5 - (mondo.piste?.vicina(x, z, qui).margine ?? 0)) / 3, 0, 1) * (1 - (mondo.battuto?.(x, z) ?? 0)) * (mondo.lontanoDaStazioni?.(x, z) ?? 1) * (1 - (mondo.calpestato?.(x, z) ?? 0)); return k * k * (3 - 2 * k) } // quanto è soffice: come neveSotto in src/neve.js
    this.schegge = new Schegge(mondo.scena); this.frantumi = new Frantumi(mondo.scena); this.minuzie = new Minuzie(mondo.scena); this.rami = new RamiRotti(this, this.minuzie); this.sassi = new Sassolini(this, this.minuzie); this.pezziVeri = new PezziVeri(this); this.pezziVeri.uscita = uscita; this.gentePresa = new UrtiGente(this) // rami spezzati, ghiaia e sassi
    this.minuzie.batte = (x, y, z, v) => this.suona('pietra', Math.min(0.4, v * 0.04), x, z)
    // le paline che volano via: la stessa forma di bordi.js, pronta prima che serva
    this.palineVia = this.S.modello('palina', null, { quanti: [8, 12, 12], fisso: true }); this.palineVia.forma = (g) => formaPalina(g > 0 ? 2 : 0); this.S.apri(this.palineVia)
    this.scontri = new Scontri(this); this.S.urti = this; if (mondo.segni) mondo.segni.urti = this
    if (mondo.barriere) mondo.barriere.urti = this
    vivo.su('botto', (e) => { if (Number.isFinite(e.x + e.z) && this.lontano(e.x, e.z) < 60) this.M.nevicata?.scuoti?.(e.x, e.z, { alto: 2.6, largo: Math.min(4, e.r ?? 3), forza: 1 }) }) // un'esplosione spoglia tutto quello che ha intorno
    vivo.su('frasca', (e) => { if (this.suono) suonaRami(this.suono, e.forza, this.lontano(e.x, e.z), e.blocchi) }); vivo.su('tonfo', (e) => this.suona(e.materia, Math.min(0.7, e.v * 0.08), e.x, e.z)); vivo.su('schianto', (e) => this.schianto(e))
  }
  lontano(x, z) { return this.d ? Math.hypot(this.d.x - x, this.d.z - z) : 99 }
  suona(materia, forza, x, z, rotto, cosa) { suonaUrto(this.suono, materia, forza, this.lontano(x, z), rotto); if (materia !== 'neve') this.scrolla(materia, forza, x, z, cosa) }
  /** La neve posata su quello che si urta cade (src/scrollata.js). cosa: { base, alto, largo } se chi chiama lo sa; se no si guarda che cosa c'è lì. */
  scrolla(materia, forza, x, z, cosa) {
    const N = this.M.nevicata; if (!N?.scuoti || N.posata < 0.03 || this.lontano(x, z) > 60 || this.M.boschi?.carico?.trova?.(x, z, 0.5)) return // gli alberi hanno la loro
    let o = cosa; if (!o) { let l = 1.2; for (const q of this.S.vicini(x, z)) { const w = Math.hypot(q.x - x, q.z - z) - (q.r ?? 0), e = q.e; if (w < l && e?.s) { l = w; const m = this.misure(e.s); o = { base: e.y, alto: limita(m.alto, 0.25, 4), largo: limita(Math.max(m.mezzi[0], m.mezzi[2]), 0.12, 1.4), x: q.x, z: q.z } } } }
    o ??= materia === 'corpo' ? { alto: 1.65, largo: 0.28 } : {}; const d = this.d, v = d && this.lontano(x, z) < 3 ? Math.min(8, d.v) : 0, a = d?.corsa ?? d?.rotta ?? 0
    N.scuoti(o.x ?? x, o.z ?? z, { ...o, forza, vx: Math.sin(a) * v, vz: -Math.cos(a) * v })
  }
  sbuffo(x, y, z, vx, vz, n, dim = 1) { const sp = this.M.spruzzi; if (!sp) return; for (let i = 0; i < n; i++) { const nube = i % 3 === 0; sp.lancia(x + tra(-0.2, 0.2), y + tra(0, 0.25), z + tra(-0.2, 0.2), vx * tra(0, 0.5) + tra(-1.2, 1.2), tra(0.5, 2.6), vz * tra(0, 0.5) + tra(-1.2, 1.2), nube ? tra(0.14, 0.34) * dim : tra(0.02, 0.05), nube ? 1 : 0, y - 0.1, 0.9, nube ? 0.7 : 1) } }

  // ───────── Quello che sente chi scia
  /** persa: metri al secondo tolti di colpo; (nx, nz): da che parte ti spinge. */
  suChi(d, persa, nx, nz, causa = 'urto', passa = false) { // passa: la cosa ha ceduto, non ti ferma
    d.scossa = Math.max(d.scossa ?? 0, limita(0.04 + persa * 0.11, 0, 1)); this.M.nevicata?.scrollata?.daDosso(d, persa / 6); if (d.caduta) return 'giu'
    const come = effetto(persa, d.aiuto ?? 0), dove = d.corsa ?? (d.attrezzo === 'tavola' ? d.moto : undefined) ?? d.rotta
    const vx = this.entrante === d ? this.vx : Math.sin(dove) * d.v, vz = this.entrante === d ? this.vz : -Math.cos(dove) * d.v
    const urto = datiUrto(nx, nz, vx, vz, persa), lato = Math.abs(urto.vt) > 1e-5 ? Math.sign(urto.vt) : Math.sign(d.spigolo) || 1; if (come === 'niente') return come
    urto.rotta = this.entrante === d ? this.rottaIn : d.rotta; urto.presa = this.presa
    if (come === 'lancia') { const v = d.v; if (cadi(d, causa, lato, undefined, urto)) { if (passa) { d.v = v; d.caduta.secco = 1.15 } return come } d.eventi?.push({ tipo: 'urto' }) }
    const k = come === 'sbilancia' ? 0.08 + 0.10 * persa : 0.55 + 0.16 * persa; d.torce = limita((d.torce ?? 0) + lato * Math.min(1.5, k), -1.7, 1.7) // la botta ti gira, ma ci mette un attimo: lo fa `passo`
    d.rischio = Math.min(0.92, (d.rischio ?? 0) + persa * 0.14); return come
  }
  /** La nuova velocità di chi scia, come vettore. */
  velocita(d, vx, vz) { d.v = Math.hypot(vx, vz); if (d.v < 1e-6) return; const a = Math.atan2(vx, -vz); if (d.caduta) { d.caduta.direzione = a; return } if (d.attrezzo === 'tavola') d.moto = a; else d.rotta = a; d.corsa = undefined; d.derapata = 0 }
  /** Contro una cosa ferma: si rimbalza un poco, di striscio si scivola via. (nx, nz) guarda verso chi arriva. */
  contro(d, px, pz, r, nx, nz, ux, uz, urto) {
    const pieno = urto?.pieno ?? limita(-(ux * nx + uz * nz), 0, 1), v = d.v
    // Riprendi la frazione di passo rimasta: il contatto radente non congela lo scorrimento.
    const resto = urto && v > 0 ? Math.max(0, ((d.x - px - nx * r) * ux + (d.z - pz - nz * r) * uz) / v) : 0
    d.x = px + nx * (r + 0.012); d.z = pz + nz * (r + 0.012)
    if (!pieno) return 0
    const c = controFermo({ v, pieno }), k = v * (1 - 0.25 * pieno)
    const vx = (ux + nx * pieno) * k + nx * c.indietro, vz = (uz + nz * pieno) * k + nz * c.indietro
    this.prosegui(d, d.x, d.z, vx, vz, resto)
    this.velocita(d, vx, vz)
    // Se il contatto lento non può provocare una caduta, resta lo svincolo
    // verso valle, purché non rimandi gli sci dentro il tronco.
    if (!d.caduta && d.attrezzo !== 'tavola' && d.v < .4 && c.persa < 4.4) {
      const a = this.valle(d)
      if (Math.sin(a) * nx - Math.cos(a) * nz > 0) d.rotta = a
    }
    return c.persa
  }
  valle(d) { const e = 1.5, gx = this.h(d.x + e, d.z) - this.h(d.x - e, d.z), gz = this.h(d.x, d.z + e) - this.h(d.x, d.z - e), giu = Math.atan2(-gx, gz); return d.rotta + verso(giu - d.rotta) * 0.35 + (Math.sign(verso(giu - d.rotta)) || 1) * 0.4 }

  /** Chi scia è passato da (x0, z0) a dove sta adesso. Restituisce un punto da cui allontanarsi (muri, piloni: come prima) oppure niente. */
  sciatore(d, x0, z0, dt = 1 / 60) {
    segue(d, x0, z0, dt); const { rotta, moto, caduta, v, x: xa, z: za } = d; this.M.paesaggio?.sagome?.prepara(d.x, d.z)
    this.M.tu = this.entrante = d; this.rottaIn = rotta
    this.ultimo = null
    try {
      let u = d.aria && this.pietraInVolo(d, x0, z0, dt) ? null : this.passaggio(d, x0, z0); if (d.sasso && d.v !== v && !d.sasso.tocca) d.sasso = null // ha urtato altro: comanda quello
      if (!d.aria && d.y != null) { const c = this.M.paesaggio?.sagome?.cima(d.x, d.z) ?? -Infinity, h = this.h(d.x, d.z) + BASSA; if (c > h && d.y > h && d.y > c - 0.4) d.aria = 1 / 60 } // solo dove la pietra c'è: senza, in discesa ripida e alla partenza si saltava da soli
      // chi cade in cima a una roccia resta su lei e ruzzola giù: non ci passa attraverso
      if (!d.aria && this.fuoriDallePietre(d, x0, z0, dt)) u = null
      if (d.vy > 0 && d.v < v * 0.8) d.vy *= d.v / v // chi sbatte salendo si ferma: non parte verso il cielo
      if (!d.aria && d.y != null && Math.hypot(d.x - xa, d.z - za) > 0.25 && Math.hypot(d.x - x0, d.z - z0) > d.v * 0.02 + 0.25) { d.y = this.h(d.x, d.z); d.vy = 0; d.sotto = undefined } // spostati di colpo: la neve sotto è un'altra, non è un trampolino. Conta solo la spinta ricevuta qui (xa, za): con pochi fotogrammi al secondo la strada di uno solo supera il limite, e sui trampolini non si volava più
      // Lo scivolamento può invertire verso. Il busto resta orientato come all'impatto.
      if (!caduta && d.caduta) {
        d.caduta.direzione = (d.attrezzo === 'tavola' ? d.moto : undefined) ?? d.corsa ?? d.rotta
        d.rotta = rotta
        if (d.attrezzo === 'tavola') d.moto = moto
      }
      if (d.caduta && this.ultimo) {
        const q = this.ultimo
        this.ultimo = this.residuo(d, q.x, q.z) ?? q
      }
      return u
    } finally { this.M.tu = this.entrante = null }
  }
  /** Per aria contro una roccia: di fianco si sbatte, da sopra si viene deviati e si scivola giù (src/sui-massi.js). Vero se ha già pensato a tutto. */
  pietraInVolo(d, x0, z0, dt) {
    const S = this.M.paesaggio?.sagome; if (!S || d.y == null) return false; const y = sopra(S, this.h, d.x, d.z), alta = y - d.y; if (d.y >= y + (d.sasso ? 0.03 : 0)) return false
    this.d = d; if (alta > 0.6 && !d.sasso && !S.dentro(x0, z0, 0)) { // una parete, presa da fuori
      const L = Math.hypot(d.x - x0, d.z - z0), ux = L > 1e-3 ? (d.x - x0) / L : Math.sin(d.rotta), uz = L > 1e-3 ? (d.z - z0) / L : -Math.cos(d.rotta), q = S.dentro(d.x, d.z)
      if (q) { this.presa = presa(d, alta); const si = this.muro(d, x0, z0, ux, uz, [q.x, q.z]); this.presa = undefined; if (!si || S.dentro(d.x, d.z, 0)) S.fuori(d, 0.3, x0, z0); return true }
    }
    const c = scivola(d, S, this.h, x0, z0, dt); if (!c) return false
    if (c.persa > 0.8 && !this.presoDaPoco('cima', 0.35)) { this.suona('pietra', limita(0.1 + c.persa / 9, 0, 1), d.x, d.z); d.scossa = Math.max(d.scossa ?? 0, limita(0.1 + c.persa * 0.07, 0, 0.8)); if (c.persa > 2.5) { this.presa = presa(d, Math.max(0, alta)); const v = d.v; this.suChi(d, c.persa * 0.9, c.nx, c.nz); this.presa = undefined; d.v = v; d.aria ||= dt; if (d.caduta) d.caduta.direzione = Math.atan2(d.sasso.vx, -d.sasso.vz) } }
    return true
  }
  /** Qualunque cosa sia successa (un salto, una caduta, una spinta), nella pietra non si resta; e nemmeno le punte degli sci. */
  fuoriDallePietre(d, x0, z0, dt = 1 / 60) {
    const S = this.M.paesaggio?.sagome; if (!S) return false; const mosso = S.fuori(d, 0.3, x0, z0)
    if (mosso && S.dentro(x0, z0, 0.3)) { const a = d.x - x0, b = d.z - z0, l = Math.hypot(a, b), m = Math.max(5, d.v) * dt; if (l > m) { d.x = x0 + a * m / l; d.z = z0 + b * m / l } } // appena sceso ai suoi piedi: ci si scosta scivolando, non di colpo
    if (mosso && !d.caduta) { const q = S.dentro(d.x, d.z, 0.42); if (q) d.rotta += limita(verso(Math.atan2(q.nx, -q.nz) - d.rotta), -0.05, 0.05) } // ci si gira da soli verso il largo
    if (d.attrezzo === 'tavola' || d.caduta) return mosso
    const q = S.dentro(d.x + Math.sin(d.rotta) * 0.85, d.z - Math.cos(d.rotta) * 0.85, 0); if (q) { const k = Math.min(0.07, q.r - q.l), x = d.x + q.nx * k, z = d.z + q.nz * k; if (!S.dentro(x, z)) { d.x = x; d.z = z } } return mosso
  }
  passaggio(d, x0, z0) {
    const M = this.M, mx = d.x - x0, mz = d.z - z0, L = Math.hypot(mx, mz); this.d = d; if (L > 4) return d.aria ? null : M.urto(d.x, d.z)
    const rotta = d.caduta?.direzione ?? (d.moto !== undefined && d.attrezzo === 'tavola' ? d.moto : d.rotta), ux = L > 1e-7 ? mx / L : Math.sin(rotta), uz = L > 1e-7 ? mz / L : -Math.cos(rotta), su = d.aria ? (d.y ?? 0) - this.h(d.x, d.z) : 0
    this.vx = ux * d.v; this.vz = uz * d.v
    if (this.giu.size) this.detriti(d, ux, uz, su)
    M.festa?.sale(this, d, x0, z0, ux, uz)
    if (contattiSci(this, d, x0, z0, ux, uz, su)) return null // le persone sono corpi solidi, dappertutto
    this.rami.passa(d, x0, z0, ux, uz, su); if (this.sassi.passa(d, x0, z0, ux, uz, su)) return null
    if (this.alberi(d, x0, z0, ux, uz, su) || this.cose(d, x0, z0, ux, uz, su) || M.mobili?.sciatore(this, d, x0, z0, ux, uz, su) || d.aria) return null
    this.M.persone?.sfuse?.calcia(d); if (d.v > 2) this.schegge.calcia(d.x, this.h(d.x, d.z), d.z, ux * d.v, uz * d.v)
    const u = this.ostacolo(d.x, d.z)
    if (u && this.muro(d, x0, z0, ux, uz, u)) return null
    if (u && d.v > 2) { const l = Math.hypot(d.x - u[0], d.z - u[1]) || 1; this.suona('legno', Math.min(1, d.v / 14), d.x, d.z, false, { alto: 2.6, largo: 0.8 }); d.scossa = Math.max(d.scossa ?? 0, limita(d.v * 0.06, 0, 0.9)); this.sbuffo(d.x, this.h(d.x, d.z) + 0.3, d.z, (d.x - u[0]) / l * 2, (d.z - u[1]) / l * 2, 6) }
    return u
  }
  /** Un muro, un pilone, una roccia: ci si ferma lì, si scivola di fianco se si arriva di striscio, si cade se si arriva forte. Falso se ci si è già dentro. */
  muro(d, x0, z0, ux, uz, u) {
    const M = this.M, libero = (x, z) => !this.ostacolo(x, z)
    this.incastro = this.t - (this.toccato ?? -9) < 0.25 ? (this.incastro ?? 0) + this.t - this.toccato : 0; this.toccato = this.t; if (this.incastro > 2.2 || !libero(x0, z0)) { this.incastro = 0; return false }
    // Trova l'ingresso, non la faccia opposta di un pilone già attraversato a metà.
    const dx = d.x - x0, dz = d.z - z0, v = d.v
    let da = 0, a = 1
    for (let i = 0; i < 9; i++) {
      const t = (da + a) / 2
      if (libero(x0 + t * dx, z0 + t * dz)) da = t
      else a = t
    }
    if (this.primaBarriera(d, x0, z0, a)) return true
    const x = x0 + da * dx, z = z0 + da * dz
    // Le due direzioni tangenti delimitano l'arco libero intorno al contatto.
    const angolo = Math.atan2(-uz, -ux)
    let centro = 0
    for (const lato of [-1, 1]) {
      let min = 0, max = Math.PI
      for (let i = 0; i < 7; i++) {
        const m = (min + max) / 2, alfa = angolo + lato * m
        if (libero(x + Math.cos(alfa) * .075, z + Math.sin(alfa) * .075)) min = m
        else max = m
      }
      centro += lato * (min + max) / 4
    }
    const nx = Math.cos(angolo + centro), nz = Math.sin(angolo + centro)
    const pieno = limita(-(ux * nx + uz * nz), 0, 1), c = controFermo({ v, pieno }), k = v * (1 - 0.25 * pieno)
    const vx = (ux + nx * pieno) * k + nx * c.indietro, vz = (uz + nz * pieno) * k + nz * c.indietro
    const dt = v > 0 ? (1 - da) * Math.hypot(dx, dz) / v : 0
    d.x = x; d.z = z
    const px = x + nx * .012 + vx * dt, pz = z + nz * .012 + vz * dt
    if (libero(px, pz)) this.prosegui(d, x + nx * .012, z + nz * .012, vx, vz, dt)
    else if (d.caduta && libero(x + nx * .001, z + nz * .001)) this.prosegui(d, x + nx * .001, z + nz * .001, vx, vz, dt)
    this.velocita(d, vx, vz)
    if (v * pieno > 1 && !this.presoDaPoco('muro', 0.4)) { const y = this.h(d.x, d.z); M.brecce?.urtaVetro?.(d.x, y, d.z, ux, uz, 0.5 * SCIATORE * (v * pieno) ** 2); this.suona(M.paesaggio?.urto?.(u[0], u[1]) ? 'pietra' : 'legno', Math.min(1, v * pieno / 12), d.x, d.z, false, { alto: 2.6, largo: 0.8 }); this.sbuffo(d.x - nx * 0.4, y + 0.4, d.z - nz * 0.4, nx * 2, nz * 2, 4 + v * pieno | 0); this.suChi(d, c.persa, nx, nz) }
    return true
  }
  /** I pezzi per terra o ancora in volo: chi ci passa contro li sposta col suo peso, e ci lascia un po' di velocità; quelli bassi si scavalcano con un sobbalzo. */
  detriti(d, ux, uz, su) {
    for (const g of this.giu) {
      const c = g.c, dx = c.p[0] - d.x, dz = c.p[2] - d.z; if (Math.abs(dx) > c.raggio + 0.6 || Math.abs(dz) > c.raggio + 0.6) continue
      const { P, r } = this.vicino(c, d.x, d.z), y = this.h(d.x, d.z) + su, ax = P[0] - d.x, az = P[2] - d.z, l = Math.hypot(ax, az); if (l > r + 0.3 || P[1] - r > y + 1.7) continue
      if (P[1] + r < y + 0.16) { if (d.v > 2 && !this.presoDaPoco(g, 0.6)) { d.scossa = Math.max(d.scossa ?? 0, limita(0.05 + d.v * 0.012, 0, 0.3)); d.v *= 1 - 0.02 * Math.min(1, c.massa / 10); this.suona(c.materia, 0.15, P[0], P[2]) } continue }
      const m = SCIATORE * 0.8, avanti = l > 0.05 ? (ax * ux + az * uz) / l : 1; if (avanti < 0.1) continue; const N = l > 0.05 ? [ax / l * 0.99, 0.12, az / l * 0.99] : [ux, 0.12, uz], J = c.urta([P[0] - N[0] * r, limita(y + 0.6, P[1] - r, P[1] + r), P[2] - N[2] * r], N, [ux * d.v, 0, uz * d.v], m, MORBIDO, 0.3); if (J <= 0) continue
      this.corpi.add(g); const persa = Math.min(d.v, J / SCIATORE); d.v = Math.max(d.caduta ? 0 : 0.6, d.v - persa * avanti); if (this.t - g.nato > 0.45 && persa > 0.25 && !this.presoDaPoco(g, 0.5)) { this.suona(c.materia, limita(persa / 5, 0.08, 0.9), P[0], P[2]); this.sbuffo(P[0], y, P[2], ux * d.v * 0.3, uz * d.v * 0.3, 3 + persa * 2 | 0); this.suChi(d, persa, -N[0], -N[2], 'scontro', c.massa < 60) }
    }
  }
  /** Il punto dell'asse di un pezzo più vicino a (x, z), e quanto è spesso lì. */
  vicino(c, x, z) { const { r, a } = c.asse(), p = c.p, q = a[0] * a[0] + a[2] * a[2], t = q > 1e-6 ? limita(((x - p[0]) * a[0] + (z - p[2]) * a[2]) / q, -1, 1) : 0; return { P: [p[0] + a[0] * t, p[1] + a[1] * t, p[2] + a[2] * t], r } }

  /** Quello che un pezzo in moto trova sulla sua strada: tronchi, oggetti piantati, gente, muri, altri pezzi. Ci sbatte, e se porta abbastanza energia li piega o li butta giù. */
  strada(g, dt, gente, S) {
    const c = g.c, v = Math.hypot(c.v[0], c.v[2]); if (v < 0.7) return; const m = c.massa, M = this.M, tondo = (x, z, R, alto, base, massa = Infinity, V0 = [0, 0, 0]) => {
      if (Math.abs(x - c.p[0]) > c.raggio + R || Math.abs(z - c.p[2]) > c.raggio + R) return 0
      const { P, r } = this.vicino(c, x, z), dx = P[0] - x, dz = P[2] - z, l = Math.hypot(dx, dz) || 1e-3; if (l > r + R || P[1] - r > base + alto) return 0
      const N = [dx / l, 0, dz / l], K = [P[0] - N[0] * r, P[1], P[2] - N[2] * r], prima = -(c.punto(...K).reduce((s, q, i) => s + (q - V0[i]) * N[i], 0)); if (massa === Infinity) { c.p[0] += N[0] * (r + R - l); c.p[2] += N[2] * (r + R - l) } if (prima < 0.15) return 0
      const J = c.urta(K, N, V0, massa, 0.12, 0.3); this.tocco = { ux: -N[0], uz: -N[2], x: K[0], z: K[2], y: K[1], J }; return prima }
    for (const a of M.boschi?.carico?.attorno ?? []) { if (a.h < PIEGHEVOLE) continue; const u = tondo(a.x, a.z, 0.08 + 0.013 * a.h, a.h * 0.8, a.y); if (u > 0.8) { const T = this.tocco, s = M.boschi.carico.trova(a.x, a.z, 0.05); this.suona('legno', limita(u * Math.sqrt(m) / 40, 0.05, 1), a.x, a.z); if (s && !s.rotto && m * u * u > 60) M.boschi.carico.colpo(s, 0.5 * m * u * u, T.ux, T.uz, u) } }
    for (const q of [...this.S.vicini(c.p[0], c.p[2])]) { const e = q.e, K = q.r && SCHEDE[e.s.nome]; if (!K) continue; const u = tondo(q.x, q.z, Math.min(q.r, 0.3), this.misure(e.s).alto, e.y); if (u < 0.5) continue; const T = this.tocco, k = calcola(K, { v: u, massa: m }); this.suona(K.materia, limita(u * Math.sqrt(m) / 40, 0.05, 1), q.x, q.z, k.grado === 3); if (this.presoDaPoco(e, 0.3)) continue; if (k.grado < 2) this.piega(e, T.ux, T.uz, k); else if (k.grado === 2 && K.cede === 'snodo') this.corica(e, { ux: T.ux, uz: T.uz, v: u * m / (m + K.massa), x: q.x, z: q.z }); else this.parte(e, { ux: T.ux, uz: T.uz, v: k.resta, massa: m, x: q.x, z: q.z, rotto: k.grado === 3, alla: limita(T.y - e.y, 0.1, 1.5) }) }
    if (gente && S) for (const n of gente.lista) { if (!n.vivo || Math.abs(n.x - c.p[0]) > 3 || Math.abs(n.z - c.p[2]) > 3) continue; if (protetto(n)) { tondo(n.x, n.z, 0.45, 1.7, n.y ?? this.h(n.x, n.z)); continue } /* rimbalza via come da un palo, prima di toccarlo */ const u = tondo(n.x, n.z, 0.24, n.giu || n.azione?.terra ? 0.4 : 1.6, n.y ?? this.h(n.x, n.z), 60); if (u < 0.8 || this.presoDaPoco(n, 1.2)) continue; const T = this.tocco, b = T.J / 74; this.suona('corpo', limita(b / 4, 0.06, 0.9), n.x, n.z); if (b < 0.7) { n.tregua = Math.max(n.tregua ?? 0, 1); S.R?.extra?.vivi?.H.urtato(n); continue } this.travolge(n, T.ux * b * 1.4, T.uz * b * 1.4, b, S) }
    if (v > 1 && c.p[1] - this.h(c.p[0], c.p[2]) < 3) { M.senzaAlberi = this.S.soloMuti = true; const u = M.urto(c.p[0], c.p[2]); M.senzaAlberi = this.S.soloMuti = false; if (u && g.prima) { c.p[0] = g.prima[0]; c.p[2] = g.prima[1]; c.v[0] *= -0.12; c.v[2] *= -0.12; for (let i = 0; i < 3; i++) c.w[i] *= 0.5; this.suona(c.materia, limita(v * Math.sqrt(m) / 40, 0.05, 1), c.p[0], c.p[2]) } else if (!u) g.prima = [c.p[0], c.p[2]] }
    for (const o of this.giu) { // un pezzo contro l'altro
      if (o === g || (o.R === g.R && this.t - g.nato < 0.5) || (this.corpi.has(o) && o.nato + (o.id ?? 0) < g.nato)) continue; const b = o.c, D = Math.hypot(b.p[0] - c.p[0], b.p[1] - c.p[1], b.p[2] - c.p[2]); if (D > b.raggio + c.raggio) continue
      const A1 = c.asse(), B1 = b.asse(); let min = 1e9, X = null, Y = null; for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) { const p = c.p.map((w, k) => w + A1.a[k] * i), q = b.p.map((w, k) => w + B1.a[k] * j), l = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); if (l < min) { min = l; X = p; Y = q } }
      if (min > A1.r + B1.r || min < 1e-3) continue; const N = X.map((w, k) => (w - Y[k]) / min), P = Y.map((w, k) => w + N[k] * B1.r), J = c.urta(P, N, b.punto(...P), 1 / b.leggero(P, N), 0.15, 0.3); if (J > 0) { b.spingi(N.map((n) => -n * J), ...P); this.corpi.add(o); this.suona(c.materia, limita(J / 40, 0.05, 0.7), P[0], P[2]) }
    }
  }
  /** Il segno che lascia: dove tocca la neve si schiaccia sotto di lui (src/impronta.js), si alzano gli orli, e se corre davanti si ammucchia e schizza. */
  segno(g, dt) {
    const c = g.c, F = this.M.fx, I = F?.impronta; if (!F || this.lontano(c.p[0], c.p[2]) > 45) return; const v = Math.hypot(c.v[0], c.v[2]); if (!c.aTerra) { g.penna.ult = null; return }
    if (I && c.scavo > 0.012 && !(Math.abs(this.M.mossa?.quanto(c.p[0], c.p[2]) ?? 0) > 0.04) && (g.segnato === undefined || Math.hypot(c.p[0] - g.segnato[0], c.p[2] - g.segnato[1]) > 0.09 || c.botta > 1 || c.dorme)) { g.segnato = [c.p[0], c.p[2]]; const { r, a } = c.asse(), giu = Math.min(r, 0.3); I.premi(c.p[0] - a[0], c.p[1] - a[1], c.p[2] - a[2], c.p[0] + a[0], c.p[1] + a[1], c.p[2] + a[2], giu, r - giu, c.scavo + 0.05); this.premuto = true }
    if (v > 1.4 && (g.schizza = (g.schizza ?? 0) - v * dt) < 0) { g.schizza = 0.35; const y = this.h(c.p[0], c.p[2]), n = Math.min(5, 1 + v * 0.35 + c.scavo * 12) | 0; this.sbuffo(c.p[0] + c.v[0] * 0.05, y, c.p[2] + c.v[2] * 0.05, c.v[0] * 0.8, c.v[2] * 0.8, n, 0.8); if (c.scavo > 0.02 && c.massa > 5) F.zolle?.lancia(c.p[0], y + 0.05, c.p[2], c.v[0] * 0.7 + tra(-0.6, 0.6), tra(0.5, 1.6), c.v[2] * 0.7 + tra(-0.6, 0.6), tra(0.02, 0.06), 8) }
  }
  /** Quanto passa vicino a (px, pz) il tratto appena fatto. */
  passa(px, pz, x0, z0, d) { const mx = d.x - x0, mz = d.z - z0, q = mx * mx + mz * mz, t = q ? limita(((px - x0) * mx + (pz - z0) * mz) / q, 0, 1) : 1; return Math.hypot(px - x0 - mx * t, pz - z0 - mz * t) }
  presoDaPoco(k, quanto = 0.6) { const t = this.giaPreso.get(k); if (t !== undefined && this.t - t < quanto) return true; this.giaPreso.set(k, this.t); if (this.giaPreso.size > 60) this.giaPreso.delete(this.giaPreso.keys().next().value); return false }

  alberi(d, x0, z0, ux, uz, su, ripresa = false) {
    const folto = this.M.mughi?.folto; if (folto && !ripresa) d.v = Math.max(Math.min(d.v, 1.2), d.v - folto * Math.hypot(d.x - x0, d.z - z0) * (0.06 + 0.012 * d.v)) // nei mughi si passa, ma tengono
    const C = this.M.boschi?.carico, qui = C?.attorno; if (!qui?.length) return false
    for (const a of qui) {
      const piccolo = a.h < PIEGHEVOLE, r = piccolo ? 0.40 + 0.030 * a.h : 0.36 + 0.013 * a.h
      if (su > a.h * 0.85 || Math.abs(d.x - a.x) > r + Math.abs(d.x - x0) || Math.abs(d.z - a.z) > r + Math.abs(d.z - z0)) continue
      const urto = toccaCerchio(x0, z0, d.x, d.z, a.x, a.z, r); if (!urto) continue
      const s = C.trova(a.x, a.z, 0.05); if (!s || s.rotto) continue
      if (this.primaBarriera(d, x0, z0, urto.t)) return true
      const { nx, nz, pieno } = urto, v = d.v, vn = v * pieno, E = 0.5 * SCIATORE * vn * vn
      if (piccolo) { if (this.presoDaPoco(s.k)) continue; const q = C.alberello(s, E, ux, uz, v); d.v = Math.max(d.caduta ? 0 : 0.8, d.v - q.persa); this.conti[q.rotto ? 'rotti' : 'piegati']++; this.suona('legno', Math.min(1, vn / 13), a.x, a.z, q.rotto); this.sbuffo(a.x, a.y + 0.5, a.z, ux * v * 0.4, uz * v * 0.4, 6 + v | 0); this.suChi(d, q.persa * BOSCO, nx, nz); return true }
      const persa = this.contro(d, a.x, a.z, r, nx, nz, ux, uz, urto)
      if (vn > 0.8 && !this.presoDaPoco(s.k, 0.4)) { C.colpo(s, E, ux, uz, v); this.suona('legno', Math.min(1, vn / 12), a.x, a.z); this.sbuffo(a.x + nx * r, a.y + 0.9, a.z + nz * r, nx * 2, nz * 2, 5 + vn | 0); this.suChi(d, persa * (this.t - (this.botta ?? -9) < 3 ? BOSCO * 0.6 : BOSCO), nx, nz); this.botta = this.t } return true
    }
    return false
  }

  cose(d, x0, z0, ux, uz, su) {
    let primo, v
    for (const q of this.S.vicini(d.x, d.z)) {
      if (!q.r || !q.e || !SCHEDE[q.e.s.nome]) continue
      const urto = toccaCerchio(x0, z0, d.x, d.z, q.x, q.z, q.r + LARGO)
      if (!urto || (primo && urto.t >= primo.t) || su > this.misure(q.e.s).alto * 0.9) continue
      primo = urto; v = q
    }
    if (primo) {
      if (this.primaBarriera(d, x0, z0, primo.t)) return true
      const { nx, nz, pieno } = primo, e = v.e, K = SCHEDE[e.s.nome], v0 = d.v
      if (!pieno) { this.contro(d, v.x, v.z, v.r + LARGO, nx, nz, ux, uz, primo); return true }
      const c = calcola(K, { v: v0, pieno }), fuori = limita((v.x - d.x) * -uz + (v.z - d.z) * ux, -0.4, 0.4); let persa = c.persa, passa = false
      if (c.grado < 2) { persa = this.contro(d, v.x, v.z, v.r + LARGO, nx, nz, ux, uz, primo); if (!this.presoDaPoco(e, 0.3)) { this.piega(e, ux, uz, c); this.ammacca(e, d.x, this.h(v.x, v.z) + 0.9, d.z, ux, uz, c.energia, K.cede === 'snodo' ? 'gomma' : K.materia) // i pali di ferro hanno il materasso attorno
        this.conti[c.grado ? 'piegati' : 'sfiorati']++ } }
      else {
        passa = true; this.conti[c.grado === 3 ? 'rotti' : 'staccati']++; const rotto = c.grado === 3, vn = v0 * pieno
        if (!rotto && K.cede === 'snodo') { this.corica(e, { ux, uz, v: c.resta, fuori, x: v.x, z: v.z }); persa = Math.min(vn, vn - c.resta + c.resta * 0.33 * K.massa / (SCIATORE + 0.33 * K.massa) * 2) } // un palo che gira sul piede pesa un terzo; poi te lo trascini sotto
        else { const R = this.parte(e, { ux, uz, v: c.resta, massa: SCIATORE, fuori: K.massa > 30 ? 0 : fuori, x: K.massa > 30 ? d.x : v.x, z: K.massa > 30 ? d.z : v.z, rotto }); persa = Math.min(vn, vn - c.resta + R.J / SCIATORE) }
        const vx = ux * v0 + nx * persa, vz = uz * v0 + nz * persa
        const dx = d.x - x0, dz = d.z - z0
        this.prosegui(d, x0 + primo.t * dx, z0 + primo.t * dz, vx, vz, (1 - primo.t) * Math.hypot(dx, dz) / (v0 || 1))
        this.velocita(d, vx, vz); if (!d.caduta) d.v = Math.max(0.6, d.v)
      }
      this.suona(K.materia, limita(v0 * pieno / 14, 0.05, 1), v.x, v.z, c.grado === 3); this.sbuffo(v.x, this.h(v.x, v.z) + 0.1, v.z, ux * v0 * 0.35, uz * v0 * 0.35, 3 + v0 * 0.6 | 0); this.suChi(d, persa, nx, nz, passa ? 'scontro' : 'urto', passa && K.massa < 120); return true
    }
    return false
  }

  // ───────── Oggetti piantati
  /** Le misure vere di un modello, senza il mucchietto di neve ai piedi. */
  // Riparti dall'ultimo contatto, col solo tempo residuo. In questo tratto
  // non si devono ripetere calci ai detriti, effetti o controlli delle missioni.
  prosegui(d, x, z, vx, vz, dt) {
    d.x = x + vx * dt; d.z = z + vz * dt
    this.ultimo = { d, x, z, dt, fineX: d.x, fineZ: d.z }
  }
  residuo(d, x0, z0) {
    let ultimo = null
    for (let i = 0; i < 3; i++) {
      const dx = d.x - x0, dz = d.z - z0, l = Math.hypot(dx, dz)
      if (l < 1e-6 || d.aria) break
      const ux = dx / l, uz = dz / l
      this.ultimo = null
      if (!this.alberi(d, x0, z0, ux, uz, 0, true) && !this.cose(d, x0, z0, ux, uz, 0)) {
        const m = this.ostacolo(d.x, d.z)
        if (!m) break
        if (!this.muro(d, x0, z0, ux, uz, m)) {
          d.v = 0
          this.prosegui(d, x0, z0, 0, 0, 0)
        }
      }
      if (!this.ultimo) break
      ultimo = this.ultimo
      x0 = ultimo.x; z0 = ultimo.z
      if (i === 2) { d.v = 0; this.prosegui(d, x0, z0, 0, 0, 0); ultimo = this.ultimo }
    }
    this.ultimo = null
    return ultimo
  }
  // Il tratto fino alla barriera è il solo sul quale cercare oggetti.
  // Interroga la griglia solo se è stato trovato un ostacolo.
  primaBarriera(d, x0, z0, t) {
    const b = this.M.barriere
    return b && !b.presa && !(b.lascia > 0) && b.tocca?.(x0, z0, d.x, d.z, d.y ?? undefined)?.tempo <= t
  }
  ostacolo(x, z) {
    this.M.senzaAlberi = this.S.soloMuti = true
    try { return this.M.urto(x, z) }
    finally { this.M.senzaAlberi = this.S.soloMuti = false }
  }
  misure(s) {
    if (s.misure) return s.misure; if (!s.o) this.S.apri(s); const g = s.o[0].geometry, p = g.attributes.position, k = g.attributes.grana, a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]
    for (let i = 0; i < p.count; i++) { if (Math.floor(k.getZ(i) / 16) % 8 > 3) continue; const q = [p.getX(i), p.getY(i), p.getZ(i)]; if (q[1] < 0) q[1] = 0; for (let j = 0; j < 3; j++) { a[j] = Math.min(a[j], q[j]); b[j] = Math.max(b[j], q[j]) } }
    return (s.misure = { a, b, alto: b[1], c: a.map((x, j) => (x + b[j]) / 2), mezzi: a.map((x, j) => Math.max(0.02, (b[j] - x) / 2)) })
  }
  /** I punti sporgenti veri del pezzo fra a e b, attorno al suo centro. */
  punti(s, a, b, c, scala) {
    const chi = [...a, ...b].map((x) => x.toFixed(2)).join() + scala, M = (s.sporge ??= new Map()); let L = M.get(chi); if (L) return L; const g = s.o[0].geometry, p = g.attributes.position, k = g.attributes.grana, P = []
    for (let i = 0; i < p.count; i++) { if (Math.floor(k.getZ(i) / 16) % 8 > 3) continue; const x = [p.getX(i), Math.max(0, p.getY(i)), p.getZ(i)]; if (x.every((w, j) => w >= a[j] - 0.01 && w <= b[j] + 0.01)) P.push(x.map((w, j) => w * scala - c[j])) }
    L = sporgenti(P); if (L.length < 4) L = Array.from({ length: 8 }, (_, i) => [0, 1, 2].map((j) => (i >> j & 1 ? b[j] : a[j]) * scala - c[j])); if (M.size > 40) M.clear(); M.set(chi, L); return L
  }
  /** Su che cosa può appoggiarsi un pezzo: la neve, gli edifici vicini, e tutto il resto che è per terra. */
  attorno(c) {
    const F = this.M.persone?.sfuse, A = F ? F.attorno(c.p[0], c.p[2], c.raggio) : { piani: [], zuppe: [] }, corpi = [...(F?.grossi ?? [])]; for (const g of this.giu) if (g.c !== c) corpi.push(g.c); return { altezza: this.h, neve: this.neve, piani: A.piani, zuppe: A.zuppe, corpi }
  }
  base(e, q) { q.setFromAxisAngle(SU, e.giro); if (e.storto) q.premultiply(Q2.setFromAxisAngle(A.set(Math.cos(e.verso), 0, Math.sin(e.verso)), e.storto)); return q }
  /** Chi sta attaccato allo stesso palo (le frecce dei bivi). */
  insieme(e) { return e.con ? [e, ...e.con] : [e] }
  /** Oscilla o resta storto: una molla alla base. */
  piega(e, ux, uz, c) {
    let m = this.mossa(e); if (!m) { m = { e, a: 0, w: 0, resta: 0, ax: ux, az: uz, tutti: this.insieme(e).map((q) => ({ q, x: q.x, y: q.y, z: q.z, base: this.base(q, new THREE.Quaternion()) })), alto: this.misure(e.s).alto }; e.mossa = m } this.mosse.add(m) // anche se si era già fermato, storto
    const K = SCHEDE[e.s.nome], larga = this.misure(e.s).mezzi[0] > 0.6 ? 0.55 : 1; m.ax = ux; m.az = uz; m.w += Math.min(8, c.piega * 9) * larga; m.resta = limita(m.resta + (c.grado ? c.piega * 0.42 * larga * (1 - ({ plastica: 1, legno: 0.8, metallo: 0.3 }[K.materia] ?? 1)) : 0), 0, 0.75)
  }
  mossa(e) { return e.mossa && this.mosse.has(e.mossa) ? e.mossa : e.mossa ?? null }
  muoviMosse(dt) {
    for (const m of this.mosse) {
      const P = m.tutti[0], fermo = m.giu ? this.cerniera(m, P, dt) : molla(m, dt, 230 / Math.max(0.8, m.alto * 0.7), 3.2); Q2.setFromAxisAngle(A.set(m.az, 0, -m.ax), m.a); if (m.yaw) Q2.multiply(Q.setFromAxisAngle(SU, m.yaw))
      for (const { q, x, y, z, base } of m.tutti) { V.set(x - P.x, y - P.y, z - P.z).applyQuaternion(Q2); q.x = P.x + V.x; q.y = P.y + V.y; q.z = P.z + V.z; (q.Q ??= new THREE.Quaternion()).copy(Q2).multiply(base); this.S.tocca(q.s, q) }
      if (fermo) { this.mosse.delete(m); if (!m.resta && !m.giu) { for (const { q, x, y, z } of m.tutti) { q.Q = null; q.x = x; q.y = y; q.z = z; this.S.tocca(q.s, q) } m.e.mossa = null } }
    }
  }
  /** La cerniera di ferro che cede: il peso lo tira giù, il metallo che si snerva lo trattiene, la neve lo ferma. */
  cerniera(m, P, dt) {
    const e = 1.4, g = (this.h(P.x + m.ax * e, P.z + m.az * e) - this.h(P.x, P.z)) / e, fino = Math.PI / 2 - Math.atan(g) - 0.035, n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n
    for (let i = 0; i < n; i++) { m.w += (14.7 / m.alto * Math.sin(m.a) * (m.sbattuto ? 1.6 : 1) - (m.w > 0 && !m.sbattuto ? 9 + 26 / m.alto : 0) * (m.a < fino - 0.25 ? 1 : 0.2)) * h; if (!m.sbattuto && m.w <= 0 && m.a > 0.95) m.sbattuto = true; // oltre i 55 gradi la cerniera non lo regge più
      if (m.w < 0 && m.a < fino - 0.01 && !m.sbattuto) m.w = 0; m.a += m.w * h
      if (m.a >= fino) { m.a = fino; if (m.w > 1.2) { const v = m.w * m.alto * 0.6; for (let k = 1; k < 5; k++) { const l = m.alto * k / 4.4, x = P.x + m.ax * l, z = P.z + m.az * l, y = this.h(x, z); this.strappo(x, y, z, m.ax * v * 0.15, m.az * v * 0.15, 2) } this.suona('metallo', limita(v / 14, 0.1, 1), P.x + m.ax, P.z + m.az); m.sbattuto = true; if (this.M.fx?.impronta) { const l = m.alto * 0.92, x = P.x + m.ax * l, z = P.z + m.az * l; this.M.fx.impronta.premi(P.x + m.ax * 0.3, this.h(P.x, P.z) + 0.02, P.z + m.az * 0.3, x, this.h(x, z) + 0.02, z, 0.09, 0, 0.12); this.premuto = true } } m.w = m.w > 2 ? -m.w * 0.13 : 0 } }
    m.yaw = m.storce * limita(m.a / 1.1, 0, 1); return Math.abs(m.w) < 0.02 && (m.a >= fino - 0.02 || !m.sbattuto) && m.a > 0
  }
  /** Un palo di ferro non si spezza: cede alla base e si corica in avanti, storto, e resta attaccato lì. Se il colpo era poco si ferma a metà strada. */
  corica(e, { ux, uz, v, fuori = 0, x = e.x, z = e.z }) {
    this.piega(e, ux, uz, { piega: 0, grado: 1 }); const m = e.mossa, alto = m.alto, R = { x: e.x, z: e.z, t: this.t, spenti: [], copie: [], ost: [], torna: () => { for (const { q } of m.tutti) q.modo = 0; e.acceso = true; this.rimetti(e) } }
    for (const { q } of m.tutti) { q.modo = 4; for (const o of q.ost ?? []) { R.ost.push([o, o.r]); o.r = 0 } } // il mucchietto di neve al piede resta giù
    for (const { q } of m.tutti) this.davanti(q.s); const largo = this.misure(e.s).mezzi[0]; this.ammacca(e, x + uz * fuori, this.h(x, z) + 0.9, z - ux * fuori, ux, uz, 42 * v * v); Object.assign(m, { giu: true, w: Math.max(m.w, Math.min(15, v / 0.95)), storce: limita(-fuori * (largo > 0.6 ? 0.5 : 1.7) + tra(-0.12, 0.12), -0.7, 0.7), yaw: 0 })
    this.strappo(x, this.h(x, z), z, ux * v * 0.4, uz * v * 0.4, 5); this.storia.push(R); return R
  }
  /** Il segno del colpo nella forma: la lamiera resta ammaccata, la gomma e i materassi tornano, la stoffa si affloscia. (x, y, z) dove, (ux, uz) il verso, E i joule. */
  ammacca(e, x, y, z, ux, uz, E, materia = SCHEDE[e.s.nome].materia) {
    const D = AMMACCA[materia]; if (!D || e.s.pieghe || E < 30) return; const c = Math.cos(e.giro), s = Math.sin(e.giro), T = this.misure(e.s), dx = (x - e.x) / e.scala, dz = (z - e.z) / e.scala, f = (v, j) => limita(v, T.a[j], T.b[j])
    let X = dx * c - dz * s, Y = f((y - e.y) / e.scala, 1), Z = dx * s + dz * c; const ax = ux * c - uz * s, az = ux * s + uz * c; if (materia === 'stoffa') { X = T.c[0]; Y = T.b[1] * 0.75; Z = T.c[2] } else { for (let k = 0; k < 12 && X >= T.a[0] && X <= T.b[0] && Z >= T.a[2] && Z <= T.b[2]; k++) { X -= ax * 0.12; Z -= az * 0.12 } X = f(X, 0); Z = f(Z, 2) } // sulla faccia da cui arriva il colpo
    const prof = Math.max(D.quanto(E), e.danno?.torna ? 0 : e.danno?.prof ?? 0), nuovo = !e.danno; e.danno = { x: X, y: Y, z: Z, giro: materia === 'stoffa' ? 64 : Math.round((Math.atan2(ax, az) / (2 * Math.PI) + 1) % 1 * 64) % 64, prof, largo: D.largo, torna: D.torna }
    if (D.torna) this.ammaccati.add(e); else if (nuovo) this.storia.push({ x: e.x, z: e.z, t: this.t, spenti: [], copie: [], ost: [], torna: () => { e.danno = null; this.rifai(e.s) } }); this.S.tocca(e.s, e)
  }
  /** Gomma e materassi riprendono la forma: svelti all'inizio, poi piano. */
  rigonfia(dt) { for (const e of this.ammaccati) { const D = e.danno; if (!D || !D.torna || (D.prof *= Math.exp(-dt * D.torna)) < 0.004) { if (D?.torna) e.danno = null; this.ammaccati.delete(e) } this.S.tocca(e.s, e) } }
  rimetti(e) { const m = e.mossa; if (!m) return; this.mosse.delete(m); for (const { q, x, y, z } of m.tutti) { q.x = x; q.y = y; q.z = z; q.Q = null } e.mossa = null }
  /** Il piede strappato, o la botta a terra: zolle e polvere. */
  strappo(x, y, z, vx, vz, n) { this.sbuffo(x, y, z, vx, vz, n + 2, 1.1); const Z = this.M.fx?.zolle; if (Z) for (let i = 0; i < n; i++) Z.lancia(x + tra(-0.15, 0.15), y + 0.08, z + tra(-0.15, 0.15), vx * tra(0.1, 0.7) + tra(-0.8, 0.8), tra(0.7, 2.3), vz * tra(0.1, 0.7) + tra(-0.8, 0.8), tra(0.025, 0.075), 10) }
  /**
   * Si stacca da terra (o si spezza): gli originali si spengono e tengono il posto, a muoversi sono delle copie, corpi rigidi veri.
   * Con `v` e `massa` chi arriva spinge nel punto che tocca (alto `alla` metri, spostato di `fuori`), e la cosa gira e va come deve; senza, è un colpo d'aria che porta tutto a `via`.
   */
  parte(e, { ux, uz, via = 0, v = 0, massa = 0, x = e.x, z = e.z, rotto = false, alla = 0.85, fuori = 0 }) {
    const nome = e.s.nome, K = SCHEDE[nome], T = this.misure(e.s), R = { x: e.x, z: e.z, t: this.t, spenti: [], copie: [], ost: [], pezzi: [], torna: null, J: 0 }, y0 = this.h(x, z), serie = new Set(), gruppo = this.insieme(e); if (e.mossa) { this.mosse.delete(e.mossa) }
    const intero = K.cede === 'snodo' || K.materia === 'stoffa', C = [x + uz * fuori, 0, z - ux * fuori] // dove tocca chi arriva
    let vp = v, corpoCapo = null; if (massa && !rotto) this.ammacca(e, C[0], y0 + Math.min(alla, T.alto * 0.7), C[2], ux, uz, 0.5 * massa * v * v)
    for (const q of gruppo) {
      const s = q.s, Tq = this.misure(s), capo = q === e; q.acceso = false; R.spenti.push(q); serie.add(s); for (const o of q.ost ?? []) { R.ost.push([o, o.r]); o.r = 0 }
      const inX = Tq.mezzi[0] > 0.35 && Tq.alto < 1.3, cg = Math.cos(q.giro), sg = Math.sin(q.giro), qui = ((C[0] - q.x) * cg - (C[2] - q.z) * sg) / q.scala
      // una panca si rompe dove la prendi; un palo di legno dove lavora di più, poco sopra la neve
      const taglio = inX ? limita(qui, -0.55 * Tq.mezzi[0], 0.55 * Tq.mezzi[0]) + tra(-0.06, 0.06) : tra(0.16, 0.42) * Math.min(1.5, Tq.alto) * (K.materia === 'legno' ? 0.75 : 1), f = K.materia === 'legno' ? 0.25 : 0 // la parte dopo la virgola dice al disegno come si rompe: a fibre o netto
      const pezzi = !(rotto && capo) || intero ? [[4, 0, Tq.a, Tq.b]] : inX ? [[5 + f, taglio, Tq.a, [taglio, Tq.b[1], Tq.b[2]]], [6 + f, taglio, [taglio, Tq.a[1], Tq.a[2]], Tq.b]] : [[2 + f, taglio, null, null], [3 + f, taglio, [Tq.a[0], taglio, Tq.a[2]], Tq.b]]
      for (const [modo, t, a, b] of pezzi) {
        const k = { ...q, acceso: true, modo, taglio: t, ost: null, con: null, mossa: null, Q: this.base(q, new THREE.Quaternion()), liv: -1 }; if (q.Q) k.Q.copy(q.Q); if (q.piega) k.piega = new Float32Array(q.piega); s.lista.push(k); R.copie.push([s, k]); if (!a) { this.dondola(k, ux, uz, 0.05 + 0.09 * Math.random()); continue } // il moncone resta piantato, un po' storto
        const c = a.map((w, j) => (w + b[j]) / 2 * q.scala), mezzi = a.map((w, j) => Math.max(0.02, (b[j] - w) / 2 * q.scala)), quota = V.fromArray(c).applyQuaternion(k.Q), parte = pezzi.length > 1 ? Math.max(0.2, (inX ? mezzi[0] / Tq.mezzi[0] : mezzi[1] / Tq.mezzi[1])) : 1, m = Math.max(0.5, K.massa / gruppo.length * (capo && gruppo.length > 1 ? 1.4 : 1) * parte)
        const corpo = new Corpo({ p: [q.x + quota.x, q.y + quota.y, q.z + quota.z], q: k.Q.toArray(), mezzi, massa: m, materia: K.materia, aria: nome === 'striscione' || nome === 'porta' ? 0.5 : 0.08 }), g = { s, e: k, c: corpo, cc: c, R, nato: this.t, penna: { ult: null } }; R.pezzi.push(g); this.giu.add(g)
        corpo.punti = this.punti(s, a, b, c, q.scala); corpo.pezzi = intera(mezzi); corpo.raggio = Math.max(corpo.raggio * 0.5, ...corpo.punti.map((o) => Math.hypot(...o))) // tocca con i suoi punti veri: mezza panca ha le gambe da una parte sola, e dall'altra va giù
        if (capo) corpoCapo ??= corpo
        const spinta = v || via
        if (K.massa < 6 && mezzi[1] > 0.5 && !Tq.basso) { const w = Math.min(7, spinta * tra(0.36, 0.5)); corpo.v = [ux * spinta * 0.6, 0.3, uz * spinta * 0.6]; corpo.w = [uz * w, tra(-1.5, 1.5), -ux * w]; if (massa) { R.J += m * spinta * 0.6 } } // un palo piantato prima si corica in avanti attorno al piede, poi il piede esce: cade nel verso della corsa, non all'indietro
        else if (!capo && corpoCapo && corpoCapo !== corpo) { corpo.v = corpoCapo.punto(...corpo.p); corpo.w = corpoCapo.w.map((w) => w * tra(0.5, 1.1) + tra(-1.2, 1.2)) } // era attaccato al palo: parte con la velocità che aveva lì
        else if (massa) { // chi arriva tocca il pezzo nel punto più vicino a sé: di lì viene la spinta, e da quanto è fuori centro viene il giro
          const H = Math.min(alla, (q.y - y0) + Tq.alto * q.scala * 0.72), l = corpo.torna(C[0] - corpo.p[0], y0 + H - corpo.p[1], C[2] - corpo.p[2]).map((w, j) => limita(w, -mezzi[j], mezzi[j])), r = corpo.gira(...l), P = r.map((w, j) => w + corpo.p[j])
          const J = corpo.urta(P, [ux * 0.985, 0.17, uz * 0.985], [ux * vp, 0, uz * vp], massa, MORBIDO, 0.35); vp = Math.max(0, vp - J / massa); R.J += J
        } else { corpo.v = [ux * via * tra(0.8, 1), 0.4 + via * 0.08, uz * via * tra(0.8, 1)]; const w = via * 0.35; corpo.w = [uz * w + tra(-1, 1), tra(-1.5, 1.5), -ux * w + tra(-1, 1)] }
        this.corpi.add(g); this.posa(g); if (this.corpi.size > MISURE.svegli) { const p = this.corpi.values().next().value; p.c.dorme = true; this.corpi.delete(p) }
      }
    }
    if (rotto && !intero) this.pezzi(K, C[0], y0 + Math.min(0.6, T.alto * 0.5), C[2], ux * (v || via), uz * (v || via), e.colore, T)
    this.strappo(x, y0, z, ux * (v || via) * 0.5, uz * (v || via) * 0.5, K.libero ? 2 : 6)
    for (const s of serie) { this.davanti(s); this.rifai(s) } this.storia.push(R); return R
  }
  /** Quello che sta in una buca si disegna prima del coperchio che la nasconde (vedi solchi.js). */
  davanti(s) { if (!s.o) this.S.apri(s); for (const o of s.o) o.renderOrder = -29 }
  dondola(e, ux, uz, a) { Q2.setFromAxisAngle(A.set(uz, 0, -ux), a); e.Q.premultiply(Q2) }
  pezzi(K, x, y, z, vx, vz, colore, T) {
    const v = Math.hypot(vx, vz); for (const [nome, n] of Object.entries(K.pezzi ?? {})) for (let i = 0; i < n; i++) { const l = nome === 'asse' ? tra(0.25, 0.8) : nome === 'tubo' ? tra(0.18, 0.55) : tra(0.6, 1.2), tinto = nome === 'asse' ? COLORE.legno : nome === 'lamiera' ? '#c9ced2' : colore && colore !== '#ffffff' ? colore : COLORE[K.materia]
      this.schegge.lancia(nome, x + tra(-0.45, 0.45), y + tra(-0.25, 0.35), z + tra(-0.45, 0.45), vx * tra(0.25, 0.85) + tra(-1.1, 1.1), tra(0.3, 1.6) + v * 0.05, vz * tra(0.25, 0.85) + tra(-1.1, 1.1), { colore: tinto, scala: nome === 'asse' ? [l, 1, 1] : nome === 'tubo' ? [1, l, 1] : [l, 1, l] }) }
    for (let i = 0; i < 9; i++) this.schegge.lancia('coccio', x + tra(-0.2, 0.2), y + tra(-0.2, 0.2), z + tra(-0.2, 0.2), vx * tra(0.2, 0.95) + tra(-1.5, 1.5), tra(0.4, 2.4), vz * tra(0.2, 0.95) + tra(-1.5, 1.5), { colore: COLORE[K.materia], scala: K.materia === 'legno' ? [tra(0.9, 2.6), 0.5, tra(0.12, 0.3)] : [1, 1, 1] })
  }
  rifai(s) { const U = this.S.ultimo; if (U && s.o) this.S.aggiornaSerie(s, U[0], U[1]) }
  posa({ s, e, c, cc }) { Q.fromArray(c.q); e.Q.copy(Q); V.fromArray(cc).applyQuaternion(Q); e.x = c.p[0] - V.x; e.y = c.p[1] - V.y; e.z = c.p[2] - V.z; this.S.tocca(s, e) }

  // ───────── Le paline (bordi.js le disegna per conto suo)
  /** Restituisce quanto è grave: 0-1 si piega e torna su, 2 si sradica, 3 si spezza. */
  palina(q, ux, uz, v, scarto, colore, massa = 0) { // massa: quella del mezzo che ci passa sopra; senza, è chi scia
    const pieno = pienezza(scarto), K = SCHEDE.palina, c = calcola(K, massa ? { v, pieno, massa } : { v, pieno }), d = massa ? null : this.d; this.suona('plastica', limita(v * pieno / 18, 0.06, 0.8), q.x, q.z, c.grado === 3)
    if (d) { d.scossa = Math.max(d.scossa ?? 0, 0.03 + 0.008 * v * pieno); if (!d.caduta && c.persa < 3) d.v = Math.max(0.5, d.v - c.persa) } if (c.grado < 2) { this.conti.sfiorati++; return c.grado }
    const e = { x: q.x, y: q.y, z: q.z, giro: q.giro, scala: q.alta, colore, cima: q.destro ? 1 : 0, stampa: null, gx: q.gx, gz: q.gz, acceso: false, storto: q.pende, verso: q.verso, s: this.palineVia, rgb: new THREE.Color(colore).toArray() }
    this.parte(e, { ux, uz, via: c.via, rotto: c.grado === 3 }).torna = () => { q.via = false }; q.via = true; q.colpo = null; this.conti[c.grado === 3 ? 'rotti' : 'staccati']++; return c.grado
  }
  /** Una porta presa in pieno a più di 95 all'ora si sradica; prima si piega e torna su (src/palo.js). Torna vero se è partita: per il tempo e le penalità conta comunque dove sei passato. */
  porta(q, ux, uz, v, scarto, massa = 0) { const pieno = pienezza(scarto), c = calcola(SCHEDE.porta, massa ? { v, pieno, massa } : { v, pieno }); this.suona('plastica', limita(v * pieno / 16, 0.08, 0.9), q.x, q.z, c.grado === 3); if (this.d && !massa) { this.d.scossa = Math.max(this.d.scossa ?? 0, 0.05 + 0.012 * v * pieno); if (!this.d.caduta) this.d.v = Math.max(1, this.d.v - Math.min(0.45, c.persa)) } if (c.grado < 2) return false; this.parte(q, { ux, uz, via: c.via * 0.8, rotto: c.grado === 3 }); this.conti.staccati++; return true }

  // ───────── Reti e staccionate (barriere.js)
  /** b: dove si è toccato; vn: quanto forte. Vero se la staccionata si è sfondata e si passa. */
  barriera(d, b, vn, ux, uz) {
    const y = this.h(b.px, b.pz), t = b.s.tipo, rete = t === 'rete' || t === 'corda'; if (vn < 0.6 || this.presoDaPoco(b.s, 0.25)) return false; this.suona(rete ? 'stoffa' : t === 'ferro' ? 'metallo' : 'legno', limita(vn / 13, 0.05, 1), b.px, b.pz); if (rete) this.suona('plastica', limita(vn / 26, 0, 0.5), b.px, b.pz)
    d.scossa = Math.max(d.scossa ?? 0, limita(vn * (rete ? 0.035 : 0.07), 0, 0.9)); this.sbuffo(b.px, y + 0.5, b.pz, -b.nx * vn * 0.3, -b.nz * vn * 0.3, Math.min(20, 4 + vn * 1.2) | 0)
    const R = rete ? null : this.pezziVeri?.colpo(b, ux, uz, vn, SCIATORE); this.spesa = R?.spesa; if (R) return R.passa // i suoi pezzi veri: src/urti-pezzi.js
    if (!rete) this.M.brecce?.urtaVetro?.(b.px, y, b.pz, ux, uz, 0.5 * SCIATORE * vn * vn)
    if (t !== 'legno' || b.s.alto > 1.5 || vn < 8.5) return false
    this.sfonda(b, ux, uz, vn); return true
  }
  /** Un varco nella staccionata: le assi vicine al colpo volano via, i pali di fianco restano. */
  sfonda(b, ux, uz, vn, R = 1.05, massa = 0) {
    if (massa) { const q = this.pezziVeri?.colpo(b, ux, uz, vn, massa, R - 0.4); if (q?.passa) return }
    const s = b.s, ferro = s.tipo === 'ferro', y = this.h(b.px, b.pz), p = new THREE.Vector3(), tolti = []
    if (s.dentro) { s.dentro.updateWorldMatrix(true, false); s.dentro.traverse((o) => { const P = o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && o.geometry.attributes.position; if (!P || P.isInterleavedBufferAttribute || P.count > 400000) return; o.geometry.boundingSphere ?? o.geometry.computeBoundingSphere(); const B = o.geometry.boundingSphere; p.set(b.px, y + 0.6, b.pz); o.updateWorldMatrix(true, false); o.worldToLocal(p); if (p.distanceTo(B.center) > B.radius + R) return
      const I = o.geometry.index, prima = [], c = p.clone(), n = I ? I.count : P.count, a = new THREE.Vector3(); for (let i = 0; i < n; i += 3) { let dentro = 0; for (let k = 0; k < 3; k++) { a.fromBufferAttribute(P, I ? I.getX(i + k) : i + k); if (Math.hypot(a.x - c.x, a.z - c.z) < R && a.y > c.y - 0.75 && a.y < c.y + 0.85) dentro++ } if (dentro && I) { prima.push(i, I.getX(i), I.getX(i + 1), I.getX(i + 2)); I.setX(i, 0); I.setX(i + 1, 0); I.setX(i + 2, 0) } } if (prima.length) { I.needsUpdate = true; tolti.push([I, prima]) } }) }
    const tx = -b.nz, tz = b.nx; for (let i = 0; i < (R > 1.5 ? 12 : 8); i++) this.schegge.lancia(ferro ? (i % 3 ? 'tubo' : 'lamiera') : 'asse', b.px + tx * tra(-0.8, 0.8) * R, y + tra(0.35, 1.1), b.pz + tz * tra(-0.8, 0.8) * R, ux * vn * tra(0.4, 0.9) + tra(-1, 1), tra(0.8, 3), uz * vn * tra(0.4, 0.9) + tra(-1, 1), { colore: ferro ? '#aeb5ba' : '#8f6a42', scala: ferro ? [1.4, tra(0.5, 1.4), 1.4] : [tra(0.4, 1.3), 1.5, tra(0.7, 1.3)], gira: 0.7 })
    this.suona(ferro ? 'metallo' : 'legno', 1, b.px, b.pz, true); this.conti.rotti++; (s.varchi ??= []).push([b.px, b.pz]); this.storia.push({ x: b.px, z: b.pz, t: this.t, spenti: [], copie: [], ost: [], torna: () => { s.varchi = null; for (const [I, a] of tolti) { for (let i = 0; i < a.length; i += 4) { I.setX(a[i], a[i + 1]); I.setX(a[i] + 1, a[i + 2]); I.setX(a[i] + 2, a[i + 3]) } I.needsUpdate = true } } })
  }

  /** Un alberello spezzato: schegge chiare dal fusto e aghi. */
  schianto({ x, y, z, dx, dz, v, h }) { for (let i = 0; i < 7; i++) this.schegge.lancia('coccio', x, y, z, dx * v * tra(0.2, 0.8) + tra(-1.5, 1.5), tra(1, 3.5), dz * v * tra(0.2, 0.8) + tra(-1.5, 1.5), { colore: '#d9b98a', scala: [tra(0.8, 1.8), 0.7, 0.35] }) }
  /** Uno scoppio, una palla: tutto quello che sta entro `raggio` prende la sua parte. forza: metri al secondo al centro per una cosa di dieci chili. */
  scoppio(x, z, raggio, forza) {
    this.pezziVeri?.scoppio(x, z, raggio, forza); this.M.mobili?.scoppio(x, z, raggio, forza); this.M.chiosco?.scoppio(x, z, raggio, forza)
    for (const v of this.S.vicini(x, z)) { const e = v.e, K = e && v.r && SCHEDE[e.s.nome]; if (!K) continue; const dx = v.x - x, dz = v.z - z, l = Math.hypot(dx, dz) || 1, k = 1 - l / raggio; if (k <= 0) continue; const ux = dx / l, uz = dz / l, c = calcola(K, { v: forza * k * 1.6, pieno: 1 }); if (c.grado < 2) this.piega(e, ux, uz, c); else if (c.grado === 2 && K.cede === 'snodo') this.corica(e, { ux, uz, v: Math.min(12, forza * k) }); else this.parte(e, { ux, uz, via: Math.min(12, c.via + 60 * k / K.massa), rotto: c.grado === 3 }) }
    for (const g of this.giu) { const [a, , b] = g.c.p, l = Math.hypot(a - x, b - z); if (l < raggio) { this.corpi.add(g); g.c.spingi([(a - x) / (l || 1) * forza * 4, forza * 3, (b - z) / (l || 1) * forza * 4], a, g.c.p[1] - 0.1, b) } }
  }

  // ───────── Persone
  /** I bambini, gli allievi e il loro maestro non li tocca nessuno: tu curvi e freni prima, chi cade scivola di lato, e se un piccolo ti arriva addosso ti scosti tu. Un mezzo frena da solo (urti-mezzi.js, `salva`). */
  cede(dt, d, gente, S) {
    if (!S?.giro?.mezzo) { const L = this.piccoli ??= []; L.length = 0; for (const k of protetti(this.M, gente?.lista, d.x, d.z, 50)) L.push(k); if (L.length) { devia(d, L, dt); for (const k of L) { const dx = d.x - k.x, dz = d.z - k.z, l = Math.hypot(dx, dz), manca = 0.9 - l; if (manca > 0) { const s = Math.min(manca, 3.5 * dt), r = l > 1e-3 ? l : 1; d.x += (l > 1e-3 ? dx : 1) / r * s; d.z += dz / r * s } } } }
    for (const n of gente?.lista ?? []) { const a = n.azione?.terra ? n.azione : null; if (!n.vivo || protetto(n) || !a && !n.giu) continue; const vx = a ? a.vx ?? 0 : n.fx ?? 0, vz = a ? a.vz ?? 0 : n.fz ?? 0, v = Math.hypot(vx, vz); if (v < 0.2) continue
      const m = { x: n.x, z: n.z, vx, vz, raggio: 0.75, frena: 7 }; if (!cedi(m, [...protetti(this.M, gente.lista, n.x, n.z, 6 + v * v / 12)], dt)) continue; if (a) { a.vx = m.vx; a.vz = m.vz } else { n.fx = m.vx; n.fz = m.vz } }
  }
  /** Addosso a qualcuno. I protetti no, mai. I conti: src/scontro.js. */
  persona(n, S) { this.scontri.persona(n, S) }
  /** Travolto da qualcosa: a terra nel verso del colpo. */
  travolge(n, vx, vz, b, S) { if (protetto(n)) return; const y = this.h(n.x, n.z), P = S.R?.extra?.azione?.panico, u = daSpinta(vx, vz, { yaw: n.yaw ?? 0 }), e = { x: n.x, y: y + 1, z: n.z, vx, vy: Math.max(u.vy, 0.4 + b * 0.1), vz, come: 'scontro', forza: limita(b / 7, 0.3, 1.2), k: 0, urto: u }; if (!P) this.ruzzola(n, vx, vz, S.gente); else P.colpito(n, e, S); this.perde(n, e, b) }
  /** Un animale: di striscio barcolla e scappa, in pieno ruzzola nel verso del colpo, poi si rialza zoppicando. Torna vero se è andato a terra. */
  animale(b, d) {
    const l = Math.hypot(b.x - d.x, b.z - d.z) || 0.1, nx = (d.x - b.x) / l, nz = (d.z - b.z) / l, v = d.v, ux = Math.sin(d.rotta), uz = -Math.cos(d.rotta), vn = Math.max(0, -(ux * nx + uz * nz)) * v, peso = Math.max(1, b.S.peso * (b.k ?? 1)), c = scambio(SCIATORE, peso, vn, 0.15)
    this.suona('corpo', limita(vn / 11, 0.1, 1), b.x, b.z); this.sbuffo(b.x, this.h(b.x, b.z) + 0.2, b.z, ux * vn * 0.4, uz * vn * 0.4, 4 + vn | 0); d.v = Math.max(0.8, v - c.a * 0.85); this.suChi(d, c.a, nx, nz, 'scontro')
    const via = Math.min(c.b, 11); if (via < 2.2) { b.C.beccheggio -= 0.12 + 0.08 * via; b.x += -nx * 0.12 * via; b.z += -nz * 0.12 * via; return null }
    return { vx: -nx * via * 0.75 + ux * via * 0.25, vz: -nz * via * 0.75 + uz * via * 0.25, giu: 0.7 + 0.12 * via }
  }
  /** Una motoslitta ferma o senza guida, presa da chi scia: dondola, striscia, e di fianco e forte si ribalta. q: { m, u, … } di carabinieri.js. */
  slitta(q, d, dt) {
    const u = q.u; q.rol ??= 0; q.vr ??= 0; q.sx ??= 0; q.sz ??= 0
    if (d && !d.aria && d.v > 1 && !this.presoDaPoco(q, 0.8)) {
      const c = Math.cos(u.yaw), s = Math.sin(u.yaw), dx = d.x - u.x, dz = d.z - u.z, lat = dx * c - dz * s, lun = dx * s + dz * c
      if (Math.abs(lat) < 0.75 && Math.abs(lun) < 1.55) {
        const ux = Math.sin(d.rotta), uz = -Math.cos(d.rotta), v = d.v, e = scambio(SCIATORE, 240, v, 0.12), fianco = ux * c - uz * s; q.sx += ux * e.b; q.sz += uz * e.b; q.vr -= fianco * v * 0.42; q.giro = (q.giro ?? 0) + (lun > 0 ? 1 : -1) * fianco * e.b * 0.5
        const l = Math.hypot(dx, dz) || 1; d.v = Math.max(0.6, v - e.a); if (!d.caduta) this.suChi(d, e.a, dx / l, dz / l); this.suona('metallo', limita(v / 13, 0.1, 1), u.x, u.z, v > 11); this.sbuffo(u.x, this.h(u.x, u.z) + 0.2, u.z, ux * 3, uz * 3, 8); if (v > 9) for (let i = 0; i < 4; i++) this.schegge.lancia(i % 2 ? 'lamiera' : 'coccio', u.x, this.h(u.x, u.z) + 0.7, u.z, ux * v * 0.4 + tra(-2, 2), tra(1, 3), uz * v * 0.4 + tra(-2, 2), { colore: i % 2 ? '#c9ced2' : '#1c1e21' })
      } else this.giaPreso.delete(q)
    }
    const f = Math.exp(-dt * 2.4); q.sx *= f; q.sz *= f; u.x += q.sx * dt; u.z += q.sz * dt; if (q.giro) { u.yaw += q.giro * dt; q.giro *= Math.exp(-dt * 3) }
    if (q.rol || q.vr) { const giu = Math.abs(q.rol) > 0.8, meta = giu ? Math.sign(q.rol) * 1.45 : 0; q.vr += ((meta - q.rol) * (giu ? 16 : 60) - q.vr * (giu ? 5 : 4.2)) * dt; q.rol += q.vr * dt; if (Math.abs(q.rol) > 1.5) { q.rol = Math.sign(q.rol) * 1.5; if (Math.abs(q.vr) > 2) this.suona('metallo', 0.6, u.x, u.z); q.vr *= -0.2 } if (!giu && Math.abs(q.rol) < 0.002 && Math.abs(q.vr) < 0.02) q.rol = q.vr = 0 }
    return q.rol
  }
  /** La caduta leggera di gente-pista.js con la spinta vera: niente ferite, e dopo poco è di nuovo in piedi. */
  ruzzola(n, vx, vz, gente) { if (protetto(n)) return; const v = Math.hypot(vx, vz) || 0.1, k = Math.min(1, 6 / v); gente.butta(n, Math.random() < 0.5 ? -1 : 1, n.x - vx / v * 2.4, n.z - vz / v * 2.4); n.fx = vx * k; n.fz = vz * k }
  /** Quello che resta sulla neve dopo un volo. */
  perde(n, e, v) {
    const id = sciDi(n), suoi = SCI[id], esa = (c) => '#' + (c ?? 0xc9ced2).toString(16).padStart(6, '0')
    const perso = n.azione && (n.azione.perso ??= {}), sci = perso && v > 2.2 && !n.tavola && !perso.sci && n.forma !== 'soccorso'
    const asta = perso && v > 2.2 && !perso.asta
    // Un secondo colpo può arrivare quando il primo attacco è già aperto.
    const sganciati = perso?.via
    if (sci) { perso.sci = true; perso.via = [true, true] }
    if (asta) perso.asta = true
    const y = this.h(n.x, n.z), via = (nome, su, k, o) => this.schegge.lancia(nome, n.x + tra(-0.3, 0.3), y + su, n.z + tra(-0.3, 0.3), e.vx * k + tra(-1, 1), 1 + v * 0.3 * Math.random(), e.vz * k + tra(-1, 1), o), T = ['#c0392b', '#1f5fa8', '#e0a020', '#20262c', '#2f8f5b'][(n.i ?? 0) % 5]
    const F = this.M.persone?.sfuse; if (F && n.azione && this.lontano(n.x, n.z) < 40) { // da vicino vola roba vera: i suoi sci, i suoi bastoncini, il telefono, e di rado il casco
      if (sci) for (let i = 0; i < 2; i++) if (!sganciati?.[i]) {
        const k = tra(0.35, 0.8)
        lanciaSci(this, n, i, [e.vx * k + tra(-0.9, 0.9), 1.2 + v * 0.3 * Math.random(), e.vz * k + tra(-0.9, 0.9)])
      }
      if (asta) {
        const g = ASTE.get(id) ?? ASTE.set(id, unite([geometriaBastone(id, 0), laccioSteso(SCI[id]?.c1 ?? 0xd9dde2)])).get(id)
        const o = new THREE.Mesh(g, materiaGente()), k = tra(0.4, 1.1)
        o.castShadow = o.receiveShadow = true; o.frustumCulled = false; o.userData.condivisa = true; this.M.scena.add(o)
        Q.setFromAxisAngle(SU, tra(-0.5, 0.5) - (n.yaw ?? 0)).multiply(Q2.setFromAxisAngle(A.set(1, 0, 0), tra(-0.6, 0.6)))
        const s = F.lancia('bastoncini0', new THREE.Matrix4().compose(V.set(n.x + tra(-0.25, 0.25), y + 0.9, n.z + tra(-0.25, 0.25)), Q, A.setScalar(1)), [e.vx * k + tra(-0.9, 0.9), 1.2 + v * 0.3 * Math.random(), e.vz * k + tra(-0.9, 0.9)], null, { o, scatola: misura(o) }); if (s) s.preda = { di: n, asta: true }
      }
      if (n.tel?.visible) { n.tel.visible = false; F.lancia('telefono', new THREE.Matrix4().makeTranslation(n.x, y + 1.4, n.z), [e.vx + tra(-1, 1), 2, e.vz + tra(-1, 1)]) } if (v > 5 && Math.random() < 0.05 * (v - 4) && !(this.caschi?.length)) n.azione.perso.casco = 'vuole'; if (v > 3) n.azione.perso.lente = v / 6 * tra(0.2, 1.3); return
    }
    if (sci && v > 3.4 && !n.servizio) via('sci', 0.15, tra(0.5, 0.9), { colore: esa(suoi?.c2), gira: 0.7 }); if (v > 2.4) via('bastone', 0.8, tra(0.4, 1.1), { colore: esa(suoi?.asta) }); if (v > 5) via('cappello', 1.6, 1.1, { colore: T })
  }
  /** L'attacco si apre mentre cade (cedimento.js): lo sci parte da dov'è, con la corsa che aveva. */
  sciVia(n, i, c) {
    if (!this.M.persone?.sfuse || n.tavola || n.forma === 'soccorso' || n.azione?.perso?.sci || this.lontano(n.x, n.z) > 45) return
    lanciaSci(this, n, i, [c.vx * tra(0.7, 1.05) + tra(-0.8, 0.8), Math.max(0, c.vy) + tra(0.6, 1.8), c.vz * tra(0.7, 1.05) + tra(-0.8, 0.8)], c)
  }
  /** Chi ruzzola prende dentro gli altri e quello che trova sulla strada. */
  catena(gente, S) {
    for (const n of gente.lista) { const a = n.azione; if (!n.vivo || !a?.terra || a.t > 5) continue; const v = Math.hypot(a.vx ?? 0, a.vz ?? 0); if (v < 1.8) continue; const ux = a.vx / v, uz = a.vz / v
      for (const o of gente.lista) { if (o === n || !o.vivo || o.giu || o.azione?.terra || protetto(o)) continue; const dx = o.x - n.x, dz = o.z - n.z, l = Math.hypot(dx, dz); if (l > 0.95 || dx * ux + dz * uz < 0) continue; const c = scambio(74, o.bimbo || o.bambino ? 34 : 74, v, 0.1); a.vx *= 0.5; a.vz *= 0.5; this.suona('corpo', limita(v / 10, 0.1, 0.8), o.x, o.z); if (c.b > 1.2 && !this.presoDaPoco(o, 1.5)) { this.travolge(o, ux * c.b, uz * c.b, c.b, S) } }
      for (const q of this.S.vicini(n.x, n.z)) { const K = q.r && SCHEDE[q.e.s.nome]; if (!K || Math.hypot(q.x - n.x, q.z - n.z) > q.r + 0.25 || this.presoDaPoco(q.e, 0.5)) continue; const c = calcola(K, { v, massa: 74 }); if (c.grado < 2) { this.piega(q.e, ux, uz, c); a.vx *= 0.25; a.vz *= 0.25 } else if (c.grado === 2 && K.cede === 'snodo') { this.corica(q.e, { ux, uz, v: c.resta, x: q.x, z: q.z }); a.vx *= 0.6; a.vz *= 0.6 } else { this.parte(q.e, { ux, uz, v: c.resta, massa: 74, x: q.x, z: q.z, rotto: c.grado === 3 }); a.vx *= 0.6; a.vz *= 0.6 } this.suona(K.materia, limita(v / 12, 0.1, 1), q.x, q.z) }
    }
  }

  // ───────── A ogni fotogramma
  passo(dt, d, suono, gente = null, S = null) {
    this.t += dt; this.d = d; this.suono = suono; this.gente = gente; this.partita = S; this.comparse = S?.R?.extra?.vivi?.H?.comparse ?? null; this.cede(dt, d, gente, S); dt = Math.min(0.05, dt)
    if (this.mosse.size) this.muoviMosse(dt)
    if (this.ammaccati.size) this.rigonfia(dt)
    if (d.torce) { const k = d.caduta || d.aria ? 1 : 1 - Math.exp(-dt * 8), a = d.torce * k; if (!d.caduta) { d.rotta += a; if (d.moto !== undefined) d.moto += a * 0.4 } d.torce = Math.abs(d.torce - a) < 0.004 ? 0 : d.torce - a }
    if (this.corpi.size) for (const g of [...this.corpi]) { this.strada(g, dt, gente, S); avanza(g.c, dt, this.attorno(g.c)); this.segno(g, dt); this.posa(g); if (g.c.botta > 1.4) { this.suona(g.c.materia, Math.min(0.8, g.c.botta * 0.07), g.c.p[0], g.c.p[2]); if (g.c.botta > 2.5) this.sbuffo(g.c.p[0], this.h(g.c.p[0], g.c.p[2]), g.c.p[2], 0, 0, 3) } if (g.c.dorme) this.corpi.delete(g) }
    this.minuzie.passo(dt, this.sassi.vista, this.neve); this.sassi.passo(dt, d)
    if (this.schegge.svegli.size) { for (const p of this.schegge.svegli) if (p.c.massa > 0.4) { p.penna ??= {}; this.segno(p, dt) } this.schegge.passo(dt, this.h, this.neve) } // anche i rottami lasciano il solco
    this.frantumi.passo(dt, this.M.persone?.sfuse?.terreno ?? this.h, this.neve, this.sottoMe ??= (x, y, z) => this.M.persone?.sfuse?.sotto(x, y, z) ?? null)
    this.pezziVeri.passo(dt, d)
    if (S) this.scontri.passo(dt, d, gente, S)
    if (this.premuto) { this.premuto = false; this.M.fx?.impronta?.aggiorna(1.4) }
    this.gentePresa.passo(dt, d, gente, S)
    if (gente?.lista.length && S) this.catena(gente, S)
    if (this.caschi?.length) this.caschi = this.caschi.filter((q) => { if (q.n.azione === q.a && q.n.vivo) return true; this.M.persone?.sfuse.togli(q.s); return false }) // si rialza e se lo rimette
    this.addosso(d)
    if (this.storia.length && (this.guarda = (this.guarda ?? 0) - dt) < 0) { this.guarda = 1; for (let i = this.storia.length - 1; i >= 0; i--) { const R = this.storia[i]; if (Math.hypot(R.x - d.x, R.z - d.z) > LONTANO && this.t - R.t > 12) { this.torna(R); this.storia.splice(i, 1) } } }
  }
  /** I blocchi di neve che ti cadono in testa: solo mentre un albero qui vicino si sta scaricando. */
  addosso(d) {
    const C = this.M.boschi?.carico, Z = this.M.fx?.zolle; if (!Z || !C || this.M.boschi.carico.t - (C.ultimo ?? -9) > 3) return; const y = d.y ?? this.h(d.x, d.z), s = Z.s, N = 13
    for (let i = 0; i < s.length; i += N) { const dx = s[i] - d.x, dy = s[i + 1] - y - 1.55, dz = s[i + 2] - d.z; if (s[i + 4] > -1.5 || dx * dx + dz * dz > 0.12 || dy > 0.35 || dy < -0.5) continue; this.sbuffo(s[i], s[i + 1], s[i + 2], 0, 0, 5, 0.8); s[i + 4] *= -0.12; s[i + 3] += dx * 5; s[i + 5] += dz * 5; d.scossa = Math.max(d.scossa ?? 0, 0.12); this.suona('neve', 0.4, d.x, d.z) }
  }
  /** Lontano dagli occhi tutto torna al suo posto. */
  torna(R) { for (const e of R.spenti) { e.acceso = true; if (e.mossa) { for (const { q, x, y, z } of e.mossa.tutti) { q.x = x; q.y = y; q.z = z; q.Q = null; q.mossa = null } } e.Q = null } for (const [s, k] of R.copie) { const i = s.lista.indexOf(k); if (i >= 0) s.lista.splice(i, 1) } for (const g of R.pezzi ?? []) { this.corpi.delete(g); this.giu.delete(g) } for (const [o, r] of R.ost) o.r = r; R.torna?.(); for (const s of new Set(R.copie.map(([s]) => s))) this.rifai(s) }
  azzera() { this.M.mobili?.azzera(); this.M.persone?.sfuse?.azzera(); this.caschi = []; for (const R of this.storia) this.torna(R); this.storia.length = 0; this.corpi.clear(); this.giu.clear(); this.ammaccati.clear(); this.schegge.togli(); this.frantumi.togli(); this.minuzie.togli() }
}
export { protetto, scambio }
