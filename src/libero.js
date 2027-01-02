// Sci libero a Racines: vai dove vuoi, la pendenza è quella vera, le seggiovie ti riportano su.
import { targa, largaTarga } from './obiettivi.js'
import { calma } from './qualita.js'
import { chinato, Discesa, raccoltoDa, spigoloDa } from './fisica.js'
import { limita } from './corpo.js'
import { avanza, imbarca, uscita } from './salita.js'
import { Stacco } from './stacco.js'
import { equilibrio, aTerra, cadi } from './caduta.js'
import { TINTA } from './aperto.js'
import { sogliaUrto } from './aiuto.js'
import { attrito, frenando, leggiFreno, strisciata } from './frenata.js'
import { passoTavola } from './tavola.js'
import { NEUTRO, vibra } from './carattere.js'
import { controllo, presaRimasta } from './controllo.js'
import { sulleGobbe } from './gobbe-fisica.js'
import { GALLA, frenoNeve, neveSotto, tenutaNeve } from './neve.js'
import { frenoSu, scarroccia, sullaLastra } from './lastra.js'
import { leggiTuffo, spostaTuffo } from './tuffo.js'

const g = 9.81, RAD = Math.PI / 180
const giro = (a) => Math.atan2(Math.sin(a), Math.cos(a)) // angolo fra -π e π

/** Come la discesa delle lezioni, ma su un terreno vero: rotta è la bussola (0 = nord, + = est). */
export class DiscesaLibera extends Discesa {
  constructor(mondo) {
    super({}); this.mondo = mondo; this.z = 0; this.ripido = 12; this.dove = {}; this.fresca = 0; this.affondo = 0
    this.terreno = (x, s) => mondo.altezza(x, -s) + (this.extra?.(x, -s) ?? 0) // extra: i trampolini
  }
  get gradi() { return this.ripido }

  metti(x, z, rotta) { Object.assign(this, { x, z, s: -z, rotta, v: 3, y: null, vy: 0, aria: 0, spigolo: 0, sbando: 0, giro: 0, spinta: 0, daAtterrare: 0, piega: 0, derapata: 0, spazza: 0, rincorsa: 0, fresca: 0, affondo: 0, sprofonda: 0, tonfo: null, tuffo: null, vistaTuffo: null, vistaCaduta: null, gelo: 0, lastra: 0, barcolla: 0, fuga: 0, frenaLento: 0, colpoFreno: 0, corsa: undefined, via: null, moto: undefined, sotto: undefined, sasso: null, trav: 0, spinge: 0, piedeFuori: 0, fakie: false, gira: 0 }) }

  passo(m, dt) {
    if (this.mondo.lago?.passo(this, m, dt)) return // sul ghiaccio e sull'acqua del lago: src/sull-acqua.js
    if (this.attrezzo === 'tavola') return passoTavola(this, m, dt) // src/tavola.js
    dt = Math.min(dt, 0.05)
    if (this.trattieni) { this.trattieni = false; this.v = 0; this.spigolo *= 0.9; return } // al cancelletto di partenza
    // Mentre freni di traverso gli sci puntano da una parte e tu scivoli ancora dall'altra: `corsa` è dove vai.
    if (this.corsa !== undefined) {
      if (this.caduta) this.caduta.direzione ??= this.corsa
      else this.rotta = this.corsa
      this.corsa = undefined
    }
    if (equilibrio(this, frenando(this) ? null : m, dt)) return this.scivola(dt)
    leggiFreno(this, m, dt); const tuffo = leggiTuffo(this, m, dt) // giù da un precipizio: src/tuffo.js
    const M = this.mondo, piega = m ? (m.piegaS != null ? (m.piegaS + m.piegaD) / 2 : m.piega ?? 45) : 45
    this.pieg = piega; this.punte = m ? limita(((m.bustoAvanti ?? 28) - 42) / 26, 0, 1) : 0 // busto molto avanti: nella fresca le punte vanno sotto (src/neve.js)
    this.spigolo += ((m ? spigoloDa(m) : 0) - this.spigolo) * (1 - Math.exp(-dt * 40))
    const lato = Math.sign(this.spigolo) || 1, e = Math.abs(this.spigolo) * RAD
    const tiene = limita(0.45 + ((m ? (lato > 0 ? 1 - m.caricoD : m.caricoD) : 0.6) - 0.3) * 1.6, 0.4, 1)
    this.sbando += ((1 - tiene) * Math.min(1, e * 1.8) - this.sbando) * (1 - Math.exp(-dt * 5))
    this.sbando = Math.max(this.sbando, strisciata(this))
    const C = this.carattere ?? NEUTRO, raggio = Math.max(7.5, 22 * Math.cos(Math.min(e, 1.2))) * C.raggio, presa = Math.min(1, e / (0.55 * C.entra)), piatti = 1 - presa
    // Il pendio sotto di te.
    const gx = (M.altezza(this.x + 1.2, this.z) - M.altezza(this.x - 1.2, this.z)) / 2.4, gz = (M.altezza(this.x, this.z + 1.2) - M.altezza(this.x, this.z - 1.2)) / 2.4
    const G = Math.hypot(gx, gz), massima = Math.atan2(-gx, gz), giu = -(gx * Math.sin(this.rotta) - gz * Math.cos(this.rotta))
    // Fuori pista la neve è alta e pesante: ci affondi, frena e gli sci girano con più fatica.
    const p = M.piste.vicina(this.x, this.z, this.dove), piano = 1 / Math.hypot(1, G)
    neveSotto(this, M, p, dt, C.galla ?? GALLA.sci) // src/neve.js
    // La sciancratura vorrebbe questa curva; la neve ne regge solo un po': oltre, gli sci scappano di lato e raschiano.
    const vuole = presa * tiene * this.v / raggio * (1 - 0.22 * this.fresca), regge = tenutaNeve(this, e, piano) * (1 - vibra(C, this.v)) * presaRimasta(this) / Math.max(3, this.v)
    if (!this.aria && vuole > regge) this.sbando = Math.max(this.sbando, Math.min(0.85, (1 - regge / vuole) * 1.6))
    this.giro = lato * Math.min(vuole, regge) * (this.aria ? 0.15 : 1)
    this.rotta += this.giro * dt
    if (!this.aria) this.rotta += Math.sin(massima - this.rotta) * Math.min(1, G * 4) * 0.4 * piatti * dt // sci piatti: cercano la massima pendenza
    // In pista, se non stai curvando, la segui: basta stare in posizione. Davanti a un trampolino vai in centro al trampolino.
    const guida = piatti > 0.1 && !this.aria && !frenando(this), mira = guida ? (this.via &&= this.via.mira(this.x, this.z) == null ? null : this.via)?.mira(this.x, this.z) ?? M.mira?.(this.x, this.z, this.rotta) : null // `via`: scesi dalla seggiovia si esce dalla stazione, ma comandi tu
    if (guida && this.via && this.v < 4.6) this.v += 2.6 * dt // la spinta sui bastoni fino alla pista
    if (mira != null) this.rotta += giro(mira - this.rotta) * Math.min(1, 3 * piatti * dt)
    else if (guida && (p.margine >= 0 || (this.percorsoMissione && p.margine > -7))) {
      let a = Math.atan2(p.tx, -p.tz), verso = 1
      if (Math.cos(a - this.rotta) < -0.25) { a += Math.PI; verso = -1 }
      const scarto = giro(a + limita(p.lat * verso / p.w * 1.4, -0.5, 0.5) - this.rotta)
      if (Math.abs(scarto) < 2) this.rotta += scarto * (p.margine >= 0 ? 1.15 : 0.65) * piatti * dt
    }
    // In salita senza spinta ti giri da solo verso valle.
    if (giu < -0.05 && this.v < 4.2 && !frenando(this)) this.rotta += (Math.sign(giro(massima - this.rotta)) || 1) * 1.7 * dt
    // Ai confini della zona si torna indietro.
    const fx = Math.max(M.min[0] + 80 - this.x, this.x - M.max[0] + 80), fz = Math.max(M.min[1] + 80 - this.z, this.z - M.max[1] + 80), fuori = Math.max(fx, fz)
    if (fuori > 0) this.rotta += giro(Math.atan2((M.min[0] + M.max[0]) / 2 - this.x, this.z - (M.min[1] + M.max[1]) / 2) - this.rotta) * Math.min(3, fuori / 12) * dt
    const cosa = 1 / Math.hypot(1, giu)
    this.raccolto = raccoltoDa(piega)
    const forma = this.raccolto > 0 ? Math.min(1 - 0.45 * this.raccolto, chinato(m)) : (1 + 0.35 * limita((36 - piega) / 25, 0, 1)) * chinato(m)
    const neve = this.fresca
    const freno = this.aria ? 0.0045 * this.v * this.v * forma
      : g * piano * 0.32 * this.sbando * frenoSu(this) + frenoNeve(this, piano, this.v) + 0.0068 * this.v * this.v * forma + Math.abs(this.giro) * (0.55 + neve * 0.5)
    this.v = limita(this.v + ((this.aria ? 0 : g * giu * cosa - attrito(this, piano) * frenoSu(this)) - freno) * dt, frenando(this) ? 0 : Math.min(p.margine > 0 ? 4.4 : 2.8, this.v + 2.2 * dt), 27) // sui falsipiani della pista si pattina: non si striscia per un minuto. Frenando ci si ferma; se no sotto i 10 km/h ti spingi coi bastoni
    this.spingi(m, dt, (1 - 0.45 * neve) * C.spinta) // nella fresca la spinta rende meno
    if (sullaLastra(this, piega, dt, { gx, gz, giu, piano })) return this.scivola(dt) // src/lastra.js
    const x0 = this.x, z0 = this.z, via = scarroccia(this, dt)
    this.x += Math.sin(this.rotta) * this.v * dt; this.z -= Math.cos(this.rotta) * this.v * dt; if (via) { this.x += via[0]; this.z += via[1] } if (tuffo) { const q = spostaTuffo(this, dt); this.x += q[0]; this.z += q[1] }
    // Ti giri di lato: gli sci si mettono di traverso a dove stai andando, tanto più quanto ti giri.
    if (!this.aria && Math.abs(this.derapata) > 0.05) { this.corsa = this.rotta; this.rotta += this.derapata * 1.52 }
    const u = M.urti ? M.urti.sciatore(this, x0, z0, dt) : !this.aria && M.urto(this.x, this.z) // src/urti.js
    if (u) {
      const dx = this.x - u[0], dz = this.z - u[1], L = Math.hypot(dx, dz) || 1, R = Math.hypot(u[0] - this.x, u[1] - this.z) < 3 ? 1.9 : 7.7
      this.x = u[0] + dx / L * R; this.z = u[1] + dz / L * R; this.rotta += (Math.sign(giro(massima - this.rotta)) || 1) * 0.5
      if (this.v > sogliaUrto(this) && !cadi(this, 'urto')) this.eventi.push({ tipo: 'urto' })
      if (!this.caduta) this.v = 2.8
    }
    M.barriere?.ferma(this, x0, z0, dt, massima) // reti, guardrail, staccionate: src/barriere.js
    this.s = -this.z; this.max = Math.max(this.max, this.v); this.ripido = Math.max(0, Math.atan(G) / RAD)
    M.gobbe?.sotto(this, dt); sulleGobbe(this, piega, dt); controllo(this, piega, dt, cadi); this.verticale(dt, piega)
    this.piega = Math.atan(this.v * Math.abs(this.giro) / g) / RAD * lato
  }
}

DiscesaLibera.prototype.scivola = function (dt) {
  aTerra(this, dt)
  const direzione = this.caduta?.direzione ?? this.rotta
  const x0 = this.x, z0 = this.z, x = x0 + Math.sin(direzione) * this.v * dt, z = z0 - Math.cos(direzione) * this.v * dt
  if (this.mondo.urti) { this.x = x; this.z = z; if (this.mondo.urti.sciatore(this, x0, z0, dt)) { this.v = 0; this.x = x0; this.z = z0 } }
  else if (this.mondo.urto(x, z)) this.v = 0; else { this.x = x; this.z = z }
  this.mondo.barriere?.ferma(this, x0, z0, dt)
  this.s = -this.z; this.piega = 0; this.verticale(dt, 60)
}

/** Il giro: scii, arrivi alla base di un impianto, sali, riparti. */
export class Giro {
  constructor(mondo) { this.M = mondo; this.d = new DiscesaLibera(mondo); this.salita = null; this.riposo = 0 }

  /** Dove si comincia scegliendo un impianto dalla cartina: alla fine della sua via d'uscita, già sulla pista. */
  uscita(imp) { const V = uscita(imp), { x, z, rot } = V.a(V.L); return [x, z, rot] }

  sali(imp) { this.mezzo?.molla(); this.stacco = null; this.d.piedi?.via(); this.salita = imbarca(imp, this.M, this.d); return 'sali' }

  /** Via gli sci (1) o di nuovo ai piedi (-1), poi `fine`: src/stacco.js. */
  staccati(verso, fine) { if (this.d.piedi) { this.d.piedi.dentro = true; fine?.(); return true } if (this.stacco || this.d.caduta || this.d.aria) return false; this.d.trick = null; this.d.uovo = 0; this.stacco = new Stacco(verso, fine); return true }

  parti(imp) { this.mezzo?.molla(); this.d.piedi?.via(); this.salita = this.stacco = null; this.d.metti(...this.uscita(imp)); this.riposo = 2; this.arrivato = imp }

  /** Dalla cartina: dritto a un punto, per esempio la partenza di una gara. */
  vai(x, z, rotta) { this.mezzo?.molla(); this.d.piedi?.via(); this.salita = this.stacco = null; this.d.metti(x, z, rotta); this.d.caduta = null; this.riposo = 2 }

  passo(m, dt) {
    if (this.mezzo) { this.mezzo.passo(dt, m); return null } // alla guida: src/guidare.js
    const S = this.salita
    if (S) {
      const e = avanza(S, dt, this.d, this.M, m); if (e === 'lascia') { this.salita = null; this.riposo = 6; if (S.imp.tipo === 'cabinovia') this.staccati(-1); return 'lascia' } // ci hai ripensato prima del varco
      if (e) { this.salita = null; this.d.via = S.via; S.via.qui = 0; this.riposo = 2; this.arrivato = S.imp; return 'cima' } // src/salita.js: ci porta già in movimento sulla neve
      return null
    }
    const K = this.stacco; if (K) { this.d.immune = Math.max(this.d.immune ?? 0, 0.6); if (!K.passo(dt, this.d)) return null; this.stacco = null; return K.fine?.() ?? null }
    if (this.d.piedi) return this.d.piedi.passo(m, dt) // src/a-piedi.js
    this.d.passo(m, dt); this.M.nevicata?.bufera?.scia(this.d, dt); this.riposo -= dt
    if (this.riposo < 0 && !this.d.aria) for (const imp of this.M.impianti) if (Math.hypot(this.d.x - imp.valle[0], this.d.z - imp.valle[1]) < 13) { if (this.M.ventoImpianti && !this.M.ventoImpianti.apre(imp)) continue; /* chiusa per vento: src/impianti-vento.js */ if (imp.tipo === 'cabinovia' && this.staccati(1, () => this.sali(imp))) return null; return this.sali(imp) } // in cabina gli sci si portano in mano
    return null
  }

  /** Il nome della pista sotto gli sci, se ce n'è una. */
  pista() { const p = this.d.dove; return p.margine > -3 && p.i >= 0 ? this.M.M.piste[p.i] : null }
}

/** La cartina: rilievo ombreggiato, piste, impianti, rifugi e dove sei. */
export class Mappa {
  /** `pronta`: il disegno arriva a righe, senza fermare la pagina. */
  constructor(mondo) {
    this.M = mondo; const M = mondo.M; this.P = (p) => [(p[0] - M.x0) / M.passo, (p[1] - M.z0) / M.passo]
    this.pronta = this.rilievo(mondo, M, M.w, M.h)
  }
  async rilievo(mondo, M, w, h) {
    const base = this.base = document.createElement('canvas'); base.width = w; base.height = h
    const x = base.getContext('2d'), img = x.createImageData(w, h), q = mondo.q
    for (let j = 0; j < h; j++, await calma()) for (let i = 0; i < w; i++) {
      const k = j * w + i, gx = (q[j * w + Math.min(w - 1, i + 2)] - q[j * w + Math.max(0, i - 2)]) / 20, gz = (q[Math.min(h - 1, j + 2) * w + i] - q[Math.max(0, j - 2) * w + i]) / 20
      const luce = limita(0.82 + (gx * 0.55 + gz * 0.55) * 0.5, 0.45, 1.05), quota = q[k] + M.h0
      const bosco = mondo.bosco(M.x0 + i * M.passo, M.z0 + j * M.passo, q[k], mondo.piste.vicina(M.x0 + i * M.passo, M.z0 + j * M.passo, this.p ??= {}).margine) > 0.45
      const D = img.data, K = k * 4; D[K] = (bosco ? 150 : 236) * luce; D[K + 1] = (bosco ? 182 : 241) * luce; D[K + 2] = (bosco ? 163 : 248) * luce; D[K + 3] = 255
    }
    x.putImageData(img, 0, 0)
    // Il solo rilievo serve alla cartina grande, che ridisegna piste e impianti a fuoco.
    const suolo = this.suolo = document.createElement('canvas'); suolo.width = w; suolo.height = h; suolo.getContext('2d').drawImage(base, 0, 0)
    this.tracciati(x, 1)
  }
  /** Piste, impianti e rifugi; `u` è quanto vale un punto della cartina. */
  tracciati(x, u) {
    const M = this.M.M, P = this.P
    x.lineCap = x.lineJoin = 'round'
    if (u !== 1) { x.strokeStyle = '#fff'; for (const p of M.piste) { x.lineWidth = (p.w > 26 ? 10 : 7) * u; x.beginPath(); p.p.forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](...P(q))); x.stroke() } } // il filo bianco le stacca dal bosco
    for (const p of M.piste) { x.strokeStyle = '#' + TINTA[p.c].toString(16).padStart(6, '0'); x.lineWidth = (p.w > 26 ? 7 : 4) * u; x.beginPath(); p.p.forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](...P(q))); x.stroke() }
    for (const i of this.M.impianti) { x.strokeStyle = '#10233c'; x.lineWidth = 2.5 * u; x.beginPath(); x.moveTo(...P(i.valle)); x.lineTo(...P(i.monte)); x.stroke(); for (const p of [i.valle, i.monte]) { x.fillStyle = '#10233c'; x.fillRect(P(p)[0] - 5 * u, P(p)[1] - 5 * u, 10 * u, 10 * u) } }
    for (const r of M.rifugi) { const [a, b] = P(r.p); x.fillStyle = '#8a4b22'; x.beginPath(); x.moveTo(a - 6 * u, b); x.lineTo(a, b - 7 * u); x.lineTo(a + 6 * u, b); x.lineTo(a + 6 * u, b + 5 * u); x.lineTo(a - 6 * u, b + 5 * u); x.fill() }
  }
  /** La cartina piccola: un pezzo di quella grande attorno a te, con il nord in alto. */
  piccola(tela, x, z, rotta) {
    const c = tela.getContext('2d'), L = tela.width, lato = 160, [a, b] = this.P([x, z])
    c.fillStyle = '#dfe6f0'; c.fillRect(0, 0, L, L)
    if (tela.nitida) { const k = L / lato; c.save(); c.imageSmoothingQuality = 'high'; c.beginPath(); c.rect(0, 0, L, L); c.clip(); c.scale(k, k); c.translate(lato / 2 - a, lato / 2 - b); c.drawImage(this.suolo, 0, 0); this.daVicino = true; this.tracciati(c, 0.8); this.daVicino = false; c.restore() } // sul telefono è grande: piste e impianti si ridisegnano a fuoco
    else c.drawImage(this.base, a - lato / 2, b - lato / 2, lato, lato, 0, 0, L, L)
    this.freccia(c, L / 2, L / 2, rotta, L / 12)
  }
  /** La cartina intera: la parte con le piste riempie il riquadro, con i nomi degli impianti che non si coprono. */
  grande(tela, x, z, rotta) {
    const M = this.M.M, k = Math.min(devicePixelRatio, 2), W = Math.round((tela.clientWidth || M.w) * k), H = Math.round((tela.clientHeight || M.h) * k)
    tela.width = W; tela.height = H; const c = tela.getContext('2d')
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9
    for (const q of [...M.piste.flatMap((p) => p.p), ...this.M.impianti.flatMap((i) => [i.valle, i.monte]), [x, z]]) { const [a, b] = this.P(q); x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b) }
    const s = Math.min(W / (x1 - x0 + 70), H / (y1 - y0 + 110)), ox = (x0 + x1) / 2 - W / 2 / s, oy = (y0 + y1) / 2 - H / 2 / s
    const schermo = this.schermo = (q) => { const [a, b] = this.P(q); return [(a - ox) * s, (b - oy) * s] }
    c.fillStyle = '#0f151f'; c.fillRect(0, 0, W, H)
    c.setTransform(s, 0, 0, s, -ox * s, -oy * s); c.drawImage(this.suolo, 0, 0); this.tracciati(c, k * 0.9 / s); c.setTransform(1, 0, 0, 1, 0, 0); this.via?.(c, k) // la via da seguire sta sotto i nomi
    const alto = Math.round(Math.max(15, Math.min(24, W / k / 25)) * k)
    c.font = `700 ${alto}px "Barlow Condensed", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'
    const [tx, ty] = schermo([x, z]), presi = [[tx - 18 * k, ty - 18 * k, 36 * k, 36 * k]]
    const nomi = this.M.impianti.map((i) => ({ nome: i.nome, p: i.monte })), Z = this.scelto; if (Z) { const [a, b] = schermo(Z.p); presi.push([a - 25 * k, b - 25 * k, 50 * k, 50 * k]); const g = nomi.findIndex((q) => q.nome === Z.nome); if (g >= 0) nomi.splice(g, 1); nomi.unshift({ ...Z, scelto: true }) } // chi hai scelto prende posto per primo
    for (const i of nomi) {
      const [a, b] = schermo(i.p), h = Math.round(alto * 1.35), w = largaTarga(c, i.nome, h)
      const r = (i.scelto ? 28 : 7) * k, posti = [[a - w / 2, b - h - r], [a - w / 2, b + r], [a + 9 * k, b - h / 2], [a - w - 9 * k, b - h / 2], [a - w / 2, b - 2 * h - 9 * k], [a - w / 2, b + h + 9 * k], [a + 9 * k, b - 2 * h], [a - w - 9 * k, b - 2 * h], [a + 9 * k, b + h], [a - w - 9 * k, b + h], [a - w / 2, b - 3.4 * h], [a - w / 2, b + 2.4 * h]].map(([u, v]) => [limita(u, 4, W - w - 4), limita(v, 4, H - h - 4), w, h])
      const q = posti.find((r) => presi.every((o) => r[0] > o[0] + o[2] || r[0] + r[2] < o[0] || r[1] > o[1] + o[3] || r[1] + r[3] < o[1])) ?? posti[0]
      presi.push(q)
      targa(c, i.nome, ...q, i.scelto ? '#ffc531' : undefined)
    }
    this.freccia(c, tx, ty, rotta, 15 * k)
  }
  freccia(c, x, y, rotta, r) {
    c.save(); c.translate(x, y); c.rotate(rotta); c.beginPath(); c.moveTo(0, -r); c.lineTo(r * 0.72, r * 0.8); c.lineTo(0, r * 0.35); c.lineTo(-r * 0.72, r * 0.8); c.closePath()
    c.fillStyle = '#f08a12'; c.strokeStyle = '#fff'; c.lineWidth = Math.max(2, r / 5); c.stroke(); c.fill(); c.restore()
  }
}
