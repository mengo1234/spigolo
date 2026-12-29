// L'aereo che scende sulla neve. Come negli altiporti veri: atterra in salita, che lo frena, gira in cima, aspetta col motore al minimo e riparte in discesa, che lo lancia.
//   arriva → tocca → corre → gira → sosta → decolla → via      (qualcuno sulla striscia: riattacca prima di impegnarsi e torna indietro)
// Se in sosta ti fermi vicino, chi pilota ti vede e al decollo dondola le ali; se gli scii accanto fino allo stacco, meglio ancora. Se tiri dritto riparte lo stesso: restano i solchi degli sci.
// Fatto «atterraggio»: { stato: 'arriva'|'tocca'|'fermo'|'salutato'|'decolla'|'insieme'|'riattacca'|'tracce', x, y, z, dist, premio }.
import { limita, liscio } from './aereo-volo.js'
import { inVista } from './aereo-evento.js'
import { ScenaAereo } from './aereo-scena.js'
import { Solco } from './montagna-neve.js'
const { PI, sin, cos, abs, atan, atan2, hypot, max, min, sqrt, floor } = Math
export const STRISCIA = { lunga: 110, da: 1400, ali: 7, scarto: 13, virata: 6.5, plana: 0.075, volta: -640, raggio: 190 } // metri: corsa in salita · da dove si vede arrivare · mezza larghezza pulita · quanto si sposta girando in cima · raggio della girata · pendenza della planata · dove si decide · raggio della riattaccata
const RUOTE = 1.667, AVANTI = 1.1, SEDUTO = 0.217 // gli sci sotto e davanti al centro dell'aereo, e quanto sta seduto sulla coda

/** Dove si può atterrare: strisce libere in salita, vicino alle piste ma mai sopra, con l'avvicinamento sgombro da monti, boschi e funi. */
export class Strisce {
  constructor(M, luoghi) { Object.assign(this, { M, luoghi, lista: [], finito: false }) }
  /** Perché no: una parola, o null. (x, z) è dove si tocca, a la direzione della salita. */
  prova(x, z, a, lato) {
    const { M, luoghi: L } = this, g = (u, v) => M.grezza(u, v), ux = sin(a), uz = cos(a), S = STRISCIA, y0 = g(x, z); let y = y0, prima = null
    for (let s = 10; s <= S.lunga; s += 10) { const px = x + ux * s, pz = z + uz * s, w = g(px, pz), p = (w - y) / 10; if (p < -0.02 || p > 0.34 || prima !== null && abs(p - prima) > 0.12) return 'gobbe'; prima = p; y = w; for (const k of s > S.lunga - 50 ? [-8, 8 * lato, 18 * lato] : [-8, 8]) if (abs(g(px + uz * k, pz - ux * k) - w) / abs(k) > 0.26) return 'storta' }
    const sale = (y - y0) / S.lunga; if (sale < 0.05) return 'piatta'
    for (let s = 0; s <= S.lunga + 6; s += 8) for (const k of s > S.lunga - 50 ? [0, -7, 7, 14 * lato, 20 * lato] : [0, -7, 7]) { const q = L.vieta(x + ux * s + uz * k, z + uz * s - ux * k); if (q) return q }
    const libero = (px, pz, alto, serve) => { if (px < M.min[0] || pz < M.min[1] || px > M.max[0] || pz > M.max[1]) return true; const q = g(px, pz) + (M.coperto(px, pz) > 0.1 ? 13 : 0); if (q + serve > alto) return false; if (alto - q < 34) for (const i of M.impianti) { const l = hypot(i.monte[0] - i.valle[0], i.monte[1] - i.valle[1]) || 1, vx = (i.monte[0] - i.valle[0]) / l, vz = (i.monte[1] - i.valle[1]) / l, dx = px - i.valle[0], dz = pz - i.valle[1], t = dx * vx + dz * vz; if (t > -20 && t < l + 20 && abs(dx * vz - dz * vx) < 18) return false } return true }
    for (let s = 24; s <= S.da; s += 16) if (!libero(x - ux * s, z - uz * s, y0 + 1.5 + S.plana * s, min(24, 1 + 0.1 * s))) return 'avvicinamento'
    // la riattaccata: una virata larga a mezza strada, dalla parte più bassa
    let fuga = 0; for (const l of [1, -1]) { let ok = true; for (let t = 0; t <= PI && ok; t += 0.2) { const R = S.raggio, s = S.volta + R * sin(t), k = l * R * (1 - cos(t)); ok = libero(x + ux * s + uz * k, z + uz * s - ux * k, y0 - S.volta * S.plana + 1.5 + t * R * 0.05, 24) } if (ok) { fuga = l; break } } if (!fuga) return 'fuga'
    this.lista.push({ x, z, y: y0, a, lato, fuga, sale }); return null
  }
  /** Un pezzo per volta, tutto attorno alle piste. */
  * cerca() {
    const T = 28, celle = new Set(); let conta = 0; for (const p of this.M.M.piste) for (let i = 0; i + 1 < p.p.length; i++) { yield; const [ax, az] = p.p[i], [bx, bz] = p.p[i + 1], n = Math.ceil(hypot(bx - ax, bz - az) / T); for (let j = 0; j < n; j++) for (let u = -9; u <= 9; u++) for (let v = -9; v <= 9; v++) if (u * u + v * v < 82) celle.add(floor((ax + (bx - ax) * j / n) / T + u) * 4096 + floor((az + (bz - az) * j / n) / T + v)) } yield
    for (const c of celle) {
      const j = ((c % 4096) + 4096 + 2048) % 4096 - 2048, i = (c - j) / 4096, x = (i + 0.5) * T, z = (j + 0.5) * T; if (++conta % 5 === 0) yield; if (this.lista.some((q) => hypot(q.x - x, q.z - z) < 45) || this.luoghi.vieta(x, z)) continue
      const g = (u, v) => this.M.grezza(u, v), su = atan2(g(x + 30, z) - g(x - 30, z), g(x, z + 30) - g(x, z - 30)); giri: for (const e of [0, 0.2, -0.2, 0.42, -0.42, 0.7, -0.7]) for (const l of [1, -1]) { yield; if (!this.prova(x, z, su + e, l)) break giri }
    }
    this.finito = true
  }
}

/** Solo numeri: dove sta l'aereo, com'è messo, che cosa fa. */
export class Atterra {
  constructor({ M, quota, caso, manda = () => {}, gente = () => false }) { Object.assign(this, { M, quota, caso, manda, gente, stato: 'fermo', volo: {} }) }
  get vola() { return this.stato !== 'fermo' }
  get aTerra() { return ['corre', 'gira', 'sosta', 'decolla'].includes(this.stato) }
  parti(q) { this.q = q; this.ux = sin(q.a); this.uz = cos(q.a); Object.assign(this, { stato: 'arriva', s: -STRISCIA.da, k: 0, v: 31, h: 0, t: 0, giro: q.a, becco: 0, rollio: 0, gas: 0.6, coda: 0, motore: 0, visto: false, salutato: false, insieme: 0, ferma: 30 + 25 * this.caso(), vy: 0, prossimo: 0 }); this.metti(0); this.dici('arriva') }
  dove(s, k, o = {}) { o.x = this.q.x + this.ux * s + this.uz * k; o.z = this.q.z + this.uz * s - this.ux * k; return o }
  dici(stato, altro = {}) { const a = this.volo, d = this.d; this.manda('atterraggio', { stato, x: a.x, y: a.y, z: a.z, dist: d ? hypot(a.x - d.x, a.z - d.z) : 999, ...altro }) }
  /** Qualcuno davanti al muso, entro tanti metri? */
  davanti(metri, largo = 5) { const a = this.volo, fx = sin(this.giro), fz = cos(this.giro), d = this.d, c = (x, z) => { const dx = x - a.x, dz = z - a.z, l = dx * fx + dz * fz; return l > 0 && l < metri && abs(dx * fz - dz * fx) < largo }; if (d && c(d.x, d.z)) return true; for (let l = 8; l < metri; l += 8) if (this.gente(a.x + fx * l, a.z + fz * l, 4)) return true; return false }
  libera() { const o = {}; for (let s = -30; s <= STRISCIA.lunga; s += 10) { this.dove(s, 0, o); if (this.gente(o.x, o.z, 9) || this.d && hypot(this.d.x - o.x, this.d.z - o.z) < 9) return false } return true }
  passo(dt, d) {
    if (this.stato === 'fermo' || !(dt > 0)) return; this.d = d; this.t += dt; const S = STRISCIA, era = this.stato, s0 = this.s
    if (this.stato === 'arriva') {
      this.v += ((this.s > -330 ? 22 : 31) - this.v) * min(1, dt * 0.35); this.s += this.v * dt; this.gas = this.s > -260 ? 0.25 : 0.55; this.becco = -atan(S.plana) + 0.10 * liscio(-330, -120, this.s); this.rollio = 0.03 * sin(this.t * 0.8)
      if (s0 < S.volta && this.s >= S.volta && (!this.libera() || ['nevicata', 'bufera', 'nebbia'].includes(this.M.cielo?.nome))) { this.stato = 'riattacca'; this.t = 0; this.y0 = this.y = this.volo.y; this.dici('riattacca') }
      const w = this.M.grezza(...this.terra()), plana = this.q.y + 1.2 - this.s * S.plana - w; if (this.s < -60) { this.h = plana; this.h0 = plana; this.p0 = (plana - (this.hp ?? plana)) / max(1e-3, this.s - s0); this.hp = plana }
      else { const L = 78, u = limita((this.s + 60) / L, 0, 1), p = limita(this.p0, -0.35, -0.05) * L; this.h = max(0, this.h0 * (2 * u ** 3 - 3 * u * u + 1) + p * (u ** 3 - 2 * u * u + u)); this.becco = -atan(S.plana) + 0.10 + 0.20 * liscio(0.25, 0.95, u); if (u >= 1 || this.h < 0.02 && u > 0.5) { this.h = 0; this.stato = 'corre'; this.t = 0; this.s1 = this.s; this.v1 = this.v; this.dici('tocca', { forza: 0.7 }) } }
    } else if (this.stato === 'corre') { // rimbalza una volta, poi la salita e la neve fanno da freno
      const X = S.lunga - 18 - this.s1, u = limita((this.s - this.s1) / X, 0, 1); this.v = max(2.4, this.v1 * sqrt(max(0, 1 - u))); if (this.davanti(8 + this.v * this.v / 11)) this.v = max(0, this.freno = min(this.freno ?? this.v, this.v) - 7 * dt); else this.freno = null
      this.s += this.v * dt; const b = (this.s - this.s1 - 3) / 15; this.h = b > 0 && b < 1 ? 0.42 * sin(PI * b) : 0; if (s0 - this.s1 < 18 && this.s - this.s1 >= 18) this.dici('tocca', { forza: 0.4 }); this.gas = u > 0.55 ? 0.45 : 0.12; this.coda = liscio(16, 6, this.v); if (u >= 0.985) { this.stato = 'gira'; this.t = 0; this.th = 0 }
    } else if (this.stato === 'gira') { const fermo = this.davanti(11, 4); this.v += ((fermo ? 0 : 3.1) - this.v) * min(1, dt * 2); this.th += this.v / S.virata * dt; this.gas = 0.55; const th = min(PI, this.th); this.gs ??= this.s; this.s = this.gs + S.virata * sin(th); this.k = this.q.lato * S.virata * (1 - cos(th)); this.giro = this.q.a + this.q.lato * th; if (this.th >= PI) { this.stato = 'sosta'; this.t = 0; this.v = 0; this.gs = null; this.dici('fermo') } }
    else if (this.stato === 'sosta') {
      this.gas = 0.10; const D = hypot(d.x - this.volo.x, d.z - this.volo.z); if (!this.salutato && D < 9.5 && (d.v ?? 0) < 4 && this.tocca) { this.salutato = true; this.dici('salutato', { premio: 8 }) }
      if (this.t > this.ferma - 5) this.gas = 0.10 + 0.9 * liscio(this.ferma - 5, this.ferma, this.t); if (this.t > this.ferma && !this.davanti(70, 6)) { this.stato = 'decolla'; this.t = 0; this.dici('decolla') } }
    else if (this.stato === 'decolla') {
      const via = this.v < 12 && this.davanti(14 + this.v * this.v / 9), sale = this.inclina ?? 0; this.gas = via ? 0.15 : 1; this.v = max(0, this.v + (via ? -7 : 2.3 - 5 * sale) * dt); this.sd ??= this.s; this.s -= this.v * dt; const di = (s) => this.q.lato * S.scarto * liscio(this.sd - 60, this.sd, s), dk = di(this.s) - di(this.s - 1); this.k = di(this.s); this.giro = this.q.a + this.q.lato * PI + atan(dk); this.coda = 1 - liscio(5, 12, this.v)
      if (this.v > 6 && hypot(d.x - this.volo.x, d.z - this.volo.z) < 32 && (d.v ?? 0) > 5) this.insieme += dt; if (this.v > 19.5) { this.stato = 'via'; this.t = 0; this.vy = 0; this.y = this.volo.y; if (this.insieme > 1.6) this.dici('insieme', { premio: 12 }) } }
    else if (this.stato === 'via') this.sale(dt)
    else if (this.stato === 'riattacca') { const R = S.raggio, th = this.v * this.t / R; this.v = 30; this.gas = 1; if (th < PI) { this.s = S.volta + R * sin(th); this.k = this.q.fuga * R * (1 - cos(th)); this.giro = this.q.a + this.q.fuga * th } else { this.s = S.volta - (this.v * this.t - PI * R); this.k = this.q.fuga * 2 * R; this.giro = this.q.a + PI * this.q.fuga } this.y = this.y0 + this.v * this.t * 0.05; this.rollio = -this.q.fuga * 0.45 * liscio(0, 0.2, th) * liscio(PI, PI - 0.2, th); this.becco = 0.05; if (this.s < -S.da - 500) { this.y0 = null; this.azzera(); return } }
    this.metti(dt); if ((this.motore -= dt) <= 0) { const a = this.volo, D = hypot(a.x - d.x, a.y - (d.y ?? a.y), a.z - d.z); this.motore = 0.5; if (D < 1300) this.manda('motore', { x: a.x, y: a.y, z: a.z, vx: a.vx, vy: a.vy, vz: a.vz, dist: D, forza: limita(1 - D / 1300, 0, 1) ** 1.6 * (0.35 + 0.65 * this.gas), sale: a.becco, gas: this.gas }) }
    if (era !== this.stato && this.stato === 'fermo') return
  }
  /** Si stacca, prende velocità restando basso e poi sale; la terra davanti gli dice quanto. */
  sale(dt) {
    this.v += (33 - this.v) * min(1, dt * 0.14); this.gas = 1; this.s -= this.v * dt; const o = {}; let serve = 0.4; for (const l of [30, 80, 150, 240]) { this.dove(this.s - l, this.k, o); const w = this.M.grezza(o.x, o.z) + (this.M.coperto(o.x, o.z) > 0.1 ? 14 : 0) + min(26, l * 0.12); serve = max(serve, (w - this.y) / l * this.v) }
    this.vy += (limita(max(serve, 1.6 * liscio(1, 6, this.t)), -1, 5) - this.vy) * min(1, dt * 1.4); this.y += this.vy * dt; this.becco = atan(this.vy / this.v) + 0.09 * liscio(4, 0, this.t); const w = this.t - 2.2; this.rollio = this.salutato && w > 0 && w < 4.2 ? 0.42 * sin(w * PI * 2 / 1.4) * liscio(0, 0.5, w) * liscio(4.2, 3.6, w) : 0.02 * sin(this.t); if (this.s < -1700) this.azzera(true)
  }
  terra() { const o = this.dove(this.s, this.k, this.o ??= {}); return [o.x, o.z] }
  metti(dt) {
    const a = this.volo, o = this.dove(this.s, this.k, this.o ??= {}), fx = sin(this.giro), fz = cos(this.giro), g = this.aTerra ? this.quota : (x, z) => this.M.grezza(x, z), ox = a.x, oy = a.y, oz = a.z; let p = this.becco, r = this.rollio
    if (this.aTerra) { const e = 3; this.inclina = (g(o.x + fx * e, o.z + fz * e) - g(o.x - fx * e, o.z - fz * e)) / (2 * e); const t = 1.4, tr = atan((g(o.x + fz * t, o.z - fx * t) - g(o.x - fz * t, o.z + fx * t)) / (2 * t)), voglio = atan(this.inclina) + SEDUTO * this.coda; this.pp = dt ? (this.pp ?? this.becco) + (voglio - (this.pp ?? this.becco)) * min(1, dt * 4) : voglio; this.rr = (this.rr ?? 0) + (tr - (this.rr ?? 0)) * min(1, dt * 5); p = this.pp; r = this.rr } else { const k = dt ? min(1, dt * 4.5) : 1; p = this.pp = (this.pp ?? p) + (p - (this.pp ?? p)) * k; r = this.rr = (this.rr ?? r) + (r - (this.rr ?? r)) * k }
    // l'aereo si appoggia sugli sci: il suo centro sta dietro e sopra, e dipende da quanto è inclinato
    const av = AVANTI * cos(p) + RUOTE * sin(p), su = RUOTE * cos(p) - AVANTI * sin(p); a.x = o.x; a.z = o.z; a.y = this.stato === 'via' || this.stato === 'riattacca' ? this.y : g(o.x + fx * av, o.z + fz * av) + su + max(0, this.h); if (this.stato === 'arriva' && this.s < -60) a.y = this.q.y + 1.2 - this.s * STRISCIA.plana + RUOTE
    a.muso = this.giro; a.becco = p; a.rollio = r; a.gas = this.gas; a.terra = this.aTerra && this.h < 0.05 ? 1 : 0; a.piedi = av; if (dt > 0 && ox !== undefined) { a.vx = (a.x - ox) / dt; a.vy = (a.y - oy) / dt; a.vz = (a.z - oz) / dt } else { a.vx = fx * this.v; a.vz = fz * this.v; a.vy = 0 }
  }
  azzera() { this.stato = 'fermo'; this.y0 = null; this.hp = null; this.gs = null; this.pp = this.rr = this.sd = undefined; this.volo = {} }
}

export class Atterraggio {
  constructor(R) { this.R = R; this.id = 'atterraggio'; this.peso = 2.4; this.riposo = 1500; const { M } = R; this.strisce = new Strisce(M, R.aereo.luoghi); this.lavoro = this.strisce.cerca(); const quota = (x, z) => M.altezza(x, z); this.E = new Atterra({ M, quota, caso: R.caso, manda: (t, d) => R.manda(t, d), gente: (x, z, r) => R.gente(x, z, r) }); this.scena = new ScenaAereo({ scena: R.scena, M, quota, polvere: R.polvere }) }
  get attivo() { return this.E.vola && !(this.E.stato === 'sosta' && this.E.t > 150) && !(this.E.stato === 'via' && this.E.t > 25) && !(this.E.stato === 'riattacca' && this.E.t > 25) }
  prepara() { if (this.strisce.finito) return true; const da = performance.now(); while (performance.now() - da < 0.7) if (this.lavoro.next().done) break; return this.strisce.finito }
  adatto(k) { return this.strisce.finito && !this.E.vola && k.notte < 0.25 && k.ora > 8 && k.ora < 16.6 && !['nevicata', 'bufera', 'nebbia'].includes(k.tempo) && k.zona !== 'paese' }
  /** Fra le strisce vicine, quella che chi scende si troverà davanti quando l'aereo tocca. */
  inizia(k) {
    const f = this.R.futuro(k.d), T = STRISCIA.da / 29, { M } = this.R; let b = null, m = -1e9
    for (const q of this.strisce.lista) { const p = f?.(T) ?? k.d, D = hypot(q.x - p.x, q.z - p.z); if (D < 60 || D > 420) continue; const w = this.R.soffio(q.x, q.z, 30); if (hypot(w[0], w[2]) > 7 || this.ultima === q) continue; let n = 0; for (const [s, t, su] of [[-230, -9, 19], [-90, -4, 9], [20, 0, 2], [70, 5, 2]]) { const o = f?.(T + t) ?? { ...k.d, y: M.grezza(k.d.x, k.d.z) }; if (inVista(M, o, q.x + sin(q.a) * s, M.grezza(q.x + sin(q.a) * s, q.z + cos(q.a) * s) + su, q.z + cos(q.a) * s, 0.7)) n++ } const voto = n - D / 400; if (voto > m) { m = voto; b = q } }
    if (!b || m < 0.2 || this.R.gente(b.x, b.z, 30)) return false; this.ultima = b; this.via(); this.E.parti(b); return true
  }
  via() { this.solchi?.forEach((s) => s.togli()); this.solchi = null; this.dove = null }
  passo(dt, k) {
    if (!this.strisce.finito) { this.prepara(); return } this.E.tocca = k.interagisce; this.E.passo(dt, k.d)
    const T = this.dove; if (T) { T.eta += dt; const D = hypot(T.x - k.d.x, T.z - k.d.z); if (!T.trovata && !this.E.vola && T.eta > 40 && D < 7 && k.interagisce) { T.trovata = true; this.R.manda('atterraggio', { stato: 'tracce', x: T.x, y: k.d.y, z: T.z, premio: 3 }) } if (T.eta > 900 && D > 300) this.via() }
  }
  disegna(dt, camera) {
    const { E, R } = this; this.scena.t += dt; this.scena.volo(E, camera); if (!E.vola) return; const a = E.volo, N = R.neve, q = (x, z) => R.M.altezza(x, z)
    if (!N || !E.aTerra && !(E.stato === 'via' && E.t < 1.5) && !(E.stato === 'arriva' && E.h < 5)) return; const fx = sin(a.muso), fz = cos(a.muso), px = a.x + fx * a.piedi, pz = a.z + fz * a.piedi
    if (E.gas > 0.12 && (E.aTerra || E.h < 5)) N.elica(a.x, a.z, fx, fz, dt, E.gas * (E.aTerra ? 1 : 0.6), q)
    if (E.aTerra && E.h < 0.06) { for (const l of [-1.3, 1.3]) N.sci(px + fz * l, q(px + fz * l, pz - fx * l), pz - fx * l, a.vx, a.vz, dt, 1) }
    if (E.aTerra && (this.era ?? 1) > 0.06 && E.h <= 0.06) for (const l of [-1.3, 1.3]) N.tonfo(px + fz * l, q(px + fz * l, pz - fx * l), pz - fx * l, 0.5, E.t < 0.4 ? 1.3 : 0.7, a.vx, a.vz); this.era = E.h
    if (E.aTerra && E.h < 0.06 && E.v > 0.2) this.segna(px, pz, fx, fz, q); else this.salta = true
  }
  /** I due solchi degli sci, una sezione ogni mezzo metro. Restano finché non te ne vai. */
  segna(x, z, fx, fz, q) { this.solchi ??= [0, 1].map(() => new Solco(this.R.scena, 560, 0.9)); const u = this.ultimo; if (u && !this.salta && hypot(x - u[0], z - u[1]) < 0.45) return; [-1.3, 1.3].forEach((l, i) => { const a = x + fz * l, b = z - fx * l; this.solchi[i].metti(a, b, fx, fz, q, this.salta); this.R.M.nevicata?.pesta?.(a, b, 0.4) }); this.salta = false; this.ultimo = [x, z]; if (!this.dove) this.dove = { x, z, eta: 0 } }
  /** Chi scia trova un aereo, non la sua immagine: ci si ferma contro. */
  urto(x, z) { const E = this.E; if (!E.aTerra) return null; const a = E.volo, fx = sin(a.muso), fz = cos(a.muso), dx = x - a.x, dz = z - a.z, l = limita(dx * fx + dz * fz, -5, 3.3), cx = a.x + fx * l, cz = a.z + fz * l; return hypot(x - cx, z - cz) < (l > 0 ? 1.7 : 0.9) ? [cx, cz] : null }
  chiudi() { this.E.azzera(); this.scena.azzera(); this.via() }
}
