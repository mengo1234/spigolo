// Sci libero a Racines: vai dove vuoi, la pendenza è quella vera, le seggiovie ti riportano su.
import { Discesa, spigoloDa } from './fisica.js'
import { limita } from './corpo.js'
import { equilibrio, aTerra, cadi } from './caduta.js'
import { TINTA } from './aperto.js'
import { attrito, frenando, leggiFreno, strisciata } from './frenata.js'

const g = 9.81, RAD = Math.PI / 180
const giro = (a) => Math.atan2(Math.sin(a), Math.cos(a)) // angolo fra -π e π

/** Come la discesa delle lezioni, ma su un terreno vero: rotta è la bussola (0 = nord, + = est). */
export class DiscesaLibera extends Discesa {
  constructor(mondo) {
    super({}); this.mondo = mondo; this.z = 0; this.ripido = 12; this.dove = {}; this.fresca = 0; this.affondo = 0
    this.terreno = (x, s) => mondo.altezza(x, -s) + (this.extra?.(x, -s) ?? 0) // extra: i trampolini
  }
  get gradi() { return this.ripido }

  metti(x, z, rotta) { Object.assign(this, { x, z, s: -z, rotta, v: 3, y: null, vy: 0, aria: 0, spigolo: 0, sbando: 0, giro: 0, spinta: 0, daAtterrare: 0, piega: 0, derapata: 0, spazza: 0, rincorsa: 0, fresca: 0, affondo: 0, corsa: undefined }) }

  passo(m, dt) {
    dt = Math.min(dt, 0.05)
    // Mentre freni di traverso gli sci puntano da una parte e tu scivoli ancora dall'altra: `corsa` è dove vai.
    if (this.corsa !== undefined) { this.rotta = this.corsa; this.corsa = undefined }
    if (equilibrio(this, frenando(this) ? null : m, dt)) return this.scivola(dt)
    leggiFreno(this, m, dt)
    const M = this.mondo, piega = m ? (m.piegaS != null ? (m.piegaS + m.piegaD) / 2 : m.piega ?? 45) : 45
    this.pieg = piega
    this.spigolo += ((m ? spigoloDa(m) : 0) - this.spigolo) * (1 - Math.exp(-dt * 20))
    const lato = Math.sign(this.spigolo) || 1, e = Math.abs(this.spigolo) * RAD
    const tiene = limita(0.45 + ((m ? (lato > 0 ? 1 - m.caricoD : m.caricoD) : 0.6) - 0.3) * 1.6, 0.4, 1)
    this.sbando += ((1 - tiene) * Math.min(1, e * 1.8) - this.sbando) * (1 - Math.exp(-dt * 5))
    this.sbando = Math.max(this.sbando, strisciata(this))
    const raggio = Math.max(7.5, 22 * Math.cos(Math.min(e, 1.2))), presa = Math.min(1, e / 0.55), piatti = 1 - presa
    // Il pendio sotto di te.
    const gx = (M.altezza(this.x + 1.2, this.z) - M.altezza(this.x - 1.2, this.z)) / 2.4, gz = (M.altezza(this.x, this.z + 1.2) - M.altezza(this.x, this.z - 1.2)) / 2.4
    const G = Math.hypot(gx, gz), massima = Math.atan2(-gx, gz), giu = -(gx * Math.sin(this.rotta) - gz * Math.cos(this.rotta))
    // Fuori pista la neve è alta e pesante: ci affondi, frena e gli sci girano con più fatica.
    const p = M.piste.vicina(this.x, this.z, this.dove), fr = limita((-0.5 - p.margine) / 3, 0, 1) * (1 - (M.battuto?.(this.x, this.z) ?? 0)) // sui percorsi segreti la neve è già pestata
    this.fresca = fr * fr * (3 - 2 * fr)
    this.affondo = this.aria ? 0 : this.fresca * (0.25 - 0.07 * limita(this.v / 14, 0, 1)) * (1 + 0.22 * Math.sin((this.x + this.z) * 1.3)) // da piano affondi di più, e galleggi a ondate
    this.giro = lato * presa * tiene * this.v / raggio * (this.aria ? 0.15 : 1) * (1 - 0.22 * this.fresca)
    this.rotta += this.giro * dt
    if (!this.aria) this.rotta += Math.sin(massima - this.rotta) * Math.min(1, G * 4) * 0.4 * piatti * dt // sci piatti: cercano la massima pendenza
    // In pista, se non stai curvando, la segui: basta stare in posizione. Davanti a un trampolino vai in centro al trampolino.
    const guida = piatti > 0.1 && !this.aria && !frenando(this), mira = guida ? M.mira?.(this.x, this.z, this.rotta) : null
    if (mira != null) this.rotta += giro(mira - this.rotta) * Math.min(1, 3 * piatti * dt)
    else if (guida && p.margine > -7) {
      let a = Math.atan2(p.tx, -p.tz), verso = 1
      if (Math.cos(a - this.rotta) < -0.25) { a += Math.PI; verso = -1 }
      const scarto = giro(a + limita(p.lat * verso / p.w * 1.4, -0.5, 0.5) - this.rotta)
      if (Math.abs(scarto) < 2) this.rotta += scarto * (p.margine > 0 ? 1.15 : 0.65) * piatti * dt
    }
    // In salita senza spinta ti giri da solo verso valle.
    if (giu < -0.05 && this.v < 4.2 && !frenando(this)) this.rotta += (Math.sign(giro(massima - this.rotta)) || 1) * 1.7 * dt
    // Ai confini della zona si torna indietro.
    const fx = Math.max(M.min[0] + 80 - this.x, this.x - M.max[0] + 80), fz = Math.max(M.min[1] + 80 - this.z, this.z - M.max[1] + 80), fuori = Math.max(fx, fz)
    if (fuori > 0) this.rotta += giro(Math.atan2((M.min[0] + M.max[0]) / 2 - this.x, this.z - (M.min[1] + M.max[1]) / 2) - this.rotta) * Math.min(3, fuori / 12) * dt
    const cosa = 1 / Math.hypot(1, giu)
    this.raccolto = limita((piega - 55) / 25, 0, 1)
    const forma = piega > 55 ? 1 - 0.45 * this.raccolto : 1 + 0.35 * limita((30 - piega) / 25, 0, 1)
    const neve = this.fresca
    const freno = this.aria ? 0.0045 * this.v * this.v * forma
      : g / Math.hypot(1, G) * (0.04 + 0.32 * this.sbando + neve * 0.07) + (0.0068 + neve * 0.008) * this.v * this.v * forma + Math.abs(this.giro) * (0.55 + neve * 0.5)
    this.v = limita(this.v + ((this.aria ? 0 : g * giu * cosa - attrito(this, 1 / Math.hypot(1, G))) - freno) * dt, frenando(this) ? 0 : Math.min(2.8, this.v + 2.2 * dt), 27) // frenando ci si ferma; se no sotto i 10 km/h ti spingi coi bastoni
    this.spingi(m, dt, 1 - 0.45 * neve) // nella fresca la spinta rende meno
    this.x += Math.sin(this.rotta) * this.v * dt; this.z -= Math.cos(this.rotta) * this.v * dt
    // Ti giri di lato: gli sci si mettono di traverso a dove stai andando, tanto più quanto ti giri.
    if (!this.aria && Math.abs(this.derapata) > 0.05) { this.corsa = this.rotta; this.rotta += this.derapata * 1.52 }
    const u = !this.aria && M.urto(this.x, this.z)
    if (u) {
      const dx = this.x - u[0], dz = this.z - u[1], L = Math.hypot(dx, dz) || 1, R = Math.hypot(u[0] - this.x, u[1] - this.z) < 3 ? 1.9 : 7.7
      this.x = u[0] + dx / L * R; this.z = u[1] + dz / L * R; this.rotta += (Math.sign(giro(massima - this.rotta)) || 1) * 0.5
      if (this.v > 5 && !cadi(this, 'urto')) this.eventi.push({ tipo: 'urto' })
      if (!this.caduta) this.v = 2.8
    }
    this.s = -this.z; this.max = Math.max(this.max, this.v); this.ripido = Math.max(0, Math.atan(G) / RAD)
    this.verticale(dt, piega)
    this.piega = Math.atan(this.v * Math.abs(this.giro) / g) / RAD * lato
  }
}

DiscesaLibera.prototype.scivola = function (dt) {
  aTerra(this, dt)
  const x = this.x + Math.sin(this.rotta) * this.v * dt, z = this.z - Math.cos(this.rotta) * this.v * dt
  if (this.mondo.urto(x, z)) this.v = 0; else { this.x = x; this.z = z }
  this.s = -this.z; this.piega = 0; this.verticale(dt, 60)
}

/** Il giro: scii, arrivi alla base di un impianto, sali, riparti. */
export class Giro {
  constructor(mondo) { this.M = mondo; this.d = new DiscesaLibera(mondo); this.salita = null; this.riposo = 0 }

  /** Scende dalla cima di un impianto: il primo punto di pista abbastanza lontano dalla stazione. */
  uscita(imp) {
    const [mx, mz] = imp.monte, h = this.M.grezza(mx, mz); let meglio = null, voto = 1e9
    for (const p of this.M.M.piste) for (let k = 0; k + 1 < p.p.length; k++) {
      const [x, z] = p.p[k], d = Math.hypot(x - mx, z - mz)
      if (d < 20 || d > 260 || this.M.grezza(x, z) > h + 6) continue
      const v = d - (p.w > 26 ? 40 : 0); if (v < voto) { voto = v; const [bx, bz] = p.p[k + 1]; meglio = [x, z, Math.atan2(bx - x, z - bz)] }
    }
    return meglio ?? [mx + imp.ux * 26, mz + imp.uz * 26, Math.atan2(imp.ux, -imp.uz)]
  }

  parti(imp) { this.salita = null; this.d.metti(...this.uscita(imp)); this.riposo = 2; this.arrivato = imp }

  /** Dalla cartina: dritto a un punto, per esempio la partenza di una gara. */
  vai(x, z, rotta) { this.salita = null; this.d.metti(x, z, rotta); this.d.caduta = null; this.riposo = 2 }

  passo(m, dt) {
    const S = this.salita
    if (S) {
      S.s += S.velocita * dt
      if (S.s >= S.imp.L - 6) { this.parti(S.imp); return 'cima' }
      return null
    }
    this.d.passo(m, dt); this.riposo -= dt
    if (this.riposo < 0 && !this.d.aria) for (const imp of this.M.impianti) if (Math.hypot(this.d.x - imp.valle[0], this.d.z - imp.valle[1]) < 13) { this.salita = { imp, s: 8, velocita: Math.max(14, imp.L / 75) }; return 'sali' }
    return null
  }

  /** Il nome della pista sotto gli sci, se ce n'è una. */
  pista() { const p = this.d.dove; return p.margine > -3 && p.i >= 0 ? this.M.M.piste[p.i] : null }
}

/** La cartina: rilievo ombreggiato, piste, impianti, rifugi e dove sei. */
export class Mappa {
  constructor(mondo) {
    this.M = mondo; const M = mondo.M, w = M.w, h = M.h
    const base = this.base = document.createElement('canvas'); base.width = w; base.height = h
    const x = base.getContext('2d'), img = x.createImageData(w, h), q = mondo.q
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const k = j * w + i, gx = (q[j * w + Math.min(w - 1, i + 2)] - q[j * w + Math.max(0, i - 2)]) / 20, gz = (q[Math.min(h - 1, j + 2) * w + i] - q[Math.max(0, j - 2) * w + i]) / 20
      const luce = limita(0.82 + (gx * 0.55 + gz * 0.55) * 0.5, 0.45, 1.05), quota = q[k] + M.h0
      const bosco = mondo.bosco(M.x0 + i * M.passo, M.z0 + j * M.passo, q[k], mondo.piste.vicina(M.x0 + i * M.passo, M.z0 + j * M.passo, this.p ??= {}).margine) > 0.45
      const c = bosco ? [150, 182, 163] : [236, 241, 248]
      img.data.set([c[0] * luce, c[1] * luce, c[2] * luce, 255], k * 4)
    }
    x.putImageData(img, 0, 0)
    const P = (p) => [(p[0] - M.x0) / M.passo, (p[1] - M.z0) / M.passo]
    x.lineCap = x.lineJoin = 'round'
    for (const p of M.piste) { x.strokeStyle = '#' + TINTA[p.c].toString(16).padStart(6, '0'); x.lineWidth = p.w > 26 ? 7 : 4; x.beginPath(); p.p.forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](...P(q))); x.stroke() }
    for (const i of mondo.impianti) { x.strokeStyle = '#10233c'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(...P(i.valle)); x.lineTo(...P(i.monte)); x.stroke(); for (const p of [i.valle, i.monte]) { x.fillStyle = '#10233c'; x.fillRect(P(p)[0] - 5, P(p)[1] - 5, 10, 10) } }
    for (const r of M.rifugi) { const [a, b] = P(r.p); x.fillStyle = '#8a4b22'; x.beginPath(); x.moveTo(a - 6, b); x.lineTo(a, b - 7); x.lineTo(a + 6, b); x.lineTo(a + 6, b + 5); x.lineTo(a - 6, b + 5); x.fill() }
    this.P = P
  }
  /** La cartina piccola: un pezzo di quella grande attorno a te, con il nord in alto. */
  piccola(tela, x, z, rotta) {
    const c = tela.getContext('2d'), L = tela.width, lato = 160, [a, b] = this.P([x, z])
    c.fillStyle = '#dfe6f0'; c.fillRect(0, 0, L, L); c.drawImage(this.base, a - lato / 2, b - lato / 2, lato, lato, 0, 0, L, L)
    this.freccia(c, L / 2, L / 2, rotta, L / 17)
  }
  /** La cartina intera, con i nomi degli impianti. */
  grande(tela, x, z, rotta) {
    const M = this.M.M; tela.width = M.w; tela.height = M.h; const c = tela.getContext('2d'); c.drawImage(this.base, 0, 0)
    c.font = '700 34px "Barlow Condensed", sans-serif'; c.textAlign = 'center'; c.lineJoin = 'round'
    for (const i of this.M.impianti) { const [a, b] = this.P(i.monte); c.lineWidth = 8; c.strokeStyle = '#fff'; c.strokeText(i.nome, a, b - 13); c.fillStyle = '#10233c'; c.fillText(i.nome, a, b - 13) }
    this.freccia(c, ...this.P([x, z]), rotta, 24)
  }
  freccia(c, x, y, rotta, r) {
    c.save(); c.translate(x, y); c.rotate(rotta); c.beginPath(); c.moveTo(0, -r); c.lineTo(r * 0.72, r * 0.8); c.lineTo(0, r * 0.35); c.lineTo(-r * 0.72, r * 0.8); c.closePath()
    c.fillStyle = '#f08a12'; c.strokeStyle = '#fff'; c.lineWidth = Math.max(2, r / 5); c.stroke(); c.fill(); c.restore()
  }
}
