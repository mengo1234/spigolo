# Parapendio

Ramo `claude/spigolo-parapendio`, partito da `claude/spigolo-aereo` (`ca4c3725`) unito a origin/main. 29/12. **Visto nello studio; in partita solo la corsa a piedi e il divieto col brutto tempo.** Il volo intero nel gioco non è ancora visto.

## Come si gioca
- Vicino alle cime degli impianti ci sono sette prati di partenza, segnati da una manica a vento vera (si gira e si riempie col vento del posto). Si cercano da soli: discesa giusta, niente alberi, piste, funi o monte davanti.
- «usa»: la vela esce dal sacco e si stende. «salto»: si tirano le bretelle, la vela sale mentre si corre o si scivola, poi si stacca. Vale con gli sci e a piedi.
- In volo: levetta di lato = peso, indietro = freni, avanti = pedalina, «salto» = freni a fondo. Senza tasti si vola col corpo: ci si piega di lato, le ginocchia frenano.
- A terra «usa» raccoglie la vela. Dopo una botta resta lì e sparisce quando ci si allontana.
- Motivi: il bersaglio steso al rifugio più vicino (centro 120, qualcosa anche entro 22 m); sei secondi entro 45 m dall'aquila del gioco (80).

## Il volo (`src/parapendio-volo.js`, `parapendio-aria.js`)
| | misura in Node |
|---|---|
| mani alte | 38 km/h, scende 1,1 m/s |
| freni a metà | 30 km/h, scende 0,9 |
| pedalina | 47 km/h, scende 2,0 |
| stallo | dopo 1,5 s di freni a fondo (2,3 s vicino a terra), circa 22 m persi |
| atterraggio | morbido 1,2 m/s col colpo di freni; stallato da 12 m 7,6 m/s e si cade |
- Aria: vento di `campo.soffio`, che sale davanti alle creste e scende dietro; colonne calde solo dalle pareti al sole; aria fredda che cola in ombra; aria mossa sul bordo delle colonne e sottovento. Un colpo d'aria può chiudere mezza vela.
- Non si parte: bufera, nevicata, notte, dentro la nebbia (sopra il mare di nebbia sì), fronte a meno di 6 km e fino a 1500 m di schiarita, vento oltre 8 m/s, alle spalle o di traverso, in media su qualche secondo. Se il tempo peggiora in volo arriva un avviso, non uno stop.
- Alberi, piloni e case fermano chi passa sotto gli 8,5 m. Al bordo della valle si torna indietro.

## Prove
- `node prove/parapendio.mjs`: volo, aria, monte, bersaglio, partita. 14 partenze su 14 volano (sette prati, sci e piedi). Dal prato al rifugio un pilota che usa solo i comandi di chi gioca arriva entro 22 m in circa metà dei casi, quindi **centrare è difficile**: da giudicare in partita.
- `node prove/aereo-anteprime.mjs cartella 10-para`: disegni, con una sagoma al posto della persona.
- Costo in Node: vela, funi e imbrago 0,26 ms a fotogramma mentre si vola, il passo del volo circa 0,05 ms, da spento 0,002 ms. **I ms del gioco e quelli visti dall'alto in Ultra non sono misurati.**

## Visto nello studio, 29 dicembre
Pagina `prove/parapendio-studio.html`, corpo e mani veri: `giro-mac.sh montagna-studio dopo` (ultimo giro 52529927814).
- **Reggono**: vela stesa e che sale, corsa sugli sci e a piedi, volo, virata, stallo, mani sulle maniglie (scarto 0–0,3 cm), tocco, vela che cade dietro.
- **Corretti**: sci ai piedi nella corsa a piedi, seduta dentro le cosce, spallacci dentro la giacca, vela raccolta a schegge, camera coperta dalla vela, «Si vola!» ripetuto. Corretti dopo le ultime foto e da rivedere: braccia che restavano su a terra, maniglie sospese mentre si raccoglie.
- **Frenata tenuta**: chi teneva i freni a fondo vicino a terra stallava e cadeva sempre. Ora chi frena da meno di sette metri si posa, anche in discesa e col vento (48 atterraggi in Node, nessuno duro). Senza vento sul 40% la vela segue il pendio e non tocca.
- **Resta**: in piedi la seduta sembra un po' staccata dallo zaino.

## Primo giro nel gioco, 52530926109: volo interrotto
La prova girava il vento contro e premeva subito, ma il gioco guarda la media del vento e rifiutava, con ragione. Ora la prova aspetta. Vista la corsa a piedi: bella, ma lo zaino normale spuntava sopra l'imbrago (corretto). Con bufera e nevicata non si parte. Dall'alto, in Ultra sul Mac: 189, 131 e 127 ms; manca il confronto con prima.

## Secondo giro nel gioco, 52532895353: partenza bella, volo finito contro una casa
Visti in partita: vela stesa, tirata e corsa sugli sci, stacco, posa seduta, mani sulle maniglie (scarto 1–2 cm), virata, corsa a piedi senza zaino doppio. **Non visti: un volo alto, lo stallo, l'atterraggio.**
- **Difetto vero, corretto:** il prato di -248,-815 guardava un albergo a 167 m ed era troppo piano: si volava a 5 m sopra gli sciatori e poi dentro la facciata in 17 s. Ora un prato vale solo se chi plana si stacca dal pendio e non ha case davanti. Restano sei prati; 12 partenze su 12 volano da 167 a 469 s (Node).
- **La prova mentiva:** diceva «tutto bene» dopo lo schianto. Ora boccia chi cade o vola meno di un minuto, e parte da un prato alto.
- **Da migliorare:** il pilota di prova arriva entro 22 m dal bersaglio 5 volte su 12, con molti atterraggi duri.
- In volo, Ultra sul Mac: 166 ms, 176 senza vela: la vela non si sente, il gioco lì è già pesante.

## La lista della regia (voto 7), rifatta e vista nello studio (giri 52544039588 e 52546473408)
- **Posa**: seduti appena staccati, in piedi solo per atterrare; prima bastava essere bassi. In virata si sposta il peso.
- **Mani**: manico da 23 mm invece di 37, le dita lo chiudono; la mano segue il petto dello stesso fotogramma.
- **Funi**: più sottili e meno chiare. **Ombra** (`src/parapendio-ombra.js`): i cassoni veri proiettati lungo il sole, più morbida con la quota.
- **Urto**: si scende lungo l'ostacolo, la vela cade, si cade con la caduta «urto» di main; la vela resta a terra un minuto e «usa» la raccoglie.
- **Avvisi**: gente, funi e case prima di partire (chi insiste parte) e qualche secondo prima in volo.
- **Resta fuori**: le funi avvisano ma non fermano; dopo l'urto torna lo zaino normale al posto dell'imbrago.

## Terzo volo nel gioco vero (giro 52548743508, ramo c2cc9e70): sei «no»
- **Visto in partita**: partenza sugli sci, stacco, posa seduta, mani sui manici (1 cm), avvicinamento e freni, urto contro una casa vera, vela che resta a terra, raccolta.
- **Non visto**: il tocco con gli sci e la caduta del corpo. Il volo dalla cima è finito contro il pendio dopo 8 s.
- **Difetto del gioco, corretto**: sotto 8,5 m ogni ostacolo fermava come una casa, anche un tavolino o un sasso. Ora ognuno ha la sua altezza (`altoOstacolo`). Da rivedere in partita.
- **Errori della prova, corretti**: entrava dal giro dimostrativo (cadute spente), spegneva il divieto col maltempo prima di guardarlo, volava verso un bersaglio dietro la montagna.
- **Neve della stoffa**, aggiunta dopo: tirata, caduta, raccolta. Provata in Node.

## Quarto volo nel gioco vero (giro 52552564800, ramo 456c8371): due «no»
- **Visto in partita**: 59 s di volo, aquila, ombra dell'ala sulla neve, richiamata, urto con caduta, vela raccolta, divieto con bufera e nevicata.
- **No**: i due atterraggi finiti con una caduta.
- **Difetto del gioco, corretto**: chi mollava i freni vicino a terra dopo averli tenuti stallava in quel momento. In Node 24 discese senza stalli sotto i 7 m.
- **Errore della prova, corretto**: chi pilota contro la salita frenava tardi. In Node 8 arie su 8 finiscono in piedi.
- **Dopo il giro, non ancora viste in partita**: vela a terra a pieghe (`sfatti`), colori sulle cuciture, busto a valle mentre si tira, ombra più decisa, neve della stoffa.

**Visto nello studio** (giro 52556556138, ramo f0ade1b6): neve della stoffa tirata, caduta e raccolta; pieghe e fili a terra; colori sulle cuciture; busto a valle; mani nelle maniglie in tutte le pose. Dopo: ombra più chiara e stoffa di sotto che non spunta più, da rivedere.

## Quinto volo nel gioco vero (giro 52558617295, ramo f5426be9): quattro «no»
- **Visto in partita**: tocco con gli sci riuscito (botta 2,7 m/s), neve alzata, vela a terra a pieghe, raccolta, ombra dell'ala.
- **No**: volo lungo finito sul tetto accanto al bersaglio (due «no»); la valle dall'alto interrotta perché la pagina si è ricaricata, causa non trovata (due «no»).
- **Difetto grave visto nelle foto, non dal controllo, corretto**: dopo l'urto il corpo spariva e le maniche restavano nere. Alla caduta mancava la velocità laterale e la posa diventava NaN. Ora si usa `datiUrto`, e la prova controlla che il corpo sia intero.
- **Bersaglio**: 54 m almeno dal rifugio invece di 42. Chi pilota nella prova gira attorno alle case: in Node, con gli edifici al loro posto, otto arie su otto.
- **Visto nello studio, dopo**: imbrago in un pezzo solo, elevatori tesi quando si tira e pendenti a terra.

## Sesto volo nel gioco vero (giro 52562982102, ramo 123be7c6): un «no»
- **Visto in partita**: dopo l'urto e dopo la caduta il corpo è intero; maniche giuste in tutte le scene (erano nere per i numeri rotti lasciati dalla caduta a fine volo lungo, che viene prima); tocco morbido, vela a terra, raccolta.
- **No**: il volo lungo arriva accanto al bersaglio ma tocca inclinato di 33 gradi e cade: chi pilota nella prova schivava un sasso all'ultimo. Ora vicino a terra non schiva più di colpo e raddrizza, e i bersagli preferiscono prati senza sassi attorno. In Node, dai sei prati veri con quattro venti: 23 voli su 24 finiti in piedi; uno (prato 2, vento 3) urta un ostacolo. Chi pilota è della prova, non del gioco: **va rivisto in un volo vero**.
- **Tratto M**: dopo la foto «cima», in «mezza-valle» e «paese» zero chiamate di disegno e foto nere, senza errori scritti: la scheda grafica quasi certamente è persa lì.
- **Resta**: da due prati (1 e 3) il bersaglio scelto è spesso troppo lontano, si atterra bene ma altrove.

## Da vedere in partita
- La persona vera: posa seduta, mani sulle maniglie, corsa a piedi, scarponi. Nei disegni c'è una sagoma: non dicono niente su questo.
- La camera in volo, la neve all'atterraggio, i suoni, il cartellino dei tasti.

## Alla regia
- Giro Mac: `prove/spigolo-mac.txt` = `<hash di prima> parapendio`. La prova `prove/spigolo-parapendio.mjs` fa un volo continuo dalla cima all'atterraggio, più partenza a piedi, divieti e tre viste dall'alto uguali prima e dopo coi ms.
- La prova dichiara due aiuti: gira il vento contro se quello vero non fa partire (`ventoFinto`) e porta vicino una delle aquile del gioco (`aquila.spostata`).
- Meteo, concordato con la chat acqua: leggo solo `cielo.meteo()`, `cielo.fronte.attivo/dista/passata/tempo`, `cielo.B`, `T.sotto/foschia/neve/vento/grigio`, `ARIA_VIVA.campo.soffio` e `nevicata.bufera.in`. Il fronte arriva con `claude/spigolo-meteo`: qui è provato solo con un finto fronte in Node.
- `Mezzi.tasti`, `usa`, `cartello` e `spara` sono avvolti dal mio file mentre si vola o davanti a un prato: `guidare.js` non è toccato.

## Settimo volo, visto in partita (Mac, giro 52571397478)

- Volo lungo: 46 secondi, tocca vicino al bersaglio storto di 2 gradi e finisce in piedi. Corpo intero in tutte le 54 foto, nessun errore del gioco. Urto col rifugio, caduta, risalita, raccolta della vela e arrivo sugli sci restano come nel sesto.
- Tratto M: «mezza-valle» e «paese» sono ancora foto nere con zero disegni. È la scheda che si perde, il guasto che segue fluido-45: quelle due misure non valgono.
- Limiti: dai prati 1 e 3 il bersaglio è troppo lontano per arrivarci. Prossimo passo: sceglierne uno raggiungibile.
- **Dopo il settimo volo**: il gioco stende solo bersagli a cui si arriva planando (`arriva` in `parapendio-luoghi.js`: distanza, virata di partenza, creste in mezzo) e non lo cambia a metà volo. In Node da tutti e sei i prati ce n'è uno, raggiunto 7 volte su 7 dal pilota di prova. Non ancora rivisto in partita.
