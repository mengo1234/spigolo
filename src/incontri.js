// Chi ti capita davanti: uno che si è perso, uno che ti fa i complimenti (o ti prende in giro), uno piantato in mezzo alla pista, uno che hai
// urtato e te lo dice. Uno per volta, e mai due di fila: la montagna è viva, non insistente. Le persone si ricordano di te in io.trama.gente.
import { PASSANTI } from './personaggi.js'
import { Comparsa, posto, lungo } from './comparse.js'

/** Ogni quanto: prima volta, dopo un incontro vero, dopo uno ignorato (e quanto si allunga se continui a ignorarli). In secondi. */
export const PAUSE = { prima: [40, 70], dopo: [130, 210], ignorato: [80, 120], insiste: 1.6, massimo: 420 }
const una = (l) => (x) => l[Math.floor(x.caso * 997) % l.length], km = (x) => Math.round(x.tu.kmh), gradi = (x) => Math.round(x.tu.spigolo)

// ───────── Cosa può succedere. `quando` decide se ha senso adesso; `peso` quanto è frequente; posa: come lo trovi.
export const TIPI = {
  consiglio: { peso: 3, gesto: 'saluta', quando: (x) => x.tu.curve > 6 && x.tu.spigolo < 24, copione: [
    ['p', una(['Ti ho visto scendere. Posso dirti una cosa?', 'Scusa, sono maestro anche in ferie. Posso?']), { g: 'saluta' }], { scelte: [['no', 'No, grazie', 'no'], ['si', 'Dimmi', 'si']], muto: 'no' },
    '#si', ['p', (x) => `Inclini di ${gradi(x)} gradi. Con dieci in più gli sci curvano da soli.`, { g: 'spiega' }], ['p', una(['Ginocchia verso la montagna, spalle verso valle. Provaci!', 'Aspetta il binario. Quando lo senti, non toccare niente.']), { g: 'indica', u: 'felice' }], { fa: 'bene', n: 1, esito: 'consiglio' }, '>fine',
    '#no', ['p', 'Giusto. In ferie bisogna riposare.', { g: 'spalle', u: 'sornione' }] ] },
  complimento: { peso: 2, gesto: 'applaude', quando: (x) => x.tu.curve > 6 && x.tu.spigolo >= 32 && x.tu.daCaduta > 60, copione: [
    ['p', (x) => `${gradi(x)} gradi di lamina! Dove hai imparato?`, { g: 'applaude', u: 'felice' }], { scelte: [['ride', 'Al telefono', 'telefono'], ['calma', 'Tanta neve', 'neve']], muto: 'neve' },
    '#telefono', ['p', 'Al… telefono? Mio figlio ci guarda i gattini.', { g: 'gratta', u: 'stupito' }], { fa: 'bene', n: 1, esito: 'risata' }, '>fine', '#neve', ['p', 'Si vede. Hai due binari al posto degli sci.', { g: 'annuisce', u: 'felice' }], { fa: 'bene', n: 1, esito: 'complimento' } ] },
  sfotto: { peso: 2, gesto: 'ride', quando: (x) => x.tu.cadute > 0 && x.tu.daCaduta < 100, copione: [
    ['p', (x) => (x.tu.cadute > 2 ? `Sono ${x.tu.cadute}, oggi. Fai la collezione?` : 'Bella caduta! Avevi anche preparato la musica?'), { g: 'ride', u: 'felice' }], { scelte: [['pugno', 'Provaci tu', 'provaci'], ['ride', 'Otto e mezzo', 'ride']], muto: 'ride' },
    '#ride', ['p', 'Nove, dai. Hai perso mezzo punto col berretto.', { g: 'applaude', u: 'felice' }], { fa: 'bene', n: 1, esito: 'risata' }, '>fine', '#provaci', ['p', 'Io? Io cado solo da fermo. È una specialità.', { g: 'petto', u: 'sornione' }], { fa: 'bene', n: 0, esito: 'battuta' } ] },
  veloce: { peso: 2, gesto: 'calma', quando: (x) => x.tu.kmh > 52, copione: [
    ['p', (x) => `Ehi! Facevi i ${km(x)}! Qui c’è gente che impara!`, { g: 'calma', u: 'seccato' }], { scelte: [['pugno', 'E allora?', 'allora'], ['scusa', 'Scusa', 'scusa']], muto: 'scusa' },
    '#scusa', ['p', una(['Va bene. E lascia spazio quando superi: non ha gli occhi dietro nessuno.', 'Apprezzo. Chi sta sotto ha sempre la precedenza.']), { g: 'spiega' }], { fa: 'bene', n: 1, esito: 'scuse' }, '>fine', '#allora', { fa: 'lite', r: 1 }, '>fine' ] },
  smarrito: { peso: 3, gesto: 'cartina', cosa: 'cartina', copione: [
    ['p', una(['Scusa, sei di qui? Io non sono più di nessun posto.', 'La cartina dice che sono in un lago.']), { g: 'cartina', u: 'preoccupato' }], { scelte: [['no', 'Non so', 'boh'], ['mappa', (x) => x.cima, 'indica']], muto: 'boh' },
    '#indica', ['p', 'Di là? Dall’altra parte! La tenevo al contrario.', { g: 'testa', u: 'felice' }], { fa: 'bene', n: 1, monete: 5, esito: 'aiutato' }, ['p', 'Tieni, per un caffè. E grazie!', { g: 'saluta', u: 'felice' }], '>fine', '#boh', ['p', 'Siamo in due. Fa quasi compagnia.', { g: 'spalle', u: 'sornione' }], { fa: 'bene', n: 0, esito: 'niente' } ] },
  ferito: { peso: 2, posa: 'seduto', gesto: 'aiuto', copione: [
    ['p', una(['Ahi. Non è rotto. Credo. Mi aiuti a tirarmi su?', 'Lo sci è andato a sinistra. Io no.']), { g: 'aiuto', u: 'triste' }], { scelte: [['via', 'Ho fretta', 'via'], ['aiuto', 'Ti aiuto', 'aiuto']], muto: 'via' },
    '#aiuto', { fa: 'alza' }, ['p', 'Oplà. Grazie. Tu ti fermi, gli altri mi schivavano.', { g: 'abbraccia', u: 'felice' }], ['p', 'Regola della pista: chi vede uno a terra si ferma. Sempre.', { g: 'dito' }], { fa: 'bene', n: 2, monete: 10, esito: 'aiutato' }, '>fine',
    '#via', ['p', 'Certo. Vai. Io resto qui a fare la bandierina.', { g: 'nega', u: 'arrabbiato' }], { fa: 'male', n: 1, esito: 'lasciato', perche: 'lasciato' } ] },
  tavola: { peso: 2, posa: 'seduto', centro: true, gesto: 'saluta', copione: [
    ['p', una(['Tranquillo, c’è posto. Un metro di qua, uno di là.', 'Sto aspettando gli altri. Da stamattina.']), { g: 'spalle', u: 'sornione' }], { scelte: [['pugno', 'Spostati!', 'sposta'], ['calma', 'È pericoloso', 'calma']], muto: 'calma' },
    '#calma', ['p', 'Dici? …Dietro il dosso non mi vede nessuno. Hai ragione.', { g: 'testa', u: 'stupito' }], { fa: 'alza' }, ['p', 'Mi fermo a bordo. Promesso.', { g: 'annuisce', u: 'felice' }], { fa: 'bene', n: 1, esito: 'spostato' }, '>fine', '#sposta', { fa: 'alza' }, { fa: 'lite', r: 1 }, '>fine' ] },
  ubriaco: { peso: 4, rifugio: true, gesto: 'beve', cosa: 'boccale', ubriaco: true, copione: [
    ['p', una(['Tu! Tu sei uguale a… a uno. Uno uguale a te.', 'La montagna gira. Diglielo tu di stare ferma.']), { g: 'beve', u: 'felice' }], { scelte: [['brinda', 'Alla neve!', 'brinda'], ['calma', 'Niente sci', 'calma']], muto: 'calma' },
    '#brinda', ['p', 'Alla neve! E a chi la… la… stende!', { g: 'beve', u: 'felice' }], { fa: 'bene', n: 1, esito: 'brindisi' }, '>fine', '#calma', ['p', 'Hai ragione. Scendo in cabina. La cabina non beve.', { g: 'annuisce', u: 'triste' }], { fa: 'bene', n: 1, monete: 5, esito: 'aiutato' } ] },
  tedesco: { peso: 2, gesto: 'annuisce', copione: [
    ['p', 'Servus! Schöner Tag, oder?', { g: 'saluta', u: 'felice', de: 'Servus! Schöner Tag, oder?' }], { scelte: [['calma', 'Italiano?', 'ita'], ['si', 'Ja, schön!', 'ja']], muto: 'ita' },
    '#ja', ['p', 'Super! Bella neve, bella gente, brutti guanti.', { g: 'ride', u: 'felice', de: 'Super! Schöner Schnee, schöne Leute, schreckliche Handschuhe.' }], { fa: 'bene', n: 1, esito: 'ja' }, '>fine', '#ita', ['p', 'Anche italiano, certo. Qui parliamo tutto, piano.', { g: 'spiega', u: 'felice' }], ['p', '«Kante» vuol dire spigolo. Adesso sai già metà del tedesco.', { g: 'dito', u: 'sornione' }], { fa: 'bene', n: 1, esito: 'parola' } ] },
  sfida: { peso: 2, gesto: 'pugno', quando: (x) => x.tu.curve > 4 && x.gara, copione: [
    ['p', una(['Fino al rifugio. Chi arriva dopo paga.', 'Hai gli sci belli. Vediamo se sono anche veloci?']), { g: 'accusa', u: 'sornione' }], { scelte: [['no', 'Un’altra volta', 'no'], ['gara', 'Andiamo', 'si']], muto: 'no' }, '#si', { fa: 'gara' }, '>fine', '#no', ['p', 'Saggio. Ho il cioccolato nelle gambe, oggi.', { g: 'ride', u: 'felice' }], { fa: 'bene', n: 0, esito: 'rimandata' } ] },
  ricercato: { peso: 6, gesto: 'indica', quando: (x) => x.stelle > 0, copione: [['p', 'Ma tu… ti cercano i carabinieri! C’è pure la foto. Venuta male.', { g: 'indica', u: 'stupito' }], { scelte: [['segreto', 'Zitto', 'zitto'], ['ride', 'Non ero io', 'io']], muto: 'io' }, '#zitto', ['p', 'Io? Mai visto nessuno. Nemmeno me.', { g: 'calma', u: 'preoccupato' }], { fa: 'bene', n: 0, esito: 'zitto' }, '>fine', '#io', ['p', 'Certo. Era uno coi tuoi stessi sci.', { g: 'annuisce', u: 'sornione' }], { fa: 'bene', n: 0, esito: 'finto' }] },
}
/** Chi ti conosce già. */
const AMICO = [['p', una(['Guarda chi c’è! Quello che si ferma!', 'Ciao! Oggi le gambe funzionano, grazie a te.', 'Ti riconosco dalle curve. Meno male.']), { g: 'saluta', u: 'felice' }], { se: (x) => x.caso < 0.6, va: 'solo' }, ['p', 'Ho una barretta in più. Tieni.', { g: 'spiega', u: 'felice' }], { fa: 'bene', n: 0, monete: 8, esito: 'amico' }, '>fine', '#solo', { fa: 'bene', n: 0, esito: 'amico' }]
const RANCORE = [['p', (x) => ({ lasciato: 'Tu. Mi hai lasciato seduto nella neve.', urto: 'Tu. Ho ancora il livido a forma di te.' })[x.perche] ?? 'Tu. Di nuovo.', { g: 'accusa', u: 'arrabbiato' }], { fa: 'lite', r: 2 }, '>fine']

/** La lite. x.r è la rabbia: 0 = pace, 1 = voci alte, 2 = spintoni, 3 = neve e bastoni. Ogni risposta la fa salire o scendere. */
export const LITE = [
  '#giro', { se: (x) => x.r <= 0, va: 'pace' }, { se: (x) => x.r >= 3, va: 'mani' }, { se: (x) => x.r === 2, va: 'due' },
  ['p', una(['Ehi! Ma guardi dove vai?', 'Io ero FERMO. Fermo!', 'La pista è larga quaranta metri. Quaranta!']), { g: 'accusa', u: 'arrabbiato' }], '>scegli',
  '#due', { fa: 'spinge' }, ['p', una(['E non mi spingere! Cioè, spingo io!', 'Dillo ancora! Dillo più vicino!', 'Lo vuoi vedere il mio skipass? È VALIDO!']), { g: 'spinta', u: 'arrabbiato', p: 'due' }],
  '#scegli', { scelte: [['pugno', 'Levati!', 'sale'], ['scusa', 'Scusa', 'cala'], ['ride', 'Che volo!', 'ride']], muto: 'zitto', t: 9 },
  '#cala', { fa: 'rabbia', d: -1 }, { se: (x) => x.r <= 0, va: 'pace' }, ['p', una(['Scusa, dice. SCUSA. Va bene. Quasi.', 'Mh. Dillo guardandomi. Ho gli occhiali, si vede poco.']), { g: 'conserte', u: 'seccato' }], '>giro',
  '#ride', { fa: 'rabbia', d: 'sorte' }, { se: (x) => x.r <= 0, va: 'risata' }, ['p', 'Ti fa ridere? A ME non fa ridere!', { g: 'pugno', u: 'arrabbiato' }], '>giro',
  '#sale', { fa: 'rabbia', d: 1 }, ['p', una(['COSA hai detto?', 'Levati TU! Io ho pagato!']), { g: 'fianchi', u: 'arrabbiato' }], '>giro',
  '#zitto', ['p', 'Non parla. Fantastico. Uno che non parla.', { g: 'nega', u: 'seccato' }], { fa: 'rabbia', d: -1 }, '>giro',
  '#mani', { fa: 'bastoni', pausa: 0.7 }, ['p', 'Basta! Tienimi i bastoni!', { g: 'getta', u: 'arrabbiato', p: 'due' }], { fa: 'raccoglie', pausa: 1 }, { scelte: [['palla', 'Neve!', 'guerra'], ['calma', 'Calma', 'calma']], muto: 'presa', t: 7 },
  '#guerra', { fa: 'tiri', pausa: 1.6 }, { se: (x) => x.caduto === 'lui', va: 'giu' }, ['p', 'Ah! In piena fronte! Uno a zero!', { g: 'ride', u: 'felice' }], { fa: 'male', n: 1, esito: 'rissa', rissa: true, perche: 'urto' }, '>fine',
  '#giu', ['p', '…Ho la neve anche nei pensieri. Pari, va bene?', { g: 'calma', u: 'stupito' }], { fa: 'male', n: 1, esito: 'rissa', rissa: true, perche: 'urto' }, '>fine',
  '#presa', { fa: 'tira', pausa: 1.2 }, ['p', 'Ecco. Adesso siamo pari.', { g: 'petto', u: 'sornione' }], { fa: 'male', n: 1, esito: 'colpito', perche: 'urto' }, '>fine',
  '#calma', ['p', '…Hai ragione. Sto litigando con dei guanti a muffola.', { g: 'gratta', u: 'triste' }], { fa: 'bene', n: 1, esito: 'calmato' }, ['p', 'I bastoni li raccolgo io.', { g: 'raccoglie', u: 'sornione' }], '>fine',
  '#risata', ['p', 'Però… ho fatto due giri. In aria. Due!', { g: 'ride', u: 'felice' }], { fa: 'bene', n: 1, esito: 'risata' }, '>fine',
  '#pace', ['p', una(['Va bene, va bene. Succede. Buona neve.', 'Accettata. La prossima volta passa largo.']), { g: 'annuisce', u: 'felice' }], { fa: 'bene', n: 1, esito: 'pace' },
]

export class Incontri {
  constructor(H) { this.H = H; this.C = null; this.attesa = 60; this.ignorati = 0; this.fatti = []; this.nuovoGiro() }
  tra([a, b]) { return a + (b - a) * this.H.caso() }
  nuovoGiro() { this.smetti(); this.attesa = this.tra(PAUSE.prima); this.ignorati = 0 }
  smetti() { this.C = this.q = null; this.sentito = false }
  /** Cosa può leggere chi parla. */
  contesto(C, extra = {}) {
    const H = this.H, I = this, g = this.memoria(C.chi.id); let cima = 'Di là'
    for (const r of H.rifugi) if (Math.hypot(r.x - H.d.x, r.z - H.d.z) < 900) { cima = 'Al rifugio'; break }
    return { tu: H.tu, stelle: H.stelle, caso: H.caso(), cima, perche: g?.perche, r: 0, gara: !!this.pista(), tipo: 'incontro', C, ...extra,
      fa(che, q) {
        const d = H.d
        if (che === 'bene' || che === 'male') { I.ricorda(C.chi.id, che === 'bene' ? q.n : -q.n, q.perche ?? ''); this.esito = q.esito; if (q.monete) H.moneta(q.monete); if (q.rissa) H.manda('reato', { tipo: 'rissa', x: d.x, z: d.z, gravita: 1 }) }
        else if (che === 'lite') { this.r = q.r; this.poi = 'lite' }
        else if (che === 'gara') this.poi = 'gara'
        else if (che === 'alza') { C.fa = 'fermo'; C.sci = undefined }
        else if (che === 'rabbia') { this.r += q.d === 'sorte' ? (H.caso() < 0.5 ? -1 : 1) : q.d; C.senti({ rabbia: Math.max(0, this.r) / 3 }) }
        else if (che === 'spinge') { if (!this.spinto) { this.spinto = true; H.scena?.fx?.('spinta'); H.suona('tonfo') } }
        else if (che === 'bastoni') { C.bastoni = 'terra'; C.fai('getta', 0.9); H.suona('bastoni') }
        else if (che === 'raccoglie') C.fai('raccoglie', 1.1)
        else if (che === 'tiri') { const vince = H.caso() < 0.6; H.scena?.fx?.('palle', { da: C, vince }); H.manda('colpito', { chi: 'gente', rif: C, x: C.x, y: 0, z: C.z, vx: 0, vz: 0, come: 'palla', giu: vince }); if (vince) { this.caduto = 'lui'; C.cade('scontro') } else { this.caduto = 'tu'; H.manda('colpito', { chi: 'tu', rif: C, x: d.x, y: 0, z: d.z, vx: 0, vz: 0, come: 'palla', giu: false }) } }
        else if (che === 'tira') { C.fai('lancio', 1); H.scena?.fx?.('palle', { da: C, vince: false }); H.manda('colpito', { chi: 'tu', rif: C, x: d.x, y: 0, z: d.z, vx: 0, vz: 0, come: 'palla', giu: false }) }
      } }
  }
  memoria(id) { return this.H.storia.T.gente[id] }
  ricorda(id, n, perche) { const G = this.H.storia.T.gente, g = G[id] ??= { b: 0, t: 0, perche: '' }; g.b = Math.max(-3, Math.min(3, g.b + n)); if (n < 0) g.perche = perche; g.t = Date.now(); this.H.salva() }

  /** La via su cui sei e a che punto. */
  pista() { const { H } = this, d = H.d; let m = null, D = 20; for (const [nome, via] of Object.entries(H.vie)) { const q = lungo(via, d.x, d.z), l = Math.abs(q.l); if (l < D && Math.sin(d.rotta) * q.tx - Math.cos(d.rotta) * q.tz > 0.3) { const P = posto(via, q.s); if (Math.hypot(P.x - d.x, P.z - d.z) < 22) { D = l; m = { nome, via, ...q } } } } return m }

  passo(dt) {
    const { H } = this, d = H.d; if (H.pausa > 0) H.pausa -= dt
    if (this.urto) return this.dopoUrto(dt)
    const q = this.q
    if (q) { // c'è già qualcuno che ti aspetta più giù
      const C = this.C, r = Math.hypot(C.x - d.x, C.z - d.z); q.t += dt; q.min = Math.min(q.min, r); this.sentito = r < 14
      if (r < 28) { C.guarda = 'tu'; if (!q.chiamato && r < 24) { q.chiamato = true; C.fai(q.T.gesto, 2.4); if (q.T.posa !== 'seduto') C.siGira(d.x, d.z) } }
      if (r < 8 && d.v < 3.2 && !d.aria && !d.caduta) return this.parla(q.tipo)
      if (q.t > 4 && (r > q.min + 22 || q.t > 90)) { this.ignorati++; this.attesa = Math.min(PAUSE.massimo, this.tra(PAUSE.ignorato) * PAUSE.insiste ** (this.ignorati - 1)); this.lascia() } // tirato dritto: va bene così
      return
    }
    this.sentito = !!H.gente && this.fermoVicino(9) !== null
    if (H.pausa > 0 || d.v < 2 || d.aria || d.caduta) return
    if ((this.attesa -= dt) > 0) return
    this.prepara() || (this.attesa = 6)
  }
  /** Mette qualcuno a bordo pista, abbastanza avanti da vederlo e poter rallentare. */
  prepara(tipo = null) {
    const { H } = this, d = H.d, x = { tu: H.tu, stelle: H.stelle, gara: true }, P = this.pista(); if (!P) return false
    const avanti = P.s + 70 + 30 * H.caso(), giu = H.rifugi.find((r) => Math.hypot(r.x - d.x, r.z - d.z) < 90); if (avanti > P.via.lunga - 50) return false
    const T = Object.entries(TIPI).filter(([k, q]) => k !== this.ultimo && !!q.rifugio === !!giu && (q.quando?.(x) ?? true)), tot = T.reduce((a, [, q]) => a + q.peso, 0); let k = H.caso() * tot; tipo ??= T.find(([, q]) => (k -= q.peso) < 0)?.[0]; const q = TIPI[tipo]; if (!q) return false
    const w = P.via.w / 2, lato = q.centro ? (H.caso() - 0.5) * 4 : (H.caso() < 0.5 ? -1 : 1) * (w - 2.8); let Q = null; for (let i = 0; i < 6 && !Q; i++) { const u = posto(P.via, Math.min(avanti + i * 5, P.via.lunga - 20), lato * (i % 2 && !q.centro ? -1 : 1)); if (!H.occupato(u.x, u.z) && H.storia.datori.every((g) => Math.hypot(g.x - u.x, g.z - u.z) > 45)) Q = u }
    if (!Q) return false
    const chi = this.libero(H.caso() * PASSANTI.length | 0), C = this.C = new Comparsa(chi, { x: Q.x, z: Q.z, rotta: Math.atan2(-Q.tx, Q.tz), fa: q.posa ?? 'fermo', abito: H.vestito?.(PASSANTI.indexOf(chi) * 7 + 3), cosa: q.cosa ?? null, ubriaco: q.ubriaco })
    const g = this.memoria(chi.id); this.q = { tipo: q.posa || q.rifugio ? tipo : g?.b <= -1 && H.caso() < 0.8 ? 'rancore' : g?.b >= 2 && H.caso() < 0.45 ? 'amico' : tipo, T: q, t: 0, min: 1e9, visto: { ...H.tu } }; this.ultimo = tipo; C.senti(q.posa === 'seduto' && tipo === 'ferito' ? { triste: 0.7 } : {}); return true
  }
  parla(tipo, C = this.C, extra) {
    const { H } = this; if (!H.filo.occupa('incontro', 1)) return false
    const copione = tipo === 'lite' ? LITE : tipo === 'amico' ? AMICO : tipo === 'rancore' ? RANCORE : TIPI[tipo].copione, x = this.contesto(C, { tipo, ...extra }), seduto = C.fa === 'seduto'
    // Chi ci aspetta commenta la curva che ha visto prima che frenassimo per salutarlo.
    if (C === this.C && tipo === this.q?.tipo) x.tu = this.q.visto ?? H.tu
    H.apri(copione, { p: C }, x, (D) => { if (x.poi === 'lite') return this.riprende(LITE, C, x); this.finito(C, x, D) }); if (seduto) C.fa = 'seduto'; this.ignorati = 0; return true
  }
  riprende(copione, C, x) { this.H.apri(copione, { p: C }, x, (D) => this.finito(C, x, D)) }
  finito(C, x, D) {
    const { H } = this, s = D?.fatte?.at(-1) ?? 'muto'; H.filo.lascia('incontro'); this.fatti.push({ tipo: x.tipo, esito: x.esito ?? x.poi ?? 'niente', t: H.t }); if (this.fatti.length > 30) this.fatti.shift()
    H.manda('incontro', { tipo: x.tipo, chi: C.chi.id, scelta: s, esito: x.esito ?? x.poi ?? 'niente' }); this.attesa = this.tra(PAUSE.dopo); H.comparse = H.comparse.filter((q) => q !== C)
    const P = this.pista(); if (x.poi === 'gara' && P && P.via.lunga - P.s > 260) { this.smetti(); return this.gara(C, P) }
    if (C.fa === 'caduto') C.riparte = 4; this.lascia(C, P)
  }
  /** La corsa fino in fondo: diventa un lavoretto come gli altri. */
  gara(C, P) { const a = Math.min(P.via.lunga - 8, P.s + 620), n = this.H.storia.T.volte.sfida ?? 0, M = { id: 'l:sfida', lavoro: 'sfida', titolo: 'Fino in fondo', chi: C.chi.id, figura: 'gara', dove: { pista: P.nome, s: P.s }, dopo: [], tappe: [{ tipo: 'gara', chi: C.chi.id, da: P.s + 2, a, bravura: Math.min(0.97, 0.84 + n * 0.02) }], premio: { monete: 25 } }; this.H.storia.parte({ chiave: 'l:incontro', M, C, x: C.x, z: C.z, tx: P.tx, tz: P.tz }) }
  /** Se ne va per la sua strada, scendendo. */
  lascia(C = this.C, P = null) { this.smetti(); if (!C) return; if (C.fa === 'seduto' || C.fa === 'caduto' || C.ubriaco) { this.saluta(C, null); return } this.saluta(C, P) }
  saluta(C, P) { const H = this.H; if (P && P.via.lunga - P.s > 120) C.segui(P.via, { s: P.s + 4, v: 9, amp: 3.5, onda: 38, scarto: Math.sign(P.l || 1) * 3 }); H.passanti = [...(H.passanti ?? []).filter((q) => q !== C), C].slice(-2) }

  // ───────── gli sciatori che girano già per Racines
  fermoVicino(r) { const { H } = this, d = H.d; let m = null; for (const n of H.gente?.lista ?? []) if (n.vivo && !n.bimbo && n.ruolo === undefined && n.stato === 'fermo') { const l = Math.hypot(n.x - d.x, n.z - d.z); if (l < r) { r = l; m = n } } return m }
  /** Hai salutato qualcuno (parla): se c'è uno fermo lì vicino, ti risponde. */
  chiama() { if (this.q) { const r = Math.hypot(this.C.x - this.H.d.x, this.C.z - this.H.d.z); if (r < 14) this.parla(this.q.tipo); return } const n = this.fermoVicino(9); if (n) { const C = this.prendi(n), g = this.memoria(C.chi.id), x = { tu: this.H.tu, stelle: 0 }; this.parla(g?.b <= -1 ? 'rancore' : g?.b >= 2 ? 'amico' : ['consiglio', 'complimento', 'sfotto'].find((k) => TIPI[k].quando(x)) ?? 'tedesco', C) } }
  /** Una faccia che non sia già lì vicino: di ognuno ce n'è uno solo. */
  libero(k) { const qui = new Set(this.H.tutte().map((C) => C.chi.id)); for (let i = 0; i < PASSANTI.length; i++) { const p = PASSANTI[(k + i) % PASSANTI.length]; if (!qui.has(p.id)) return p } return PASSANTI[k % PASSANTI.length] }
  /** Uno sciatore qualunque diventa una persona: stesso posto, stessi vestiti, ma con una faccia. */
  prendi(n) { const { H } = this, chi = this.libero(Math.abs(n.i ?? 0)), C = new Comparsa(chi, { x: n.x, z: n.z, rotta: Math.PI - (n.yaw ?? 0), abito: H.vestito?.((n.i ?? 0) * 5 + 2) }); H.gente.spegni?.(n); return C }
  urtato(n) { if (n.bimbo || this.q && Math.hypot(this.C.x - this.H.d.x, this.C.z - this.H.d.z) < 30) return; if (!this.urto) this.urto = { n, t: 0 } }
  /** Dopo uno scontro: se ti fermi lì vicino, si parla. Se te ne vai, se lo ricorda. */
  dopoUrto(dt) {
    const { H } = this, U = this.urto, d = H.d; U.t += dt; const r = Math.hypot(U.n.x - d.x, U.n.z - d.z); if (U.t < 2.2) return // il tempo di capire cosa è successo
    if (r > 45 || U.t > 16) { this.urto = null; this.ricorda(PASSANTI[Math.abs(U.n.i ?? 0) % PASSANTI.length].id, -1, 'urto'); return }
    if (r < 16 && d.v < 2.2 && !d.caduta && !d.aria) { this.urto = null; this.smetti(); const C = this.prendi(U.n), g = this.memoria(C.chi.id); this.parla('lite', C, { r: g?.b <= -1 ? 2 : 1 }) }
  }
}
