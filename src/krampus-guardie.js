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
