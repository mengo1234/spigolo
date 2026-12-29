// Capitolo primo, «Timbrare»: Bomba lavora per la Valquieta, l'azienda che in valle decide posti, stanze e permessi. Solo dati e battute, come trama.js.
// Le scelte restano in x.scelte: registro (0 ha detto zero, 1 ha detto sette), nastro (0 a Loris, 1 a Thea). x.fatte: le missioni finite.
// Bomba parla anche lui: ['bomba', …] non ha bisogno di essere in scena, è chi gioca.
const SI = (figura, parole) => ({ scelte: [['tempo', 'Dopo', 'no'], [figura, parole, 'si']], muto: 'no' })
const accetta = ['#si', { fa: 'accetta' }, '>fine']
export const daThea = (x) => x.scelte.nastro !== 0

/** Il ricatto della Brandner: chiude il capitolo in tutti e due i casi. */
const FIRMA = [
  ['ilse', 'Adesso guarda bene questi registri, Bomba. Da ottobre, sotto ogni zero, c’è la tua firma. Non la mia: la tua.', { g: 'indica', u: 'serio' }],
  { se: (x) => x.scelte.registro !== 1, va: 'soloZeri' }, ['ilse', 'Una volta avevi scritto sette. L’ho corretto io in zero, così sei in regola. Prego.', { g: 'annuisce', u: 'sornione' }],
  '#soloZeri', ['ilse', 'Se un giorno viene giù una valanga, chiederanno chi ha scritto che la neve era ferma. E verranno a cercare te.', { g: 'calma', u: 'serio', p: 'primo' }],
  ['bomba', 'Ma gli zeri me li hai fatti scrivere tu!'], ['ilse', 'E chi lo dice? C’è un foglio con il tuo nome, e poi c’è la tua parola. Secondo te a chi credono?', { g: 'spalle', u: 'serio' }], ['ilse', 'Ma perché dovrebbe succedere? Tu continua a timbrare, tieniti la stanza e non fare domande. Così stiamo bene tutti.', { g: 'annuisce', u: 'sornione' }],
]

export const VALQUIETA = [
  { id: 'timbro', atto: 0, capitolo: 1, titolo: 'Il palo quattro', chi: 'ilse', figura: 'tempo', dove: { pista: 'Enzian II', s: 30, lato: 6 }, dopo: [], impara: 'Fermarsi dove vuoi tu: si comincia a frenare prima.',
    proposta: [
      ['ilse', 'Bombardino, sei in ritardo di sei minuti. Il turno comincia alle otto, non quando ti svegli.', { g: 'orologio', u: 'serio' }], { scelte: [['ride', 'Solo Bomba', 'bomba'], ['scusa', 'Colpa mia', 'scuse']], muto: 'scuse' },
      '#bomba', ['ilse', 'Sul contratto c’è scritto Bombardino. Bomba te lo dicono al bar, e qui non siamo al bar.', { g: 'conserte', u: 'sornione' }], '>poi',
      '#scuse', ['ilse', 'Tranquillo, ti ho segnato puntuale lo stesso. Io i favori li faccio volentieri. Poi però me li ricordo.', { g: 'annuisce', u: 'sornione' }],
      '#poi', ['ilse', 'Sei qui da poco, quindi te lo rispiego. Io sono Ilse Brandner e dirigo la Valquieta: diamo lavoro a mezza valle.', { g: 'petto', u: 'serio' }], ['ilse', 'A te diamo anche la stanza. Per questo ci tengo che il lavoro sia fatto come dico io.', { g: 'calma', u: 'sornione' }], ['bomba', 'Sono venuto su dalla Romagna apposta per lavorare. Dimmi che cosa devo fare e lo faccio.'], ['ilse', 'Lungo questa pista ci sono quattro pali che misurano se la neve si muove. Ti fermi a ognuno, leggi il numero e timbri.', { g: 'spiega' }], ['bomba', 'E che numero devo trovare?'], ['ilse', 'Zero vuol dire che la neve è ferma e in paese si dorme tranquilli. Se leggi un altro numero non lo dici in giro: lo dici a me.', { g: 'petto', u: 'serio' }],
      SI('tempo', 'Faccio il giro'), ...accetta, '#no', ['ilse', 'Quando vuoi. Però il turno l’ho già messo a tuo nome: se non lo fai, resta scritto che mancavi tu.', { g: 'spalle', u: 'sornione' }],
    ],
    tappe: [
      { tipo: 'ronda', da: 40, a: 620, punti: 4, secondi: 170, radio: [[4, 'ilse', 'Fermati accanto a ogni palo. Se tiri dritto resta un buco.']], ultimo: ['bomba', 'Segna sette. E ronza. Sarà la radio dei crucchi.'] },
      { scena: [
        ['ilse', 'Quattro pali, quattro timbri. Bravo. Dimmi solo una cosa: il palo quattro che numero segnava?', { g: 'accusa', u: 'serio' }], { scelte: [['segreto', 'Zero', 'zero'], ['spia', 'Sette', 'sette']], muto: 'zero', t: 14 },
        '#sette', { fa: 'ricorda', cosa: 'registro', vale: 1 }, ['ilse', 'Sette non è possibile. Sarà un guasto del palo, ogni tanto succede. Tu sul registro scrivi zero.', { g: 'dito', u: 'serio' }], ['bomba', 'Ma io ho letto sette. Se scrivo zero, scrivo una cosa che non è vera.'], ['ilse', 'Se scrivi sette chiudono la pista, e domani venti persone restano a casa senza paga. Vuoi spiegarglielo tu?', { g: 'accusa', u: 'serio' }], '>poi',
        '#zero', { fa: 'ricorda', cosa: 'registro', vale: 0 }, ['ilse', 'Bravo. È quello che scriviamo tutti. Vedo che hai capito in fretta come si lavora qui.', { g: 'annuisce', u: 'sornione' }], ['bomba', 'Veramente c’era un sette. Ho detto zero perché mi sembrava la risposta che volevi.'], ['ilse', 'Appunto. Hai capito in fretta.', { g: 'annuisce', u: 'serio' }],
        '#poi', ['bomba', 'Va bene, zero. Però quel palo ronzava. Lo sentivo fin dentro gli scarponi.'], ['ilse', 'D’inverno ronza tutto, anche il mio frigo. Non è una cosa di cui ti devi preoccupare.', { g: 'calma', u: 'serio' }], ['ilse', 'A proposito, la stanza te l’ho rinnovata fino ad aprile. Non ringraziare: basta che continui così.', { g: 'annuisce', u: 'sornione' }], ['bomba', 'Io ho solo letto un numero, e mi regalano tre mesi di stanza. C’è qualcosa che non mi torna.'],
      ] },
    ], premio: { monete: 50 } },

  { id: 'ronzio', atto: 0, capitolo: 1, titolo: 'Sotto la neve', chi: 'sepp', figura: 'spia', dove: { pista: 'Rinneralm II', s: 40, lato: -6 }, dopo: ['timbro'], impara: 'Adagio e sci puliti: chi gratta non sente la neve.',
    proposta: [
      ['sepp', 'Bomba. Lo senti anche tu?', { g: 'annuisce', de: 'Bomba. Hörst du das auch?' }], { scelte: [['no', 'Parla italiano', 'ita'], ['parla', 'Sì, ronza', 'ronza']], muto: 'ita' },
      '#ita', ['sepp', 'Io di lingue ne parlo due. Tu sei fermo a una e mezza, e la mezza è il dialetto.', { g: 'ride', u: 'felice' }], '>poi', '#ronza', ['sepp', 'Allora le orecchie ce l’hai. Al bar ti sento sempre parlare, pensavo avessi solo la bocca.', { g: 'ride', u: 'sornione' }],
      '#poi', ['sepp', 'Io sono Luis, guido il gatto delle nevi. Lei è la Brunhilde, e da un mese di notte mi trema tutta.', { g: 'indica', u: 'serio' }], ['bomba', 'Sarà vecchia. Tremo anch’io, la mattina.'], ['sepp', 'Non è lei. È la neve sotto che si muove. Qualcuno ci ha messo dentro qualcosa, e nessuno mi dice che cosa.', { g: 'nega', u: 'serio' }], ['bomba', 'Ieri un palo della Valquieta ronzava allo stesso modo. E la Brandner mi ha detto di lasciar perdere.'], ['sepp', 'Allora aiutami a trovarlo. Scendi adagio e ascolta: se corri, senti solo il vento nel casco.', { g: 'spiega', u: 'sornione' }],
      SI('spia', 'Ascolto io'), ...accetta, '#no', ['sepp', 'Va bene, come vuoi. Tanto domani ronza ancora, e io sono sempre qui.', { g: 'spalle' }],
    ],
    tappe: [
      { tipo: 'ascolto', da: 50, a: 560, fonti: 1, radio: [[6, 'sepp', 'Più i colpi sono fitti, più sei vicino. Poi fermati sopra.']], trovata: ['bomba', 'Un palo della Valquieta. Arrivano fin sotto la neve.'] },
      { tipo: 'ascolto', da: 560, a: 1260, fonti: 2, radio: [[10, 'sepp', 'Ce ne sono altri. Uno di qua e uno di là.']], trovata: ['bomba', 'Eccone un altro. E questo ha un cavo nuovo.'] },
      { chi: ['thea', 'sepp'], scena: [
        ['thea', 'Ehi, giù le mani da lì! Quel cavo costa più della tua giacca, e se lo strappi si accorgono che siamo qui.', { g: 'accusa', u: 'seccato' }], ['bomba', 'E questa chi è? La spia dei crucchi?'],
        ['thea', 'Sono nata a Vipiteno, in quell’ospedale laggiù. Se c’è una spia sei tu, che giri con il badge della Valquieta.', { g: 'conserte', u: 'sornione' }], ['sepp', 'Uno a zero.', { g: 'ride', u: 'felice', p: 'due', de: 'Eins zu null.' }],
        ['thea', 'Mi chiamo Thea, sono ingegnere. Fino a un mese fa lavoravo per loro, e questi pali li ho disegnati io.', { g: 'petto', u: 'serio' }], ['bomba', 'Allora spiegamelo tu, che cosa fanno. A me hanno detto solo di leggere il numero.'], ['thea', 'Fanno vibrare la neve pian piano, finché si assesta e non scivola più. Dovevano proteggere il paese dalle valanghe.', { g: 'spiega', u: 'serio' }],
        ['thea', 'Poi la Brandner ha fatto alzare la potenza. Adesso li usa al contrario: vuole sapere quanto serve per far partire una valanga.', { g: 'nega', u: 'triste', p: 'primo' }], ['bomba', 'Aspetta. Una valanga qui? Dove la gente scia?'], ['thea', 'Proprio qui. Zero vuol dire neve ferma. Da sette in su la neve si sta muovendo.', { g: 'annuisce', u: 'serio' }], { se: (x) => x.scelte.registro !== 1, va: 'zero' },
        ['thea', 'Ho visto il sette che avevi letto tu, prima che lo cancellassero. In tutto il registro è l’unico numero vero.', { g: 'annuisce', u: 'felice' }], '>poi', '#zero', ['thea', 'Sul registro, però, il palo quattro segna zero. E sotto quello zero c’è la tua firma.', { g: 'dito', u: 'seccato' }],
        '#poi', ['thea', 'In questa cassetta ci sono tutte le misure vere. Devo portarla a valle, ma a me controllano lo zaino ogni sera. A te no.', { g: 'aiuto', u: 'preoccupato' }], ['bomba', 'Si vede che a me vogliono bene. Sono simpatico.'], ['thea', 'No. È perché pensano che non capisci niente. Per una volta ci fa comodo.', { g: 'spalle', u: 'sornione' }], ['bomba', 'Va bene, dammi la cassetta. Però sia chiaro: lo faccio per la gente sotto, non per te.'], ['thea', 'Mi basta. Mettila in fondo allo zaino, e non farti fermare da nessuno.', { g: 'dito', u: 'serio' }],
      ] },
    ], premio: { monete: 60 } },

  { id: 'fianco', atto: 0, capitolo: 1, titolo: 'Fare finta di niente', chi: 'kassian', figura: 'sci', dove: { pista: 'Rinneralm I', s: 40, lato: 7 }, dopo: ['ronzio'], impara: 'Tieni il passo di un altro: più tonda la curva, più dura.',
    proposta: [
      ['kassian', 'Ciao, Bomba. Scendi a valle? Allora vengo anch’io, ti faccio compagnia.', { g: 'annuisce', u: 'serio' }], { scelte: [['no', 'Vado solo', 'solo'], ['calma', 'Volentieri', 'bene']], muto: 'bene' },
      '#solo', ['kassian', 'Non era una domanda. Me l’hanno chiesto dall’ufficio, quindi scendiamo insieme.', { g: 'conserte', u: 'serio' }], '>poi', '#bene', ['kassian', 'Che gentile. Di solito a quest’ora ti lamenti dei canederli e di noi che li facciamo.', { g: 'testa', u: 'sornione' }],
      '#poi', ['kassian', 'Io sono Kassian, faccio la sicurezza per la Valquieta. È sparita una cassetta con delle misure, e oggi controllo chi scende.', { g: 'petto', u: 'serio' }], ['bomba', 'Ecco, perfetto. Cerca la cassetta di Thea, e io ce l’ho nello zaino che ronza. Adesso devo fare finta di niente.'], ['kassian', 'Tu resta di fianco a me. Se scappi avanti o resti indietro, penso che hai qualcosa da nascondere.', { g: 'dito', u: 'serio' }],
      SI('sci', 'Andiamo'), ...accetta, '#no', ['kassian', 'Aspetto. Oggi sulla lista ho solo il tuo nome, quindi di tempo ne ho.', { g: 'orologio' }],
    ],
    tappe: [
      { tipo: 'fianco', chi: 'kassian', da: 50, a: 430, radio: [[70, 'kassian', 'Quanto paghi di stanza? Ah, già. Ci pensa la Brandner.'], [230, 'kassian', 'Anche al mutuo di casa mia. Pensa a tutto lei.']] },
      { tipo: 'fianco', chi: 'kassian', da: 430, a: 820, radio: [[60, 'kassian', 'Manca una cassetta. Grande così, sta in uno zaino.'], [220, 'kassian', 'Dicono che la Thea parli troppo. Io dico che parla bene.']] },
      { scena: [
        ['kassian', 'Bomba, fermati un momento. Il tuo zaino ronza.', { g: 'accusa', u: 'serio' }], { scelte: [['ride', 'È una piadina', 'piada'], ['segreto', 'Non sento niente', 'niente']], muto: 'niente' },
        '#piada', ['kassian', 'Una piadina che ronza. Da noi il pane sta zitto. Si vede che lo cuociamo meglio.', { g: 'ride', u: 'sornione' }], '>poi', '#niente', ['kassian', 'Strano, perché si sente benissimo. Però se non lo senti tu, non lo sento neanch’io.', { g: 'annuisce', u: 'serio' }],
        '#poi', ['kassian', 'Guarda l’ora: ho finito il turno due minuti fa. Adesso sono solo uno che scia, e uno che scia non controlla gli zaini.', { g: 'orologio', u: 'serio' }], ['bomba', 'Ma tu lo sai, che cosa c’è dentro?'], ['kassian', 'So che i miei abitano qui sotto, e che da un mese la notte tremano i vetri. Il resto non lo voglio sapere.', { g: 'nega', u: 'preoccupato' }], ['kassian', 'Però domani alle sei torno in servizio, e domani lo zaino lo apro. Fai in modo che sia vuoto.', { g: 'dito', u: 'serio', p: 'primo' }],
        ['bomba', 'Grazie, Kassian. Cioè, danke. Si dice così, no?'], ['kassian', 'Lascia stare. Detto con quell’accento dovrei farti la multa.', { g: 'nega', u: 'sornione' }],
      ] },
    ], premio: { monete: 70 } },

  { id: 'nastro', atto: 0, capitolo: 1, titolo: 'Uno dei nostri', chi: 'loris', figura: 'segreto', dove: { pista: 'Saxner II', s: 620, lato: 7 }, dopo: ['fianco'], impara: 'Leggeri sulla neve carica, o veloci fra gli ostacoli.',
    proposta: [
      ['loris', 'Bomba! Finalmente uno di casa! Sono Loris, di Cesenatico. Qua non mi capisce nessuno!', { g: 'saluta', u: 'felice' }], ['loris', 'Apro una piadineria proprio qui, in mezzo alla pista. Vipiteno la conquistiamo così, col crudo e lo squacquerone.', { g: 'petto', u: 'felice' }],
      { scelte: [['brinda', 'E squacquerone', 'crudo'], ['soldi', 'Chi paga?', 'paga']], muto: 'crudo' }, '#crudo', ['bomba', 'Dammi un anno di piadina, e qui nessuno si ricorda più che cos’è un canederlo.'], '>poi',
      '#paga', ['loris', 'Un socio, uno della valle. Mi anticipa l’affitto e tutto il resto. Oh, ma adesso fai le domande come i crucchi?', { g: 'gratta', u: 'sornione' }],
      '#poi', ['bomba', 'Io intanto ho un problema. Devo portare via una cosa di nascosto, e Kassian domani mi apre lo zaino.'], ['loris', 'Senti, so che hai la cassetta con le misure. Dalla a me: conosco un giornalista a Rimini, e domani è su tutti i giornali.', { g: 'aiuto', u: 'sornione' }], SI('segreto', 'Parliamone'), ...accetta, '#no', ['loris', 'Pensaci pure. Però fra romagnoli ci si fida, no? Se non ci aiutiamo fra noi, quassù chi ci aiuta?', { g: 'spalle', u: 'sornione' }],
    ],
    tappe: [
      { chi: ['loris', 'thea'], scena: [
        ['thea', 'Bomba, aspetta. Prima di dargli la cassetta, chiedigli chi gli paga l’affitto del locale.', { g: 'accusa', u: 'seccato', p: 'due' }], ['loris', 'Ma la senti? Questi arrivano e vogliono subito comandare. Dai retta a me, che parlo come te.', { g: 'indica', u: 'seccato' }], ['thea', 'Io qui ci sono arrivata trent’anni fa, quando sono nata. Tu sei arrivato in ottobre, con un furgone.', { g: 'conserte', u: 'sornione' }], ['thea', 'In quella cassetta c’è la prova che i pali muovono la neve. Se finisce nelle mani sbagliate, non ci crede più nessuno.', { g: 'spiega', u: 'preoccupato' }], ['loris', 'Decidi, Bomba. O ti fidi di uno di casa, o ti fidi di una che conosci da due giorni.', { g: 'aiuto', u: 'serio' }],
        { scelte: [['soldi', 'A Loris', 'loris'], ['cuore', 'A Thea', 'thea']], muto: 'thea', t: 16 },
        '#loris', { fa: 'ricorda', cosa: 'nastro', vale: 0 }, ['thea', 'La dai a lui perché parla come te. Va bene, è una tua scelta. Spero solo che tu abbia ragione.', { g: 'nega', u: 'triste' }], ['loris', 'Grande, Bomba! Io la porto giù dal bosco, tu scendi dalla pista così guardano te. Se vedi Kassian, corri!', { g: 'pugno', u: 'felice' }], '>fine',
        '#thea', { fa: 'ricorda', cosa: 'nastro', vale: 1 }, ['loris', 'La dai a lei? A una crucca, e non a me? E a tua madre chi glielo racconta?', { g: 'testa', u: 'stupito' }], ['bomba', 'Mia madre mi ha insegnato a guardare sempre chi paga il conto. E tu, Loris, chi paga il tuo non me l’hai detto.'],
        ['thea', 'Dobbiamo scendere adesso, e stanno provando i pali. Il pendio può partire: tieni gli sci piatti e non fare movimenti bruschi.', { g: 'calma', u: 'preoccupato' }],
      ] },
      { se: (x) => !daThea(x), tipo: 'fuga', chi: 'kassian', da: 640, a: 1160, dietro: 50, bravura: 0.8, radio: [[8, 'kassian', 'Fermati, Bomba. Oggi il turno ce l’ho.'], [190, 'loris', 'Passa dove mancano le casse! Non voltarti!']] },
      { se: daThea, tipo: 'leggero', da: 640, a: 1160, radio: [[6, 'thea', 'Quando ronza, sci piatti e lascia correre.'], [250, 'thea', 'Così, bravo. Non fermarti adesso.']] },
      { se: (x) => !daThea(x), chi: ['ilse', 'loris'], scena: [
        ['ilse', 'Grazie della cassetta, Bomba. Loris me l’ha portata subito, è sempre molto puntuale.', { g: 'applaude', u: 'sornione' }], ['bomba', 'Loris, dimmi che non è vero. L’hai data a lei?'], ['loris', 'Non guardarmi così. Il locale, la piastra, il furgone: ha anticipato tutto lei. Come facevo a dirle di no?', { g: 'spalle', u: 'triste', p: 'due' }],
        ['bomba', 'E il giornalista di Rimini?'], ['loris', 'Il giornalista è mio cugino. E poi non fa proprio il giornalista: scrive gli annunci delle case in vendita.', { g: 'gratta', u: 'triste' }], ...FIRMA, ['bomba', 'Io ce l’avevo con quelli che parlano tedesco. E mi ha fregato l’unico che parla come me.'],
      ] },
      { se: daThea, chi: ['thea', 'ilse'], scena: [
        ['thea', 'Senti che silenzio? Prima ronzava tutto. Vuol dire che hanno spento la prova, per oggi è finita.', { g: 'calma', u: 'stupito' }], ['thea', 'Io adesso metto qui delle bandiere. Così chi scende vede dove la neve è pericolosa e ci gira intorno.', { g: 'indica', u: 'serio' }], ['bomba', 'Danke, Thea. Questa almeno l’ho detta bene?'], ['thea', 'No, per niente. Però si è capito, ed è già qualcosa.', { g: 'ride', u: 'felice' }],
        ['ilse', 'Ma che bella coppia. Thea, alla mensa sentiamo la tua mancanza. E tu, Bomba, non dovresti essere al lavoro?', { g: 'applaude', u: 'sornione', p: 'due' }], ...FIRMA, ['thea', 'Non può cancellare quello che abbiamo misurato. Quei registri li riscriviamo giusti, una riga per volta.', { g: 'pugno', u: 'serio' }],
      ] },
    ], premio: { monete: 80, tuta: 'turno', piu: (x) => (daThea(x) ? 0 : 100) } },
]

/** Quello che la scelta lascia sulla montagna: chi ci trovi da allora, che cosa ha messo lì, e che cosa ti dice se lo saluti. */
export const PRESENZE = [
  { quando: (T) => !!T.fatte.nastro && !daThea(T), chi: 'loris', pista: 'Saxner II', s: 1230, lato: 13, cose: [{ tipo: 'baracchino', ds: -2, dl: 2.6 }], dice: [
    { se: (x) => !!x.detto, va: 'ancora' }, ['loris', 'Crudo e squacquerone, tieni. Offre la casa. Cioè, a dire la verità offre la Brandner.', { g: 'spalle', u: 'triste' }], ['bomba', 'È buona. Mi hai venduto, e la piadina è pure buona. Mi dà proprio fastidio.'], '>fine',
    '#ancora', { se: (x) => !x.fatte.ladro, va: 'calmo' }, ['loris', 'Dopo la valanga è venuta la Brandner. Mi ha chiesto di raccontare ai clienti che è stato il vento.', { g: 'gratta', u: 'triste' }], ['bomba', 'E tu che cosa racconti?'], ['loris', 'Io racconto il menù. Non dormo bene, Bomba.', { g: 'nega', u: 'triste' }], '>fine', '#calmo', ['loris', 'Lo sai chi sono i miei clienti? Tutti tedeschi. Fanno la fila, pagano e ringraziano. Mai visti dei clienti così.', { g: 'ride', u: 'sornione' }] ] },
  { quando: (T) => !!T.fatte.nastro && daThea(T), chi: 'thea', pista: 'Saxner II', s: 1230, lato: 13, cose: [{ tipo: 'porta', ds: -60, dl: 1 }, { tipo: 'porta', ds: -30, dl: 1 }, { tipo: 'porta', ds: 24, dl: 1 }, { tipo: 'cassa', ds: 1, dl: 2 }], dice: [
    { se: (x) => !!x.detto, va: 'ancora' }, ['thea', 'Oggi il palo segna tre. Non è zero, ma si può sciare. Se senti ronzare, resta lontano dalle bandiere.', { g: 'indica', u: 'serio' }], ['bomba', 'E se non sento niente, come faccio a saperlo?'], ['thea', 'Allora chiudi la bocca un momento. Di solito aiuta.', { g: 'ride', u: 'sornione' }], '>fine',
    '#ancora', { se: (x) => !x.fatte.ladro, va: 'calmo' }, ['thea', 'Ho controllato le misure: la valanga è partita dal palo quattro. Proprio quello che sul registro segna zero.', { g: 'dito', u: 'serio' }], ['bomba', 'E quello zero porta la mia firma. Lo so.'], ['thea', 'Allora sai anche che cosa dobbiamo sistemare.', { g: 'annuisce', u: 'serio' }], '>fine', '#calmo', ['thea', 'Lo sai che la tua pronuncia migliora? Quando parli tedesco, adesso, sembri solo molto raffreddato.', { g: 'ride', u: 'felice' }] ] },
]
/** La telefonata che apre il capitolo, una volta sola. */
export const CHIAMATA = ['ilse', 'Bombardino, il turno è cominciato. Ti aspetto sulla Enzian.']
