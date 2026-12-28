// Capitoli cinque e sei: «Giovedì» e «La firma». L'azienda vuole staccare un versante intero, e i registri li ha firmati Bomba. Solo dati e battute.
// Le scelte: giacca (1 ha preso il posto di Kassian), loris (1 lo ha tirato fuori dalla neve). Con milo decidono chi firma insieme a Bomba.
const SI = (figura, parole) => ({ scelte: [['tempo', 'Dopo', 'no'], [figura, parole, 'si']], muto: 'no' })
const accetta = ['#si', { fa: 'accetta' }, '>fine']
/** Quanti, fra quelli che potevano voltarti le spalle, firmano con te: da 0 a 3. */
export const alleati = (x) => (x.scelte.giacca !== 1 ? 1 : 0) + (x.scelte.loris === 1 ? 1 : 0) + (x.scelte.milo === 1 ? 1 : 0)

export const FIRMA = [
  // ───────── Capitolo quinto: Giovedì
  { id: 'giacca', atto: 0, capitolo: 5, titolo: 'La giacca buona', chi: 'ilse', figura: 'soldi', dove: { pista: 'Kalcher Alm III', s: 40, lato: 7 }, dopo: ['nastro', 'finale'], impara: 'Seguire una linea precisa: piccole correzioni, presto.',
    proposta: [
      ['ilse', 'Della gara parlano tutti. Anche troppo.', { g: 'conserte', u: 'sornione' }], ['ilse', 'Kassian da lunedì va in magazzino. Il suo posto è libero.', { g: 'spiega', u: 'serio' }],
      { scelte: [['soldi', 'Quanto danno?', 'soldi'], ['calma', 'E lui?', 'lui']], muto: 'lui' }, '#soldi', ['ilse', 'Il doppio. E la stanza con la finestra.', { g: 'annuisce', u: 'sornione' }], '>poi',
      '#lui', ['ilse', 'In magazzino sta al caldo. Non fare quella faccia.', { g: 'spalle', u: 'serio' }], '#poi', ['ilse', 'Prima però c’è un cavo da tirare. Dritto, se ci riesci.', { g: 'indica', u: 'sornione' }],
      SI('tempo', 'Lo tiro'), ...accetta, '#no', ['ilse', 'Pensaci. Ma a me serve uno entro giovedì.', { g: 'orologio', u: 'serio' }],
    ],
    tappe: [
      { tipo: 'filo', da: 60, a: 560, largo: 3.2, onda: 38, radio: [[6, 'ilse', 'Segui i paletti e non strattonare. Quel cavo costa.'], [300, 'bomba', 'Un altro cavo. Ma quanti pali ci mettono?']] },
      { chi: ['ilse', 'kassian'], scena: [
        ['ilse', 'Dritto. Vedi che quando vuoi?', { g: 'applaude', u: 'sornione' }], ['kassian', 'Il badge te lo do io. Così facciamo prima.', { g: 'aiuto', u: 'serio', p: 'due' }], ['ilse', 'Allora? La giacca è della tua misura.', { g: 'petto', u: 'sornione' }],
        { scelte: [['no', 'No, grazie', 'rifiuta'], ['soldi', 'La prendo', 'prende']], muto: 'rifiuta', t: 16 },
        '#prende', { fa: 'ricorda', cosa: 'giacca', vale: 1 }, ['kassian', 'Occhio alla zip. S’incastra.', { g: 'indica', u: 'triste' }], ['bomba', 'Kassian, io…'], ['kassian', 'Lascia stare. Hai una stanza da pagare anche tu.', { g: 'nega', u: 'serio' }], '>poi',
        '#rifiuta', { fa: 'ricorda', cosa: 'giacca', vale: 0 }, ['ilse', 'Peccato. La finestra la do a un altro.', { g: 'spalle', u: 'seccato' }], ['kassian', 'Ma sei scemo? Era il doppio.', { g: 'testa', u: 'stupito' }], ['bomba', 'Eh. Me lo sto dicendo da solo.'],
        '#poi', ['ilse', 'Giovedì proviamo tutto il versante. Pista chiusa, nessuno in giro.', { g: 'calma', u: 'serio' }], ['bomba', 'Tutto? E perché?'],
        ['ilse', 'Una valanga ha svuotato il paese di mio padre. In una notte.', { g: 'petto', u: 'triste', p: 'primo' }], ['ilse', 'La prossima decido io quando scende.', { g: 'dito', u: 'serio' }],
      ] },
    ], premio: { monete: 90 } },

  { id: 'ufficio', atto: 0, capitolo: 5, titolo: 'Cercavo il bagno', chi: 'thea', figura: 'segreto', dove: { pista: 'Waldabfahrt', s: 40, lato: 6 }, dopo: ['giacca'], impara: 'Aspettare fermi, poi partire decisi: il tempo conta più della velocità.',
    proposta: [
      ['thea', 'Giovedì? Sei sicuro che ha detto giovedì?', { g: 'testa', u: 'preoccupato' }], ['bomba', 'Tutto il versante. Come se leggesse il menù.'], ['thea', 'I registri veri sono giù, in ufficio. Stanotte ci vai tu.', { g: 'indica', u: 'serio' }],
      { scelte: [['spia', 'Perché io?', 'io'], ['ride', 'Tu no?', 'tu']], muto: 'io' }, '#io', ['thea', 'Perché il tuo badge apre ancora. Il mio fa solo rumore.', { g: 'spalle', u: 'sornione' }], '>poi',
      '#tu', ['thea', 'Se vedono me chiamano i carabinieri. Se vedono te sbuffano.', { g: 'ride', u: 'sornione' }], '#poi', ['thea', 'Le guardie hanno la torcia. Passa quando si girano.', { g: 'calma', u: 'serio' }],
      SI('segreto', 'Ci vado'), ...accetta, '#no', ['thea', 'Va bene. Giovedì arriva lo stesso.', { g: 'conserte', u: 'preoccupato' }],
    ],
    tappe: [
      { tipo: 'passaggio', buio: true, da: 60, a: 500, guardie: ['p0', 'p3'], radio: [[4, 'thea', 'Torcia forte, ti vede. Torcia bassa, vai.']] },
      { tipo: 'passaggio', buio: true, da: 500, a: 840, guardie: ['p5', 'p3'], radio: [[8, 'bomba', 'Se mi beccano dico che cercavo il bagno.']] },
      { scena: [
        ['bomba', 'Eccoli. Pesano come un prosciutto.'], ['thea', 'Fammi vedere ottobre.', { g: 'aiuto', u: 'preoccupato' }], ['bomba', 'Aspetta. La prima firma non è la mia. È la tua.'], ['thea', '…Sì.', { g: 'gratta', u: 'triste', p: 'primo' }],
        { scelte: [['pugno', 'Mi hai usato', 'usato'], ['calma', 'Racconta', 'racconta']], muto: 'racconta' }, '#usato', ['thea', 'Anche. E mi dispiace. Però non solo.', { g: 'calma', u: 'triste' }], '>poi', '#racconta', ['thea', 'Ero contenta, capisci? Funzionava.', { g: 'nega', u: 'triste' }],
        '#poi', ['thea', 'Alla prima prova è venuta giù una malga. Vuota, per fortuna.', { g: 'spiega', u: 'triste' }], ['thea', 'Abbiamo scritto neve pesante. L’ho scritto io.', { g: 'petto', u: 'serio' }],
        ['bomba', 'Se escono questi fogli ci vai di mezzo anche tu.'], ['thea', 'Lo so. Portali fuori lo stesso.', { g: 'annuisce', u: 'serio' }],
      ] },
    ], premio: { monete: 100 } },

  { id: 'versante', atto: 0, capitolo: 5, titolo: 'Giovedì', chi: 'sepp', figura: 'aiuto', dove: { pista: 'Wasserfalleralm', s: 40, lato: 7 }, dopo: ['ufficio'], impara: 'Affiancare chi scia: stessa velocità, stessa linea.',
    proposta: [
      ['sepp', 'Hanno chiuso la pista. Ma sotto c’è ancora gente.', { g: 'indica', u: 'preoccupato' }], ['sepp', 'Il cartello è solo in italiano. Contento?', { g: 'conserte', u: 'seccato' }], ['bomba', '…No.'],
      ['sepp', 'Io salgo a spegnere. Tu scendi e mandali via tutti.', { g: 'aiuto', u: 'serio' }], SI('aiuto', 'Vado'), ...accetta, '#no', ['sepp', 'Come dopo? Bomba, muoviti.', { g: 'accusa', u: 'arrabbiato' }],
    ],
    tappe: [
      { tipo: 'raggiungi', da: 50, a: 560, secondi: 130, chi: ['p1', 'p2', 'p4', 'p5'], perde: 'C’era ancora gente sotto', radio: [[4, 'sepp', 'Affiancali e diglielo in faccia. Achtung lo capiscono tutti.']], frasi: { p1: 'Chiusa? Ma il cartello non si capiva.', p2: 'Va bene, scendo subito. Grazie.', p4: 'Danke. Prendo mio marito e andiamo.', p5: 'Oh, okay. Vado, vado.' } },
      { tipo: 'valanga', da: 'qui', per: 300, dietro: 46, radio: [[2, 'sepp', 'Non si spegne! Viene giù! Dritto, Bomba!']] },
      { chi: ['loris', 'ilse'], scena: [
        ['loris', 'Bomba! Qua! Ero nel furgone. Il furgone non c’è più.', { g: 'aiuto', u: 'triste' }], ['loris', 'Ho la gamba nella neve. Tirami, dai.', { g: 'aiuto', u: 'preoccupato' }],
        { scelte: [['no', 'Aspetta il soccorso', 'aspetta'], ['aiuto', 'Vieni qua', 'tira']], muto: 'tira' },
        '#aspetta', { fa: 'ricorda', cosa: 'loris', vale: 0 }, ['loris', 'Eh. Me la sono cercata.', { g: 'gratta', u: 'triste' }], ['bomba', 'Stanno arrivando. Copriti.'], '>poi',
        '#tira', { fa: 'ricorda', cosa: 'loris', vale: 1 }, { se: (x) => x.scelte.nastro !== 0, va: 'quasi' }, ['loris', 'Perché lo fai? Io ti ho venduto.', { g: 'testa', u: 'stupito' }], '>tirato', '#quasi', ['loris', 'Perché lo fai? Io ti avrei venduto.', { g: 'testa', u: 'stupito' }],
        '#tirato', ['bomba', 'Perché pesi poco. Dai, spingi.'], ['loris', 'Le ricevute della Brandner ce le ho ancora. Tutte.', { g: 'petto', u: 'serio' }],
        '#poi', ['ilse', 'Non doveva arrivare fin qui.', { g: 'testa', u: 'stupito' }], ['bomba', 'C’era gente, Ilse.'], ['ilse', 'Sul registro la pista era vuota.', { g: 'nega', u: 'serio' }], ['bomba', 'E chi l’ha firmato?'], ['ilse', 'Tu, Bomba. Come sempre.', { g: 'indica', u: 'triste', p: 'primo' }],
      ] },
    ], premio: { monete: 120 } },

  // ───────── Capitolo sesto: La firma
  { id: 'squadra', atto: 0, capitolo: 6, titolo: 'Gente che c’era', chi: 'toni', figura: 'parla', dove: { pista: 'Rinneralm II', s: 40, lato: 7 }, dopo: ['versante'], impara: 'Raggiungere senza tagliare la strada: si arriva di fianco.',
    proposta: [
      ['toni', 'Domani in paese c’è l’assemblea. Viene anche la Brandner.', { g: 'spiega', u: 'serio' }], ['toni', 'Da solo ti mangiano, Bomba. Porta qualcuno che firmi con te.', { g: 'dito', u: 'serio' }], ['bomba', 'Scommetto che parlano tutti tedesco.'], ['toni', 'Parlano. Che è già tanto.', { g: 'ride', u: 'sornione' }],
      SI('parla', 'Li cerco'), ...accetta, '#no', ['toni', 'Dormici su. Ma poco.', { g: 'annuisce', u: 'serio' }],
    ],
    tappe: [
      { tipo: 'raggiungi', da: 50, a: 1150, secondi: 230, chi: ['sepp', 'greta', 'fumagalli', 'cardamone'], perde: 'Sono andati via tutti', radio: [[4, 'toni', 'Sono in giro sulla Rinneralm. Mettiti di fianco e parla.']],
        frasi: { sepp: 'Firmo. Però la penna me la ridai.', greta: 'Io nell’89 sono stata zitta. Stavolta no.', fumagalli: 'Ho letto i contratti delle stanze. Firmo due volte.', cardamone: 'Io non firmo. Però domani arrivo presto.' } },
      { chi: ['kassian'], scena: [
        { se: (x) => x.scelte.giacca !== 1, va: 'amico' }, ['kassian', 'Bella giacca. Ti tira sulle spalle.', { g: 'conserte', u: 'seccato' }], { scelte: [['no', 'È mia', 'tiene'], ['scusa', 'Te la ridò', 'rende']], muto: 'tiene' },
        '#rende', { fa: 'ricorda', cosa: 'giacca', vale: 0 }, ['kassian', 'Tienila, che fa freddo. Dov’è che si firma?', { g: 'annuisce', u: 'sornione' }], '>fine', '#tiene', ['kassian', 'Allora buon lavoro, capo.', { g: 'spalle', u: 'triste' }], '>fine',
        '#amico', ['kassian', 'In magazzino mi annoio. Ho contato i pali: ventisei.', { g: 'spiega', u: 'sornione' }], ['kassian', 'Sulla carta sono nove. Dov’è che si firma?', { g: 'dito', u: 'serio' }],
      ] },
      { se: (x) => x.scelte.milo === 1, chi: ['milo'], scena: [['milo', 'Mi ha chiamato Toni. Giovedì stavo filmando.', { g: 'filma', u: 'serio' }], ['milo', 'Si vede tutto. Anche chi c’era sotto.', { g: 'annuisce', u: 'triste' }]] },
      { se: (x) => x.scelte.milo !== 1, chi: ['toni'], scena: [['toni', 'Milo non viene. Ha detto che di noi ne ha abbastanza.', { g: 'spalle', u: 'triste' }]] },
    ], premio: { monete: 110 } },

  { id: 'firma', atto: 0, capitolo: 6, titolo: 'La firma', chi: 'thea', figura: 'segreto', dove: { pista: 'Saxner I', s: 770, lato: 7 }, dopo: ['squadra'], impara: 'Tutto insieme: veloce quando serve, leggero quando conta.', ripeti: true,
    proposta: [
      { se: (x) => !!x.epilogo, va: 'ancora' }, ['thea', 'L’assemblea comincia fra un’ora. Li hai tu i registri?', { g: 'orologio', u: 'preoccupato' }], ['bomba', 'Nello zaino. Sotto la piadina.'], ['thea', 'Rudi ti sta cercando. Adesso lavora per loro.', { g: 'indica', u: 'preoccupato' }], '>poi',
      '#ancora', ['thea', 'Ci penso spesso, a quella discesa. Tu rifaresti uguale?', { g: 'gratta', u: 'serio' }], '#poi', SI('segreto', 'Scendo'), ...accetta, '#no', ['thea', 'Io aspetto. Loro no, però.', { g: 'conserte', u: 'preoccupato' }],
    ],
    tappe: [
      { tipo: 'fuga', chi: 'rudi', da: 790, a: 1200, dietro: 52, bravura: 0.8, radio: [[8, 'rudi', 'Dammi lo zaino e la chiudiamo qui!'], [190, 'bomba', 'Questo corre. E io ho appena mangiato.']] },
      { tipo: 'leggero', da: 1200, a: 1530, radio: [[6, 'thea', 'Hanno riacceso i pali. Vai leggero.'], [210, 'sepp', 'Ci sei quasi. Da qui ti vedo.']] },
      { chi: ['ilse', 'thea'], scena: [
        ['ilse', 'Dammi i registri, Bomba. Ti tengo fuori io.', { g: 'aiuto', u: 'preoccupato' }], ['ilse', 'Metti uno zero su giovedì e la stanza è tua. Per sempre.', { g: 'calma', u: 'serio', p: 'primo' }], ['thea', 'Decidi tu. Ma stavolta leggi, prima di firmare.', { g: 'petto', u: 'serio', p: 'due' }],
        { scelte: [['soldi', 'Scrivo zero', 'zero'], ['pugno', 'Scrivo sette', 'sette'], ['aiuto', 'Firmiamo tutti', 'tutti', (x) => alleati(x) >= 2]], muto: 'sette', t: 22 },
        '#zero', { fa: 'finisci', come: 'zero' }, '>fine', '#sette', { fa: 'finisci', come: 'sette' }, '>fine', '#tutti', { fa: 'finisci', come: 'tutti' },
      ] },
      { finale: 'sette' },
    ], premio: { monete: 150 } },
]

/** Come finisce la storia di Bomba. Stanno a parte dai quattro finali della Discesa, che restano quelli. */
export const EPILOGHI = {
  zero: { titolo: 'Zero', chi: ['ilse', 'thea'], premio: { monete: 300 }, scena: [
    ['ilse', 'Bravo. Fra un mese non ci pensa più nessuno.', { g: 'annuisce', u: 'sornione' }], ['thea', 'Io sì.', { g: 'nega', u: 'triste', p: 'due' }], ['ilse', 'Dalla finestra si vede il campanile. Ti piacerà.', { g: 'indica', u: 'felice' }], ['bomba', 'Ronza?'], ['ilse', 'Solo di notte.', { g: 'spalle', u: 'serio', p: 'primo' }],
  ] },
  sette: { titolo: 'Sette', chi: ['cardamone', 'thea'], premio: { monete: 150 }, scena: [
    ['cardamone', 'Qui ci sono anche i suoi, di zeri. Lo sa?', { g: 'accusa', u: 'serio' }], ['bomba', 'Lo so. Li ho scritti io.'], ['cardamone', 'Ne risponderà. Ma è venuto da solo, e questo conta.', { g: 'annuisce', u: 'serio' }], ['thea', 'Prima della sua c’è la mia firma. Cominci da lì.', { g: 'petto', u: 'serio', p: 'due' }],
    ['bomba', 'E io stanotte dove dormo?'], ['thea', 'Mia zia affitta. Però a tavola si parla tedesco.', { g: 'spalle', u: 'sornione' }], ['bomba', 'Ecco. Il carcere duro.'],
  ] },
  tutti: { titolo: 'Una riga per volta', chi: ['sepp', 'greta', 'ilse'], premio: { monete: 200, tuta: 'riga' }, scena: [
    ['sepp', 'Comincio io. Palo quattro, sette.', { g: 'petto', u: 'serio' }], ['greta', 'Palo quattro, sette. E ci metto la data di giovedì.', { g: 'annuisce', u: 'serio' }], ['ilse', 'Senza di noi chiude mezza valle. Lo sapete, vero?', { g: 'accusa', u: 'preoccupato' }], ['greta', 'Allora riapriamo noi. Una stanza alla volta.', { g: 'fianchi', u: 'serio', p: 'due' }],
    ['ilse', '…Mio padre diceva così.', { g: 'gratta', u: 'triste', p: 'primo' }], ['sepp', 'In fondo c’è ancora una riga vuota, Ilse.', { g: 'indica', u: 'serio' }], ['bomba', 'E in che lingua si firma?'], ['sepp', 'In stampatello. La tua scrittura non la legge nessuno.', { g: 'ride', u: 'felice' }],
  ] },
}

/** Quello che l'ultima firma lascia sulla Enzian, dove tutto è cominciato. */
export const DOPO = [
  { quando: (T) => T.epilogo === 'zero', chi: 'ilse', pista: 'Enzian II', s: 330, lato: 13, cose: [{ tipo: 'porta', ds: -40, dl: 1 }, { tipo: 'porta', ds: -20, dl: 1 }, { tipo: 'porta', ds: 20, dl: 1 }, { tipo: 'porta', ds: 40, dl: 1 }], dice: [
    { se: (x) => !!x.detto, va: 'ancora' }, ['ilse', 'Tutto a zero. Bella giornata, vero?', { g: 'annuisce', u: 'sornione' }], ['bomba', 'Eh. Tranquillissima.'], '>fine', '#ancora', ['ilse', 'Sorridi, Bomba. Adesso ti guardano tutti.', { g: 'petto', u: 'sornione' }] ] },
  { quando: (T) => T.epilogo === 'sette', chi: 'sepp', pista: 'Enzian II', s: 330, lato: 13, cose: [{ tipo: 'cassa', ds: 2, dl: 1 }, { tipo: 'cassa', ds: 3.2, dl: 1.4 }, { tipo: 'cassa', ds: 2.6, dl: 2.4 }], dice: [
    { se: (x) => !!x.detto, va: 'ancora' }, ['sepp', 'Undici pali li abbiamo tolti. Ne mancano quindici.', { g: 'spiega', u: 'felice' }], ['bomba', 'Vengo domani. Dopo il corso di tedesco.'], '>fine', '#ancora', ['sepp', 'Stanotte la Brunhilde ha dormito. E pure io.', { g: 'ride', u: 'felice' }] ] },
  { quando: (T) => T.epilogo === 'tutti', chi: 'greta', pista: 'Enzian II', s: 330, lato: 13, cose: [{ tipo: 'baracchino', ds: -2, dl: 2.6 }], dice: [
    { se: (x) => !!x.detto, va: 'ancora' }, ['greta', 'Zuppa di giorno, piadina la sera. Abbiamo votato.', { g: 'spiega', u: 'felice' }], ['bomba', 'Quanti voti la piadina?'], ['greta', 'Due. Il secondo era il mio.', { g: 'ride', u: 'sornione' }], '>fine', '#ancora', ['greta', 'Il martedì viene anche Ilse. Si siede in fondo e paga.', { g: 'annuisce', u: 'serio' }] ] },
]
