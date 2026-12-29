// Quello che Bomba risponde da solo, in giro: a chi lo saluta, lo sgrida, lo aiuta, lo sfida, e quando cade o viene urtato. Battute corte, sempre sue.
// Le risposte che scegli nei dialoghi sono nei copioni; qui sotto c'è solo quali sono gesti e non si dicono ad alta voce.
export const RISPOSTE = {
  saluto: ['Ciao! Buona sciata!', 'Buongiorno!', 'Ciao, ciao. Bella giornata, eh?', 'Salve! Si sta bene, quassù.', 'Oh, ciao!'],
  scusa: ['Scusa, arrivavo lungo!', 'Oh, scusami. Colpa mia.', 'Hai ragione, vado più piano.', 'Perdonami, gli sci andavano da soli.', 'Sì, sì, freno. Promesso.'],
  scontro: ['Oddio, scusa! Tutto bene?', 'Mamma mia, che botta. Scusami.', 'Oh, burdèl, che volo! Ti sei fatto male?', 'Colpa mia, colpa mia. Ti do una mano?'],
  insulto: ['Oh, calma, eh.', 'Ma che modi sono?', 'Dai, non è il caso.', 'Va bene, va bene. Buona giornata anche a te.', 'Se cerchi una rissa, hai sbagliato piadina.'],
  bene: ['Sì, sì. Ho preso solo una botta.', 'Tutto a posto, grazie. Quasi.', 'Sono intero. Credo.', 'Un attimo. Mi conto le gambe.'],
  grazie: ['Grazie, davvero.', 'Grazie mille, alla prossima!', 'Oh, grazie. Ti devo una piadina.', 'Troppo gentile.'],
  sfida: ['Arrivo, arrivo!', 'Ci vediamo in fondo!', 'Dai, che ti riprendo!', 'Vai pure. Io mi godo il panorama.'],
  agente: ['Sì, scusi. Rallento subito.', 'Ricevuto. Vado piano.', 'Ha ragione, scusi.', 'Va bene, va bene. Piano piano.'],
  aiuto: ['Arrivo! Dammi la mano.', 'Aspetta, ti aiuto io.', 'Ci penso io. Tirati su piano.'],
  prego: ['Di niente. Vai piano, eh.', 'Figurati!', 'Ci mancherebbe.'],
  urtato: ['Ehi! Piano!', 'Ohi! C’ero anch’io, qui!', 'Oh, ma guarda che roba.', 'Ahia. Occhio, dai!'],
  caduta: ['Ahia!', 'Ohi, ohi, ohi.', 'Mamma mia, che botta.', 'Sono vivo. Sono vivo.', 'Questa la racconto diversa.'],
}
/** Scelte che sono un gesto, non parole. */
export const GESTI = new Set(['Scappo', 'Me la filo', 'Spingo via', 'Non dire niente', 'Sto zitto', 'Neve in faccia', 'Ti sfido', 'Restituisci'])
/** Il motivo per cui qualcuno ti ha parlato (parlata.js) → che cosa risponde Bomba. */
export const PERCHE = {
  sfiorato: 'scusa', scuolaPiano: 'scusa', passaPiano: 'scusa', sentieroBrontola: 'scusa', 'gli arrivi addosso': 'scusa', urtato: 'scontro', 'gli sei finito addosso': 'scontro',
  rinfaccia: 'insulto', borbotta: 'insulto', nega: 'insulto', nonbasta: 'insulto', sentieroSalutaTe: 'saluto', eccoti: 'saluto', saputo: 'saluto',
  tuATerra: 'bene', tuInPiedi: 'grazie', grazie: 'grazie', offre: 'grazie', avvisa: 'grazie', copre: 'grazie', posto: 'grazie', superato: 'sfida', ripassa: 'sfida', pattugliaPiano: 'agente', pattugliaFermo: 'agente',
  chiedeMano: 'aiuto', chiedeMale: 'aiuto', grazieMano: 'prego', grazieMale: 'prego', riconosce: 'scusa',
}
