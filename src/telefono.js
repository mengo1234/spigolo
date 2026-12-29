// Il telefono di Bomba, senza schermo: batteria, campo, messaggi, chi si ricorda di te, che tempo fa. Solo logica, si prova con prove/telefono.mjs. Quello che si vede sta in telefono-vista.js.
// Le regole: il freddo scarica la batteria e il caldo la rimette, ma non ti lascia mai a piedi: sotto RISPARMIO restano cartina e messaggi. In fondo al bosco non prende: i messaggi arrivano quando ne esci.
import { MESSAGGI } from './telefono-messaggi.js'
import { PERSONE, PASSANTI } from './personaggi.js'

const limita = (x, a, b) => Math.min(b, Math.max(a, x)), sfuma = (a, b, x) => { const t = limita((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const oggetto = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {})
export const RISPARMIO = 15, MINIMO = 3, TENUTI = 80, CALMA = 40 // fra un messaggio e l'altro passano almeno CALMA secondi di gioco
export const VALQUIETA = { id: 'valquieta', nome: 'Valquieta S.p.A.', tinta: '#e3b3d2', ufficio: true }
export const chiScrive = (id) => (id === VALQUIETA.id ? VALQUIETA : PERSONE[id] ?? PASSANTI.find((p) => p.id === id) ?? null)

/** I gradi veri di quel posto: più in alto fa più freddo, la mattina e la notte anche, il tempo ci mette del suo. */
const PER_TEMPO = { sereno: 1, variabile: 0, velato: 0, coperto: -1, nevicata: -3, bufera: -7, nebbia: -2 }
export const gradi = (quota, h, meteo) => Math.round(-1 - 0.0065 * (quota - 1500) + 4 * Math.sin(((h - 9) / 24) * Math.PI * 2) + (PER_TEMPO[meteo] ?? 0))
/** Le tacche, da 0 a 4. stazione: metri dalla stazione più vicina, dove stanno le antenne. bosco: quanto è fitto, 0…1. */
export const tacche = ({ stazione = 0, bosco = 0, alto = false }) => (alto ? 4 : limita(4.3 - 2.6 * sfuma(150, 1300, stazione) - 4.3 * sfuma(0.25, 0.85, bosco), 0, 4))
export const orario = (h) => { const m = Math.floor((((h % 24) + 24) % 24) * 60 + 1e-6); return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}` }

/** Rimette in sesto quello che era salvato: ciò che non si capisce si butta. */
export function riparaTelefono(io, ora = Date.now()) {
  const v = oggetto(io.telefono), T = { v: 1, batt: Number.isFinite(v.batt) ? limita(v.batt, MINIMO, 100) : 100, visto: ora, arrivati: [] }, visti = new Set()
  if (!(ora - v.visto < 3 * 3600e3)) T.batt = 100 // è rimasto in carica per la notte
  for (const m of Array.isArray(v.arrivati) ? v.arrivati.slice(-TENUTI) : []) {
    const M = MESSAGGI.find((q) => q.id === m?.id); if (!M || visti.has(m.id)) continue; visti.add(m.id)
    T.arrivati.push({ id: m.id, h: Number.isFinite(m.h) ? m.h : 9, letto: !!m.letto, r: Number.isInteger(m.r) && M.risposte?.[m.r] ? m.r : null, foto: M.foto && typeof m.foto === 'string' ? m.foto.slice(0, 40) : null, attesa: !!m.attesa })
  }
  io.telefono = T; return T
}

export class Telefono {
  /** io: il salvataggio. arriva(m): un messaggio nuovo, da annunciare. ricorda(id, n): come in incontri.js. */
  constructor({ io, salva = () => {}, arriva = () => {}, ricorda = () => {}, messaggi = MESSAGGI }) {
    Object.assign(this, { io, salva, arriva, ricorda, messaggi }); this.T = riparaTelefono(io); this.campo = 4; this.segnale = 4; this.calma = 8; this.fuori = false; this.previsto = null
  }
  get batteria() { return Math.round(this.T.batt) }
  get risparmio() { return this.T.batt <= RISPARMIO }
  get nuovi() { return this.T.arrivati.filter((m) => !m.letto).length }

  /** Mentre si gioca. q: { stazione, bosco, alto, caldo, quota, h, meteo, vento, occupato, x } — caldo: sei al chiuso; occupato: qualcuno parla o c'è una missione. */
  passo(dt, q) {
    this.campo += (tacche(q) - this.campo) * (1 - Math.exp(-dt / 1.5)); this.prende()
    const g = gradi(q.quota, q.h, q.meteo); this.consuma(dt, g, q.caldo); this.h = q.h
    if (this.segnale && !this.risparmio) this.previsto = { h: q.h, nome: q.meteo, gradi: g, vento: q.vento, quota: q.quota }
    if (this.segnale) for (const m of this.T.arrivati) if (m.attesa) this.consegna(m)
    if (q.occupato || (this.calma -= dt) > 0 || !this.segnale) return null
    const x = { ...q.x, meteo: q.meteo, h: q.h, batt: this.T.batt }, scaduto = (M) => M.porta && (x.fatte[M.porta] || x.ora?.id === M.porta) // chi ti chiamava per una missione già presa o finita non scrive più
    const M = this.messaggi.find((M) => !scaduto(M) && !this.T.arrivati.some((m) => m.id === M.id) && M.quando(x)); if (!M) { this.calma = 3; return null }
    const m = { id: M.id, h: q.h, letto: false, r: null, foto: null, attesa: false }; this.T.arrivati.push(m); if (this.T.arrivati.length > TENUTI) this.T.arrivati.shift()
    this.calma = CALMA; this.salva(); this.arriva(M); return M
  }
  /** Le tacche non ballano: per cambiarne una ci vuole più di mezza. */
  prende() { if (Math.abs(this.campo - this.segnale) > 0.62) this.segnale = Math.round(this.campo) }
  /** Al secondo: in tasca poco, in mano di più, col gelo il doppio; al chiuso si ricarica. */
  consuma(dt, g = -3, caldo = false) { const T = this.T; T.batt = limita(T.batt + dt * (caldo ? 0.9 : -(this.fuori ? 0.1 : 0.03) * (1 + Math.max(0, -g) / 10)), MINIMO, 100); T.visto = Date.now() }

  // ───────── messaggi
  di(m) { return this.messaggi.find((q) => q.id === m.id) }
  /** Le chiacchiere, l'ultima in cima: { chi, L: [{ m, M }], nuovi }. */
  chiacchiere() {
    const G = new Map(); for (const m of this.T.arrivati) { const M = this.di(m); if (!M) continue; const c = G.get(M.da) ?? { chi: chiScrive(M.da), L: [], nuovi: 0 }; G.delete(M.da); c.L.push({ m, M }); if (!m.letto) c.nuovi++; G.set(M.da, c) }
    return [...G.values()].reverse()
  }
  leggi(da) { let n = 0; for (const m of this.T.arrivati) if (!m.letto && this.di(m)?.da === da) { m.letto = true; n++ } if (n) this.salva(); return n }
  /** Senza campo la risposta resta in attesa e parte appena prende. */
  rispondi(id, i) { const m = this.T.arrivati.find((q) => q.id === id), R = m && this.di(m).risposte?.[i]; if (!R || m.r !== null) return false; m.r = i; m.attesa = true; if (this.segnale) this.consegna(m); this.salva(); return true }
  manda(id, foto) { const m = this.T.arrivati.find((q) => q.id === id); if (!m || !this.di(m).foto || m.foto) return false; m.foto = foto; m.attesa = true; if (this.segnale) this.consegna(m); this.salva(); return true }
  consegna(m) { const M = this.di(m); m.attesa = false; const n = m.foto ? 1 : M.risposte?.[m.r]?.[2] ?? 0; if (n) this.ricorda(M.da, n) }
  /** Che cosa ti ha riscritto, se gli è arrivato qualcosa. */
  ritorno(m) { const M = this.di(m); return m.attesa ? null : m.foto ? M.grazie : m.r !== null ? M.risposte[m.r][1] : null }

  // ───────── contatti
  /** Chi hai conosciuto e come la pensa. x: fatte, gente e missioni della storia; cerca: { chi: { id, titolo } } chi ha qualcosa per te adesso. */
  contatti(x, missioni, cerca = {}) {
    const visti = new Set([...missioni.filter((M) => x.fatte[M.id]).map((M) => M.chi), ...Object.keys(x.gente), ...this.T.arrivati.map((m) => this.di(m)?.da), ...Object.keys(cerca)])
    return [...visti].map(chiScrive).filter((c) => c && !c.ufficio).map((chi) => {
      const g = x.gente[chi.id], b = g?.b ?? 0, fatte = missioni.filter((M) => M.chi === chi.id && x.fatte[M.id])
      return { chi, b, umore: b >= 2 ? 'Si fida di te' : b > 0 ? 'Vi trovate bene' : b < 0 ? 'Ce l’ha con te' : fatte.length ? 'Ti conosce' : 'Sa chi sei', ricordo: b < 0 ? RICORDI[g.perche] ?? 'L’ultima volta è finita male.' : fatte.length ? `Con te: ${fatte.map((M) => M.titolo).join(', ')}.` : 'Non avete ancora fatto niente insieme.', cerca: cerca[chi.id] ?? null }
    }).sort((a, b) => !!b.cerca - !!a.cerca || b.b - a.b || a.chi.nome.localeCompare(b.chi.nome))
  }
}
const RICORDI = { urto: 'Uno scontro in pista, e non ti sei fermato.', lasciato: 'Serviva aiuto e hai tirato dritto.' }
