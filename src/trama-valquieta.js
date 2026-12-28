// Capitolo primo, «Timbrare»: Bomba lavora per la Valquieta, l'azienda che in valle decide posti, stanze e permessi. Solo dati e battute, come trama.js.
// Le scelte restano in x.scelte: registro (0 ha detto zero, 1 ha detto sette), nastro (0 a Loris, 1 a Thea). x.fatte: le missioni finite.
// Bomba parla anche lui: ['bomba', …] non ha bisogno di essere in scena, è chi gioca.
const SI = (figura, parole) => ({ scelte: [['tempo', 'Dopo', 'no'], [figura, parole, 'si']], muto: 'no' })
const accetta = ['#si', { fa: 'accetta' }, '>fine']
export const daThea = (x) => x.scelte.nastro !== 0

/** Il ricatto della Brandner: chiude il capitolo in tutti e due i casi. */
const FIRMA = [
  ['ilse', 'Guarda i registri. Da ottobre ogni zero porta la tua firma.', { g: 'indica', u: 'serio' }],
  { se: (x) => x.scelte.registro !== 1, va: 'soloZeri' }, ['ilse', 'Il sette l’ho corretto io. Prego.', { g: 'annuisce', u: 'sornione' }],
  '#soloZeri', ['ilse', 'Se un giorno la montagna viene giù, cercheranno te.', { g: 'calma', u: 'serio', p: 'primo' }],
  ['ilse', 'Finché timbri per me, nessuno cerca nessuno.', { g: 'annuisce', u: 'sornione' }],
]

export const VALQUIETA = [
  { id: 'timbro', atto: 0, capitolo: 1, titolo: 'Il palo quattro', chi: 'ilse', figura: 'tempo', dove: { pista: 'Enzian II', s: 30, lato: 6 }, dopo: [], impara: 'Fermarsi dove vuoi tu: si comincia a frenare prima.',
    proposta: [
      ['ilse', 'Bombardino. Sei minuti di ritardo.', { g: 'orologio', u: 'serio' }], { scelte: [['ride', 'Solo Bomba', 'bomba'], ['scusa', 'Colpa mia', 'scuse']], muto: 'scuse' },
      '#bomba', ['ilse', 'Sul contratto c’è Bombardino. Bomba lo dicono al bar.', { g: 'conserte', u: 'sornione' }], '>poi',
      '#scuse', ['ilse', 'Nessuna colpa. Ti ho già segnato puntuale. Me lo ricordo io.', { g: 'annuisce', u: 'sornione' }],
      '#poi', ['ilse', 'Quattro pali da timbrare. Ti fermi, leggi il numero, vai avanti.', { g: 'spiega' }], ['ilse', 'La gente dorme tranquilla perché alla Valquieta i conti tornano.', { g: 'petto', u: 'serio' }],
      SI('tempo', 'Faccio il giro'), ...accetta, '#no', ['ilse', 'Quando vuoi. Il turno intanto l’ho già messo a tuo nome.', { g: 'spalle', u: 'sornione' }],
    ],
    tappe: [
      { tipo: 'ronda', da: 40, a: 620, punti: 4, secondi: 170, radio: [[4, 'ilse', 'Fermati accanto a ogni palo. Se tiri dritto resta un buco.']], ultimo: ['bomba', 'Segna sette. E ronza. Sarà la radio dei crucchi.'] },
      { scena: [
        ['ilse', 'Quattro timbri. Il quattro che cosa segnava?', { g: 'accusa', u: 'serio' }], { scelte: [['segreto', 'Zero', 'zero'], ['spia', 'Sette', 'sette']], muto: 'zero', t: 14 },
        '#sette', { fa: 'ricorda', cosa: 'registro', vale: 1 }, ['ilse', 'Il sette è un guasto. Lo zero è una decisione.', { g: 'dito', u: 'serio' }], '>poi',
        '#zero', { fa: 'ricorda', cosa: 'registro', vale: 0 }, ['ilse', 'Bravo. È quello che scriviamo tutti.', { g: 'annuisce', u: 'sornione' }],
        '#poi', ['bomba', 'Però ronzava.'], ['ilse', 'La montagna fa rumore. Noi la aiutiamo a stare zitta.', { g: 'calma', u: 'serio' }], ['ilse', 'La stanza te l’ho rinnovata fino ad aprile. Non ringraziare.', { g: 'annuisce', u: 'sornione' }],
      ] },
    ], premio: { monete: 50 } },

  { id: 'ronzio', atto: 0, capitolo: 1, titolo: 'Sotto la neve', chi: 'sepp', figura: 'spia', dove: { pista: 'Rinneralm II', s: 40, lato: -6 }, dopo: ['timbro'], impara: 'Adagio e sci puliti: chi gratta non sente la neve.',
    proposta: [
      ['sepp', 'Bomba. Lo senti anche tu?', { g: 'annuisce', de: 'Bomba. Hörst du das auch?' }], { scelte: [['no', 'Parla italiano', 'ita'], ['parla', 'Sì, ronza', 'ronza']], muto: 'ita' },
      '#ita', ['sepp', 'Io di lingue ne parlo due. Tu ti sei fermato a una e mezza.', { g: 'ride', u: 'felice' }], '>poi', '#ronza', ['sepp', 'Allora hai anche le orecchie. Finora conoscevo solo la bocca.', { g: 'ride', u: 'sornione' }],
      '#poi', ['sepp', 'C’è qualcosa sotto la neve. Di notte mi trema la Brunhilde.', { g: 'indica', u: 'serio' }], ['sepp', 'Scendi adagio e ascolta. Se corri senti solo te stesso.', { g: 'spiega', u: 'sornione' }],
      SI('spia', 'Ascolto io'), ...accetta, '#no', ['sepp', 'Va bene. Tanto domani ronza ancora.', { g: 'spalle' }],
    ],
    tappe: [
      { tipo: 'ascolto', da: 50, a: 560, fonti: 1, radio: [[6, 'sepp', 'Più i colpi sono fitti, più sei vicino. Poi fermati sopra.']], trovata: ['bomba', 'Un palo della Valquieta. Arrivano fin sotto la neve.'] },
      { tipo: 'ascolto', da: 560, a: 1260, fonti: 2, radio: [[10, 'sepp', 'Ce ne sono altri. Uno di qua e uno di là.']], trovata: ['bomba', 'Eccone un altro. E questo ha un cavo nuovo.'] },
      { chi: ['thea', 'sepp'], scena: [
        ['thea', 'Giù le mani. Quel cavo costa più della tua giacca.', { g: 'accusa', u: 'seccato' }], ['bomba', 'Eccola, la spia dei crucchi.'],
        ['thea', 'Sono nata a Vipiteno. La spia sei tu, con il loro badge.', { g: 'conserte', u: 'sornione' }], ['sepp', 'Uno a zero.', { g: 'ride', u: 'felice', p: 'due', de: 'Eins zu null.' }],
        ['thea', 'Mi chiamo Thea. Questi pali li ho disegnati io.', { g: 'petto', u: 'serio' }], ['thea', 'Fanno vibrare la neve finché si assesta. Doveva tenerla ferma.', { g: 'spiega', u: 'serio' }],
        ['thea', 'Poi hanno alzato la potenza, per vedere quando si stacca.', { g: 'nega', u: 'triste', p: 'primo' }], { se: (x) => x.scelte.registro !== 1, va: 'zero' },
        ['thea', 'Ho letto il tuo sette, prima che sparisse. È l’unico numero vero.', { g: 'annuisce', u: 'felice' }], '>poi', '#zero', ['thea', 'Sul registro il quattro fa zero. C’è la tua firma.', { g: 'dito', u: 'seccato' }],
        '#poi', ['thea', 'Qui dentro c’è tutto. A me frugano lo zaino. A te no.', { g: 'aiuto', u: 'preoccupato' }], ['bomba', 'Perché sono simpatico.'], ['thea', 'Perché credono che tu non capisca.', { g: 'spalle', u: 'sornione' }],
      ] },
    ], premio: { monete: 60 } },

  { id: 'fianco', atto: 0, capitolo: 1, titolo: 'Fare finta di niente', chi: 'kassian', figura: 'sci', dove: { pista: 'Rinneralm I', s: 40, lato: 7 }, dopo: ['ronzio'], impara: 'Tieni il passo di un altro: più tonda la curva, più dura.',
    proposta: [
      ['kassian', 'Bomba. Scendo anch’io, ti faccio compagnia.', { g: 'annuisce', u: 'serio' }], { scelte: [['no', 'Vado solo', 'solo'], ['calma', 'Volentieri', 'bene']], muto: 'bene' },
      '#solo', ['kassian', 'Non era una domanda.', { g: 'conserte', u: 'serio' }], '>poi', '#bene', ['kassian', 'Gentile. Di solito a quest’ora ti lamenti dei canederli.', { g: 'testa', u: 'sornione' }],
      '#poi', ['bomba', 'La cassetta di Thea ronza nello zaino. Come un frigo.'], ['kassian', 'Stammi vicino. Chi scappa ha fretta, chi resta indietro ha paura.', { g: 'dito', u: 'serio' }],
      SI('sci', 'Andiamo'), ...accetta, '#no', ['kassian', 'Aspetto. Oggi ho in lista solo te.', { g: 'orologio' }],
    ],
    tappe: [
      { tipo: 'fianco', chi: 'kassian', da: 50, a: 430, radio: [[70, 'kassian', 'Quanto paghi di stanza? Ah, già. Ci pensa la Brandner.'], [230, 'kassian', 'Anche al mutuo di casa mia. Pensa a tutto lei.']] },
      { tipo: 'fianco', chi: 'kassian', da: 430, a: 820, radio: [[60, 'kassian', 'Manca una cassetta. Grande così, sta in uno zaino.'], [220, 'kassian', 'Dicono che la Thea parli troppo. Io dico che parla bene.']] },
      { scena: [
        ['kassian', 'Il tuo zaino ronza.', { g: 'accusa', u: 'serio' }], { scelte: [['ride', 'È una piadina', 'piada'], ['segreto', 'Non sento niente', 'niente']], muto: 'niente' },
        '#piada', ['kassian', 'Da noi il pane sta zitto. Si vede che è pane migliore.', { g: 'ride', u: 'sornione' }], '>poi', '#niente', ['kassian', 'Strano. Neanch’io.', { g: 'annuisce', u: 'serio' }],
        '#poi', ['kassian', 'Ho finito il turno due minuti fa. Quello che vedo adesso è mio.', { g: 'orologio', u: 'serio' }], ['kassian', 'Domani però ricomincio. E domani corro.', { g: 'dito', u: 'serio', p: 'primo' }],
        ['bomba', 'Grazie. Cioè… danke.'], ['kassian', 'Lascia stare. Detto così è una multa.', { g: 'nega', u: 'sornione' }],
      ] },
    ], premio: { monete: 70 } },

  { id: 'nastro', atto: 0, capitolo: 1, titolo: 'Uno dei nostri', chi: 'loris', figura: 'segreto', dove: { pista: 'Saxner II', s: 620, lato: 7 }, dopo: ['fianco'], impara: 'Leggeri sulla neve carica, o veloci fra gli ostacoli.',
    proposta: [
      ['loris', 'Bomba! Finalmente uno di casa!', { g: 'saluta', u: 'felice' }], ['loris', 'Apro una piadineria quassù. Vipiteno la conquistiamo col crudo.', { g: 'petto', u: 'felice' }],
      { scelte: [['brinda', 'E squacquerone', 'crudo'], ['soldi', 'Chi paga?', 'paga']], muto: 'crudo' }, '#crudo', ['bomba', 'Un anno, e qui nessuno dice più canederli.'], '>poi',
      '#paga', ['loris', 'Un socio, gente della valle. Oh, adesso fai domande da crucco?', { g: 'gratta', u: 'sornione' }],
      '#poi', ['loris', 'So della cassetta. Dalla a me, conosco un giornalista a Rimini.', { g: 'aiuto', u: 'sornione' }], SI('segreto', 'Parliamone'), ...accetta, '#no', ['loris', 'Pensaci. Fra romagnoli ci si fida, no?', { g: 'spalle', u: 'sornione' }],
    ],
    tappe: [
      { chi: ['loris', 'thea'], scena: [
        ['thea', 'Prima chiedigli chi gli paga l’affitto.', { g: 'accusa', u: 'seccato', p: 'due' }], ['loris', 'La senti? Arrivano e vogliono comandare.', { g: 'indica', u: 'seccato' }], ['thea', 'Io sono arrivata trent’anni fa, in ospedale. Tu in ottobre.', { g: 'conserte', u: 'sornione' }],
        { scelte: [['soldi', 'A Loris', 'loris'], ['cuore', 'A Thea', 'thea']], muto: 'thea', t: 16 },
        '#loris', { fa: 'ricorda', cosa: 'nastro', vale: 0 }, ['thea', 'Hai scelto l’accento. Spero che ti basti.', { g: 'nega', u: 'triste' }], ['loris', 'Grande! Scendi tu, io taglio dal bosco. Se vedi Kassian, corri.', { g: 'pugno', u: 'felice' }], '>fine',
        '#thea', { fa: 'ricorda', cosa: 'nastro', vale: 1 }, ['loris', 'A una crucca? E a tua madre chi glielo dice?', { g: 'testa', u: 'stupito' }], ['bomba', 'Mia madre guarda chi paga il conto. Tu non hai risposto.'],
        ['thea', 'Stanno provando i pali. Il pendio è carico: sci piatti, niente strappi.', { g: 'calma', u: 'preoccupato' }],
      ] },
      { se: (x) => !daThea(x), tipo: 'fuga', chi: 'kassian', da: 640, a: 1160, dietro: 50, bravura: 0.8, radio: [[8, 'kassian', 'Fermati, Bomba. Oggi il turno ce l’ho.'], [190, 'loris', 'Passa dove mancano le casse! Non voltarti!']] },
      { se: daThea, tipo: 'leggero', da: 640, a: 1160, radio: [[6, 'thea', 'Quando ronza, sci piatti e lascia correre.'], [250, 'thea', 'Così. Piano non vuol dire fermo.']] },
      { se: (x) => !daThea(x), chi: ['ilse', 'loris'], scena: [
        ['ilse', 'Grazie della cassetta, Bomba. Loris è sempre puntuale.', { g: 'applaude', u: 'sornione' }], ['loris', 'Non guardarmi così. La piastra costa, e lei anticipa.', { g: 'spalle', u: 'triste', p: 'due' }],
        ['bomba', 'E il giornalista di Rimini?'], ['loris', 'È mio cugino. Scrive gli annunci delle case.', { g: 'gratta', u: 'triste' }], ...FIRMA, ['bomba', 'L’unico che mi ha fregato parla come me.'],
      ] },
      { se: daThea, chi: ['thea', 'ilse'], scena: [
        ['thea', 'Lo senti? Adesso tace. Hanno spento la prova.', { g: 'calma', u: 'stupito' }], ['thea', 'Qui metto le bandiere. Chi scende deve sapere dove non andare.', { g: 'indica', u: 'serio' }], ['bomba', 'Danke. Questa l’ho detta bene?'], ['thea', 'No. Ma si è capito.', { g: 'ride', u: 'felice' }],
        ['ilse', 'Che bella coppia. Thea, ci mancavi alla mensa.', { g: 'applaude', u: 'sornione', p: 'due' }], ...FIRMA, ['thea', 'Allora i registri li riscriviamo. Una riga per volta.', { g: 'pugno', u: 'serio' }],
      ] },
    ], premio: { monete: 80, tuta: 'turno', piu: (x) => (daThea(x) ? 0 : 100) } },
]

/** Quello che la scelta lascia sulla montagna: chi ci trovi da allora, che cosa ha messo lì, e che cosa ti dice se lo saluti. */
export const PRESENZE = {
  0: { chi: 'loris', pista: 'Saxner II', s: 1230, lato: 13, cose: [{ tipo: 'baracchino', ds: -2, dl: 2.6 }], dice: [
    { se: (x) => !!x.detto, va: 'ancora' }, ['loris', 'Crudo e squacquerone. Offre la casa. Cioè, la Brandner.', { g: 'spalle', u: 'triste' }], ['bomba', 'È buona. Mi dà fastidio che sia buona.'], '>fine',
    '#ancora', { se: (x) => !x.fatte.ladro, va: 'calmo' }, ['loris', 'Dopo la valanga mi hanno detto di dire che era il vento.', { g: 'gratta', u: 'triste' }], '>fine', '#calmo', ['loris', 'I primi clienti? Tutti tedeschi. Fanno la fila e ringraziano.', { g: 'ride', u: 'sornione' }] ] },
  1: { chi: 'thea', pista: 'Saxner II', s: 1230, lato: 13, cose: [{ tipo: 'porta', ds: -60, dl: 1 }, { tipo: 'porta', ds: -30, dl: 1 }, { tipo: 'porta', ds: 24, dl: 1 }, { tipo: 'cassa', ds: 1, dl: 2 }], dice: [
    { se: (x) => !!x.detto, va: 'ancora' }, ['thea', 'Oggi segna tre. Se senti ronzare, stai alla larga dalle bandiere.', { g: 'indica', u: 'serio' }], ['bomba', 'E se non sento?'], ['thea', 'Allora chiudi la bocca un momento. Di solito aiuta.', { g: 'ride', u: 'sornione' }], '>fine',
    '#ancora', { se: (x) => !x.fatte.ladro, va: 'calmo' }, ['thea', 'La valanga è partita dal palo quattro. Ho il tracciato.', { g: 'dito', u: 'serio' }], '>fine', '#calmo', ['thea', 'La tua pronuncia migliora. Adesso sembri solo raffreddato.', { g: 'ride', u: 'felice' }] ] },
}
/** La telefonata che apre il capitolo, una volta sola. */
export const CHIAMATA = ['ilse', 'Bombardino, il turno è cominciato. Ti aspetto sulla Enzian.']
