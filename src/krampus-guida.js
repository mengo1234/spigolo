// Lega la vita dei Krampus (krampus.js, krampus-giornata.js: chi va dove e perché) ai loro movimenti (krampus-mosse.js: come si muove il corpo).
// La giornata dice dove sono e che cosa vogliono; il corpo ci va coi suoi tempi: carica il peso, si gira, si siede. Durante un incontro comanda il corpo, e k lo segue.
// krampus.js e i suoi posti misurano gli angoli con `rotta` (0 = verso -z), la gente con `giro` (0 = verso +z). Qui dentro il corpo ha solo giro.
const { sin, cos, abs, PI, hypot, min, max } = Math, gira = (a) => Math.atan2(sin(a), cos(a))
export const giroDa = (rotta) => gira(PI - rotta), rottaDa = (giro) => gira(PI - giro)
/** Oltre questa distanza il corpo non insegue più: se nessuno guarda ci si rimette al volo, altrimenti corre. */
const PERSO = 7
// quando viene incontro o è in una lite di gruppo la strada la sa krampus.js (gira attorno a fuoco, case e compagni): il corpo la segue
const EVENTI = { fissa: 'fissa', spinge: 'spintone', spallata: 'spallata', testata: 'testata', ruba: 'berretto', rende: 'rende', saluta: 'rispetto', pace: 'ride', faccia: 'vanto' }

export class Guida {
  /** mosse: le Mosse del suo corpo. k: il Krampus di krampus-giornata.js. banda: la Banda, per i posti (banda.P). origine: { x, z } del gruppo, se il corpo non sta in coordinate del mondo.
   *  casa(k): la casa di reazione.js per la zuffa. finita(id, chi): krampus.finita. vede(x, z): chi gioca può vedere quel punto. */
  constructor(mosse, k, { banda, origine = { x: 0, z: 0 }, casa = null, finita = null, vede = () => true } = {}) {
    Object.assign(this, { K: mosse, k, banda, o: origine, casa, finita, vede }); this.dove = null; this.fuori = false; this.torna()
    const era = mosse.evento; mosse.evento = (n, d, q) => { if (n === 'resa' || n === 'vinto') { if (this.lite) { this.lite = false; this.finita?.(k.id, n === 'resa' ? 'tu' : 'lui') } } era?.(n, d, q) }
  }
  /** Rimette il corpo dove la giornata lo dà, senza camminata: solo quando non lo si vede. */
  torna() { const { K, k, o } = this, c = K.c; c.x = k.x - o.x; c.z = k.z - o.z; c.giro = K.g = giroDa(k.rotta); if (c.suolo) c.y = c.suolo(c.x, c.z); c.nuovo = true; c.vx = c.vz = 0; K.v = K.wg = 0; K.sx = K.sz = 0; K.meta = K.posto = K.letto = K.dopo = null; K.strati = []; K.stare = K.voglia = 'piedi'; K.q = K.vq = 0; K.partito = false; K.campane.x = c.x; K.campane.z = c.z; this.dove = null }
  /** Gli eventi 'krampus:…' che riguardano lui. nome senza 'krampus:'. d.tu: a chi. */
  sente(nome, d = {}) {
    const { K } = this; if (nome === 'inchino') return K.inchina(); if (nome === 'rissa') { this.lite = !!this.casa; return this.casa ? K.zuffa(this.casa(this.k)) : null }
    if (nome === 'lascia') { K.smetti(); K.ferma(); return null } if (nome === 'campane') { for (let i = 0; i < min(5, d.n ?? 2); i++) (this.colpi ??= []).push(.15 + i * .42); return 'campane' }
    const g = EVENTI[nome]; if (!g || nome === 'faccia' && K.fa) return null; if (nome === 'faccia' || nome === 'pace') return K.stare === 'piedi' ? K.chiedi(g, d.tu ? { tu: d.tu } : {}) : null; return K.chiedi(g, d.tu ? { tu: d.tu } : {})
  }
  /** Il posto giusto per quello che sta facendo, o null se deve stare in piedi. Ci si siede da soli già dagli ultimi passi. */
  sede() {
    const { k, banda: B, o } = this; if (k.fase || k.fermo && !(k.fermo === 'palle' && k.palle?.su && !k.palle.inPiedi) /* una palla di neve la prende da seduto, poi si alza dove c'è posto */ || k.cerca || k.perso || k.strada?.length) return null
    const p = k.stato === 'dorme' ? B.P.letti[k.i] : k.stato === 'mangia' ? B.sedia(k) : k.stato === 'siede' || k.stato === 'parla' || k.stato === 'giro' && k.sta === B.P.fuoco[k.i] /* chi chiacchiera resta seduto: in piedi finiva sopra il ceppo o la balla */ ? B.P.fuoco[k.i] : null; if (!p || p.piedi || k.meta && k.meta !== p || hypot(p.x - k.x, p.z - k.z) > 1.5) return null
    const g = giroDa(p.giro), q = { x: p.x - o.x, z: p.z - o.z, giro: g, quota: p.alto ?? .46 }; if (p.y != null) q.y = p.y; if (k.stato === 'mangia') q.tavolo = .78
    if (k.stato === 'dorme' && p.sponda) q.lato = (p.sponda.x - p.x) * cos(g) - (p.sponda.z - p.z) * sin(g) >= 0 ? 1 : -1; return q
  }
  /** Ogni quadro. mondo: { tu, vicini } nel sistema del gruppo. Torna falso quando il corpo non è suo: scia o non si vede. */
  passo(dt, mondo) {
    const { K, k, o } = this, c = K.c; if (k.nascosto || k.stato === 'scia' || k.salta_ || k.volo || k.sci && k.v > 1.9 && !k.fase) { this.fuori = true; return false }
    if (this.fuori) { this.fuori = false; this.torna() } if (this.colpi) { this.colpi = this.colpi.map((t) => t - dt).filter((t) => t > 0 || (K.scuote(3.2), K.colpetto(.8), false)); if (!this.colpi.length) this.colpi = null }
    const x = k.x - o.x, z = k.z - o.z, l = hypot(x - c.x, z - c.z), segue = k.fase === 'viene' || !!k.lite && !this.lite, scontro = !segue && (k.fase === 'faccia' || k.fase === 'rissa' || k.fase === 'stordito') || !!K.R
    const balzo = k.balzo > this.banda.t /* salta via (krampus-schiva.js): lo porta il gesto */; if (balzo) { this.dove = null; K.meta = null } else if (scontro || K.fa && k.fase !== 'viene' && K.fa !== 'vanto') this.dove = null // un gesto è in corso: lo finisce lui
    else if (l > PERSO && !this.vede(c.x + o.x, c.z + o.z) && !this.vede(k.x, k.z)) this.torna()
    else if (k.fase !== 'fissa') {
      const s = this.sede(); if (s) { const n = k.stato === 'dorme' || k.stato === 'mangia' ? k.stato : 'siede'; if (this.dove !== n) { this.dove = n; k.stato === 'dorme' ? K.sdraia(s) : K.siedi(s, k.stato === 'mangia' ? 'mangia' : 'stravacca') } } else {
        if (this.dove) { this.dove = null; K.alza() } if (K.stare === 'piedi') { const g = giroDa(k.rotta), v = max(0, k.v), a = v > .05 ? .25 + .55 * v : 0; const F = k.passetto?.punta > this.banda.t ? k.passetto : k.lite; if (F?.punta > this.banda.t) K.vai(x + F.px * .35, z + F.pz * .35, { v: min(2.2, v + .8 * l), giro: g, fianco: true }); else if (l > .35 || v > .15) K.vai(x + sin(g) * a, z + cos(g) * a, { v: min(segue ? 3.4 : 2.1, max(.55, v + .5 * max(0, l - .5))), giro: v > .15 ? null : g }); else if (!K.meta && abs(gira(g - c.giro)) > .35) K.vai(c.x, c.z, { giro: g }) } }
    }
    K.passo(dt, mondo); const storto = k.lite && mondo?.tu ? abs(gira(Math.atan2(mondo.tu.x - c.x, mondo.tu.z - c.z) - c.giro)) : 0; if (k.lite) k.lite.corpo = mondo?.tu ? { storto, arma: K.arma ?? null, l: hypot(mondo.tu.x - c.x, mondo.tu.z - c.z), t: this.banda.t, pronto: K.stare === 'piedi' && !K.dopo && (!!K.R || storto < .5) } : null // dove sta davvero il corpo: un colpo vale solo se arriva (krampus-lite.js)
    if (balzo) { k.x = c.x + o.x; k.z = c.z + o.z } else if (scontro || K.fa && !(segue && K.fa === 'vanto')) { k.x = c.x + o.x; k.z = c.z + o.z; k.rotta = rottaDa(c.giro); if (scontro) k.v = 0 }
    else if (segue) { const X = c.x + o.x, Z = c.z + o.z, e = hypot(k.x - X, k.z - Z); const m = k.lite ? .6 : .3; if (e > m && e < PERSO) { k.x = X + (k.x - X) * m / e; k.z = Z + (k.z - Z) * m / e } } // la giornata non corre più avanti di quanto il corpo sa camminare
    if (this.lite && !K.R && !K.dopo) { this.lite = false; this.finita?.(k.id, 'niente') } return true
  }
}
