// Quattro storie personali, tre parti l'una: Toni che non vede più bene, Rudi e la gara da perdere, Otto e il turno di notte alla Valquieta, Milo e la corda slegata.
// Stanno fuori dai capitoli: la storia grande finisce anche senza. Ognuna ha una scelta che pesa, e quello che scegli resta sulla montagna (TRACCE). Solo dati e battute.
// Le scelte: occhi (1 hai detto che Toni non vede), gara (1 hai vinto), sbarra (1 strada chiusa), corda (1 hai detto «viene bene»), video (1 consegnato).
const SI = (figura, parole) => ({ scelte: [['tempo', 'Dopo', 'no'], [figura, parole, 'si']], muto: 'no' })
const accetta = ['#si', { fa: 'accetta' }, '>fine']
const STRADA = 'Collegamento Ratschungs Jaufen'
/** La giacca della Valquieta, per chi ci lavora e non è fra i personaggi grandi. */
export const PRUGNA = { giacca: '#4b2c41', spalle: '#6b3f5c', pantaloni: '#2b2830', filo: '#d9d5d2' }
const OTTO = { p3: PRUGNA }

export const STORIE = [
  // ───────── Toni: gli occhi
  { id: 'macchia', atto: 0, storia: 'toni', parte: 1, titolo: 'La macchia', chi: 'greta', figura: 'spia', dove: { pista: 'Saxner I', s: 40, lato: 7 }, dopo: ['finale'], impara: 'Seguire da lontano: guardare uno come scia, non dove va.',
    proposta: [
      ['greta', 'Bomba, ti devo chiedere una cosa brutta. Devi seguire Toni, senza farti vedere.', { g: 'calma', u: 'preoccupato' }], ['bomba', 'Toni? E che cosa ha fatto, ha rubato una fetta di strudel?'], ['greta', 'Ieri mattina ha preso in pieno un palo. Un palo che aveva piantato lui, un’ora prima. Mi ha detto che aveva il sole negli occhi.', { g: 'spiega', u: 'serio' }], ['bomba', 'Va be’, può capitare.'], ['greta', 'Ieri nevicava.', { g: 'conserte', u: 'serio', p: 'primo' }],
      ['greta', 'A me non dice niente. Gli chiedo come sta, e lui mi chiede com’è venuta la zuppa. In trent’anni ho imparato che vuol dire male.', { g: 'spalle', u: 'triste' }], ['greta', 'Stagli dietro da lontano e guarda come scia. Quando si volta, fermati. Poi me lo vieni a raccontare.', { g: 'indica', u: 'serio' }], ['bomba', 'Fare la spia a Toni. Mi sento già in colpa, e non ho ancora stretto gli scarponi.'],
      SI('spia', 'Lo seguo'), ...accetta, '#no', ['greta', 'Ti capisco. Anch’io ci ho messo una settimana, prima di chiedertelo.', { g: 'annuisce', u: 'triste' }],
    ],
    tappe: [
      { tipo: 'pedina', chi: 'toni', da: 50, a: 560, cieco: 'Mi ha guardato dritto in faccia. E non ha fatto una piega.', radio: [[4, 'greta', 'Quando rallenta, sta per voltarsi. Fermati prima di lui.'], [300, 'bomba', 'Scia benissimo. Però ogni tanto gira la testa di lato, come le galline.']] },
      { tipo: 'raggiungi', chi: ['toni'], da: 570, a: 900, secondi: 80, avanti: 45, perde: 'Toni è già sceso', radio: [[4, 'bomba', 'Basta, gli vado vicino. Se mi chiede, passavo di qui.']], frasi: { toni: 'Chi è? Ah, sei tu, Bomba. Ti riconosco dal rumore degli sci.' } },
      { chi: ['toni'], scena: [
        ['toni', 'Mi segui da stamattina. Come spia fai pena: sembri un carretto pieno di pentole.', { g: 'ride', u: 'sornione' }], ['bomba', 'Ti sei voltato più di una volta, Toni. Io ero in mezzo alla pista, fermo. Perché non mi hai salutato?'], ['toni', 'Ti avevo preso per un abete.', { g: 'spalle', u: 'serio' }], ['bomba', 'Un abete con la sciarpa?'],
        ['toni', '…C’è una macchia. Proprio in mezzo, dove guardo. Ai lati vedo benissimo. Se voglio vedere te, devo guardare quel palo lì di fianco.', { g: 'testa', u: 'triste', p: 'primo' }], ['bomba', 'E da quanto va avanti questa storia?'], ['toni', 'Da ottobre. All’inizio pensavo di avere gli occhiali sporchi. Li ho puliti per due settimane.', { g: 'gratta', u: 'triste' }],
        ['bomba', 'E intanto fai lezione alla gente.'], ['toni', 'Agli adulti, uno per volta, su piste che conosco da cinquant’anni. Qui saluto le gobbe per nome.', { g: 'petto', u: 'seccato' }], { scelte: [['calma', 'Devi smettere', 'smetti'], ['segreto', 'Sto zitto', 'zitto']], muto: 'zitto' },
        '#smetti', ['toni', 'E poi che cosa faccio? Vado al bar a raccontare di quando sciavo? Quelli lì io li ho sempre scansati.', { g: 'nega', u: 'arrabbiato' }], '>poi', '#zitto', ['toni', 'Grazie. Però dillo meglio, perché da come lo dici si capisce che non sei convinto.', { g: 'dito', u: 'sornione' }],
        '#poi', ['toni', 'Fammi arrivare a Pasqua. Poi lo dico io, a modo mio. E a Greta racconta che ho mal di schiena.', { g: 'calma', u: 'serio' }], ['bomba', 'Toni, quando dici che è la schiena, Greta capisce subito che è un’altra cosa.'], ['toni', 'Lo so. Per questo glielo faccio dire da te.', { g: 'annuisce', u: 'triste' }],
      ] },
    ], premio: { monete: 80 } },

  { id: 'bianco', atto: 0, storia: 'toni', parte: 2, titolo: 'Tutto bianco', chi: 'sepp', figura: 'aiuto', dove: { pista: 'Enzian I', s: 40, lato: 7 }, dopo: ['macchia'], impara: 'Nella bufera si va da un segno all’altro, bassi, e si aspetta chi è dietro.',
    proposta: [
      ['sepp', 'Bomba, hai visto Toni? È salito a togliere i suoi pali prima della bufera. La bufera è arrivata. Lui no.', { g: 'indica', u: 'preoccupato' }], ['bomba', 'È andato su da solo? Con questo tempo?'], ['sepp', 'Gli ho detto: ci vado io, con la Brunhilde. Mi ha risposto che la Brunhilde è vecchia e va storta. In faccia, me l’ha detto. Davanti a lei.', { g: 'conserte', u: 'seccato' }],
      ['bomba', 'Luis, senti. Tu lo sai che Toni…'], ['sepp', 'Io so che l’altro ieri mi ha salutato e mi ha chiamato Greta. Con questa barba. Non dico altro.', { g: 'gratta', u: 'serio', p: 'primo' }], ['sepp', 'Lassù ci sono i segnavia arancioni. Se ne trovi uno, sei sulla pista. Vai da uno all’altro, e a ognuno aspetti Toni: lui ti viene dietro a orecchio.', { g: 'spiega', u: 'serio' }],
      ['sepp', 'Quando arriva la raffica, piegati. Il vento porta via quelli alti. Io per questo sono largo.', { g: 'petto', u: 'sornione' }], SI('aiuto', 'Vado su'), ...accetta, '#no', ['sepp', 'Allora accendo la Brunhilde. Però con questo bianco io non vedo neanche il volante.', { g: 'testa', u: 'preoccupato' }],
    ],
    tappe: [
      { tempo: 'bufera', chi: ['toni'], scena: [
        ['toni', 'Chi c’è? Fermo lì. Parla, così capisco dove sei.', { g: 'aiuto', u: 'preoccupato' }], ['bomba', 'Sono Bomba. Toni, sono a un metro da te.'], ['toni', 'Ah. Allora oggi non sono io. Oggi non ci vede nessuno.', { g: 'ride', u: 'triste' }], ['toni', 'Vai avanti tu e fai rumore, che ti riesce bene. Io vengo dietro al rumore. Se mi stacco, aspettami: da lontano sei uguale al vento.', { g: 'spiega', u: 'serio' }],
      ] },
      { tempo: 'bufera', tipo: 'bufera', chi: 'toni', da: 60, a: 400, piano: 'Piano! Non ti sento più.', volo: 'Sono in piedi. Va’ avanti, ma piano.', aspetta: 'Bomba? Dove sei?', radio: [[6, 'toni', 'Ti sento. Cerca il primo segnavia.'], [170, 'toni', 'Qui c’è la gobba lunga. La sento con i piedi.']] },
      { tempo: 'bufera', tipo: 'bufera', chi: 'toni', da: 400, a: 760, raffica: 4, piano: 'Piano! Non ti sento più.', volo: 'Sono in piedi. Va’ avanti, ma piano.', aspetta: 'Bomba? Dove sei?', radio: [[8, 'toni', 'Adesso è più ripido. Parla, di’ qualcosa.'], [60, 'bomba', 'Allora: la piadina si stende sottile. Se è alta un dito, è una focaccia.'], [220, 'toni', 'Continua. Mi sta venendo fame, è un buon segno.']] },
      { chi: ['toni'], scena: [
        ['toni', 'Sento il motore della Brunhilde. Luis ci è venuto incontro lo stesso, quel testone.', { g: 'annuisce', u: 'felice' }], ['bomba', 'Toni, ma che cosa ci facevi lassù? I pali potevano stare dov’erano.'], ['toni', 'Volevo vedere se so scendere a memoria. Ho pensato: con tutto questo bianco siamo pari, io e gli altri.', { g: 'gratta', u: 'serio' }], ['bomba', 'E com’è andata?'],
        ['toni', 'Tre curve perfette. Alla quarta non sapevo più da che parte era la valle. Mi sono seduto nella neve, e ho avuto paura.', { g: 'nega', u: 'triste', p: 'primo' }], ['toni', 'Mai successo, in settant’anni. Non dirlo a nessuno. Questa cosa ancora meno dell’altra.', { g: 'dito', u: 'serio' }], ['bomba', 'Mi stai riempiendo di segreti. Fra un po’ mi serve un armadio.'],
        ['toni', 'Domani ho lezione con Marta. È brava, impara in fretta. Vieni anche tu e stammi di fianco: se c’è qualcosa sulla pista, me lo dici.', { g: 'aiuto', u: 'serio' }], ['bomba', 'Cioè, faccio i tuoi occhi.'], ['toni', 'Fai l’assistente. È la stessa cosa, ma suona meglio.', { g: 'petto', u: 'sornione' }],
      ] },
    ], premio: { monete: 100 } },

  { id: 'lezione', atto: 0, storia: 'toni', parte: 3, titolo: 'Via libera', chi: 'toni', figura: 'parla', dove: { pista: 'Saxner I', s: 40, lato: 7 }, dopo: ['bianco'], impara: 'Prima di partire si guarda giù. Sempre, e con i propri occhi.',
    proposta: [
      ['toni', 'Buongiorno, assistente. Marta è già pronta, sta scaldando le gambe.', { g: 'saluta', u: 'felice' }], ['toni', 'La regola è semplice. Tu guardi se la pista è libera e me lo dici piano. Io lo dico forte a lei.', { g: 'spiega', u: 'serio' }], ['bomba', 'E se te lo dico tardi?'], ['toni', 'Tu non me lo dici tardi.', { g: 'dito', u: 'serio', p: 'primo' }],
      ['bomba', 'Marta lo sa?'], ['toni', 'No. Se un allievo ha paura, si siede indietro e cade. È per il suo bene.', { g: 'nega', u: 'serio' }], ['bomba', 'Quando uno mi dice che è per il mio bene, io di solito controllo il portafoglio.'], SI('parla', 'Ci sono'), ...accetta, '#no', ['toni', 'Allora aspetto te. Vedi? Da solo non parto. È già un passo avanti.', { g: 'spalle', u: 'sornione' }],
    ],
    tappe: [
      { tipo: 'scorta', chi: 'p1', nome: 'Marta', da: 50, a: 420, vmax: 10.5, perde: 'Marta si è fatta male', piano: 'Più piano! Così non riesco a pensare alle ginocchia.', volo: 'Tutto bene! Toni dice che cadere è gratis.', aspetta: 'Mi aspetti? Non ti vedo più.', radio: [[24, 'toni', 'Bella quella, Marta. L’ho sentita: non ha grattato.'], [200, 'bomba', 'Le corregge le curve a orecchio. E ci prende sempre.']] },
      { chi: ['toni', 'p1'], scena: [
        ['toni', 'Brava, Marta. Adesso vai da sola, fino all’incrocio. Senza guardare le punte.', { g: 'indica', u: 'felice' }], ['p1', 'Da sola? Va bene. È libera, la pista?', { g: 'annuisce', u: 'felice', p: 'due' }], ['bomba', 'Toni, aspetta un attimo. Giù all’incrocio mi sembra che…'], ['toni', 'Libera! Vai, Marta!', { g: 'applaude', u: 'felice' }],
        ['bomba', 'Toni, ho detto aspetta! Ci sono tre persone ferme, in mezzo all’incrocio!'], ['toni', 'Io ho sentito «c’è posto». Fermala, Bomba. Io non la vedo. Non la vedo più!', { g: 'aiuto', u: 'preoccupato', p: 'primo' }],
      ] },
      { tipo: 'raggiungi', chi: ['p1'], da: 430, a: 860, secondi: 42, avanti: 60, passo: 8.4, perde: 'Marta è arrivata all’incrocio', radio: [[3, 'toni', 'Corri! Mettiti di fianco e falla fermare!']], frasi: { p1: 'Fermarmi? Ma Toni ha detto che era libera!' } },
      { chi: ['p4', 'toni', 'p1'], scena: [
        ['p1', 'Un metro. Mi sono fermata a un metro da quella signora. Toni, ma che cosa è successo?', { g: 'testa', u: 'stupito' }], ['toni', 'Ho sbagliato i tempi. Capita.', { g: 'spalle', u: 'serio' }], ['p4', 'A te non è mai capitato. Io sono Nives, della segreteria: devo scrivere due righe per la scuola. Bomba, tu eri lì con lui. Che cosa scrivo?', { g: 'conserte', u: 'serio' }],
        ['toni', 'Scrivi quello che ti dice lui.', { g: 'petto', u: 'serio', p: 'primo' }], { scelte: [['scusa', 'Colpa mia', 'copri'], ['cuore', 'Non ci vede', 'dice']], muto: 'copri', t: 18 },
        '#dice', { fa: 'ricorda', cosa: 'occhi', vale: 1 }, ['bomba', 'Non ci vede, Nives. Ha una macchia davanti agli occhi, da ottobre. Scusami, Toni.'], ['p4', 'Da ottobre. E gli allievi?', { g: 'testa', u: 'stupito' }], ['toni', 'Bravo, Bomba. Stavolta sei stato svelto e preciso. Con Marta un po’ meno.', { g: 'accusa', u: 'arrabbiato' }], ['p1', 'Per questo dicevi che le curve si ascoltano? Io credevo che fosse un metodo.', { g: 'gratta', u: 'triste' }], ['toni', 'Era un metodo. Nives, la giacca della scuola te la porto domani. Lavata.', { g: 'nega', u: 'triste', p: 'primo' }], '>fine',
        '#copri', { fa: 'ricorda', cosa: 'occhi', vale: 0 }, ['bomba', 'È stata colpa mia. Gli ho detto io che era libera. Ho guardato male.'], ['p4', 'Hai guardato male.', { g: 'conserte', u: 'serio' }], ['bomba', 'Sono di mare. In montagna guardo sempre un po’ più in là.'], ['p4', 'Va bene. Scrivo che l’assistente si è distratto. Toni, domani hai Marta alle nove e Jonas alle dieci.', { g: 'orologio', u: 'serio' }], ['toni', 'Alle nove. Grazie, Bomba.', { g: 'annuisce', u: 'triste', p: 'primo' }], ['bomba', 'Non dirmi grazie. Dimmi che a Pasqua glielo racconti.'], ['toni', 'A Pasqua.', { g: 'spalle', u: 'triste' }],
      ] },
    ], premio: { monete: 110 } },

  // ───────── Rudi: la gara da perdere
  { id: 'perdere', atto: 0, storia: 'rudi', parte: 1, titolo: 'Lezione di sconfitta', chi: 'rudi', figura: 'gara', dove: { pista: 'Kalcher Alm I', s: 30, lato: 7 }, dopo: ['finale'], impara: 'La strada larga è più lenta di quella stretta, e sembra più bella.',
    proposta: [
      ['rudi', 'Tu sei quello della Discesa contro Volpe. Ti devo parlare, e lui non lo deve sapere.', { g: 'calma', u: 'serio' }], ['bomba', 'Se cerchi una rissa, ti avviso che ho appena mangiato.'], ['rudi', 'Il negozio va male. Sopra la porta c’è scritto Volpe, e in valle quel nome adesso non lo vuole più nessuno ai piedi. Sono tre mesi che non prendo lo stipendio.', { g: 'spiega', u: 'triste' }], ['bomba', 'Mi dispiace per te. Per lui un po’ meno.'],
      ['rudi', 'Domenica c’è la gara della colletta: tu contro di lui. Viene a guardare una ditta di sci. Se vince, mettono la sua faccia sul manifesto e noi restiamo aperti. Là dentro siamo in tre.', { g: 'indica', u: 'serio' }], ['bomba', 'E se vinco io?'], ['rudi', 'Allora lunedì tiro giù la serranda. Sono l’ultimo che esce, perché le chiavi le ho io.', { g: 'spalle', u: 'triste', p: 'primo' }],
      ['rudi', 'Ti chiedo di arrivare secondo. Però fatto bene: se freni, la gente se ne accorge. Vieni giù con me, ti insegno a perdere.', { g: 'aiuto', u: 'serio' }], ['bomba', 'Io ho perso un sacco di volte. Ma su richiesta, mai.'], SI('gara', 'Proviamo'), ...accetta, '#no', ['rudi', 'Pensaci. Fino a domenica mi trovi qui. Dopo, non lo so.', { g: 'annuisce', u: 'triste' }],
    ],
    tappe: [
      { tipo: 'perdi', chi: 'rudi', solo: 'secondo', da: 40, a: 470, radio: [[8, 'rudi', 'Non frenare. Allarga le curve: la strada lunga è lenta e nessuno lo nota.'], [230, 'rudi', 'Stammi dietro di poco. Se mi passi, hai sbagliato.']] },
      { scena: [
        ['rudi', 'Non male. Però quando perdi, sorridi. Uno che perde sul serio non sorride.', { g: 'dito', u: 'serio' }], ['bomba', 'E che faccia deve fare?'], ['rudi', 'La faccia di uno che cerca le chiavi di casa. Concentrato, e un po’ offeso.', { g: 'gratta', u: 'sornione' }], ['bomba', 'Senti, ma tu queste cose come le sai?'],
        ['rudi', 'Correvo anch’io. Arrivavo sempre quarto. Il quarto lo guardano solo quelli che danno via le medaglie, per essere sicuri che non ne prenda una.', { g: 'spalle', u: 'serio', p: 'primo' }], ['bomba', 'Io una volta sono arrivato quarto a una gara di piadine. Eravamo in quattro.'], ['rudi', 'Ecco, allora le basi ce le hai. Di nuovo. Stavolta vado più piano io, e devi essere più bravo tu.', { g: 'indica', u: 'sornione' }],
      ] },
      { tipo: 'perdi', chi: 'rudi', solo: 'secondo', stanco: true, severo: 1.4, da: 470, a: 900, radio: [[8, 'rudi', 'Ancora. Adesso faccio finta di essere il pubblico, e ti guardo male.'], [240, 'bomba', 'È più faticoso perdere che vincere. E ti danno anche meno.']] },
      { scena: [
        ['rudi', 'Perfetto. Sembravi proprio uno che ci prova e non ce la fa.', { g: 'applaude', u: 'serio' }], ['bomba', 'È la mia faccia di tutti i giorni.'], ['rudi', 'Lui non sa niente. Se scopre che te l’ho chiesto, mi licenzia. E poi non mi parla più, che è peggio.', { g: 'dito', u: 'preoccupato' }], ['bomba', 'Ma perché ci tieni tanto? Quello ti tratta come un cacciavite.'],
        ['rudi', 'Due anni fa mi sono rotto la mano sulla fresa. Mi ha pagato otto mesi, tutti. Poi mi ha detto di non raccontarlo in giro, perché si rovinava la reputazione.', { g: 'petto', u: 'serio', p: 'primo' }], ['bomba', 'Mo guarda te. E io che lo detestavo così volentieri.'], ['rudi', 'Continua pure. A lui fa piacere.', { g: 'spalle', u: 'sornione' }],
      ] },
    ], premio: { monete: 80 } },

  { id: 'colletta', atto: 0, storia: 'rudi', parte: 2, titolo: 'La slitta storta', chi: 'p4', figura: 'aiuto', dove: { pista: 'Kalcher Alm III', s: 300, lato: -7 }, dopo: ['perdere'], impara: 'Se una cosa tira da una parte, la si tiene dall’altra, un poco e sempre.',
    proposta: [
      ['p4', 'Bomba! Sono Nives, del soccorso. Jonas si è storto una caviglia, e mi è rimasta solo la slitta vecchia.', { g: 'aiuto', u: 'preoccupato' }], ['p4', 'Ti avviso: tira a sinistra. Da due anni. Ci abbiamo messo lo scotch, e adesso tira a sinistra con lo scotch.', { g: 'spiega', u: 'sornione' }], ['bomba', 'E comprarne una nuova?'], ['p4', 'Costa come una macchina usata. Però domenica c’è la gara, e in cassa ci sono già i soldi di tutta la valle.', { g: 'annuisce', u: 'felice' }],
      ['p4', 'Ognuno ha messo dieci euro su di te. Se vinci, la cassa va al soccorso e compriamo la slitta. Se vince Volpe, la cassa se la tiene lui. Le regole le ha scritte il ragionier Fumagalli.', { g: 'petto', u: 'felice' }], ['bomba', 'Dieci euro a testa. Su di me.'], ['p4', 'Otto, quello del turno di notte, ne ha messi cinquanta. Ha detto: quello lì almeno è testardo.', { g: 'ride', u: 'felice' }],
      SI('aiuto', 'Lo porto giù'), ...accetta, '#no', ['p4', 'Allora lo porto io. Se mi vedi sparire nel bosco a sinistra, sai il perché.', { g: 'spalle', u: 'sornione' }],
    ],
    tappe: [
      { chi: ['p5'], posa: 'seduto', scena: [['p5', 'Ciao. È solo la caviglia, niente di grave. Poi ho visto la slitta, e mi è passata la voglia di farmi male.', { g: 'testa', u: 'sornione' }], ['bomba', 'Tu tieniti forte a destra.'], ['p5', 'E a sinistra?', { u: 'stupito' }], ['bomba', 'A sinistra prega.']] },
      { tipo: 'slitta', chi: 'p5', storta: 0.42, da: 320, a: 670, vmax: 13, lamenti: ['A sinistra no! A sinistra c’è il bosco!', 'Piano, che si stacca lo scotch.', 'Più larga la curva. La slitta arriva dopo di te.'], radio: [[10, 'p4', 'Tienila un po’ a destra, anche quando ti sembra dritta.'], [180, 'p5', 'Bravo. Quasi non sento le bestemmie della slitta.']] },
      { tipo: 'slitta', chi: 'p5', storta: 0.55, da: 670, a: 1040, vmax: 13, lamenti: ['A sinistra no!', 'La caviglia! La slitta non lo sa che è storta.', 'Più dolce, dai.'], radio: [[10, 'p5', 'Ha appena fatto un rumore nuovo.'], [30, 'bomba', 'Era lo scotch. Non ti girare.']] },
      { chi: ['p4', 'p5'], scena: [
        ['p5', 'Arrivati. Interi, più o meno. La prossima volta scendo zoppicando, faccio prima.', { g: 'annuisce', u: 'sornione' }], ['p4', 'Hai visto com’è? Martedì ci abbiamo messo quaranta minuti, con un signore che aveva la gamba rotta. Quaranta. Con la slitta nuova sono dodici.', { g: 'spiega', u: 'serio', p: 'primo' }], ['bomba', 'Quaranta minuti.'],
        ['bomba', 'E quel signore, dopo, come stava?'], ['p4', 'Bene. Cantava, per non pensarci. Alla decima canzone gli ho chiesto io di pensarci.', { g: 'gratta', u: 'sornione' }], ['p4', 'Però domenica ci sei tu. Io ho fatto i conti: sei più veloce tu.', { g: 'pugno', u: 'felice' }], ['p5', 'Ho messo dieci euro anch’io. Non farmi zoppicare per niente.', { g: 'dito', u: 'sornione' }], ['bomba', 'Nives, dicevo così, per dire. E se arrivo secondo?'], ['p4', 'Secondo? Perché, non stai bene?', { g: 'testa', u: 'preoccupato' }], ['bomba', 'No, no. Sto benissimo. Era per chiacchierare.'],
      ] },
    ], premio: { monete: 90 } },

  { id: 'domenica', atto: 0, storia: 'rudi', parte: 3, titolo: 'Secondo posto', chi: 'rudi', figura: 'gara', dove: { pista: 'Kalcher Alm I', s: 30, lato: 7 }, dopo: ['colletta'], impara: 'In gara si sceglie anche con le curve.',
    proposta: [
      ['rudi', 'Ci siamo. Quelli della ditta sono giù al traguardo, con le cartelline in mano. Volpe stanotte non ha dormito.', { g: 'indica', u: 'preoccupato' }], ['bomba', 'Neanch’io. Ho provato la slitta del soccorso, Rudi. Con uno sopra.'], ['rudi', 'Lo so. Lo scotch ce l’ho messo io.', { g: 'gratta', u: 'triste', p: 'primo' }], ['bomba', 'E non mi dici niente?'],
      ['rudi', 'Quello che c’era da dire, l’ho detto. Lo decidi scendendo. Se arrivi primo tu, domani ti stringo la mano lo stesso.', { g: 'calma', u: 'serio' }], ['bomba', 'Ecco, così è peggio.'], ['rudi', 'Lo so.', { g: 'annuisce', u: 'triste' }], SI('gara', 'Si parte'), ...accetta, '#no', ['rudi', 'Va bene. Tanto senza di te non partono.', { g: 'orologio', u: 'serio' }],
    ],
    tappe: [
      { chi: ['volpe', 'rudi'], scena: [
        ['volpe', 'Guarda chi c’è. Romagnolo, hai portato la merenda? Giù in fondo ti aspettano in tanti, dovrai pur offrire qualcosa.', { g: 'conserte', u: 'sornione' }], ['bomba', 'Ho portato un fazzoletto. Per dopo, per te.'], ['volpe', 'Voi del mare siete tutti uguali. Tanta voce e poi vi serve il salvagente anche sulla neve.', { g: 'nega', u: 'sornione' }], ['bomba', 'E voi crucchi sciate bene perché in casa avete freddo, e non vedete l’ora di uscire.'],
        ['rudi', 'Capo, ho messo la sciolina nuova. Quella che costa.', { g: 'mostra', u: 'serio' }], ['volpe', 'Chi l’ha pagata?', { g: 'gratta', u: 'stupito' }], ['rudi', 'Era in fondo a un cassetto.', { g: 'spalle', u: 'serio' }], ['volpe', 'In quel cassetto c’erano solo i tuoi guanti, Rudi. E stamattina hai le mani fredde.', { g: 'indica', u: 'serio', p: 'primo' }], ['volpe', 'Va bene. Andiamo a fare quello che siamo venuti a fare. Senza regali, romagnolo.', { g: 'pugno', u: 'serio' }],
      ] },
      { tipo: 'perdi', chi: 'volpe', pubblico: true, da: 40, a: 900, bravura: 0.84, radio: [[10, 'bomba', 'Se allargo perdo. Se stringo vinco. Mai avuto le curve così pesanti.'], [330, 'p4', 'Forza Bomba! Siamo tutti qui sotto!'], [560, 'volpe', 'Allora, romagnolo? Tutto qui?']] },
      { se: (x) => x.arrivo === 'primo', chi: ['volpe', 'rudi', 'p4'], scena: [
        { fa: 'ricorda', cosa: 'gara', vale: 1 }, ['p4', 'Primo! Sei arrivato primo! Vado subito a ordinare la slitta, prima che qualcuno cambi idea!', { g: 'applaude', u: 'felice' }], ['bomba', 'Prendila rossa, che va più forte. E che vada dritta, mi raccomando.'], ['volpe', 'Hai vinto. Niente da dire.', { g: 'conserte', u: 'serio' }], ['volpe', 'Rudi, quelli con le cartelline?', { g: 'indica', u: 'serio' }], ['rudi', 'Andati via, capo.', { g: 'nega', u: 'triste' }], ['volpe', 'Capisco. Allora domani non serve che vieni alle otto. Vieni quando vuoi.', { g: 'spalle', u: 'triste', p: 'primo' }], ['rudi', 'Vengo alle otto.', { g: 'annuisce', u: 'serio' }],
        ['volpe', 'E tu, romagnolo, togliti quella faccia. Hai corso per vincere e hai vinto. L’unico che aveva una scusa pronta ero io.', { g: 'dito', u: 'serio' }], ['bomba', 'Lo so che là dentro siete in tre. Volevo dirti che mi dispiace.'], ['volpe', 'Allora dimmelo fra un mese, quando passi davanti al negozio. Adesso va’ a festeggiare, che quelli là ti aspettano.', { g: 'indica', u: 'triste' }], ['bomba', 'Rudi, io…'], ['rudi', 'Hai corso bene. Te l’avevo detto, che ti stringevo la mano. Eccola.', { g: 'aiuto', u: 'triste', p: 'primo' }],
      ] },
      { se: (x) => x.arrivo === 'secondo', chi: ['volpe', 'p4', 'rudi'], scena: [
        { fa: 'ricorda', cosa: 'gara', vale: 0 }, ['p4', 'Secondo. Va be’, dai. Secondo.', { g: 'spalle', u: 'triste' }], ['p4', 'Ci credevano tutti. Vado a dirlo io, a quelli del soccorso.', { g: 'nega', u: 'triste' }], ['volpe', 'Rudi, porta un caffè a quei signori con le cartelline. Subito.', { g: 'indica', u: 'felice' }], ['rudi', 'Vado, capo.', { g: 'annuisce', u: 'felice' }],
        ['volpe', 'Alla terza curva hai allargato. Io su quella curva ci ho costruito una carriera. Lì non si allarga per sbaglio.', { g: 'dito', u: 'serio', p: 'primo' }], ['bomba', 'Non so di che cosa parli.'], ['volpe', 'Neanch’io. Se lo sapessi dovrei restituire tutto, e là dentro siamo in tre. Quindi non dirmi bravo. Mai.', { g: 'nega', u: 'triste' }], ['bomba', 'Volevo solo dirti che hai vinto.'], ['volpe', 'Appunto.', { g: 'testa', u: 'triste', p: 'primo' }],
      ] },
    ], premio: { monete: 100 } },

  // ───────── Otto: la Valquieta da dentro
  { id: 'notte', atto: 0, storia: 'otto', parte: 1, titolo: 'Turno di notte', chi: 'p3', abiti: OTTO, notte: true, figura: 'spia', dove: { pista: STRADA, s: 40, lato: 6 }, dopo: ['nastro'], impara: 'Aprire la strada a chi viene dietro: né troppo avanti né troppo vicino.',
    proposta: [
      ['p3', 'Lei è Bombardino, turno di giorno. Io sono Otto, turno di notte. È in ritardo di quattro minuti, ma stasera non lo scrivo.', { g: 'orologio', u: 'sornione' }], ['bomba', 'Quattro minuti! E che cosa può succedere in quattro minuti, di notte, sulla neve?'], ['p3', 'Niente. È proprio questo il mio lavoro: fare in modo che non succeda niente.', { g: 'petto', u: 'felice' }],
      ['p3', 'Devo portare le batterie ai pali, con il gatto della ditta. Ma la strada è piena di buche: il vento le scava, e la neve nuova le nasconde.', { g: 'spiega', u: 'serio' }], ['p3', 'Lei scia davanti, nella luce dei fari, e mette una bandierina su ogni buca. Se esce dalla luce non la vedo più, e undici tonnellate non frenano per simpatia.', { g: 'dito', u: 'serio' }], ['bomba', 'Mettere bandierine. A Cesenatico lo facevo sui castelli di sabbia, e non mi inseguiva nessuno.'],
      SI('spia', 'Vado davanti'), ...accetta, '#no', ['p3', 'Come vuole. Il turno finisce alle sei, e io sono qui fino alle sei. Sempre.', { g: 'annuisce', u: 'serio' }],
    ],
    tappe: [
      { tipo: 'fari', buio: true, da: 60, a: 480, radio: [[5, 'p3', 'La vedo. Resti nella luce.'], [170, 'p3', 'Preciso. Mi piace lavorare con la gente precisa.'], [300, 'bomba', 'È la prima volta che me lo dicono. In qualunque lingua.']] },
      { buio: true, chi: ['p3'], scena: [
        ['p3', 'Batterie consegnate, nessun danno al mezzo. Lo scrivo. Vuole un tè? È caldo, l’ha fatto Rosa.', { g: 'aiuto', u: 'felice' }], ['bomba', 'Otto, posso farti una domanda? Tu lo sai che cosa fanno questi pali?'], ['p3', 'Certo. Tengono ferma la neve sopra la strada. Ho il manuale. L’ho letto due volte, la seconda sottolineando.', { g: 'petto', u: 'serio' }], ['bomba', 'E tu ci credi?'], ['p3', 'Io non credo. Io conto.', { g: 'dito', u: 'serio', p: 'primo' }],
        ['p3', 'L’inverno prima dei pali, questa strada è rimasta chiusa undici giorni. Rosa è mia moglie. Fa la dialisi, giù in ospedale, tre volte alla settimana. Undici giorni.', { g: 'spiega', u: 'triste', p: 'primo' }], ['bomba', 'E come avete fatto?'], ['p3', 'Due volte con l’elicottero. Poi c’era troppo vento. Poi non glielo racconto.', { g: 'nega', u: 'triste' }],
        ['p3', 'Dopo sono arrivati loro, con la giacca viola. Sei inverni. Giorni di chiusura: zero. Lei mi chiede se credo alla Valquieta. Io le rispondo: zero.', { g: 'annuisce', u: 'serio' }], ['bomba', 'Io gli zeri li firmo e basta. Non avevo mai pensato che a qualcuno servissero.'], ['p3', 'Beva il tè, che si raffredda. E domani arrivi puntuale.', { g: 'orologio', u: 'sornione' }],
      ] },
    ], premio: { monete: 80 } },

  { id: 'palonove', atto: 0, storia: 'otto', parte: 2, titolo: 'Il palo nove', chi: 'p3', abiti: OTTO, notte: true, figura: 'segreto', dove: { pista: STRADA, s: 40, lato: 6 }, dopo: ['notte'], impara: 'Al buio si cerca con le orecchie: più piano vai, più senti.',
    proposta: [
      ['p3', 'Bombardino. Stasera lei è in orario, e io ho un problema. Preferivo il contrario.', { g: 'orologio', u: 'preoccupato' }], ['p3', 'È il palo nove. Sul registro segna zero da quarantadue notti. Zero preciso. Neanche il mio orologio è così preciso.', { g: 'spiega', u: 'serio' }], ['bomba', 'Magari è un palo tranquillo di carattere.'],
      ['p3', 'Stanotte Rosa si è svegliata e mi ha detto: Otto, il muro canta. Le ho detto che era il frigorifero. Poi sono andato a vedere. Il frigorifero era staccato.', { g: 'gratta', u: 'preoccupato', p: 'primo' }], ['p3', 'Prima di scriverlo voglio trovarlo. Lei ha l’orecchio buono, me l’ha detto Kassian. Vada piano, e dove il ronzio è più forte si fermi.', { g: 'calma', u: 'serio' }],
      SI('segreto', 'Lo cerco'), ...accetta, '#no', ['p3', 'Allora vado io. Però dopo sei anni accanto a un motore, io sento solo le cose grosse.', { g: 'spalle', u: 'triste' }],
    ],
    tappe: [
      { tipo: 'ascolto', buio: true, da: 60, a: 640, fonti: 2, sviste: 3, trovata: ['bomba', 'Eccolo, il nove. Altro che zero: trema come un frullatore.'], radio: [[5, 'p3', 'Piano. Di notte i rumori si nascondono dietro ai suoi sci.'], [120, 'p3', 'Questo potrebbe essere l’otto. L’otto è sempre stato chiacchierone.']] },
      { tipo: 'leggero', buio: true, da: 'qui', per: 330, voce: 'p3', radio: [[4, 'p3', 'Bombardino, il pendio sopra di lei è carico. Venga via. Piano, la prego.'], [170, 'p3', 'Non ho mai detto «la prego» alla radio. Continui così.']] },
      { buio: true, chi: ['p3'], scena: [
        ['p3', 'Ho aperto la cassetta. La batteria è calda. Un palo che segna zero dovrebbe essere freddo.', { g: 'indica', u: 'preoccupato' }], ['bomba', 'Perché la neve non la tiene ferma, Otto. La muove. Un po’ alla volta, finché scende quando vogliono loro.'], ['p3', 'Nel manuale non c’è.', { g: 'nega', u: 'serio' }], ['bomba', 'No.'], ['p3', 'L’ho sottolineato, il manuale.', { g: 'gratta', u: 'triste', p: 'primo' }],
        ['p3', 'Quarantadue notti, quarantadue zeri. E sotto c’è scritto Otto, turno di notte. Ho una firma molto leggibile, me lo dicono tutti.', { g: 'petto', u: 'triste' }], ['bomba', 'Ti capisco più di quanto credi.'],
        ['p3', 'Se lo scrivo, spengono la linea. Se spengono la linea, la strada chiude fino a primavera. E Rosa martedì ha l’ospedale. Anche giovedì. Anche sabato.', { g: 'spiega', u: 'preoccupato' }], ['bomba', 'E se non lo scrivi?'], ['p3', 'Se non lo scrivo, martedì passiamo tutti qui sotto. Rosa, io, e chi capita.', { g: 'spalle', u: 'triste', p: 'primo' }],
      ] },
    ], premio: { monete: 90 } },

  { id: 'sbarra', atto: 0, storia: 'otto', parte: 3, titolo: 'La sbarra', chi: 'p3', abiti: OTTO, notte: true, figura: 'aiuto', dove: { pista: STRADA, s: 40, lato: 6 }, dopo: ['palonove'], impara: 'Andare in fretta senza strappi: si può, ma bisogna guardare lontano.',
    proposta: [
      ['p3', 'Ha soffiato tutta la notte, e la strada è di nuovo piena di buche. Rosa deve essere giù alle sei. L’ambulanza aspetta in fondo.', { g: 'orologio', u: 'preoccupato' }], ['p3', 'È già sul gatto, seduta dietro, con la coperta. Dice che lei le sta simpatico. Dalla voce le sembra uno che mangia.', { g: 'spiega', u: 'sornione' }], ['bomba', 'Dille che ha un ottimo orecchio.'], ['p3', 'Bandierine, come l’altra volta. Ma più in fretta e più dolce. Le due cose insieme, se ci riesce.', { g: 'calma', u: 'serio' }],
      SI('aiuto', 'Vado davanti'), ...accetta, '#no', ['p3', 'La prego, Bombardino. Io posso aspettare. Lei no.', { g: 'aiuto', u: 'triste' }],
    ],
    tappe: [
      { tipo: 'fari', buio: true, da: 60, a: 360, ogni: 42, svelto: 7.4, colpi: 2, radio: [[6, 'p3', 'Rosa chiede se può accendere la radio. Le ho detto di no. L’ha accesa.']] },
      { buio: true, chi: ['p3'], scena: [
        ['p3', 'Un minuto solo. Rosa le manda un biscotto. Li fa lei, sono duri. Non lo dica, che dal gatto ci sente.', { g: 'aiuto', u: 'sornione' }], ['bomba', 'Buono! Signora, è buonissimo! …Otto, mi si è mosso un dente.'], ['p3', 'A me due, in trent’anni. Ha detto anche un’altra cosa. Vuole sapere perché lei di notte viene qui, invece di dormire.', { g: 'gratta', u: 'serio' }],
        ['bomba', 'Dille che non ho sonno.'], ['p3', 'Gliel’ho già detto io. Lei dice che uno senza sonno sta a casa a guardare il soffitto. Uno che viene qui si è affezionato a qualcuno.', { g: 'spiega', u: 'serio', p: 'primo' }], ['bomba', 'Eh. Ai biscotti no di sicuro.'], ['p3', 'Adesso si passa sotto il palo nove. Più piano di prima, e senza parlare. Neanche dei biscotti.', { g: 'calma', u: 'preoccupato' }],
      ] },
      { tipo: 'fari', buio: true, da: 360, a: 680, ogni: 42, svelto: 6.8, colpi: 2, radio: [[20, 'p3', 'Adesso passiamo sotto il nove. Non parli forte.'], [130, 'bomba', 'Non sto parlando. Non sto neanche respirando.']] },
      { buio: true, chi: ['p3'], scena: [
        ['p3', 'Le cinque e cinquantuno. Nove minuti di anticipo. L’ambulanza l’ha già presa.', { g: 'orologio', u: 'serio' }], ['p3', 'Quando siamo passati sotto il nove, Rosa ha spento la radio. Non le avevo detto niente.', { g: 'gratta', u: 'triste', p: 'primo' }], ['p3', 'Il foglio è questo. Fermo impianto. Se firmiamo in due, la linea si spegne stanotte e la sbarra resta giù fino a primavera.', { g: 'spiega', u: 'serio' }], ['bomba', 'E Rosa?'],
        ['p3', 'Rosa fa così ogni volta. Di notte, con il gatto, e con uno davanti che mette le bandierine. Se qualcuno viene. Tre volte alla settimana, fino ad aprile.', { g: 'indica', u: 'triste' }], ['p3', 'Oppure scrivo zero. Stanotte non è successo niente. È il mio lavoro.', { g: 'calma', u: 'triste' }], ['p3', 'Io non sono capace di decidere contro Rosa. Per questo lo chiedo a lei. È una vigliaccheria, lo so. Almeno è puntuale.', { g: 'petto', u: 'serio', p: 'primo' }],
        { scelte: [['tempo', 'Scrivi zero', 'aperta'], ['pugno', 'Firmiamo', 'chiusa']], muto: 'aperta', t: 18 },
        '#chiusa', { fa: 'ricorda', cosa: 'sbarra', vale: 1 }, ['bomba', 'Firmo prima io. La mia si legge male, così intanto cercano me.'], ['p3', 'Qui. E qui la data. Adesso mi serve qualcuno che abbia un gatto suo, non della ditta.', { g: 'indica', u: 'serio' }], ['bomba', 'Ne conosco uno. Canta mentre guida, e il gatto si chiama Brunhilde.'], ['p3', 'Luis? Io e Luis non ci parliamo da undici anni.', { g: 'conserte', u: 'seccato' }], ['bomba', 'Allora avrete un sacco di cose da dirvi.'], '>fine',
        '#aperta', { fa: 'ricorda', cosa: 'sbarra', vale: 0 }, ['bomba', 'Scrivi zero, Otto. Rosa in ospedale ci deve andare.'], ['p3', 'Sì. Sì, certo.', { g: 'annuisce', u: 'triste' }], ['p3', 'Quarantatré.', { g: 'spiega', u: 'triste', p: 'primo' }], ['bomba', 'E speriamo che il muro smetta di cantare.'], ['p3', 'Le ho comprato i tappi per le orecchie. A Rosa.', { g: 'nega', u: 'triste' }],
      ] },
    ], premio: { monete: 110 } },

  // ───────── Milo: la corda
  { id: 'riprese', atto: 0, storia: 'milo', parte: 1, titolo: 'Fuori campo', chi: 'milo', figura: 'foto', dove: { pista: 'Saxner II', s: 40, lato: 7 }, dopo: ['squadra'], impara: 'Tenere la distanza da chi scia: si guarda il suo ritmo, non i suoi sci.',
    proposta: [
      { se: (x) => x.scelte.milo === 1, va: 'amico' }, ['milo', 'Ciao. Lo so che ci siamo lasciati male. Però mi serve uno che scia, e tutti gli altri mi hanno detto di no.', { g: 'gratta', u: 'serio' }], ['bomba', 'Come invito, ne ho sentiti di migliori.'], '>poi', '#amico', ['milo', 'Bomba! Cercavo proprio te. Ho per le mani una cosa grossa.', { g: 'saluta', u: 'felice' }],
      '#poi', ['milo', 'Una marca di occhiali mi paga per un video. Soldi veri. Con quelli sono a posto con l’affitto fino all’estate.', { g: 'petto', u: 'felice' }], ['milo', 'Samuel scia, e tu gli stai dietro con la telecamera sul casco. Tienilo sempre in mezzo: né troppo vicino né troppo lontano.', { g: 'filma', u: 'serio' }], ['bomba', 'E tu che cosa fai?'], ['milo', 'Il regista. Sto fermo e soffro.', { g: 'conserte', u: 'sornione' }],
      SI('foto', 'Giriamo'), ...accetta, '#no', ['milo', 'Ok. Però la luce buona c’è adesso. Mica quando vuoi tu.', { g: 'spalle', u: 'sornione' }],
    ],
    tappe: [
      { tipo: 'riprendi', chi: 'p2', da: 60, a: 420, serve: 15, radio: [[8, 'milo', 'Tienilo in mezzo. Se gira lui, giri anche tu.'], [200, 'milo', 'Bello! Resta lì, resta lì.']] },
      { tipo: 'riprendi', chi: 'p2', da: 420, a: 860, serve: 20, stretto: 0.85, radio: [[8, 'milo', 'Adesso Samuel cambia ritmo. Stagli dietro!'], [230, 'p2', 'Mi sento molto osservato.']] },
      { chi: ['milo', 'p2'], scena: [
        ['milo', 'Belle. Pulite. E uguali a tutte le altre che ci sono in giro.', { g: 'gratta', u: 'triste' }], ['p2', 'Grazie, eh.', { g: 'conserte', u: 'sornione' }], ['milo', 'Tu sei bravo. È la neve, il problema. Qui ci sono passati in mille. Guarda là, dietro la corda: neanche un segno.', { g: 'indica', u: 'felice' }], ['p2', 'Dietro la corda c’è scritto di non andare, Milo.', { g: 'nega', u: 'serio' }],
        ['milo', 'C’è scritto da dicembre. È per i turisti. Due curve, trenta secondi, e il video lo guardano tutti. Tu che cosa dici, Bomba?', { g: 'aiuto', u: 'sornione', p: 'due' }], { scelte: [['calma', 'Lasciate perdere', 'freno'], ['ride', 'Viene bene', 'spinge']], muto: 'freno' },
        '#spinge', { fa: 'ricorda', cosa: 'corda', vale: 1 }, ['bomba', 'Mah, per due curve. Viene bene di sicuro.'], ['milo', 'Vedi? Lo dice anche lui!', { g: 'pugno', u: 'felice' }], '>dopo', '#freno', { fa: 'ricorda', cosa: 'corda', vale: 0 }, ['bomba', 'Io lascerei perdere. Le corde di solito non le mettono per bellezza.'], ['milo', 'Sì, sì. Hai ragione. Era solo un’idea.', { g: 'calma', u: 'sornione' }],
        '#dopo', ['p2', 'Ne parliamo domani. Alle sette, prima che apra.', { g: 'orologio', u: 'serio' }], ['bomba', 'Alle sette io dormo.'], ['milo', 'Lo so. Per questo te lo diciamo adesso.', { g: 'ride', u: 'sornione' }],
      ] },
    ], premio: { monete: 80 } },

  { id: 'sotto', atto: 0, storia: 'milo', parte: 2, titolo: 'Undici minuti', chi: 'cardamone', figura: 'aiuto', dove: { pista: 'Rinneralm I', s: 300, lato: -7 }, dopo: ['riprese'], impara: 'Con l’Artva si seguono i numeri: calano se vai bene. Vicino, si va piano.',
    proposta: [
      ['cardamone', 'Bomba, venga! Si è staccata una lastra di neve, dietro la corda. Milo è fuori e sta bene. Samuel è sotto.', { g: 'aiuto', u: 'preoccupato' }], ['bomba', 'Sotto? Sotto la neve?'], ['cardamone', 'Ha addosso l’Artva, e trasmette. Tenga, questo è per lei. La squadra arriva fra venti minuti, e sotto la neve venti minuti sono tanti.', { g: 'indica', u: 'serio' }],
      ['cardamone', 'Segua i numeri: più sono bassi, più è vicino. Quando è sopra di lui si fermi, usi la sonda, e poi scavi. Io vado incontro alla squadra.', { g: 'spiega', u: 'serio' }], SI('aiuto', 'Subito'), ...accetta, '#no', ['cardamone', 'Bomba, qui non c’è un dopo.', { g: 'accusa', u: 'preoccupato' }],
    ],
    tappe: [
      { tipo: 'artva', chi: 'p2', da: 330, a: 700, secondi: 170, voce: 'milo', radio: [[2, 'cardamone', 'Guardi i numeri, non la neve.'], [70, 'milo', 'Era davanti a me. Era lì, e poi non c’era più.']] },
      { chi: ['p2', 'milo'], posa: 'seduto', scena: [
        ['p2', 'Che ore sono?', { u: 'triste' }], ['bomba', 'Samuel! Ci sei? Quante dita sono queste?'], ['p2', 'Sono guanti.', { u: 'sornione' }], ['milo', 'È vivo. È vivo. Samuel, scusa. Scusa, scusa, scusa.', { g: 'testa', u: 'triste' }], ['p2', 'Là sotto non senti niente. Neanche la tua voce, se urli. Poi ho sentito la sonda, e ho pensato: finalmente bussa qualcuno.', { u: 'serio', p: 'primo' }],
        ['bomba', 'Quanto ci è rimasto?'], ['p2', 'Pensavo alla macchina. L’ho lasciata in seconda fila, giù al parcheggio. Uno crede che pensi alle cose grandi, e invece pensi alla multa.', { u: 'sornione' }], ['milo', 'Undici minuti. Li ho contati. Non riuscivo a fare nient’altro.', { g: 'gratta', u: 'triste', p: 'primo' }],
      ] },
      { chi: ['cardamone', 'milo'], scena: [
        ['cardamone', 'Il medico l’ha visto. Freddo, spavento e una spalla che gli farà male per un po’. Tornerà a sciare.', { g: 'annuisce', u: 'serio' }], ['bomba', 'Mi tremano ancora le mani, maresciallo.'], ['cardamone', 'Anche a me. Io però ho i guanti, e nessuno se ne accorge.', { g: 'spalle', u: 'serio', p: 'primo' }], ['cardamone', 'Adesso un’altra cosa. La corda non è rotta. È slegata. E un nodo così non si apre da solo.', { g: 'dito', u: 'serio' }], ['cardamone', 'Milo, chi l’ha slegata?', { g: 'accusa', u: 'serio' }], ['milo', 'Non lo so. Era già così. Forse è stato Samuel.', { g: 'gratta', u: 'preoccupato', p: 'primo' }],
        ['cardamone', 'Forse Samuel.', { g: 'conserte', u: 'serio' }], ['bomba', 'Milo.'], ['milo', 'Ti ho detto che non lo so!', { g: 'nega', u: 'arrabbiato' }],
      ] },
    ], premio: { monete: 120 } },

  { id: 'scheda', atto: 0, storia: 'milo', parte: 3, titolo: 'Dodici secondi', chi: 'cardamone', figura: 'spia', dove: { pista: 'Saxner II', s: 40, lato: 7 }, dopo: ['sotto'], impara: 'Fermarsi in tempo vuol dire cominciare prima.',
    proposta: [
      ['cardamone', 'Samuel non ricorda niente di quella mattina. Il medico dice che succede. Quindi sul verbale c’è solo la versione di Milo.', { g: 'spiega', u: 'serio' }], ['bomba', 'E la versione di Milo è «forse Samuel».'], ['cardamone', 'Chi ha slegato la corda paga la multa e perde il lavoro sulle piste. Lavorano qui tutti e due. Uno dei due, fra una settimana, non ci lavora più.', { g: 'petto', u: 'serio' }],
      ['cardamone', 'La telecamera non si è trovata. Milo dice che è rimasta sotto. Però stamattina è salito con una pala.', { g: 'gratta', u: 'sornione' }], ['cardamone', 'Lo segua. Se si volta, si fermi. E poi mi dica quello che si sente di dirmi.', { g: 'calma', u: 'serio', p: 'primo' }], SI('spia', 'Lo seguo'), ...accetta, '#no', ['cardamone', 'Ci pensi. Però la neve si scioglie, e allora le cose saltano fuori da sole. Preferirei saperlo prima.', { g: 'annuisce', u: 'serio' }],
    ],
    tappe: [
      { tipo: 'pedina', chi: 'milo', da: 50, a: 520, radio: [[4, 'cardamone', 'Distanza e pazienza.'], [250, 'bomba', 'Si volta ogni momento. Uno tranquillo non si volta così.']] },
      { tipo: 'pedina', chi: 'milo', da: 520, a: 960, radio: [[60, 'bomba', 'Ha rallentato vicino al bosco. Lì c’è la neve smossa.']] },
      { tipo: 'raggiungi', chi: ['milo'], da: 960, a: 1250, avanti: 45, passo: 7, secondi: 60, perde: 'Milo se n’è andato', radio: [[3, 'bomba', 'Ha qualcosa in mano. Adesso basta nascondersi.']], frasi: { milo: 'Lo sapevo che eri tu. Va bene, mi fermo.' } },
      { chi: ['milo'], scena: [
        ['milo', 'L’ho trovata. Stavo per buttarla giù nel bosco.', { g: 'filma', u: 'triste' }], ['bomba', 'E perché non l’hai buttata?'], ['milo', 'Perché c’è dentro la discesa più bella che ho mai girato. Dodici secondi. Poi diventa tutto bianco.', { g: 'gratta', u: 'triste', p: 'primo' }], ['milo', 'Prima però si vede la mia mano sulla corda.', { g: 'nega', u: 'triste' }],
        { se: (x) => x.scelte.corda === 1, va: 'voce' }, ['milo', 'E si sente Samuel che dice: aspettiamo. Lo dice due volte.', { g: 'testa', u: 'triste' }], ['bomba', 'E io lo sapevo che ci andavate. Sono rimasto a letto.'], '>poi', '#voce', ['milo', 'E si sente la mia voce che dice a Samuel: dai, l’ha detto anche Bomba, che viene bene.', { g: 'accusa', u: 'triste' }], ['bomba', '…L’ho detto, sì.'],
        '#poi', ['milo', 'Se la dai al maresciallo, con le piste ho finito. E i soldi della multa non ce li ho. Samuel lo prendono dappertutto, lui è bravo. Io so fare solo questo.', { g: 'petto', u: 'triste' }], ['bomba', 'Samuel era sotto la neve, Milo. Undici minuti.'], ['milo', 'Lo so quanti erano. Li ho contati io.', { g: 'testa', u: 'arrabbiato', p: 'primo' }],
        { scelte: [['segreto', 'Cancella tutto', 'cancella'], ['cuore', 'Va consegnata', 'porta']], muto: 'porta', t: 18 },
        '#porta', { fa: 'ricorda', cosa: 'video', vale: 1 }, ['bomba', 'La porti tu, dal maresciallo. Io vengo con te e racconto la parte mia.'], ['milo', 'Quale parte tua?', { g: 'gratta', u: 'stupito' }], ['bomba', 'Quella dove ridevo. C’è sempre uno che ride.'], ['milo', 'Andiamo. Subito, prima che cambio idea.', { g: 'annuisce', u: 'serio' }], '>fine',
        '#cancella', { fa: 'ricorda', cosa: 'video', vale: 0 }, ['milo', 'Dici davvero?', { g: 'testa', u: 'stupito' }], ['bomba', 'Fai in fretta.'], ['milo', 'Fatto. Ci vuole un secondo. Non pensavo che ci volesse così poco.', { g: 'filma', u: 'triste', p: 'primo' }], ['milo', 'E a Samuel che cosa dico?', { g: 'spalle', u: 'triste' }], ['bomba', 'Digli che ti dispiace. Non dirgli per che cosa.'],
      ] },
    ], premio: { monete: 110 } },
]

const insegna = (testo, fondo, colore = '#f6f3ea', resto = {}) => ({ tipo: 'insegna', testo, fondo, colore, ds: -2.5, dl: 3, ...resto }), senzaPali = (T) => T.epilogo === 'sette' || T.epilogo === 'tutti'
/** Quello che ogni scelta lascia sulla montagna: chi ci trovi, che cosa c'è scritto, che cosa è aperto e che cosa no. */
export const TRACCE = [
  { quando: (T) => T.scelte.occhi === 1, chi: 'toni', pista: 'Saxner I', s: 640, lato: 13, cose: [insegna(['SCUOLA A ORECCHIO', 'chiedere di Toni'], '#7d1c17'), { tipo: 'panca', ds: 1.2, dl: 0.9 }], dice: [
    { se: (x) => !!x.detto, va: 'ancora' }, ['toni', 'Fermo, non dirmi chi sei. Sci larghi, peso indietro, coscienza sporca. Sei Bomba.', { g: 'dito', u: 'sornione' }], ['bomba', 'Sei ancora arrabbiato con me?'], ['toni', 'Sì. Però adesso sto seduto qui, la gente mi scende davanti, e io sento le curve che grattano. Marta dice che la correggo meglio di prima.', { g: 'spiega', u: 'serio' }], ['bomba', 'Allora ho fatto bene.'], ['toni', 'Hai fatto quello che dovevo fare io. Non è la stessa cosa.', { g: 'nega', u: 'serio', p: 'primo' }], '>fine',
    '#ancora', ['toni', 'Stamattina ne ho corretti nove. Uno mi ha chiesto dov’era il cane guida.', { g: 'ride', u: 'sornione' }], ['bomba', 'E tu?'], ['toni', 'Gli ho detto che il cane non ce l’ho. Ho Greta, che è più severa.', { g: 'annuisce', u: 'felice' }] ] },
  { quando: (T) => T.scelte.occhi === 0, chi: 'p1', pista: 'Saxner I', s: 640, lato: 13, cose: [insegna(['SCUOLA SCI · TONI', 'oggi lezione'], '#7d1c17'), { tipo: 'stampelle', ds: 0.9, dl: 0.5 }, { tipo: 'panca', ds: 2, dl: 1.6 }], dice: [
    { se: (x) => !!x.detto, va: 'ancora' }, ['p1', 'Ciao, Bomba. No, non è niente: tre settimane di stampelle. C’era una rete arrotolata a bordo pista.', { g: 'calma', u: 'serio' }], ['bomba', 'E Toni che cosa ti aveva detto?'], ['p1', 'Via libera.', { g: 'spalle', u: 'triste', p: 'primo' }], '>fine',
    '#ancora', ['p1', 'Toni viene a trovarmi tutti i giorni. Mi porta la zuppa di Greta, e guarda sempre il muro di fianco a me. Tu sai perché?', { g: 'gratta', u: 'serio' }], ['bomba', 'No. Non lo so.'], ['p1', 'Strano. Lui mi ha detto di chiederlo a te.', { g: 'conserte', u: 'serio', p: 'primo' }] ] },

  { quando: (T) => T.scelte.gara === 1, chi: 'rudi', pista: 'Kalcher Alm I', s: 640, lato: 12, cose: [{ tipo: 'bottega', chiusa: true, testo: ['SPORT VOLPE', 'CHIUSO · GESCHLOSSEN'], ds: 3.4, dl: 4.4, gira: -2.5 }, { tipo: 'cassa', ds: -3.6, dl: 2 }, { tipo: 'cassa', ds: -4.3, dl: 2.9 }], dice: [
    { se: (x) => !!x.detto, va: 'ancora' }, ['rudi', 'Sto portando via gli scaffali. Se ti serve qualcosa prendila, domani viene il furgone.', { g: 'indica', u: 'triste' }], ['bomba', 'E Volpe?'], ['rudi', 'La mattina dà lezioni. È bravo, urla poco. La sera viene qui, mi aiuta a svuotare e non dice niente.', { g: 'spiega', u: 'serio' }], ['bomba', 'E tu?'], ['rudi', 'Io ho le mani. Le mani trovano sempre qualcosa da fare.', { g: 'spalle', u: 'serio', p: 'primo' }], '>fine',
    '#ancora', ['rudi', 'Ieri Nives è scesa con la slitta nuova. Dodici minuti. L’ho cronometrata io, volevo vedere se ne valeva la pena.', { g: 'orologio', u: 'serio' }], ['bomba', 'E ne valeva la pena?'], ['rudi', 'Dodici minuti, Bomba.', { g: 'annuisce', u: 'triste', p: 'primo' }] ] },
  { quando: (T) => T.scelte.gara === 1, chi: 'p4', pista: 'Kalcher Alm III', s: 640, lato: 13, cose: [insegna(['SOCCORSO', 'BERGRETTUNG'], '#b3161d'), { tipo: 'slitta', ds: 1.6, dl: 1.2 }], dice: [
    { se: (x) => !!x.detto, va: 'ancora' }, ['p4', 'Guardala: va dritta! Non tira da nessuna parte. La prima volta che l’ho provata mi sono messa a piangere.', { g: 'mostra', u: 'felice' }], ['bomba', 'E lo scotch?'], ['p4', 'Rudi me ne ha portato un rotolo, come regalo. Ha detto: per ricordo. Non rideva.', { g: 'gratta', u: 'serio' }], '>fine', '#ancora', ['p4', 'Lo sai che il negozio ha chiuso? Io gli scarponi li compravo lì. Adesso devo scendere fino a Vipiteno.', { g: 'spalle', u: 'triste' }] ] },
  { quando: (T) => T.scelte.gara === 0, chi: 'rudi', pista: 'Kalcher Alm I', s: 640, lato: 12, cose: [{ tipo: 'bottega', testo: ['SPORT VOLPE', 'APERTO · OFFEN'], ds: 3.4, dl: 4.4, gira: -2.5 }, { tipo: 'rastrelliera', ds: -1.6, dl: 3.4, gira: -2.5 }], dice: [
    { se: (x) => !!x.detto, va: 'ancora' }, ['rudi', 'Entra, entra. Solo stamattina abbiamo venduto sei paia. Sul manifesto c’è lui che sorride. Io con i denti fuori non l’avevo mai visto.', { g: 'indica', u: 'felice' }], ['bomba', 'E ti ha pagato?'], ['rudi', 'Tutto. Anche gli arretrati.', { g: 'annuisce', u: 'felice' }], '>fine',
    '#ancora', ['rudi', 'Nives passa qui davanti tutti i giorni e non entra mai. Mi guarda le mani.', { g: 'gratta', u: 'triste' }], ['bomba', 'E tu che cosa fai?'], ['rudi', 'Le metto in tasca.', { g: 'spalle', u: 'triste', p: 'primo' }] ] },
  { quando: (T) => T.scelte.gara === 0, chi: 'p4', pista: 'Kalcher Alm III', s: 640, lato: 13, cose: [insegna(['SOCCORSO', 'BERGRETTUNG'], '#b3161d'), { tipo: 'slitta', vecchia: true, ds: 1.6, dl: 1.2 }], dice: [
    { se: (x) => !!x.detto, va: 'ancora' }, ['p4', 'Il signore di ieri ha aspettato trentotto minuti. Adesso sta bene. Mi ha chiesto come mai la slitta va storta.', { g: 'spiega', u: 'serio' }], ['bomba', 'E tu che cosa gli hai detto?'], ['p4', 'Che bisognava arrivare primi.', { g: 'conserte', u: 'serio', p: 'primo' }], '>fine',
    '#ancora', ['p4', 'Ho riguardato il video della gara. La terza curva. Vuoi dirmi qualcosa?', { g: 'accusa', u: 'serio' }], ['bomba', 'No.'], ['p4', 'Ecco.', { g: 'annuisce', u: 'triste', p: 'primo' }] ] },

  { quando: (T) => T.scelte.sbarra === 1, chi: 'p3', pista: STRADA, s: 640, lato: 8, cose: [{ tipo: 'sbarra', ds: 7, dl: 1 }, insegna(['STRADA CHIUSA', 'STRASSE GESPERRT'], '#c9201c'), { tipo: 'gatto', ds: 14, dl: 2.5 }], dice: [
    { se: (x) => !!x.detto, va: 'ancora' }, ['p3', 'Strada chiusa. L’ho scritto in due lingue, così nessuno dice che non aveva capito.', { g: 'indica', u: 'serio' }], ['bomba', 'E Rosa?'], ['p3', 'Tre volte alla settimana. Luis guida e canta. Rosa dice che è stonato. Erano anni che non la sentivo ridere, andando giù.', { g: 'spiega', u: 'felice', p: 'primo' }], ['bomba', 'E la gente?'], ['p3', 'La gente fa quaranta minuti in più e mi suona il clacson. Io saluto.', { g: 'saluta', u: 'sornione' }], '>fine',
    '#ancora', ['p3', 'Mi hanno tolto il turno di notte. Adesso la notte dovrei dormire. Non sono capace, sto imparando.', { g: 'gratta', u: 'serio' }], ['bomba', 'Se vuoi ti insegno io. È l’unica cosa che mi riesce subito.'] ] },
  { quando: (T) => T.scelte.sbarra === 0 && !senzaPali(T), chi: 'p3', abito: PRUGNA, pista: STRADA, s: 640, lato: 8, cose: [insegna(['STRADA APERTA', 'STRASSE OFFEN'], '#1c6b3f'), { tipo: 'sonda', ds: -22, dl: 1.5, stato: -1 }, { tipo: 'sonda', ds: 20, dl: 1.5, stato: -1 }, { tipo: 'macerie', ds: 9, dl: 2.6, lungo: 9, largo: 4.2, blocchi: 46 }], dice: [
    { se: (x) => !!x.detto, va: 'ancora' }, ['p3', 'Aperta. Giorni di chiusura: zero.', { g: 'annuisce', u: 'serio' }], ['bomba', 'E tutta questa neve, qui di fianco?'], ['p3', 'È scesa alle tre di notte. Sei metri più in qua, e prendeva la strada. Non passava nessuno.', { g: 'indica', u: 'preoccupato' }], ['p3', 'Non passava nessuno, Bombardino. Ho controllato. Due volte.', { g: 'nega', u: 'triste', p: 'primo' }], '>fine',
    '#ancora', ['p3', 'Ho messo Rosa a dormire dall’altra parte della casa. Dice che il muro canta anche lì.', { g: 'gratta', u: 'triste' }], ['bomba', 'Otto, siamo ancora in tempo per chiuderla.'], ['p3', 'Lo so. Martedì. Dopo l’ospedale.', { g: 'orologio', u: 'triste', p: 'primo' }] ] },
  { quando: (T) => T.scelte.sbarra === 0 && senzaPali(T), chi: 'p3', pista: STRADA, s: 640, lato: 8, cose: [{ tipo: 'sbarra', ds: 7, dl: 1 }, insegna(['STRADA CHIUSA', 'STRASSE GESPERRT'], '#c9201c'), { tipo: 'macerie', ds: 14, dl: 2.6, lungo: 9, largo: 4.2, blocchi: 46 }], dice: [
    { se: (x) => !!x.detto, va: 'ancora' }, ['p3', 'Hanno spento i pali. La sbarra l’ho abbassata io quella sera stessa, da solo, senza aspettare il foglio.', { g: 'petto', u: 'serio' }], ['bomba', 'Hai fatto bene.'], ['p3', 'Ho fatto tardi. È la prima volta, e ho scelto la volta sbagliata.', { g: 'orologio', u: 'triste', p: 'primo' }], '>fine', '#ancora', ['p3', 'Rosa scende con Luis. Il manuale l’ho dato a lei: lo usa per tenere ferma la porta.', { g: 'spalle', u: 'sornione' }] ] },

  { quando: (T) => T.scelte.video === 1, chi: 'milo', pista: 'Saxner II', s: 760, lato: 13, cose: [{ tipo: 'corda', ds: 1, dl: 1.6, lungo: 22 }, insegna(['PERICOLO VALANGHE', 'LAWINENGEFAHR'], '#e0a21a', '#14181f')], dice: [
    { se: (x) => !!x.detto, va: 'ancora' }, ['milo', 'Nodo doppio. Me l’ha insegnato Samuel. Dice che quello di prima si apriva anche solo a guardarlo.', { g: 'mostra', u: 'serio' }], ['bomba', 'E i video?'], ['milo', 'Quando ho finito di pagare la multa, forse. Adesso monto le corde con il soccorso. Nascondono uno zaino sotto la neve, e io lo devo trovare.', { g: 'spiega', u: 'serio' }], ['bomba', 'E lo trovi?'], ['milo', 'Sempre. In otto minuti. Voglio scendere sotto i cinque.', { g: 'orologio', u: 'serio', p: 'primo' }], '>fine',
    '#ancora', ['milo', 'Quei dodici secondi non li ho pubblicati. Li ho dati a Samuel. Li ha guardati una volta sola.', { g: 'filma', u: 'triste' }], ['bomba', 'E che cosa ha detto?'], ['milo', 'Bella luce.', { g: 'spalle', u: 'triste', p: 'primo' }] ] },
  { quando: (T) => T.scelte.video === 0, chi: 'p2', pista: 'Saxner II', s: 760, lato: 13, cose: [insegna(['SENZA CORDE', 'un film di Milo'], '#5b4fb0', '#ffd23e', { grande: true, ds: 1, dl: 4 }), { tipo: 'cassa', ds: 1.6, dl: 1.4 }, { tipo: 'cassa', ds: 2.6, dl: 1 }], dice: [
    { se: (x) => !!x.detto, va: 'ancora' }, ['p2', 'Ciao, Bomba. Sto portando via la mia roba. Il contratto me l’hanno chiuso. Per la corda, dicono.', { g: 'spalle', u: 'serio' }], ['bomba', 'Mi dispiace.'], ['p2', 'La cosa strana è che io me la ricordo già slegata. Ma il medico dice che non mi devo fidare.', { g: 'gratta', u: 'serio', p: 'primo' }], '>fine',
    '#ancora', ['p2', 'Hai visto il manifesto? Ci sono anch’io, di spalle. Due milioni di persone hanno guardato la mia schiena.', { g: 'indica', u: 'sornione' }], ['bomba', 'E la multa?'], ['p2', 'A rate. Milo si è offerto di pagarne una. Non ho capito perché.', { g: 'nega', u: 'serio', p: 'primo' }] ] },
]

/** Quello che si dice in giro: una voce per ogni scelta fatta. La dicono i passanti, quando ti fermi. */
export const VOCI = [
  { non: ['p1', 'p4'], quando: (s) => s.occhi === 1, dice: 'Hai sentito del maestro Toni? Fa lezione da seduto. A mio cognato ha corretto una curva dandogli le spalle.' },
  { non: ['p1', 'p4'], quando: (s) => s.occhi === 0, dice: 'Il maestro Toni ieri ha salutato la mia ombra. Due volte. Secondo me è solo stanco.' },
  { non: ['p4', 'p5'], quando: (s) => s.gara === 1, dice: 'Sport Volpe ha chiuso. Era antipatico, per carità. Ma adesso per un paio di lacci devo scendere a Vipiteno.' },
  { non: ['p4', 'p5'], quando: (s) => s.gara === 0, dice: 'Domenica avevo messo dieci euro su di te. Non dico niente. Dieci euro.' },
  { non: ['p3'], quando: (s) => s.sbarra === 1, dice: 'La strada è chiusa fino a primavera. Quaranta minuti in più, tutte le mattine. Vorrei sapere chi ha firmato.' },
  { non: ['p3'], quando: (s) => s.sbarra === 0, dice: 'Comoda, la strada sempre aperta. Però stanotte il mio cane ha abbaiato verso il monte fino alle quattro.' },
  { non: ['p2'], quando: (s) => s.video === 1, dice: 'Quel ragazzo dei video adesso monta le corde col soccorso. Stamattina mi ha rimandato indietro. Con gentilezza, eh.' },
  { non: ['p2'], quando: (s) => s.video === 0, dice: 'Hanno mandato via Samuel. Pare che slegasse le corde. A me sembrava uno serio, ma non si sa mai.' },
]
