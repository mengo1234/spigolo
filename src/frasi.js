// Tutto quello che dice la gente in pista. Solo dati. Ogni frase sta sotto il motivo che la fa nascere, e il motivo è sempre qualcosa che chi gioca ha appena visto.
// Chi parla: maestro · padre (chi accompagna i figli) · principiante · sbruffone · anziano (del posto) · turista (tedesco) · bimbo · gente (tutti gli altri).
// Persone vere: frasi brevi, italiano parlato, pochi punti esclamativi. Chi parla non dice mai di sé (o di te) se è uomo o donna: la stessa frase va bene a tutti.
// Quando un motivo ha i gradi (1, 2, 3) conta quante volte quella persona ha già avuto a che fare con te. I bambini non dicono parolacce, e nessuno le dice a loro.

export const FRASI = {
  // ───── Gli sei passato addosso, o quasi
  sfiorato: {
    1: {
      gente: ['Ehi, piano.', 'Passa più largo.', 'C’è tutta la pista, eh.', 'Mi hai fatto prendere un colpo.'],
      principiante: ['Così mi fai cadere.', 'Piano, sto imparando.', 'Oddio. Piano.'],
      padre: ['Ci sono i bambini. Piano.', 'Occhio ai piccoli, per favore.'],
      sbruffone: ['Se vuoi passare, passa. Ma non così.', 'Un metro in più, magari.'],
      anziano: ['La precedenza è di chi sta sotto.', 'Chi arriva da dietro sta attento.'],
      turista: ['Langsam, bitte.', 'Vorsicht!'],
      maestro: ['Ho una classe. Passa largo.', 'Qui sotto ci sono allievi. Rallenta.'],
      bimbo: ['Ehi.'],
    },
    2: {
      gente: ['Ancora tu. Stammi lontano.', 'È già la seconda volta.', 'Ma lo fai apposta?'],
      principiante: ['Di nuovo? Ti prego, passa di là.', 'Ancora? Ma non mi vedi?'],
      padre: ['Te l’ho già detto. Ci sono i bambini.', 'Un’altra volta così e mi arrabbio.'],
      sbruffone: ['Hai un problema con me?', 'Ancora? Guarda che poi ti vengo dietro.'],
      anziano: ['Due volte. Ai miei tempi ti toglievano lo skipass.', 'Allora non hai capito la regola.'],
      turista: ['Schon wieder du? Pass doch auf.', 'Schon wieder. Das gibt’s doch nicht.'],
      maestro: ['Due volte. Lo skipass te lo faccio ritirare.', 'Ti ho già visto prima. Rallenta.'],
      bimbo: ['Ehi.'],
    },
    3: {
      gente: ['Basta, chiamo i carabinieri.', 'Adesso telefono, così la smetti.'],
      principiante: ['Non ce la faccio più. Chiamo qualcuno.'],
      padre: ['Basta. Con i bambini no. Chiamo i carabinieri.'],
      sbruffone: ['Hai rotto le palle. Chiamo i carabinieri.'],
      anziano: ['E tre. Adesso ti faccio prendere io.'],
      turista: ['Jetzt reicht’s. Ich rufe die Polizei.'],
      maestro: ['Tre volte in mezzo agli allievi. Chiamo la pattuglia.'],
      bimbo: ['Ehi.'],
    },
  },
  // ───── L’hai fatto cadere: si rialza e ti guarda
  urtato: {
    1: {
      gente: ['Ma mi hai visto o no?', 'Ero davanti io. Dovevi frenare tu.', 'Potevi farmi male sul serio.', 'Che cavolo fai?'],
      principiante: ['Ero quasi in fondo. Senza cadere.', 'Mi fa male il polso. Grazie tante.'],
      padre: ['E se prendevi mio figlio?', 'Guarda dove vai. Sono qui coi bambini.'],
      sbruffone: ['Complimenti. Impara a frenare.', 'Se non sai fermarti, resta sulla blu.'],
      anziano: ['Chi sta sotto ha la precedenza. Sempre.', 'Con la mia età, una botta così non passa in due giorni.'],
      turista: ['Hast du keine Augen im Kopf?', 'Spinnst du? Ich war vor dir.'],
      maestro: ['Davanti a una classe. Vergognati.'],
      bimbo: ['Mi hai fatto cadere.'],
    },
    2: {
      gente: ['Di nuovo. Ma ce l’hai con me?', 'Due volte nello stesso giorno. Ma sei fuori?', 'Ancora tu. Adesso mi incazzo.'],
      principiante: ['Ancora tu? Lasciami in pace.'],
      padre: ['Ancora tu. Stai lontano da noi.'],
      sbruffone: ['Un’altra volta e ti butto giù io.'],
      anziano: ['Ancora tu. Mi ricordo la giacca, sai.'],
      turista: ['Schon wieder du! Das war Absicht.'],
      maestro: ['Sei un pericolo. Ti segnalo alla biglietteria.'],
      bimbo: ['Mi hai fatto cadere.'],
    },
    3: {
      gente: ['Basta. Chiamo i carabinieri.', 'Adesso la denuncia te la fai tutta.'],
      principiante: ['Io chiamo i carabinieri.'],
      padre: ['Adesso basta. Chiamo i carabinieri.'],
      sbruffone: ['No, stavolta la paghi. Carabinieri.'],
      anziano: ['Tre volte. Ora ci pensa il maresciallo.'],
      turista: ['Jetzt reicht’s. Polizei.'],
      maestro: ['Pattuglia sulla pista, subito.'],
      bimbo: ['Mi hai fatto cadere.'],
    },
  },
  // ───── Sei tu a terra e qualcuno si è fermato
  tuATerra: { gente: ['Tutto a posto?', 'Riesci ad alzarti?', 'Fai con calma. Guardo io dietro.', 'Ti fa male qualcosa?'], anziano: ['Non alzarti di colpo. Prima muovi le gambe.', 'Piano. Senti se il ginocchio tiene.'], sbruffone: ['Bella botta. Ti alzi?'], turista: ['Alles gut? Tutto bene?'], maestro: ['Sci di traverso, poi ti tiri su.'], padre: ['Tutto bene? Serve una mano?'], principiante: ['Oddio. Tutto bene?'] },
  tuInPiedi: { gente: ['Bene. Riparti piano.', 'Meno male. Buona discesa.', 'Prendi fiato, prima.'], anziano: ['Ecco. Adesso due curve larghe, senza fretta.'], sbruffone: ['Dai, la prossima va meglio.'], turista: ['Super. Schönen Tag noch.'] },
  /** Lo rivedi dopo: con lui ti eri comportato bene, o male. */
  riconosce: {
    1: { gente: ['Ah, sei tu. Un po’ più piano, adesso?', 'La giacca me la ricordo. Occhio.'], sbruffone: ['Guarda chi c’è. Hai imparato a frenare?'], anziano: ['Ti tengo d’occhio, eh.'], padre: ['State vicini a me. Arriva quello di prima.'], turista: ['Ah. Du schon wieder.'], maestro: ['Fate passare. Quello va forte.'] },
    2: { gente: ['Stammi lontano, hai capito?', 'Con te ho già dato.'], principiante: ['Tu passa di là, per favore.'], sbruffone: ['Prova ad avvicinarti ancora.'], anziano: ['Tu, alla larga da me.'], padre: ['Stai lontano dai bambini.'], turista: ['Bleib weg von mir.'], maestro: ['Tieniti lontano dalla classe.'] },
    3: { gente: ['I carabinieri li ho già chiamati.', 'Vai via. Ti stanno già cercando.'], turista: ['Die Polizei kommt schon.'] },
  },
  // ───── Cade un altro
  altroATerra: { carabiniere: ['Come sta? Ha battuto la testa?', 'Stia giù un momento. Dove le fa male?'], gente: ['Tutto bene?', 'Ti fa male qualcosa?', 'Serve una mano?'], turista: ['Alles gut?'], anziano: ['Resta giù un attimo. Come va?'] },
  altroRisponde: { gente: ['Sì, sì. Dammi un minuto.', 'Tutto intero, grazie.', 'Ho solo preso una punta.', 'Sì. Più che altro la figuraccia.'], turista: ['Ja, ja. Alles gut.'], bimbo: ['Sì. Ho la neve nei guanti.'], principiante: ['Credo di sì. Come mi rialzo?'] },
  /** Cade per conto suo, davanti a te. */
  caduto: { gente: ['Tutto a posto. Ho preso una punta.', 'Lì sotto è ghiaccio.', 'Niente di rotto.'], principiante: ['Non girava più.', 'Mi si sono incrociati gli sci.', 'Basta, la prossima la faccio a piedi.'], sbruffone: ['Troppo peso indietro.', 'Ecco. Davanti a tutti.'], turista: ['Nix passiert.'], anziano: ['Con le lamine nuove non mi trovo.'], bimbo: ['Mi si è girato lo sci.', 'Ho la neve nel collo.'] },
  cadutoLamina: { gente: ['Ho preso una lamina.', 'Mi si è incastrato lo spigolo.'], principiante: ['Lo sci è andato per conto suo.'], turista: ['Verkantet. Alles gut.'], bimbo: ['Mi si è girato lo sci.'] },
  cadutoGhiaccio: { gente: ['Qui è ghiaccio vivo.', 'Occhio, sotto la neve è duro.'], principiante: ['Scivola tutto, qui.'], turista: ['Eisplatte. Vorsicht.'], anziano: ['Lastra di ghiaccio. Non l’ho vista.'], bimbo: ['Si scivola.'] },
  cadutoIndietro: { gente: ['Ero seduto. Colpa mia.', 'Andavo troppo forte.'], sbruffone: ['Troppo peso indietro.'], principiante: ['Non riuscivo più a frenare.'], turista: ['Zu schnell gewesen.'] },
  // ───── Uno a terra, chi lo aiuta, chi viene col toboga
  chiedeMano: { gente: ['Mi dai una mano ad alzarmi?', 'Da solo non mi tiro su. Mi aiuti?'], turista: ['Kannst du mir helfen? Una mano?'], anziano: ['Dammi la mano, per favore.'], principiante: ['Non so come ci si rialza.'] },
  chiedeMale: { gente: ['Il ginocchio. Non riesco ad appoggiarlo.', 'Mi sa che da solo non scendo.'], turista: ['Das Knie. Non riesco.'] },
  grazieMano: { gente: ['Grazie. Adesso ci sto in piedi.', 'Grazie, davvero. Buona discesa.'], turista: ['Danke dir. Sehr nett.'], principiante: ['Grazie. Scendo pianissimo.'] },
  grazieAltro: { gente: ['Ecco. Grazie.', 'Va già meglio. Grazie.'], turista: ['Danke. Geht schon.'] },
  grazieMale: { gente: ['Grazie che ti sei fermato.'], turista: ['Danke fürs Anhalten.'] },
  chiamaSoccorso: { gente: ['Soccorso piste? Una persona a terra, il ginocchio.', 'Servirebbe il toboga. Siamo a bordo pista.'], turista: ['Pistenrettung? Knieverletzung, am Pistenrand.'], carabiniere: ['Centrale, serve il toboga. Un ginocchio.'] },
  soccorsoArriva: { soccorso: ['Eccoci. Dove le fa male?', 'Buongiorno. Non si muova, facciamo noi.'] },
  soccorsoSpiega: { gente: ['È il ginocchio destro. Non lo appoggia.', 'È giù da dieci minuti. Non ha battuto la testa.'], turista: ['Das rechte Knie.'], carabiniere: ['Ginocchio. La testa non l’ha battuta.'] },
  soccorsoVia: { soccorso: ['Scendiamo piano. Se fa male me lo dica.', 'Tutto chiuso. Si va.'] },
  passaPiano: { gente: ['Piano! C’è uno a terra!', 'Passa largo! È a terra!'], turista: ['Langsam! Hier liegt jemand!'], carabiniere: ['Rallentare! Persona a terra!'] },
  // ───── I carabinieri di ronda
  pattugliaPiano: { carabiniere: ['Più piano. C’è gente sotto.', 'Moderi la velocità, grazie.', 'Qui si scende piano.'] },
  pattugliaFermo: { carabiniere: ['Lei, si fermi.', 'Fermo lì.'] },
  // ───── Si passa, si supera
  passoDestra: { gente: ['A destra.', 'Passo a destra.'], turista: ['Rechts, bitte.'] }, passoSinistra: { gente: ['A sinistra.', 'Passo a sinistra.'], turista: ['Links, bitte.'] },
  /** Chi ama le gare: l’hai superato, e poi ti ha ripreso. */
  superato: { sbruffone: ['Ah, è così? Ci vediamo in fondo.', 'Però. Vediamo se tieni.'] }, ripassa: { sbruffone: ['Ti aspetto in fondo.', 'Bella tirata.'] },
  /** Ti fermi vicino a chi è fermo: perché sta lì. */
  seduto: { turista: ['Ich warte auf die anderen.'], gente: ['Aspetto gli altri.', 'Due minuti. Ho le caviglie a pezzi.', 'Mi alzo quando non passa nessuno.'], principiante: ['Aspetto che mi tornino le gambe.', 'Vista da qui è più ripida.'] },
  riposa: { gente: ['Prendo fiato e riparto.', 'Mi bruciano le cosce.', 'Ieri ho sciato troppo. Oggi si paga.'], anziano: ['Una volta la facevo senza fermarmi.'], principiante: ['È lunga, questa pista.'], turista: ['Kurze Pause. Le gambe.'] },
  allaccia: { turista: ['Der Schuh drückt.'], gente: ['Lo scarpone destro mi stringe.', 'Mi si è aperto un gancio.', 'Noleggiati stamattina. Un numero in meno.'] },
  guarda: { turista: ['Ich warte auf jemanden.'], gente: ['Aspetto un amico. È rimasto su.', 'Guardo da che parte c’è meno gente.', 'Vai pure, io aspetto qui.'], anziano: ['Con questa luce si vede fino al Giovo.'] },
  // ───── In compagnia
  eccoti: { gente: ['Eccoti. Tutto bene?', 'Ti stavamo aspettando.', 'Sei indietro di tre curve.'], turista: ['Da bist du ja.', 'Alles gut?'], padre: ['Eccoti. Stai più vicino, dai.'] },
  aspettiamo: { gente: ['Lo vedi?', 'Era dietro di me fino al muro.', 'Aspettiamolo qui.', 'Sarà caduto un’altra volta.'], turista: ['Siehst du ihn?', 'Warten wir hier.'], padre: ['Ne manca uno. Aspettiamo.', 'Fermi qui, che arriva.'], bimbo: ['Quando arriva?'] },
  siamoQui: { gente: ['Siamo qui!', 'Di qua, a bordo pista!'], turista: ['Hier sind wir!'], padre: ['Qui, vieni qui!'], bimbo: ['Siamo qua!'] },
  attento: { gente: ['Occhio!', 'Attento!', 'Oh, oh!'], turista: ['Achtung!', 'Vorsicht!'], principiante: ['Non riesco a fermarmi!'], anziano: ['Permesso!'] },
  scampata: { gente: ['Ci è mancato poco!', 'Ehi, piano!'], turista: ['Das war knapp!'], anziano: ['Ma guarda questo.'], principiante: ['Mamma mia.'] },
  male: { gente: ['Ma ti sembra?', 'Ehi! E guardare?'], turista: ['Hey! Spinnst du?'], anziano: ['Ma dove ha gli occhi?'], sbruffone: ['Oh! Ma ci sei?'], principiante: ['Ahia. Ma che fai?'] },
  tuttoBene: { gente: ['Oddio. Tutto bene?', 'Ti sei fatto male?', 'Non ti ho visto. Come stai?'], turista: ['Alles in Ordnung?', 'Tut dir was weh?'], anziano: ['Si è fatto male?'] },
  scusa: { gente: ['Scusa. Colpa mia, non guardavo.', 'Scusa, davvero.', 'Mi è scappato lo sci. Scusa.'], turista: ['Entschuldigung, mein Fehler.'], anziano: ['Chiedo scusa, non l’ho vista.'], principiante: ['Scusi, non riuscivo a fermarmi.'], sbruffone: ['Ok, colpa mia. Scusa.'] },
  scusaAccetta: { gente: ['Va bene, dai. Niente di rotto.', 'Capita. Però occhio.', 'Tranquillo, sono intero.'], turista: ['Schon gut.', 'Nix passiert.'], anziano: ['Lasci stare. Vada piano, però.'], sbruffone: ['Figurati. Ho visto di peggio.'] },
  liteApre: { gente: ['Chi viene da sopra deve guardare!', 'Ma dove guardi?', 'Mi sei venuto addosso da dietro!'], turista: ['Von hinten! Schau doch!', 'Kannst du nicht bremsen?'], anziano: ['La precedenza è di chi sta sotto!', 'Le regole le ha lette, sì o no?'], sbruffone: ['Ma hai presente cos’è una curva?', 'Se non sai frenare, vai sulla blu!'], principiante: ['Io stavo andando piano!'] },
  liteRisponde: { gente: ['Hai girato di colpo!', 'E tu non occupare tutta la pista!', 'Mi hai tagliato la strada!'], turista: ['Du bist einfach rüber!'], anziano: ['È lei che si è infilato!', 'Scio qui da quarant’anni, io.'], sbruffone: ['Eri fermo in mezzo, praticamente.', 'Io la linea ce l’avevo.'], principiante: ['Non l’ho fatto apposta!'] },
  liteInsiste: { gente: ['Ma quale curva!', 'Sì, adesso è colpa mia.', 'La pista è di tutti, sai?'], turista: ['So ein Blödsinn!'], anziano: ['Roba da matti.', 'Una volta si salutava, almeno.'], sbruffone: ['Ma impara a sciare, va’.'], principiante: ['Mi hai fatto prendere uno spavento!'] },
  liteChiude: { gente: ['Lascia perdere, va’.', 'Vabbè. Buona giornata.'], turista: ['Vergiss es.'], anziano: ['Andiamo, che è meglio.'], sbruffone: ['Ciao, eh.'], principiante: ['Basta, io vado.'] },
  spettatore: { gente: ['Oh, che botta.', 'Si calmeranno.', 'Ne ho visti tre così, oggi.'], turista: ['Oje, oje.'], anziano: ['Tutti col pepe addosso.'], padre: ['Non guardate, ragazzi.'] },
  scusaRitardo: { gente: ['Sì. Sopra è ghiacciato, andavo piano.', 'Mi si era slacciato lo scarpone.', 'Voi correte, io guardo il panorama.'], turista: ['Ja. Oben war es eisig.', 'Der Schuh war offen.'], bimbo: ['Ho fatto due cadute.', 'Andavi troppo forte.'] },
  arrivi: { gente: ['Ci sei?', 'Tutto bene lì dietro?', 'Troppo forte?'], turista: ['Kommst du?', 'Geht’s?'], padre: ['State vicini.', 'Ci siete tutti?'] },
  partiamo: { gente: ['Andiamo?', 'Io vado. Ci vediamo sotto.', 'Pronti? Si scende.'], turista: ['Gehen wir?', 'Ich fahre vor.'], padre: ['Andiamo. Dietro di me, uno alla volta.', 'Pronti? Piano, eh.'] },
  filmo: { gente: ['Vai, ti riprendo da qui.', 'Passa vicino, che ti filmo.'], turista: ['Fahr los, ich filme.'] },
  // ───── La scuola di sci
  scuolaPiano: { maestro: ['Piano! C’è una classe!', 'Rallenta, qui stanno imparando!', 'Passa dall’altra parte, grazie!', 'Occhio alla fila!'] },
  lezioneBimbi: { maestro: ['Punte vicine, code larghe.', 'Guardate me, non gli sci.', 'Mani avanti, come sul manubrio.', 'Piano in curva. Così.'] },
  lezioneGrandi: { maestro: ['Peso sullo sci esterno.', 'Busto verso valle, girano le gambe.', 'Guardate due curve più avanti.', 'Prima il bastone, poi la curva.'] },
  spiegaBimbi: { maestro: ['Per frenare spingete i talloni in fuori. Tutti insieme.', 'Adesso facciamo quattro curve. Restate in fila.', 'Se avete paura, puntate verso il bordo e vi fermate.'] },
  spiegaGrandi: { maestro: ['State tutti indietro. Cercate la lingua dello scarpone.', 'La curva si chiude. Se la lasciate aperta, prendete velocità.', 'Qui sotto spiana. Provate a lasciar correre.'] },
  aspettaBimbi: { maestro: ['Fermi, ne manca uno. Aspettiamo.', 'Con calma, ti aspettiamo qui.'] }, aspettaGrandi: { maestro: ['Fermi un attimo. Ne manca uno.', 'Con calma. Siamo qui sotto.'] },
  corregge: { maestro: ['Avevi il peso indietro. Schiena avanti e tiene.', 'Hai guardato le punte. Guarda dove vuoi andare.', 'Hai messo il peso dentro. Riprova sull’altro sci.'] },
  allievoCade: { bimbo: ['Maestro, aspetta!', 'Mi si sono incrociati gli sci.'], gente: ['Scusate, arrivo.', 'Ho perso l’esterno.'] },
  allievoRisponde: { bimbo: ['Va bene.', 'Così?', 'Ho le gambe stanche.'], gente: ['Ok, riprovo.', 'Adesso ho capito.', 'E se prendo velocità?'] },
  // ───── La valanga: chi la vede avverte, una volta. Gli altri scappano e basta
  valanga: { gente: ['Valanga! Giù!', 'Via, viene giù tutto!'], maestro: ['Tutti al bordo! Subito!'], turista: ['Lawine! Weg hier!'], bimbo: ['Maestro!'] },
}

/**
 * Domande e risposte fra due che si conoscono: si capiscono anche passando. [quando, domanda, risposta, chiusa facoltativa].
 * c = { ora, meteo, rifugio (ce n’è uno vicino), impianto, coda, nera, forte (sei appena passato a tutta), botta (ti hanno visto cadere), spari, crocchio (quanti sono) }
 */
const mattina = (c) => c.ora < 11.5, pranzo = (c) => c.ora >= 11 && c.ora < 14, tardi = (c) => c.ora >= 14.5 && c.ora < 18.5, sempre = () => true, buio = (c) => c.ora >= 17 || c.ora < 7.5, nevica = (c) => c.meteo === 'nevicata' || c.meteo === 'bufera', sole = (c) => c.meteo === 'sereno' && c.ora > 8 && c.ora < 16
/** Queste vengono prima di tutte: parlano di quello che è appena successo. */
export const NOTIZIE = [
  [(c) => c.spari, 'Erano spari?', 'Sì. Io scendo e basta.'], [(c) => c.spari, 'Hai sentito anche tu?', 'Sì. Via di qui, dai.'],
  [(c) => c.forte, 'Hai visto a quanto andava?', 'Prima o poi prende qualcuno.'], [(c) => c.forte, 'Ma chi è quello?', 'Non lo so. Sta’ sul bordo.'],
  [(c) => c.botta, 'Hai visto che botta?', 'Sì. Però si muove.'], [(c) => c.botta, 'Andiamo a vedere?', 'Aspetta. Si sta rialzando.'],
]
/** Quello che si dice proprio in quel punto della pista. a = amici, c = coppia, f = famiglia. */
export const POSTI = {
  incrocio: [
    ['ac', 'Destra o sinistra?', 'Sinistra. A destra si finisce in fila.'], ['a', 'Marco dov’è?', 'Ha preso l’altra. Sempre così.', 'Gli scrivo.'], ['a', 'Ci siamo tutti?', 'Ne manca uno.', 'Aspettiamo due minuti.'], ['c', 'Eravamo già passati di qui?', 'Stamattina. Dall’altra parte.'],
    ['f', 'All’incrocio ci si ferma. Sempre.', 'Lo so. Mi sono fermato.'], ['ac', 'Quale porta alla seggiovia?', 'Tutte e due. Questa è più larga.'], ['f', 'Da che parte si va?', 'Dietro a me. Non superarmi.'],
  ],
  muro: [
    ['a', 'Da qui sembra più ripido.', 'È uguale a ieri.', 'Ieri sono caduto.'], ['a', 'Vai prima tu?', 'No, no. Prego.'], ['a', 'Chi arriva ultimo paga.', 'Allora parto adesso.'], ['c', 'Non c’è un’altra strada?', 'C’è. Ma allunga di mezz’ora.'], ['c', 'Lo faccio a pezzi, va bene?', 'Va bene. Ti aspetto sotto.'],
    ['f', 'Curve larghe. Come dal maestro.', 'E se prendo velocità?', 'Giri verso monte e ti fermi.'], ['ac', 'È tutto gobbe.', 'Sta’ sul lato. Lì è più liscio.'],
  ],
  fondo: [
    ['a', 'Mi bruciano le gambe.', 'Siamo a metà.'], ['a', 'Hai visto che volo ha fatto?', 'Lo sci è arrivato prima di lui.'], ['c', 'Ce l’hai fatta.', 'Non guardavo giù.'], ['c', 'Tutto bene?', 'Sì. Un minuto e riparto.'], ['f', 'Bravo. Senza cadere.', 'Una volta sola.', 'Quella non vale.'], ['ac', 'Rifacciamo?', 'Prima respiro.'],
  ],
  arrivo: [
    ['ac', 'Che freddo, lassù.', 'Al sole si sta meglio.'], ['a', 'Da dove cominciamo?', 'Dalla rossa. Poi si vede.'], ['c', 'Facciamo una foto?', 'Dopo. Ho il casco storto.'], ['f', 'Guanti. Occhiali. Casco.', 'Ce li ho tutti.', 'Lo skipass?'], ['ac', 'Aspetta, allaccio gli scarponi.', 'Fai con calma.'],
  ],
  rifugio: [
    ['ac', 'C’è un tavolo libero?', 'Dentro no. Fuori due.'], ['a', 'Un bombardino e riparto.', 'L’hai detto anche prima.'], ['f', 'Posso avere la cioccolata?', 'Dopo la prossima discesa.'], ['c', 'Entriamo cinque minuti?', 'Cinque dei tuoi o dei miei?'],
  ],
}
export const SCAMBI = {
  pattuglia: [
    [mattina, 'Fondo?', 'Duro in alto. Sotto tiene.'], [pranzo, 'Dopo passiamo dal rifugio?', 'Sì. Facciamo due parole con il gestore.'], [tardi, 'Ultimo giro e poi scendiamo.', 'Sì. Prima controlliamo il bordo.'], [nevica, 'Si vede poco.', 'Stiamo sul lato dei pali.'], [(c) => c.nera, 'Qui ieri tre cadute.', 'Restiamo un attimo.'],
    [sempre, 'Tutto tranquillo.', 'Per ora.'], [sempre, 'Qui prendono tutti velocità.', 'Restiamo in vista. Rallentano da soli.'], [sempre, 'Hai chiuso lo scarpone?', 'Da stamattina. Non sento più il piede.'],
  ],
  amici: [
    [mattina, 'Com’è sotto?', 'Duro. Però tiene.'], [mattina, 'A che ora siete arrivati?', 'Alle nove. C’eravamo solo noi.'], [pranzo, 'Quando si mangia?', 'Dopo questa. Al rifugio c’è già gente.'], [pranzo, 'Ultima e poi pausa?', 'Ultima. Ho una fame.'],
    [tardi, 'Ne facciamo un’altra?', 'Una. Poi ho le gambe finite.'], [tardi, 'A che ora chiudono?', 'Alle quattro e mezza. Ce la facciamo.'], [tardi, 'Sotto com’è?', 'Molle. Tieni gli sci vicini.'], [nevica, 'Si vede poco.', 'Stai vicino ai pali.'], [nevica, 'Quanta ne mette?', 'Dicono venti centimetri. Domani si scia bene.'],
    [buio, 'Hai la frontale?', 'Nello zaino. Aspetta che la prendo.'], [(c) => c.nera, 'È la nera, questa?', 'Sì. Prima il ripido, poi si allarga.'], [(c) => c.nera, 'L’hai già fatta?', 'No. Però a piedi è peggio.'], [(c) => c.rifugio, 'Ci fermiamo qui?', 'Sì, se c’è posto fuori.'], [(c) => c.rifugio, 'Chi paga?', 'Io ho pagato ieri.', 'Era lunedì.'], [(c) => c.coda, 'C’è coda?', 'Due minuti. Scorre.'], [(c) => c.impianto && !c.coda, 'C’è coda?', 'No, si sale subito.'],
    [sempre, 'Da che parte passi?', 'A sinistra. C’è meno gente.'], [sempre, 'Ti fa ancora male il ginocchio?', 'Un po’. In piano non lo sento.'], [sempre, 'Sono nuovi, gli sci?', 'Noleggiati. Quasi quasi li compro.'], [sempre, 'Hai sentito gli altri?', 'Sono già giù. Ci aspettano in fondo.'], [sempre, 'Prima vai tu?', 'Vado io, ma non ridere.'], [sole, 'Hai messo la crema?', 'Stamattina.', 'Rimettila. Hai il naso rosso.'],
  ],
  coppia: [
    [mattina, 'Hai dormito?', 'Poco. Il letto dell’albergo è di marmo.'], [pranzo, 'Hai fame?', 'Sì. Ma prima arriviamo in fondo.'], [tardi, 'A che ora è il pullman?', 'Alle cinque. C’è tempo.'], [nevica, 'Hai freddo?', 'Le mani. Dammi un attimo i tuoi guanti.'], [(c) => c.rifugio, 'Una cioccolata?', 'Una in due. Io poi scio male.'], [(c) => c.nera, 'Dovevamo girare prima.', 'Lo so. Scendiamo piano, di traverso.'],
    [sempre, 'Vado troppo forte?', 'Un po’. Aspettami alla prossima.'], [sempre, 'Ti fanno male i piedi?', 'Il destro. Lo scarpone è nuovo.'], [sempre, 'Facciamo la rossa, dopo?', 'Domani. Oggi mi piace questa.'], [sempre, 'Hai chiuso la macchina?', 'Sì. Me l’hai chiesto stamattina.'], [sole, 'Ti faccio una foto?', 'Aspetta. Mi tolgo il casco.', 'No, resta così.'],
  ],
  famiglia: [ // chiede il grande, risponde il piccolo; poi chiude il grande
    [nevica, 'Avete freddo?', 'Io le mani.', 'Muovi le dita. Poi ci scaldiamo dentro.'], [pranzo, 'Avete fame?', 'Sì!', 'Allora fino al rifugio, e si mangia.'], [tardi, 'Siete stanchi?', 'Un po’.', 'Questa e basta. Bravi.'], [(c) => c.rifugio, 'Chi ha sete?', 'Io.', 'Ci fermiamo. Prima gli sci in ordine.'],
    [sempre, 'Come si frena?', 'A spazzaneve.', 'Giusto. Talloni in fuori.'], [sempre, 'State dietro di me, va bene?', 'Sì. Però non correre.'], [sempre, 'Chi sta sotto passa per primo. Perché?', 'Perché non ci vede.', 'Esatto.'], [sempre, 'Tutto bene lì dietro?', 'Ho preso un sasso.', 'Fa’ vedere lo sci.'],
  ],
  tedeschi: [ [pranzo, 'Hast du Hunger?', 'Ja. Eine noch, dann essen wir.'], [tardi, 'Noch eine Abfahrt?', 'Die letzte. Meine Beine sind müde.'], [nevica, 'Siehst du was?', 'Kaum. Bleib bei den Stangen.'], [sempre, 'Links oder rechts?', 'Links. Da ist weniger los.'], [sempre, 'Alles gut bei dir?', 'Ja. Kurze Pause, dann weiter.'], [mattina, 'Wie ist der Schnee?', 'Hart. Aber griffig.'] ],
}

// ───── Chi va a piedi al rifugio (gente-sentieri.js). Stesse regole: chi parla decide le parole.
Object.assign(FRASI, {
  sentieroSaluto: { gente: ['Salve.', 'Buongiorno.', 'Buona salita.', 'Buona passeggiata.'], anziano: ['Griaß enk.', 'Buongiorno a voi.', 'Buondì.'], turista: ['Grüß Gott.', 'Servus.'], padre: ['Salve. Dite buongiorno.', 'Buongiorno.'], bimbo: ['Ciao.', 'Buongiorno.'] },
  sentieroSalutaTe: { gente: ['Buona sciata.', 'Bella neve, oggi?', 'Ciao.'], anziano: ['Vai piano, che è lunga.', 'Bella giornata, eh.'], turista: ['Schöne Abfahrt.', 'Servus.'], padre: ['Buona sciata.', 'Ciao. Com’è, sopra?'], bimbo: ['Ciao!'] },
  sentieroManca: { gente: ['Scusi, manca tanto al rifugio?', 'Quanto c’è ancora, per il rifugio?', 'È ancora lunga?'], anziano: ['Senta, quanto manca?', 'Siamo vicini, sì?'], turista: ['Ist es noch weit?', 'Wie weit ist es noch?'], padre: ['Manca molto? Chiedo per le gambe corte.', 'Quanto c’è ancora, coi bambini?'] },
  sentieroMancaPoco: { gente: ['Due minuti. Si sente già l’odore.', 'È lì dietro.', 'Ancora una curva e ci siete.'], anziano: ['Lo vede il tetto? È quello.', 'Due minuti, coi suoi passi.'], turista: ['Zwei Minuten.', 'Gleich da oben.'], padre: ['Ci siete quasi.', 'Due minuti.'] },
  sentieroMancaMedio: { gente: ['Cinque minuti, con calma.', 'Siete oltre metà.', 'Cinque minuti, dieci se vi fermate.'], anziano: ['Cinque minuti. Il pezzo brutto è fatto.', 'Poca roba, ormai.'], turista: ['Fünf Minuten.', 'Nicht mehr weit.'], padre: ['Cinque minuti. I miei ce l’hanno fatta.', 'Siete a metà.'] },
  sentieroMancaTanto: { gente: ['Dieci minuti buoni.', 'Un po’ sale. Ma ne vale la pena.', 'Dieci minuti. Poi c’è lo strudel.'], anziano: ['Dieci minuti, a passo mio.', 'Eh, appena cominciata.'], turista: ['Zehn Minuten. Geht schon.', 'Es lohnt sich.'], padre: ['Dieci minuti, senza fretta.', 'Un quarto d’ora coi piccoli.'] },
  sentieroGrazie: { gente: ['Grazie.', 'Ah, bene. Grazie.', 'Grazie mille.'], anziano: ['Grazie, eh.', 'Bene, bene.'], turista: ['Danke.', 'Danke schön.'], padre: ['Grazie. Sentito? Forza.', 'Grazie.'] },
  sentieroPrego: { gente: ['Passate, passate.', 'Prego, chi sale va avanti.', 'Venite pure su.'], anziano: ['Prego. Chi sale ha la precedenza.', 'Venga, venga.'], turista: ['Bitte.', 'Bitte schön.'], padre: ['Fermi un attimo, lasciamo passare.', 'Prego.'] },
  sentieroBrontola: { gente: ['Ma qui si cammina!', 'Più largo, no?', 'Complimenti. E se cadevo?', 'La pista è di là.'], anziano: ['Piano, benedetta gente.', 'Un metro di neve non bastava?', 'Ai miei tempi si salutava.'], turista: ['He! Langsam!', 'Pass doch auf!'], padre: ['Ehi, ci sono i bambini.', 'Piano, qui si va a piedi.'] },
  sentieroFiato: { gente: ['Un attimo solo.', 'Aspettate. Fiato.', 'Faccio finta di guardare il panorama.'], anziano: ['Fermiamoci un momento.', 'Le gambe vanno. È il fiato.'], turista: ['Kurze Pause.', 'Moment, bitte.'], padre: ['Sosta. Chi è stanco? Io.', 'Un minuto e ripartiamo.'], bimbo: ['Quanto manca?', 'Mi fanno male i piedi.'] },
  sentieroAspetta: { gente: ['Con calma, vi aspetto.', 'Ci siete?', 'Dai, che è quasi piano.'], anziano: ['Ti aspetto qui.', 'Con comodo.'], turista: ['Kommt ihr?', 'Ich warte.'], padre: ['Aspettiamoci.', 'Non allontanatevi.'], bimbo: ['Siete lenti.', 'Dai!'] },
  sentieroFoto: { gente: ['Stringetevi. Ancora. Ecco.', 'Fermi così.', 'Un’altra, che uno ha chiuso gli occhi.'], anziano: ['Dove si schiaccia?', 'Guardate qui. Credo.'], turista: ['Alle hersehen. Cheese.', 'Noch eins.'], padre: ['Guardate me, non la neve.', 'Dite formaggio.'] },
  sentieroPanorama: { gente: ['Guarda laggiù.', 'Da qui si vede tutta la valle.', 'Quella deve essere la strada del passo.'], anziano: ['Lassù c’era la neve fino a giugno.', 'Quello è il Giovo.'], turista: ['Schau mal, da unten.', 'Herrlich.'], padre: ['Vedete la macchina? È quel puntino.', 'Guardate che giù.'], bimbo: ['Le macchine sembrano finte.'] },
  sentieroArrivo: { gente: ['Eccoci.', 'Finalmente. Mi siedo.', 'Arrivati. Chi offre?'], anziano: ['Anche stavolta ci siamo arrivati.', 'Ecco. Adesso un tè.'], turista: ['Endlich.', 'Geschafft.'], padre: ['Eccoci. Bravi tutti.', 'Su la testa, siamo arrivati.'], bimbo: ['Ho vinto!', 'Ho fame.'] },
  sentieroMenu: { gente: ['Canederli in brodo. Deciso.', 'Lo strudel c’è.', 'Io prendo la zuppa.'], anziano: ['Senza occhiali leggo solo i prezzi.', 'Una volta costava la metà.'], turista: ['Kaiserschmarrn für mich.', 'Zweimal Suppe.'], padre: ['Uno di voi divide con me.', 'Patatine no. Va bene, patatine.'], bimbo: ['Le patatine.', 'Cioccolata!'] },
  sentieroAttento: { gente: ['Aspetta, scende qualcuno.', 'Guarda in su, prima.'], anziano: ['Prima si guarda a monte.', 'Questi arrivano forte.'], turista: ['Warte, da kommt einer.', 'Erst nach oben schauen.'], padre: ['Fermi. Prima guardiamo su.', 'Tutti insieme, quando dico io.'], bimbo: ['Adesso?'] },
  sentieroVia: { gente: ['Andiamo.', 'Adesso. Via.'], anziano: ['Libero. Andiamo.'], turista: ['Jetzt.', 'Los.'], padre: ['Adesso, svelti.', 'Via, tutti insieme.'] },
  sentieroRitorno: { gente: ['In discesa almeno si parla.', 'Andiamo, prima che geli.', 'Giù è un’altra cosa.'], anziano: ['Piano, che in giù si scivola.', 'Scendere è peggio, per le ginocchia.'], turista: ['Also, runter.', 'Gehen wir.'], padre: ['Guanti. Tutti.', 'In fila, si scende.'], bimbo: ['Di già?'] },
})
/** Due che camminano, o stanno in terrazza, e parlano: [chi, domanda, risposta]. a amici, c coppia, n anziani, f famiglia (chiede il grande, risponde il piccolo). */
export const CHIACCHIERE = {
  salita: [
    ['a', 'Ma non si poteva salire in cabinovia?', 'Sì. Però poi lo strudel non te lo sei guadagnato.'], ['a', 'Quanti metri abbiamo fatto?', 'L’orologio dice trecento. Per me mille.'], ['a', 'Hai preso l’acqua?', 'L’avevi tu.'],
    ['c', 'Vado troppo forte?', 'No. Cioè, sì.'], ['c', 'Senti che silenzio.', 'A parte me che ansimo.'], ['c', 'Ti stringono gli scarponi?', 'Solo il sinistro. Passa.'],
    ['n', 'L’anno scorso eravamo già su.', 'L’anno scorso c’era meno neve.'], ['n', 'Il ginocchio?', 'Lo sento. Quindi c’è.'], ['f', 'Chi vede per primo il rifugio?', 'Io! No, è una roccia.'], ['f', 'Avete caldo?', 'Io ho le mani fredde e la testa calda.'],
  ],
  discesa: [
    ['a', 'Domani si scia?', 'Domani dormo.'], ['a', 'Quanto hai lasciato di mancia?', 'Il resto. Tutto.'], ['c', 'Era meglio la zuppa o lo strudel?', 'Lo strudel. Ma lo dico piano.'], ['c', 'Occhio, qui è ghiacciato.', 'Visto. Dammi il braccio.'],
    ['n', 'Con i bastoncini era un’altra cosa.', 'Sono in macchina. Come sempre.'], ['f', 'Vi è piaciuto?', 'La cioccolata sì.'],
  ],
  rifugio: [
    ['a', 'Al sole si sta in maglietta.', 'Tu. Io tengo la giacca.'], ['a', 'Restiamo o si scende?', 'Ancora dieci minuti.'], ['c', 'Fame?', 'Tantissima. Ordina tu.'], ['c', 'Senti che aria.', 'E che profumo di burro.'], ['n', 'Hai messo la crema?', 'A dicembre?'], ['n', 'Ci sediamo?', 'Se mi siedo non mi alzo più.'], ['f', 'Avete i guanti asciutti?', 'Uno sì.'],
  ],
}
