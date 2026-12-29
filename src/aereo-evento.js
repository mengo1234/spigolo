// L'aereo di montagna, dall'inizio alla fine, senza grafica: chi lo disegna è aereo-scena.js, chi decide quando è regia-montagna.js.
//   arriva → sgancia → scende → posato → aperto (da te, da chi passava, o insieme) → tracce → finito
// Il mondo non aspetta: se non ci vai tu, ci va qualcun altro, e quello che resta dipende da lui. Col vento sbagliato l'aereo passa e non lancia.
import { Pacco, TELO, VOLO, limita, liscio, pianoPiano, prevedi } from './aereo-volo.js'
import { SPAZIO } from './aereo-luogo.js'
const { hypot, sin, cos, max, min, PI } = Math

export const CONTENUTI = ['festa', 'precisione', 'indizio', 'comica']
export const PREMI = { festa: 12, precisione: 10, indizio: 10, comica: 8, tracce: 4, insieme: 6 } // monete proposte: le dà chi tiene i premi (fatto «pacco»)
export const BRUTTO = ['nevicata', 'bufera', 'nebbia'], TROPPO = 7 // tempo in cui non si vola · m/s di vento a quota del telo oltre cui non si lancia
const VICINO = 3.6, PIANO = 3.2, ATTESA = 0.7 // metri e velocità per aprire la cassa, e per quanto
const RESTA = 210, SCORDA = 620 // secondi prima che la cassa aperta diventi una traccia · e che anche la traccia sparisca, se non c'è nessuno

export const OCCHIATA = 0.16 // di quanto (rad) lo sguardo si alza da solo verso l'aereo e il telo: montagna-mani.js
/** Il bordo alto dell'inquadratura per chi scia qui: sul ripido la camera guarda in giù e il cielo si stringe. Gli stessi conti di scena.js. */
export function cielo(M, d) { const s = sin(d.rotta ?? 0), c = -cos(d.rotta ?? 0), m = limita((M.grezza(d.x + s * 14, d.z + c * 14) - M.grezza(d.x, d.z)) / 14, -0.6, 0.35); return 0.81 * m - 0.086 + 0.37 }
export function inVista(M, d, x, y, z, largo = 0.62, alto = cielo(M, d) + OCCHIATA) { // sta nell'inquadratura di chi scia (davanti, non troppo alto) e niente lo copre? d: { x, z, y, rotta }
  const dx = x - d.x, dz = z - d.z, D = hypot(dx, dz) || 1, y0 = (d.y ?? M.grezza(d.x, d.z)) + 2.2; if ((dx * sin(d.rotta ?? 0) - dz * cos(d.rotta ?? 0)) / D < cos(largo) || (y - y0) / D > alto) return false
  for (let i = 1; i < 12; i++) { const k = (i / 12) ** 1.6; if (M.grezza(d.x + dx * k, d.z + dz * k) > y0 + (y - y0) * k) return false } return true
}
export class Aereo {
  /** soffio(x, z, h): l'aria (campo.soffio); quota(x, z): la neve; manda(tipo, dati): i fatti. */
  constructor({ M, luoghi, soffio, quota, caso, manda = () => {}, gente = () => false }) { Object.assign(this, { M, luoghi, soffio, quota, caso, manda, gente }); this.stato = 'fermo'; this.t = 0; this.volo = {}; this.pacco = null; this.npc = null; this.finiti = [] }
  get attivo() { return ['cerca', 'arriva', 'scende', 'posato'].includes(this.stato) }
  /** In aria, o appena passato: finché vola si disegna anche se il pacco è già giù. */
  get vola() { return !!this.R && this.s < this.R.fino }

  /** Sceglie radura e rotta per chi sta in d. Torna falso se qui, adesso, non si può: il tempo, il vento, nessuna radura. */
  prova(d, opzioni) { const G = this.scegli(d, opzioni); let r = G.next(); while (!r.done) r = G.next(); return r.value }
  /** Lo stesso, a fette di un millesimo per fotogramma: torna vero se vale la pena cercare; se poi la rotta non c'è, torna tutto fermo. */
  avvia(d, opzioni) { const G = this.scegli({ ...d }, opzioni), r = G.next(); if (r.done) return !!r.value; this.stato = 'cerca'; this.R = null; this.pacco = null; this.lavoro = G; return true }
  cerca() { const da = performance.now(); let r; do r = this.lavoro.next(); while (!r.done && performance.now() - da < 1); if (r.done) { this.lavoro = null; if (!r.value) this.stato = 'fermo' } }
  * scegli(d, { tempo = 'sereno', notte = 0, scarta = [], futuro = null } = {}) {
    if (this.attivo || this.vola || BRUTTO.includes(tempo) || notte > 0.25) return false
    if (this.ventoAlto(d.x, d.z) > TROPPO) return false
    // l'aereo ci mette quaranta secondi ad arrivare: la radura si sceglie per dove sarà chi scia, e fra le possibili vince quella col telo davanti agli occhi
    const T = VOLO.prima / VOLO.v, poi = futuro?.(T + 4), L = this.luoghi.vicine(poi ?? d, this.caso, this.gente, poi ? 80 : 110, poi ? 400 : 460, poi ? 18 : 5); if (poi) { const V = new Map(L.map((q) => [q, this.mostra(q, futuro, T)])); L.sort((a, b) => V.get(b) - V.get(a)); if (!(V.get(L[0]) > 1)) return false }
    const C = CONTENUTI.filter((c) => !scarta.includes(c)); this.contenuto = C[Math.floor(this.caso() * C.length)] ?? 'festa'; if (L.length) yield
    for (const q of L) {
      if (this.traccia && hypot(q.x - this.traccia.x, q.z - this.traccia.z) < 60) continue
      const R = yield* this.scegliRotta(q, poi ?? d, futuro); if (!R) continue
      this.t = 0; this.stato = 'arriva'; this.q = q; this.meta = { x: q.x, z: q.z }; this.R = R; this.s = R.da; this.R.a(this.s, this.volo); this.pacco = null; this.npc = null; this.chi = null; this.preso = 0; this.motore = 0; this.rinuncia = null; this.sp = this.spv = this.spm = 0; this.wm = null; this.visto = false; this.gioco = null; this.id = (this.id ?? 0) + 1
      this.giro = this.caso() * 2 * PI
      return true
    }
    return false
  }
  ventoAlto(x, z) { const w = this.soffio(x, z, 40); return hypot(w[0], w[2]) }
  /** I momenti in cui il telo scende e chi scia lo vede senza girarsi: contano di più quelli da vicino, dove il telo è grande. */
  mostra(q, futuro, T) { let n = 0; const y = this.M.grezza(q.x, q.z); for (let i = 0; i < 6; i++) { const p = futuro(T + 3 + i * 2.2); if (hypot(p.x - q.x, p.z - q.z) > 25 && inVista(this.M, p, q.x, y + 62 - i * 10, q.z, 0.62)) n += min(2.4, 210 / hypot(p.x - q.x, p.z - q.z)) } return n }
  /** Dodici direzioni: la più bassa sul lancio, dentro la carta, e che si veda arrivare. */
  * scegliRotta(q, d, futuro = null) {
    let b = null, m = 1e9; const g = (x, z) => this.M.grezza(x, z), verso = Math.atan2(q.x - d.x, q.z - d.z), k0 = Math.floor(this.caso() * 12)
    for (let i = 0; i < 12; i++) {
      const dir = (i + k0) * PI / 6, lato = i % 2 ? 1 : -1, R = yield* pianoPiano(g, q, dir, lato, this.soffio); if (R.errore > 3 || R.minimo < 40 || R.lancio > 135) continue
      let fuori = 0; for (const s of [-1200, -800, 800, 1300]) { const a = R.a(s, {}); if (a.x < this.M.min[0] || a.z < this.M.min[1] || a.x > this.M.max[0] || a.z > this.M.max[1]) fuori++ }
      let visto = 0, grande = 0; if (futuro) for (let s = -420; s <= 420; s += 60) { const a = R.a(s, {}), p = futuro((s - R.da) / VOLO.v); if (inVista(this.M, p, a.x, a.y, a.z, 0.58)) { visto++; grande = max(grande, 716 / hypot(a.x - p.x, a.y - p.y, a.z - p.z)) } } // grande: quanti gradi di cielo copre l'ala nel momento migliore
      const voto = R.lancio + 14 * fuori + 26 * cos(dir - verso) - 7 * visto - 16 * min(8, grande); if (voto < m) { m = voto; b = R } // di fronte o di traverso, non da dietro la nuca
    }
    return b
  }

  /** d: chi gioca, { x, z, y, v }. puo: si può interagire (niente gare, dialoghi, voli, mezzi). */
  passo(dt, d, puo = true) {
    if (this.sospeso && this.luoghi.finito) this.rimetti(this.sospeso)
    if (!(dt > 0) || (this.stato === 'fermo' && !this.vola && !this.traccia && !this.npc)) return
    if (this.stato === 'cerca') return this.cerca()
    this.t += dt; if (this.vola) this.naviga(dt, d)
    if (this.stato === 'scende') this.cala(dt, d)
    else if (this.stato === 'posato') this.aspetta(dt, d, puo)
    else if (this.stato === 'aperto') this.resta(dt, d, puo)
    if (this.npc) this.cammina(dt, d)
    if (this.traccia) this.vecchia(dt, d, puo)
    if (this.stato === 'arriva' && !this.vola) this.stato = 'fermo'
  }
  naviga(dt, d) {
    const prima = this.s; this.s += VOLO.v * dt; const a = this.R.a(this.s, this.volo); this.aggiusta(dt, a); const D = hypot(a.x - d.x, a.y - (d.y ?? a.y), a.z - d.z)
    // il motore si sente da lontano: un fatto ogni mezzo secondo finché è a portata
    if ((this.motore -= dt) <= 0 && D < 1300) { this.motore = 0.5; this.manda('motore', { x: a.x, y: a.y, z: a.z, vx: a.vx, vy: a.vy, vz: a.vz, dist: D, forza: limita(1 - D / 1300, 0, 1) ** 1.6, sale: a.becco }) }
    if (this.stato !== 'arriva') return
    if (prima < -260 && this.s >= -260) this.decidi(a) // l'ultima occhiata al vento prima del tratto dritto
    if (this.rinuncia) { if (this.s > 0 && prima <= 0) { this.stato = 'fermo'; this.manda('aereo', { stato: 'rinuncia', perche: this.rinuncia, x: a.x, y: a.y, z: a.z }) } return }
    if (this.s < -250) return
    // si lancia quando il punto d'arrivo previsto passa sopra la radura
    if ((this.conta = (this.conta ?? 0) - dt) > 0 && this.s < 150) return; this.conta = 0.1
    const p = prevedi(a, this.aria, (x, z) => this.M.grezza(x, z)), fx = sin(a.muso), fz = cos(a.muso), lungo = (p.x - this.meta.x) * fx + (p.z - this.meta.z) * fz, lato = (p.x - this.meta.x) * fz - (p.z - this.meta.z) * fx, corregge = TELO.plana * 0.7 * p.t
    if (lungo < -2 && this.s < 150) return
    if (Math.abs(lato) > corregge * 0.7 || lungo > corregge * 0.7 || this.gente(this.meta.x, this.meta.z, SPAZIO.raggio, true)) { // chi attraversa sciando se n'è andato prima che la cassa scenda, e scendendo il telo scansa comunque chi c'è
       this.rinuncia = Math.abs(lato) > corregge * 0.7 || lungo > corregge * 0.7 ? 'vento' : 'gente'; if (this.s > 0) { this.stato = 'fermo'; this.manda('aereo', { stato: 'rinuncia', perche: this.rinuncia, x: a.x, y: a.y, z: a.z }) } return }
    this.previsto = { x: p.x, z: p.z, t: p.t }; this.pacco = new Pacco({ x: a.x, y: a.y - 1.1, z: a.z, vx: a.vx * 0.97, vy: a.vy - 1.5, vz: a.vz * 0.97, meta: { ...this.meta }, giro: a.muso }); this.stato = 'scende'; this.manda('aereo', { stato: 'lancia', x: a.x, y: a.y, z: a.z, meta: { ...this.meta } })
  }
  /** Il vento senza le folate: la media di qualche secondo sulla meta. Il telo scende per un quarto di minuto, un colpo d'aria non dice dove arriva. */
  get aria() { return this.aria_ ??= (x, z, h) => { const w = this.soffio(x, z, h), o = this.ao ??= [0, 0, 0], k = liscio(0, 12, h), m = this.wm, q = this.wq; o[0] = w[0] + (m ? (m[0] - q[0]) * k : 0); o[1] = w[1]; o[2] = w[2] + (m ? (m[2] - q[2]) * k : 0); return o } }
  /** La rotta è scelta quaranta secondi prima: da allora il vento gira. Come un pilota vero si riprende la mira più volte e ci si sposta di lato, piano e con le ali. */
  aggiusta(dt, a) {
    const w = this.soffio(this.meta.x, this.meta.z, 40), q = this.wq = [w[0], w[1], w[2]], m = this.wm ??= [...q], f = 1 - Math.exp(-dt / 5); for (let i = 0; i < 3; i++) m[i] += (q[i] - m[i]) * f
    const nx = cos(this.R.dir), nz = -sin(this.R.dir), v0 = this.spv
    if (this.stato === 'arriva' && this.s > -1100 && this.s < -20 && (this.mt = (this.mt ?? 0) - dt) <= 0) {
      this.mt = 0.6; const b = this.R.a(0, {}); b.x += nx * this.sp; b.z += nz * this.sp; const p = prevedi(b, this.aria, (x, z) => this.M.grezza(x, z)); this.spm = limita(this.sp - (p.x - this.meta.x) * nx - (p.z - this.meta.z) * nz, -75, 75)
      const c = this.R.a(this.s + 90, {}); if (c.y - this.M.grezza(c.x + nx * this.spm, c.z + nz * this.spm) < 34) this.spm = this.sp // di là c'è un dosso: non ci si va
    }
    const vuole = this.stato === 'arriva' ? limita((this.spm - this.sp) * 0.5, -7, 7) : 0; this.spv += limita(vuole - this.spv, -2.4 * dt, 2.4 * dt); this.sp += this.spv * dt
    a.x += nx * this.sp; a.z += nz * this.sp; a.vx += nx * this.spv; a.vz += nz * this.spv; const l = cos(a.muso - this.R.dir); a.muso += Math.atan(this.spv * l / VOLO.v); this.spa = (this.spa ?? 0) + ((dt > 0 ? (this.spv - v0) / dt : 0) - (this.spa ?? 0)) * Math.min(1, dt * 3); a.rollio -= Math.atan(this.spa * l / 9.81)
  }
  decidi(a) {
    const tempo = this.M.cielo?.nome; if (BRUTTO.includes(tempo)) this.rinuncia = 'tempo'; else if (hypot(this.wm[0], this.wm[2]) > TROPPO) this.rinuncia = 'vento'; else if (this.luoghi.spiazzo(this.meta.x, this.meta.z, true)) this.rinuncia = 'posto'
  }
  cala(dt, d) {
    const p = this.pacco, e = p.passo(dt, this.soffio, this.quota), D = hypot(p.x - d.x, p.z - d.z)
    if (e === 'apre') this.manda('paracadute', { stato: 'aperto', x: p.x, y: p.y, z: p.z, dist: D, meta: { ...this.meta } })
    if (!this.visto && p.telo > 0.95 && D < 420) { this.visto = true; this.manda('paracadute', { stato: 'visto', x: p.x, y: p.y, z: p.z, dist: D, resta: p.h / TELO.scende, meta: { ...this.meta } }) }
    // sotto il telo non si resta: la meta si sposta dentro lo spiazzo, lontano da chi c'è
    if ((this.occhio = (this.occhio ?? 0) - dt) < 0 && p.h > 5 && !p.terra) { this.occhio = 0.5; if (hypot(p.meta.x - d.x, p.meta.z - d.z) < 6 || this.gente(p.meta.x, p.meta.z, 5)) this.sposta(p, d) }
    if (e === 'tocca') { this.stato = 'posato'; this.t = 0; this.giro = p.giro; const w = this.soffio(p.x, p.z, 2); p.aria = [w[0], w[2]]; this.manda('pacco', { stato: 'posato', x: p.x, y: p.y, z: p.z, dist: D, forza: limita(p.colpo / 7, 0, 1), contenuto: this.contenuto, id: this.id }); this.chiama(d) }
  }
  sposta(p, d) { let m = -1, q = null; for (let a = 0; a < 8; a++) { const x = this.meta.x + 8 * sin(a * PI / 4), z = this.meta.z + 8 * cos(a * PI / 4), v = hypot(x - d.x, z - d.z) - 40 * !!this.gente(x, z, 4) - 0.3 * hypot(x - p.x, z - p.z); if (v > m) { m = v; q = { x, z } } } if (q) p.meta = q }

  // ───────── Chi passava di lì
  /** Uno o due adulti lasciano la pista e vanno a vedere: da dove tu non li vedi comparire. */
  chiama(d) {
    const p = this.pacco, L = []; for (const o of [this.q.entra, this.q.esce]) { const l = hypot(o[0] - p.x, o[1] - p.z); if (l > 24) L.push([o, hypot(o[0] - d.x, o[1] - d.z)]) } L.sort((a, b) => b[1] - a[1]); if (!L.length) return
    const [o] = L[0], l = hypot(o[0] - p.x, o[1] - p.z), k = min(1, 62 / l) // non più di un minuto di cammino nella neve
    this.npc = { fa: 'attesa', t: 0, aspetta: 14 + 46 * this.caso(), due: this.caso() < 0.5, da: [p.x + (o[0] - p.x) * k, p.z + (o[1] - p.z) * k], x: 0, z: 0, giro: 0, v: 0, passo: 1.25 + 0.35 * this.caso() }; this.npc.x = this.npc.da[0]; this.npc.z = this.npc.da[1]
  }
  /** dove, a che passo: torna quanto manca. */
  va(n, x, z, dt) { const dx = x - n.x, dz = z - n.z, l = hypot(dx, dz), v = min(l / max(dt, 1e-3), n.passo); n.v = v; if (l > 1e-3) { n.x += dx / l * v * dt; n.z += dz / l * v * dt; n.giro = Math.atan2(dx, dz) } return l - v * dt }
  cammina(dt, d) {
    const n = this.npc, p = this.pacco, tu = hypot(n.x - d.x, n.z - d.z); n.t += dt; n.v = 0
    if (n.fa === 'attesa') { if (this.stato !== 'posato') { if (n.t > n.aspetta) this.npc = null; return } if (n.t > n.aspetta && tu > 48) { n.fa = 'viene'; n.t = 0; this.manda('pacco', { stato: 'arriva qualcuno', x: n.x, z: n.z, id: this.id }) } }
    else if (n.fa === 'viene') { const l = hypot(p.x - n.x, p.z - n.z) || 1, a = p.x + (n.x - p.x) / l * 1.05, b = p.z + (n.z - p.z) / l * 1.05; if (this.va(n, a, b, dt) < 0.08) { n.fa = this.stato === 'posato' ? 'apre' : 'guarda'; n.t = 0 } }
    else if (n.fa === 'apre') { n.giro = Math.atan2(p.x - n.x, p.z - n.z); if (this.stato !== 'posato') { n.fa = 'guarda'; n.t = 0 } else if (n.t > 9) { this.apre(hypot(d.x - p.x, d.z - p.z) < 9 ? 'insieme' : 'altri', d); n.fa = 'guarda'; n.t = 0 } }
    else if (n.fa === 'guarda') { n.giro = Math.atan2((tu < 14 ? d.x : p.x) - n.x, (tu < 14 ? d.z : p.z) - n.z); if (n.t > 26 && !(this.gioco?.prova > 0)) { n.fa = 'torna'; n.t = 0; if (this.chi !== 'tu') { n.porta = true; this.manda('pacco', { stato: 'portato via', x: p.x, z: p.z, contenuto: this.contenuto, id: this.id }) } } }
    else if (n.fa === 'torna') { if (this.va(n, n.da[0], n.da[1], dt) < 0.1 && tu > 48) this.npc = null } // sparisce solo quando non guardi da vicino
  }
  /** È caduto, si è spaventato, è scappato: la cassa resta a chi arriva. */
  perso() { if (this.npc) this.npc = null }

  // ───────── La cassa
  aspetta(dt, d, puo) {
    const p = this.pacco; p.passo(dt, this.soffio, this.quota); const D = hypot(d.x - p.x, d.z - p.z)
    if (puo && p.terra > 1.5 && D < VICINO && (d.v ?? 0) < PIANO) { const m = this.accosta(dt, d); if ((this.preso += dt) > ATTESA && (m < 0.12 || this.preso > 2.6)) this.apre(this.npc && ['apre', 'guarda'].includes(this.npc.fa) ? 'insieme' : 'tu', d) } else this.preso = max(0, this.preso - dt)
    if (this.stato === 'posato' && this.t > 420 && !this.npc) this.apre('altri', d) // nessuno si è fatto vivo: se la prende chi passa dopo
  }
  /** Fermo lì vicino, si dà una spintina e si mette di fianco alla cassa, dove le mani arrivano. Torna quanti metri mancano. A piedi ci pensano i piedi. */
  accosta(dt, d) {
    if (!this.accanto || d.piedi || (d.v ?? 0) > 1.2) return 0; const q = this.accanto(this.pacco, this.pacco.giro ?? 0, d), dx = q.x - d.x, dz = q.z - d.z, l = hypot(dx, dz), v = min(1.5, 0.25 + l * 2.2) * dt * min(1, this.preso * 3); if (l > 1e-3) { const k = min(1, v / l); d.x += dx * k; d.z += dz * k }
    if (d.rotta !== undefined) { const g = Math.atan2(sin(q.rotta - d.rotta), cos(q.rotta - d.rotta)); d.rotta += limita(g, -1.7 * dt, 1.7 * dt) } return l
  }
  apre(chi, d) {
    const p = this.pacco; this.stato = 'aperto'; this.t = 0; this.chi = chi; const c = this.contenuto
    this.gioco = { c, t: 0, prova: 0, fatto: false, scatole: 0, rivale: chi === 'tu' ? null : 0.9 + 1.8 * this.caso() }
    if (c === 'precisione') { const a = Math.atan2(this.q.esce[0] - p.x, this.q.esce[1] - p.z), r = 8.5; this.gioco.x = p.x + r * sin(a); this.gioco.z = p.z + r * cos(a) }
    this.fatto({ stato: 'aperto', da: chi, contenuto: c, premio: chi === 'altri' ? 0 : PREMI[c] + (chi === 'insieme' ? PREMI.insieme : 0), dist: hypot(d.x - p.x, d.z - p.z) })
  }
  fatto(q) { const p = this.pacco ?? this.traccia; this.manda('pacco', { x: p.x, y: p.y ?? this.quota(p.x, p.z), z: p.z, id: this.id, ...q }) }
  /** Aperta: c'è ancora da fare per chi arriva, anche se l'ha aperta un altro. */
  resta(dt, d, puo) {
    const p = this.pacco, g = this.gioco, D = hypot(d.x - p.x, d.z - p.z); p.passo(dt, this.soffio, this.quota); g.t += dt
    if (g.c === 'comica' && g.scatole < 5 && g.t > 0.9 + g.scatole * 0.8) { g.scatole++; this.manda('pacco', { stato: 'scatola', n: g.scatole, x: p.x, z: p.z, dist: D, id: this.id }) }
    if (puo && this.chi === 'altri' && !g.fatto && g.c !== 'precisione' && D < 6 && (d.v ?? 0) < 5) { g.fatto = true; this.fatto({ stato: 'trovato', da: 'altri', contenuto: g.c, conQualcuno: !!this.npc, premio: Math.round(PREMI[g.c] / 2) }) } // arrivato secondo: qualcosa resta comunque
    if (g.c === 'precisione') this.mira(dt, d, puo)
    if (this.t > RESTA && D > 45 && !this.npc) this.invecchia()
  }
  /** La prova: si arriva scivolando e ci si ferma nel centro. Tre tentativi, vale il migliore. */
  mira(dt, d, puo) {
    const g = this.gioco, r = hypot(d.x - g.x, d.z - g.z); if (g.n >= 3 || !puo) return
    if (r > 14) { g.pronto = true; g.prova = 0; g.fermo = 0 } if (r < 14 && g.pronto) { g.prova += dt; g.vento = max(g.vento ?? 0, d.v ?? 0) }
    if (r < 5 && g.pronto && g.vento > 3 && (d.v ?? 0) < 0.7 && !d.aria && !d.caduta) { if ((g.fermo = (g.fermo ?? 0) + dt) > 0.5) { g.n = (g.n ?? 0) + 1; g.pronto = false; g.prova = 0; g.vento = 0; const meglio = r < (g.meglio ?? 99); if (meglio) g.meglio = r; const vinta = r < (g.rivale ?? 1.5), prima = vinta && !g.fatto; g.fatto ||= vinta; this.fatto({ stato: 'prova', metri: r, rivale: g.rivale, vinta, tentativo: g.n, premio: prima ? 15 : meglio ? 3 : 0 }) } } else g.fermo = 0
  }
  invecchia() { const p = this.pacco; this.traccia = { x: p.x, z: p.z, giro: this.giro, aria: p.aria, contenuto: this.contenuto, chi: this.chi, eta: 0, trovata: this.chi !== 'altri' }; this.stato = 'fermo'; this.pacco = null; this.gioco = null; this.nuovaTraccia = true }
  /** Telo mezzo sepolto, cassa vuota, impronte: chi passa più tardi capisce che cos'è successo. */
  vecchia(dt, d, puo) {
    const q = this.traccia; q.eta += dt; const D = hypot(d.x - q.x, d.z - q.z)
    if (puo && !q.trovata && D < 6 && (d.v ?? 0) < 6) { q.trovata = true; this.manda('pacco', { stato: 'tracce', x: q.x, y: this.quota(q.x, q.z), z: q.z, contenuto: q.contenuto, da: q.chi, premio: PREMI.tracce }) }
    if (q.eta > SCORDA && D > 260) this.traccia = null
  }

  // ───────── Memoria: quello che è a terra resta anche riaprendo il gioco, e il pacco ancora in aria riprende a scendere da dov'era
  salva() {
    const r = (v) => Math.round(v * 100) / 100, p = this.pacco; if (p && ['scende', 'posato'].includes(this.stato)) return { vivo: true, x: r(p.x), y: r(p.y), z: r(p.z), vx: r(p.vx), vy: r(p.vy), vz: r(p.vz), t: r(p.t), giro: r(p.giro), terra: !!p.terra, meta: [r(this.meta.x), r(this.meta.z)], contenuto: this.contenuto }
    const t = this.traccia ?? (p && this.stato === 'aperto' ? { x: p.x, z: p.z, giro: this.giro, contenuto: this.contenuto, chi: this.chi, eta: 0, trovata: this.chi !== 'altri' } : null); if (!t) return null; return { x: r(t.x), z: r(t.z), giro: r(t.giro ?? 0), contenuto: t.contenuto, chi: t.chi, eta: Math.round(t.eta), trovata: !!t.trovata }
  }
  riprendi(q) {
    if (!q || !Number.isFinite(q.x) || !Number.isFinite(q.z) || !CONTENUTI.includes(q.contenuto) || this.luoghi.vieta(q.x, q.z) && !q.vivo) return false; if (q.vivo) return this.rimetti(q)
    this.traccia = { x: q.x, z: q.z, giro: +q.giro || 0, contenuto: q.contenuto, chi: q.chi === 'altri' || q.chi === 'insieme' ? q.chi : 'tu', eta: limita(+q.eta || 0, 0, SCORDA), trovata: !!q.trovata }; this.nuovaTraccia = true; return true
  }
  /** Il pacco di prima, chiuso: in aria se era in aria, a terra se era a terra. La radura si ritrova quando la regia ha finito di cercarle. */
  rimetti(q) {
    if (!Array.isArray(q.meta) || !q.meta.every(Number.isFinite) || ![q.y, q.vx, q.vy, q.vz, q.t].every(Number.isFinite)) return false; if (!this.luoghi.finito) { this.sospeso = q; return true } this.sospeso = null
    let b = null, m = 30; for (const o of this.luoghi.lista) { const l = hypot(o.x - q.meta[0], o.z - q.meta[1]); if (l < m) { m = l; b = o } } if (!b || this.attivo || this.luoghi.spiazzo(b.x, b.z, true)) return false
    const giu = q.terra || q.y - this.quota(q.x, q.z) < 1 || hypot(q.x - b.x, q.z - b.z) > 260; this.q = b; this.meta = { x: b.x, z: b.z }; this.R = null; this.contenuto = q.contenuto; this.id = (this.id ?? 0) + 1; this.npc = null; this.chi = null; this.preso = 0; this.gioco = null; this.visto = false; this.giro = +q.giro || 0; this.t = 0
    const x = q.terra ? q.x : b.x, z = q.terra ? q.z : b.z; this.pacco = new Pacco(giu ? { x, z, y: this.quota(x, z), t: 60, telo: 1, terra: 20, toccaX: x, toccaZ: z, giro: this.giro, aria: [0.8, -0.6] } : { x: q.x, y: q.y, z: q.z, vx: limita(q.vx, -40, 40), vy: limita(q.vy, -50, 5), vz: limita(q.vz, -40, 40), t: max(0, q.t), giro: this.giro, meta: { ...this.meta } }); this.stato = giu ? 'posato' : 'scende'; return true
  }
  /** Si esce dal mondo aperto, o comincia una modalità protetta: via tutto, senza lasciare niente a metà. */
  azzera() { this.R = null; this.sospeso = null; this.lavoro = null; this.pacco = null; this.npc = null; this.gioco = null; this.stato = 'fermo' }
}
