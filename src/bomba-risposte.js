// Che cosa risponde Bomba, in due parole, quando per strada o in pista qualcuno gli parla, lo urta o lo insulta. Romagnolo, permaloso a metà, mai cattivo.
// Il motivo è quello di chi ha parlato (frasi.js). u: umore · f: quanto forte ('piano' fra sé, 'normale', 'alta' da qualche metro, 'grido').
// Chi suona le voci chiede risposta(...) quando l'altro ha finito: qui si sceglie soltanto, e spesso si sta zitti.
const r = (testo, u = 'sornione', f = 'normale') => ({ testo, u, f })

export const RISPOSTE = {
  urtato: [r('Oh, patacca! Ci sono anch’io, eh!', 'arrabbiato', 'alta'), r('Ahia! Ma frena con la schiena, tu?', 'arrabbiato', 'alta'), r('Fai pure, tanto avevo due spalle.', 'seccato'), r('Piano! Son mica un paletto!', 'arrabbiato', 'alta')],
  colpaMia: [r('Scusa! Mi è partito lo sci. E dietro anch’io.', 'preoccupato', 'alta'), r('Colpa mia. Ti offro da bere, se ti rialzi.', 'preoccupato'), r('Oddio, scusa. Tutto intero?', 'preoccupato', 'alta')],
  sfiorato: [r('Dai, c’era un metro! Mezzo. Va be’, scusa.', 'sornione', 'alta'), r('Scusa! Stavo provando a curvare!', 'sornione', 'grido')],
  insulto: [r('Patacca sarò io, ma te mi vieni dietro bene.'), r('Detta così, quasi mi offendo.'), r('Va là, va là, che ti scaldi e poi sudi.'), r('Me l’hanno detto anche meglio, e in rima.'), r('Segna, che quando ho tempo ci resto male.', 'seccato')],
  saluto: [r('Buongiorno! Bella giornata per cascare, eh?', 'felice', 'alta'), r('Oh, ciao! Ci conosciamo? Fa lo stesso.', 'felice'), r('Salve! Tutto a posto?', 'felice', 'alta')],
  complimento: [r('Hai visto? Peccato che non lo so rifare.', 'felice'), r('Mo grazie! Dillo anche alle mie ginocchia.', 'felice')],
  consiglio: [r('Ah, sulle ginocchia? E io che sciavo coi denti.', 'sornione'), r('Provo. Se mi vedi volare, non ha funzionato.', 'sornione')],
  piano: [r('Vado piano! È la montagna che è in discesa!', 'sornione', 'grido'), r('Hai ragione, hai ragione. Rallento.', 'serio', 'alta')],
  superato: [r('Vai, vai, che poi ti aspetta la fila!', 'sornione', 'grido')],
  aTerra: [r('Sto bene. L’orgoglio invece è rimasto lassù.', 'sornione'), r('Un attimo, che riconto le gambe.', 'triste')],
  aiutato: [r('Grazie, eh. Davvero. Ti devo una piada.', 'felice')],
  bimbo: [r('Ciao, campione! Vai tranquillo, ti lascio la strada.', 'felice'), r('Oh, sei più bravo di me. Non dirlo in giro.', 'felice')],
  carabiniere: [r('Sissignore. Più piano di così sto fermo.', 'serio'), r('Buongiorno! No, niente. Salutavo.', 'preoccupato')],
}
/** I motivi di frasi.js, tradotti: che cosa gli hanno appena detto. */
const MOTIVI = { sfiorato: 'sfiorato', scampata: 'sfiorato', urtato: 'colpaMia', male: 'insulto', liteApre: 'insulto', liteRisponde: 'insulto', liteInsiste: 'insulto', scusa: 'urtato', tuttoBene: 'aTerra', tuATerra: 'aTerra', tuInPiedi: 'aiutato', scuolaPiano: 'piano', pattugliaPiano: 'carabiniere', superato: 'superato', sentieroSaluto: 'saluto', sentieroSalutaTe: 'saluto' }
/** Risponde sempre a chi gli viene addosso o gli parla di una caduta; agli altri una volta sì e una no: chi ribatte a tutti stanca. */
const VOGLIA = { urtato: 1, colpaMia: 1, aiutato: 1, aTerra: 0.8, insulto: 0.7, bimbo: 0.7, carabiniere: 0.7, sfiorato: 0.6, piano: 0.6, complimento: 0.8, consiglio: 0.7, saluto: 0.5, superato: 0.4 }

export class Risponde {
  constructor(caso = Math.random) { this.caso = caso; this.dette = []; this.pronto = 0 }
  /** motivo: di frasi.js o una chiave di RISPOSTE · a: 'bimbo' | 'carabiniere' | altro · t: secondi. Torna { testo, u, f } o null: sta zitto. */
  risposta(motivo, { a = 'gente', t = 0 } = {}) {
    let k = RISPOSTE[motivo] && !MOTIVI[motivo] ? motivo : MOTIVI[motivo]; if (!k) return null
    if (a === 'bimbo') k = k === 'colpaMia' ? k : 'bimbo'; else if (a === 'carabiniere') k = 'carabiniere' // con un bambino solo gentile, con la divisa niente spirito
    if (t < this.pronto && k !== 'urtato' && k !== 'colpaMia' || this.caso() > VOGLIA[k]) return null
    const L = RISPOSTE[k].filter((q) => !this.dette.includes(q)); if (!L.length) return null; const q = L[Math.floor(this.caso() * L.length) % L.length]
    this.dette.push(q); if (this.dette.length > 14) this.dette.shift(); this.pronto = t + 9; return q
  }
}
