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
      ['ilse', 'Bombardino, eccoti. In paese parlano tutti della gara e di te. Anche troppo, per i miei gusti.', { g: 'conserte', u: 'sornione' }], ['ilse', 'Ho una proposta. Da lunedì Kassian va a lavorare in magazzino, quindi il suo posto alla sicurezza è libero. Lo vuoi tu?', { g: 'spiega', u: 'serio' }],
      { scelte: [['soldi', 'Quanto danno?', 'soldi'], ['calma', 'E lui?', 'lui']], muto: 'lui' }, '#soldi', ['ilse', 'Il doppio di quello che prendi adesso. E ti do anche una stanza più grande, con la finestra.', { g: 'annuisce', u: 'sornione' }], '>poi',
      '#lui', ['ilse', 'In magazzino almeno sta al caldo. Un mese fa ha lasciato passare uno zaino che ronzava, e io queste cose le vengo a sapere.', { g: 'spalle', u: 'serio' }], '#poi', ['ilse', 'Non mi devi rispondere subito. Prima c’è un cavo nuovo da portare giù, dal primo paletto all’ultimo. Dritto, se ci riesci.', { g: 'indica', u: 'sornione' }], ['bomba', 'Un altro cavo? E a che cosa serve?'], ['ilse', 'A lavorare meglio. Tu tiralo, poi ne parliamo.', { g: 'calma', u: 'serio' }],
      SI('tempo', 'Lo tiro'), ...accetta, '#no', ['ilse', 'Pensaci pure. Però mi serve qualcuno entro giovedì, e se non sei tu sarà un altro.', { g: 'orologio', u: 'serio' }],
    ],
    tappe: [
      { tipo: 'filo', da: 60, a: 560, largo: 3.2, onda: 38, radio: [[6, 'ilse', 'Segui i paletti e non strattonare. Quel cavo costa.'], [300, 'bomba', 'Questo cavo arriva fino in fondo alla pista. Ma quanti pali ci vogliono attaccare?']] },
      { chi: ['ilse', 'kassian'], scena: [
        ['ilse', 'Bel lavoro, è venuto dritto. Vedi che quando vuoi sei bravo anche tu?', { g: 'applaude', u: 'sornione' }], ['kassian', 'Ciao, Bomba. Mi hanno detto di darti il mio badge e la mia giacca. Te li consegno io, così facciamo prima.', { g: 'aiuto', u: 'serio', p: 'due' }], ['bomba', 'Kassian, ma ti mandano via per colpa mia? Per quella storia dello zaino?'], ['kassian', 'Quella sera ho scelto io che cosa vedere. Adesso scegli tu, e non guardare me.', { g: 'spalle', u: 'serio' }], ['ilse', 'Allora, che cosa fai? La giacca è già della tua misura. Il doppio della paga, e un lavoro sicuro anche d’estate.', { g: 'petto', u: 'sornione' }],
        { scelte: [['no', 'No, grazie', 'rifiuta'], ['soldi', 'La prendo', 'prende']], muto: 'rifiuta', t: 16 },
        '#prende', { fa: 'ricorda', cosa: 'giacca', vale: 1 }, ['kassian', 'Tieni, è tua. Occhio alla cerniera, che si incastra sempre a metà.', { g: 'indica', u: 'triste' }], ['bomba', 'Kassian, aspetta. Io quei soldi li devo mandare a casa. Non è contro di te.'], ['kassian', 'Lo so. Anch’io ho un mutuo da pagare, per questo ho portato quella giacca per sei anni. Lascia stare.', { g: 'nega', u: 'serio' }], '>poi',
        '#rifiuta', { fa: 'ricorda', cosa: 'giacca', vale: 0 }, ['ilse', 'Peccato, mi deludi. Vorrà dire che la stanza con la finestra la do a un altro.', { g: 'spalle', u: 'seccato' }], ['kassian', 'Ma sei scemo? Ti dava il doppio! Io in magazzino ci vado lo stesso, che tu la prenda o no.', { g: 'testa', u: 'stupito' }], ['bomba', 'Eh, lo so. Me lo sto dicendo anche da solo. Però il posto tuo io non lo prendo.'],
        '#poi', ['ilse', 'Adesso ascoltatemi. Giovedì accendiamo tutti i pali insieme e facciamo scendere la neve di tutto il versante. Pista chiusa, nessuno in giro.', { g: 'calma', u: 'serio' }], ['bomba', 'Tutto il versante? Ma è mezza montagna! E perché mai vuoi far partire una valanga?'],
        ['ilse', 'Perché il paese di mio padre non c’è più. Una notte è venuta giù la neve, e la mattina dopo erano rimasti in quattro.', { g: 'petto', u: 'triste', p: 'primo' }], ['ilse', 'Nessuno li aveva avvisati. Io non voglio più aspettare che decida la montagna: la prossima valanga decido io quando scende.', { g: 'dito', u: 'serio' }], ['bomba', 'E se sotto c’è qualcuno?'], ['ilse', 'Sul registro ci sarà scritto che non c’era nessuno. Lo firmi tu, come sempre.', { g: 'annuisce', u: 'serio' }],
      ] },
    ], premio: { monete: 90 } },

  { id: 'ufficio', atto: 0, capitolo: 5, titolo: 'Cercavo il bagno', chi: 'thea', figura: 'segreto', dove: { pista: 'Waldabfahrt', s: 40, lato: 6 }, dopo: ['giacca'], impara: 'Aspettare fermi, poi partire decisi: il tempo conta più della velocità.',
    proposta: [
      ['thea', 'Giovedì? Sei proprio sicuro che la Brandner ha detto giovedì? È fra due giorni!', { g: 'testa', u: 'preoccupato' }], ['bomba', 'Sicuro. Vuole far venire giù tutto il versante, e me l’ha detto con la calma di una che legge il menù.'], ['thea', 'I pali non sono precisi. Li ho disegnati io e lo so: la neve può arrivare molto più in basso di quello che pensa lei.', { g: 'nega', u: 'preoccupato' }], ['thea', 'Per fermarla ci servono i registri veri, quelli di carta. Sono giù in ufficio, e stanotte li vai a prendere tu.', { g: 'indica', u: 'serio' }],
      { scelte: [['spia', 'Perché io?', 'io'], ['ride', 'Tu no?', 'tu']], muto: 'io' }, '#io', ['thea', 'Perché il tuo badge apre ancora la porta. Il mio l’hanno bloccato: se lo passo, suona l’allarme.', { g: 'spalle', u: 'sornione' }], '>poi',
      '#tu', ['thea', 'Se vedono me, chiamano subito i carabinieri. Se vedono te, sbuffano e ti dicono di andare a letto.', { g: 'ride', u: 'sornione' }], '#poi', ['thea', 'Lungo la pista ci sono le guardie con la torcia. Quando guardano verso di te stai fermo, quando si girano passi.', { g: 'calma', u: 'serio' }],
      SI('segreto', 'Ci vado'), ...accetta, '#no', ['thea', 'Va bene, ma non aspettare troppo. Giovedì arriva lo stesso, che tu ci vada o no.', { g: 'conserte', u: 'preoccupato' }],
    ],
    tappe: [
      { tipo: 'passaggio', buio: true, da: 60, a: 500, guardie: ['p0', 'p3'], radio: [[4, 'thea', 'Torcia forte, ti vede. Torcia bassa, vai.']] },
      { tipo: 'passaggio', buio: true, da: 500, a: 840, guardie: ['p5', 'p3'], radio: [[8, 'bomba', 'Se mi beccano dico che cercavo il bagno.']] },
      { scena: [
        ['bomba', 'Thea, li ho presi! Tutti i registri dell’inverno. Pesano come un prosciutto.'], ['thea', 'Bravissimo. Dammi, fammi vedere subito il mese di ottobre.', { g: 'aiuto', u: 'preoccupato' }], ['bomba', 'Aspetta un momento, l’ho già guardato io. Il primo zero falso non l’ho firmato io. Questa è la tua firma, Thea.'], ['thea', '…Sì. È la mia. Speravo di dirtelo prima che la vedessi.', { g: 'gratta', u: 'triste', p: 'primo' }],
        { scelte: [['pugno', 'Mi hai usato', 'usato'], ['calma', 'Racconta', 'racconta']], muto: 'racconta' }, '#usato', ['thea', 'All’inizio sì, ti ho usato. Mi serviva qualcuno con il badge. Mi dispiace, perché poi ho capito che di te mi fido.', { g: 'calma', u: 'triste' }], '>poi', '#racconta', ['thea', 'Quando ho acceso i primi pali ero felice, capisci? Funzionavano davvero, la neve stava ferma. Pensavo di salvare delle persone.', { g: 'nega', u: 'triste' }],
        '#poi', ['thea', 'Poi hanno alzato la potenza, e alla prima prova la neve ha portato via una malga intera. Per fortuna era vuota.', { g: 'spiega', u: 'triste' }], ['thea', 'Ilse mi ha chiesto di scrivere che era stata la neve pesante. E io l’ho scritto. È cominciato tutto da lì.', { g: 'petto', u: 'serio' }],
        ['bomba', 'Ma se facciamo vedere questi fogli a tutti, ci vai di mezzo anche tu. Lo sai?'], ['thea', 'Lo so. Portali fuori lo stesso. Preferisco rispondere di una firma che di quello che succede giovedì.', { g: 'annuisce', u: 'serio' }], ['bomba', 'Allora siamo in due a dover spiegare delle firme. Almeno non ci vado da solo.'],
      ] },
    ], premio: { monete: 100 } },

  { id: 'versante', atto: 0, capitolo: 5, titolo: 'Giovedì', chi: 'sepp', figura: 'aiuto', dove: { pista: 'Wasserfalleralm', s: 40, lato: 7 }, dopo: ['ufficio'], impara: 'Affiancare chi scia: stessa velocità, stessa linea.',
    proposta: [
      ['sepp', 'Bomba, meno male che sei qui! Fra poco accendono tutti i pali. Hanno chiuso la pista, ma sotto c’è ancora gente che scia!', { g: 'indica', u: 'preoccupato' }], ['sepp', 'Il cartello l’hanno scritto solo in italiano, e quelli lì sotto non l’hanno capito. Sei contento adesso?', { g: 'conserte', u: 'seccato' }], ['bomba', '…No. Per niente. Dimmi che cosa posso fare.'],
      ['sepp', 'Io salgo alla centrale e provo a spegnere tutto. Tu scendi, raggiungi quelle quattro persone e mandale via dalla pista.', { g: 'aiuto', u: 'serio' }], SI('aiuto', 'Vado'), ...accetta, '#no', ['sepp', 'Come sarebbe, dopo? Bomba, c’è gente lì sotto! Muoviti!', { g: 'accusa', u: 'arrabbiato' }],
    ],
    tappe: [
      { tipo: 'raggiungi', da: 50, a: 560, secondi: 130, chi: ['p1', 'p2', 'p4', 'p5'], perde: 'C’era ancora gente sotto', radio: [[4, 'sepp', 'Mettiti di fianco a ognuno e diglielo in faccia. Achtung lo capiscono tutti.']], frasi: { p1: 'La pista è chiusa? Ma il cartello non si capiva! Vado via subito.', p2: 'Una valanga? Va bene, esco subito di qui. Grazie!', p4: 'Danke! Chiamo mio marito e usciamo dalla pista.', p5: 'Oh, okay, ho capito! Vado, vado!' } },
      { tipo: 'valanga', da: 'qui', per: 300, dietro: 46, radio: [[2, 'sepp', 'Non si spegne! La neve viene giù! Vai dritto, Bomba, non fermarti!']] },
      { chi: ['loris', 'ilse'], scena: [
        ['loris', 'Bomba! Bomba, sono qua! Ero nel furgone, stavo portando via la piastra. Il furgone non c’è più, l’ha preso la neve!', { g: 'aiuto', u: 'triste' }], ['loris', 'Ho una gamba bloccata sotto la neve e non riesco a muoverla. Tirami fuori, dai, ti prego!', { g: 'aiuto', u: 'preoccupato' }],
        { scelte: [['no', 'Aspetta il soccorso', 'aspetta'], ['aiuto', 'Vieni qua', 'tira']], muto: 'tira' },
        '#aspetta', { fa: 'ricorda', cosa: 'loris', vale: 0 }, ['loris', 'Eh, hai ragione. Dopo quello che ho combinato, me la sono cercata.', { g: 'gratta', u: 'triste' }], ['bomba', 'Se tiro io, rischio di farti male. Il soccorso sta arrivando. Tieni la mia sciarpa e copriti.'], '>poi',
        '#tira', { fa: 'ricorda', cosa: 'loris', vale: 1 }, { se: (x) => x.scelte.nastro !== 0, va: 'quasi' }, ['loris', 'Ma perché mi aiuti? Io ti ho venduto alla Brandner per una piastra!', { g: 'testa', u: 'stupito' }], '>tirato', '#quasi', ['loris', 'Ma perché mi aiuti? Se mi davi quella cassetta, io ti vendevo alla Brandner!', { g: 'testa', u: 'stupito' }],
        '#tirato', ['bomba', 'Perché sei un cretino, ma sei un cretino sotto la neve. Dai, spingi con l’altra gamba!'], ['loris', 'Bomba, senti. Ho tenuto tutte le ricevute dei soldi che mi ha dato la Brandner. Se ti servono, sono tue.', { g: 'petto', u: 'serio' }],
        '#poi', ['ilse', 'Non doveva arrivare fin qui. Avevamo fatto tutti i calcoli, doveva fermarsi molto più in alto.', { g: 'testa', u: 'stupito' }], ['bomba', 'C’era gente sotto, Ilse! Quattro persone che sciavano! Se non passavo io, adesso dov’erano?'], ['ilse', 'Sul registro c’è scritto che la pista era vuota. Io ho dato l’ordine guardando il registro.', { g: 'nega', u: 'serio' }], ['bomba', 'E chi l’ha scritto, che era vuota? Chi l’ha firmato?'], ['ilse', 'Tu, Bomba. C’è il tuo nome in fondo alla pagina. Come sempre.', { g: 'indica', u: 'triste', p: 'primo' }],
      ] },
    ], premio: { monete: 120 } },

  // ───────── Capitolo sesto: La firma
  { id: 'squadra', atto: 0, capitolo: 6, titolo: 'Gente che c’era', chi: 'toni', figura: 'parla', dove: { pista: 'Rinneralm II', s: 40, lato: 7 }, dopo: ['versante'], impara: 'Raggiungere senza tagliare la strada: si arriva di fianco.',
    proposta: [
      ['toni', 'Bomba, siediti un momento. Domani sera in paese c’è l’assemblea, e la Brandner dirà a tutti che è stata una valanga naturale.', { g: 'spiega', u: 'serio' }], ['toni', 'Tu hai i registri, ma sotto c’è la tua firma. Se ti presenti da solo, daranno la colpa a te. Ti servono altri che firmino la verità.', { g: 'dito', u: 'serio' }], ['bomba', 'E chi vuoi che firmi insieme a me? Li ho presi in giro tutto l’inverno. E poi scommetto che parlano tutti tedesco.'], ['toni', 'Quelli che giovedì hanno visto, parlano. In che lingua non importa. Vai da loro e chiediglielo per favore, che non ti fa male.', { g: 'ride', u: 'sornione' }],
      SI('parla', 'Li cerco'), ...accetta, '#no', ['toni', 'Va bene, dormici su. Ma dormi poco, perché l’assemblea è domani.', { g: 'annuisce', u: 'serio' }],
    ],
    tappe: [
      { tipo: 'raggiungi', da: 50, a: 1150, secondi: 230, chi: ['sepp', 'greta', 'fumagalli', 'cardamone'], perde: 'Sono andati via tutti', radio: [[4, 'toni', 'Sono in giro sulla Rinneralm. Mettiti di fianco e parla.']],
        frasi: { sepp: 'Io c’ero e ho visto. Firmo. Però la penna poi me la ridai.', greta: 'Nell’89 sono stata zitta e l’ho sempre rimpianto. Stavolta firmo.', fumagalli: 'Ho letto i contratti che fanno per le stanze. Se posso, firmo due volte.', cardamone: 'Io porto la divisa, non posso firmare. Però domani arrivo presto e ascolto tutto.' } },
      { chi: ['kassian'], scena: [
        { se: (x) => x.scelte.giacca !== 1, va: 'amico' }, ['kassian', 'Guarda chi c’è. Bella giacca, Bomba. Però ti tira un po’ sulle spalle.', { g: 'conserte', u: 'seccato' }], ['bomba', 'Kassian, sto cercando gente che firmi per giovedì. Lo so che proprio a te non dovrei chiederlo.'], { scelte: [['no', 'È mia', 'tiene'], ['scusa', 'Te la ridò', 'rende']], muto: 'tiene' },
        '#rende', { fa: 'ricorda', cosa: 'giacca', vale: 0 }, ['kassian', 'Tienila addosso, che fa freddo. Mi bastava sentirtelo dire. Allora, dov’è che si firma?', { g: 'annuisce', u: 'sornione' }], '>fine', '#tiene', ['kassian', 'Ho capito. Allora ti auguro buon lavoro, capo. Per la firma cerca qualcun altro.', { g: 'spalle', u: 'triste' }], '>fine',
        '#amico', ['kassian', 'In magazzino mi annoiavo, e così ho contato i pali che hanno comprato. Sono ventisei.', { g: 'spiega', u: 'sornione' }], ['kassian', 'Sui permessi del Comune, invece, ce ne sono scritti nove. Ho copiato tutto. Dov’è che si firma?', { g: 'dito', u: 'serio' }], ['bomba', 'Qui sotto, accanto a me. Grazie, Kassian. E stavolta lo dico in italiano, così non mi fai la multa.'],
      ] },
      { se: (x) => x.scelte.milo === 1, chi: ['milo'], scena: [['milo', 'Ciao. Mi ha chiamato Toni e sono venuto subito. Giovedì ero sulla cresta con la telecamera, stavo filmando.', { g: 'filma', u: 'serio' }], ['milo', 'Si vede tutto: la neve che parte dai pali, e la gente che c’era sotto. Dopo quella storia del quaderno, ve lo dovevo.', { g: 'annuisce', u: 'triste' }]] },
      { se: (x) => x.scelte.milo !== 1, chi: ['toni'], scena: [['toni', 'Ho chiamato anche Milo, che giovedì stava filmando. Non viene. Dice che quando ha chiesto scusa, nessuno l’ha ascoltato.', { g: 'spalle', u: 'triste' }], ['bomba', 'Non l’ho ascoltato io. Va bene, faremo con quelli che ci sono.']] },
    ], premio: { monete: 110 } },

  { id: 'firma', atto: 0, capitolo: 6, titolo: 'La firma', chi: 'thea', figura: 'segreto', dove: { pista: 'Saxner I', s: 770, lato: 7 }, dopo: ['squadra'], impara: 'Tutto insieme: veloce quando serve, leggero quando conta.', ripeti: true,
    proposta: [
      { se: (x) => !!x.epilogo, va: 'ancora' }, ['thea', 'Bomba, ci siamo. L’assemblea comincia fra un’ora, giù in paese. I registri li hai portati?', { g: 'orologio', u: 'preoccupato' }], ['bomba', 'Sono nello zaino, sotto la piadina. Lì non li cerca nessuno.'], ['thea', 'Stai attento, perché Rudi ti sta cercando. Adesso lavora per la Valquieta, e gli hanno detto di prenderti lo zaino.', { g: 'indica', u: 'preoccupato' }], ['thea', 'Se arrivi giù con quei registri, tutti sapranno la verità. Anche quello che abbiamo fatto noi due.', { g: 'calma', u: 'serio' }], ['bomba', 'Lo so. Ho paura, se è questo che mi chiedi. Però scendo lo stesso.'], '>poi',
      '#ancora', ['thea', 'Ci penso spesso, a quella discesa con i registri nello zaino. Se potessi tornare indietro, sceglieresti la stessa cosa?', { g: 'gratta', u: 'serio' }], '#poi', SI('segreto', 'Scendo'), ...accetta, '#no', ['thea', 'Io ti aspetto. Però l’assemblea non aspetta nessuno, quindi non metterci troppo.', { g: 'conserte', u: 'preoccupato' }],
    ],
    tappe: [
      { tipo: 'fuga', chi: 'rudi', da: 790, a: 1200, dietro: 52, bravura: 0.8, radio: [[8, 'rudi', 'Dammi lo zaino e la chiudiamo qui!'], [190, 'bomba', 'Mamma mia, come corre questo! E io ho appena mangiato!']] },
      { tipo: 'leggero', da: 1200, a: 1530, radio: [[6, 'thea', 'Hanno riacceso i pali. Vai leggero.'], [210, 'sepp', 'Ci sei quasi. Da qui ti vedo.']] },
      { chi: ['ilse', 'thea'], scena: [
        ['ilse', 'Bomba, fermati. Prima di entrare ascoltami. Dammi quei registri, e io faccio in modo che il tuo nome non esca mai.', { g: 'aiuto', u: 'preoccupato' }], ['ilse', 'Manca solo la riga di giovedì. Tu ci scrivi zero, come le altre volte, e la stanza è tua. Per sempre, non fino ad aprile.', { g: 'calma', u: 'serio', p: 'primo' }], ['thea', 'Giovedì il palo quattro segnava sette, e lo sai. Decidi tu, io non ti dico niente. Ma stavolta leggi, prima di firmare.', { g: 'petto', u: 'serio', p: 'due' }],
        { scelte: [['soldi', 'Scrivo zero', 'zero'], ['pugno', 'Scrivo sette', 'sette'], ['aiuto', 'Firmiamo tutti', 'tutti', (x) => alleati(x) >= 2]], muto: 'sette', t: 22 },
        '#zero', { fa: 'finisci', come: 'zero' }, '>fine', '#sette', { fa: 'finisci', come: 'sette' }, '>fine', '#tutti', { fa: 'finisci', come: 'tutti' },
      ] },
      { finale: 'sette' },
    ], premio: { monete: 150 } },
]

/** Come finisce la storia di Bomba. Stanno a parte dai quattro finali della Discesa, che restano quelli. */
export const EPILOGHI = {
  zero: { titolo: 'Zero', chi: ['ilse', 'thea'], premio: { monete: 300 }, scena: [
    ['ilse', 'Zero. Bravo, hai fatto la cosa giusta per tutti. Vedrai che fra un mese non ci pensa più nessuno.', { g: 'annuisce', u: 'sornione' }], ['thea', 'Io ci penserò. Anche quando ti incontrerò al bar e tu farai finta di niente.', { g: 'nega', u: 'triste', p: 'due' }], ['ilse', 'Vieni, ti faccio vedere la stanza nuova. Dalla finestra si vede tutto il paese, con il campanile. Ti piacerà.', { g: 'indica', u: 'felice' }], ['bomba', 'È bella, sì. Ma che cos’è questo rumore? Ronza anche qui?'], ['ilse', 'Solo di notte. Dopo un po’ non lo senti più. Ci siamo abituati tutti.', { g: 'spalle', u: 'serio', p: 'primo' }],
  ] },
  sette: { titolo: 'Sette', chi: ['cardamone', 'thea'], premio: { monete: 150 }, scena: [
    ['cardamone', 'Ho letto i registri. Il sette di giovedì è vero. Però qui ci sono anche tutti gli zeri che ha firmato lei. Lo sa?', { g: 'accusa', u: 'serio' }], ['bomba', 'Lo so, maresciallo. Li ho scritti io. Mi avevano detto di non fare domande, e a me andava bene così.'], ['cardamone', 'Dovrà risponderne, e non sarà una cosa breve. Ma è venuto qui da solo, con le prove in mano, e questo conta.', { g: 'annuisce', u: 'serio' }], ['thea', 'Maresciallo, guardi la prima pagina. Prima della sua firma c’è la mia. Se deve cominciare da qualcuno, cominci da me.', { g: 'petto', u: 'serio', p: 'due' }],
    ['bomba', 'E io adesso ho perso il lavoro e anche la stanza. Stanotte dove dormo?'], ['thea', 'Mia zia affitta una camera, e costa poco. Però ti avviso: a tavola si parla solo tedesco.', { g: 'spalle', u: 'sornione' }], ['bomba', 'Ecco, lo sapevo. Maresciallo, il carcere duro me l’hanno già dato. A che ora si cena?'],
  ] },
  tutti: { titolo: 'Una riga per volta', chi: ['sepp', 'greta', 'ilse'], premio: { monete: 200, tuta: 'riga' }, scena: [
    ['sepp', 'Comincio io. Mi chiamo Luis, giovedì ero alla centrale. Palo quattro, sette. Qui sotto metto la mia firma.', { g: 'petto', u: 'serio' }], ['greta', 'Io sono Greta. Palo quattro, sette. E accanto ci scrivo la data di giovedì, così nessuno la può cambiare.', { g: 'annuisce', u: 'serio' }], ['ilse', 'Ma vi rendete conto? Se la Valquieta chiude, chiude mezza valle. Il lavoro, le stanze, gli affitti. Chi ci pensa, voi?', { g: 'accusa', u: 'preoccupato' }], ['greta', 'Sì, ci pensiamo noi. Riapriamo una stanza alla volta e un lavoro alla volta. Ci metteremo di più, ma dormiremo la notte.', { g: 'fianchi', u: 'serio', p: 'due' }],
    ['ilse', '…Mio padre parlava così, dopo la valanga. Voleva rifare il paese una casa alla volta. Me l’ero dimenticato.', { g: 'gratta', u: 'triste', p: 'primo' }], ['sepp', 'In fondo alla pagina c’è ancora una riga vuota, Ilse. Se vuoi dire anche tu com’è andata, la penna è qui.', { g: 'indica', u: 'serio' }], ['bomba', 'Scusate, manco io. In che lingua si firma, qua?'], ['sepp', 'In stampatello, Bomba. La tua scrittura non la capisce nessuno, né in italiano né in tedesco.', { g: 'ride', u: 'felice' }],
  ] },
}

/** Quello che l'ultima firma lascia sulla Enzian, dove tutto è cominciato. */
export const DOPO = [
  { quando: (T) => T.epilogo === 'zero', chi: 'ilse', pista: 'Enzian II', s: 330, lato: 13, cose: [{ tipo: 'sonda', ds: -40, dl: 1 }, { tipo: 'sonda', ds: -20, dl: 1 }, { tipo: 'sonda', ds: 20, dl: 1 }, { tipo: 'sonda', ds: 40, dl: 1 }], dice: [
    { se: (x) => !!x.detto, va: 'ancora' }, ['ilse', 'Buongiorno, Bomba. Stamattina tutti i pali segnano zero. Una bella giornata tranquilla, vero?', { g: 'annuisce', u: 'sornione' }], ['bomba', 'Eh, tranquillissima. Come tutte le altre, sul registro.'], '>fine', '#ancora', ['ilse', 'Sorridi un po’, Bomba. Adesso sei uno importante e la gente ti guarda.', { g: 'petto', u: 'sornione' }] ] },
  { quando: (T) => T.epilogo === 'sette', chi: 'sepp', pista: 'Enzian II', s: 330, lato: 13, cose: [{ tipo: 'cassa', ds: 2, dl: 1 }, { tipo: 'cassa', ds: 3.2, dl: 1.4 }, { tipo: 'cassa', ds: 2.6, dl: 2.4 }], dice: [
    { se: (x) => !!x.detto, va: 'ancora' }, ['sepp', 'Guarda qua: undici pali li abbiamo già tolti. Ne mancano ancora quindici. Se hai due braccia libere, servono.', { g: 'spiega', u: 'felice' }], ['bomba', 'Domani vengo ad aiutarti. Però dopo il corso di tedesco, che la zia di Thea mi interroga.'], '>fine', '#ancora', ['sepp', 'Lo sai che stanotte la Brunhilde non ha tremato neanche una volta? Ha dormito lei, e ho dormito anch’io.', { g: 'ride', u: 'felice' }] ] },
  { quando: (T) => T.epilogo === 'tutti', chi: 'greta', pista: 'Enzian II', s: 330, lato: 13, cose: [{ tipo: 'baracchino', ds: -2, dl: 2.6 }], dice: [
    { se: (x) => !!x.detto, va: 'ancora' }, ['greta', 'Il baracchino adesso è di tutti. Abbiamo votato: zuppa di giorno e piadina la sera.', { g: 'spiega', u: 'felice' }], ['bomba', 'E quanti voti ha preso, la piadina?'], ['greta', 'Due. Uno era il tuo. L’altro era il mio, ma se lo dici in giro nego tutto.', { g: 'ride', u: 'sornione' }], '>fine', '#ancora', ['greta', 'Il martedì viene anche Ilse. Si siede in fondo, mangia la zuppa e paga il suo conto. Parla poco, ma viene.', { g: 'annuisce', u: 'serio' }] ] },
]
