// Un solo posto per tutti gli urti. Chi scia (o una persona che ruzzola) va contro qualcosa: qui si decide che cosa succede alla cosa e a chi la prende.
// Un oggetto si iscrive con una scheda in urti-conti.js (massa, soglie in joule, materiale) e una riga: `scorta.ostacolo(x, z, raggio).e = esemplare`.
// Piano oscilla, medio si piega o si stacca e scivola, forte si spezza. Quello che è rotto resta dov'è e torna su quando sei lontano.
// Finché non si urta niente non c'è nessun conto da fare: gli insiemi degli svegli sono vuoti.
import * as THREE from 'three'
import { cadi } from './caduta.js'
import { protetto } from './armi.js'
import { Schegge, MISURE } from './schegge.js'
import { calcola, controFermo, Corpo, effetto, LARGO, molla, pienezza, scambio, SCHEDE, SCIATORE } from './urti-conti.js'
import { suonaRami, suonaUrto } from './urti-suoni.js'
import { PIEGHEVOLE } from './neve-rami.js'
import { scorta } from './scorta.js'
import { formaPalina } from './bordi.js'
import { vivo } from './vivo.js'
import { sceltaGente } from './attrezzi-gente.js'
import { SCI } from './attrezzi-grafiche.js'

const BOSCO = 0.62 // nel bosco si perdona: un tronco ti ferma, ma per volare giù ci vuole una botta vera; e dopo una botta, per tre secondi, ancora di più
const LONTANO = 110, SU = new THREE.Vector3(0, 1, 0), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), V = new THREE.Vector3(), A = new THREE.Vector3()
const tra = (a, b) => a + (b - a) * Math.random(), limita = (v, a, b) => Math.min(b, Math.max(a, v)), verso = (a) => Math.atan2(Math.sin(a), Math.cos(a))
const COLORE = { legno: '#a9763f', metallo: '#aab2b8', plastica: '#e9e7e0', stoffa: '#e9e7e0', gomma: '#1c1e21' }

export class Urti {
  constructor(mondo) {
    Object.assign(this, { M: mondo, S: scorta(mondo.scena), corpi: new Set(), mosse: new Set(), storia: [], t: 0, conti: { sfiorati: 0, piegati: 0, staccati: 0, rotti: 0 }, giaPreso: new Map() })
    this.h = (x, z) => mondo.altezza(x, z); this.schegge = new Schegge(mondo.scena)
    // le paline che volano via: la stessa forma di bordi.js, pronta prima che serva
    this.palineVia = this.S.modello('palina', null, { quanti: [8, 12, 12], fisso: true }); this.palineVia.forma = (g) => formaPalina(g > 0 ? 2 : 0); this.S.apri(this.palineVia)
    this.S.urti = this; if (mondo.segni) mondo.segni.urti = this
    if (mondo.barriere) mondo.barriere.urti = this
    vivo.su('frasca', (e) => { if (this.suono) suonaRami(this.suono, e.forza, this.lontano(e.x, e.z), e.blocchi) }); vivo.su('tonfo', (e) => this.suona(e.materia, Math.min(0.7, e.v * 0.08), e.x, e.z)); vivo.su('schianto', (e) => this.schianto(e))
  }
  lontano(x, z) { return this.d ? Math.hypot(this.d.x - x, this.d.z - z) : 99 }
  suona(materia, forza, x, z, rotto) { suonaUrto(this.suono, materia, forza, this.lontano(x, z), rotto) }
  sbuffo(x, y, z, vx, vz, n, dim = 1) { const sp = this.M.spruzzi; if (!sp) return; for (let i = 0; i < n; i++) { const nube = i % 3 === 0; sp.lancia(x + tra(-0.2, 0.2), y + tra(0, 0.25), z + tra(-0.2, 0.2), vx * tra(0, 0.5) + tra(-1.2, 1.2), tra(0.5, 2.6), vz * tra(0, 0.5) + tra(-1.2, 1.2), nube ? tra(0.14, 0.34) * dim : tra(0.02, 0.05), nube ? 1 : 0, y - 0.1, 0.9, nube ? 0.7 : 1) } }

  // ───────── Quello che sente chi scia
  /** persa: metri al secondo tolti di colpo; (nx, nz): da che parte ti spinge. */
  suChi(d, persa, nx, nz, causa = 'urto') {
    d.scossa = Math.max(d.scossa ?? 0, limita(0.04 + persa * 0.11, 0, 1)); if (d.caduta) return 'giu'
    const come = effetto(persa, d.aiuto ?? 0), dove = d.moto !== undefined && d.attrezzo === 'tavola' ? d.moto : d.rotta, lato = Math.sign(Math.cos(dove) * nx + Math.sin(dove) * nz) || 1; if (come === 'niente') return come
    if (come === 'lancia') { if (cadi(d, causa, lato)) return come; d.eventi?.push({ tipo: 'urto' }) }
    const k = come === 'sbilancia' ? 0.08 + 0.10 * persa : 0.55 + 0.16 * persa; d.rotta += lato * Math.min(1.5, k); if (d.moto !== undefined) d.moto += lato * Math.min(0.6, k * 0.4)
    d.rischio = Math.min(0.92, (d.rischio ?? 0) + persa * 0.14); return come
  }
  /** La nuova velocità di chi scia, come vettore. */
  velocita(d, vx, vz) { d.v = Math.hypot(vx, vz); if (d.v < 0.4) return; const a = Math.atan2(vx, -vz); if (d.attrezzo === 'tavola') d.moto = a; else d.rotta = a; d.corsa = undefined; d.derapata = 0 }
  /** Contro una cosa ferma: si rimbalza un poco, di striscio si scivola via. (nx, nz) guarda verso chi arriva. */
  contro(d, px, pz, r, nx, nz, ux, uz) {
    const pieno = limita(-(ux * nx + uz * nz), 0, 1), c = controFermo({ v: d.v, pieno }); d.x = px + nx * (r + 0.03); d.z = pz + nz * (r + 0.03); if (pieno < 0.02) return 0
    const tx = ux + nx * pieno, tz = uz + nz * pieno, l = Math.hypot(tx, tz) || 1; this.velocita(d, tx / l * c.vt + nx * c.indietro, tz / l * c.vt + nz * c.indietro); if (d.v < 1.2 && !d.caduta) { d.rotta = this.valle(d); d.v = 1.4 } return c.persa
  }
  valle(d) { const e = 1.5, gx = this.h(d.x + e, d.z) - this.h(d.x - e, d.z), gz = this.h(d.x, d.z + e) - this.h(d.x, d.z - e), giu = Math.atan2(-gx, gz); return d.rotta + verso(giu - d.rotta) * 0.35 + (Math.sign(verso(giu - d.rotta)) || 1) * 0.4 }

  /** Chi scia è passato da (x0, z0) a dove sta adesso. Restituisce un punto da cui allontanarsi (muri, piloni: come prima) oppure niente. */
  sciatore(d, x0, z0) {
    const M = this.M, mx = d.x - x0, mz = d.z - z0, L = Math.hypot(mx, mz); this.d = d; if (L > 4) return d.aria ? null : M.urto(d.x, d.z)
    const rotta = d.moto !== undefined && d.attrezzo === 'tavola' ? d.moto : d.rotta, ux = L > 1e-3 ? mx / L : Math.sin(rotta), uz = L > 1e-3 ? mz / L : -Math.cos(rotta), su = d.aria ? (d.y ?? 0) - this.h(d.x, d.z) : 0
    if (this.alberi(d, x0, z0, ux, uz, su) || this.cose(d, x0, z0, ux, uz, su) || d.aria) return null
    if (d.v > 2) this.schegge.calcia(d.x, this.h(d.x, d.z), d.z, ux * d.v, uz * d.v)
    M.senzaAlberi = this.S.soloMuti = true; const u = M.urto(d.x, d.z); M.senzaAlberi = this.S.soloMuti = false
    if (u && d.v > 2) { const l = Math.hypot(d.x - u[0], d.z - u[1]) || 1; this.suona('legno', Math.min(1, d.v / 14), d.x, d.z); d.scossa = Math.max(d.scossa ?? 0, limita(d.v * 0.06, 0, 0.9)); this.sbuffo(d.x, this.h(d.x, d.z) + 0.3, d.z, (d.x - u[0]) / l * 2, (d.z - u[1]) / l * 2, 6) }
    return u
  }
  /** Quanto passa vicino a (px, pz) il tratto appena fatto. */
  passa(px, pz, x0, z0, d) { const mx = d.x - x0, mz = d.z - z0, q = mx * mx + mz * mz, t = q ? limita(((px - x0) * mx + (pz - z0) * mz) / q, 0, 1) : 1; return Math.hypot(px - x0 - mx * t, pz - z0 - mz * t) }
  presoDaPoco(k, quanto = 0.6) { const t = this.giaPreso.get(k); if (t !== undefined && this.t - t < quanto) return true; this.giaPreso.set(k, this.t); if (this.giaPreso.size > 60) this.giaPreso.delete(this.giaPreso.keys().next().value); return false }

  alberi(d, x0, z0, ux, uz, su) {
    const C = this.M.boschi?.carico, qui = C?.attorno; if (!qui?.length) return false
    for (const a of qui) {
      const piccolo = a.h < PIEGHEVOLE, r = piccolo ? 0.40 + 0.030 * a.h : 0.36 + 0.013 * a.h; if (su > a.h * 0.85 || Math.abs(d.x - a.x) > 2 || Math.abs(d.z - a.z) > 2 || this.passa(a.x, a.z, x0, z0, d) > r) continue
      const s = C.trova(a.x, a.z, 0.05); if (!s || s.rotto) continue; let nx = x0 - a.x, nz = z0 - a.z; const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l; const b = Math.abs((a.x - x0) * uz - (a.z - z0) * ux), pieno = Math.sqrt(Math.max(0, 1 - (b / r) ** 2)), v = d.v, vn = v * pieno, E = 0.5 * SCIATORE * vn * vn
      if (piccolo) { if (this.presoDaPoco(s.k)) continue; const q = C.alberello(s, E, ux, uz, v); d.v = Math.max(0.8, d.v - q.persa); this.conti[q.rotto ? 'rotti' : 'piegati']++; this.suona('legno', Math.min(1, vn / 13), a.x, a.z, q.rotto); this.sbuffo(a.x, a.y + 0.5, a.z, ux * v * 0.4, uz * v * 0.4, 6 + v | 0); this.suChi(d, q.persa * BOSCO, nx, nz); return true }
      if (ux * nx + uz * nz > 0.05) { continue } const persa = this.contro(d, a.x, a.z, r, nx, nz, ux, uz)
      if (vn > 0.8 && !this.presoDaPoco(s.k, 0.4)) { C.colpo(s, E, ux, uz, v); this.suona('legno', Math.min(1, vn / 12), a.x, a.z); this.sbuffo(a.x + nx * r, a.y + 0.9, a.z + nz * r, nx * 2, nz * 2, 5 + vn | 0); this.suChi(d, persa * (this.t - (this.botta ?? -9) < 3 ? BOSCO * 0.6 : BOSCO), nx, nz); this.botta = this.t } return true
    }
    return false
  }

  cose(d, x0, z0, ux, uz, su) {
    for (const v of this.S.vicini(d.x, d.z)) {
      const e = v.e; if (!e || !v.r || this.passa(v.x, v.z, x0, z0, d) > v.r + LARGO) continue; const s = e.s, K = SCHEDE[s.nome]; if (!K || su > this.misure(s).alto * 0.9) continue
      let nx = x0 - v.x, nz = z0 - v.z; const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l; const b = Math.abs((v.x - x0) * uz - (v.z - z0) * ux), pieno = Math.sqrt(Math.max(0.02, 1 - (Math.max(0, b - LARGO) / v.r) ** 2)), v0 = d.v
      if (ux * nx + uz * nz > 0.05) continue
      const c = calcola(K, { v: v0, pieno }); let persa = c.persa
      if (c.grado < 2) { persa = this.contro(d, v.x, v.z, v.r + LARGO * 0.6, nx, nz, ux, uz); if (!this.presoDaPoco(e, 0.3)) { this.piega(e, ux, uz, c); this.conti[c.grado ? 'piegati' : 'sfiorati']++ } }
      else { d.v = Math.max(0.6, c.dopo); this.conti[c.grado === 3 ? 'rotti' : 'staccati']++; this.parte(e, { ux, uz, via: c.via, x: v.x, z: v.z, rotto: c.grado === 3 }) }
      this.suona(K.materia, limita(v0 * pieno / 14, 0.05, 1), v.x, v.z, c.grado === 3); this.sbuffo(v.x, this.h(v.x, v.z) + 0.1, v.z, ux * v0 * 0.35, uz * v0 * 0.35, 3 + v0 * 0.6 | 0); this.suChi(d, persa, nx, nz); return true
    }
    return false
  }

  // ───────── Oggetti piantati
  /** Le misure vere di un modello, senza il mucchietto di neve ai piedi. */
  misure(s) {
    if (s.misure) return s.misure; if (!s.o) this.S.apri(s); const g = s.o[0].geometry, p = g.attributes.position, k = g.attributes.grana, a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]
    for (let i = 0; i < p.count; i++) { if (Math.floor(k.getZ(i) / 16) % 8 > 3) continue; const q = [p.getX(i), p.getY(i), p.getZ(i)]; if (q[1] < 0) q[1] = 0; for (let j = 0; j < 3; j++) { a[j] = Math.min(a[j], q[j]); b[j] = Math.max(b[j], q[j]) } }
    return (s.misure = { a, b, alto: b[1], c: a.map((x, j) => (x + b[j]) / 2), mezzi: a.map((x, j) => Math.max(0.02, (b[j] - x) / 2)) })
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
      const fermo = molla(m, dt, 230 / Math.max(0.8, m.alto * 0.7), 3.2); Q2.setFromAxisAngle(A.set(m.az, 0, -m.ax), m.a); const P = m.tutti[0]
      for (const { q, x, y, z, base } of m.tutti) { V.set(x - P.x, y - P.y, z - P.z).applyQuaternion(Q2); q.x = P.x + V.x; q.y = P.y + V.y; q.z = P.z + V.z; (q.Q ??= new THREE.Quaternion()).copy(Q2).multiply(base); this.S.tocca(q.s, q) }
      if (fermo) { this.mosse.delete(m); if (!m.resta) { for (const { q, x, y, z } of m.tutti) { q.Q = null; q.x = x; q.y = y; q.z = z; this.S.tocca(q.s, q) } m.e.mossa = null } }
    }
  }
  /** Si stacca da terra (o si spezza): gli originali si spengono e tengono il posto, a volare sono delle copie. */
  parte(e, { ux, uz, via, x = e.x, z = e.z, rotto = false, alla = 0.75 }) {
    const nome = e.s.nome, K = SCHEDE[nome], T = this.misure(e.s), R = { x: e.x, z: e.z, t: this.t, spenti: [], copie: [], ost: [], torna: null }, y0 = this.h(x, z), serie = new Set(); if (e.mossa) { this.mosse.delete(e.mossa) }
    for (const q of this.insieme(e)) {
      const s = q.s, Tq = this.misure(s), capo = q === e; q.acceso = false; R.spenti.push(q); serie.add(s); for (const o of q.ost ?? []) { R.ost.push([o, o.r]); o.r = 0 }
      const inX = Tq.mezzi[0] > 0.35 && Tq.alto < 1.3, taglio = inX ? tra(-0.25, 0.25) * Tq.mezzi[0] : tra(0.38, 0.62) * Math.min(1.6, Tq.alto)
      const pezzi = !(rotto && capo) ? [[4, 0, Tq.a, Tq.b]] : inX ? [[5, taglio, Tq.a, [taglio, Tq.b[1], Tq.b[2]]], [6, taglio, [taglio, Tq.a[1], Tq.a[2]], Tq.b]] : [[2, taglio, null, null], [3, taglio, [Tq.a[0], taglio, Tq.a[2]], Tq.b]]
      for (const [modo, t, a, b] of pezzi) {
        const k = { ...q, acceso: true, modo, taglio: t, ost: null, con: null, mossa: null, Q: this.base(q, new THREE.Quaternion()), liv: -1 }; if (q.Q) k.Q.copy(q.Q); if (q.piega) k.piega = new Float32Array(q.piega); s.lista.push(k); R.copie.push([s, k]); if (!a) { this.dondola(k, ux, uz, 0.12); continue } // il moncone resta piantato, storto
        const c = a.map((v, j) => (v + b[j]) / 2 * q.scala), mezzi = a.map((v, j) => Math.max(0.02, (b[j] - v) / 2 * q.scala)), quota = V.fromArray(c).applyQuaternion(k.Q), m = Math.max(0.5, K.massa / this.insieme(e).length * (pezzi.length > 1 ? 0.6 : 1))
        const corpo = new Corpo({ p: [q.x + quota.x, q.y + quota.y, q.z + quota.z], q: k.Q.toArray(), mezzi, massa: m, materia: K.materia, aria: nome === 'striscione' || nome === 'porta' ? 0.5 : 0.08 }), f = capo ? 1 : tra(0.7, 1.1)
        const su = Math.min(corpo.p[1] + mezzi[1] * 0.6, y0 + alla)
        if (K.massa < 6 && mezzi[1] > 0.5 && !Tq.basso) { const w = via * tra(0.5, 0.75); corpo.v = [ux * via * 0.72, 0.5 + via * 0.05, uz * via * 0.72]; corpo.w = [uz * w, tra(-1.5, 1.5), -ux * w]; const g = { s, e: k, c: corpo, cc: c }; this.corpi.add(g); this.posa(g); continue } // un palo piantato prima si corica in avanti attorno al piede, poi il piede esce: cade nel verso della corsa, non all'indietro
        corpo.spingi([ux * via * m * f, m * (0.5 + via * 0.10), uz * via * m * f], x + tra(-0.1, 0.1), Math.max(corpo.p[1] - mezzi[1] * 0.75, su), z + tra(-0.1, 0.1)); let W = Math.hypot(...corpo.w); const max = 3 + via * 0.55, min = K.massa < 20 ? Math.min(max, via * 0.5) : 0; if (W > max) corpo.w = corpo.w.map((w) => w * max / W)
        const l = (this.lato = -(this.lato ?? 1)) * via * (K.massa < 20 ? tra(0.14, 0.3) : 0.05); corpo.v[0] -= uz * l; corpo.v[2] += ux * l; if (W < min) { corpo.w[0] -= uz * min; corpo.w[2] += ux * min; corpo.w[1] += tra(-2, 2) } // le cose leggere ruotano all'indietro sopra chi le prende, e scappano di lato
        const g = { s, e: k, c: corpo, cc: c }; this.corpi.add(g); this.posa(g); if (this.corpi.size > MISURE.svegli) { const p = this.corpi.values().next().value; p.c.dorme = true; this.corpi.delete(p) }
      }
    }
    if (rotto) this.pezzi(K, x, y0 + 0.6, z, ux * via, uz * via, e.colore, T)
    this.sbuffo(x, y0, z, ux * via * 0.5, uz * via * 0.5, 8, 1.2); const Z = this.M.fx?.zolle; if (Z) for (let i = 0; i < (K.libero ? 2 : 6); i++) Z.lancia(x + tra(-0.15, 0.15), y0 + 0.1, z + tra(-0.15, 0.15), ux * via * tra(0.1, 0.5) + tra(-0.8, 0.8), tra(1, 2.8), uz * via * tra(0.1, 0.5) + tra(-0.8, 0.8), tra(0.025, 0.07), 10) // il piede strappato si porta dietro la neve
    for (const s of serie) this.rifai(s); this.storia.push(R); return R
  }
  dondola(e, ux, uz, a) { Q2.setFromAxisAngle(A.set(uz, 0, -ux), a); e.Q.premultiply(Q2) }
  pezzi(K, x, y, z, vx, vz, colore, T) {
    const v = Math.hypot(vx, vz); for (const [nome, n] of Object.entries(K.pezzi ?? {})) for (let i = 0; i < n; i++) { const l = nome === 'asse' ? tra(0.25, 0.8) : nome === 'tubo' ? tra(0.18, 0.55) : tra(0.6, 1.2), tinto = nome === 'asse' ? COLORE.legno : nome === 'lamiera' ? '#c9ced2' : colore && colore !== '#ffffff' ? colore : COLORE[K.materia]
      this.schegge.lancia(nome, x + tra(-1, 1) * T.mezzi[0] * 0.6, y + tra(-0.3, 0.5), z + tra(-0.2, 0.2), vx * tra(0.5, 1.15) + tra(-1.6, 1.6), tra(1, 3.2) + v * 0.12, vz * tra(0.5, 1.15) + tra(-1.6, 1.6), { colore: tinto, scala: nome === 'asse' ? [l, 1, 1] : nome === 'tubo' ? [1, l, 1] : [l, 1, l] }) }
    for (let i = 0; i < 5; i++) this.schegge.lancia('coccio', x, y, z, vx * tra(0.4, 1.2) + tra(-2, 2), tra(1, 4), vz * tra(0.4, 1.2) + tra(-2, 2), { colore: COLORE[K.materia], scala: K.materia === 'legno' ? [1.4, 0.8, 0.3] : [1, 1, 1] })
  }
  rifai(s) { const U = this.S.ultimo; if (U && s.o) this.S.aggiornaSerie(s, U[0], U[1]) }
  posa({ s, e, c, cc }) { Q.fromArray(c.q); e.Q.copy(Q); V.fromArray(cc).applyQuaternion(Q); e.x = c.p[0] - V.x; e.y = c.p[1] - V.y; e.z = c.p[2] - V.z; this.S.tocca(s, e) }

  // ───────── Le paline (bordi.js le disegna per conto suo)
  /** Restituisce quanto è grave: 0-1 si piega e torna su, 2 si sradica, 3 si spezza. */
  palina(q, ux, uz, v, scarto, colore) {
    const pieno = pienezza(scarto), K = SCHEDE.palina, c = calcola(K, { v, pieno }), d = this.d; this.suona('plastica', limita(v * pieno / 18, 0.06, 0.8), q.x, q.z, c.grado === 3)
    if (d) { d.scossa = Math.max(d.scossa ?? 0, 0.03 + 0.008 * v * pieno); if (!d.caduta && c.persa < 3) d.v = Math.max(0.5, d.v - c.persa) } if (c.grado < 2) { this.conti.sfiorati++; return c.grado }
    const e = { x: q.x, y: q.y, z: q.z, giro: q.giro, scala: q.alta, colore, cima: q.destro ? 1 : 0, stampa: null, gx: q.gx, gz: q.gz, acceso: false, storto: q.pende, verso: q.verso, s: this.palineVia, rgb: new THREE.Color(colore).toArray() }
    this.parte(e, { ux, uz, via: c.via, rotto: c.grado === 3 }).torna = () => { q.via = false }; q.via = true; q.colpo = null; this.conti[c.grado === 3 ? 'rotti' : 'staccati']++; return c.grado
  }
  /** Una porta presa in pieno a più di 95 all'ora si sradica; prima si piega e torna su (src/palo.js). Torna vero se è partita: per il tempo e le penalità conta comunque dove sei passato. */
  porta(q, ux, uz, v, scarto) { const pieno = pienezza(scarto), c = calcola(SCHEDE.porta, { v, pieno }); this.suona('plastica', limita(v * pieno / 16, 0.08, 0.9), q.x, q.z, c.grado === 3); if (this.d) { this.d.scossa = Math.max(this.d.scossa ?? 0, 0.05 + 0.012 * v * pieno); if (!this.d.caduta) this.d.v = Math.max(1, this.d.v - Math.min(0.45, c.persa)) } if (c.grado < 2) return false; this.parte(q, { ux, uz, via: c.via * 0.8, rotto: c.grado === 3 }); this.conti.staccati++; return true }

  // ───────── Reti e staccionate (barriere.js)
  /** b: dove si è toccato; vn: quanto forte. Vero se la staccionata si è sfondata e si passa. */
  barriera(d, b, vn, ux, uz) {
    const y = this.h(b.px, b.pz), t = b.s.tipo, rete = t === 'rete'; if (vn < 0.6 || this.presoDaPoco(b.s, 0.25)) return false; this.suona(rete ? 'stoffa' : t === 'ferro' ? 'metallo' : 'legno', limita(vn / 13, 0.05, 1), b.px, b.pz); if (rete) this.suona('plastica', limita(vn / 26, 0, 0.5), b.px, b.pz)
    d.scossa = Math.max(d.scossa ?? 0, limita(vn * (rete ? 0.035 : 0.07), 0, 0.9)); this.sbuffo(b.px, y + 0.5, b.pz, -b.nx * vn * 0.3, -b.nz * vn * 0.3, Math.min(20, 4 + vn * 1.2) | 0)
    if (t !== 'legno' || b.s.alto > 1.5 || vn < 8.5) return false
    this.sfonda(b, ux, uz, vn); return true
  }
  /** Un varco nella staccionata: le assi vicine al colpo volano via, i pali di fianco restano. */
  sfonda(b, ux, uz, vn) {
    const s = b.s, R = 1.05, y = this.h(b.px, b.pz), p = new THREE.Vector3(), tolti = []
    if (s.dentro) { s.dentro.updateWorldMatrix(true, false); s.dentro.traverse((o) => { const P = o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && o.geometry.attributes.position; if (!P || P.isInterleavedBufferAttribute || P.count > 400000) return; o.geometry.boundingSphere ?? o.geometry.computeBoundingSphere(); const B = o.geometry.boundingSphere; p.set(b.px, y + 0.6, b.pz); o.updateWorldMatrix(true, false); o.worldToLocal(p); if (p.distanceTo(B.center) > B.radius + R) return
      const I = o.geometry.index, prima = [], c = p.clone(), n = I ? I.count : P.count, a = new THREE.Vector3(); for (let i = 0; i < n; i += 3) { let dentro = 0; for (let k = 0; k < 3; k++) { a.fromBufferAttribute(P, I ? I.getX(i + k) : i + k); if (Math.hypot(a.x - c.x, a.z - c.z) < R && a.y > c.y - 0.75 && a.y < c.y + 0.85) dentro++ } if (dentro && I) { prima.push(i, I.getX(i), I.getX(i + 1), I.getX(i + 2)); I.setX(i, 0); I.setX(i + 1, 0); I.setX(i + 2, 0) } } if (prima.length) { I.needsUpdate = true; tolti.push([I, prima]) } }) }
    const tx = -b.nz, tz = b.nx; for (let i = 0; i < 8; i++) this.schegge.lancia('asse', b.px + tx * tra(-0.8, 0.8), y + tra(0.35, 1.1), b.pz + tz * tra(-0.8, 0.8), ux * vn * tra(0.4, 0.9) + tra(-1, 1), tra(0.8, 3), uz * vn * tra(0.4, 0.9) + tra(-1, 1), { colore: '#8f6a42', scala: [tra(0.4, 1.3), 1.5, 0.7], gira: 0.7 })
    this.suona('legno', 1, b.px, b.pz, true); this.conti.rotti++; (s.varchi ??= []).push([b.px, b.pz]); this.storia.push({ x: b.px, z: b.pz, t: this.t, spenti: [], copie: [], ost: [], torna: () => { s.varchi = null; for (const [I, a] of tolti) { for (let i = 0; i < a.length; i += 4) { I.setX(a[i], a[i + 1]); I.setX(a[i] + 1, a[i + 2]); I.setX(a[i] + 2, a[i + 3]) } I.needsUpdate = true } } })
  }

  /** Un alberello spezzato: schegge chiare dal fusto e aghi. */
  schianto({ x, y, z, dx, dz, v, h }) { for (let i = 0; i < 7; i++) this.schegge.lancia('coccio', x, y, z, dx * v * tra(0.2, 0.8) + tra(-1.5, 1.5), tra(1, 3.5), dz * v * tra(0.2, 0.8) + tra(-1.5, 1.5), { colore: '#d9b98a', scala: [tra(0.8, 1.8), 0.7, 0.35] }) }
  /** Uno scoppio, una palla: tutto quello che sta entro `raggio` prende la sua parte. forza: metri al secondo al centro per una cosa di dieci chili. */
  scoppio(x, z, raggio, forza) {
    for (const v of this.S.vicini(x, z)) { const e = v.e, K = e && v.r && SCHEDE[e.s.nome]; if (!K) continue; const dx = v.x - x, dz = v.z - z, l = Math.hypot(dx, dz) || 1, k = 1 - l / raggio; if (k <= 0) continue; const ux = dx / l, uz = dz / l, c = calcola(K, { v: forza * k * 1.6, pieno: 1 }); if (c.grado < 2) this.piega(e, ux, uz, c); else this.parte(e, { ux, uz, via: Math.min(16, c.via + 60 * k / K.massa), rotto: c.grado === 3 }) }
    for (const g of this.corpi) { const [a, , b] = g.c.p, l = Math.hypot(a - x, b - z); if (l < raggio) g.c.spingi([(a - x) / (l || 1) * forza * 4, forza * 3, (b - z) / (l || 1) * forza * 4], a, g.c.p[1] - 0.1, b) }
  }

  // ───────── Persone
  /** Addosso a qualcuno, bambini e scuola di sci compresi: loro ruzzolano e si rialzano sempre, senza farsi male (vedi `ruzzola`). */
  persona(n, S, A) {
    const d = S.d, l = Math.hypot(n.x - d.x, n.z - d.z) || 0.1, nx = (d.x - n.x) / l, nz = (d.z - n.z) / l
    if ((d.immune > 0 && !d.caduta) || (d.caduta && d.v < 1.5) || this.presoDaPoco(n, 1.2)) return
    const vx = Math.sin(d.rotta) * d.v, vz = -Math.cos(d.rotta) * d.v, w = n.stato === 'fermo' || n.stato === 'parte' ? 0 : n.vc ?? 0, wx = Math.sin(n.yaw ?? 0) * w, wz = Math.cos(n.yaw ?? 0) * w, vn = Math.max(0, -((vx - wx) * nx + (vz - wz) * nz)); if (vn < 0.3) return
    const c = scambio(SCIATORE, n.bimbo || n.bambino ? 34 : 74, vn, 0.1), y = this.h(n.x, n.z); this.suona('corpo', limita(vn / 10, 0.1, 1), n.x, n.z); this.sbuffo(n.x, y + 0.2, n.z, -nx * vn * 0.4, -nz * vn * 0.4, 4 + vn | 0)
    if (c.b > 1.3) { // la spinta passa di là: va a terra nel verso del colpo, e quello che ha addosso vola
      const P = S.R?.extra?.azione?.panico, e = { x: n.x, y: y + 1, z: n.z, vx: -nx * c.b + (vx - wx) * 0.12, vy: 0.4 + c.b * 0.22, vz: -nz * c.b + (vz - wz) * 0.12, come: 'scontro', forza: limita(c.b / 7, 0.3, 1.2), k: 0 }
      if (protetto(n)) this.ruzzola(n, e.vx, e.vz, S.gente); else if (P) P.colpito(n, e, S); else S.gente.butta(n, Math.random() < 0.5 ? -1 : 1, d.x, d.z); this.perde(n, e, c.b)
    } else n.tregua = Math.max(n.tregua ?? 0, 1.2)
    S.R?.extra?.vivi?.H.urtato(n); if (!d.caduta) { d.v = Math.max(0.6, d.v - c.a * 0.85); this.suChi(d, c.a, nx, nz, 'scontro') } else d.v *= 0.5
  }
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
  ruzzola(n, vx, vz, gente) { const v = Math.hypot(vx, vz) || 0.1, k = Math.min(1, 6 / v); gente.butta(n, Math.random() < 0.5 ? -1 : 1, n.x - vx / v * 2.4, n.z - vz / v * 2.4); n.fx = vx * k; n.fz = vz * k }
  /** Quello che resta sulla neve dopo un volo. */
  perde(n, e, v) {
    const suoi = SCI[sceltaGente((n.i ?? 0) * 5 + 2).sci], esa = (c) => '#' + (c ?? 0xc9ced2).toString(16).padStart(6, '0'); if (n.azione) n.azione.perso = { sci: v > 3.4 && !n.tavola && !n.servizio, asta: v > 2.4 }
    const y = this.h(n.x, n.z), via = (nome, su, k, o) => this.schegge.lancia(nome, n.x + tra(-0.3, 0.3), y + su, n.z + tra(-0.3, 0.3), e.vx * k + tra(-1, 1), 1 + v * 0.3 * Math.random(), e.vz * k + tra(-1, 1), o), T = ['#c0392b', '#1f5fa8', '#e0a020', '#20262c', '#2f8f5b'][(n.i ?? 0) % 5]
    if (n.azione && v > 3.4 && !n.tavola && !n.servizio) via('sci', 0.15, tra(0.5, 0.9), { colore: esa(suoi?.c2), gira: 0.7 }); if (v > 2.4) via('bastone', 0.8, tra(0.4, 1.1), { colore: esa(suoi?.asta) }); if (v > 5) via('cappello', 1.6, 1.1, { colore: T })
  }
  /** Chi ruzzola prende dentro gli altri e quello che trova sulla strada. */
  catena(gente, S) {
    for (const n of gente.lista) { const a = n.azione; if (!n.vivo || !a?.terra || a.t > 5) continue; const v = Math.hypot(a.vx ?? 0, a.vz ?? 0); if (v < 1.8) continue; const ux = a.vx / v, uz = a.vz / v
      for (const o of gente.lista) { if (o === n || !o.vivo || o.giu || o.azione?.terra) continue; const dx = o.x - n.x, dz = o.z - n.z, l = Math.hypot(dx, dz); if (l > 0.95 || dx * ux + dz * uz < 0) continue; const c = scambio(74, o.bimbo || o.bambino ? 34 : 74, v, 0.1); a.vx *= 0.5; a.vz *= 0.5; this.suona('corpo', limita(v / 10, 0.1, 0.8), o.x, o.z); if (c.b > 1.2 && !this.presoDaPoco(o, 1.5)) { const e = { x: o.x, y: this.h(o.x, o.z) + 1, z: o.z, vx: ux * c.b, vy: 0.5, vz: uz * c.b, come: 'scontro', forza: 0.5, k: 0 }; if (protetto(o)) this.ruzzola(o, e.vx, e.vz, gente); else S.R?.extra?.azione?.panico.colpito(o, e, S); this.perde(o, e, c.b) } }
      for (const q of this.S.vicini(n.x, n.z)) { const K = q.r && SCHEDE[q.e.s.nome]; if (!K || Math.hypot(q.x - n.x, q.z - n.z) > q.r + 0.25 || this.presoDaPoco(q.e, 0.5)) continue; const c = calcola(K, { v, massa: 74 }); if (c.grado < 2) { this.piega(q.e, ux, uz, c); a.vx *= 0.25; a.vz *= 0.25 } else { this.parte(q.e, { ux, uz, via: c.via, x: q.x, z: q.z, rotto: c.grado === 3 }); a.vx *= 0.6; a.vz *= 0.6 } this.suona(K.materia, limita(v / 12, 0.1, 1), q.x, q.z) }
    }
  }

  // ───────── A ogni fotogramma
  passo(dt, d, suono, gente = null, S = null) {
    this.t += dt; this.d = d; this.suono = suono; dt = Math.min(0.05, dt)
    if (this.mosse.size) this.muoviMosse(dt)
    if (this.corpi.size) for (const g of this.corpi) { g.c.passo(dt, this.h); this.posa(g); if (g.c.botta > 1.4) { this.suona(g.c.materia, Math.min(0.8, g.c.botta * 0.07), g.c.p[0], g.c.p[2]); if (g.c.botta > 2.5) this.sbuffo(g.c.p[0], this.h(g.c.p[0], g.c.p[2]), g.c.p[2], 0, 0, 3) } if (g.c.dorme) this.corpi.delete(g) }
    if (this.schegge.svegli.size) this.schegge.passo(dt, this.h)
    if (gente?.lista.length && S) this.catena(gente, S)
    this.addosso(d)
    if (this.storia.length && (this.guarda = (this.guarda ?? 0) - dt) < 0) { this.guarda = 1; for (let i = this.storia.length - 1; i >= 0; i--) { const R = this.storia[i]; if (Math.hypot(R.x - d.x, R.z - d.z) > LONTANO && this.t - R.t > 12) { this.torna(R); this.storia.splice(i, 1) } } }
  }
  /** I blocchi di neve che ti cadono in testa: solo mentre un albero qui vicino si sta scaricando. */
  addosso(d) {
    const C = this.M.boschi?.carico, Z = this.M.fx?.zolle; if (!Z || !C || this.M.boschi.carico.t - (C.ultimo ?? -9) > 3) return; const y = d.y ?? this.h(d.x, d.z), s = Z.s, N = 13
    for (let i = 0; i < s.length; i += N) { const dx = s[i] - d.x, dy = s[i + 1] - y - 1.55, dz = s[i + 2] - d.z; if (s[i + 4] > -1.5 || dx * dx + dz * dz > 0.12 || dy > 0.35 || dy < -0.5) continue; this.sbuffo(s[i], s[i + 1], s[i + 2], 0, 0, 5, 0.8); s[i + 4] *= -0.12; s[i + 3] += dx * 5; s[i + 5] += dz * 5; d.scossa = Math.max(d.scossa ?? 0, 0.12); this.suona('neve', 0.4, d.x, d.z) }
  }
  /** Lontano dagli occhi tutto torna al suo posto. */
  torna(R) { for (const e of R.spenti) { e.acceso = true; if (e.mossa) { for (const { q, x, y, z } of e.mossa.tutti) { q.x = x; q.y = y; q.z = z; q.Q = null; q.mossa = null } } e.Q = null } for (const [s, k] of R.copie) { const i = s.lista.indexOf(k); if (i >= 0) s.lista.splice(i, 1); for (const g of this.corpi) if (g.e === k) this.corpi.delete(g) } for (const [o, r] of R.ost) o.r = r; R.torna?.(); for (const s of new Set(R.copie.map(([s]) => s))) this.rifai(s) }
  azzera() { for (const R of this.storia) this.torna(R); this.storia.length = 0; this.corpi.clear(); this.schegge.togli() }
}
export { protetto, scambio }
