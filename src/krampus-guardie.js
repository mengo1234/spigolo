// Le guardie del villone del re: Hias e Hois, i gemelli che si dividono le frasi. Il portone per ora non si apre, e nessuno dei due sa bene perché.
// Stesse regole di krampus.js: 'p' è Hias, 'q' è Hois, 'bomba' chi gioca. Le battute vanno incise prima di entrare in partita.
const g = (gesto, umore) => ({ g: gesto, u: umore })
export const GUARDIE = ['hias', 'hois']
/** La prima volta che si arriva alla scalinata. */
export const ALT = [
  ['p', 'Alt! Questa è la casa del re. Qui non si passa senza…', g('indica', 'serio')], ['q', '…pulirsi le scarpe. Il tappeto è nuovo.', g('fianchi', 'serio')], ['p', 'Io volevo dire senza invito.', g('nega', 'seccato')],
  ['bomba', 'Nuovo? C’è ancora scritto «Sala da ballo, non calpestare».', g('indica', 'stupito')], ['q', 'E infatti noi ci camminiamo di lato.', g('spiega', 'sornione')],
  { scelte: [['calma', 'Posso vedere il re?', 'vedere'], ['ride', 'Bello il lampadario', 'lampadario'], ['pugno', 'Io entro lo stesso', 'entro']], muto: 'vedere' },
  '#vedere', ['p', 'Il re riceve solo di giovedì. E oggi è…', g('conserte', 'serio')], ['q', '…quasi giovedì. Manca pochissimo da tre anni.', g('spalle', 'sornione')], ['bomba', 'Ma non comanda Murl?', g('fianchi', 'stupito')], ['p', 'Murl comanda. Il re abita. Sono due lavori diversi.', g('spiega', 'serio')], ['q', 'E il secondo stanca di più.', g('testa', 'triste')], { fa: 'k', che: 'pace' }, '>fine',
  '#lampadario', ['p', 'È un regalo! Ce l’ha dato un albergo che…', g('petto', 'felice')], ['q', '…dormiva. Quando si è svegliato era già un regalo.', g('ride', 'sornione')], ['bomba', 'E perché sta fuori?', g('indica', 'stupito')], ['p', 'Dentro ce ne sono altri quattro. Il re ci batte la testa.', g('testa', 'preoccupato')], { fa: 'k', che: 'pace', n: 2 }, '>fine',
  '#entro', ['p', 'Ah sì? Allora devi passare sopra di me, sopra di lui, e poi sopra…', g('fianchi', 'seccato')], ['q', '…il secondo gradino, che balla. Ci siamo già cascati in cinque.', g('indica', 'preoccupato')], ['p', 'Non dirglielo! Era il nostro piano di difesa.', g('accusa', 'seccato')], ['q', 'Tanto il portone è chiuso. La chiave l’ha persa il re.', g('spalle', 'sornione')], ['bomba', 'E come esce?', g('fianchi', 'stupito')], ['p', 'Non esce. Per questo è il re.', g('conserte', 'serio')], { fa: 'k', che: 'pace' } ]
/** Le altre volte: una coppia di frasi al posto del discorso. */
export const ANCORA = [
  [['hias', 'Ancora tu! Il re oggi non riceve perché…'], ['hois', '…ha i capelli bagnati. Le corna, scusa.']],
  [['hias', 'Mani in vista! E niente foto alla…'], ['hois', '…vasca da bagno. Lo so che scalda bene, ma si vergogna.']],
  [['hias', 'Il portone è chiuso. Torna quando…'], ['hois', '…troviamo la chiave. Se la vedi, è grande come te.']],
]
/** Quando la tenda del balcone si muove. */
export const TENDA = [['hias', 'Zitti, si è mossa la tenda! È lui, sta per…'], ['hois', '…tornare a dormire. Ecco. Che uomo.'], ['hias', 'Uomo?'], ['hois', 'Che capra. Non so come si dice, con rispetto.']]

const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
/** chiama: da quanto lontano i gemelli vanno al loro posto · ferma: quanto vicino bisogna arrivare perché parlino · via: oltre, la visita è finita · ancora: secondi fra una visita e l'altra · tenda: secondi prima che si muova la tenda del balcone. */
export const TURNO = { chiama: 60, congeda: 85, ferma: 5, via: 22, ancora: 75, tenda: [28, 24], tregua: 240, bimbi: 14 }

/** I gemelli fanno la guardia ai piedi della scala quando arriva qualcuno. K: il Krampus di krampus.js. Se uno dei due manca, dorme, scia o litiga non c'è guardia. */
export class Guardie {
  constructor(K, V) { this.K = K; this.V = V; this.visto = false; this.n = 0; this.qui = false; this.t = 0; this.poi = 0; this.zitta = 0; this.tenda = 0; this.apre = null }
  get due() { const B = this.K.banda, L = GUARDIE.map((id) => B.di(id)); return L.every(Boolean) ? L : null }
  /** Sono tutti e due al loro posto, in piedi, girati verso chi arriva? */
  pronti(L) { return L.every((k) => k.guardia && k.stato === 'lavora' && !k.meta && !k.fase && !k.lite && dist(k, k.guardia) < 0.8) }
  smonta(L) { for (const k of L) if (k.guardia) { k.guardia = null; if (k.fermo === 'guardia') k.fermo = null; if (k.stato === 'lavora' && !k.fase && !k.lite) k.tempo = 1e3 } }
  passo(dt, occupato) {
    const K = this.K, L = this.due, V = this.V, tu = K.tu; if (!L || !V || !tu) return; this.t += dt; const [a, b] = L, l = dist(tu, V.arrivo), parla = K.con === a && this.apre && !b.lite
    if (parla) { b.v = 0; K.banda.volta(b, Math.atan2(tu.x - b.x, -(tu.z - b.z)), dt, 1.8); return } if (b.fermo === 'guardia') b.fermo = null
    const guai = K.lite.accesa || K.lite.freddo > 0 || L.some((k) => k.fuori || k.nascosto || k.fermo || k.fase || k.lite || k.stato === 'dorme' || k.stato === 'park' || k.b.fame > 0.85 || k.b.sonno > 0.85)
    if (guai || l > TURNO.congeda) { this.smonta(L); this.qui = false; return }
    if (!a.guardia) { if (l > TURNO.chiama || L.some((k) => k.stato === 'mangia' || k.meta && k.stato !== 'giro' && k.stato !== 'siede')) return
      L.forEach((k, i) => { const p = K.banda.P.guardie[i]; k.guardia = p; k.aspetta = 0; K.banda.stato(k, 'lavora'); K.banda.manda(k, [p], 'lavora') }) }
    if (this.qui && l > TURNO.via) { this.qui = false; this.poi = this.t + TURNO.ancora }
    if (K.M.bimbi(V.arrivo.x, V.arrivo.z, TURNO.bimbi) || L.some((k) => K.M.bimbi(k.x, k.z, TURNO.bimbi))) { if (K.fila?.stretta) K.fila = null; return } // con un bambino vicino stanno zitte, anche a metà coppia
    if (occupato || K.con || K.fila?.stretta || !this.pronti(L)) return
    if (!this.qui) { if (l > TURNO.ferma || (tu.v ?? 0) > 2.2 || this.t < this.poi) return; if (this.zitti()) return; this.qui = true; this.tenda = this.t + TURNO.tenda[0] + TURNO.tenda[1] * K.caso(); return this.visto ? this.coppia(ANCORA[this.n++ % ANCORA.length]) : this.alt(a, b) }
    if (this.t > this.tenda && this.t > this.zitta && l < TURNO.via * 0.6 && !this.zitti()) { this.zitta = this.t + TURNO.tregua; K.manda('tenda', a, { x: V.balcone.x, z: V.balcone.z }); this.coppia(TENDA) }
  }
  /** Le chiacchiere al fuoco si fermano alla frase che è in aria: sulla porta parlano le guardie. Vero se c'è ancora da aspettare. */
  zitti() { this.K.fila = null; return this.K.L.some((k) => k.detto) }
  /** La prima volta: il discorso intero, con le scelte. Vale solo se si è sentito almeno l'inizio. */
  alt(a, b) {
    const K = this.K; if (!K.G.apri) return; const da = this.t; let sentito = false; a.prima = 'lavora'; a.fermo = true; a.fase = 'faccia'; a.t_ = 0; K.con = a; K.accanto = b; b.fermo = 'guardia'; this.apre = a
    const chiudi = () => { this.apre = null; if (b.fermo === 'guardia') b.fermo = null; if (sentito || this.t - da > 4) this.visto = true; else { this.qui = false; this.poi = this.t + 6 } }
    K.G.apri(ALT, { p: a, q: b }, { k: a, r: 0, fa: (che, d) => { if (che !== 'k') return; sentito = true; K.fa(a, d.che, d) } }, () => { chiudi(); if (a.fase === 'faccia') K.fa(a, 'pace', { n: 0 }) })
  }
  coppia(righe) { const u = { hias: 'serio', hois: 'sornione' }; this.K.fila = { stretta: true, i: 0, t: 0, righe: righe.map(([id, t]) => [this.K.banda.di(id), t, u[id]]) } }
}
