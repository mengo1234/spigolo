// I Krampus del villaggetto: come reagiscono a chi gioca, e il punto d'aggancio col gioco. Come passano la giornata sta in krampus-giornata.js.
// Non fanno niente a nessuno. Se però li fissi per un secondo si fermano, le campane tacciono, e ti vengono incontro: ognuno a modo suo.
// Una rissa è sempre uno contro uno e da commedia; gli altri fanno il tifo. Con un bambino o la scuola sci vicino non si comincia: si fa un inchino.
// Gli altri pezzi (corpo, mosse, suoni, villaggio) leggono k.stato, k.fase e gli eventi; qui non si disegna niente.
import { Banda, CHI, VITA } from './krampus-giornata.js'
import { durata } from './comparse.js'
import { Lite, fredda } from './krampus-lite.js'
import { Accorge } from './krampus-accorge.js'
import { Palle } from './krampus-palle.js'
import { Pubblico } from './krampus-pubblico.js'
import { Congedo } from './krampus-congedo.js'
import { Falo } from './krampus-falo.js'
import { Siediti } from './krampus-siediti.js'
import { Armato } from './krampus-armato.js'
import { Casa } from './krampus-casa.js'
import { InSalto } from './krampus-insalto.js'
import { Caduto } from './krampus-caduto.js'
import { Smarrito } from './krampus-smarrito.js'
import { Gara } from './krampus-gara.js'
import { Schiva } from './krampus-schiva.js'
import { Verso } from './krampus-verso.js'
import { Sbarra } from './krampus-sbarra.js'
import { Dietro } from './krampus-dietro.js'
import { Curiosa } from './krampus-curiosa.js'
import { Spruzzo } from './krampus-spruzzo.js'
import { Imbiancati } from './krampus-imbianca.js'
import { FRASI_LITE, TONO_LITE } from './krampus-lite-battute.js'
import { SFIDE_NUOVE, SOLI_NUOVI, FRASI_NUOVE, DISCORSI_NUOVI } from './krampus-nuovi.js'

export { CHI, VITA }
export const SGUARDO = { lontano: 25, nota: 0.35, basta: 1, largo: 0.75, stretto: 0.045, bimbi: 14, pausa: 90, borbotta: 14, insegue: 26, scappa: 38, arriva: 1.42, stordito: 9, quiete: 30 }
/** Quanto stanno larghi gli altri attorno a chi parla, in metri dal punto di mezzo. */
const SPAZIO = 3.3
const lim = (x, a, b) => Math.min(b, Math.max(a, x))

// ───────── Che cosa dice ognuno quando ti arriva davanti. 'p' è il Krampus, 'q' chi gli sta vicino (se c'è), 'bomba' chi gioca.
// { fa: 'k', che } lo esegue Krampus.fa(): pace, mena, park, ruba, rende, spinge, campane.
const g = (n, u, p) => ({ g: n, u, ...(p && { p }) })
export const SFIDE = {
  spallata: [ // Murl, il capo: parla poco, misura le persone a spallate
    ['p', 'Guardi me o guardi le corna?', g('fianchi', 'serio')], ['bomba', 'Le corna. Tu ci sei attaccato dietro.', g('spalle', 'sornione')], ['p', 'Risposta giusta. Però fissare un capo costa una spallata. Una sola. Se resti in piedi, ti saluto.', g('conserte', 'sornione')],
    { scelte: [['scusa', 'Mi scusi, capo', 'scusa'], ['pugno', 'Vai con la spallata', 'spalla'], ['ride', 'E se casco?', 'casco']], muto: 'scusa' },
    '#casco', ['p', 'Se caschi ti tiriamo su. Poi lo raccontiamo per un mese, ma ti tiriamo su.', g('ride', 'felice')], '#spalla', { fa: 'k', che: 'spinge', pausa: 0.8 }, { fa: 'k', che: 'mena' }, '>fine',
    '#scusa', ['p', 'Mi scusi. A me. Trent’anni che porto questa testa e nessuno mi aveva mai dato del lei.', g('gratta', 'stupito')], ['p', 'Vai, vai. Prima che mi commuovo e mi si scolla la barba.', g('indica', 'sornione')], { fa: 'k', che: 'pace' } ],
  ruba: [ // Vroni, il braccio destro: ti sfila il berretto e poi si parla
    { fa: 'k', che: 'ruba', pausa: 0.9 }, ['p', 'Guardavi così bene che ho pensato: a questo gli occhi bastano, il berretto non gli serve.', g('ride', 'sornione')], ['bomba', 'Ridammelo, che me l’ha fatto mia zia.', g('accusa', 'seccato')], ['p', 'Tua zia lavora a maglia bendata? No, dico, perché i buchi sono tre e tu di teste ne hai una.', g('indica', 'felice')],
    { scelte: [['calma', 'Dai, per favore', 'favore'], ['pugno', 'Vengo a prenderlo', 'prendi'], ['ride', 'Tienilo, ti dona', 'dona']], muto: 'favore' },
    '#favore', ['p', 'Ha detto per favore. Mi hai rovinato il divertimento.', g('nega', 'seccato')], { fa: 'k', che: 'rende' }, { fa: 'k', che: 'pace' }, '>fine',
    '#dona', ['p', 'Su questa testa? Con le corna dove lo metto, a bandiera?', g('testa', 'stupito')], ['p', 'Tieni. Mi hai fatto ridere, e non succedeva da martedì.', g('ride', 'felice')], { fa: 'k', che: 'rende' }, { fa: 'k', che: 'pace', n: 2 }, '>fine',
    '#prendi', ['p', 'Oh, finalmente uno che si muove! Prendimi, allora.', g('applaude', 'felice', 'due')], { fa: 'k', che: 'mena' } ],
  mena: [ // Zottel, grosso e affamato: mena per educazione
    ['p', 'Hai da mangiare?', g('fianchi', 'serio')], ['bomba', 'No.', g('spalle', 'serio')], ['p', 'Allora perché mi guardi? Uno che guarda o ha da mangiare o vuole menarsi. Le regole sono due, me le sono fatte corte apposta.', g('spiega', 'seccato')],
    { scelte: [['scusa', 'Guardavo la pelliccia', 'pelo'], ['pugno', 'La seconda', 'mena'], ['brinda', 'Ti offro un panino', 'panino']], muto: 'pelo' },
    '#pelo', ['p', 'È capra. L’ho lavata.', g('petto', 'felice')], ['bomba', 'Quando?', g('gratta', 'preoccupato')], ['p', 'Non mi piacciono le domande con la data. Va bene, vai.', g('nega', 'seccato')], { fa: 'k', che: 'pace' }, '>fine',
    '#panino', ['p', 'Un panino. A me. Col formaggio o senza? No, non dirlo. Mi basta sapere che esiste.', g('petto', 'felice')], { fa: 'k', che: 'pace', n: 2 }, '>fine',
    '#mena', ['p', 'Bravo. Poche parole. Dopo però si mangia, che a me la rissa mette fame.', g('annuisce', 'felice')], { fa: 'k', che: 'mena' } ],
  park: [ // Zack, lo stuntman: tutto è una gara
    ['p', 'Mi hai riconosciuto, eh? Dillo. Il salto della balla di paglia. Quello con l’applauso.', g('petto', 'felice')], ['bomba', 'Quale applauso?', g('spalle', 'serio')], ['p', 'Quello di Ploff. Ha i guanti di pelo, non si sente, ma c’è stato.', g('spiega', 'sornione')], ['p', 'Tu invece salti o fissi e basta?', g('indica', 'sornione')],
    { scelte: [['no', 'Fisso e basta', 'no'], ['gara', 'Andiamo al park', 'si'], ['pugno', 'Ti faccio saltare io', 'mena']], muto: 'no' },
    '#si', ['p', 'Un salto a testa. Chi cade paga la zuppa. Chi cade bene la paga lo stesso, ma con rispetto.', g('applaude', 'felice')], { fa: 'k', che: 'park' }, '>fine',
    '#no', ['p', 'Un pubblico. Va bene. Anche il pubblico serve. Dove vai, non hai applaudito!', g('accusa', 'seccato')], { fa: 'k', che: 'pace', n: 0 }, '>fine',
    '#mena', ['p', 'Oh! Aggressivo. Mi piace. Aspetta che mi tolgo la catena, che poi si impiglia e facciamo la figura dei fessi in due.', g('calma', 'sornione')], { fa: 'k', che: 'mena' } ],
  predica: [ // Perchta, la cuoca: ti sgrida, e col mestolo in mano
    ['p', 'Che c’è da guardare? Non hai mai visto una signora?', g('fianchi', 'seccato')], ['bomba', 'Con le corna, no.', g('spalle', 'sornione')], ['p', 'Queste sono della festa, quelle di tutti i giorni sono più comode. E tirati su quella cerniera, che poi ti ammali e tossisci nella mia zuppa.', g('accusa', 'seccato')],
    { scelte: [['scusa', 'Sì, signora', 'si'], ['pugno', 'Non sei mia madre', 'no'], ['brinda', 'Che zuppa è?', 'zuppa']], muto: 'si' },
    '#si', ['p', 'Oh. Uno educato. Fatelo vedere agli altri, che prendano appunti.', g('annuisce', 'felice')], { fa: 'k', che: 'pace' }, '>fine',
    '#zuppa', ['p', 'Quella di ieri, con dentro quella dell’altro ieri. Il segreto è non chiedere fino a quando.', g('spiega', 'sornione')], ['bomba', 'E la gente la mangia?', g('gratta', 'preoccupato')], ['p', 'La gente no. Loro sì. Passa quando c’è il fumo, che un piatto ci scappa.', g('ride', 'felice')], { fa: 'k', che: 'pace', n: 2 }, '>fine',
    '#no', ['p', 'Per fortuna di tutte e due, tua madre e me. Vieni qui, che ti faccio assaggiare il mestolo.', g('pugno', 'arrabbiato', 'due')], { fa: 'k', che: 'mena' } ],
  campane: [ // Ploff non parla: suona. Chi gli sta vicino traduce, male
    { fa: 'k', che: 'campane', n: 1, pausa: 1.4 }, ['bomba', 'Prego?', g('gratta', 'stupito')], { fa: 'k', che: 'campane', n: 3, pausa: 2 }, ['q', 'Ha detto che lo fissi da un pezzo e che vuole sapere se gli devi dei soldi.', g('spiega', 'serio')], ['bomba', 'Tutto questo con tre colpi?', g('spalle', 'stupito')], ['q', 'Il terzo era lungo.', g('annuisce', 'serio')],
    { scelte: [['scusa', 'Digli che mi scuso', 'scusa'], ['pugno', 'Digli che suoni pure', 'mena'], ['ride', 'Dlong', 'dlong']], muto: 'scusa' },
    '#dlong', { fa: 'k', che: 'campane', n: 5, pausa: 2.2 }, ['q', 'Ma che gli hai detto? Non l’ho mai visto così felice.', g('gratta', 'stupito')], { fa: 'k', che: 'pace', n: 2 }, '>fine',
    '#scusa', { fa: 'k', che: 'campane', n: 1, pausa: 1.3 }, ['q', 'Dice va bene. Oppure che ore sono. Con lui è la stessa nota.', g('spalle', 'sornione')], { fa: 'k', che: 'pace' }, '>fine',
    '#mena', { fa: 'k', che: 'campane', n: 7, pausa: 1.8 }, ['q', 'Questa la capisco anch’io. Fossi in te mi leverei lo zaino.', g('calma', 'preoccupato')], { fa: 'k', che: 'mena' } ],
  finto: [ // Lumpi, il più giovane: fa il cattivo, ma gli scappa il personaggio
    ['p', 'Trema, mortale! Io sono il terrore dell’inverno, la notte che cammina, il… com’era.', g('petto', 'arrabbiato')], ['bomba', 'Il flagello?', g('gratta', 'sornione')], ['p', 'Il flagello, grazie. Il flagello delle valli. Aspetta, ricomincio dal cancello?', g('calma', 'stupito')],
    { scelte: [['ride', 'Ricomincia pure', 'bis'], ['pugno', 'Trema tu', 'mena'], ['si', 'Che paura!', 'paura']], muto: 'paura' },
    '#paura', ['p', 'Davvero? No, davvero? Dillo agli altri quando passi. Chiedi di Lumpi, con la elle.', g('petto', 'felice')], { fa: 'k', che: 'pace', n: 2 }, '>fine',
    '#bis', ['p', 'No, adesso mi vergogno. Fai finta che scappi? Due metri. Uno.', g('gratta', 'triste')], ['bomba', 'Aiuto. Scappo.', g('spalle', 'serio')], ['p', 'Sei una persona buona.', g('petto', 'felice')], { fa: 'k', che: 'pace', n: 2 }, '>fine',
    '#mena', ['p', 'Ah. Di solito a questo punto se ne vanno.', g('gratta', 'preoccupato')], ['p', 'Va bene, piano però, che la maschera è in prestito.', g('calma', 'preoccupato')], { fa: 'k', che: 'mena' } ],
  ...SFIDE_NUOVE,
}
/** Senza nessuno accanto Ploff non ha chi lo traduce: se la cava Bomba. */
export const DA_SOLO = [{ fa: 'k', che: 'campane', n: 3, pausa: 2 }, ['bomba', 'Non ho capito niente. Però hai una bella voce.', g('spalle', 'sornione')], { fa: 'k', che: 'campane', n: 1, pausa: 1.4 }, { scelte: [['scusa', 'Ciao, eh', 'ciao'], ['pugno', 'Vuoi menarti?', 'mena']], muto: 'ciao' }, '#ciao', { fa: 'k', che: 'campane', n: 1, pausa: 1 }, { fa: 'k', che: 'pace' }, '>fine', '#mena', { fa: 'k', che: 'campane', n: 7, pausa: 1.6 }, { fa: 'k', che: 'mena' }]

/** Quando manca chi gli sta accanto di solito: l'interprete per Ploff, l'altro gemello per i gemelli. */
export const SOLI = { campane: DA_SOLO, ...SOLI_NUOVI }

/** Una frase sola, detta da lui mentre succede. smette: hai guardato altrove in tempo · scappa: te ne vai · vince, perde: dopo la rissa · rispetto: ormai ti conosce · tifo: gli altri intorno. */
export const FRASI = {
  murl: { smette: ['Ecco. Guarda la neve, che è gratis.', 'Bravo. Gli occhi al loro posto.'], scappa: ['Corri, corri. La spallata non scade.'], vince: ['In piedi. Per terra ci stanno già i cani.'], perde: ['Bella botta. Domani la voglio insegnare agli altri.'], rispetto: ['Oh. Quello duro. C’è posto al fuoco.'], tifo: ['Uno alla volta. E niente corna, che costano.'] },
  vroni: { smette: ['Peccato. Avevi un bel berretto.', 'Ha guardato via. Che noia.'], scappa: ['Ti cade qualcosa! Ah no, è la dignità.'], vince: ['Dai la mano, su. L’altra, che questa mi serve.'], perde: ['Va bene, uno a zero. Il berretto però lo controllo io.'], rispetto: ['Il berretto te lo lascio. Per oggi.'], tifo: ['Alle gambe! No, non le mie!'] },
  zottel: { smette: ['Meglio. Stavo per alzarmi, e non mi andava.', 'Se trovi un panino, torna.'], scappa: ['Non ti inseguo. Ho mangiato da poco. O devo mangiare fra poco.'], vince: ['Tutto intero? Bene. Hai fame?'], perde: ['Mi hai fatto cadere. Non succedeva dalla polenta.'], rispetto: ['Amico. Hai da mangiare?'], tifo: ['Chi perde mi dà il suo piatto!'] },
  zack: { smette: ['Eh no, guarda! Adesso veniva il bello!', 'Timido. Succede, con i famosi.'], scappa: ['Scappa con stile, almeno! Una giravolta!'], vince: ['Avete visto? Avete visto tutti? Ploff, tu hai visto?'], perde: ['L’ho fatto apposta. Era un’uscita di scena.'], rispetto: ['Ecco il mio secondo salto preferito.'], tifo: ['Sei e mezzo! L’atterraggio era brutto!'] },
  perchta: { smette: ['Così. E dritto con quella schiena.', 'Fila. E copriti il collo.'], scappa: ['Non correre, che sudi e poi prendi freddo!'], vince: ['Così impari. Vieni che ti do un po’ di zuppa.'], perde: ['Guarda che forza. Si vede che a casa mangi.'], rispetto: ['Sei sciupato. Hai mangiato?'], tifo: ['Fuori dal cerchio della zuppa! Menatevi più in là!'] },
  ploff: { smette: null, scappa: null, vince: null, perde: null, rispetto: null, tifo: null },
  lumpi: { smette: ['Ha funzionato! L’ho spaventato con lo sguardo!', 'Mi ha guardato e non è scappato. Contiamolo lo stesso.'], scappa: ['È scappato! Murl, è scappato davvero!'], vince: ['Oddio, ho vinto. Ti sei fatto male? Scusa.'], perde: ['Non dirlo agli altri. Sono tutti qui? Ecco.'], rispetto: ['Ciao! Cioè: trema. Ciao.'], tifo: ['Forza! Non so per chi, ma forza!'] },
  ...FRASI_NUOVE,
}
for (const id in FRASI_LITE) FRASI[id] = { ...FRASI[id], ...FRASI_LITE[id] }

/** Con che umore e quanto forte si dicono le FRASI: 'piano' fra sé, 'normale', 'alta' da qualche metro, 'grido'. */
export const TONO = { smette: ['sornione', 'piano'], scappa: ['sornione', 'grido'], vince: ['felice', 'normale'], perde: ['stupito', 'normale'], rispetto: ['felice', 'alta'], tifo: ['felice', 'grido'], ...TONO_LITE }

// ───────── Fra di loro. Botta e risposta che nascono da quello che succede (gli eventi della giornata) o da una serata al fuoco.
// 'a' è chi c'entra (chi parte, chi manca, chi cerca), 'b' un altro lì vicino; un nome vuole proprio lui. quando: evento che la fa partire.
export const DISCORSI = [
  { quando: 'andiamo', u: 'felice seccato sornione stupito sornione', righe: [['a', 'Io vado a sciare. Chi viene?'], ['b', 'Paghi tu l’impianto?'], ['a', 'Non lo paga nessuno, l’impianto. Ci siedi sopra e fai la faccia.'], ['b', 'Quale faccia?'], ['a', 'Questa. L’abbiamo già addosso.']] },
  { quando: 'andiamo', u: 'sornione seccato sornione', righe: [['a', 'Mi si addormentano le corna. Due discese e torno.'], ['b', 'Ieri hai detto due ed erano sei.'], ['a', 'Erano due. Lunghe.']] },
  { quando: 'atavola', di: 'perchta', u: 'felice preoccupato serio felice seccato', righe: [['perchta', 'È pronto!'], ['zottel', 'Che cos’è?'], ['perchta', 'È caldo.'], ['zottel', 'Mi piace.'], ['perchta', 'Giù la maschera, quando si mangia. L’ultima volta ho dovuto lavare la barba con la zuppa dentro.']] },
  { quando: 'atavola', u: 'serio seccato seccato serio sornione', righe: [['a', 'Io mangio. Chi c’è c’è.'], ['b', 'Lasciane.'], ['a', 'Ne lascio.'], ['b', 'Più di ieri.'], ['a', 'Ieri era un cucchiaio. Va bene, due.']] },
  { quando: 'manca', u: 'preoccupato serio preoccupato sornione', righe: [['a', 'Quanti siamo?'], ['b', 'I soliti.'], ['a', 'I soliti fanno più rumore. Manca qualcuno.'], ['b', 'Aspetta, conto le corna e divido per due.']] },
  { quando: 'manca', chi: 'lumpi', u: 'preoccupato sornione preoccupato sornione', righe: [['a', 'Lumpi dov’è?'], ['b', 'Ha detto che conosceva una scorciatoia.'], ['a', 'Oh, no.'], ['b', 'Gliel’ho detto anch’io. Oh, no, gli ho detto.']] },
  { quando: 'vado', u: 'seccato serio sornione', righe: [['a', 'Vado io. Ma se lo trovo seduto, si siede per un motivo.'], ['b', 'Portagli il pane.'], ['a', 'Gli porto il pane e gli tiro anche quello.']] },
  { quando: 'trovato', chi: 'lumpi', u: 'sornione serio seccato serio felice', righe: [['a', 'Eccoti. Ti eri perso?'], ['lumpi', 'No. Stavo guardando la montagna.'], ['a', 'Da due ore?'], ['lumpi', 'È grande.'], ['a', 'Alzati, che si raffredda la zuppa.']] },
  { quando: 'trovato', u: 'stupito sornione serio sornione', righe: [['a', 'Ti sei seduto e basta?'], ['chi', 'Avevo un piede che non era d’accordo.'], ['a', 'E adesso?'], ['chi', 'Abbiamo parlato. Andiamo.']] },
  { quando: 'fuoco', u: 'seccato serio sornione stupito sornione', righe: [['a', 'Quelli della Valquieta sono passati ancora.'], ['b', 'Che volevano?'], ['a', 'L’affitto della neve.'], ['b', 'E tu?'], ['a', 'Gliel’ho data. Un secchio a testa, dentro la macchina.']] },
  { quando: 'fuoco', u: 'serio stupito sornione', righe: [['a', 'Mi hanno offerto un lavoro, quelli con la giacca color prugna. Dovevo spaventare chi non firma.'], ['b', 'E perché non l’hai preso?'], ['a', 'C’era da timbrare. Io spavento quando me la sento.']] },
  { quando: 'fuoco', u: 'felice serio felice sornione', righe: [['zack', 'Oggi ho fatto un salto che chi non c’era non ci crede.'], ['vroni', 'Io c’ero.'], ['zack', 'E?'], ['vroni', 'Non ci credo lo stesso.']] },
  { quando: 'fuoco', u: 'felice serio preoccupato stupito sornione', righe: [['lumpi', 'Oggi un signore mi ha chiesto una foto.'], ['murl', 'E tu hai fatto paura?'], ['lumpi', 'Ho fatto il pollice.'], ['murl', 'Il pollice.'], ['lumpi', 'Però era un pollice cattivo.']] },
  { quando: 'fuoco', u: 'triste seccato triste', righe: [['zottel', 'Ho fame.'], ['perchta', 'Hai mangiato adesso.'], ['zottel', 'Ho fame per dopo.']] },
  { quando: 'fuoco', u: 'seccato sornione serio seccato', righe: [['murl', 'Chi ha messo legna bagnata?'], ['vroni', 'Era asciutta. Poi ci si è seduto Zottel.'], ['zottel', 'Ero bagnato io.'], ['murl', 'Allora la prossima volta accendo te.']] },
  { quando: 'fuoco', u: 'serio sornione serio sornione sornione', righe: [['a', 'Domani si riparte?'], ['b', 'Lo dici tutte le sere.'], ['a', 'Perché siamo nomadi.'], ['b', 'Nomadi, sì. Ma chi le sposta le balle di paglia?'], ['a', '…Dopodomani.']] },
  ...DISCORSI_NUOVI,
]

/** Il ponte col gioco. mondo: { quota, pista (pistaDi), posti, vede(x, z), libera(x0, z0, x1, z1): niente in mezzo, bimbi(x, z, r): c'è un bambino, un allievo o un maestro }
 *  gioco: { b(id): quanto ti rispettano −3…3, ricorda(id, n, perche), apri(copione, persone, x, fine): apre un dialogo, manda(tipo, dati) } */
export class Krampus {
  constructor({ mondo = {}, gioco = {}, caso = Math.random } = {}) {
    this.M = { libera: () => true, bimbi: () => false, protetti: () => [], ...mondo }; this.G = { b: () => 0, ricorda() {}, apri: null, manda() {}, ...gioco }; this.caso = caso; this.banda = new Banda({ posti: mondo.posti, quota: mondo.quota, pista: mondo.pista, vede: mondo.vede, chi: mondo.chi, caso }); this.t = 0; this.con = null; this.detti = []; this.giaDetto = []; this.fila = null; this.muti = 12; this.prossimo = 20; this.letti = 0; this.quiete = 0
    for (const k of this.L) Object.assign(k, { fase: null, visto_: 0, pausa: 0, detto: null, berretto: false, campane: true, faccia: {}, gesto: null, // le stesse mani di una Comparsa: così il dialogo del gioco li fa parlare senza saperne niente
      dice: (testo, dura) => { k.detto = { testo, t: 0, dura } }, fai: (nome, dura = 1.6, v = 0) => { k.gesto = { nome, t: 0, dura, v } }, senti: (u = {}) => { k.faccia = { sorriso: 0, rabbia: 0, triste: 0, stupore: 0, ...u } }, siGira: (x, z) => { k.gira = Math.atan2(x - k.x, -(z - k.z)) } })
    this.lite = new Lite(this); this.accorge = new Accorge(this); this.palle = new Palle(this); this.pubblico = new Pubblico(this); this.congedo = new Congedo(this); this.falo = new Falo(this); this.armato = new Armato(this); this.curiosa = new Curiosa(this); this.dietro = new Dietro(this); this.sbarra = new Sbarra(this); this.verso = new Verso(this); this.casa = new Casa(this); this.schiva = new Schiva(this); this.gara = new Gara(this); this.smarrito = new Smarrito(this); this.caduto = new Caduto(this); this.insalto = new InSalto(this); this.spruzzo = new Spruzzo(this); this.imbiancati = new Imbiancati(this); this.siediti = new Siediti(this, { terra: mondo.quota ?? (() => 0) })
  }
  get L() { return this.banda.L }
  b(k) { return this.G.b(k.id) ?? 0 }
  una(L) { return L[Math.floor(this.caso() * L.length) % L.length] }

  /** tu: { x, z, v } · occhio: { x, y, z, dx, dy, dz } da dove e verso dove guarda la visuale (dx, dy, dz lungo 1) · occupato: c'è già un dialogo o un mezzo sotto i piedi */
  passo(dt, tu, occhio, aria, occupato = false) {
    this.occhio = occhio /* da dove guardi, e verso dove */;
    this.t += dt; this.tu = this.banda.tu = tu; this.banda.passo(dt, aria); for (const k of this.L) { k.pausa = Math.max(0, k.pausa - dt); if (k.detto && (k.detto.t += dt) > k.detto.dura) k.detto = null; if (k.gesto && (k.gesto.t += dt) > k.gesto.dura) k.gesto = null }
    this.guarda(dt, occhio, occupato || this.lite.accesa || this.palle.accesa); this.lite.passo(dt); if (this.con && !this.lite.accesa) this.sfida(dt); this.largo(dt); for (const k of this.L) if (k.fase === 'stordito') this.banda.frena(k, dt); for (const k of this.L) if (k.fase === 'stordito' && (k.giu -= dt) <= 0) { k.fase = null; k.fermo = null; k.stato = k.prima ?? 'siede'; k.tempo = 0; k.campane = true; if (k.casaDopo) { k.casaDopo = false; this.lite.torna(k, false) } }
    this.smarrito.passo(dt, occupato || this.lite.accesa); this.gara.passo(dt, occupato || this.lite.accesa); this.caduto.passo(dt, occupato || this.lite.accesa); this.insalto.passo(dt, occupato || this.lite.accesa); this.schiva.passo(dt, occupato || this.lite.accesa || this.palle.accesa || !!this.con && this.con.fase !== 'fissa'); this.accorge.passo(dt, occupato || this.lite.accesa || !!this.con && this.con.fase !== 'fissa'); this.palle.passo(dt, occupato || this.lite.accesa); this.pubblico.passo(dt, occupato || this.lite.accesa || !!this.con && this.con.fase !== 'fissa'); this.congedo.passo(dt, occupato || this.lite.accesa || !!this.pubblico.S || !!this.con && this.con.fase !== 'fissa'); this.falo.passo(dt, occupato || this.lite.accesa || !!this.pubblico.S || !!this.con && this.con.fase !== 'fissa'); this.imbiancati.passo(dt, aria?.cade ?? 0, occupato || this.lite.accesa || !!this.pubblico.S); this.spruzzo.passo(dt, occupato || this.lite.accesa); this.curiosa.passo(dt, occupato || this.lite.accesa || this.palle.accesa || !!this.pubblico.S || !!this.con && this.con.fase !== 'fissa'); const mosse = [this.casa, this.sbarra, this.dietro, this.verso], no = occupato || this.lite.accesa || this.palle.accesa || !!this.pubblico.S || !!this.con && this.con.fase !== 'fissa'; for (const q of mosse) q.passo(dt, no || mosse.some((o) => o !== q && o.S)) /* una di queste alla volta */; this.armato.passo(dt, occupato || this.lite.accesa || this.palle.accesa || !!this.pubblico.S || !!this.con && this.con.fase !== 'fissa'); this.siediti.passo(dt, occupato || this.lite.accesa || !!this.pubblico.S || !!this.con && this.con.fase !== 'fissa'); this.ascolta(); this.parlano(dt)
  }

  // ───────── lo sguardo di un secondo
  mirato(o) {
    if (!o) return null; let m = null, w = 1e9
    for (const k of this.L) {
      if (k.nascosto || k.perso || k.gara?.segue || k.stato === 'scia' && !(this.tu?.piedi) && this.accorge.v.v > 3 /* sciando insieme lo guardi per forza: non è una sfida */ || k.stato === 'dorme' || k.fase === 'stordito' || k.fase === 'rissa') continue; const dx = k.x - o.x, dz = k.z - o.z, dy = (this.M.quota?.(k.x, k.z) ?? 0) + (k.stato === 'siede' || k.stato === 'mangia' ? 0.95 : 1.45) - o.y, l = Math.hypot(dx, dy, dz); if (l > SGUARDO.lontano || l < 0.4) continue
      const c = (dx * o.dx + dy * o.dy + dz * o.dz) / l, a = Math.acos(lim(c, -1, 1)); if (a > Math.max(SGUARDO.stretto, Math.atan(SGUARDO.largo / l)) || a >= w || !this.M.libera(o.x, o.z, k.x, k.z)) continue; w = a; m = k
    }
    return m
  }
  guarda(dt, o, occupato) {
    const m = occupato || this.con?.fase === 'faccia' || this.con?.fase === 'rissa' ? null : this.mirato(o)
    for (const k of this.L) {
      const su = k === m; k.visto_ = lim(k.visto_ + (su ? dt : -2 * dt), 0, 1.2); if (k.fase && k.fase !== 'fissa' || this.con && this.con !== k) continue
      if (!k.fase) {
        if (!su || k.visto_ < SGUARDO.nota || k.pausa || this.t < this.quiete) continue
        if (this.M.bimbi(k.x, k.z, SGUARDO.bimbi)) { k.pausa = 30; this.manda('inchino', k); continue } // davanti a un bambino si toglie la maschera da cattivo, e fa l'inchino
        if (this.b(k) >= 2 && !this.lite.freddo) { k.pausa = SGUARDO.pausa; this.frase(k, 'rispetto'); this.manda('saluta', k); continue }
        k.prima = k.stato; k.fermo = true; k.fase = 'fissa'; k.campane = false; k.t_ = 0; this.con = k; this.manda('fissa', k); this.lite.offende(k, 0, 1)
      } else if (k.visto_ <= 0.05) { k.pausa = SGUARDO.borbotta; this.frase(k, 'smette'); this.lascia(k, 'smette') }
      else if (k.visto_ >= SGUARDO.basta) { k.fase = 'viene'; k.via_ = null; k.stato = 'sfida'; k.t_ = 0; k.campane = true; this.manda('viene', k) }
    }
  }

  // ───────── ti viene incontro
  sfida(dt) {
    const k = this.con, tu = this.tu, l = Math.hypot(tu.x - k.x, tu.z - k.z); k.t_ += dt; const verso = Math.atan2(tu.x - k.x, -(tu.z - k.z))
    if (k.fase === 'fissa') { this.banda.frena(k, dt); this.banda.volta(k, verso, dt, 1.4); return }
    if (k.fase !== 'faccia' && k.fase !== 'rissa' && this.M.bimbi(k.x, k.z, SGUARDO.bimbi)) { k.pausa = 60; this.manda('inchino', k); return this.lascia(k, 'bimbi') }
    if (k.fase === 'faccia') { this.banda.volta(k, verso, dt, 1.8); k.v = 0; return }
    if (k.fase !== 'viene') return
    if (l > SGUARDO.scappa || k.t_ > SGUARDO.insegue) { k.pausa = SGUARDO.pausa; this.frase(k, 'scappa'); return this.lascia(k, 'scappato') }
    if (l > SGUARDO.arriva && !(k.t_ > 11 && l < 2.6) /* c'è troppa roba in mezzo: due passi più in là ci si parla lo stesso */) { const u = (l - 1.35) / l; this.banda.verso(k, { x: k.x + (tu.x - k.x) * u, z: k.z + (tu.z - k.z) * u }, dt, 1.55); return }
    this.banda.volta(k, verso, dt, 2.4); k.v = 0; if (tu.v > 2.2) return // passi e basta: aspetta che ti fermi
    k.fase = 'faccia'; this.manda('faccia', k); this.lite.offende(k, 0, 2); if (this.lite.freddo && !k.muto && this.G.apri) { this.G.apri(fredda(k.id), { p: k }, { k, r: 0, fa: (che, d) => che === 'k' && this.fa(k, d.che, d) }, () => { if (k.fase === 'faccia') this.fa(k, 'pace', { n: 0 }) }); return } const due = SOLI[k.chi.reazione], Q = due ? this.L.filter((o) => o !== k && !o.muto && !o.nascosto && !o.fermo && o.stato !== 'dorme' && Math.hypot(o.x - k.x, o.z - k.z) < 9 && (!k.chi.gemello || o.id === k.chi.gemello)) : [], q = Q.find((o) => o.id === 'burga') ?? Q[0] /* Ploff lo capisce meglio lei */, copione = due && !q ? due : SFIDE[k.chi.reazione]; this.accanto = q
    const x = { k, r: 0, fa: (che, d) => che === 'k' && this.fa(k, d.che, d) }; if (this.G.apri) this.G.apri(copione, { p: k, ...(q ? { q } : {}) }, x, () => { if (k.fase === 'faccia') this.fa(k, 'pace', { n: 0 }) }); else this.fa(k, 'pace', { n: 0 })
  }
  /** Chi è troppo vicino a due che si parlano o si menano si alza e fa posto; quando è finita torna dov'era. Resta chi parla con lui (l'interprete, il gemello). */
  largo(dt) {
    const k = this.con, vivo_ = k && (k.fase === 'faccia' || k.fase === 'rissa'), tu = this.tu, B = this.banda; this.resta(k?.fase === 'faccia' ? this.accanto : null)
    for (const q of this.L) {
      if (q === k) continue
      if (!vivo_) { if (q.largo) { q.largo = null; if (q.fermo === 'largo') { q.fermo = null; q.meta ??= this.posto(q) } } continue }
      if (!q.largo) { if (q.fermo || q.fase || q.nascosto || q.capanna || q === this.accanto || q.stato === 'dorme' || q.stato === 'scia' || q.salta_) continue
        const X = (k.x + tu.x) / 2, Z = (k.z + tu.z) / 2; if (Math.hypot(q.x - X, q.z - Z) > SPAZIO - 0.5) continue
        const a0 = Math.atan2(q.x - X, q.z - Z); let p = null; for (const a of [0, 0.5, -0.5, 1, -1, 1.5, -1.5]) { const x = X + SPAZIO * Math.sin(a0 + a), z = Z + SPAZIO * Math.cos(a0 + a); if (B.libero(x, z) && !this.L.some((o) => o !== q && Math.hypot((o.largo ?? o).x - x, (o.largo ?? o).z - z) < 0.9)) { p = { x, z }; break } } if (!p) continue
        q.largo = p; q.fermo = 'largo' }
      const da = q === this.accanto ? tu : k; if (q.fermo === 'accanto') B.frena(q, dt); else if (q.fermo === 'largo' && B.va(q, q.largo, dt)) { B.frena(q, dt); B.volta(q, Math.atan2(da.x - q.x, -(da.z - q.z)), dt, 1.4) }
    }
  }
  /** Chi parla insieme a lui non se ne va a mangiare a metà discorso: se è già al suo posto ci resta, se è in cammino o addosso a chi gioca si mette lì di fianco, dalla parte dove si trova già. */
  resta(q) {
    if (this.resta_ && this.resta_ !== q) { if (this.resta_.fermo === 'accanto') this.resta_.fermo = null; this.resta_ = null } if (!q || q === this.resta_ || q.fermo || q.fase || q.nascosto || q.capanna || q.salta_ || q.stato === 'scia') return
    const k = this.con, tu = this.tu, d = (a, x, z) => Math.hypot(a.x - x, a.z - z); this.resta_ = q; if (!q.meta && d(tu, q.x, q.z) > 1 && d(k, q.x, q.z) > 0.8) { q.fermo = 'accanto'; return }
    const X = (k.x + tu.x) / 2, Z = (k.z + tu.z) / 2; let p = null, w = 1e9; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, x = X + 1.8 * Math.sin(a), z = Z + 1.8 * Math.cos(a); if (d(tu, x, z) < 1.15 || d(k, x, z) < 1.15 || !this.banda.libero(x, z) || this.L.some((o) => o !== q && d(o.largo ?? o, x, z) < 0.9)) continue
      const l = d(q, x, z), passa = [tu, k].some((o) => { const t = lim(((o.x - q.x) * (x - q.x) + (o.z - q.z) * (z - q.z)) / (l * l || 1), 0, 1); return t > 0 && d(o, q.x + (x - q.x) * t, q.z + (z - q.z) * t) < 0.85 }), c = l + (passa ? 20 : 0); if (c < w) { w = c; p = { x, z } } }
    if (p) { q.largo = p; q.fermo = 'largo' } else q.fermo = 'accanto'
  }
  /** Quello che un dialogo può far succedere. Le mosse le fa krampus-mosse.js, ascoltando gli eventi. */
  fa(k, che, d = {}) {
    if (che === 'dono') { this.lite.dono(); d = { n: 1 }; che = 'pace' } else if (che === 'scusato') { this.lite.freddo *= 0.35; che = 'pace'; d = { n: 0 } } else if (che === 'freddi') { che = 'pace'; d = { n: 0 } }
    if (che === 'spinge') this.lite.offende(k, 0, 3)
    if (che === 'pace') { this.lite.calma(k); const n = d.n ?? 1; if (n) this.G.ricorda(k.id, n, 'krampus'); k.pausa = SGUARDO.pausa; this.ridai(k); this.manda('pace', k); this.lascia(k, 'pace') }
    else if (che === 'mena') { this.resta(null); k.fase = 'rissa'; k.stato = 'rissa'; this.manda('rissa', k, { da: k.id }); this.lite.apre(k); this.tifo(k) }
    else if (che === 'park') { k.pausa = SGUARDO.pausa; this.manda('sfidaPark', k); this.lascia(k, 'park'); this.banda.comincia(k, 'park') }
    else if (che === 'ruba') { k.berretto = true; this.manda('ruba', k) } else if (che === 'rende') { k.berretto = false; this.manda('rende', k) } else if (che === 'svita') { k.viti = true; this.manda('svita', k) }
    else this.manda(che, k, d)
  }
  /** Chi fa la rissa dice com'è finita: 'tu' (hai vinto), 'lui', 'niente' (sei scappato o vi siete stancati). */
  finita(id, vince) {
    const k = this.banda.di(id); if (!k || k.fase !== 'rissa') return; if (this.lite.ora) { if (this.lite.ora.tutti.length > 1) return; this.lite.ora = null } k.lite = null; k.fermo = true; k.pausa = SGUARDO.pausa * 2; this.G.ricorda(k.id, vince === 'tu' ? 2 : vince === 'lui' ? 1 : 0, 'krampus'); this.ridai(k) // chi si mena, da queste parti, si è presentato
    this.frase(k, vince === 'tu' ? 'perde' : vince === 'lui' ? 'vince' : 'scappa'); if (vince === 'tu') { this.con = null; this.quiete = this.t + SGUARDO.quiete; k.fase = 'stordito'; k.stato = 'stordito'; k.giu = SGUARDO.stordito; k.campane = false; this.manda('stordito', k) } else this.lascia(k, vince)
    if (k.id !== 'hias') this.banda.dice('finita', { chi: 'hias' }) // i gemelli avevano scommesso
  }
  /** Quello che ti ha preso torna sempre indietro: il berretto, le viti. */
  ridai(k) { if (k.berretto) { k.berretto = false; this.manda('rende', k) } if (k.viti) { k.viti = false; this.manda('riavvita', k) } }
  lascia(k, perche) { if (this.con === k) this.con = null; if (perche !== 'smette') this.quiete = this.t + SGUARDO.quiete /* finita con uno, il vicino non ricomincia subito */; k.fase = null; k.fermo = null; k.visto_ = 0; k.campane = true; k.stato = k.prima && k.prima !== 'sfida' ? k.prima : 'siede'; k.meta ??= this.posto(k); this.manda('lascia', k, { perche }) }
  /** Torna a quello che faceva, dal punto in cui è rimasto. */
  posto(k) { const P = this.banda.P; return k.stato === 'scia' ? (k.l = lim(k.l ?? 0, -8, 8), null) : k.stato === 'dorme' ? P.letti[k.i] : k.stato === 'mangia' ? this.banda.sedia(k) : k.stato === 'siede' || k.stato === 'parla' ? P.fuoco[k.i] : k.perso || k.cerca ? null : k.stato === 'lavora' ? P.lavori[k.id][0] : k.stato === 'giro' ? P.fuoco[k.i] : k.stato === 'park' ? k.rampa?.ingresso ?? P.fuoco[k.i] : P.arrivo }
  tifo(k) { const L = this.L.filter((q) => q !== k && !q.nascosto && !q.fermo && q.stato !== 'dorme' && Math.hypot(q.x - k.x, q.z - k.z) < 22); this.fila = null; L.slice(0, 3).forEach((q, i) => (q.tifa = this.t + 1.5 + 2.6 * i)); this.manda('tifo', k, { chi: L.map((q) => q.id) }) }

  // ───────── parlano fra loro, solo se sei abbastanza vicino da sentirli
  manda(tipo, k, d = {}) { this.G.manda('krampus:' + tipo, { chi: k.id, x: k.x, z: k.z, ...d }) }
  frase(k, tipo) { const L = FRASI[k.id]?.[tipo]; if (!L) { this.manda('campane', k, { n: tipo === 'vince' ? 5 : 2 }); return } this.dice(k, this.una(L), ...TONO[tipo]) }
  dice(k, testo, u = 'serio', forza = 'normale') { k.detto = { testo, t: 0, dura: durata(testo, k.voce?.ritmo ?? 1) }; this.G.manda('krampus:dice', { chi: k.id, testo, u, forza, x: k.x, z: k.z, k }); return k.detto.dura }
  sente(k, r = 26) { return !!this.tu && Math.hypot(k.x - this.tu.x, k.z - this.tu.z) < r }
  ascolta() {
    const E = this.banda.eventi; for (const e of E) if (e.t > this.letti && e.tipo !== 'stato') this.comincia(e.tipo, e); this.letti = this.banda.t
    if (this.t > this.prossimo && !this.fila && !this.con) { this.prossimo = this.t + 22 + 30 * this.caso(); const L = this.L.filter((k) => !k.muto && !k.meta && !k.fermo && (k.stato === 'siede' || k.stato === 'parla' || k.stato === 'mangia') && !k.perso && this.sente(k)); if (L.length > 1) this.comincia('fuoco', { chi: this.una(L).id, L }) }
    for (const k of this.L) if (k.tifa && this.t > k.tifa) { k.tifa = 0; if (this.con?.fase === 'rissa') this.frase(k, 'tifo') }
  }
  comincia(quando, e) {
    if (this.fila || this.con) return; const a = this.banda.di(e.chi); if (!a || a.muto || !this.sente(a)) return; const vicini = (e.L ?? this.L).filter((k) => k !== a && !k.muto && !k.nascosto && k.stato !== 'dorme' && Math.hypot(k.x - a.x, k.z - a.z) < 14), b = vicini.length ? this.una(vicini) : null
    const chi = (n) => (n === 'a' ? a : n === 'b' ? b : n === 'chi' ? this.banda.di(e.di) : this.banda.di(n)), va = (k) => k && !k.muto && !k.nascosto && k.stato !== 'dorme' && Math.hypot(k.x - a.x, k.z - a.z) < 14
    const L = DISCORSI.filter((D) => D.quando === quando && (!D.di || D.di === e.chi) && (!D.chi || D.chi === e.di) && !this.giaDetto.includes(D) && D.righe.every(([n]) => va(chi(n))) && new Set(D.righe.map(([n]) => chi(n))).size === new Set(D.righe.map(([n]) => n)).size); if (!L.length) return
    const D = L.find((q) => q.chi || q.di) ?? this.una(L); this.giaDetto.push(D); if (this.giaDetto.length > 18) this.giaDetto.shift(); this.fila = { righe: D.righe.map(([n, t], i) => [chi(n), t, D.u.split(' ')[i]]), i: 0, t: quando === 'finita' ? 4 : 0.4 }
  }
  parlano(dt) {
    const F = this.fila; if (!F || (F.t -= dt) > 0) return; if (this.con || F.i >= F.righe.length) { this.fila = null; return } const [k, testo, u] = F.righe[F.i++]; if (k.stato === 'dorme' || k.nascosto || !this.sente(k) /* te ne sei andato a metà: nessuno parla al vento */) { this.fila = null; return }
    F.t = this.dice(k, testo, u, testo.endsWith('!') ? 'alta' : 'normale') + 0.25 + 0.5 * this.caso()
  }
}
