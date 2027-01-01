// La lite coi Krampus: la rabbia che sale a gradi, le armi, il corno, i rinforzi, il gruppo che ti gira attorno, e come finisce.
// Qui non si disegna e non si suona niente: si decide chi va dove e chi carica un colpo. Il resto esce come eventi 'krampus:…' (gesti, audio, danni).
// Botte da commedia: chi va giù resta seduto a contare le stelle, un amico lo tira su. Con un bambino o la scuola sci vicino si smette all'istante e si fa un inchino.
import { versoLocale } from './krampus-posti.js'
import { TREGUA_DI } from './krampus-lite-battute.js'
const { hypot, sin, cos, atan2, PI, min, max } = Math, lim = (x, a, b) => min(b, max(a, x)), gira = (a) => atan2(sin(a), cos(a)), dist = (a, b) => hypot(a.x - b.x, a.z - b.z)

/** I gradi della rabbia: k.rabbia va da 0 a 6 e il grado è la parte intera. Ognuno si vede: vedi `segno`. */
export const GRADI = ['calmo', 'sguardo', 'parola', 'spallata', 'zuffa', 'armi', 'rinforzi']
/** Quanto è corta la miccia: moltiplica tutto quello che fa arrabbiare. */
export const MICCIA = { murl: 0.8, vroni: 0.45, zottel: 1.1, zack: 1.2, perchta: 0.9, ploff: 0.7, lumpi: 1.8, gidi: 1, urschl: 0.85, hias: 1.3, hois: 0.75, burga: 1.15, vigil: 0.6, nandl: 0.8 }
/** tocca: fin dove mano o arma toccano davvero, fra i due corpi. raggio in metri, carica: quanto si vede arrivare il colpo, dopo: quanto resta scoperto, danno su 100 di fiato, porta: dove sta prima della lite. */
export const ARMA = {
  mani: { tocca: .92, raggio: 1.25, carica: 0.55, dopo: 1.3, danno: 7, porta: 'mani' },
  mazza: { tocca: 1.1, raggio: 1.7, carica: 0.95, dopo: 1.9, danno: 17, porta: 'cintura' }, // un campanaccio su un manico di frassino
  verghe: { tocca: 1.2, raggio: 1.6, carica: 0.5, dopo: 1.1, danno: 9, porta: 'schiena' },
  forcone: { tocca: 1.3, raggio: 2.1, carica: 0.85, dopo: 1.7, danno: 14, porta: 'accanto' }, // si usa di manico e di piatto, mai di punta
  catena: { tocca: 1.9, raggio: 2.2, carica: 0.9, dopo: 1.8, danno: 13, porta: 'spalla' },
  pala: { tocca: 1, raggio: 1.8, carica: 0.8, dopo: 1.6, danno: 15, porta: 'accanto' },
  slittino: { tocca: .92, raggio: 1.3, carica: 0.65, dopo: 1.4, danno: 10, porta: 'schiena', scudo: 0.7 }, // para sette colpi su dieci di quelli che arrivano da davanti
  fionda: { raggio: 15, sta: 9.5, carica: 1.1, dopo: 2.6, danno: 8, porta: 'cintura', lontano: true }, // palle di ghiaccio
  fucile: { raggio: 42, sta: 17, carica: 2, dopo: 5.5, danno: 30, porta: 'schiena', lontano: true },
}
/** Che cosa fa ogni arma a un corpo, nella stessa misura di PESI in reazione.js: male, quanto sposta, quanto molla i muscoli. dove: i punti che prende, ripetuti se più probabili. basso: di sotto invece che di lato. */
export const BOTTA = {
  mani: { male: 0.3, sposta: 1.2, molla: 0.6, dove: ['mandibola', 'petto', 'pancia'] },
  verghe: { male: 0.2, sposta: 0.35, molla: 0.3, dove: ['coscia', 'coscia', 'braccio', 'schiena'] }, // brucia, non butta giù
  forcone: { male: 0.3, sposta: 2.4, molla: 0.55, dove: ['petto', 'petto', 'pancia'] }, // di piatto: spinge via
  mazza: { male: 0.5, sposta: 1.7, molla: 0.85, dove: ['spalla', 'petto', 'fianco', 'tempia'] },
  catena: { male: 0.35, sposta: 0.9, molla: 0.6, dove: ['stinco', 'ginocchio', 'braccio', 'fianco'] }, // si avvolge
  pala: { male: 0.42, sposta: 2, molla: 0.75, dove: ['schiena', 'fianco', 'petto', 'mandibola'] }, // sempre di piatto
  slittino: { male: 0.3, sposta: 2.2, molla: 0.6, dove: ['petto', 'stinco'] },
  fionda: { male: 0.15, sposta: 0.35, molla: 0.35, dove: ['naso', 'petto', 'spalla', 'coscia'] },
  fucile: { male: 0.7, sposta: 1.6, molla: 0.95, dove: ['spalla', 'braccio', 'coscia'] },
}
export const SUA = { murl: 'mazza', vroni: 'verghe', zottel: 'forcone', zack: 'catena', perchta: 'pala', ploff: 'mazza', lumpi: 'fionda', gidi: 'slittino', urschl: 'catena', hias: 'slittino', hois: 'fionda', burga: 'pala', vigil: 'verghe', nandl: 'fionda' }
/** Il vecchio fucile da caccia lo hanno in due, e lo prendono solo se hai sparato tu per primo. */
export const FUCILE = new Set(['murl', 'vigil'])
/** Quanto fiato hanno: i colpi di chi gioca valgono circa 13 con le mani. */
export const FIATO = { murl: 190, zottel: 210, ploff: 180, lumpi: 125, vigil: 115, nandl: 130, hois: 130 }
export const LITE = { parato: .25 /* di un colpo parato passa un quarto */, addosso: 3, insieme: 8, cerchio: 4.4, corno: 4, riprova: 7, ondata: 11, primi: 2, vicini: 80, chiamati: 150, confine: 135, fuori: 60, bimbi: 14, prende: 1.3, aiuta: 3, giu: 24, tregua: 3, ancora: 22, dura: 240, freddo: 1100 }

/** Fermarsi con le mani ferme nel mezzo di una lite: uno di loro parla, gli altri abbassano le armi finché non rispondi. Le parole sono sue (TREGUA_DI), le scelte e quello che ne viene sono uguali per tutti. */
export const tregua = (id, T = TREGUA_DI[id]) => [
  ['p', T.fermi, { g: 'calma', u: 'serio' }], ['bomba', 'Ho capito, ho capito. Giù la roba da fieno.', { g: 'calma', u: 'preoccupato' }], ['p', T.roba, { g: 'fianchi', u: 'seccato' }],
  { scelte: [['scusa', 'Mi arrendo', 'resa'], ['brinda', 'Pace: offro io', 'dono'], ['pugno', 'Riprendevo fiato', 'ancora']], muto: 'resa' },
  '#resa', ['p', T.resa, { g: 'indica', u: 'serio' }], { fa: 'k', che: 'arresa' }, '>fine',
  '#dono', ['bomba', 'Formaggio, salame e una bottiglia. Però mi ridate il fiato.', { g: 'spiega', u: 'serio' }], ['p', T.dono, { g: 'ride', u: 'felice' }], { fa: 'k', che: 'dono' }, '>fine',
  '#ancora', ['p', T.ancora, { g: 'pugno', u: 'arrabbiato' }], { fa: 'k', che: 'ancora' },
]
/** Quando torni e il villaggio è ancora freddo con te. */
export const fredda = (id, T = TREGUA_DI[id]) => [
  ['p', T.sedie, { g: 'conserte', u: 'seccato' }], ['bomba', 'Vedo tre sedie vuote.', { g: 'indica', u: 'serio' }], ['p', T.tre, { g: 'accusa', u: 'seccato' }],
  { scelte: [['scusa', 'Chiedere scusa', 'scusa'], ['brinda', 'Ho portato da mangiare', 'dono'], ['no', 'Niente, passavo', 'via']], muto: 'via' },
  '#scusa', ['p', T.scusa, { g: 'annuisce', u: 'serio' }], { fa: 'k', che: 'scusato' }, '>fine',
  '#dono', ['p', T.cibo, { g: 'ride', u: 'felice' }], { fa: 'k', che: 'dono' }, '>fine',
  '#via', ['p', T.via, { g: 'indica', u: 'serio' }], { fa: 'k', che: 'freddi' },
]

export class Lite {
  /** K: il Krampus di krampus.js. Il gioco chiama: colpito(id, danno), sparo(x, z), botto(x, z), arresa(), dono(). */
  constructor(K) { this.K = K; this.B = K.banda; this.ora = null; this.freddo = 0; this.detto_ = 0; for (const k of K.L) Object.assign(k, { rabbia: 0, arma: SUA[k.id] ?? 'mani', lite: null }) }
  get accesa() { return !!this.ora }
  grado(k) { return GRADI[lim(k.rabbia | 0, 0, 6)] }
  /** La rabbia sale di quanto è corta la miccia, e a ogni grado nuovo si dice, così si vede. */
  offende(k, quanto, almeno = 0) { const era = k.rabbia | 0; k.rabbia = lim(max(k.rabbia + quanto * (MICCIA[k.id] ?? 1), almeno), 0, 6); if ((k.rabbia | 0) > era) this.K.manda('rabbia', k, { grado: this.grado(k), n: k.rabbia | 0 }) }
  calma(k, a = 0) { if ((k.rabbia | 0) !== a) this.K.manda('rabbia', k, { grado: GRADI[a], n: a }); k.rabbia = a }

  // ───────── comincia
  /** Uno solo, a mani nude: è la zuffa di sempre. */
  apre(k, almeno = 4) {
    const K = this.K; if (!this.ora) { const c = this.centro(), tu = K.tu ?? k; this.ora = { t: 0, capo: k, tutti: [], ondate: 0, prossima: 0, corno: null, prove: 0, sparato: false, armi: false, fiato: 100, sfiora: 0, passo_: 0, tregua: LITE.tregua + 5, zitto: 0, fermo: 0, da: { x: tu.x, z: tu.z }, casa: dist(tu, c) < LITE.confine } }
    this.entra(k, almeno); K.con = k; return this.ora
  }
  entra(k, almeno = 4, chiamato = false) {
    if (k.lite) return; const K = this.K, S = this.ora; if (k.fase !== 'rissa') k.prima = k.stato
    k.lite = { ruolo: 'viene', armata: false, prende: 0, att: null, dopo: 0.6 + 0.8 * K.caso(), vita: FIATO[k.id] ?? 155, tiene: 0, giu: 0, su: 0, token: 0, chiamato, arrivato: !chiamato, attesa: k.stato === 'dorme' ? 3.5 : k.stato === 'siede' || k.stato === 'mangia' ? 1 : 0, strada: null, angolo: 0, mezzo: null }
    if (k.capanna) { this.B.manda(k, [{ x: K.tu.x, z: K.tu.z }]); k.lite.strada = [k.meta, ...k.strada] /* si esce dalla propria porta */ } this.B.molla?.(k); k.meta = null; k.strada = []; k.dopo = null; k.sta = null; k.via_ = null; k.volo = null; k.salta_ = false; k.alto = 0; k.perso = false; k.cerca = null
    k.fermo = 'lite'; k.fase = 'rissa'; k.stato = 'rissa'; k.campane = true; S.tutti.push(k); this.offende(k, 0, almeno)
  }
  centro() { const F = this.B.P.fuoco; return this.centro_ ??= { x: F.slice(0, 7).reduce((a, q) => a + q.x, 0) / min(7, F.length), z: F.slice(0, 7).reduce((a, q) => a + q.z, 0) / min(7, F.length) } }

  // ───────── quello che fai tu
  /** Un tuo colpo è arrivato. danno su 100; `da`: { x, z } da dove arriva, per lo scudo. */
  colpito(id, danno = 12, { da = this.K.tu, arma = 'mani', botta = null } = {}) {
    const K = this.K, k = this.B.di(id); if (!k || k.stato === 'dorme' && !k.lite || K.M.bimbi(k.x, k.z, LITE.bimbi)) return false; if (!k.lite && arma === 'palla' && K.palle?.presa(k, botta ?? {})) return true /* una palla di neve è un gioco, finché non è troppo */; if (!k.lite) { if (k.fase === 'stordito') return false; this.apre(k, 4); K.frase(k, 'avverte') } const q = k.lite, S = this.ora; if (q.giu > 0 || k.scosso === 'terra') return false
    if (q.armata && ARMA[k.arma].scudo && da && Math.abs(gira(atan2(da.x - k.x, -(da.z - k.z)) - k.rotta)) < 0.9 && K.caso() < ARMA[k.arma].scudo) { K.manda('para', k, { arma: k.arma }); return 'para' }
    S.fermo = 0; q.vita -= danno; const saldo = !!q.att && (q.tiene > 0 || q.prende > 0); if (q.tiene <= 0 && q.prende <= 0) { q.att = null; q.dopo = max(q.dopo, 0.45); q.tiene = 2.4 } /* un colpo lo scompone, quelli subito dopo se li tiene: a raffica non lo si blocca */ this.offende(k, 0.35 + danno * 0.012); K.manda('preso', k, { danno, arma, botta, saldo }); if (S.corno?.k === k && danno >= 6) { S.corno = null; S.prove++; S.riprova = S.t + LITE.riprova; K.manda('cornoRotto', k); if (S.prove > 1) { S.suonato = true; S.prossima = S.t + 5; K.manda('sentito', k) } /* due mezzi squilli li ha sentiti tutto il villaggio */ }
    if (q.vita <= 0) { q.vita = 0; q.giu = LITE.giu; q.token = 0; k.v = 0; k.campane = false; K.manda('aTerra', k); K.frase(k, 'perde'); this.testimone(k) } return true
  }
  /** Uno è andato giù e nessuno ha ancora chiamato: se un altro ha visto, suona lui. */
  testimone(g) {
    const S = this.ora, K = this.K; if (!S.armi || S.suonato || S.visto) return; const k = S.tutti.find((q) => q.lite.giu <= 0 && q.lite.arrivato) ?? K.L.filter((q) => !q.lite && !q.nascosto && !q.capanna && q.stato !== 'dorme' && !q.fase && !q.volo && dist(q, g) < 32 && !K.M.bimbi(q.x, q.z, LITE.bimbi)).sort((a, b) => dist(a, g) - dist(b, g))[0]
    if (!k) return; S.visto = true; if (!k.lite) { this.entra(k, 6); k.lite.attesa = 0 } this.suona(k)
  }
  suona(k) { const S = this.ora, K = this.K; this.offende(k, 0, 6); S.corno = { k, t: LITE.corno }; k.lite.att = null; k.lite.ruolo = 'chiama'; K.manda('chiama', k, { tempo: LITE.corno, con: k.id === 'ploff' ? 'campanaccio' : 'corno' }); K.frase(k, 'chiama') }
  /** Hai sparato: nel villaggio si salta in alto subito, e i due fucili vengono staccati dal chiodo. */
  sparo(x, z, r = 60) {
    const K = this.K, L = K.L.filter((k) => !k.nascosto && k.fase !== 'stordito' && dist(k, { x, z }) < r && !K.M.bimbi(k.x, k.z, LITE.bimbi)).sort((a, b) => dist(a, { x, z }) - dist(b, { x, z })); if (!L.length) return; if (K.con && !this.ora) K.con.fase = null
    const nuova = !this.ora; if (nuova) this.apre(L.find((k) => k.stato !== 'dorme') ?? L[0], 5); const S = this.ora; const primo = !S.sparato; S.sparato = true; S.fermo = 0; if (primo) { let n = S.tutti.length; for (const k of L) { if (n >= 3) break; if (!k.lite && k.stato !== 'dorme' && !k.fase && !k.capanna && dist(k, { x, z }) < 25) { this.entra(k, 5); n++ } } K.frase(S.capo, 'sparo') } for (const k of L) this.offende(k, 0, k.lite ? 5 : 3); if (primo && !S.suonato && !S.corno && S.capo.lite.giu <= 0 && S.capo.lite.attesa <= 0) this.suona(S.capo); if (primo && !S.suonato) { S.suonato = true; S.prossima = S.t + 5 } /* lo sparo sveglia tutti da solo */
  }
  botto(x, z) { this.sparo(x, z, 75) }
  arresa() { if (this.ora) this.chiude('resaTua') }
  dono() { if (this.ora) this.chiude('pace'); else { this.freddo = 0; for (const k of this.K.L) this.calma(k) } }

  // ───────── a ogni quadro
  passo(dt) {
    const K = this.K; for (const k of K.L) if (!k.lite && k.rabbia > 0 && K.con !== k) k.rabbia = max(0, k.rabbia - dt * 0.03); if (!this.ora) { if (this.freddo > 0) this.gelo(dt); return }
    const S = this.ora, tu = K.tu, L = S.tutti; S.t += dt; S.zitto = max(0, S.zitto - dt); S.sfiora = max(0, S.sfiora - dt)
    if (K.M.bimbi(tu.x, tu.z, LITE.bimbi) || L.some((k) => dist(k, tu) < 20 && K.M.bimbi(k.x, k.z, LITE.bimbi))) return this.chiude('bimbi')
    if (S.casa ? dist(tu, this.centro()) > LITE.confine : dist(tu, S.da) > LITE.fuori) return this.chiude('fuga'); const vuoto = K.M.fiato ? K.M.fiato() <= 0 : S.fiato <= 0; if (S.t > LITE.dura || vuoto || tu.giu) return this.chiude(S.t > LITE.dura ? 'stanchi' : 'giu')
    const su = L.filter((k) => k.lite.giu <= 0); const attesi = S.corno || S.suonato && !S.ondate && !S.finiti /* qualcuno sta già correndo qui */; if (!su.length && !attesi || (S.capo.lite.giu > 0 && su.length * 2 <= L.length && L.length > 2 && !S.corno)) return this.chiude('vinti'); if (!S.armi && S.t > 45) return this.chiude('niente')
    this.tregua(dt, su); if (S.parla) { for (const k of su) { k.lite.att = null; const x = k.x, z = k.z; this.B.frena(k, dt); if (!k.lite.strada) this.solido(k, x, z); /* se si ferma mezzo dentro la tavola, ne esce */ this.B.volta(k, this.verso(k), dt, 1.6) } return }
    if ((S.passo_ -= dt) <= 0) { S.passo_ = 0.25; this.ordina(su) } this.corno(dt, su); for (const k of L) { const x = k.x, z = k.z; this.uno(k, dt); if (k.lite && !k.lite.strada) this.solido(k, x, z) } if (this.ora) this.larghi(L, dt)
  }
  /** Un muro è un muro anche nella foga: ci si striscia lungo, non ci si entra. */
  solido(k, x, z) { const B = this.B, ok = (a, b) => B.libero(a, b, 0.08); if (ok(k.x, k.z)) return; if (!ok(x, z)) return this.esci(k, x, z); const a = atan2(k.x - x, k.z - z), s = hypot(k.x - x, k.z - z), q = k.lite, prova = (v) => { for (let i = 1; i <= 6; i++) { const g = a + v * i * PI / 10, X = x + s * sin(g), Z = z + s * cos(g); if (ok(X, Z)) return { X, Z, i } } return null }
    if (!(q.girT > B.t)) { const d = prova(1), e = prova(-1); q.gir = !e || d && d.i <= e.i ? 1 : -1 } q.girT = B.t + .6; const p = prova(q.gir); if (p) { k.x = p.X; k.z = p.Z } else { k.x = x; k.z = z; k.v *= 0.5; q.girT = 0 } } /* gira attorno sempre dallo stesso lato: davanti a un palo storto restava a correre sul posto */
  /** Chi si ritrova sul filo di un muro ne esce dal lato più vicino: prima poteva attraversare tutta la capanna. */
  esci(k, x, z) {
    const qui = this.fondo(x, z); if (qui < -.08 || this.fondo(k.x, k.z) < qui - .004) return /* sta già uscendo */
    let M = null; for (let i = 0; i < 16; i++) { const a = i * PI / 8, p = { x: x + .02 * sin(a), z: z + .02 * cos(a) }, f = this.fondo(p.x, p.z); if (!M || f < M.f) M = { ...p, f } } k.x = M.x; k.z = M.z
  }
  /** Quanto si è dentro i muri, guardandoli tutti insieme: uscendo da uno non si finisce nell'altro. Sotto zero si è fuori. */
  fondo(x, z) { let f = -9; for (const m of this.B.P.muri) if (Math.abs(m.x - x) + Math.abs(m.z - z) < m.w + m.d + 1) { const [u, w] = versoLocale(m, x, z); f = max(f, min(m.w / 2 - Math.abs(u), m.d / 2 - Math.abs(w))) } return f }
  verso(k) { return atan2(this.K.tu.x - k.x, -(this.K.tu.z - k.z)) }
  /** Se stai fermo e non tocchi nessuno, uno ti rivolge la parola. */
  tregua(dt, su) {
    const S = this.ora, K = this.K, tu = K.tu; if (S.parla) return; S.fermo = this.corre < 0.5 && !tu.mena ? S.fermo + dt : 0; if ((S.tregua -= dt) > 0 || S.fermo < LITE.tregua || !K.G.apri) return
    const p = su.filter((k) => !k.muto && dist(k, tu) < 9).sort((a, b) => dist(a, tu) - dist(b, tu))[0]; if (!p) return; S.tregua = LITE.ancora; S.fermo = 0; S.parla = p; K.manda('tregua', p)
    K.G.apri(tregua(p.id), { p }, { k: p, r: 0, fa: (che, d) => che === 'k' && (d.che === 'arresa' ? this.arresa() : d.che === 'dono' ? this.dono() : K.manda(d.che, p)) }, () => { if (this.ora === S) S.parla = null })
  }
  /** Chi è nei guai si fa indietro e suona. Qualche secondo per scappare, colpirlo o chiedere pace. */
  corno(dt, su) {
    const S = this.ora, K = this.K; if (S.corno) { const { k } = S.corno; if (k.lite.giu > 0) { S.corno = null; return } if ((S.corno.t -= dt) <= 0) { S.corno = null; S.suonato = true; S.prossima = S.t; K.manda('corno', k, { r: S.casa ? LITE.chiamati : LITE.vicini }) } return }
    if (S.suonato) { if (S.t >= S.prossima && S.tutti.filter((k) => k.lite.giu <= 0).length < LITE.insieme) { S.prossima = S.t + LITE.ondata; this.arruola(LITE.primi) } return }
    if (S.t < (S.riprova ?? 0) || S.prove > 2) return; const k = su.filter((q) => q.lite.arrivato && (q.rabbia >= 6 || q.lite.armata && q.lite.vita < 70)).sort((a, b) => a.lite.vita - b.lite.vita)[0]; if (!k || k.lite.prende > 0 || k.lite.attesa > 0) return
    this.suona(k)
  }
  /** Vengono quelli che ci arrivano prima, da dove sono davvero in quel momento. */
  arruola(n) {
    const K = this.K, S = this.ora, tu = K.tu, r = S.casa ? LITE.chiamati : LITE.vicini, tempo = (k) => dist(k, tu) / (dist(k, tu) > 25 ? 4 : 2) + (k.stato === 'dorme' ? 8 : 0)
    const L = K.L.filter((k) => !k.lite && !k.nascosto && k.fase !== 'stordito' && !k.volo && dist(k, tu) < r && !K.M.bimbi(k.x, k.z, LITE.bimbi)).sort((a, b) => tempo(a) - tempo(b)).slice(0, n)
    for (const k of L) { this.entra(k, 5, true); const l = dist(k, tu); k.lite.mezzo = k.arma === 'slittino' && (K.M.quota?.(k.x, k.z) ?? 0) - (K.M.quota?.(tu.x, tu.z) ?? 0) > l * 0.08 && l > 18 ? 'slitta' : l > 25 ? 'sci' : 'piedi'; K.manda('rinforzo', k, { mezzo: k.lite.mezzo, l }) } if (L.length) S.ondate++; else S.finiti = true
  }

  // ───────── il gruppo: chi sta addosso, chi gira attorno, chi tira da lontano, chi aiuta
  ordina(su) {
    const S = this.ora, tu = this.K.tu, K = this.K, qui = su.filter((k) => k.lite.arrivato), giu = S.tutti.filter((k) => k.lite.giu > 0 && !k.lite.su); const liberi = []
    for (const k of qui) { const q = k.lite; if (q.armata || q.prende > 0) { /* ha già la sua */ } else if (k.rabbia >= 5) { q.prende = LITE.prende; if (S.sparato && FUCILE.has(k.id)) k.arma = 'fucile'; if (!S.armi) S.armi = true; q.att = null; K.manda('arma', k, { arma: k.arma, porta: ARMA[k.arma].porta }); if (!S.zitto) { S.zitto = 3; K.frase(k, 'arma') } }
      q.ruolo = S.corno?.k === k ? 'chiama' : q.armata && ARMA[k.arma].lontano ? 'lontano' : 'addosso'; if (q.ruolo === 'addosso') liberi.push(k) }
    for (const g of giu) { const c = liberi.filter((k) => k.lite.aiuta === g)[0] ?? (liberi.length + qui.length > 2 && !S.tutti.some((k) => k.lite.aiuta === g) ? liberi.filter((k) => !k.lite.aiuta && k.lite.token <= 0).sort((a, b) => dist(a, g) - dist(b, g))[0] : null); if (c) { c.lite.aiuta = g; c.lite.ruolo = 'aiuta' } }
    for (const k of qui) if (k.lite.aiuta && (k.lite.ruolo !== 'aiuta' || k.lite.aiuta.lite?.giu <= 0)) k.lite.aiuta = null
    // chi ha lo slittino fa da muro a chi suona, a chi è a terra, a chi tira
    const debole = S.corno?.k ?? giu[0] ?? qui.find((k) => k.lite.ruolo === 'lontano'), muro = debole && qui.length > 2 && liberi.find((k) => k.lite.armata && ARMA[k.arma].scudo && k !== debole && k.lite.ruolo === 'addosso'); if (muro) { muro.lite.ruolo = 'copre'; muro.lite.copre = debole; muro.lite.token = 0 }
    // al massimo tre addosso: il turno passa, chi aspetta gira attorno
    for (const k of S.tutti) if (k.lite.ruolo !== 'addosso') k.lite.token = 0 // chi suona, aiuta o copre lascia il posto
    const A = liberi.filter((k) => k.lite.ruolo === 'addosso'), fuori = A.filter((k) => k.lite.token <= 0).sort((a, b) => (a.lite.ultimo ?? 0) - (b.lite.ultimo ?? 0) || dist(a, tu) - dist(b, tu)); let n = A.length - fuori.length
    for (const k of fuori) { if (n < LITE.addosso) { k.lite.token = 3.5 + 2.5 * K.caso(); n++ } else k.lite.ruolo = 'cerchio' }
    // gli angoli: tutti spartiti attorno a te, ognuno il più vicino possibile a dov'è già. Mai in fila
    for (const G of [A.filter((k) => k.lite.token > 0), A.filter((k) => k.lite.token <= 0), qui.filter((k) => k.lite.ruolo === 'lontano')]) {
      if (!G.length) continue; const t = G.map((k) => [k, atan2(k.x - tu.x, k.z - tu.z)]).sort((a, b) => a[1] - b[1]), passo = min(2 * PI / G.length, 2.1); let s = 0, c = 0; t.forEach(([, a], i) => { s += sin(a - i * passo); c += cos(a - i * passo) }); const b = atan2(s, c); t.forEach(([k], i) => (k.lite.angolo = gira(b + i * passo)))
    }
  }
  uno(k, dt) {
    const S = this.ora, K = this.K, B = this.B, tu = K.tu, q = k.lite, l = dist(k, tu); if (!q.att) q.mani = q.armata && ARMA[k.arma].lontano && q.ruolo !== 'lontano' && l < (q.mani ? 3.4 : 2.6) /* fionda e fucile da un passo non si usano: ti spinge via */; const A = ARMA[q.armata && !q.mani ? k.arma : 'mani']; q.dopo = max(0, q.dopo - dt); q.tiene = max(0, q.tiene - dt)
    if (q.token > 0 && (q.token -= dt) <= 0) q.ultimo = S.t
    if (q.giu > 0) { B.frena(k, dt); if ((q.giu -= dt) <= 0) this.rialza(k, 45); return }
    if (q.attesa > 0) { q.attesa -= dt; B.frena(k, dt); return } // si alza, si infila gli scarponi
    if (q.strada) { if (B.va(k, q.strada[0], dt, 1.7, true)) q.strada.shift(); if (q.strada.length < 2 || q.strada.length < 6 && !this.dentro(k) && q.strada.every((p) => !p.stretto)) q.strada = null; return }
    if (!q.arrivato) { if (l < 9) { q.arrivato = true; k.sci = false; K.manda('arriva', k, { mezzo: q.mezzo }); if (!S.zitto) { S.zitto = 3.5; K.frase(k, 'arriva') } } else { if (!q.meta_ || (q.metaT -= dt) < 0) { q.metaT = 0.6; q.meta_ = this.posto(tu, atan2(k.x - tu.x, k.z - tu.z), 5) } B.verso(k, q.meta_, dt, 2.2); return } }
    if (q.prende > 0) { B.frena(k, dt); B.volta(k, this.verso(k), dt, 2.4); if ((q.prende -= dt) <= 0) { q.armata = true; K.manda('armato', k, { arma: k.arma }) } return }
    if (q.att) { B.frena(k, dt); if (q.att.t > 0.15) B.volta(k, this.verso(k), dt, 1.7); if ((q.att.t -= dt) <= 0) this.mena(k, A, l); return }
    if (q.ruolo === 'chiama') { if (l < 5 && S.corno?.t > 2.6) { const a = atan2(k.x - tu.x, k.z - tu.z); B.verso(k, this.posto(tu, a, l + 2.5), dt, 1.8); return } /* prima si fa indietro */ B.frena(k, dt); B.volta(k, this.verso(k), dt, 1.5); return }
    if (q.ruolo === 'aiuta' && q.aiuta?.lite) { const g = q.aiuta; if (dist(k, g) > 1.15) { q.su = 0; const a = atan2(k.x - g.x, k.z - g.z); B.verso(k, { x: g.x + 0.8 * sin(a), z: g.z + 0.8 * cos(a) }, dt, 2) } else { B.frena(k, dt); B.volta(k, atan2(g.x - k.x, -(g.z - k.z)), dt, 2.4); if (!q.su_) { q.su_ = true; K.manda('aiuta', k, { di: g.id }); if (!S.zitto) { S.zitto = 3; K.frase(k, 'aiuta') } } if ((q.su += dt) > LITE.aiuta) { q.su = 0; q.su_ = false; q.aiuta = null; this.rialza(g, 40) } } return }
    if (q.ruolo === 'copre' && q.copre) { const g = q.copre, a = atan2(tu.x - g.x, tu.z - g.z), m = min(1.4, dist(g, tu) / 2); this.vai(k, { x: g.x + m * sin(a), z: g.z + m * cos(a) }, dt, 1.9); if (l < A.raggio && !q.dopo && !tu.terra) this.carica(k, A); return }
    const lontano = q.ruolo === 'lontano', r = lontano ? A.sta : q.token > 0 ? A.raggio * 0.82 : LITE.cerchio + 0.5 * (k.i % 2); this.attornoA(k, r, dt, l)
    if (q.dopo || tu.giu || tu.terra /* chi è a terra non si mena: aspettano che si rialzi */ || S.sfiora || Math.abs(gira(this.verso(k) - k.rotta)) > 0.45) return; if (lontano ? l < A.raggio && l > 4 && this.pulita(k) : q.token > 0 && l < A.raggio + (this.corre > .3 ? .2 : 0)) this.carica(k, A)
  }
  dentro(k) { return this.B.P.muri.some((m) => m.id && this.B.dentro(m, k)) }
  /** Un posto attorno a te; se lì c'è un muro o il fuoco si prova un po' più in là. */
  posto(tu, a, r) { for (const [d, f] of [[0, 1], [0.35, 1], [-0.35, 1], [0.7, 1], [-0.7, 1], [0, 0.7], [1.2, 1], [-1.2, 1]]) { const p = { x: tu.x + r * f * sin(a + d), z: tu.z + r * f * cos(a + d) }; if (this.B.libero(p.x, p.z, 0.3)) return p } return { x: tu.x + r * sin(a), z: tu.z + r * cos(a) } }
  /** Verso il suo angolo girandoti attorno, mai attraverso di te. */
  attornoA(k, r, dt, l) {
    const tu = this.K.tu, a = atan2(k.x - tu.x, k.z - tu.z), d = gira(k.lite.angolo - a), stretto = Math.abs(d) > 0.7, R = stretto ? max(r, min(l, 3.2)) : r; const q = k.lite; if (!q.meta_ || (q.metaT -= dt) < 0) { q.metaT = this.corre > .3 ? .05 : 0.2; q.meta_ = this.posto(tu, a + lim(d, -0.7, 0.7), R) } this.vai(k, q.meta_, dt, l > 7 ? 2.4 : 1.75, k.lite.token > 0 && this.corre > .3 && this.B.libero(q.meta_.x, q.meta_.z, .5) && this.B.libero(k.x, k.z, .45) ? .15 : k.lite.token > 0 && k.lite.ruolo === 'addosso' ? min(.4, r * .16) /* a 40 cm dal suo posto le mani non arrivano: restava lì a guardarti */ : .4 /* vicino ai muri no: ci finirebbe dentro; se cammini ti sta al passo: fermandosi 40 cm prima non arrivava mai a menare */)
  }
  /** Quanto corre chi gioca. A piedi tu.v resta a zero: vale quello che si misura in krampus-accorge.js. */
  get corre() { return max(this.K.tu.v ?? 0, this.K.accorge?.v.v ?? 0) }
  /** Ti è accanto e cammini: gli occhi e il petto restano su di te, le gambe ti tengono dietro di fianco. Girato dove andava, ti camminava a lato per mezzo minuto senza mai menare. */
  fianco(k, p, dt) {
    const q = k.lite, u = this.K.accorge?.v, l = dist(k, this.K.tu); if (!(q.token > 0) || q.ruolo !== 'addosso' || !(this.corre > .3) || !u?.v || l > (q.punta > this.B.t ? 1.6 : 1.35) || !this.B.libero(k.x, k.z, .45)) return false
    const w = { x: u.x + lim((p.x - k.x) * 1.6, -.9, .9), z: u.z + lim((p.z - k.z) * 1.6, -.9, .9) }, m = hypot(w.x, w.z), c = min(1, k.chi.passo * 1.5 * (k.fatica ?? 1) / (m || 1)); if (!(q.punta > this.B.t)) { q.px = sin(k.rotta) * k.v; q.pz = -cos(k.rotta) * k.v } const e = min(1, dt * 5); q.px += (w.x * c - q.px) * e; q.pz += (w.z * c - q.pz) * e; q.punta = this.B.t + .15
    this.B.volta(k, this.verso(k), dt, 3.4); k.v = hypot(q.px, q.pz); const x = k.x + q.px * dt, z = k.z + q.pz * dt; if (this.B.intorno) this.B.intorno.muovi(k, x, z); else { k.x = x; k.z = z } k.via_ = null; return true
  }
  vai(k, p, dt, fretta, entro = 0.4) { if (this.fianco(k, p, dt)) return; if (dist(k, p) < entro) { this.B.frena(k, dt); this.B.volta(k, this.verso(k), dt, 2.6) } else this.B.verso(k, this.avanti(k, p), dt, fretta) }
  /** Chi ha il turno mira dove sarai: andando dove sei, frenava per fermarcisi e a chi passeggia restava sempre due metri dietro. Di più del suo passo non corre: se scappi, scappi. */
  avanti(k, p) {
    const v = this.corre, u = this.K.accorge?.v; if (!(k.lite.token > 0) || k.lite.ruolo !== 'addosso' || !(v > .3) || !u?.v) return p
    const a = min(2.6, ((v - .1) / .8) ** 2 / 3.2 + .12) / u.v, q = { x: p.x + u.x * a, z: p.z + u.z * a }; return this.B.libero(q.x, q.z, .45) ? q : p
  }
  /** La linea di tiro: niente muri e nessuno dei suoi in mezzo. Se c'è qualcuno si sposta di lato. */
  pulita(k) {
    const tu = this.K.tu, dx = tu.x - k.x, dz = tu.z - k.z, l = hypot(dx, dz); for (const q of this.K.L) { if (q === k || q.nascosto) continue; const u = ((q.x - k.x) * dx + (q.z - k.z) * dz) / l; if (u > 0.3 && u < l + 1 && Math.abs((q.x - k.x) * dz - (q.z - k.z) * dx) / l < 0.75) { k.lite.angolo = gira(k.lite.angolo + 0.3); return false } } return this.K.M.libera(k.x, k.z, tu.x, tu.z)
  }
  /** Il colpo come lo vuole prende(e) di reazione.js: che, dove, da che parte arriva (x, z: verso), lato, forza. */
  /** lato: +1 la sinistra di chi prende. Quasi tutti menano di destro; se gli dai le spalle si rovescia. */
  botta(k, arma) { const tu = this.K.tu, mano = this.K.caso() < 0.75 ? 1 : -1, spalle = tu.rotta != null && Math.sin(tu.rotta) * (tu.x - k.x) - Math.cos(tu.rotta) * (tu.z - k.z) > 0, D = BOTTA[arma].dove, l = dist(k, tu) || 1; return { che: arma, dove: D[Math.floor(this.K.caso() * D.length)], x: (tu.x - k.x) / l, z: (tu.z - k.z) / l, lato: spalle ? -mano : mano, forza: 1, da: k.id } }
  carica(k, A) {
    const c = k.lite.corpo; if (c && !c.pronto && Math.abs(this.B.t - c.t) < .2) return /* il corpo si sta ancora alzando o voltando: il colpo partirebbe senza gesto, o di lato */; const q = k.lite; if (q.armata && !q.mani && c && Math.abs(this.B.t - c.t) < .2 && c.arma !== k.arma) { if (!(q.riprende > this.B.t)) { q.riprende = this.B.t + 1.8; this.K.manda('arma', k, { arma: k.arma, porta: ARMA[k.arma].porta }) } return } /* una botta gliel'ha fatta restare alla cintura: prima la riprende */ if (k.scosso === 'terra' || k.scosso && k.lite.tiene > 1.3) return /* per terra, o la botta gli brucia ancora: krampus-botte.js */; const S = this.ora, arma = k.lite.armata && !k.lite.mani ? k.arma : 'mani'; S.sfiora = 0.5; k.lite.att = { t: A.carica }; this.K.manda('carica', k, { arma, tempo: A.carica }) }
  /** Il colpo parte. Se nel frattempo ti sei spostato va a vuoto, e lui resta scoperto più a lungo. */
  mena(k, A, l) {
    const S = this.ora, K = this.K, tu = K.tu, q = k.lite, arma = q.armata && !q.mani ? k.arma : 'mani'; q.att = null; const preso = !tu.terra && (A.lontano ? l < A.raggio && this.pulita(k) && K.caso() < lim(0.78 - 0.07 * this.corre, 0.12, 0.78) : (q.corpo && Math.abs(this.B.t - q.corpo.t) < .2 ? q.corpo.l < A.tocca && q.corpo.storto < (A.tocca < .95 ? .5 : .17) : l < A.raggio + 0.3) && Math.abs(gira(this.verso(k) - k.rotta)) < 0.6); q.dopo = A.dopo * (preso ? 1 : 1.5) * (0.85 + 0.3 * K.caso())
    const botta = preso ? this.botta(k, arma) : null, difesa = botta && K.M.difesa?.(botta.x, botta.z) || null, danno = difesa === 'schiva' ? 0 : difesa === 'para' ? A.danno * LITE.parato : A.danno, segno = preso && difesa !== 'schiva' // la schivata e la parata le fa il corpo di chi gioca (difesa.js)
    if (segno) { S.fiato -= danno; if (!difesa) S.presi = (S.presi ?? 0) + 1 } K.manda('colpo', k, { arma, danno, preso: segno, difesa, tx: tu.x, tz: tu.z, botta }); this.offende(k, segno ? 0.05 : 0.12)
  }
  rialza(k, vita) { const q = k.lite; q.giu = 0; q.vita = vita; q.dopo = 1.5; q.attesa = 1; q.su = 0; k.campane = true; this.K.manda('rialza', k) }
  /** Nessuno dentro un altro, nessuno dentro di te: si scostano piano, coi piedi. */
  larghi(L, dt) {
    const tu = this.K.tu, B = this.B, via = (k, dx, dz, l, m) => { const v = min(1.6 * dt, (m - l) * 0.5), g = atan2(dx, dz), stretto = !B.libero(k.x, k.z, 0.15), qui = stretto ? this.fondo(k.x, k.z) : 0
      for (const a of [0, .8, -.8, 1.4, -1.4]) { const x = k.x + v * sin(g + a), z = k.z + v * cos(g + a); if (B.libero(x, z, 0.15) || stretto && this.fondo(x, z) <= max(qui, -.08) /* mai più dentro: contro il muro scivola di lato */) { k.x = x; k.z = z; return } } }
    for (let i = 0; i < L.length; i++) { const a = L[i]; if (a.lite.strada || a.lite.giu > 0) continue; for (const b of this.K.L) { if (b === a || b.nascosto || b.capanna) continue; const dx = a.x - b.x, dz = a.z - b.z, l = hypot(dx, dz) || 0.01, m = a.lite.aiuta === b ? 0.75 : 0.95; if (l < m) via(a, dx, dz, l, m) } const dx = a.x - tu.x, dz = a.z - tu.z, l = hypot(dx, dz) || 0.01; if (l < 0.85) via(a, dx, dz, l, 0.85) }
  }

  // ───────── come finisce
  /** come: resaTua, giu (sei a terra), pace, fuga, vinti, bimbi, stanchi, niente. */
  chiude(come) {
    const K = this.K, B = this.B, S = this.ora; if (!S) return; this.ora = null; const solo = S.tutti.length === 1 && !S.armi, capo = S.capo, voce = S.tutti.filter((k) => !k.muto && k.lite.giu <= 0).sort((a, b) => dist(a, K.tu) - dist(b, K.tu))[0]
    const stesi = S.tutti.filter((k) => k.lite.giu > 0); for (const k of S.tutti) { const q = k.lite; k.lite = null; k.arma = SUA[k.id] ?? 'mani'; if (q.armata) K.manda('posa', k); if (come === 'bimbi') { k.pausa = 60; K.manda('inchino', k) } }
    if (solo) { K.con = capo; capo.fase = 'rissa'; K.finita(capo.id, come === 'vinti' ? 'tu' : come === 'giu' || come === 'resaTua' ? 'lui' : 'niente'); this.calma(capo) } // la zuffa di sempre: da queste parti ci si è solo presentati
    else {
      const duro = S.sparato ? 1.7 : 1; this.freddo = come === 'pace' ? 0 : max(this.freddo, LITE.freddo * duro * (come === 'resaTua' ? 0.5 : 1)); for (const k of S.tutti) { K.G.ricorda(k.id, come === 'pace' ? 1 : -1, 'krampus'); k.pausa = 90; this.torna(k, stesi.includes(k)); this.calma(k, come === 'pace' ? 0 : 1) } K.con = null; K.quiete = K.t + 30
      const tipo = { resaTua: 'accetta', giu: 'vince', pace: 'accetta', fuga: 'confine', vinti: 'resa', stanchi: 'resa', niente: 'resa' }[come]; if (voce && tipo) K.frase(voce, tipo)
    } K.manda('finita', capo, { come, quanti: S.tutti.length, armi: S.armi, sparato: S.sparato, durata: S.t, freddo: this.freddo }); this.ultima = { come, quanti: S.tutti.length, armi: S.armi, durata: S.t, presi: S.presi ?? 0 }; return come
  }
  /** Ognuno torna a casa coi suoi piedi, da dove si trova. */
  torna(k, steso) {
    const K = this.K, B = this.B; k.fase = null; k.fermo = null; k.sci = false; k.via_ = null; k.visto_ = 0; k.campane = true; k.giri = 0; if (steso) { k.fase = 'stordito'; k.stato = 'stordito'; k.fermo = true; k.prima = 'siede'; k.giu = 9; k.casaDopo = true; K.manda('stordito', k); return }
    B.stato(k, 'siede'); B.manda(k, [B.P.fuoco[k.i]])
  }
  /** Il villaggio si ricorda: finché è freddo nessuno ti saluta, e ogni tanto qualcuno te lo dice. */
  gelo(dt) {
    const K = this.K, tu = K.tu; if ((this.freddo -= dt) <= 0) { this.freddo = 0; K.manda('sgelo', K.L[0]); return } if ((this.detto_ -= dt) > 0 || K.con || K.fila) return; const k = K.L.filter((q) => !q.muto && !q.nascosto && !q.fermo && q.stato !== 'dorme' && dist(q, tu) < 15).sort((a, b) => dist(a, tu) - dist(b, tu))[0]; if (k) { this.detto_ = 45; K.frase(k, 'freddo') }
  }
}
