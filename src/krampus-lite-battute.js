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
