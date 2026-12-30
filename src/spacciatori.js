// Le due persone che vendono: chi sono, come parlano, come stanno in piedi. Tutte inventate, tutte adulte, come chi compra. Che cosa decidono sta in spaccio.js.
// Il corpo è quello delle comparse (attori.js): qui si aggiungono gambe che fanno passi veri, mani in tasca, telefono, fischio e lo scambio di mano in mano,
// correggendo le ossa un istante prima che vengano scritte. Nessun file altrui cambia.
import { SUOLA_SCI } from './scarponi.js' // senza sci attori.js abbassa il corpo dello spessore dell'attacco
import * as THREE from 'three'
import { INDICE } from './persone-corpo.js'
import { morbida } from './fumata.js'
import { bustina, monetine, telefono } from './canna.js'

// ───────── chi sono
export const VENDITORI = [
  // Vengono tutti e due dal Congo: sono gli amici di Fabio, avranno un capitolo loro. Nomi veri e storia li dirà lui; qui solo i soprannomi. Persone, mai macchiette: niente accenti né battute sull'origine
  { // sessantuno anni, da trenta inverni sistema gli sci degli altri: parla piano, guarda il tempo, non ha mai fretta
    id: 'larice', nome: 'Larice', eta: 61, prezzo: 18, nervi: 0.25, fischia: 0.9, abitudini: { telefono: { peso: 0.7, da: 4, a: 8, gesto: 'telefono', cosa: 'telefono' }, appoggia: { peso: 3, da: 8, a: 18, gesto: 'fianchi' }, orologio: { peso: 1.8, da: 2, a: 3.4, gesto: 'orologio' }, saltella: null },
    veste: { sopra: 'maglione', disegno: 'quadri', robusto: 0.12, spalle: 0.2, petto: 0.2 }, tinta: '#cfe0b0', statura: 0.995, base: 'tu', pelle: [0.2, 0.152, 0.128], capelli: '#8f8a84', iride: '#33211a', rughe: 0.95, liscia: 0.7, forma: { largo: -0.02, mascella: 0.03, naso: 0.001, narici: 0.005, labbra: 0.005, borse: 0.002, cala: 0.002, guance: -0.004 }, baffi: { colore: '#b7b1a6', lunga: 0.015 }, barba: { colore: '#b7b1a6', lunga: 0.003, fitta: 0.5 },
    addosso: [['testa', { cappello: 'marinaio', base: '#5c4a32', secondo: '#8d7a55', terzo: '#8d7a55' }]], abito: { giacca: '#4d5b3a', spalle: '#3a4230', pantaloni: '#3b352c', filo: '#b59a5c' }, voce: { tono: 0.74, ritmo: 0.9, timbro: 3 } },
  { // quarantasei anni, da venti fa le stagioni nelle cucine: svelta, precisa, vende come se presentasse un premio, e alla prima divisa sparisce
    id: 'mirte', nome: 'Turbo', eta: 46, prezzo: 16, nervi: 0.85, fischia: 0.55, abitudini: { saltella: { peso: 3, da: 2.5, a: 5.5, gesto: 'tasche', molla: 1 }, telefono: { peso: 4.4, da: 6, a: 16, gesto: 'telefono', cosa: 'telefono' }, appoggia: { peso: 0.6, da: 5, a: 9, gesto: 'fianchi' }, gratta: null },
    donna: true, liscia: 1, trucco: '#4a1f27', pelo: { chioma: 'corti', seme: 2 }, veste: { sopra: 'piumino', petto: 0.35, robusto: -0.15, spalle: -0.1 }, tinta: '#ffc9a3', statura: 0.965, base: 'maestro', pelle: [0.235, 0.178, 0.15], capelli: '#17110e', iride: '#38251b', rughe: 0.72, forma: { largo: -0.03, mascella: -0.05, mento: -0.001, naso: 0, narici: 0.004, guance: -0.002, labbra: 0.005, occhi: 0.05, borse: 0.0018, cala: 0.0014 },
    addosso: [['testa', { cappello: 'morbido', base: '#c2452f', secondo: '#f0e2c8', terzo: '#f0e2c8' }]], abito: { giacca: '#2f6f86', spalle: '#24323d', pantaloni: '#2a2b33', filo: '#e8c06a' }, voce: { tono: 1.08, ritmo: 1.16, timbro: 1 } },
]

// ───────── che cosa dicono
/** Le chiamate da lontano, i saluti, le mezze frasi. */
export const VOCI = {
  larice: {
    chiama: ['Ehi. Due minuti, quando hai finito di correre.', 'Bella neve oggi, vero? Vieni, che ti dico una cosa.', 'Psst. Tu, con gli sci. Sì, proprio tu.'], ritorna: ['Ti riconosco dal passo. Vieni.', 'Rieccoti. Il solito angolo, la solita aria.'],
    nasconde: ['Zitto un momento.', 'Bel panorama, eh?'], via: ['Vado a vedere se mi sono rimasti gli sci.', 'Riprendiamo un’altra volta.'], scappa: ['Le ginocchia, accidenti, le ginocchia!'], minori: ['Qui ci sono dei ragazzini. Non se ne parla.', 'No. Con i bambini qui intorno io chiudo.'], stufo: ['Dopo. Ho detto dopo.', 'Fatti un’altra pista, poi ne riparliamo.'], vedi: ['Occhio. Ti stanno guardando.'] },
  mirte: {
    chiama: ['Ciao! Hai la faccia di uno che ha finito il caffè.', 'Tu! Offerta del minuto, e il minuto è già cominciato.', 'Ehi, casco lucido! Da questa parte.'], ritorna: ['Il mio cliente preferito. Non dirlo agli altri clienti preferiti.', 'Lo sapevo che tornavi, avevo già scommesso.'],
    nasconde: ['Io non ti conosco, tu non mi conosci.', 'Parliamo di funghi. Mi piacciono i funghi.'], via: ['Devo proprio andare a girare una zuppa.', 'Pausa! Vado in pausa!'], scappa: ['Ciao ciao ciao ciao!'], minori: ['Ci sono dei bambini. Chiuso, sul serio.', 'Con i piccoli intorno niente. Regola numero uno.'], stufo: ['Sto facendo finta di non vederti.', 'Torna quando hai un’idea nuova.'], vedi: ['Alle tue spalle. Non girarti. Ti sei girato.'] },
}
/** x: { v: Venditore, monete, canne, vendi(), contratta() } */
const chiede = (dopo) => ({ scelte: [['no', 'No, grazie', 'no'], ['si', (x) => `Prendo · ${x.v.prezzo} monete`, 'prende'], ['parla', 'Mi fai un prezzo?', 'tratta', (x) => x.v.giri < 3]], muto: 'muto', t: 14, dopo })
const FINE = {
  larice: [
    '#prende', { se: (x) => x.perche === 'soldi', va: 'soldi' }, { se: (x) => x.perche === 'pieno', va: 'pieno' }, { se: (x) => x.perche === 'finita', va: 'finita' },
    ['v', 'Va bene. Tu mi dai le monete con una mano, io ti passo la bustina con l’altra. Come due che si scambiano i guanti.', { p: 'due' }], { fa: 'scambio', pausa: 5.4 }, { se: (x) => !x.fatto, va: 'fine' },
    ['v', (x) => x.v.m.comprate > 1 ? 'Ecco fatto. Ormai non ti spiego più niente: lontano dalle piste affollate, lontano dai bambini, e gli sci vanno piano.' : 'Mettila nello zaino, non in tasca. E quando la accendi cercati un posto tranquillo: niente gente, niente ragazzini, niente divise.', { u: 'sornione' }], ['v', 'E scia largo, dopo. La montagna ti sembrerà più simpatica, ma gli alberi restano di legno.', { u: 'felice' }], '>fine',
    '#tratta', { fa: 'contratta' }, { se: (x) => x.esito === 'caccia', va: 'caccia' }, { se: (x) => x.esito === 'fermo', va: 'fermo' }, ['v', (x) => x.v.giri > 1 ? `E va bene, ${x.v.prezzo}. Ma adesso basta, che mi fai piangere il portafoglio.` : `Mi ricordi me a vent’anni: faccia tosta e tasche vuote. Facciamo ${x.v.prezzo}.`, { u: 'sornione' }], chiede(), '#fermo', ['v', (x) => `Sai quanti gradini ho fatto per portarla fin qui, con questo ginocchio? Il prezzo è ${x.v.prezzo}. Le discussioni sono gratis, ma non lo abbassano.`, { g: 'spalle' }], chiede(),
    '#caccia', ['v', 'No, guarda. Io ho pazienza, ma tu la stai consumando tutta. Vai a fare una pista, che è meglio per tutti e due.', { u: 'seccato', g: 'accusa' }], '>fine', '#no', { fa: 'rifiuta' }, ['v', (x) => x.v.m.no > 1 ? 'Anche oggi no. Va bene. Però allora fermati a guardare il panorama più in là, che qui sembriamo due che aspettano l’autobus.' : 'E fai bene, l’aria di quassù è già forte da sola. Se cambi idea io sono qui, o qui vicino, o da un’altra parte.', { u: 'felice' }], '>fine', '#muto', { fa: 'rifiuta' }, ['v', 'Sei rimasto di sale. Capita. Ripassa quando hai deciso se parlare.', { u: 'sornione' }], '>fine',
    '#soldi', ['v', (x) => `Ne hai ${x.monete}, ne servono ${x.v.prezzo}. A credito ho lavorato una volta, nell’ottantanove. Sto ancora aspettando.`, { g: 'spalle' }], '>fine', '#pieno', ['v', 'Ne hai già abbastanza nello zaino. Non faccio scorte invernali: finisci quelle, poi torni.', { u: 'serio' }], '>fine', '#finita', ['v', 'Finita. Oggi c’era gente. Torna più tardi, che qualcosa si trova.', { g: 'spalle' }], '>fine'],
  mirte: [
    '#prende', { se: (x) => x.perche === 'soldi', va: 'soldi' }, { se: (x) => x.perche === 'pieno', va: 'pieno' }, { se: (x) => x.perche === 'finita', va: 'finita' },
    ['v', 'Venduto! Mano sinistra le monete, mano destra la bustina, faccia da niente. Provata cento volte allo specchio.', { p: 'due', u: 'felice' }], { fa: 'scambio', pausa: 5.4 }, { se: (x) => !x.fatto, va: 'fine' },
    ['v', (x) => x.v.m.comprate > 1 ? 'Perfetto, siamo una squadra. Sai già tutto: zaino, posto tranquillo, piedi leggeri.' : 'Zaino, subito. Poi istruzioni per l’uso, le dico una volta sola: ti metti in un angolo senza nessuno, senza bambini e senza cappelli con la visiera, e te la prendi comoda.', { u: 'felice' }], ['v', 'Se una marmotta ti saluta, salutala. È educazione.', { u: 'sornione' }], '>fine',
    '#tratta', { fa: 'contratta' }, { se: (x) => x.esito === 'caccia', va: 'caccia' }, { se: (x) => x.esito === 'fermo', va: 'fermo' }, ['v', (x) => x.v.giri > 1 ? `${x.v.prezzo}! Ultimo prezzo, ultimissimo, sotto questo c’è solo la neve.` : `Va bene, promozione di metà discesa: ${x.v.prezzo}. Ma l’hai voluta tu, io ero già a posto.`, { u: 'felice' }], chiede(), '#fermo', ['v', (x) => `Ho fatto il conto a mente: di meno ci rimetto i calzini. Restano ${x.v.prezzo} monete, e ti regalo il sorriso.`, { g: 'spalle' }], chiede(),
    '#caccia', ['v', 'Basta, basta! Sei peggio dello chef quando manca il burro. Aria, sciò, ci vediamo in un’altra stagione.', { u: 'arrabbiato', g: 'accusa' }], '>fine', '#no', { fa: 'rifiuta' }, ['v', (x) => x.v.m.no > 1 ? 'Di nuovo no? Allora vieni solo per la conversazione. Lo capisco, sono bravissima.' : 'Nessun problema! Un no detto bene vale quasi quanto un sì. Quasi.', { u: 'felice' }], '>fine', '#muto', { fa: 'rifiuta' }, ['v', 'Pronto? C’è qualcuno lì dentro? Va bene, prendo il silenzio come un “ci penso”.', { u: 'sornione' }], '>fine',
    '#soldi', ['v', (x) => `Hai ${x.monete} monete, ne servono ${x.v.prezzo}. Non prendo buoni pasto, li ho già provati.`, { g: 'spalle' }], '>fine', '#pieno', ['v', 'Alt! Lo zaino è già rifornito. Non sei un magazzino, sei uno sciatore.', { u: 'serio' }], '>fine', '#finita', ['v', 'Esaurito! Succede ai prodotti di successo. Riprova tra un po’.', { g: 'spalle' }], '>fine'],
}
const APRE = {
  larice: [
    [['v', 'Piano, piano, che la neve non scappa. Quassù mi chiamano Larice: sto fermo d’inverno e d’autunno perdo i pezzi.', { u: 'felice' }], ['v', 'Vengo dal Congo. Dovevo vedere la neve una settimana, e sono trent’anni che faccio le lamine agli sci degli altri. Adesso sistemo l’umore. Ho dell’erba buona, già pronta, una alla volta.', {}], ['v', (x) => `Sono ${x.v.prezzo} monete. Solo gente grande, solo gente tranquilla. Tu mi sembri almeno una delle due.`, { u: 'sornione' }]],
    [['v', 'Guarda là in fondo: quando la cima si mette il cappello, entro sera cambia. Io e il ginocchio sinistro non sbagliamo mai.', {}], ['v', (x) => `Ma tu non sei venuto per il tempo. Una è pronta, ${x.v.prezzo} monete, e il meteo te lo regalo.`, { u: 'sornione' }]] ],
  mirte: [
    [['v', 'Ciao! Mi chiamano Turbo. Di mattina lavo pentole, di pomeriggio lavo pentole, e nel mezzo ci sei tu, che sei fortunato.', { u: 'felice' }], ['v', 'Allora: un solo articolo in catalogo. Erba, già arrotolata, fatta con precisione. Vengo dal Congo, da venti stagioni sto in queste cucine, e non ho mai bruciato una pentola.', { u: 'sornione' }], ['v', (x) => `${x.v.prezzo} monete, e sbrighiamoci, che la mia pausa finisce e i cappelli con la visiera cominciano.`, {}]],
    [['v', 'Domanda a sorpresa: preferisci stare in coda alla seggiovia, o vedere una nuvola che ti strizza l’occhio?', { u: 'sornione' }], ['v', (x) => `Era facile. ${x.v.prezzo} monete e la nuvola ce la metto io. Quasi.`, { u: 'felice' }]] ],
}
const TORNA = {
  larice: [[['v', 'Ah, sei tu. Le ginocchia tengono? Le mie no, grazie di non averlo chiesto.', { u: 'felice' }], ['v', (x) => x.v.m.scorta > 1 ? `Il solito? Oggi fanno ${x.v.prezzo}.` : `Sei fortunato: è l’ultima. ${x.v.prezzo} monete, l’ultima costa sempre un po’ di più.`, {}]], [['v', 'Com’era, l’altra? No, non dirmelo. Me lo dice la faccia.', { u: 'sornione' }], ['v', (x) => `Ne ho una pronta. ${x.v.prezzo} monete, e questa volta mandami una cartolina dalla nuvola.`, {}]], [['v', (x) => x.v.m.guai ? 'L’altra volta ci hanno quasi bevuto il caffè insieme, quei due in divisa. Oggi facciamo più attenzione, d’accordo?' : 'Sai che ti avevo scambiato per un maestro? Poi hai frenato.', { u: 'sornione' }], ['v', (x) => `Allora. ${x.v.prezzo} monete.`, {}]]],
  mirte: [[['v', 'Eccolo! Applausi! Il cliente del mese, su un totale di quattro.', { u: 'felice', g: 'applaude' }], ['v', (x) => x.v.m.scorta > 1 ? `Stesso articolo, stessa qualità, ${x.v.prezzo} monete. Ho anche migliorato il sorriso.` : `Attenzione, ultimo pezzo! ${x.v.prezzo} monete. Dopo di questo vendo solo consigli.`, {}]], [['v', 'Allora? Hai visto qualcosa di bello? Una volta uno ha visto una mucca volare e le ha chiesto un passaggio.', { u: 'sornione' }], ['v', (x) => `Ne vuoi un’altra? ${x.v.prezzo} monete, passaggio escluso.`, { u: 'felice' }]], [['v', (x) => x.v.m.guai ? 'Se arrivano i carabinieri, io conto fino a tre e al due non ci sono più. Te lo dico per correttezza.' : 'Oggi in cucina canederli per duecento. Se mi vedi tonda, è empatia.', {}], ['v', (x) => `Torniamo a noi: ${x.v.prezzo} monete.`, { u: 'felice' }]]],
}
/** Il copione di questa volta: mai la stessa apertura due volte di fila. */
export function copione(v, caso = Math.random) { const id = v.chi.id, L = v.m.visto <= 1 ? [APRE[id][0]] : v.m.comprate ? TORNA[id] : [...APRE[id].slice(1), TORNA[id][2]]; let k = caso() * L.length | 0; if (L.length > 1 && L[k] === v.ultimaApertura) k = (k + 1) % L.length; v.ultimaApertura = L[k]; return [...L[k], chiede(), ...FINE[id]] }
export const frase = (id, che, caso = Math.random) => { const L = VOCI[id]?.[che]; return L ? L[caso() * L.length | 0] : null }

// ───────── il corpo
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), W = V(), U = V(), Q0 = new THREE.Quaternion(), MB = new THREE.Matrix4(), ax = V(), ay = V(), az = V()
const limita = (x, a, b) => Math.min(b, Math.max(a, x))
/** Dove vanno le mani, nello spazio della persona (+x la sua sinistra, +z avanti). s: 1 sinistra, −1 destra. Torna { p mano, d dita, n palmo, dita, pollice, g gomito }. */
const GESTI_MANI = {
  tasche: (A, s) => ({ p: [A.b[0] + 0.185 * s, A.b[1] + 0.075, A.b[2] + 0.075], d: [-0.42 * s, -0.8, 0.4], n: [-0.8 * s, 0.3, -0.35], dita: 0.18, pollice: 0.1, g: [0.75 * s, -0.25, -0.75] }),
  telefono: (A, s, t) => s > 0 ? GESTI_MANI.tasche(A, s) : ({ p: [A.c[0] - 0.075, A.c[1] - 0.29 + 0.006 * Math.sin(t * 1.1), A.c[2] + 0.29], d: [0.5, 0.72, 0.42], n: [0.45, 0.25, -0.86], dita: 0.42, pollice: 0.25 + 0.3 * Math.max(0, Math.sin(t * 5.3) * Math.sin(t * 0.9)), g: [-0.6, -1, -0.2] }),
  soffiaMani: (A, s, t) => ({ p: [A.l[0] + 0.052 * s, A.l[1] - 0.085 + 0.004 * Math.sin(t * 15), A.l[2] + 0.085], d: [-0.28 * s, 0.9, -0.12], n: [-0.85 * s, 0, -0.5], dita: 0.5, pollice: 0.35, g: [0.6 * s, -1, 0.1] }),
  fischio: (A, s) => s > 0 ? null : ({ p: [A.l[0] - 0.088, A.l[1] - 0.055, A.l[2] + 0.062], d: [0.72, 0.42, -0.42], n: [0.3, -0.1, -0.9], dita: 0.75, pollice: 0.2, indice: 0.12, g: [-0.9, -0.7, 0.2] }),
  cenno: (A, s, t) => s > 0 ? null : ({ p: [A.c[0] - 0.24, A.c[1] - 0.2, A.c[2] + 0.36], d: [0.15, 0.55, 0.8], n: [0.1, 0.8, -0.6], dita: 0.12 + 0.68 * (0.5 + 0.5 * Math.sin(t * 9.5)), pollice: 0.2, g: [-0.6, -1, -0.2] }),
  tascaDentro: (A, s) => s < 0 ? null : ({ p: [A.c[0] - 0.02, A.c[1] - 0.27, A.c[2] + 0.115], d: [-0.85, -0.2, 0.05], n: [0, 0.1, -1], dita: 0.35, pollice: 0.2, g: [0.95, -0.6, 0.2] }),
}

/** Il corpo di un venditore: si aggancia a un Attore pronto. */
export class CorpoVenditore {
  constructor(attore, comparsa, mondo) {
    this.a = attore; this.C = comparsa; this.mondo = mondo; this.t = attore.t; this.piedi = [1, -1].map((s) => ({ s, x: null, z: 0, r: 0, u: 1 })); this.mani = [1, -1].map((s) => ({ s, k: 0, p: null, d: V(0, -1, 0), n: V(0, 0, 1), g: V(s, -1, -0.3), dita: 0.3, pollice: 0.2, indice: null }))
    this.gesto = 'tasche'; this.punta = [null, null]; this.v = 0; this.molla = 0; this.sceso = 0; this.cose = { telefono: telefono(), bustina: bustina(), monete: monetine() }; for (const g of Object.values(this.cose)) { g.visible = false; attore.corpo.g.add(g) } this.tiene = { telefono: 0, bustina: 0, monete: 0 }
    // sta dritto anche sul pendio: per il suo corpo la neve è piana, i piedi invece cercano quella vera (ritocca)
    const passo = attore.passo, su = V(0, 1, 0), piano = Object.create(mondo, { normale: { value: () => su } }); if (passo) attore.passo = (dt, C, m, tu, camera) => passo.call(attore, dt, C, piano, tu, camera)
    const P = attore.corpo.P, scrivi = P.scrivi.bind(P); P.scrivi = (riga) => { this.ritocca(P); scrivi(riga) }; this.sciolto = () => { P.scrivi = scrivi; if (passo) delete attore.passo; for (const g of Object.values(this.cose)) g.removeFromParent() }
  }
  /** Prima della comparsa: dt e quanto sta camminando. */
  passo(dt, { gesto = null, v = 0, molla = 0 } = {}) { this.dt = dt; this.t += dt; this.gesto = gesto; this.v += (v - this.v) * (1 - Math.exp(-dt * 6)); this.molla += (molla - this.molla) * (1 - Math.exp(-dt * 4)); for (const q of this.piedi) if (q.u < 1) q.u = Math.min(1, q.u + dt / q.dura); this.decidi(dt) }
  /** I piedi restano dove sono sulla neve finché il corpo non se ne va: allora un passo, uno per volta. */
  decidi() {
    const { C, piedi } = this, f = [Math.sin(C.rotta), -Math.cos(C.rotta)], l = [-Math.cos(C.rotta), -Math.sin(C.rotta)], vx = (C.x - (this.px ?? C.x)) / Math.max(this.dt, 1e-3), vz = (C.z - (this.pz ?? C.z)) / Math.max(this.dt, 1e-3); this.px = C.x; this.pz = C.z; const vv = Math.hypot(vx, vz) > 8 ? 0 : Math.hypot(vx, vz)
    const casa = (q) => [C.x + l[0] * 0.115 * q.s + f[0] * 0.01, C.z + l[1] * 0.115 * q.s + f[1] * 0.01]; let peggio = null, w = 0
    for (const q of piedi) { const [x, z] = casa(q); if (q.x === null || Math.hypot(q.x - x, q.z - z) > 1.4) { q.x = x; q.z = z; q.r = C.rotta; q.u = 1; q.qx = x; q.qz = z; continue } const giro = Math.abs(Math.atan2(Math.sin(C.rotta - q.r), Math.cos(C.rotta - q.r))), e = Math.hypot(q.x - x, q.z - z) / (0.13 + 0.10 * vv) + giro / 0.55; q.casa = [x, z]; if (q.u >= 1 && e > w) { w = e; peggio = q } }
    if (peggio && w > 1 && piedi.every((q) => q.u >= (vv > 2.4 ? 0.72 : 1))) { const q = peggio, [x, z] = q.casa; q.dura = limita(0.46 - 0.07 * vv, 0.19, 0.46); q.da = [q.x, q.z, q.r]; const avanti = q.dura + 0.5 * q.dura; q.a = [x + vx * avanti * 0.72, z + vz * avanti * 0.72, C.rotta + 0.06 * q.s * -1]; q.u = 0 }
    for (const q of piedi) if (q.u < 1 && q.da) { const u = morbida(q.u); q.x = q.da[0] + (q.a[0] - q.da[0]) * u; q.z = q.da[1] + (q.a[1] - q.da[1]) * u; q.r = q.da[2] + Math.atan2(Math.sin(q.a[2] - q.da[2]), Math.cos(q.a[2] - q.da[2])) * u; q.su = Math.sin(Math.PI * u) * (0.055 + 0.035 * Math.min(3, vv)) } else q.su = 0
  }
  /** Un colpetto alla neve con la punta del piede. */
  calcia() { const { C } = this, q = this.piedi[1]; if (q.x === null || this.piedi.some((p) => p.u < 1)) return; q.dura = 0.3; q.da = [q.x, q.z, q.r]; q.a = [q.x + Math.sin(C.rotta) * 0.17, q.z - Math.cos(C.rotta) * 0.17, q.r]; q.u = 0 }
  /** Quanto è basso il bacino: cammina, saltella dal freddo. */
  get giu() { return 0.012 + 0.018 * Math.min(1, this.v) + 0.012 * this.molla * (0.5 + 0.5 * Math.sin(this.t * 11)) }

  ritocca(P) {
    const g = this.a.corpo.g, I = INDICE, k = P.scala, s = this.a.s; g.updateWorldMatrix(true, false); this.P = P
    // ── le gambe: la caviglia va dove il piede è piantato, e lo scarpone con lei
    for (const [i, q] of this.piedi.entries()) {
      if (q.x === null) continue; const l = i ? 'R' : 'L', boot = s.piedi[i], fi = P.M[l].piede * 3, M = this.mondo
      // Il corpo è inclinato col pendio e sta a più di mille metri: il punto va portato nel suo spazio con la quota vera, altrimenti un grado sposta il piede di metri.
      // boot è nello spazio dello sciatore (−z avanti): la persona ha x e z rovesciate. In altezza conta quanto la neve sotto il piede sta sopra o sotto il piano del corpo, già sceso di suo.
      W.set(q.x, M.altezza(q.x, q.z) + (q.su ?? 0), q.z); g.worldToLocal(W); const dx = limita(W.x + boot.position.x, -0.75, 0.75), dz = limita(W.z + boot.position.z, -0.75, 0.75), alza = limita(W.y - (this.C.sci === false ? SUOLA_SCI : 0), -0.25, 0.4), punta = q.u < 1 ? 9 * Math.sin(Math.PI * Math.min(1, q.u * 1.5)) * (q.u < 0.66 ? 1 : 0) : 0
      P.due(P.M[l].coscia, P.M[l].stinco, P.M[l].piede, P.P[fi] + dx / k, P.P[fi + 1] + alza / k, P.P[fi + 2] + dz / k, 0.12 * q.s, 0.1, 1); boot.position.x -= dx; boot.position.z -= dz; boot.position.y += alza; const giro = Math.atan2(Math.sin(q.r - this.C.rotta), Math.cos(q.r - this.C.rotta)); boot.rotateY(-giro); if (punta) boot.rotateX(-punta * Math.PI / 180)
    }
    // ── le mani
    const A = this.punti ??= { b: [0, 0, 0], c: [0, 0, 0], l: [0, 0, 0] }, prendi = (o, i) => { for (let j = 0; j < 3; j++) o[j] = P.P[i * 3 + j] }; prendi(A.b, I.Pelvis); prendi(A.c, I.Neck); prendi(A.l, I.Labbro); const dt = this.dt ?? 0.016, ke = 1 - Math.exp(-dt * 6.5)
    for (const [i, m] of this.mani.entries()) {
      const l = i ? 'R' : 'L', f = GESTI_MANI[this.gesto], G = f?.(A, m.s, this.t, this), h = P.M[l].mano * 3; m.k += ((G ? 1 : 0) - m.k) * (1 - Math.exp(-dt * 5)); if (m.k < 0.004 && !(this.punta[i]?.k > 0)) { m.p = null; continue } /* anche una mano senza gesto va dove deve: è quella che prende le monete */
      if (!m.p) m.p = V(P.P[h], P.P[h + 1], P.P[h + 2]); if (G) { m.p.lerp(W.set(...G.p), ke); m.d.lerp(W.set(...G.d).normalize(), ke); m.n.lerp(W.set(...G.n).normalize(), ke); m.g.lerp(W.set(...G.g), ke); m.dita += (G.dita - m.dita) * ke; m.pollice += (G.pollice - m.pollice) * ke; m.indice = G.indice ?? null }
      let px = m.p.x, py = m.p.y, pz = m.p.z, w = m.k; const T = this.punta[i]; U.copy(m.d); az.copy(m.n); let dita = m.dita, pollice = m.pollice; ax.copy(m.g)
      if (T && T.k > 0) { // un punto del mondo da toccare: il palmo ci arriva preciso
        W.copy(T.p); g.worldToLocal(W).divideScalar(k); ay.set(...T.d).normalize(); U.lerp(ay, T.k).normalize(); az.lerp(ay.set(...T.n).normalize(), T.k).normalize(); px += (W.x - U.x * 0.082 - az.x * 0.03 - px) * T.k; py += (W.y - U.y * 0.082 - az.y * 0.03 - py) * T.k; pz += (W.z - U.z * 0.082 - az.z * 0.03 - pz) * T.k; w = Math.max(w, T.k); dita += (T.dita - dita) * T.k; pollice += (0.3 - pollice) * T.k; ax.lerp(ay.set(0.5 * m.s, -1, -0.3), T.k)
      }
      P.mano(l, px, py, pz, ax.x, ax.y, ax.z, w); P.palmo(l, U.x, U.y, U.z, az.x, az.y, az.z, w); this.a.corpo.torci(l); P.dita(l, dita, pollice, 0); if (m.indice !== null) for (const e of P.M[l].f) if (e.k === 1) { const v = m.indice * 60 * Math.PI / 360, z = Math.sin(v); P.q[e.i * 4] = e.asse[0] * z; P.q[e.i * 4 + 1] = e.asse[1] * z; P.q[e.i * 4 + 2] = e.asse[2] * z; P.q[e.i * 4 + 3] = Math.cos(v) }
    }
    P.avanti(); const c = this.cose, T = this.tiene; this.appendi(P, 'R', c.telefono, T.telefono, 0.085, 0.022); this.appendi(P, 'L', c.bustina, T.bustina, 0.105, 0.03, true); this.appendi(P, 'R', c.monete, T.monete, 0.08, 0.026)
  }
  /** Una cosa nel palmo: lungo le dita e fuori dal palmo, in metri. */
  appendi(P, l, o, si, lungo, fuori, ritta = false) {
    o.visible = !!si; if (!si) return; const h = P.M[l].mano, { d, n } = P.M[l], q = Q0.set(P.R[h * 4], P.R[h * 4 + 1], P.R[h * 4 + 2], P.R[h * 4 + 3]); ay.set(...d).applyQuaternion(q); ax.set(...n).applyQuaternion(q); ax.addScaledVector(ay, -ax.dot(ay)).normalize(); az.crossVectors(ax, ay); o.position.set(P.P[h * 3], P.P[h * 3 + 1], P.P[h * 3 + 2]).addScaledVector(ay, lungo).addScaledVector(ax, fuori).multiplyScalar(P.scala)
    o.quaternion.setFromRotationMatrix(MB.makeBasis(ax, ay, az)); if (ritta) o.rotateZ(0.1); o.rotateY(l === 'R' && o === this.cose.telefono ? Math.PI : 0)
  }
  /** Il centro del palmo, nel mondo: chi compra ci porta la mano. i: 0 sinistra, 1 destra. */
  palmo(i, v = V()) { const P = this.P; if (!P) return null; const l = i ? 'R' : 'L', h = P.M[l].mano, { d, n } = P.M[l], q = Q0.set(P.R[h * 4], P.R[h * 4 + 1], P.R[h * 4 + 2], P.R[h * 4 + 3]); v.set(P.P[h * 3], P.P[h * 3 + 1], P.P[h * 3 + 2]).addScaledVector(ay.set(...d).applyQuaternion(q), 0.082).addScaledVector(ax.set(...n).applyQuaternion(q), 0.03).multiplyScalar(P.scala); return this.a.corpo.g.localToWorld(v) }
  labbra(v = V()) { const P = this.P; return P ? this.a.corpo.g.localToWorld(v.set(P.P[INDICE.Labbro * 3], P.P[INDICE.Labbro * 3 + 1], P.P[INDICE.Labbro * 3 + 2]).multiplyScalar(P.scala)) : null }
}
