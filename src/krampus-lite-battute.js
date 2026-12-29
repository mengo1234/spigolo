// Quello che dicono i Krampus quando la lite si fa seria. Uno per uno, ognuno col suo modo. Ploff non parla: suona.
// avverte: gli hai dato il primo colpo · sparo: hai sparato nel villaggio · arma: prende la sua · chiama: suona il corno · arriva: è un rinforzo · aiuta: tira su un amico
// accetta: resa o pace · rifiuta: niente pace · resa: si arrendono loro · confine: sei scappato · freddo: torni e il villaggio non ha dimenticato
export const TONO_LITE = { avverte: ['seccato', 'normale'], sparo: ['arrabbiato', 'grido'], arma: ['arrabbiato', 'alta'], chiama: ['arrabbiato', 'grido'], arriva: ['arrabbiato', 'grido'], aiuta: ['preoccupato', 'alta'], accetta: ['serio', 'normale'], resa: ['stupito', 'alta'], confine: ['seccato', 'grido'], freddo: ['seccato', 'normale'] }
export const FRASI_LITE = {
  murl: {
    avverte: ['Questa la conto come una. Alla seconda smetto di contare.'], sparo: ['Un colpo di fucile, a casa mia! Fuori tutti, e fuori anche il mio!'], arma: ['Adesso la campana suona, e il batacchio sei tu.'], chiama: ['Basta così! Qui ci vuole la famiglia!'],
    arriva: ['Chi ha toccato i miei?'], aiuta: ['Su, in piedi. Il conto lo finisco io.'], accetta: ['Finisce qui, perché lo dico io. Raccogli la tua roba.'], resa: ['Giù tutto, ragazzi! Questo qui picchia come mio suocero!'], confine: ['Ecco, corri! E la prossima volta bussa!'], freddo: ['Ti vedo. Cammina dove posso continuare a vederti.'],
  },
  vroni: {
    avverte: ['Che bella carezza. Adesso però stai attento a come rispondo.'], sparo: ['Ha sparato! Prendetegli tutto, anche le tasche!'], arma: ['Conosci le verghe? No? Peccato, loro conoscono te.'], chiama: ['Mi annoio a menarti da sola! Venite, che ce n’è per tutti!'],
    arriva: ['Mi hanno detto che c’era una festa e nessuno mi aspettava!'], aiuta: ['Dammi la mano. E l’altra tienila sulle costole.'], accetta: ['Va bene, ma il berretto lo guardo ancora. Così, per ricordo.'], resa: ['Mi arrendo! Anche se tecnicamente stavo vincendo.'], confine: ['Corri, corri! Tanto so che scarponi porti!'], freddo: ['Oggi non ti rubo niente. Capisci quanto sono arrabbiata?'],
  },
  zottel: {
    avverte: ['Io stavo pensando alla zuppa. Adesso penso a te.'], sparo: ['Mi hai fatto cadere il pane! Il pane!'], arma: ['Il forcone è per il fieno. Tu oggi sei fieno.'], chiama: ['Venite! Questo qui è più di una porzione!'],
    arriva: ['Ho lasciato il piatto a metà. Sappilo.'], aiuta: ['Su, che la cena si raffredda e tu sei steso.'], accetta: ['Pace. Allora si mangia? No? Peccato.'], resa: ['Basta. Ho fame e mi fa male tutto, ma soprattutto ho fame.'], confine: ['Scappa! Tanto poi viene fame anche a te!'], freddo: ['Per te non c’è zuppa. Mi dispiace per la zuppa.'],
  },
  zack: {
    avverte: ['Oh! Partenza anticipata! Questa vale come falsa!'], sparo: ['Spari? A uno che fa i salti per mestiere? Vieni qua!'], arma: ['Guarda bene la catena, che questo numero lo faccio una volta sola!'], chiama: ['Pubblico! Mi serve pubblico, e che meni!'],
    arriva: ['Fate largo, che arrivo in rotazione!'], aiuta: ['Atterraggio brutto, ma l’hai chiuso. Su!'], accetta: ['Va bene, pari. Ma il salto più bello l’ho fatto io.'], resa: ['Mi fermo qui! Lo stile c’era, mancano le costole!'], confine: ['Bella fuga! Sette e mezzo, che all’uscita eri scomposto!'], freddo: ['Oggi il park è chiuso. Per te. Per gli altri è aperto.'],
  },
  perchta: {
    avverte: ['Le mani! Si alzano le mani su una signora che cucina?'], sparo: ['Chi spara in casa mia non mangia fino a Pasqua!'], arma: ['Questa pala ha girato mille pagnotte. Vuoi vedere come gira te?'], chiama: ['Lasciate i piatti! C’è da servire un cliente difficile!'],
    arriva: ['Ho lasciato la pentola sul fuoco! Quindi facciamo in fretta!'], aiuta: ['Alzati, che per terra prendi freddo ai reni!'], accetta: ['Bene. Adesso ti lavi le mani e chiedi scusa anche alla pentola.'], resa: ['Fermi! Mi si brucia il soffritto, avete vinto voi!'], confine: ['E mettiti la sciarpa, mentre scappi!'], freddo: ['La cucina è chiusa. E non fare quella faccia, che non funziona.'],
  },
  lumpi: {
    avverte: ['Ahia! Ma io stavo ancora recitando!'], sparo: ['Ha sparato davvero? Cioè, con quella vera?'], arma: ['Ho una fionda e non ho paura di… sì, un po’ ce l’ho, ma ce l’ho carica!'], chiama: ['Aiuto! Cioè, all’attacco! Tutti! Subito!'],
    arriva: ['Trema, mortale! Siamo in tanti, stavolta!'], aiuta: ['Ti tiro su io! Pesi, però! Quanto pesi!'], accetta: ['Quindi abbiamo vinto? Posso dirlo in giro?'], resa: ['Mi arrendo! La maschera no, che è in prestito!'], confine: ['E non tornare! O almeno avvisa prima!'], freddo: ['Non dovrei parlarti. Infatti non ti sto parlando. Ciao.'],
  },
  gidi: {
    avverte: ['Piano, che ho appena finito di montarmi la spalla.'], sparo: ['Mi hai bucato un’asse! Era l’unica dritta!'], arma: ['Lo slittino l’ho fatto io. Se si rompe, almeno si rompe addosso a te.'], chiama: ['Serve una mano! Anche due, e qualche vite!'],
    arriva: ['Eccomi! Ho lasciato il tetto a metà. Come sempre!'], aiuta: ['Fermo, che ti rimetto in bolla.'], accetta: ['Pace. Adesso però mi tieni ferma quest’asse.'], resa: ['Basta, basta! Sono più storto della mia casa!'], confine: ['Occhio al terzo gradino! Non c’è ancora!'], freddo: ['Attento lì sotto. No, niente, non te lo dico più.'],
  },
  urschl: {
    avverte: ['Sento un rumore nuovo. Sei tu che stai per rompere qualcosa.'], sparo: ['Quel fucile scarta a sinistra! E adesso te lo smonto!'], arma: ['Con questa catena ci traino la slitta. Tu pesi meno.'], chiama: ['Portate gli attrezzi! Questo va smontato tutto!'],
    arriva: ['Chi è il guasto? Ah, eccolo!'], aiuta: ['Niente di rotto, solo allentato. Su, che ti stringo io.'], accetta: ['Va bene. Spengo. Ma il motore resta caldo per un pezzo.'], resa: ['Ferma, ferma! Mi si è grippato il ginocchio!'], confine: ['Senti come va! L’hai rodato bene, quello lì!'], freddo: ['Gli attacchi te li guardo solo se smettono di funzionare. Spero presto.'],
  },
  hias: {
    avverte: ['Ha cominciato lui! Avevo detto dieci che cominciava lui, e adesso…'], sparo: ['Spara! Chi aveva puntato che sparava? Nessuno? Allora vinco…'], arma: ['Slittino davanti e fratello dietro! Il piano è tutto qui, più o meno, e poi…'], chiama: ['Raddoppio! Venite tutti, che qui si…'],
    arriva: ['Venti palle di neve che lo prendo io prima di…'], aiuta: ['Su! Non puoi perdere adesso, che su di te avevo messo…'], accetta: ['Pari! Quindi le scommesse restano come…'], resa: ['Va bene, hai vinto. Però se contiamo anche…'], confine: ['Scappa! E io che avevo puntato su…'], freddo: ['Con te non scommetto più. Cioè, scommetto che…'],
  },
  hois: {
    avverte: ['…e così mi arrivò un pugno. Lo dicevo, io, stamattina.'], sparo: ['…e sparò. Ecco. Mancava solo questa.'], arma: ['Di solito sbaglio mira. Quindi non so dirti dove ripararti.'], chiama: ['…chiama aiuto! Lo dico io, che lui non finisce le frasi!'],
    arriva: ['Sono arrivato. Avevo puntato che finiva prima.'], aiuta: ['…sei caduto. Succede. A me succede sempre.'], accetta: ['…e fecero la pace. Non me l’aspettavo, ho perso anche questa.'], resa: ['Ho perso. Stavolta almeno lo sapevo da prima.'], confine: ['…e sparì dietro il dosso, e nessuno pagò la scommessa!'], freddo: ['…e nessuno gli rispose. Lo saluterei, ma ho scommesso di no.'],
  },
  burga: {
    avverte: ['Fuori copione! Qui il colpo era alla terza battuta!'], sparo: ['Uno sparo prima del finale? Ma chi l’ha scritta, questa scena?'], arma: ['La pala è di scena, ma il colpo è vero! Attacco io!'], chiama: ['Entrata del coro! Tutti in scena, adesso!'],
    arriva: ['Eccomi! Chi mi ha rubato l’entrata?'], aiuta: ['La caduta era perfetta. Adesso l’inchino, su!'], accetta: ['Sipario. E la prossima volta si prova, prima.'], resa: ['Finale a sorpresa: abbiamo perso! Applausi, svelti!'], confine: ['Esce di scena a sinistra! Correndo! Che peccato!'], freddo: ['Oggi si prova a porte chiuse. Tu sei la porta.'],
  },
  vigil: {
    avverte: ['Nel settantotto, prima di tirare un pugno, ci si toglieva il guanto.'], sparo: ['Ah, si spara? Allora aspetta che trovo gli occhiali.'], arma: ['Queste verghe le ho tagliate io. Le ginocchia, piegate le ginocchia!'], chiama: ['Ragazzi! Qui c’è uno che non mi lascia finire la storia!'],
    arriva: ['Arrivo! Piano, ma arrivo! Tenetemelo lì!'], aiuta: ['Su, giovane. Io ci sono caduto nel settantotto, e guarda come sto.'], accetta: ['Bravo. La pace si fa in due, come lo slalom parallelo.'], resa: ['Mi ritiro. Dalla seconda manche, come quell’altra volta.'], confine: ['Eh, a quella velocità scappavo anch’io! Una volta!'], freddo: ['A te la storia non la racconto. Era quella bella, poi.'],
  },
  nandl: {
    avverte: ['Oh. Questo colpo è di un rosso che non mi piace.'], sparo: ['Hai bucato il cielo! Lo avevo appena finito!'], arma: ['Palle di ghiaccio azzurre. Le ho dipinte una per una, quindi stai fermo.'], chiama: ['Mi mancano dei colori! Venite tutti, anche quelli scuri!'],
    arriva: ['Che composizione! Lui al centro e noi intorno!'], aiuta: ['Alzati piano, che stavi benissimo anche steso.'], accetta: ['Pace. Ci metto sopra un po’ di giallo.'], resa: ['Basta, il quadro è finito. E noi pure.'], confine: ['Diventa piccolo! Sempre più piccolo! Bello, così!'], freddo: ['Ti ho dipinto sul muro. Di spalle, mentre te ne vai.'],
  },
}

// ───────── La tregua e il villaggio freddo, ognuno a modo suo. In mezzo ci sono le tre righe di Bomba, uguali per tutti: vedi `tregua` e `fredda` in krampus-lite.js.
// fermi · roba (dopo «Giù la roba da fieno») · resa · dono (dopo «Però mi ridate il fiato») · ancora («Riprendevo fiato») · sedie · tre (dopo «Vedo tre sedie vuote») · scusa · cibo · via
export const TREGUA_DI = {
  murl: { fermi: 'Fermi. Si è fermato lui, ci fermiamo noi.', roba: 'Scende quando lo dico io. Parla, e parla corto.', resa: 'Accettata. Adesso vai, e vai piano, che ti guardo.', dono: 'Il fiato è tuo, il salame è nostro. Mi sembra giusto.', ancora: 'Allora respira bene. È l’ultimo che ti regalo.',
    sedie: 'Per te qui non c’è posto a sedere.', tre: 'So contare. Che cosa sei venuto a fare?', scusa: 'Le scuse pesano poco. Però le hai portate a piedi: vale qualcosa.', cibo: 'Mettilo sulla tavola. Poi mettiti a tavola anche tu.', via: 'La strada è quella. Tienila.' },
  vroni: { fermi: 'Alt! È diventato una statua. Peccato, mi stavo scaldando.', roba: 'Io la tengo su, mi dona. Allora, bella statua, che si fa?', resa: 'Che noia, si arrende il più divertente. Va bene, sparisci.', dono: 'Il fiato te lo rendo. La bottiglia non credo.', ancora: 'Bugiardo! Mi piaci. Ricominciamo!',
    sedie: 'Guarda chi torna. Sedie finite, simpatia pure.', tre: 'Bravo, hai buoni occhi. Hai anche una buona scusa?', scusa: 'Dillo ancora, ma con la faccia più triste. Ecco, così quasi ci credo.', cibo: 'Corrompi una signora con il formaggio? Continua, continua.', via: 'Passa pure. Ti conto i passi, e forse le tasche.' },
  zottel: { fermi: 'Fermi un momento. Anch’io, che mi è venuta fame.', roba: 'Il forcone serve ancora, dopo. Tu che cosa vuoi?', resa: 'Meno male. Sudare mi fa venire voglia di arrosto.', dono: 'Salame? Quanto salame? No, va bene, pace. Quanto, però?', ancora: 'E io che pensavo già alla merenda. Peggio per te.',
    sedie: 'Non c’è più posto. E la zuppa la finisco io, tutta.', tre: 'In una ci sto io, nelle altre due sempre io. Dimmi.', scusa: 'Ti scuso. Con lo stomaco pieno ti scusavo prima.', cibo: 'Lo sento da qui. Siediti, siediti, che si fredda!', via: 'Vai, vai. E se trovi un panino, sai dove sto.' },
  zack: { fermi: 'Pausa! Gara sospesa per atleta immobile!', roba: 'Prima la giuria decide. E la giuria sono io. Proposte?', resa: 'Ritirato! Primo posto a me, e senza nemmeno il replay.', dono: 'Rinfresco dopo gara! Finalmente uno che capisce lo sport.', ancora: 'Falsa partenza! Si riparte dal via, e forte!',
    sedie: 'Tribuna piena! Per te niente biglietto.', tre: 'Riservate agli sponsor. Tu che cosa presenti?', scusa: 'Scuse eseguite bene, arrivo un po’ corto. Dal pubblico, sei meno.', cibo: 'Uno sponsor! Fate posto allo sponsor, in prima fila!', via: 'Passa dietro le transenne, grazie.' },
  perchta: { fermi: 'Buoni tutti! Questo qui è bianco come uno gnocco.', roba: 'Di’ per favore, prima. Poi mi spieghi che intenzioni hai.', resa: 'Ecco, così si fa. Adesso a casa, e bevi qualcosa di caldo.', dono: 'Prima si mangia, il fiato viene dopo. Lavati le mani.', ancora: 'Respirare a tradimento! Ti insegno io l’educazione!',
    sedie: 'A tavola mia si siede chi si comporta bene. Tu resti in piedi.', tre: 'E vuote restano, finché non sento due parole gentili.', scusa: 'Era ora. Domani me lo ripeti, con i capelli pettinati.', cibo: 'Fammi assaggiare. Manca il sale, ma manca anche a te. Siediti.', via: 'E copriti il collo, almeno, quando passi!' },
  lumpi: { fermi: 'Fermi tutti! Devo dirlo più cattivo? Fermi tutti!', roba: 'Non posso, sto facendo paura. Ti arrendi o… che altro c’era?', resa: 'Davvero? Cioè: certo! Nessuno resiste al terrore dell’inverno!', dono: 'Accetto! Aspetta, potevo accettare io? Ho accettato.', ancora: 'Ma non vale! Io avevo già messo via la faccia cattiva!',
    sedie: 'Mi hanno detto di dirti che le sedie sono occupate.', tre: 'Ah. Questo non me l’avevano spiegato. Cosa ti serve?', scusa: 'Io ti perdono. Però fai finta che ti ho sgridato.', cibo: 'È per me? È per tutti. Va bene, siediti vicino a me!', via: 'Passa, mortale! Attento al gradino, però.' },
  gidi: { fermi: 'Fermi, che qui crolla qualcosa. Ah no, è lui.', roba: 'Se la poso, si smonta. Dimmi tu come la aggiustiamo.', resa: 'Bene. Un lavoro finito, il primo dell’anno.', dono: 'Volentieri. Il tavolo balla, ma il salame sta fermo.', ancora: 'E io che avevo già misurato la pace. Era storta anche quella.',
    sedie: 'Non ti siedi, le sto riparando tutte.', tre: 'Vuote perché non reggono. Ti serve qualcosa?', scusa: 'Ci metto una vite e tiene. Non so per quanto, ma tiene.', cibo: 'Allora una sedia te la raddrizzo. Tieni il peso a sinistra.', via: 'Vai dritto. Non toccare niente, è tutto provvisorio.' },
  urschl: { fermi: 'Spegnete. Questo si è ingolfato.', roba: 'Prima sento se riparti. Allora, dove vuoi andare a parare?', resa: 'Ferma macchina. Vai in folle fino in fondo e non accelerare.', dono: 'Carburante buono. Per me il motore può raffreddarsi.', ancora: 'Lo sentivo dal rumore che ripartivi!',
    sedie: 'Posti in officina: zero. Per te, sotto zero.', tre: 'In attesa di pezzi. Tu che guasto hai?', scusa: 'Suonano pulite, queste scuse. Tienile in garanzia un anno.', cibo: 'Senti come gira lo stomaco. Va bene, parcheggia lì.', via: 'Avanti piano. E niente fumo.' },
  hias: { fermi: 'Fermi! Chi aveva scommesso che si fermava prende…', roba: 'Dieci che la molla per primo lui. Allora, tu cosa…', resa: 'Lo sapevo! Cioè, no, avevo puntato che…', dono: 'Pace! E la bottiglia la gioco subito contro…', ancora: 'Riprende! Allora le puntate valgono ancora, e io…',
    sedie: 'Le sedie le ho perse tutte a…', tre: 'Tre? Ne avevo scommesse due! Allora tu volevi…', scusa: 'Cinque che lo dici sul serio. Dieci che domani…', cibo: 'Formaggio! Chi indovina quanto pesa può…', via: 'Passa, passa. Ci gioco la barba che inciampi su…' },
  hois: { fermi: '…e si fermarono tutti. Strano, avevo detto di no.', roba: '…disse lui, disarmato. Io perdo sempre: decidi tu.', resa: '…e vincemmo. Non ci sono abituato, scusami.', dono: '…e offrì da bere. La prima cosa bella di oggi.', ancora: '…respirava, il furbo. E io ci avevo creduto.',
    sedie: '…e rimase in piedi. Anch’io, di solito.', tre: '…contò le sedie, e sbagliò storia. Che cosa cerchi?', scusa: '…chiese scusa, e gli credettero. Io per primo, purtroppo.', cibo: '…e portò la cena. Avevo scommesso sulla pioggia.', via: '…e passò oltre. Finale triste, ma corto.' },
  burga: { fermi: 'Stop! Tenete la posa, che è un quadro bellissimo!', roba: 'Sono oggetti di scena, prego. E adesso la tua battuta!', resa: 'Poco drammatico, ma arriva. Esci da destra, in silenzio.', dono: 'Il banchetto finale! Lo chiedevo da tre stagioni!', ancora: 'Colpo di scena! Secondo atto, tutti in posizione!',
    sedie: 'Tutto esaurito. Per te non c’è nemmeno il posto in piedi.', tre: 'Sono per la critica. Tu che parte vuoi fare?', scusa: 'Più voce, più petto! Ecco, adesso arriva anche in ultima fila.', cibo: 'Porta la cena in scena! Applausi! Prima fila per lui!', via: 'Attraversa pure. Ma da comparsa.' },
  vigil: { fermi: 'Fermi, ragazzi, che ho il ginocchio che protesta.', roba: 'Ai miei tempi si posava e si beveva. Tu che proponi?', resa: 'Saper perdere è metà gara. L’altra metà non me la ricordo.', dono: 'Una bottiglia! Allora ti racconto del settantotto dall’inizio.', ancora: 'Vecchio trucco. Lo facevo anch’io, e finiva male.',
    sedie: 'Il mio posto è il mio. Gli altri sono dei miei ginocchi.', tre: 'Aspettano gente che racconta bene. Tu cosa racconti?', scusa: 'Scuse strette, come gli scarponi di una volta. Ma tengono.', cibo: 'Siediti, siediti. Con la bocca piena si ascolta meglio.', via: 'Vai, giovane. Peso avanti e lingua dentro.' },
  nandl: { fermi: 'Non muovetevi! Questa luce non torna più.', roba: 'Il marrone sta bene lì dov’è. Tu di che umore sei?', resa: 'Bianco. Una resa bianca, molto pulita. Vai pure.', dono: 'Giallo formaggio e rosso salame. Mi hai convinta.', ancora: 'Peccato, eri venuto così bene da fermo.',
    sedie: 'Le sedie sono bagnate di vernice. Per te, almeno.', tre: 'Vuote no: sono grigie. Che colore mi porti?', scusa: 'Le tue scuse hanno una bella ombra. Le lascio asciugare.', cibo: 'Che natura morta! Siediti prima che la mangino.', via: 'Passa sul bordo, che il centro è fresco.' },
}
