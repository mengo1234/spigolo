// La storia: dodici missioni in tre atti, tutta gente inventata. Solo dati e battute; chi la fa girare è storia.js.
// Una battuta: ['chi', 'testo', { g: gesto, u: umore, p: inquadratura, de: come lo dice in tedesco }]. x è quello che la storia ricorda:
// x.scelte, x.tecnica (0..1 per ogni cosa imparata), x.errori (tentativi in questa missione), x.fine. Le frasi stanno sotto i 70 caratteri: si leggono da tre metri.
// Ogni missione: chi la dà e dove sta, cosa bisogna aver fatto prima, la proposta, le tappe (ognuna è un punto da cui si riparte), il premio.
const SI = (figura, parole = 'Ci sto') => ({ scelte: [['tempo', 'Dopo', 'no'], [figura, parole, 'si']], muto: 'no' })
const accetta = ['#si', { fa: 'accetta' }, '>fine'], tiene = (k) => (x) => (x.tecnica[k] ?? 0)

export const MISSIONI = [
  // ───────── Atto primo: imparare a stare in piedi
  { id: 'lama', atto: 1, titolo: 'La lama', chi: 'toni', figura: 'sci', dove: { pista: 'Saxner I', s: 40, lato: -5 }, dopo: [], impara: 'Piega le caviglie: decide lo spigolo.',
    proposta: [
      ['toni', 'Fermo lì. Tu scii o sposti la neve?', { g: 'accusa', u: 'sornione' }],
      { scelte: [['ride', 'Sposto', 'sposto'], ['sci', 'Scio!', 'scio']], muto: 'sposto' },
      '#scio', ['toni', 'Certo. E io sono una ballerina.', { g: 'ride', u: 'felice' }], '>poi',
      '#sposto', ['toni', 'Onesto. È già un inizio.', { g: 'annuisce', u: 'sornione' }],
      '#poi', ['toni', 'Toni. Cinquant’anni di lamine. Le ginocchia, ottanta.', { g: 'petto' }],
      ['toni', 'La curva la fa lo spigolo. Tu devi solo non disturbare.', { g: 'spiega' }],
      SI('sci', 'Insegnami'), ...accetta, '#no', ['toni', 'Io sono qui. La neve, fino ad aprile.', { g: 'spalle' }],
    ],
    tappe: [
      { tipo: 'porte', da: 50, a: 380, ogni: 40, amp: 4.4, largo: 6.5, serve: 0.5, lama: 22, lezione: 'Di più! Ginocchia dentro la curva!', radio: [[4, 'toni', 'Passa fra i pali. E inclina, non girare le spalle!']] },
      { tipo: 'porte', da: 380, a: 780, ogni: 36, amp: 5.2, largo: 6, serve: 0.55, lama: 26, lezione: 'Senti il binario? Se senti grattare, è formaggio.', radio: [[4, 'toni', 'Adesso più stretto. Aspetta che lo sci ti porti.']] },
      { scena: [
        { se: (x) => tiene('lama')(x) < 0.45, va: 'cosi' }, ['toni', 'Due binari puliti. Mi è entrato qualcosa nell’occhio.', { g: 'testa', u: 'felice' }], '>poi',
        '#cosi', ['toni', 'Metà lama e metà rastrello. Ma la metà buona è buona.', { g: 'annuisce', u: 'sornione' }],
        '#poi', ['toni', 'Una volta qui si correva la Discesa del Giovo.', { g: 'indica', p: 'due' }], ['toni', 'Tutta la valle, dal Blosegg alle case. Senza pubblico pagante.', { g: 'spiega' }],
        ['toni', 'Ora la vuole Volpe, il campione. Per il suo club privato.', { g: 'accusa', u: 'seccato' }], ['toni', 'Serve qualcuno che lo batta. Non guardare dietro, parlo con te.', { g: 'dito' }],
      ] },
    ], premio: { monete: 50, tuta: 'vecchiascuola' } },

  { id: 'brodo', atto: 1, titolo: 'Senza rovesciare', chi: 'greta', figura: 'brinda', dove: { pista: 'Wasserfalleralm', s: 30, lato: 6 }, dopo: ['lama'], impara: 'Curve tonde: la velocità non deve cambiare di colpo.',
    proposta: [
      ['greta', 'Sei tu la nuova vittima di Toni? Complimenti.', { g: 'saluta', u: 'sornione' }], ['greta', 'Greta. Il mio baracchino è una slitta con una pentola.', { g: 'indica', p: 'due' }],
      ['greta', 'Toni ha la schiena bloccata. Gli serve il brodo. Tutto.', { g: 'spiega' }], ['greta', 'Il thermos non ha il tappo. L’ha perso lui, nell’89.', { g: 'spalle', u: 'sornione' }],
      SI('brinda', 'Lo porto'), ...accetta, '#no', ['greta', 'Il brodo aspetta. Le schiene meno.', { g: 'fianchi' }],
    ],
    tappe: [
      { tipo: 'brodo', da: 40, a: 460, calma: 2.7, serve: 0.35, radio: [[6, 'greta', 'Curve larghe e tonde! Il brodo non ama gli strappi.']] },
      { tipo: 'brodo', da: 460, a: 880, calma: 2.5, serve: 0.35, radio: [[10, 'greta', 'Qui è più ripido. Entra piano, esci piano.']] },
      { chi: ['toni', 'greta'], scena: [
        ['toni', 'Brodo! L’unica medicina che non discute.', { g: 'beve', u: 'felice' }], { se: (x) => tiene('calma')(x) > 0.6, va: 'pieno' }, ['toni', 'Ne manca. Lo avete annaffiato, il larice?', { g: 'nega', u: 'sornione' }], '>poi',
        '#pieno', ['toni', 'Non ne manca una goccia. Hai le ginocchia di velluto.', { g: 'annuisce', u: 'felice' }],
        '#poi', ['greta', 'Se le tenesse lui così, non vivrei di brodo.', { g: 'fianchi', u: 'sornione' }], ['toni', 'Greta non scia. Ha paura. Vero, Greta?', { g: 'indica', p: 'due' }], ['greta', '…Vero.', { g: 'gratta', u: 'serio' }],
      ] },
    ], premio: { monete: 60 } },

  { id: 'smarrito', atto: 1, titolo: 'Il ragioniere', chi: 'fumagalli', figura: 'aiuto', dove: { pista: 'Kalcher Alm III', s: 40, lato: 7 }, dopo: ['lama'], impara: 'Decidi tu la velocità: chiudi la curva verso monte.',
    proposta: [
      ['fumagalli', 'Scusi! Questa è la pista del bar?', { g: 'aiuto', u: 'preoccupato' }], { scelte: [['no', 'No', 'davvero'], ['ride', 'È in cima', 'cima']], muto: 'davvero' },
      '#cima', ['fumagalli', 'In cima a cosa? Io sono in cima!', { g: 'testa', u: 'stupito' }], '>poi', '#davvero', ['fumagalli', 'Lo sapevo. Il bar aveva un tetto.', { g: 'gratta', u: 'triste' }],
      '#poi', ['fumagalli', 'Ragionier Fumagalli. Seconda ora di sci. Della vita.', { g: 'petto' }], ['fumagalli', 'Mi accompagna giù? Io la seguo. Se non corre.', { g: 'calma', u: 'preoccupato' }],
      SI('aiuto', 'Mi segua'), ...accetta, '#no', ['fumagalli', 'Non mi muovo. Ne sono capace benissimo.', { g: 'freddo' }],
    ],
    tappe: [
      { tipo: 'scorta', chi: 'fumagalli', da: 45, a: 560, vmax: 10, radio: [[8, 'fumagalli', 'Eccomi! Credo. Lei tenga questa velocità!']] },
      { tipo: 'scorta', chi: 'fumagalli', da: 560, a: 1090, vmax: 10.5, radio: [[20, 'fumagalli', 'Sto curvando! Lo dica a mia moglie!'], [260, 'fumagalli', 'Ma lei frena senza cadere? È legale?']] },
      { scena: [
        ['fumagalli', 'Vivo! E ho lo scontrino.', { g: 'applaude', u: 'felice' }], ['fumagalli', 'Sa chi mi ha mandato lassù? Uno tutto bianco, tutto dorato.', { g: 'spiega', u: 'seccato' }],
        ['fumagalli', '«Questa pista è per soci.» Io sono socio della bocciofila!', { g: 'pugno', u: 'arrabbiato' }], ['fumagalli', 'Se le serve un ragioniere, io so contare. Anche i torti.', { g: 'dito', u: 'sornione' }],
      ] },
    ], premio: { monete: 60 } },

  { id: 'gatta', atto: 1, titolo: 'Brunhilde', chi: 'sepp', figura: 'spia', dove: { pista: 'Waldabfahrt', s: 40, lato: -6 }, dopo: ['brodo', 'smarrito'], impara: 'Guarda due curve avanti, non le punte.',
    proposta: [
      ['sepp', 'Grüß Gott. Du bist der, der alles umfährt?', { g: 'annuisce', de: 'Grüß Gott. Du bist der, der alles umfährt?' }], ['sepp', 'Sepp. Guido Brunhilde. Undici tonnellate, gran carattere.', { g: 'petto', u: 'felice' }],
      ['sepp', 'Stanotte la valle è buia e i fari sono rotti. Rotti bene.', { g: 'spalle', u: 'sornione' }], ['sepp', 'Tu scendi con la lampada e segui le torce. Io vengo dopo.', { g: 'indica' }],
      SI('spia', 'Accendo'), ...accetta, '#no', ['sepp', 'Gut. Brunhilde dorme volentieri.', { g: 'conserte', de: 'Gut. Brunhilde schläft gern.' }],
    ],
    tappe: [
      { tipo: 'porte', buio: true, da: 60, a: 720, ogni: 44, amp: 4.4, largo: 6.5, serve: 0.55, lama: 22, cadute: 2, radio: [[6, 'sepp', 'Non guardare gli sci. Loro sanno dove sono.'], [300, 'sepp', 'Bravo. Augen vor. Occhi avanti.']] },
      { tipo: 'porte', buio: true, da: 720, a: 1400, ogni: 40, amp: 5, largo: 6, serve: 0.55, lama: 24, cadute: 2, radio: [[8, 'sepp', 'Adesso il bosco. Una torcia, e già cerchi la prossima.']] },
      { chi: ['sepp', 'volpe'], scena: [
        ['volpe', 'Che romantico. Un trattore e una candela.', { g: 'applaude', u: 'sornione' }], ['sepp', 'Gatto. Delle nevi.', { g: 'conserte', u: 'seccato', p: 'due' }],
        ['volpe', 'Da lunedì qui c’è un cancello. Soci, spumante, silenzio.', { g: 'indica', u: 'sornione' }], { scelte: [['calma', 'È di tutti', 'tutti'], ['gara', 'Ti sfido', 'sfido']], muto: 'tutti' },
        '#tutti', ['volpe', 'Di tutti. Che parola umida.', { g: 'ride', u: 'felice' }], '>poi', '#sfido', ['volpe', 'Tu? Ho sciolina più vecchia di te.', { g: 'ride', u: 'felice' }],
        '#poi', ['volpe', 'Portami la sfida per iscritto. Alla mia festa. Se entri.', { g: 'accusa', u: 'sornione' }],
      ] },
    ], premio: { monete: 80, sci: 'brunhilde' } },

  // ───────── Atto secondo: chi gioca sporco
  { id: 'festa', atto: 2, titolo: 'La festa', chi: 'fumagalli', figura: 'brinda', dove: { pista: 'Aberhamwiese', s: 6, lato: 5 }, dopo: ['gatta'], impara: 'Curve corte: gambe svelte, spalle ferme.',
    proposta: [
      ['fumagalli', 'Ho scritto la sfida. In bella copia, tre copie.', { g: 'petto', u: 'felice' }], ['fumagalli', 'Volpe è in fondo alla pista. In mezzo ci sono tutti gli altri.', { g: 'indica', u: 'preoccupato' }],
      ['fumagalli', 'Ballano. Non guardano. Alcuni non stanno in piedi già da soli.', { g: 'calma', u: 'preoccupato' }], SI('brinda', 'Passo io'), ...accetta, '#no', ['fumagalli', 'Intanto controllo le virgole.', { g: 'annuisce' }],
    ],
    tappe: [
      { tipo: 'folla', da: 10, a: 262, urti: 4, varco: 2.9, radio: [[4, 'fumagalli', 'Curve corte! E chieda permesso!']] },
      { chi: ['volpe', 'rudi'], scena: [
        ['volpe', 'Sei entrato. E sai di birra. Rudi, leggi.', { g: 'fianchi', u: 'sornione' }], ['rudi', '«Il sottoscritto sfida…» Ci sono tre timbri.', { g: 'gratta', u: 'stupito', p: 'due' }],
        ['volpe', 'Una gara. La Discesa intera. Se vinco io, cancello.', { g: 'accusa', u: 'serio' }], ['volpe', 'Se vinci tu… no, scusa. Mi viene da ridere.', { g: 'ride', u: 'felice' }],
      ] },
    ], premio: { monete: 70 } },

  { id: 'ombra', atto: 2, titolo: 'L’ombra', chi: 'cardamone', figura: 'spia', dove: { pista: 'Piste 2b', s: 30, lato: -6 }, dopo: ['festa'], impara: 'Fermarsi subito: sci di traverso, peso a valle.',
    proposta: [
      ['cardamone', 'Maresciallo Cardamone. Lei non mi ha visto.', { g: 'annuisce' }], { scelte: [['no', 'Visto chi?', 'bene'], ['ride', 'La divisa…', 'divisa']], muto: 'bene' },
      '#divisa', ['cardamone', 'È mimetica. In caserma funziona.', { g: 'petto', u: 'seccato' }], '>poi', '#bene', ['cardamone', 'Ecco. Lei ha un futuro.', { g: 'dito', u: 'sornione' }],
      '#poi', ['cardamone', 'Rudi, il meccanico di Volpe, esce ogni giorno a quest’ora.', { g: 'indica', p: 'due' }], ['cardamone', 'Lo segua. Se si volta, lei è un albero.', { g: 'spiega' }],
      SI('spia', 'Lo seguo'), ...accetta, '#no', ['cardamone', 'Resto qui. Mimetizzato.', { g: 'conserte' }],
    ],
    tappe: [
      { tipo: 'pedina', chi: 'rudi', da: 50, a: 560, radio: [[4, 'cardamone', 'Quando rallenta, freni anche lei. Di traverso!']] },
      { tipo: 'pedina', chi: 'rudi', da: 560, a: 1080, radio: [[60, 'cardamone', 'Ottimo albero. Continui.']] },
      { chi: ['cardamone', 'rudi'], scena: [
        ['cardamone', 'Allora? Con chi si è visto?', { g: 'accusa' }], ['cardamone', 'Un berretto viola… e una telecamera. Interessante.', { g: 'testa', u: 'stupito' }],
        ['cardamone', 'In paese ce n’è uno solo. O due. Uno è in lavatrice.', { g: 'gratta', u: 'sornione' }], ['cardamone', 'Non lo dica a nessuno. Io lo dico solo al bar.', { g: 'dito' }],
      ] },
    ], premio: { monete: 80 } },

  { id: 'camoscio', atto: 2, titolo: 'Il testimone', chi: 'greta', figura: 'foto', dove: { pista: 'Saxner II', s: 40, lato: -7 }, dopo: ['festa'], impara: 'Rallentare presto è più silenzioso che frenare tardi.',
    proposta: [
      ['greta', 'Volpe giura che nel bosco non vive nessuno.', { g: 'fianchi', u: 'seccato' }], ['greta', 'Il nessuno ha quattro zampe e mi ruba le croste di pane.', { g: 'spiega', u: 'sornione' }],
      ['greta', 'Con una foto, il cancello non lo può mettere. È la legge.', { g: 'dito' }], ['greta', 'Avvicinati piano. Fermati. Respira dopo.', { g: 'calma' }],
      SI('foto', 'Vado'), ...accetta, '#no', ['greta', 'Lui torna. Il pane lo metto io.', { g: 'annuisce', u: 'sornione' }],
    ],
    tappe: [
      { tipo: 'foto', chi: 'greta', da: 50, a: 1150, fughe: 2, radio: [[6, 'greta', 'È al bordo del bosco, più giù. Arriva lento.']] },
      { scena: [
        ['greta', 'Guarda che muso. Sembra Toni quando paga.', { g: 'ride', u: 'felice' }], ['greta', 'Hai frenato bene. Pulito, come…', { g: 'annuisce', u: 'serio' }], { scelte: [['calma', 'Come chi?', 'chi'], ['spia', 'Tu scii!', 'scii']], muto: 'chi' },
        '#scii', ['greta', 'Io cucino. Chi te l’ha detto?', { g: 'nega', u: 'stupito' }], '>poi', '#chi', ['greta', 'Come nessuno. Ho la zuppa sul fuoco.', { g: 'gratta', u: 'serio' }],
        '#poi', ['greta', 'Vai. E non dire a Toni che me ne intendo.', { g: 'dito', u: 'serio' }],
      ] },
    ], premio: { monete: 80 } },

  { id: 'soccorso', atto: 2, titolo: 'La barella', chi: 'cardamone', figura: 'aiuto', dove: { pista: 'Kalcher Alm I', s: 30, lato: 6 }, dopo: ['ombra', 'camoscio'], impara: 'Curve grandi e tonde: chi segue sente tutto.',
    proposta: [
      ['cardamone', 'Venga subito. È Toni. È caduto provando la Discesa.', { g: 'aiuto', u: 'preoccupato' }], ['cardamone', 'Il soccorso è fermo al Passo Giovo, c’è un pullman di traverso.', { g: 'indica', u: 'seccato' }],
      ['cardamone', 'La slitta c’è. Le gambe buone le ha lei.', { g: 'calma', u: 'serio' }], SI('aiuto', 'Lo porto giù'), ...accetta, '#no', ['cardamone', 'Gli tengo compagnia. Ma lui racconta.', { g: 'testa' }],
    ],
    tappe: [
      { chi: ['toni'], posa: 'seduto', scena: [['toni', 'Non guardarmi così. È il ginocchio nuovo. Quello vecchio sta bene.', { u: 'triste', g: 'testa' }], ['toni', 'La slitta ti segue in ritardo. Tu curva prima, e largo.', { g: 'spiega', u: 'serio' }]] },
      { tipo: 'slitta', chi: 'toni', da: 50, a: 500, vmax: 14, lamenti: ['Ahi! Quella era una curva o una lite?', 'Largo! Sono fragile, non congelato!', 'Dolce! Ho il brodo nello stomaco!'], radio: [[10, 'toni', 'Così. Senti il peso dietro? Non litigarci.']] },
      { tipo: 'slitta', chi: 'toni', da: 500, a: 960, vmax: 14, lamenti: ['Ahi! Più tonda!', 'Largo, ho detto LARGO!', 'Le buche contale tu, io le sento!'], radio: [[30, 'toni', 'Ho visto gente scendere peggio. Senza slitta.']] },
      { chi: ['toni', 'greta'], scena: [
        ['toni', 'Bel viaggio. La Discesa però adesso è tua.', { g: 'indica', u: 'triste' }], ['toni', 'Ho un quaderno. Ogni gobba, ogni curva, dal 1974.', { g: 'petto', u: 'serio' }],
        ['greta', 'Lascia stare il quaderno. Ti fa male.', { g: 'conserte', u: 'preoccupato' }], ['toni', 'Nell’89 una ragazza volava. Cadde a due curve dalla fine.', { g: 'gratta', u: 'triste' }], ['toni', 'Mi fermai. Il pettorale 7 non disse mai il suo nome.', { g: 'nega', u: 'triste' }], ['greta', '…La zuppa.', { g: 'freddo', u: 'triste', p: 'primo' }],
      ] },
    ], premio: { monete: 100, tuta: 'soccorso' } },

  { id: 'sciolina', atto: 2, titolo: 'La fonduta', chi: 'sepp', figura: 'segreto', dove: { pista: 'Wasserfalleralm', s: 20, lato: -6 }, dopo: ['soccorso'], impara: 'Arresto secco, e poi immobili.',
    proposta: [
      ['sepp', 'Gli sci di Volpe sono là sotto. Con la guardia.', { g: 'indica', u: 'sornione' }], ['sepp', 'Questa è fonduta. Sembra sciolina. Non è sciolina.', { g: 'spiega', u: 'sornione' }],
      ['sepp', 'Quando Rudi guarda, tu sei neve. Quando non guarda, spalmi.', { g: 'calma' }], SI('segreto', 'Spalmo'), ...accetta, '#no', ['sepp', 'Die Fondue wird kalt. Si fredda.', { g: 'spalle', de: 'Schade. Die Fondue wird kalt.' }],
    ],
    tappe: [
      { tipo: 'furto', chi: 'rudi', da: 30, a: 150, radio: [[2, 'sepp', 'Piano. E quando si gratta la testa, freni.']] },
      { scena: [
        ['sepp', 'Profumano di festa. Contento?', { g: 'ride', u: 'felice' }], ['sepp', 'Però con la fonduta, a cento all’ora… si può fare male.', { g: 'gratta', u: 'serio' }],
        { scelte: [['cuore', 'Li pulisco', 'pulisco'], ['ride', 'Restano così', 'resta']], muto: 'pulisco' },
        '#pulisco', { fa: 'ricorda', cosa: 'fonduta', vale: 0 }, ['sepp', 'Gut. Vincere si vince con le gambe. Il resto lo mangio io.', { g: 'annuisce', u: 'felice' }], '>fine',
        '#resta', { fa: 'ricorda', cosa: 'fonduta', vale: 1 }, ['sepp', 'Tua la scelta. Tuo il sonno.', { g: 'conserte', u: 'serio', de: 'Deine Wahl. Dein Schlaf.' }],
      ] },
    ], premio: { monete: 90, tuta: 'fonduta' } },

  // ───────── Atto terzo: la Discesa
  { id: 'trucchi', atto: 3, titolo: 'Facciamo il video', chi: 'milo', figura: 'gara', dove: { posto: 'parco' }, dopo: ['sciolina'], impara: 'In aria compatti, all’atterraggio ginocchia morbide.',
    proposta: [
      ['milo', 'Eccoti! Milo. Filmo tutto, monto niente.', { g: 'saluta', u: 'felice' }], ['milo', 'Un video su di te, prima della gara. Salti, trick, gloria.', { g: 'filma', u: 'felice' }],
      ['milo', 'Sessanta punti in tre minuti. Io il doppio, ma non si vanta.', { g: 'spalle', u: 'sornione' }], SI('gara', 'Riprendi'), ...accetta, '#no', ['milo', 'Tranquillo. La batteria è al tre per cento da ieri.', { g: 'spalle', u: 'sornione' }],
    ],
    tappe: [
      { tipo: 'salti', chi: 'milo', serve: 60, secondi: 180, radio: [[0, 'milo', 'Cerca un trampolino! In aria lancia un trick!']] },
      { scena: [
        ['milo', 'Bello! Milioni di visualizzazioni. Forse dodici.', { g: 'applaude', u: 'felice' }], ['milo', 'Senti… Toni tiene ancora quel quaderno nella giacca rossa?', { g: 'gratta', u: 'sornione' }], { scelte: [['calma', 'Perché?', 'perche'], ['si', 'Certo', 'certo']], muto: 'perche' },
        '#perche', ['milo', 'Così. Per il video. Per… l’inquadratura.', { g: 'nega', u: 'stupito' }], '>poi', '#certo', ['milo', 'Ah. Tasca destra? No, così, curiosità.', { g: 'annuisce', u: 'sornione' }],
        '#poi', ['milo', 'Devo scappare. Letteralmente.', { g: 'saluta', u: 'preoccupato' }],
      ] },
    ], premio: { monete: 90 } },

  { id: 'ladro', atto: 3, titolo: 'Il quaderno', chi: 'toni', figura: 'pugno', dove: { pista: 'Saxner II', s: 30, lato: 6 }, dopo: ['trucchi'], impara: 'In piano, basso come un uovo: l’aria frena più della neve.',
    proposta: [
      ['toni', 'Il quaderno. Non c’è più. Berretto viola, è sceso di qui!', { g: 'indica', u: 'arrabbiato' }], ['toni', 'Milo. Gli ho insegnato io a stare in piedi, a quel… regista.', { g: 'pugno', u: 'triste' }],
      ['toni', 'Mettiti a uovo e vai! Io con le stampelle faccio il tifo.', { g: 'aiuto', u: 'arrabbiato' }], SI('pugno', 'Lo prendo'), ...accetta, '#no', ['toni', 'Va bene. Tanto ha la telecamera pesante.', { g: 'testa', u: 'triste' }],
    ],
    tappe: [
      { tipo: 'caccia', chi: 'milo', da: 40, a: 1240, vantaggio: 42, bravura: 0.86, radio: [[8, 'toni', 'Giù! A uovo! Mani davanti!'], [420, 'toni', 'Chiudi gli angoli: la strada corta è dentro!']] },
      { chi: ['milo'], posa: 'seduto', scena: [['milo', 'Va bene! Va bene. L’ho venduto a Volpe. Cioè, quasi.', { g: 'calma', u: 'triste' }], ['milo', 'Mi pagava l’affitto. Tre mesi. E la telecamera.', { g: 'gratta', u: 'triste' }], ['milo', 'Ehi… lo senti anche tu questo rumore?', { g: 'indica', u: 'stupito', p: 'due' }]] },
      { tipo: 'valanga', da: 'qui', per: 420, dietro: 36, radio: [[2, 'milo', 'VALANGA! Non frenare! NON FRENARE!']] },
      { chi: ['milo', 'cardamone'], scena: [
        ['milo', 'Siamo vivi. E non stavo filmando.', { g: 'testa', u: 'stupito' }], ['cardamone', 'Buongiorno. Io invece passavo. Il quaderno, prego.', { g: 'conserte', u: 'serio', p: 'due' }],
        { scelte: [['cuore', 'È un amico', 'perdona'], ['pugno', 'È stato lui', 'consegna']], muto: 'perdona' },
        '#perdona', { fa: 'ricorda', cosa: 'milo', vale: 1 }, ['milo', 'Dopo quello che ho fatto? …Ti devo una vita. E un caffè.', { g: 'abbraccia', u: 'triste' }], ['cardamone', 'Non ho visto niente. Mi viene sempre meglio.', { g: 'annuisce', u: 'sornione' }], '>fine',
        '#consegna', { fa: 'ricorda', cosa: 'milo', vale: 0 }, ['milo', 'Giusto. Almeno inquadrami bene.', { g: 'testa', u: 'triste' }], ['cardamone', 'Venga, regista. In caserma c’è una luce bellissima.', { g: 'indica', u: 'sornione' }],
      ] },
    ], premio: { monete: 120, sci: 'lamina' } },

  { id: 'finale', atto: 3, titolo: 'La Discesa del Giovo', chi: 'toni', figura: 'gara', dove: { pista: 'Blosegg', s: 24, lato: -6 }, dopo: ['ladro'], impara: 'Tutto insieme: lama, linea, uovo. E sapere quando fermarsi.', ripeti: true,
    proposta: [
      { se: (x) => !!x.fine, va: 'ancora' },
      ['toni', 'Ci siamo. Due chilometri e mezzo, fino alle case di Racines.', { g: 'indica', u: 'serio' }], { se: (x) => tiene('uovo')(x) > 0.5, va: 'bravo' }, ['toni', 'In piano, basso! È lì che ti scappa, il signorino.', { g: 'spiega' }], '>poi',
      '#ancora', ['toni', 'Ancora la Discesa? Si può sempre finire in un altro modo.', { g: 'annuisce', u: 'sornione' }], '>poi', '#bravo', ['toni', 'Lama nelle curve, uovo in piano. Lo sai già. Respira.', { g: 'calma', u: 'felice' }],
      '#poi', SI('gara', 'Andiamo'), ...accetta, '#no', ['toni', 'La montagna non scappa. Lui forse sì.', { g: 'spalle', u: 'sornione' }],
    ],
    tappe: [
      { chi: ['volpe', 'greta'], scena: [
        ['volpe', 'Facciamo prima. Trecento monete, e tu hai mal di pancia.', { g: 'spiega', u: 'sornione' }], { scelte: [['gara', 'Si corre', 'corro'], ['soldi', 'Accetto', 'vendo']], muto: 'corro', t: 14 },
        '#vendo', { fa: 'finisci', come: 'venduto' }, '>fine',
        '#corro', ['volpe', 'Che spreco di dignità. La mia, a stare qui.', { g: 'ride', u: 'sornione' }], ['greta', 'Pettorale 7. L’ho tenuto trentasette anni. Ora è tuo.', { g: 'petto', u: 'serio' }], ['greta', 'Nell’89 ero io. Avevo quasi vinto. Tu finiscila.', { g: 'annuisce', u: 'felice', p: 'primo' }],
      ] },
      { tipo: 'gara', chi: 'volpe', da: 34, a: 2470, bravura: 0.98, molle: 0.94, sbaglia: 0.76, ogni: 54, amp: 7.5, largo: 5, pubblico: true, radio: [[30, 'toni', 'Lama! Tieni la linea!'], [520, 'toni', 'Adesso spiana: uovo!'], [1100, 'greta', 'Curva lunga a destra. Entra larga, esci stretta!'], [1700, 'toni', 'È il pezzo del quaderno. Fidati e lascia correre!']], urlo: 'Aaah! Il ginocchio! Aiuto!', perde: 'Ha vinto Volpe' },
      { se: (x) => x.arrivo === 'corda', finale: 'corda' }, { finale: 'oro' },
    ], premio: { monete: 200 } },
]

/** I quattro finali: chi c'è, cosa si dicono, cosa resta. */
export const FINALI = {
  oro: { titolo: 'La valle è di tutti', chi: ['toni', 'greta', 'volpe'], premio: { monete: 150, tuta: 'discesa' }, scena: [
    ['toni', 'Primo! Cinquant’anni che aspetto di dirlo di qualcuno.', { g: 'pugno', u: 'felice' }], ['greta', 'La valle resta aperta. Zuppa per tutti!', { g: 'applaude', u: 'felice' }],
    { se: (x) => !x.visto, va: 'pulita' }, ['volpe', 'Mi hai visto a terra. E hai tirato dritto.', { g: 'accusa', u: 'triste' }], { se: (x) => !x.scelte.fonduta, va: 'dritto' }, ['volpe', 'E sugli sci avevo… formaggio. Fatti qualche domanda.', { g: 'nega', u: 'seccato' }], '>poi',
    '#dritto', ['volpe', 'Io avrei fatto uguale. Non è un complimento.', { g: 'spalle', u: 'triste' }], '#poi', ['toni', 'Hai vinto. Nell’89, io ho perso così. E dormo benissimo.', { g: 'gratta', u: 'serio' }], '>fine',
    '#pulita', ['volpe', 'Pulito. Mi secca dirlo. Pulito.', { g: 'conserte', u: 'seccato' }],
  ] },
  corda: { titolo: 'In cordata', chi: ['volpe', 'toni', 'greta'], premio: { monete: 150, tuta: 'cordata' }, scena: [
    ['volpe', 'Ti sei fermato. Stavi vincendo. Perché?', { g: 'testa', u: 'stupito' }], { scelte: [['cuore', 'Si fa così', 'cosi'], ['ride', 'Ero stanco', 'stanco']], muto: 'cosi' },
    '#stanco', ['volpe', 'Bugiardo. Grazie.', { g: 'annuisce', u: 'felice' }], '>poi', '#cosi', ['volpe', 'Me l’avevano detto. Non ci credevo.', { g: 'gratta', u: 'triste' }],
    '#poi', { se: (x) => !x.scelte.fonduta, va: 'niente' }, ['toni', 'Sotto i suoi sci c’è della fonduta. Mi guardi negli occhi?', { g: 'accusa', u: 'seccato' }], ['volpe', 'Fonduta? …Va bene. Siamo pari.', { g: 'ride', u: 'felice' }],
    '#niente', ['volpe', 'Niente cancello. E il primo socio del club è il ragioniere.', { g: 'indica', u: 'felice', p: 'due' }], ['greta', 'Nell’89 qualcuno si fermò per me. Aveva una giacca rossa.', { g: 'petto', u: 'felice' }],
    ['toni', '…Pettorale 7?', { g: 'testa', u: 'stupito', p: 'primo' }], ['greta', 'Ce ne hai messo. Vieni, la zuppa è pronta.', { g: 'abbraccia', u: 'felice' }],
  ] },
  conto: { titolo: 'Secondi, ma insieme', chi: ['volpe', 'fumagalli', 'toni'], premio: { monete: 60 }, scena: [
    ['volpe', 'Ho vinto. Cancello lunedì. Rudi, il nastro.', { g: 'pugno', u: 'sornione' }], ['fumagalli', 'Un attimo. Ho letto il contratto. Tutte le trentuno pagine.', { g: 'dito', u: 'sornione' }],
    ['fumagalli', 'Il cancello va aperto a chiunque lo chieda con un modulo.', { g: 'spiega', u: 'felice' }], ['fumagalli', 'Ne ho stampati novemila.', { g: 'petto', u: 'felice', p: 'due' }],
    ['volpe', 'Ma chi è questo?', { g: 'testa', u: 'arrabbiato' }], ['toni', 'Uno che hai mandato sulla pista sbagliata. Tu, domani, ti alleni.', { g: 'accusa', u: 'sornione' }],
  ] },
  venduto: { titolo: 'Mal di pancia', chi: ['volpe', 'toni', 'greta'], premio: { monete: 300 }, scena: [
    ['volpe', 'Trecento. Contale pure, io non sudo mai.', { g: 'spiega', u: 'sornione' }], ['toni', 'Il pettorale lascialo lì. Sul palo.', { g: 'nega', u: 'triste' }], ['greta', 'La zuppa oggi costa trecento.', { g: 'conserte', u: 'serio' }], ['toni', 'La Discesa si corre ogni giorno. Se ti torna la pancia, sai dove sono.', { g: 'gratta', u: 'serio' }],
  ] },
}

/** I vestiti che si vincono solo così: nell'armadio compaiono quando sono tuoi. */
export const CAPI = {
  tuta: [
    { id: 'vecchiascuola', nome: 'Vecchia scuola', c: { giacca: 0xa3271f, spalle: 0xe9e2d2, pantaloni: 0x23262c, filo: 0xe9e2d2 } }, { id: 'soccorso', nome: 'Soccorso', c: { giacca: 0xd9331f, spalle: 0xf2d21f, pantaloni: 0x20242b, filo: 0xffffff } },
    { id: 'fonduta', nome: 'Fonduta', c: { giacca: 0xf0c23a, spalle: 0x7a4a1c, pantaloni: 0x3b2a1a, filo: 0xfff0b8 } }, { id: 'discesa', nome: 'La Discesa', c: { giacca: 0xf4f1e8, spalle: 0xb3161d, pantaloni: 0x14181f, filo: 0xd7a62e } }, { id: 'cordata', nome: 'Cordata', c: { giacca: 0x2f5d50, spalle: 0xa3271f, pantaloni: 0x23262c, filo: 0xf4f1e8 } },
  ],
  sci: [{ id: 'brunhilde', nome: 'Brunhilde', c: ['#2a2d31', '#e8761e', '#f2e14a'], fianco: 0xb0541a }, { id: 'lamina', nome: 'Lamina', c: ['#e9e2d2', '#a3271f', '#23262c'], fianco: 0x9aa3ad }],
}

// ───────── I lavoretti: sempre diversi, anche a storia finita. n: quante volte l'hai già fatto (diventa più difficile); c(): caso del giorno.
const piu = (n, passo, max) => 1 + Math.min(max, n * passo)
export const LAVORETTI = {
  consegna: { titolo: 'Consegna', figura: 'brinda', da: 'brodo', piste: ['Enzian II', 'Saxner I', 'Kalcher Alm I', 'Rinneralm I'], chiede: ['La torta! Intera, possibilmente.', 'Cioccolata calda per il nonno. Con la panna sopra.', 'Dodici uova. Dodici devono arrivare.'], grazie: ['Perfetta! Come l’hai portata?', 'È arrivata anche la panna!'], fai: (n) => ({ tipo: 'brodo', lunga: 520, calma: 2.7 / piu(n, 0.04, 0.24), porta: 'thermos', vuoto: 'È tutto per terra' }) },
  scorta: { titolo: 'Accompagna', figura: 'aiuto', da: 'smarrito', piste: ['Kalcher Alm III', 'Saxner I', 'Enzian I'], chiede: ['Ho perso il gruppo. Mi porti giù?', 'È nera o è solo buia? Mi accompagni?', 'Mia moglie dice che è facile. Lei non c’è.'], grazie: ['Grazie! Bacio la pianura.', 'Lo racconto a tutti!'], fai: (n) => ({ tipo: 'scorta', lunga: 480, vmax: 10.5 / piu(n, 0.03, 0.15) }) },
  soccorso: { titolo: 'Soccorso', figura: 'aiuto', da: 'soccorso', piste: ['Saxner II', 'Kalcher Alm I', 'Enzian II'], chiede: ['La caviglia! Ha fatto un rumore da biscotto.', 'Il ginocchio dice basta. Mi porti giù?'], grazie: ['Meglio dell’ambulanza!', 'Che curve! Quasi mi rifaccio male.'], fai: (n) => ({ tipo: 'slitta', lunga: 480, vmax: 14 / piu(n, 0.02, 0.12) }) },
  slalom: { titolo: 'Le porte', figura: 'sci', da: 'lama', piste: ['Saxner I', 'Rinneralm I', 'Enzian I', 'Piste 2b'], chiede: ['Toni dice che sai usare le lamine. Vediamo?', 'Ho messo due pali. Ci passi?'], grazie: ['Però! Le lamine le hai davvero.', 'Lo rifacciamo più stretto?'], fai: (n) => ({ tipo: 'porte', lunga: 520, ogni: 38 / piu(n, 0.03, 0.18), amp: 4.6 * piu(n, 0.04, 0.24), serve: 0.6, lama: 24 }) },
  notte: { titolo: 'Fiaccolata', figura: 'spia', da: 'gatta', piste: ['Waldabfahrt', 'Saxner I'], chiede: ['Stasera fiaccolata. Manca chi apre la fila.'], grazie: ['Bellissimo. Nessuno è finito nel bosco!'], fai: (n) => ({ tipo: 'porte', buio: true, lunga: 560, ogni: 44, amp: 4.4 * piu(n, 0.04, 0.24), serve: 0.55, lama: 22 }) },
  foto: { titolo: 'La foto', figura: 'foto', da: 'camoscio', piste: ['Saxner II', 'Waldabfahrt', 'Enzian II'], chiede: ['Il camoscio è tornato! Me lo fotografi?', 'Per il calendario mi manca febbraio.'], grazie: ['Che foto! Febbraio è salvo.'], fai: () => ({ tipo: 'foto', lunga: 700, fughe: 1 }) },
  sfida: { titolo: 'Fino in fondo', figura: 'gara', da: 'lama', piste: ['Saxner I', 'Enzian I', 'Rinneralm II', 'Kalcher Alm I'], chiede: ['Chi arriva dopo paga da bere?', 'Hai la faccia di uno che arriva secondo.'], grazie: ['Va bene, pago io.', 'Era la sciolina. Sicuro.'], fai: (n) => ({ tipo: 'gara', lunga: 620, bravura: Math.min(0.97, 0.84 + n * 0.02) }) },
  ladro: { titolo: 'Al ladro!', figura: 'pugno', da: 'ladro', piste: ['Saxner II', 'Kalcher Alm I', 'Enzian II'], chiede: ['Mi ha preso lo zaino! Quello col berretto!', 'I miei guanti nuovi! Fermalo!'], grazie: ['Il mio zaino! C’è ancora il panino!'], fai: (n) => ({ tipo: 'caccia', lunga: 1000, vantaggio: 40, bravura: Math.min(0.92, 0.84 + n * 0.015) }) },
  salti: { titolo: 'Chi salta di più', figura: 'gara', da: 'trucchi', parco: true, chiede: ['Ho fatto cinquanta punti. Tu?'], grazie: ['Ok, sei di gomma.'], fai: (n) => ({ tipo: 'salti', serve: 50 + Math.min(60, n * 10), secondi: 180 }) },
}
