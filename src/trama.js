// La storia: il capitolo primo (trama-valquieta.js) e poi la Discesa, dodici missioni in tre atti, e i capitoli cinque e sei (trama-firma.js). Tutta gente inventata. Solo dati e battute; chi la fa girare è storia.js.
// Una battuta: ['chi', 'testo', { g: gesto, u: umore, p: inquadratura, de: come lo dice in tedesco }]. x è quello che la storia ricorda:
// x.scelte, x.tecnica (0..1 per ogni cosa imparata), x.errori (tentativi in questa missione), x.fine. Le frasi sono lunghe quanto serve per capirsi: chi parla dice chi è, che cosa succede e perché ti chiede una mano.
// Ogni missione: chi la dà e dove sta, cosa bisogna aver fatto prima, la proposta, le tappe (ognuna è un punto da cui si riparte), il premio.
import { VALQUIETA } from './trama-valquieta.js'
import { FIRMA } from './trama-firma.js'
const SI = (figura, parole = 'Ci sto') => ({ scelte: [['tempo', 'Dopo', 'no'], [figura, parole, 'si']], muto: 'no' })
const accetta = ['#si', { fa: 'accetta' }, '>fine'], tiene = (k) => (x) => (x.tecnica[k] ?? 0)

export const MISSIONI = [
  ...VALQUIETA,
  // ───────── Atto primo: imparare a stare in piedi
  { id: 'lama', atto: 1, titolo: 'La lama', chi: 'toni', figura: 'sci', dove: { pista: 'Saxner I', s: 40, lato: -5 }, dopo: [], impara: 'Piega le caviglie: decide lo spigolo.',
    proposta: [
      ['toni', 'Aspetta un attimo. Ti ho visto scendere.', { g: 'accusa', u: 'sornione' }],
      { scelte: [['ride', 'Male, eh?', 'sposto'], ['calma', 'E allora?', 'scio']], muto: 'sposto' },
      '#scio', ['toni', 'Scendi, sì. Ma gli sci li giri a forza.', { g: 'ride', u: 'felice' }], '>poi',
      '#sposto', ['toni', 'Male no. Però gli sci li giri a forza.', { g: 'annuisce', u: 'sornione' }],
      '#poi', ['toni', 'Mi chiamo Toni. Ho insegnato qui per cinquant’anni.', { g: 'petto' }],
      ['toni', 'La curva la fa la lamina. Se la tieni in presa, gira da sola.', { g: 'spiega' }],
      SI('sci', 'Fammi vedere'), ...accetta, '#no', ['toni', 'Come vuoi. La mattina mi trovi qui.', { g: 'spalle' }],
    ],
    tappe: [
      { tipo: 'porte', da: 50, a: 380, ogni: 40, amp: 4.4, largo: 6.5, serve: 0.5, lama: 22, lezione: 'Ancora poco spigolo. Ginocchia dentro la curva.', radio: [[4, 'toni', 'Passa fra i pali. Inclina le gambe, le spalle stanno ferme.']] },
      { tipo: 'porte', da: 380, a: 780, ogni: 36, amp: 5.2, largo: 6, serve: 0.55, lama: 26, lezione: 'Se la senti grattare, sta scivolando. Più caviglia.', radio: [[4, 'toni', 'Adesso sono più stretti. Appoggiati e aspetta che lo sci giri.']] },
      { scena: [
        { se: (x) => tiene('lama')(x) < 0.45, va: 'cosi' }, ['toni', 'Guarda la traccia. Due righe pulite. Così si fa.', { g: 'testa', u: 'felice' }], '>poi',
        '#cosi', ['toni', 'Metà curve tenute, metà sbandate. Per oggi va bene.', { g: 'annuisce', u: 'sornione' }],
        '#poi', ['toni', 'Una volta qui si correva la Discesa del Giovo.', { g: 'indica', p: 'due' }], ['toni', 'Dal Blosegg alle case. Ci veniva tutta la valle.', { g: 'spiega' }],
        ['toni', 'Adesso Volpe la vuole chiudere. Ci fa un club privato.', { g: 'accusa', u: 'seccato' }], ['toni', 'Ha detto che se qualcuno lo batte, lascia perdere. Pensaci.', { g: 'dito' }],
        { se: (x) => !x.fatte.timbro, va: 'fine' }, ['toni', 'Il permesso gliel’ha dato chi paga te. Pensa anche a questo.', { g: 'nega', u: 'serio' }],
      ] },
    ], premio: { monete: 50, tuta: 'vecchiascuola' } },

  { id: 'brodo', atto: 1, titolo: 'Senza rovesciare', chi: 'greta', figura: 'brinda', dove: { pista: 'Wasserfalleralm', s: 30, lato: 6 }, dopo: ['lama'], impara: 'Curve tonde: la velocità non deve cambiare di colpo.',
    proposta: [
      ['greta', 'Sei tu che scii con Toni? Mi ha parlato di te.', { g: 'saluta', u: 'sornione' }], ['greta', 'Io sono Greta. Il baracchino della zuppa è mio.', { g: 'indica', p: 'due' }],
      ['greta', 'Toni è bloccato con la schiena, giù in fondo. Gli porti il brodo?', { g: 'spiega' }], ['greta', 'Il thermos chiude male. Se vai a strappi, si rovescia.', { g: 'spalle', u: 'sornione' }],
      SI('brinda', 'Lo porto'), ...accetta, '#no', ['greta', 'Va bene. Se poi scendi di là, passa da me.', { g: 'fianchi' }],
    ],
    tappe: [
      { tipo: 'brodo', da: 40, a: 460, calma: 2.7, serve: 0.35, radio: [[6, 'greta', 'Curve larghe e tonde. Se freni di colpo, esce tutto.']] },
      { tipo: 'brodo', da: 460, a: 880, calma: 2.5, serve: 0.35, radio: [[10, 'greta', 'Qui è più ripido. Comincia la curva presto e piano.']] },
      { chi: ['toni', 'greta'], scena: [
        ['toni', 'Grazie. È da stamattina che non riesco a piegarmi.', { g: 'beve', u: 'felice' }], { se: (x) => tiene('calma')(x) > 0.6, va: 'pieno' }, ['toni', 'Ne manca un bel po’. Hai frenato di colpo, vero?', { g: 'nega', u: 'sornione' }], '>poi',
        '#pieno', ['toni', 'È ancora pieno. Allora le curve le stai imparando.', { g: 'annuisce', u: 'felice' }],
        '#poi', ['greta', 'A lui l’ho detto di stare fermo una settimana. Non ascolta.', { g: 'fianchi', u: 'sornione' }], ['toni', 'Greta invece non scia. In tanti anni non l’ho mai vista.', { g: 'indica', p: 'due' }], ['greta', '…No. Non fa per me.', { g: 'gratta', u: 'serio' }],
      ] },
    ], premio: { monete: 60 } },

  { id: 'smarrito', atto: 1, titolo: 'Il ragioniere', chi: 'fumagalli', figura: 'aiuto', dove: { pista: 'Kalcher Alm III', s: 40, lato: 7 }, dopo: ['lama'], impara: 'Decidi tu la velocità: chiudi la curva verso monte.',
    proposta: [
      ['fumagalli', 'Scusi, per scendere in paese è questa?', { g: 'aiuto', u: 'preoccupato' }], { scelte: [['si', 'Sì, è questa', 'davvero'], ['calma', 'È una nera', 'cima']], muto: 'davvero' },
      '#cima', ['fumagalli', 'Una nera? Mi avevano detto che era facile.', { g: 'testa', u: 'stupito' }], '>poi', '#davvero', ['fumagalli', 'Sembra ripida. Io ho fatto due lezioni.', { g: 'gratta', u: 'triste' }],
      '#poi', ['fumagalli', 'Fumagalli, piacere. Sono qui in ferie, il gruppo è andato avanti.', { g: 'petto' }], ['fumagalli', 'Mi accompagna giù? Le vado dietro, basta che vada piano.', { g: 'calma', u: 'preoccupato' }],
      SI('aiuto', 'Mi segua'), ...accetta, '#no', ['fumagalli', 'Capisco. Aspetto qui, magari tornano su.', { g: 'freddo' }],
    ],
    tappe: [
      { tipo: 'scorta', chi: 'fumagalli', da: 45, a: 560, vmax: 10, radio: [[8, 'fumagalli', 'Ci sono. A questa velocità le sto dietro.']] },
      { tipo: 'scorta', chi: 'fumagalli', da: 560, a: 1090, vmax: 10.5, radio: [[20, 'fumagalli', 'Così va bene. Faccio le curve dove le fa lei.'], [260, 'fumagalli', 'Chiudo la curva e rallento da solo. Funziona.']] },
      { scena: [
        ['fumagalli', 'Siamo giù. Grazie, da solo non ci arrivavo.', { g: 'applaude', u: 'felice' }], ['fumagalli', 'Lassù mi ci ha mandato uno vestito di bianco. Un certo Volpe.', { g: 'spiega', u: 'seccato' }],
        ['fumagalli', 'Ha detto che la pista facile è riservata ai soci. Ma è vero?', { g: 'pugno', u: 'arrabbiato' }], ['fumagalli', 'Di mestiere leggo contratti. Se vi serve una mano, ci sono.', { g: 'dito', u: 'sornione' }],
      ] },
    ], premio: { monete: 60 } },

  { id: 'gatta', atto: 1, titolo: 'Brunhilde', chi: 'sepp', figura: 'spia', dove: { pista: 'Waldabfahrt', s: 40, lato: -6 }, dopo: ['brodo', 'smarrito'], impara: 'Guarda due curve avanti, non le punte.',
    proposta: [
      ['sepp', 'Grüß Gott. Du fährst mit Toni, oder?', { g: 'annuisce', de: 'Grüß Gott. Du fährst mit Toni, oder?' }], ['sepp', 'Luis. Guido il gatto delle nevi. Lei si chiama Brunhilde.', { g: 'petto', u: 'felice' }],
      ['sepp', 'Stasera ho un faro rotto e la pista bassa non la vedo.', { g: 'spalle', u: 'sornione' }], ['sepp', 'Scendi tu con la lampada, da una torcia all’altra. Io ti seguo.', { g: 'indica' }],
      SI('spia', 'Va bene'), ...accetta, '#no', ['sepp', 'Gut. Allora aspetto il ricambio.', { g: 'conserte', de: 'Gut. Dann warte ich auf das Ersatzteil.' }],
    ],
    tappe: [
      { tipo: 'porte', buio: true, da: 60, a: 720, ogni: 44, amp: 4.4, largo: 6.5, serve: 0.55, lama: 22, cadute: 2, radio: [[6, 'sepp', 'Non guardare le punte. Guarda la torcia dopo.'], [300, 'sepp', 'Gut so. Augen nach vorn, occhi avanti.']] },
      { tipo: 'porte', buio: true, da: 720, a: 1400, ogni: 40, amp: 5, largo: 6, serve: 0.55, lama: 24, cadute: 2, radio: [[8, 'sepp', 'Adesso il bosco. Passi una torcia e cerchi già la prossima.']] },
      { chi: ['sepp', 'volpe'], scena: [
        ['volpe', 'Di notte, senza un faro. La pista la tenete così?', { g: 'applaude', u: 'sornione' }], ['sepp', 'La tengo da trent’anni. Tu chi saresti?', { g: 'conserte', u: 'seccato', p: 'due' }],
        ['volpe', 'Volpe. Da lunedì qui c’è un cancello, passano solo i soci.', { g: 'indica', u: 'sornione' }], { scelte: [['calma', 'È di tutti', 'tutti'], ['gara', 'Ti sfido', 'sfido']], muto: 'tutti' },
        '#tutti', ['volpe', 'Era di tutti. Io ho una concessione firmata.', { g: 'ride', u: 'felice' }], '>poi', '#sfido', ['volpe', 'Tu? Io correvo in Coppa. Tu quando hai cominciato, ieri?', { g: 'ride', u: 'felice' }],
        '#poi', ['volpe', 'Allora mettila per iscritto. Domani sono alla festa, giù al prato.', { g: 'accusa', u: 'sornione' }],
      ] },
    ], premio: { monete: 80, sci: 'brunhilde' } },

  // ───────── Atto secondo: chi gioca sporco
  { id: 'festa', atto: 2, titolo: 'La festa', chi: 'fumagalli', figura: 'brinda', dove: { pista: 'Aberhamwiese', s: 6, lato: 5 }, dopo: ['gatta'], impara: 'Curve corte: gambe svelte, spalle ferme.',
    proposta: [
      ['fumagalli', 'La sfida l’ho scritta. Se perde, rinuncia alla concessione.', { g: 'petto', u: 'felice' }], ['fumagalli', 'Volpe è in fondo al prato, con la sua gente.', { g: 'indica', u: 'preoccupato' }],
      ['fumagalli', 'In mezzo ballano e non guardano. Bisogna passarci piano.', { g: 'calma', u: 'preoccupato' }], SI('brinda', 'Passo io'), ...accetta, '#no', ['fumagalli', 'Va bene. Intanto la rileggo.', { g: 'annuisce' }],
    ],
    tappe: [
      { tipo: 'folla', da: 10, a: 262, urti: 4, varco: 2.9, radio: [[4, 'fumagalli', 'Curve corte, e occhio a chi balla.']] },
      { chi: ['volpe', 'rudi'], scena: [
        ['volpe', 'Alla fine ci sei. Rudi, leggi un po’ che cosa vogliono.', { g: 'fianchi', u: 'sornione' }], ['rudi', 'Una gara. Se perdi, rinunci alla concessione.', { g: 'gratta', u: 'stupito', p: 'due' }],
        ['volpe', 'La Discesa intera, uno contro uno. Se vinco io, il cancello resta.', { g: 'accusa', u: 'serio' }], ['volpe', 'Se vinci tu, firmo. Tanto non succede.', { g: 'ride', u: 'felice' }],
      ] },
    ], premio: { monete: 70 } },

  { id: 'ombra', atto: 2, titolo: 'L’ombra', chi: 'cardamone', figura: 'spia', dove: { pista: 'Piste 2b', s: 30, lato: -6 }, dopo: ['festa'], impara: 'Fermarsi subito: sci di traverso, peso a valle.',
    proposta: [
      ['cardamone', 'Maresciallo Cardamone. Ha due minuti?', { g: 'annuisce' }], { scelte: [['si', 'Mi dica', 'bene'], ['calma', 'Che ho fatto?', 'divisa']], muto: 'bene' },
      '#divisa', ['cardamone', 'Lei niente. È Volpe che mi interessa.', { g: 'petto', u: 'seccato' }], '>poi', '#bene', ['cardamone', 'Riguarda Volpe. Resti fra noi.', { g: 'dito', u: 'sornione' }],
      '#poi', ['cardamone', 'Rudi, il suo meccanico, ogni giorno a quest’ora vede qualcuno.', { g: 'indica', p: 'due' }], ['cardamone', 'Lo segua da lontano. Se si volta, stia fermo dov’è.', { g: 'spiega' }],
      SI('spia', 'Lo seguo'), ...accetta, '#no', ['cardamone', 'Peccato. Io in divisa non posso, mi conosce.', { g: 'conserte' }],
    ],
    tappe: [
      { tipo: 'pedina', chi: 'rudi', da: 50, a: 560, radio: [[4, 'cardamone', 'Quando rallenta lui, freni anche lei. Sci di traverso.']] },
      { tipo: 'pedina', chi: 'rudi', da: 560, a: 1080, radio: [[60, 'cardamone', 'Bene così. Tenga la distanza.']] },
      { chi: ['cardamone', 'rudi'], scena: [
        ['cardamone', 'Allora, con chi si è visto?', { g: 'accusa' }], ['cardamone', 'Berretto viola e telecamera. Allora è Milo.', { g: 'testa', u: 'stupito' }],
        ['cardamone', 'Milo è sempre in giro con Toni. Che cosa vende a Volpe?', { g: 'gratta', u: 'sornione' }], ['cardamone', 'Per ora non dica niente a Toni. Voglio esserne sicuro.', { g: 'dito' }],
      ] },
    ], premio: { monete: 80 } },

  { id: 'camoscio', atto: 2, titolo: 'Il testimone', chi: 'greta', figura: 'foto', dove: { pista: 'Saxner II', s: 40, lato: -7 }, dopo: ['festa'], impara: 'Rallentare presto è più silenzioso che frenare tardi.',
    proposta: [
      ['greta', 'Volpe ha scritto che in quel bosco non ci sono animali.', { g: 'fianchi', u: 'seccato' }], ['greta', 'Io un camoscio lo vedo tutte le mattine.', { g: 'spiega', u: 'sornione' }],
      ['greta', 'Con una foto il Comune deve ricontrollare la concessione.', { g: 'dito' }], ['greta', 'Avvicinati piano e fermati prima. Se freni forte, scappa.', { g: 'calma' }],
      SI('foto', 'Vado'), ...accetta, '#no', ['greta', 'Va bene. Di solito ripassa.', { g: 'annuisce', u: 'sornione' }],
    ],
    tappe: [
      { tipo: 'foto', chi: 'greta', da: 50, a: 1150, fughe: 2, radio: [[6, 'greta', 'È al bordo del bosco, più giù. Rallenta molto prima.']] },
      { scena: [
        ['greta', 'Si vede benissimo. Questa la porto in Comune.', { g: 'ride', u: 'felice' }], ['greta', 'Hai frenato bene. Peso sullo sci a valle, come si deve.', { g: 'annuisce', u: 'serio' }], { scelte: [['calma', 'Te ne intendi', 'chi'], ['spia', 'Ma tu scii?', 'scii']], muto: 'chi' },
        '#scii', ['greta', 'No. Da ragazza, forse. Lascia stare.', { g: 'nega', u: 'stupito' }], '>poi', '#chi', ['greta', 'A stare qui tutto il giorno si impara a guardare.', { g: 'gratta', u: 'serio' }],
        '#poi', ['greta', 'Non dirlo a Toni, per favore.', { g: 'dito', u: 'serio' }],
      ] },
    ], premio: { monete: 80 } },

  { id: 'soccorso', atto: 2, titolo: 'La barella', chi: 'cardamone', figura: 'aiuto', dove: { pista: 'Kalcher Alm I', s: 30, lato: 6 }, dopo: ['ombra', 'camoscio'], impara: 'Curve grandi e tonde: chi segue sente tutto.',
    proposta: [
      ['cardamone', 'Venga, è Toni. È caduto provando la Discesa.', { g: 'aiuto', u: 'preoccupato' }], ['cardamone', 'Il soccorso è bloccato al passo, c’è un pullman di traverso.', { g: 'indica', u: 'seccato' }],
      ['cardamone', 'La slitta l’abbiamo. Serve qualcuno che la porti giù bene.', { g: 'calma', u: 'serio' }], SI('aiuto', 'Lo porto giù'), ...accetta, '#no', ['cardamone', 'Capisco. Resto io con lui finché arrivano.', { g: 'testa' }],
    ],
    tappe: [
      { chi: ['toni'], posa: 'seduto', scena: [['toni', 'È il ginocchio. Lo so, alla mia età potevo farne a meno.', { u: 'triste', g: 'testa' }], ['toni', 'La slitta ti arriva dietro in ritardo. Comincia prima, e largo.', { g: 'spiega', u: 'serio' }]] },
      { tipo: 'slitta', chi: 'toni', da: 50, a: 500, vmax: 14, lamenti: ['Ahi. Più tonda, che prendo il colpo.', 'Piano. Troppo stretta.', 'Rallenta un po’, mi fa male.'], radio: [[10, 'toni', 'Così va bene. Senti il peso dietro e lascialo girare.']] },
      { tipo: 'slitta', chi: 'toni', da: 500, a: 960, vmax: 14, lamenti: ['Ahi. Più tonda.', 'Più larga, per favore.', 'Le buche le sento tutte. Girale intorno.'], radio: [[30, 'toni', 'Stai andando bene. Tieni questa velocità.']] },
      { chi: ['toni', 'greta'], scena: [
        ['toni', 'Grazie. Io la gara non la faccio più. Devi correre tu.', { g: 'indica', u: 'triste' }], ['toni', 'Ho un quaderno con tutta la Discesa, curva per curva.', { g: 'petto', u: 'serio' }],
        ['greta', 'Adesso pensa al ginocchio, Toni.', { g: 'conserte', u: 'preoccupato' }], ['toni', 'Nell’89 una ragazza stava vincendo. Cadde a due curve dalla fine.', { g: 'gratta', u: 'triste' }], ['toni', 'Mi fermai ad aiutarla. Pettorale 7. Il nome non l’ho mai saputo.', { g: 'nega', u: 'triste' }], ['greta', '…Devo tornare al baracchino.', { g: 'freddo', u: 'triste', p: 'primo' }],
      ] },
    ], premio: { monete: 100, tuta: 'soccorso' } },

  { id: 'sciolina', atto: 2, titolo: 'La sciolina', chi: 'sepp', figura: 'segreto', dove: { pista: 'Wasserfalleralm', s: 20, lato: -6 }, dopo: ['soccorso'], impara: 'Arresto secco, e poi immobili.',
    proposta: [
      ['sepp', 'Gli sci da gara di Volpe sono là sotto. Li guarda Rudi.', { g: 'indica', u: 'sornione' }], ['sepp', 'Questa è sciolina da fondo. Tiene in salita, in discesa frena.', { g: 'spiega', u: 'sornione' }],
      ['sepp', 'Se Rudi si gira, ti fermi. Quando non guarda, vai avanti.', { g: 'calma' }], SI('segreto', 'Ci penso io'), ...accetta, '#no', ['sepp', 'Va bene. Magari è meglio così.', { g: 'spalle', de: 'Schon gut. Vielleicht besser so.' }],
    ],
    tappe: [
      { tipo: 'furto', chi: 'rudi', da: 30, a: 124, radio: [[2, 'sepp', 'Piano. Appena si gira, sci di traverso e fermo.']] },
      { scena: [
        ['sepp', 'Fatto. Con quella sotto non va più da nessuna parte.', { g: 'ride', u: 'felice' }], ['sepp', 'Però a cento all’ora, se uno sci si pianta, si fa male.', { g: 'gratta', u: 'serio' }],
        { scelte: [['cuore', 'Li pulisco', 'pulisco'], ['ride', 'Restano così', 'resta']], muto: 'pulisco' },
        '#pulisco', { fa: 'ricorda', cosa: 'fonduta', vale: 0 }, ['sepp', 'Gut. Meglio. Se si vince, si vince sciando.', { g: 'annuisce', u: 'felice' }], '>fine',
        '#resta', { fa: 'ricorda', cosa: 'fonduta', vale: 1 }, ['sepp', 'Come vuoi. Però se cade, ci pensi tu.', { g: 'conserte', u: 'serio', de: 'Wie du willst. Aber wenn er stürzt, ist es deine Sache.' }],
      ] },
    ], premio: { monete: 90, tuta: 'fonduta' } },

  // ───────── Atto terzo: la Discesa
  { id: 'trucchi', atto: 3, titolo: 'Il video', chi: 'milo', figura: 'gara', dove: { posto: 'parco' }, dopo: ['sciolina'], impara: 'In aria compatti, all’atterraggio ginocchia morbide.',
    proposta: [
      ['milo', 'Ciao, sono Milo. Faccio video per la scuola sci.', { g: 'saluta', u: 'felice' }], ['milo', 'Ne vorrei uno su di te prima della gara. Un po’ di salti.', { g: 'filma', u: 'felice' }],
      ['milo', 'Hai tre minuti. Atterra pulito, se no non lo posso usare.', { g: 'spalle', u: 'sornione' }], SI('gara', 'Va bene'), ...accetta, '#no', ['milo', 'Nessun problema. Sono qui fino a stasera.', { g: 'spalle', u: 'sornione' }],
    ],
    tappe: [
      { tipo: 'salti', chi: 'milo', serve: 90, secondi: 180, radio: [[0, 'milo', 'Prendi un trampolino, e in aria fai qualcosa.']] },
      { scena: [
        ['milo', 'Buona, questa viene bene.', { g: 'applaude', u: 'felice' }], ['milo', 'Senti, Toni ce l’ha ancora quel quaderno? Lo tiene nella giacca?', { g: 'gratta', u: 'sornione' }], { scelte: [['calma', 'Perché?', 'perche'], ['si', 'Sì, sempre', 'certo']], muto: 'perche' },
        '#perche', ['milo', 'Niente, era per… per il video. Due pagine da riprendere.', { g: 'nega', u: 'stupito' }], '>poi', '#certo', ['milo', 'Ah, ok. Così, per sapere.', { g: 'annuisce', u: 'sornione' }],
        '#poi', ['milo', 'Devo andare. Ci vediamo.', { g: 'saluta', u: 'preoccupato' }],
      ] },
    ], premio: { monete: 90 } },

  { id: 'ladro', atto: 3, titolo: 'Il quaderno', chi: 'toni', figura: 'pugno', dove: { pista: 'Saxner II', s: 30, lato: 6 }, dopo: ['trucchi'], impara: 'In piano, basso come un uovo: l’aria frena più della neve.',
    proposta: [
      ['toni', 'Mi hanno preso il quaderno. Era Milo, è appena sceso di qui.', { g: 'indica', u: 'arrabbiato' }], ['toni', 'A sciare gliel’ho insegnato io. Non me l’aspettavo.', { g: 'pugno', u: 'triste' }],
      ['toni', 'Io con le stampelle non posso. Mettiti basso e prendilo.', { g: 'aiuto', u: 'arrabbiato' }], SI('pugno', 'Lo prendo'), ...accetta, '#no', ['toni', 'Lascia stare. Chiamo il maresciallo.', { g: 'testa', u: 'triste' }],
    ],
    tappe: [
      { tipo: 'caccia', chi: 'milo', da: 40, a: 1240, vantaggio: 42, bravura: 0.86, radio: [[8, 'toni', 'Sul piano stai basso, mani davanti.'], [420, 'toni', 'Passa all’interno delle curve, la strada è più corta.']] },
      { chi: ['milo'], posa: 'seduto', scena: [['milo', 'Basta, mi fermo. Dovevo portarlo a Volpe.', { g: 'calma', u: 'triste' }], ['milo', 'Sono indietro con l’affitto. Mi ha offerto tre mesi.', { g: 'gratta', u: 'triste' }], ['milo', 'Aspetta. Lo senti anche tu, questo rumore?', { g: 'indica', u: 'stupito', p: 'due' }]] },
      { tipo: 'valanga', da: 'qui', per: 420, dietro: 36, radio: [[2, 'milo', 'Valanga! Dritto, non frenare!']] },
      { chi: ['milo', 'cardamone'], scena: [
        ['milo', 'È passata a dieci metri. Mi tremano le gambe.', { g: 'testa', u: 'stupito' }], ['cardamone', 'Ho visto tutto da sopra. Il quaderno, per favore.', { g: 'conserte', u: 'serio', p: 'due' }],
        { se: (x) => !x.fatte.nastro, va: 'quaderno' }, ['cardamone', 'Non c’era vento. I pali della Valquieta invece ronzavano.', { g: 'gratta', u: 'serio' }], '#quaderno',
        { scelte: [['cuore', 'Lascialo andare', 'perdona'], ['pugno', 'È stato lui', 'consegna']], muto: 'perdona' },
        '#perdona', { fa: 'ricorda', cosa: 'milo', vale: 1 }, ['milo', 'Grazie. A Toni glielo dico io, di persona.', { g: 'abbraccia', u: 'triste' }], ['cardamone', 'Il quaderno è tornato. Per me può finire qui.', { g: 'annuisce', u: 'sornione' }], '>fine',
        '#consegna', { fa: 'ricorda', cosa: 'milo', vale: 0 }, ['milo', 'Giusto. Me lo merito.', { g: 'testa', u: 'triste' }], ['cardamone', 'Venga con me. Così mi racconta anche di Volpe.', { g: 'indica', u: 'sornione' }],
      ] },
    ], premio: { monete: 120, sci: 'lamina' } },

  { id: 'finale', atto: 3, titolo: 'La Discesa del Giovo', chi: 'toni', figura: 'gara', dove: { pista: 'Blosegg', s: 24, lato: -6 }, dopo: ['ladro'], impara: 'Tutto insieme: lama, linea, uovo. E sapere quando fermarsi.', ripeti: true,
    proposta: [
      { se: (x) => !!x.fine, va: 'ancora' },
      ['toni', 'Ci siamo. Due chilometri e mezzo, fino alle case.', { g: 'indica', u: 'serio' }], { se: (x) => tiene('uovo')(x) > 0.5, va: 'bravo' }, ['toni', 'Lui ti stacca sul piano. Lì devi stare basso.', { g: 'spiega' }], '>poi',
      '#ancora', ['toni', 'Vuoi rifarla? Volpe dice che ci sta.', { g: 'annuisce', u: 'sornione' }], '>poi', '#bravo', ['toni', 'Lamina nelle curve, basso sul piano. Sai già tutto.', { g: 'calma', u: 'felice' }],
      '#poi', SI('gara', 'Andiamo'), ...accetta, '#no', ['toni', 'Prenditi il tempo che ti serve. Io aspetto qui.', { g: 'spalle', u: 'sornione' }],
    ],
    tappe: [
      { chi: ['volpe', 'greta'], scena: [
        ['volpe', 'Ti faccio una proposta. Trecento monete e tu non parti.', { g: 'spiega', u: 'sornione' }], { scelte: [['gara', 'Si corre', 'corro'], ['soldi', 'Accetto', 'vendo']], muto: 'corro', t: 14 },
        '#vendo', { fa: 'finisci', come: 'venduto' }, '>fine',
        '#corro', ['volpe', 'Come vuoi. Ci vediamo giù.', { g: 'ride', u: 'sornione' }], ['greta', 'Tieni, mettiti questo. È il pettorale 7. Era il mio.', { g: 'petto', u: 'serio' }], ['greta', 'Nell’89 ero io. Dopo quella caduta non ho più sciato.', { g: 'annuisce', u: 'felice', p: 'primo' }],
      ] },
      { tipo: 'gara', chi: 'volpe', da: 34, a: 2470, bravura: 0.91, molle: 0.94, sbaglia: 0.76, ogni: 54, amp: 7.5, largo: 5, pubblico: true, radio: [[30, 'toni', 'Tienila in lamina, non farla scappare.'], [520, 'toni', 'Adesso spiana. Basso.'], [1100, 'greta', 'Curva lunga a destra. Entra larga, esci stretta.'], [1700, 'toni', 'Questo è il pezzo del quaderno. Lascia correre gli sci.']], urlo: 'Il ginocchio! Aiuto!', perde: 'Ha vinto Volpe' },
      { se: (x) => x.arrivo === 'corda', finale: 'corda' }, { finale: 'oro' },
    ], premio: { monete: 200 } },
  ...FIRMA,
]

/** I quattro finali: chi c'è, cosa si dicono, cosa resta. */
export const FINALI = {
  oro: { titolo: 'La valle è di tutti', chi: ['toni', 'greta', 'volpe'], premio: { monete: 150, tuta: 'discesa' }, scena: [
    ['toni', 'Hai vinto. Non pensavo di vederlo, un giorno così.', { g: 'pugno', u: 'felice' }], ['greta', 'Il cancello non si mette. Oggi la zuppa la offro io.', { g: 'applaude', u: 'felice' }],
    { se: (x) => !x.fatte.nastro, va: 'volpe' }, ['toni', 'I pali però sono ancora lì, Bomba. E la firma è la tua.', { g: 'indica', u: 'serio' }], '#volpe',
    { se: (x) => !x.visto, va: 'pulita' }, ['volpe', 'Ero a terra. Mi hai visto e hai tirato dritto.', { g: 'accusa', u: 'triste' }], { se: (x) => !x.scelte.fonduta, va: 'dritto' }, ['volpe', 'E sotto gli sci avevo sciolina da fondo. Complimenti.', { g: 'nega', u: 'seccato' }], '>poi',
    '#dritto', ['volpe', 'Io avrei fatto lo stesso. Non ne vado fiero.', { g: 'spalle', u: 'triste' }], '#poi', ['toni', 'La valle è salva. Io però nell’89 mi sono fermato.', { g: 'gratta', u: 'serio' }], '>fine',
    '#pulita', ['volpe', 'Hai sciato meglio tu. Firmo.', { g: 'conserte', u: 'seccato' }],
  ] },
  corda: { titolo: 'In cordata', chi: ['volpe', 'toni', 'greta'], premio: { monete: 150, tuta: 'cordata' }, scena: [
    ['volpe', 'Stavi vincendo. Perché ti sei fermato?', { g: 'testa', u: 'stupito' }], { scelte: [['cuore', 'Eri a terra', 'cosi'], ['ride', 'Ero stanco', 'stanco']], muto: 'cosi' },
    '#stanco', ['volpe', 'Non è vero. Però grazie.', { g: 'annuisce', u: 'felice' }], '>poi', '#cosi', ['volpe', 'Io non so se l’avrei fatto. Grazie.', { g: 'gratta', u: 'triste' }],
    '#poi', { se: (x) => !x.scelte.fonduta, va: 'niente' }, ['toni', 'Sotto gli sci ha della sciolina da fondo. Ne sai qualcosa?', { g: 'accusa', u: 'seccato' }], ['volpe', 'Ah, ecco perché. Va bene, siamo pari.', { g: 'ride', u: 'felice' }],
    '#niente', ['volpe', 'Il cancello non lo metto. La concessione la restituisco.', { g: 'indica', u: 'felice', p: 'due' }], ['greta', 'Nell’89 uno si fermò anche per me. Aveva una giacca rossa.', { g: 'petto', u: 'felice' }],
    ['toni', 'Eri tu, il pettorale 7?', { g: 'testa', u: 'stupito', p: 'primo' }], ['greta', 'Sì. Non ti ho mai ringraziato. Vieni, mangiamo qualcosa.', { g: 'abbraccia', u: 'felice' }],
    { se: (x) => !x.fatte.nastro, va: 'fine' }, ['volpe', 'La Valquieta vuole vuota la montagna. A me dissero solo di chiuderla.', { g: 'accusa', u: 'serio' }],
  ] },
  conto: { titolo: 'Secondi, ma insieme', chi: ['volpe', 'fumagalli', 'toni'], premio: { monete: 60 }, scena: [
    ['volpe', 'Ho vinto. Lunedì mettiamo il cancello.', { g: 'pugno', u: 'sornione' }], ['fumagalli', 'Un attimo. La concessione l’ho letta tutta.', { g: 'dito', u: 'sornione' }],
    ['fumagalli', 'A pagina ventotto c’è scritto che il passaggio resta pubblico.', { g: 'spiega', u: 'felice' }], ['fumagalli', 'Il cancello lo può mettere. Ma deve restare aperto.', { g: 'petto', u: 'felice', p: 'due' }],
    ['volpe', 'E lei chi è?', { g: 'testa', u: 'arrabbiato' }], ['toni', 'Uno che hai mandato sulla nera. E noi due domani ci alleniamo.', { g: 'accusa', u: 'sornione' }],
  ] },
  venduto: { titolo: 'Trecento monete', chi: ['volpe', 'toni', 'greta'], premio: { monete: 300 }, scena: [
    ['volpe', 'Trecento, contale pure. Lunedì arriva il cancello.', { g: 'spiega', u: 'sornione' }], ['toni', 'Potevi dirmelo prima. Avrei cercato qualcun altro.', { g: 'nega', u: 'triste' }], ['greta', 'Il pettorale ridammelo, per favore.', { g: 'conserte', u: 'serio' }], ['toni', 'Se cambi idea, lui la rivincita la accetta. Io sono qui.', { g: 'gratta', u: 'serio' }],
  ] },
}

/** I vestiti che si vincono solo così: nell'armadio compaiono quando sono tuoi. */
export const CAPI = {
  tuta: [
    { id: 'vecchiascuola', nome: 'Vecchia scuola', c: { giacca: 0xa3271f, spalle: 0xe9e2d2, pantaloni: 0x23262c, filo: 0xe9e2d2 } }, { id: 'soccorso', nome: 'Soccorso', c: { giacca: 0xd9331f, spalle: 0xf2d21f, pantaloni: 0x20242b, filo: 0xffffff } },
    { id: 'fonduta', nome: 'Sciolina', c: { giacca: 0xf0c23a, spalle: 0x7a4a1c, pantaloni: 0x3b2a1a, filo: 0xfff0b8 } }, { id: 'discesa', nome: 'La Discesa', c: { giacca: 0xf4f1e8, spalle: 0xb3161d, pantaloni: 0x14181f, filo: 0xd7a62e } }, { id: 'cordata', nome: 'Cordata', c: { giacca: 0x2f5d50, spalle: 0xa3271f, pantaloni: 0x23262c, filo: 0xf4f1e8 } },
    { id: 'turno', nome: 'Il turno', c: { giacca: 0x6b3f5c, spalle: 0x4b2c41, pantaloni: 0x2b2830, filo: 0xd9d5d2 } },
    { id: 'riga', nome: 'Una riga per volta', c: { giacca: 0x2d5f7c, spalle: 0xe8e2d4, pantaloni: 0x33373f, filo: 0xe8862e } },
  ],
  sci: [{ id: 'brunhilde', nome: 'Brunhilde', c: ['#2a2d31', '#e8761e', '#f2e14a'], fianco: 0xb0541a }, { id: 'lamina', nome: 'Lamina', c: ['#e9e2d2', '#a3271f', '#23262c'], fianco: 0x9aa3ad }],
}

// ───────── I lavoretti: sempre diversi, anche a storia finita. n: quante volte l'hai già fatto (diventa più difficile); c(): caso del giorno.
const piu = (n, passo, max) => 1 + Math.min(max, n * passo)
export const LAVORETTI = {
  consegna: { titolo: 'Consegna', figura: 'brinda', da: 'brodo', piste: ['Enzian II', 'Saxner I', 'Kalcher Alm I', 'Rinneralm I'], chiede: ['C’è una torta da portare giù intera. Ti va?', 'Mio nonno aspetta giù. Gli porti la cioccolata, senza versarla?', 'Al rifugio sotto mancano le uova. Le porti tu, piano?'], grazie: ['È arrivato tutto intero. Grazie.', 'Non ne hai versato niente. Grazie davvero.'], fai: (n) => ({ tipo: 'brodo', lunga: 520, calma: 2.7 / piu(n, 0.04, 0.24), porta: 'thermos', vuoto: 'È tutto per terra' }) },
  scorta: { titolo: 'Accompagna', figura: 'aiuto', da: 'smarrito', piste: ['Kalcher Alm III', 'Saxner I', 'Enzian I'], chiede: ['Ho perso il gruppo e non conosco la pista. Mi porti giù?', 'Qui è troppo ripido per me. Scendi piano, che ti seguo?', 'Mi avevano detto che era facile. Mi accompagni giù?'], grazie: ['Grazie. Senza di te ero ancora lassù.', 'Con qualcuno davanti è tutta un’altra cosa. Grazie.'], fai: (n) => ({ tipo: 'scorta', lunga: 480, vmax: 10.5 / piu(n, 0.03, 0.15) }) },
  soccorso: { titolo: 'Soccorso', figura: 'aiuto', da: 'soccorso', piste: ['Saxner II', 'Kalcher Alm I', 'Enzian II'], chiede: ['Ho preso una storta, la caviglia non regge.', 'Il ginocchio non regge. Mi porti giù con la slitta?'], grazie: ['Grazie. Qui c’è già il medico che mi guarda.', 'Non ho sentito neanche una buca. Grazie.'], fai: (n) => ({ tipo: 'slitta', lunga: 480, vmax: 14 / piu(n, 0.02, 0.12) }) },
  slalom: { titolo: 'Le porte', figura: 'sci', da: 'lama', piste: ['Saxner I', 'Rinneralm I', 'Enzian I', 'Piste 2b'], chiede: ['Ho messo giù due porte per allenarmi. Vuoi provarle?', 'Il tracciato è libero. Lo fai anche tu?'], grazie: ['Hai tenuto bene la linea.', 'Pulito. La prossima volta le metto più strette.'], fai: (n) => ({ tipo: 'porte', lunga: 520, ogni: 38 / piu(n, 0.03, 0.18), amp: 4.6 * piu(n, 0.04, 0.24), serve: 0.6, lama: 24 }) },
  notte: { titolo: 'Fiaccolata', figura: 'spia', da: 'gatta', piste: ['Waldabfahrt', 'Saxner I'], chiede: ['Stasera c’è la fiaccolata e manca chi apre. Vai tu davanti?'], grazie: ['Ci hanno seguito tutti fino in fondo. Grazie.'], fai: (n) => ({ tipo: 'porte', buio: true, lunga: 560, ogni: 44, amp: 4.4 * piu(n, 0.04, 0.24), serve: 0.55, lama: 22 }) },
  foto: { titolo: 'La foto', figura: 'foto', da: 'camoscio', piste: ['Saxner II', 'Waldabfahrt', 'Enzian II'], chiede: ['Il camoscio è tornato al bordo del bosco. Me lo fotografi?', 'Mi serve una foto del camoscio per il calendario. Ci provi?'], grazie: ['Questa va benissimo, si vede anche il pelo d’inverno.'], fai: () => ({ tipo: 'foto', lunga: 700, fughe: 1 }) },
  sfida: { titolo: 'Fino in fondo', figura: 'gara', da: 'lama', piste: ['Saxner I', 'Enzian I', 'Rinneralm II', 'Kalcher Alm I'], chiede: ['Facciamo una corsa fino in fondo? Chi perde paga da bere.', 'Ti ho visto scendere, vai forte. Facciamo fino in fondo?'], grazie: ['Hai vinto tu. Pago io.', 'Oggi andavi più forte. Pago io.'], fai: (n) => ({ tipo: 'gara', lunga: 620, bravura: Math.min(0.97, 0.84 + n * 0.02) }) },
  ladro: { titolo: 'Al ladro!', figura: 'pugno', da: 'ladro', piste: ['Saxner II', 'Kalcher Alm I', 'Enzian II'], chiede: ['Quello mi ha preso lo zaino! Lo fermi tu?', 'Mi ha portato via i guanti dal tavolo. Riesci a prenderlo?'], grazie: ['C’è ancora tutto dentro. Grazie.'], fai: (n) => ({ tipo: 'caccia', lunga: 1000, vantaggio: 40, bravura: Math.min(0.92, 0.84 + n * 0.015) }) },
  salti: { titolo: 'Chi salta di più', figura: 'gara', da: 'trucchi', parco: true, chiede: ['Ho appena fatto cinquanta punti. Ci provi anche tu?'], grazie: ['Meglio di me. Bei salti.'], fai: (n) => ({ tipo: 'salti', serve: 50 + Math.min(60, n * 10), secondi: 180 }) },
}
