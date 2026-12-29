// La storia: il capitolo primo (trama-valquieta.js) e poi la Discesa, dodici missioni in tre atti, e i capitoli cinque e sei (trama-firma.js). Tutta gente inventata. Solo dati e battute; chi la fa girare è storia.js.
// Una battuta: ['chi', 'testo', { g: gesto, u: umore, p: inquadratura, de: come lo dice in tedesco }]. x è quello che la storia ricorda:
// x.scelte, x.tecnica (0..1 per ogni cosa imparata), x.errori (tentativi in questa missione), x.fine. Le frasi sono lunghe quanto serve per capirsi: chi parla dice chi è, che cosa succede e perché ti chiede una mano.
// Ogni missione: chi la dà e dove sta, cosa bisogna aver fatto prima, la proposta, le tappe (ognuna è un punto da cui si riparte), il premio.
import { VALQUIETA } from './trama-valquieta.js'
import { FIRMA } from './trama-firma.js'
import { STORIE } from './trama-storie.js'
const SI = (figura, parole = 'Ci sto') => ({ scelte: [['tempo', 'Dopo', 'no'], [figura, parole, 'si']], muto: 'no' })
const accetta = ['#si', { fa: 'accetta' }, '>fine'], tiene = (k) => (x) => (x.tecnica[k] ?? 0)

export const MISSIONI = [
  ...VALQUIETA,
  // ───────── Atto primo: imparare a stare in piedi
  { id: 'lama', atto: 1, titolo: 'La lama', chi: 'toni', figura: 'sci', dove: { pista: 'Saxner I', s: 40, lato: -5 }, dopo: [], impara: 'Piega le caviglie: decide lo spigolo.',
    proposta: [
      ['toni', 'Ehi, tu, aspetta un attimo. Ti ho visto scendere, e ti devo dire una cosa.', { g: 'accusa', u: 'sornione' }],
      { scelte: [['ride', 'Male, eh?', 'sposto'], ['calma', 'E allora?', 'scio']], muto: 'sposto' },
      '#scio', ['toni', 'Scendi, sì. Ma gli sci li giri a forza, con le spalle. A metà giornata sei già stanco, vero?', { g: 'ride', u: 'felice' }], '>poi',
      '#sposto', ['toni', 'Male no, perché non cadi. Però gli sci li giri a forza, e così ti stanchi il doppio.', { g: 'annuisce', u: 'sornione' }],
      '#poi', ['toni', 'Mi chiamo Toni. Ho insegnato a sciare qui per cinquant’anni, a tre generazioni di questa valle.', { g: 'petto' }], ['bomba', 'Piacere, Bomba. Io ho imparato da solo, guardando gli altri.'], ['toni', 'Si vede. Guardavi quelli sbagliati.', { g: 'ride', u: 'sornione' }],
      ['toni', 'Lo sci ha una lamina di ferro sul bordo. Se inclini le gambe e la tieni in presa sulla neve, la curva la fa lei da sola.', { g: 'spiega' }], ['toni', 'Ho messo giù dei pali. Passaci in mezzo e ti dico io dove sbagli.', { g: 'indica', u: 'serio' }],
      SI('sci', 'Fammi vedere'), ...accetta, '#no', ['toni', 'Come vuoi, non scappo. La mattina mi trovi sempre qui.', { g: 'spalle' }],
    ],
    tappe: [
      { tipo: 'porte', da: 50, a: 380, ogni: 40, amp: 4.4, largo: 6.5, serve: 0.5, lama: 22, lezione: 'Ancora poco spigolo. Ginocchia dentro la curva.', radio: [[4, 'toni', 'Passa fra i pali. Inclina le gambe, le spalle stanno ferme.']] },
      { tipo: 'porte', da: 380, a: 780, ogni: 36, amp: 5.2, largo: 6, serve: 0.55, lama: 26, lezione: 'Se la senti grattare, sta scivolando. Più caviglia.', radio: [[4, 'toni', 'Adesso sono più stretti. Appoggiati e aspetta che lo sci giri.']] },
      { scena: [
        { se: (x) => tiene('lama')(x) < 0.45, va: 'cosi' }, ['toni', 'Girati e guarda la tua traccia sulla neve. Due righe sottili e pulite. Vuol dire che non hai mai sbandato. Così si fa.', { g: 'testa', u: 'felice' }], '>poi',
        '#cosi', ['toni', 'Girati e guarda la tua traccia. Metà curve sono pulite, l’altra metà le hai sbandate. Per il primo giorno va bene.', { g: 'annuisce', u: 'sornione' }],
        '#poi', ['toni', 'Lo sai che una volta qui si correva una gara? Si chiamava la Discesa del Giovo.', { g: 'indica', p: 'due' }], ['toni', 'Si partiva lassù, dal Blosegg, e si arrivava giù alle case. Veniva a vederla tutta la valle, i tedeschi e gli italiani insieme.', { g: 'spiega' }], ['bomba', 'E perché non si fa più?'],
        ['toni', 'Perché è arrivato uno che si chiama Volpe. Ha comprato i diritti della pista e la vuole chiudere, per farci un club privato.', { g: 'accusa', u: 'seccato' }], ['toni', 'Al bar ha detto davanti a tutti che, se qualcuno lo batte sulla Discesa, lascia perdere. Io ho settant’anni. Tu no. Pensaci.', { g: 'dito' }],
        { se: (x) => !x.fatte.timbro, va: 'fine' }, ['toni', 'E c’è un’altra cosa. Il permesso per chiudere gliel’ha dato la Valquieta, cioè chi paga te. Pensa anche a questo.', { g: 'nega', u: 'serio' }],
      ] },
    ], premio: { monete: 50, tuta: 'vecchiascuola' } },

  { id: 'brodo', atto: 1, titolo: 'Senza rovesciare', chi: 'greta', figura: 'brinda', dove: { pista: 'Wasserfalleralm', s: 30, lato: 6 }, dopo: ['lama'], impara: 'Curve tonde: la velocità non deve cambiare di colpo.',
    proposta: [
      ['greta', 'Ciao! Sei tu quello che scia con Toni? Mi ha parlato di te. Bene, ma non dirgli che te l’ho detto.', { g: 'saluta', u: 'sornione' }], ['greta', 'Io sono Greta. Il baracchino della zuppa, quello laggiù, è mio. Toni viene a mangiare da me tutti i giorni.', { g: 'indica', p: 'due' }],
      ['greta', 'Oggi però non è venuto. È rimasto bloccato con la schiena, giù in fondo alla pista. Gli porti tu il brodo caldo?', { g: 'spiega' }], ['bomba', 'Certo. È solo un thermos, che ci vuole?'], ['greta', 'Ci vuole che il tappo chiude male. Se freni di colpo o curvi a scatti, si rovescia tutto. Devi scendere con curve larghe e tonde.', { g: 'spalle', u: 'sornione' }],
      SI('brinda', 'Lo porto'), ...accetta, '#no', ['greta', 'Va bene, non importa. Se più tardi scendi da quella parte, passa da me che il brodo è ancora caldo.', { g: 'fianchi' }],
    ],
    tappe: [
      { tipo: 'brodo', da: 40, a: 460, calma: 2.7, serve: 0.35, radio: [[6, 'greta', 'Curve larghe e tonde. Se freni di colpo, esce tutto.']] },
      { tipo: 'brodo', da: 460, a: 880, calma: 2.5, serve: 0.35, radio: [[10, 'greta', 'Qui è più ripido. Comincia la curva presto e piano.']] },
      { chi: ['toni', 'greta'], scena: [
        ['toni', 'Oh, grazie, ci voleva proprio. È da stamattina che non riesco neanche a piegarmi per slacciare gli scarponi.', { g: 'beve', u: 'felice' }], { se: (x) => tiene('calma')(x) > 0.6, va: 'pieno' }, ['toni', 'Però ne manca un bel po’. Hai frenato di colpo, vero? Il brodo dice sempre la verità su come uno scia.', { g: 'nega', u: 'sornione' }], '>poi',
        '#pieno', ['toni', 'Ed è ancora pieno! Allora le curve le stai imparando davvero. Il brodo dice sempre la verità su come uno scia.', { g: 'annuisce', u: 'felice' }],
        '#poi', ['greta', 'Toni, il medico ti aveva detto di stare fermo una settimana. E tu il giorno dopo eri già qui a piantare pali.', { g: 'fianchi', u: 'sornione' }], ['toni', 'Senti chi parla. Lei vive in mezzo alle piste e non scia. In tanti anni non l’ho mai vista con gli sci ai piedi.', { g: 'indica', p: 'due' }], ['bomba', 'Davvero, Greta? Neanche una volta?'], ['greta', '…No. Non fa per me. Vado, che ho la zuppa sul fuoco.', { g: 'gratta', u: 'serio' }],
      ] },
    ], premio: { monete: 60 } },

  { id: 'smarrito', atto: 1, titolo: 'Il ragioniere', chi: 'fumagalli', figura: 'aiuto', dove: { pista: 'Kalcher Alm III', s: 40, lato: 7 }, dopo: ['lama'], impara: 'Decidi tu la velocità: chiudi la curva verso monte.',
    proposta: [
      ['fumagalli', 'Scusi, mi può aiutare? Per scendere in paese la pista è questa?', { g: 'aiuto', u: 'preoccupato' }], { scelte: [['si', 'Sì, è questa', 'davvero'], ['calma', 'È una nera', 'cima']], muto: 'davvero' },
      '#cima', ['fumagalli', 'Una pista nera? Ma quella è la più difficile! E a me avevano detto che questa era facile!', { g: 'testa', u: 'stupito' }], '>poi', '#davvero', ['fumagalli', 'Però mi sembra molto ripida. Io in tutta la vita ho fatto due lezioni, e una era teoria.', { g: 'gratta', u: 'triste' }],
      '#poi', ['fumagalli', 'Mi chiamo Fumagalli, sono ragioniere. Sono qui in ferie con un gruppo, ma loro sono andati avanti e mi hanno perso.', { g: 'petto' }], ['fumagalli', 'Mi accompagnerebbe giù lei? Io le vengo dietro e faccio le stesse curve. Basta che vada piano, perché ho paura.', { g: 'calma', u: 'preoccupato' }], ['bomba', 'Stia tranquillo. Le faccio strada io, e se vede che corro mi chiami.'],
      SI('aiuto', 'Mi segua'), ...accetta, '#no', ['fumagalli', 'Capisco. Allora aspetto qui. Magari si accorgono che manco e tornano a prendermi.', { g: 'freddo' }],
    ],
    tappe: [
      { tipo: 'scorta', chi: 'fumagalli', da: 45, a: 560, vmax: 10, radio: [[8, 'fumagalli', 'Ci sono. A questa velocità le sto dietro.']] },
      { tipo: 'scorta', chi: 'fumagalli', da: 560, a: 1090, vmax: 10.5, radio: [[20, 'fumagalli', 'Così va bene. Faccio le curve dove le fa lei.'], [260, 'fumagalli', 'Chiudo la curva e rallento da solo. Funziona.']] },
      { scena: [
        ['fumagalli', 'Siamo arrivati! Non ci credo. Grazie davvero, da solo sarei ancora lassù a guardare giù.', { g: 'applaude', u: 'felice' }], ['fumagalli', 'Vuole sapere chi mi ha mandato su quella pista? Un signore tutto vestito di bianco. Un certo Volpe.', { g: 'spiega', u: 'seccato' }],
        ['fumagalli', 'Mi ha detto che la pista facile è riservata ai soci del suo club, e che io dovevo passare di qui. Ma è vero?', { g: 'pugno', u: 'arrabbiato' }], ['bomba', 'No che non è vero! Le piste sono di tutti. Quello comincia a darmi sui nervi.'], ['fumagalli', 'Anche a me. Sa, di mestiere leggo contratti tutto il giorno. Se un giorno volete vedere bene le carte di quel Volpe, io ci sono.', { g: 'dito', u: 'sornione' }],
      ] },
    ], premio: { monete: 60 } },

  { id: 'gatta', atto: 1, titolo: 'Brunhilde', chi: 'sepp', figura: 'spia', dove: { pista: 'Waldabfahrt', s: 40, lato: -6 }, dopo: ['brodo', 'smarrito'], impara: 'Guarda due curve avanti, non le punte.',
    proposta: [
      ['sepp', 'Grüß Gott. Du fährst mit Toni, oder?', { g: 'annuisce', de: 'Grüß Gott. Du fährst mit Toni, oder?' }], ['sepp', 'Io sono Luis, quello del gatto delle nevi. E lei è la Brunhilde: ha più anni di te e lavora di più.', { g: 'petto', u: 'felice' }],
      ['sepp', 'Stasera devo sistemare la pista per domani, ma ho un faro rotto. La parte bassa, nel bosco, non la vedo.', { g: 'spalle', u: 'sornione' }], ['sepp', 'Ho messo delle torce. Tu scendi davanti con la lampada, da una torcia all’altra, e io ti vengo dietro con il gatto.', { g: 'indica' }], ['bomba', 'Fammi capire: scendo al buio, con dietro un bestione di dieci tonnellate?'], ['sepp', 'Undici. Per questo devi guardare avanti, e non cadere.', { g: 'ride', u: 'sornione' }],
      SI('spia', 'Va bene'), ...accetta, '#no', ['sepp', 'Gut. Allora aspetto il ricambio.', { g: 'conserte', de: 'Gut. Dann warte ich auf das Ersatzteil.' }],
    ],
    tappe: [
      { tipo: 'porte', buio: true, da: 60, a: 720, ogni: 44, amp: 4.4, largo: 6.5, serve: 0.55, lama: 22, cadute: 2, radio: [[6, 'sepp', 'Non guardare le punte. Guarda la torcia dopo.'], [300, 'sepp', 'Gut so. Augen nach vorn, occhi avanti.']] },
      { tipo: 'porte', buio: true, da: 720, a: 1400, ogni: 40, amp: 5, largo: 6, serve: 0.55, lama: 24, cadute: 2, radio: [[8, 'sepp', 'Adesso il bosco. Passi una torcia e cerchi già la prossima.']] },
      { chi: ['sepp', 'volpe'], scena: [
        ['volpe', 'Ma che bello spettacolo. Di notte, con un faro rotto. È così che tenete le piste, da queste parti?', { g: 'applaude', u: 'sornione' }], ['sepp', 'Questa pista la tengo io da trent’anni, e non si è mai lamentato nessuno. Tu chi saresti?', { g: 'conserte', u: 'seccato', p: 'due' }],
        ['volpe', 'Mi chiamo Volpe. Da lunedì prossimo qui ci sarà un cancello, e passeranno solo i soci del mio club. Chi vuole sciare, paga.', { g: 'indica', u: 'sornione' }], { scelte: [['calma', 'È di tutti', 'tutti'], ['gara', 'Ti sfido', 'sfido']], muto: 'tutti' },
        '#tutti', ['volpe', 'Era di tutti. Adesso io ho una concessione firmata, quindi decido io chi scende e chi no.', { g: 'ride', u: 'felice' }], '>poi', '#sfido', ['volpe', 'Tu sfidi me? Io correvo in Coppa quando tu cadevi dallo slittino. Quando hai cominciato a sciare, ieri?', { g: 'ride', u: 'felice' }],
        '#poi', ['volpe', 'Se fate sul serio, scrivetemi la sfida su un foglio, con le regole. Domani sono alla festa, giù al prato. Portatemela lì.', { g: 'accusa', u: 'sornione' }], ['sepp', 'Ne conosciamo uno, che sa scrivere i contratti. Vero, Bomba?', { g: 'annuisce', u: 'sornione' }], ['bomba', 'Il ragioniere. Domani mattina lo chiamo.'],
      ] },
    ], premio: { monete: 80, sci: 'brunhilde' } },

  // ───────── Atto secondo: chi gioca sporco
  { id: 'festa', atto: 2, titolo: 'La festa', chi: 'fumagalli', figura: 'brinda', dove: { pista: 'Aberhamwiese', s: 6, lato: 5 }, dopo: ['gatta'], impara: 'Curve corte: gambe svelte, spalle ferme.',
    proposta: [
      ['fumagalli', 'Eccomi, la sfida l’ho scritta io, due pagine precise. Se Volpe perde la gara, deve rinunciare alla concessione e la pista resta di tutti.', { g: 'petto', u: 'felice' }], ['fumagalli', 'Adesso qualcuno gliela deve consegnare a mano. Volpe è là in fondo al prato, in mezzo alla sua gente.', { g: 'indica', u: 'preoccupato' }],
      ['fumagalli', 'Il problema è che in mezzo c’è la festa. Ballano e non guardano chi arriva. Bisogna passare piano, con curve corte, senza urtare nessuno.', { g: 'calma', u: 'preoccupato' }], ['bomba', 'In mezzo a una festa ci passo volentieri. È uscirne che mi viene difficile.'], SI('brinda', 'Passo io'), ...accetta, '#no', ['fumagalli', 'Va bene. Io intanto la rileggo, che una virgola fuori posto può costare una montagna.', { g: 'annuisce' }],
    ],
    tappe: [
      { tipo: 'folla', da: 10, a: 262, urti: 4, varco: 2.9, radio: [[4, 'fumagalli', 'Curve corte, e occhio a chi balla.']] },
      { chi: ['volpe', 'rudi'], scena: [
        ['volpe', 'Guarda, guarda. Alla fine sei venuto davvero. Rudi, prendi quel foglio e leggimi che cosa vogliono.', { g: 'fianchi', u: 'sornione' }], ['rudi', 'Vogliono una gara, capo. C’è scritto che se perdi rinunci alla concessione. E qui sotto devi firmare.', { g: 'gratta', u: 'stupito', p: 'due' }],
        ['volpe', 'Va bene, ci sto. La Discesa del Giovo intera, io contro di te. Ma se vinco io, il cancello resta e voi non parlate più.', { g: 'accusa', u: 'serio' }], ['volpe', 'Se vinci tu, firmo e me ne vado. Tanto non succede.', { g: 'ride', u: 'felice' }], ['bomba', 'Allora la penna tienila a portata di mano.'],
      ] },
    ], premio: { monete: 70 } },

  { id: 'ombra', atto: 2, titolo: 'L’ombra', chi: 'cardamone', figura: 'spia', dove: { pista: 'Piste 2b', s: 30, lato: -6 }, dopo: ['festa'], impara: 'Fermarsi subito: sci di traverso, peso a valle.',
    proposta: [
      ['cardamone', 'Buongiorno, sono il maresciallo Cardamone. Ha due minuti per me?', { g: 'annuisce' }], { scelte: [['si', 'Mi dica', 'bene'], ['calma', 'Che ho fatto?', 'divisa']], muto: 'bene' },
      '#divisa', ['cardamone', 'Lei niente, stia tranquillo. È Volpe che mi interessa. Ci sono delle cose che non mi tornano.', { g: 'petto', u: 'seccato' }], '>poi', '#bene', ['cardamone', 'Si tratta di Volpe. Quello che le dico deve restare fra noi, d’accordo?', { g: 'dito', u: 'sornione' }],
      '#poi', ['cardamone', 'Volpe sa sempre prima quello che fate voi. Qualcuno glielo racconta. E Rudi, il suo meccanico, ogni giorno a quest’ora incontra una persona.', { g: 'indica', p: 'due' }], ['cardamone', 'Voglio sapere chi è. Lei lo segua da lontano: se Rudi si volta, si fermi subito dov’è, così non si insospettisce.', { g: 'spiega' }], ['bomba', 'Maresciallo, io a fare la spia non sono tanto portato. Parlo troppo.'], ['cardamone', 'Allora per dieci minuti stia zitto. È un ordine, ma detto con simpatia.', { g: 'dito', u: 'sornione' }],
      SI('spia', 'Lo seguo'), ...accetta, '#no', ['cardamone', 'Peccato. Io non posso farlo: mi conosce, e in divisa sugli sci mi vede da un chilometro.', { g: 'conserte' }],
    ],
    tappe: [
      { tipo: 'pedina', chi: 'rudi', da: 50, a: 560, radio: [[4, 'cardamone', 'Quando rallenta lui, freni anche lei. Sci di traverso.']] },
      { tipo: 'pedina', chi: 'rudi', da: 560, a: 1080, radio: [[60, 'cardamone', 'Bene così. Tenga la distanza.']] },
      { chi: ['cardamone', 'rudi'], scena: [
        ['cardamone', 'Allora, ha visto qualcosa? Con chi si è incontrato Rudi?', { g: 'accusa' }], ['bomba', 'Con un ragazzo giovane. Aveva un berretto viola e una telecamera in mano. E Rudi gli ha dato una busta.'], ['cardamone', 'Berretto viola e telecamera. Allora è Milo, il ragazzo che fa i video per la scuola sci. Non me l’aspettavo.', { g: 'testa', u: 'stupito' }],
        ['cardamone', 'Milo è sempre in giro con Toni, è stato un suo allievo. Che cosa può avere da vendere a uno come Volpe?', { g: 'gratta', u: 'sornione' }], ['cardamone', 'Per ora non dica niente a Toni, gli farebbe male. Prima voglio esserne sicuro.', { g: 'dito' }],
      ] },
    ], premio: { monete: 80 } },

  { id: 'camoscio', atto: 2, titolo: 'Il testimone', chi: 'greta', figura: 'foto', dove: { pista: 'Saxner II', s: 40, lato: -7 }, dopo: ['festa'], impara: 'Rallentare presto è più silenzioso che frenare tardi.',
    proposta: [
      ['greta', 'Senti questa. Per avere la concessione, Volpe ha scritto al Comune che in quel bosco non vive nessun animale.', { g: 'fianchi', u: 'seccato' }], ['greta', 'Peccato che io, da quel bosco, vedo uscire un camoscio tutte le mattine. Mi guarda pure, mentre accendo il fuoco.', { g: 'spiega', u: 'sornione' }], ['bomba', 'Allora basta dirlo al Comune, no?'],
      ['greta', 'A me non credono, dicono che parlo per antipatia. Ma con una foto il Comune deve ricontrollare tutto. Il testimone è lui.', { g: 'dito' }], ['greta', 'Tu avvicinati piano e fermati un po’ prima. Se freni forte, sente il rumore della neve e scappa nel bosco.', { g: 'calma' }],
      SI('foto', 'Vado'), ...accetta, '#no', ['greta', 'Va bene, sarà per un’altra volta. Di solito ripassa. Lui abita qui, a differenza di Volpe.', { g: 'annuisce', u: 'sornione' }],
    ],
    tappe: [
      { tipo: 'foto', chi: 'greta', da: 50, a: 1150, fughe: 2, radio: [[6, 'greta', 'È al bordo del bosco, più giù. Rallenta molto prima.']] },
      { scena: [
        ['greta', 'Fammi vedere la foto. Che bello, si vede benissimo! Domani mattina la porto in Comune e voglio vedere che cosa dicono.', { g: 'ride', u: 'felice' }], ['greta', 'E ho visto come hai frenato. Senza rumore, con il peso sullo sci a valle. Proprio come si deve.', { g: 'annuisce', u: 'serio' }], { scelte: [['calma', 'Te ne intendi', 'chi'], ['spia', 'Ma tu scii?', 'scii']], muto: 'chi' },
        '#scii', ['greta', 'No, io no. Forse da ragazza, qualche volta. È passato tanto tempo, lascia stare.', { g: 'nega', u: 'stupito' }], '>poi', '#chi', ['greta', 'Sto qui tutto il giorno a guardare la gente che scende. Dopo un po’ impari a capire chi scia bene.', { g: 'gratta', u: 'serio' }],
        '#poi', ['greta', 'Però fammi un favore: non dire a Toni che abbiamo parlato di questo.', { g: 'dito', u: 'serio' }], ['bomba', 'In questa valle mi chiedete tutti di non dire le cose a Toni. Va bene, sto zitto anche stavolta.'],
      ] },
    ], premio: { monete: 80 } },

  { id: 'soccorso', atto: 2, titolo: 'La barella', chi: 'cardamone', figura: 'aiuto', dove: { pista: 'Kalcher Alm I', s: 30, lato: 6 }, dopo: ['ombra', 'camoscio'], impara: 'Curve grandi e tonde: chi segue sente tutto.',
    proposta: [
      ['cardamone', 'Meno male che l’ho trovata! Venga, è per Toni. Stava provando la Discesa da solo ed è caduto.', { g: 'aiuto', u: 'preoccupato' }], ['cardamone', 'Ho chiamato il soccorso, ma è fermo al passo. C’è un pullman di traverso sulla strada, e ci vorrà almeno un’ora.', { g: 'indica', u: 'seccato' }], ['bomba', 'Come sta? È grave?'],
      ['cardamone', 'È sveglio e parla, ma il ginocchio è messo male, e qui fa troppo freddo. La slitta l’abbiamo. Serve qualcuno che la porti giù con calma.', { g: 'calma', u: 'serio' }], SI('aiuto', 'Lo porto giù'), ...accetta, '#no', ['cardamone', 'Capisco, è una responsabilità. Allora resto io con lui finché arriva il soccorso.', { g: 'testa' }],
    ],
    tappe: [
      { chi: ['toni'], posa: 'seduto', scena: [['toni', 'Ciao, Bomba. È il ginocchio. Lo so, non dire niente: alla mia età potevo anche farne a meno.', { u: 'triste', g: 'testa' }], ['bomba', 'Ma perché la provavi tu, la Discesa? Avevi settant’anni anche ieri.'], ['toni', 'Volevo essere sicuro di insegnartela giusta.', { g: 'spalle', u: 'triste' }], ['toni', 'Adesso ascolta. La slitta gira sempre un po’ dopo di te. Comincia la curva prima del solito e falla larga, se no mi sballotti tutto.', { g: 'spiega', u: 'serio' }]] },
      { tipo: 'slitta', chi: 'toni', da: 50, a: 500, vmax: 14, lamenti: ['Ahi. Più tonda, che prendo il colpo.', 'Piano. Troppo stretta.', 'Rallenta un po’, mi fa male.'], radio: [[10, 'toni', 'Così va bene. Senti il peso dietro e lascialo girare.']] },
      { tipo: 'slitta', chi: 'toni', da: 500, a: 960, vmax: 14, lamenti: ['Ahi. Più tonda.', 'Più larga, per favore.', 'Le buche le sento tutte. Girale intorno.'], radio: [[30, 'toni', 'Stai andando bene. Tieni questa velocità.']] },
      { chi: ['toni', 'greta'], scena: [
        ['toni', 'Grazie, mi hai portato giù come un uovo. Però la gara contro Volpe, a questo punto, non posso più prepararla con te sulla neve.', { g: 'indica', u: 'triste' }], ['toni', 'Devi correre da solo. Ma ti do il mio quaderno: c’è dentro tutta la Discesa, curva per curva. L’ho scritto in quarant’anni.', { g: 'petto', u: 'serio' }],
        ['greta', 'Toni, adesso basta con la gara. Pensa al ginocchio, per una volta.', { g: 'conserte', u: 'preoccupato' }], ['toni', 'No, questa la deve sapere. Nell’89 l’ultima Discesa la stava vincendo una ragazza. Andava fortissimo. Cadde a due curve dalla fine.', { g: 'gratta', u: 'triste' }], ['toni', 'Io ero in gara dietro di lei. Mi fermai ad aiutarla e persi. Aveva il pettorale 7. Come si chiamava non l’ho mai saputo.', { g: 'nega', u: 'triste' }], ['greta', '…Scusate. Devo tornare al baracchino, ho lasciato il fuoco acceso.', { g: 'freddo', u: 'triste', p: 'primo' }],
      ] },
    ], premio: { monete: 100, tuta: 'soccorso' } },

  { id: 'sciolina', atto: 2, titolo: 'La sciolina', chi: 'sepp', figura: 'segreto', dove: { pista: 'Wasserfalleralm', s: 20, lato: -6 }, dopo: ['soccorso'], impara: 'Arresto secco, e poi immobili.',
    proposta: [
      ['sepp', 'Vieni qui e parla piano. Vedi quella rastrelliera là sotto? Ci sono gli sci da gara di Volpe, e Rudi fa la guardia.', { g: 'indica', u: 'sornione' }], ['sepp', 'Questa invece è sciolina da sci di fondo. È fatta per non scivolare indietro in salita. Se la metti sotto gli sci da discesa, frenano.', { g: 'spiega', u: 'sornione' }], ['bomba', 'Luis, ma questo è barare.'], ['sepp', 'Lui ha mandato un ragioniere sulla nera. Io metto solo un po’ di cera.', { g: 'spalle', u: 'sornione' }],
      ['sepp', 'Avvicinati piano. Quando Rudi si gira verso di te ti fermi e non ti muovi più. Quando guarda da un’altra parte, vai avanti.', { g: 'calma' }], SI('segreto', 'Ci penso io'), ...accetta, '#no', ['sepp', 'Va bene. Magari è meglio così.', { g: 'spalle', de: 'Schon gut. Vielleicht besser so.' }],
    ],
    tappe: [
      { tipo: 'furto', chi: 'rudi', da: 30, a: 124, radio: [[2, 'sepp', 'Piano. Appena si gira, sci di traverso e fermo.']] },
      { scena: [
        ['sepp', 'Fatto! Con quella roba sotto, domani Volpe resta fermo anche in discesa. Mi viene da ridere solo a pensarci.', { g: 'ride', u: 'felice' }], ['sepp', 'Però adesso che ci penso bene, non mi viene più da ridere. Se a cento all’ora uno sci si pianta di colpo, Volpe si fa male sul serio.', { g: 'gratta', u: 'serio' }], ['sepp', 'Gli sci sono ancora qui. Siamo in tempo per pulirli. Decidi tu, che la gara la corri tu.', { g: 'aiuto', u: 'serio' }],
        { scelte: [['cuore', 'Li pulisco', 'pulisco'], ['ride', 'Restano così', 'resta']], muto: 'pulisco' },
        '#pulisco', { fa: 'ricorda', cosa: 'fonduta', vale: 0 }, ['sepp', 'Gut. Sono contento. Passami lo straccio, che facciamo in due. Se si vince, si vince sciando.', { g: 'annuisce', u: 'felice' }], '>fine',
        '#resta', { fa: 'ricorda', cosa: 'fonduta', vale: 1 }, ['sepp', 'Come vuoi. Però se cade, ci pensi tu.', { g: 'conserte', u: 'serio', de: 'Wie du willst. Aber wenn er stürzt, ist es deine Sache.' }],
      ] },
    ], premio: { monete: 90, tuta: 'fonduta' } },

  // ───────── Atto terzo: la Discesa
  { id: 'trucchi', atto: 3, titolo: 'Il video', chi: 'milo', figura: 'gara', dove: { posto: 'parco' }, dopo: ['sciolina'], impara: 'In aria compatti, all’atterraggio ginocchia morbide.',
    proposta: [
      ['milo', 'Ciao! Tu sei quello che corre contro Volpe, vero? Io sono Milo, faccio i video per la scuola sci.', { g: 'saluta', u: 'felice' }], ['milo', 'Ne parlano tutti in valle. Vorrei fare un video su di te prima della gara, con un po’ di salti qui al parco.', { g: 'filma', u: 'felice' }], ['bomba', 'Berretto viola e telecamera. Mi sembra di averti già visto da qualche parte.'], ['milo', 'Ah sì? Boh, può darsi. Giro sempre da queste parti.', { g: 'gratta', u: 'preoccupato' }],
      ['milo', 'Allora, ho batteria per tre minuti. Prendi i trampolini e fammi vedere qualcosa. Però atterra pulito, se no non lo posso usare.', { g: 'spalle', u: 'sornione' }], SI('gara', 'Va bene'), ...accetta, '#no', ['milo', 'Nessun problema, quando vuoi. Io resto qui fino a stasera.', { g: 'spalle', u: 'sornione' }],
    ],
    tappe: [
      { tipo: 'salti', chi: 'milo', serve: 90, secondi: 180, radio: [[0, 'milo', 'Prendi un trampolino, e in aria fai qualcosa.']] },
      { scena: [
        ['milo', 'Fortissimo! Questa viene bene, quando la monto con la musica ti chiedono tutti l’autografo.', { g: 'applaude', u: 'felice' }], ['milo', 'Senti, una curiosità. Toni ce l’ha ancora quel quaderno con tutte le curve della Discesa? Lo tiene sempre nella giacca?', { g: 'gratta', u: 'sornione' }], { scelte: [['calma', 'Perché?', 'perche'], ['si', 'Sì, sempre', 'certo']], muto: 'perche' },
        '#perche', ['milo', 'No, niente, così. Era per… per il video. Volevo riprendere due pagine, che fanno scena.', { g: 'nega', u: 'stupito' }], '>poi', '#certo', ['milo', 'Ah, ok. No, niente, chiedevo solo per sapere. Tu non dirgli niente, che gli faccio una sorpresa.', { g: 'annuisce', u: 'sornione' }],
        '#poi', ['milo', 'Oh, si è fatto tardi. Devo proprio andare. Ci vediamo alla gara, in bocca al lupo!', { g: 'saluta', u: 'preoccupato' }], ['bomba', 'Che strano. Nessuno scappa così, da uno che gli chiede l’autografo.'],
      ] },
    ], premio: { monete: 90 } },

  { id: 'ladro', atto: 3, titolo: 'Il quaderno', chi: 'toni', figura: 'pugno', dove: { pista: 'Saxner II', s: 30, lato: 6 }, dopo: ['trucchi'], impara: 'In piano, basso come un uovo: l’aria frena più della neve.',
    proposta: [
      ['toni', 'Bomba, mi hanno rubato il quaderno! Era nella giacca, appesa qui fuori. È stato Milo, l’ho visto scendere un minuto fa!', { g: 'indica', u: 'arrabbiato' }], ['toni', 'A sciare gli ho insegnato io, quando era alto così. Da tutti me lo potevo aspettare, ma non da lui.', { g: 'pugno', u: 'triste' }], ['bomba', 'È colpa mia. Mi ha chiesto dove lo tenevi, e io non ci ho pensato.'],
      ['toni', 'Non importa di chi è la colpa. Se il quaderno arriva a Volpe, conosce ogni curva come me. Mettiti basso, prendi velocità e raggiungilo!', { g: 'aiuto', u: 'arrabbiato' }], SI('pugno', 'Lo prendo'), ...accetta, '#no', ['toni', 'Va bene, lascia stare. Provo a chiamare il maresciallo, ma ho paura che sia tardi.', { g: 'testa', u: 'triste' }],
    ],
    tappe: [
      { tipo: 'caccia', chi: 'milo', da: 40, a: 1240, vantaggio: 42, bravura: 0.86, radio: [[8, 'toni', 'Sul piano stai basso, mani davanti.'], [420, 'toni', 'Passa all’interno delle curve, la strada è più corta.']] },
      { chi: ['milo'], posa: 'seduto', scena: [['milo', 'Basta, basta, mi fermo! Hai vinto. Dovevo portare il quaderno a Volpe, oggi, prima della gara.', { g: 'calma', u: 'triste' }], ['bomba', 'Ma perché, Milo? Toni ti vuole bene come a un nipote.'], ['milo', 'Lo so, e mi vergogno. Sono indietro con l’affitto e mi buttano fuori di casa. Volpe mi ha offerto di pagarmi tre mesi.', { g: 'gratta', u: 'triste' }], ['milo', 'Aspetta, zitto un momento. Lo senti anche tu, questo rumore? Viene da lassù.', { g: 'indica', u: 'stupito', p: 'due' }]] },
      { tipo: 'valanga', da: 'qui', per: 420, dietro: 36, radio: [[2, 'milo', 'Valanga! Dritto, non frenare!']] },
      { chi: ['milo', 'cardamone'], scena: [
        ['milo', 'È passata a dieci metri da noi! Se restavamo lì seduti a parlare, ci portava via. Guarda, mi tremano ancora le gambe.', { g: 'testa', u: 'stupito' }], ['cardamone', 'State bene tutti e due? Ho visto la valanga da sopra, e ho visto anche il resto. Il quaderno, per favore.', { g: 'conserte', u: 'serio', p: 'due' }],
        { se: (x) => !x.fatte.nastro, va: 'quaderno' }, ['cardamone', 'E c’è un’altra cosa strana. Oggi non c’era vento e la neve era ferma da giorni. Però i pali della Valquieta ronzavano.', { g: 'gratta', u: 'serio' }], '#quaderno',
        { scelte: [['cuore', 'Lascialo andare', 'perdona'], ['pugno', 'È stato lui', 'consegna']], muto: 'perdona' },
        '#perdona', { fa: 'ricorda', cosa: 'milo', vale: 1 }, ['milo', 'Grazie. Non me lo merito. A Toni però glielo dico io, di persona, e gli chiedo scusa guardandolo in faccia.', { g: 'abbraccia', u: 'triste' }], ['cardamone', 'Il quaderno è tornato e il proprietario è contento. Per me può finire qui. Ma che non succeda più, ragazzo.', { g: 'annuisce', u: 'sornione' }], '>fine',
        '#consegna', { fa: 'ricorda', cosa: 'milo', vale: 0 }, ['milo', 'È giusto, me lo merito. Però mi dispiace, Bomba. Dillo tu a Toni, se io non riesco.', { g: 'testa', u: 'triste' }], ['cardamone', 'Venga con me, Milo. Andiamo in caserma con calma, così mi racconta anche che cosa le ha promesso Volpe.', { g: 'indica', u: 'sornione' }],
      ] },
    ], premio: { monete: 120, sci: 'lamina' } },

  { id: 'finale', atto: 3, titolo: 'La Discesa del Giovo', chi: 'toni', figura: 'gara', dove: { pista: 'Blosegg', s: 24, lato: -6 }, dopo: ['ladro'], impara: 'Tutto insieme: lama, linea, uovo. E sapere quando fermarsi.', ripeti: true,
    proposta: [
      { se: (x) => !!x.fine, va: 'ancora' },
      ['toni', 'Ci siamo, Bomba. È il giorno della gara. Due chilometri e mezzo, da qui fino alle case. Sotto c’è tutta la valle che aspetta.', { g: 'indica', u: 'serio' }], ['bomba', 'Tutta la valle? Potevi dirmelo dopo.'], ['toni', 'Se vinci, Volpe rinuncia e la pista resta di tutti. Se perdi, da lunedì c’è il cancello. Ma tu pensa solo alla prossima curva.', { g: 'calma', u: 'serio' }], { se: (x) => tiene('uovo')(x) > 0.5, va: 'bravo' }, ['toni', 'Nelle curve te la giochi. Lui però è più veloce sul piano, ed è lì che ti può staccare. In quel pezzo devi stare più basso che puoi.', { g: 'spiega' }], '>poi',
      '#ancora', ['toni', 'Allora, vuoi rifarla? Ho sentito Volpe, e dice che ci sta. Secondo me non dorme da quel giorno.', { g: 'annuisce', u: 'sornione' }], '>poi', '#bravo', ['toni', 'Tieni la lamina nelle curve e stai basso sul piano. Io non ho più niente da insegnarti: sai già tutto.', { g: 'calma', u: 'felice' }],
      '#poi', SI('gara', 'Andiamo'), ...accetta, '#no', ['toni', 'Prenditi pure il tempo che ti serve. La gara senza di te non parte, e io ti aspetto qui.', { g: 'spalle', u: 'sornione' }],
    ],
    tappe: [
      { chi: ['volpe', 'greta'], scena: [
        ['volpe', 'Prima di partire, ti faccio una proposta fra persone intelligenti. Ti do trecento monete, adesso, e tu dici a tutti che ti fa male una gamba.', { g: 'spiega', u: 'sornione' }], { scelte: [['gara', 'Si corre', 'corro'], ['soldi', 'Accetto', 'vendo']], muto: 'corro', t: 14 },
        '#vendo', { fa: 'finisci', come: 'venduto' }, '>fine',
        '#corro', ['volpe', 'Come vuoi. Era per risparmiarti una brutta figura. Ci vediamo giù, se arrivi.', { g: 'ride', u: 'sornione' }], ['greta', 'Aspetta, Bomba. Prima di partire mettiti questo. È il pettorale 7. Era il mio.', { g: 'petto', u: 'serio' }], ['bomba', 'Il pettorale 7? Ma allora la ragazza di cui parlava Toni sei tu!'], ['greta', 'Sì, nell’89 ero io. Dopo quella caduta non ho più messo gli sci, e non ho mai avuto il coraggio di dirglielo. Oggi portalo tu fino in fondo.', { g: 'annuisce', u: 'felice', p: 'primo' }],
      ] },
      { tipo: 'gara', chi: 'volpe', da: 34, a: 2470, bravura: 0.91, molle: 0.94, sbaglia: 0.76, ogni: 54, amp: 7.5, largo: 5, pubblico: true, radio: [[30, 'toni', 'Tienila in lamina, non farla scappare.'], [520, 'toni', 'Adesso spiana. Basso.'], [1100, 'greta', 'Curva lunga a destra. Entra larga, esci stretta.'], [1700, 'toni', 'Questo è il pezzo del quaderno. Lascia correre gli sci.']], urlo: 'Il ginocchio! Aiuto!', perde: 'Ha vinto Volpe' },
      { se: (x) => x.arrivo === 'corda', finale: 'corda' }, { finale: 'oro' },
    ], premio: { monete: 200 } },
  ...FIRMA,
  ...STORIE, // le quattro storie personali: chi vuole, quando vuole
]

/** I quattro finali: chi c'è, cosa si dicono, cosa resta. */
export const FINALI = {
  oro: { titolo: 'La valle è di tutti', chi: ['toni', 'greta', 'volpe'], premio: { monete: 150, tuta: 'discesa' }, scena: [
    ['toni', 'Hai vinto, Bomba! Hai vinto! Alla mia età non pensavo più di vedere un giorno così.', { g: 'pugno', u: 'felice' }], ['greta', 'La pista resta di tutti, il cancello non si mette. Oggi la zuppa la offro io, a tutta la valle!', { g: 'applaude', u: 'felice' }],
    { se: (x) => !x.fatte.nastro, va: 'volpe' }, ['toni', 'Goditi la festa, te la meriti. Però i pali della Valquieta sono ancora lì, Bomba. E sui registri la firma è la tua.', { g: 'indica', u: 'serio' }], '#volpe',
    { se: (x) => !x.visto, va: 'pulita' }, ['volpe', 'Complimenti. Però io ero a terra, nella neve. Mi hai visto, e hai tirato dritto.', { g: 'accusa', u: 'triste' }], { se: (x) => !x.scelte.fonduta, va: 'dritto' }, ['volpe', 'E Rudi ha guardato i miei sci. Sotto c’era della sciolina da fondo. Non è stata una caduta, me l’avete fatta voi.', { g: 'nega', u: 'seccato' }], '>poi',
    '#dritto', ['volpe', 'Al tuo posto avrei fatto la stessa cosa, e non ne vado fiero. Adesso lo sai anche tu che effetto fa.', { g: 'spalle', u: 'triste' }], '#poi', ['toni', 'La valle è salva, e ti ringrazio. Però nell’89 anch’io potevo vincere, e mi sono fermato. Pensaci, qualche volta.', { g: 'gratta', u: 'serio' }], '>fine',
    '#pulita', ['volpe', 'Oggi hai sciato meglio tu, e non ho scuse. Dammi quel foglio, che firmo. Una parola è una parola.', { g: 'conserte', u: 'seccato' }],
  ] },
  corda: { titolo: 'In cordata', chi: ['volpe', 'toni', 'greta'], premio: { monete: 150, tuta: 'cordata' }, scena: [
    ['volpe', 'Non capisco. Eri davanti, stavi vincendo, bastava tirare dritto. Perché ti sei fermato ad aiutarmi?', { g: 'testa', u: 'stupito' }], { scelte: [['cuore', 'Eri a terra', 'cosi'], ['ride', 'Ero stanco', 'stanco']], muto: 'cosi' },
    '#stanco', ['volpe', 'Non è vero, non eri stanco per niente. Però grazie. Mi hai portato giù tu.', { g: 'annuisce', u: 'felice' }], '>poi', '#cosi', ['volpe', 'Per te è così semplice. Io, al tuo posto, non so se l’avrei fatto. Grazie.', { g: 'gratta', u: 'triste' }],
    '#poi', { se: (x) => !x.scelte.fonduta, va: 'niente' }, ['toni', 'Aspetta, ho guardato i suoi sci. Sotto c’è della sciolina da fondo, per questo è caduto. Bomba, ne sai qualcosa?', { g: 'accusa', u: 'seccato' }], ['bomba', 'Sì. L’ho lasciata lì io. Potevo pulirla e non l’ho fatto.'], ['volpe', 'Ah, ecco perché frenavano! Va bene. Io volevo comprarti, tu mi hai frenato gli sci. Direi che siamo pari.', { g: 'ride', u: 'felice' }],
    '#niente', ['volpe', 'Ho deciso. Il cancello non lo metto, e domani restituisco la concessione. La pista resta di tutti.', { g: 'indica', u: 'felice', p: 'due' }], ['greta', 'Lo sapete? Nell’89 qualcuno si fermò così anche per me. Non lo vidi bene in faccia, ma aveva una giacca rossa.', { g: 'petto', u: 'felice' }],
    ['toni', 'La giacca rossa era la mia. Greta, ma allora eri tu, il pettorale 7?', { g: 'testa', u: 'stupito', p: 'primo' }], ['greta', 'Sì, ero io. Ti ho dato da mangiare per trent’anni e non ti ho mai ringraziato. Grazie, Toni. Vieni, che la zuppa è calda.', { g: 'abbraccia', u: 'felice' }],
    { se: (x) => !x.fatte.nastro, va: 'fine' }, ['volpe', 'Una cosa la dovete sapere. L’idea del cancello non era mia: la Valquieta vuole la montagna vuota. A me hanno detto solo di chiuderla.', { g: 'accusa', u: 'serio' }], ['bomba', 'Vuota. Così nessuno vede che cosa fanno i pali. Allora non è finita qui.'],
  ] },
  conto: { titolo: 'Secondi, ma insieme', chi: ['volpe', 'fumagalli', 'toni'], premio: { monete: 60 }, scena: [
    ['volpe', 'Ho vinto io. I patti sono patti: lunedì mettiamo il cancello, e da quel giorno passano solo i soci.', { g: 'pugno', u: 'sornione' }], ['fumagalli', 'Un attimo solo, signor Volpe. Io la sua concessione l’ho letta tutta. Anche le parti scritte in piccolo.', { g: 'dito', u: 'sornione' }],
    ['fumagalli', 'A pagina ventotto c’è scritto che il passaggio sulla pista resta pubblico, sempre, per chiunque.', { g: 'spiega', u: 'felice' }], ['fumagalli', 'Quindi il cancello lo può anche mettere, se le piace. Però deve restare aperto, giorno e notte.', { g: 'petto', u: 'felice', p: 'due' }],
    ['volpe', 'Ma questo che cosa vuole? E lei chi è?', { g: 'testa', u: 'arrabbiato' }], ['toni', 'È il ragioniere che hai mandato sulla pista nera. Se lo mandavi su quella facile, non ti leggeva il contratto. E noi, Bomba, domani ci alleniamo.', { g: 'accusa', u: 'sornione' }],
  ] },
  venduto: { titolo: 'Trecento monete', chi: ['volpe', 'toni', 'greta'], premio: { monete: 300 }, scena: [
    ['volpe', 'Ecco qua, trecento monete. Contale pure. È stato un piacere fare affari con te. Lunedì arriva il cancello.', { g: 'spiega', u: 'sornione' }], ['toni', 'Ti sei venduto la gara. Se non te la sentivi potevi dirmelo prima, e avrei cercato qualcun altro. C’era tutta la valle, lì sotto.', { g: 'nega', u: 'triste' }], ['greta', 'Io ti avevo portato una cosa a cui tengo molto. Adesso me la riporto a casa.', { g: 'conserte', u: 'serio' }], ['toni', 'Però se ci ripensi, Volpe la rivincita la accetta: è troppo sicuro di sé per dire di no. Io sono qui. Arrabbiato, ma sono qui.', { g: 'gratta', u: 'serio' }],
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
