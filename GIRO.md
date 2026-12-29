# Il giro in corso: che cosa migliorare

## 0. Dove sta il gioco e com'è fatto (leggilo: non l'hai mai visto)
- **Codice:** repo https://github.com/mengo1234/spigolo, ramo `main`. Sul PC è in `C:\Progetti\Spigolo`; se non sei sul PC clona il repo.
- **Online:** https://mengo1234.github.io/spigolo/ (ramo `gh-pages`, lo aggiorna solo la sessione di casa).
- **Dati e fogli prima/dopo:** sul PC in `C:\Progetti\Spigolo-dati` (non sono nel repo).
- **Avvio:** `npm install`, poi `npx vite --port 5410`, e apri http://127.0.0.1:5410/. Prove con `PORTA=5410 node prove/<nome>.mjs`. Senza fotocamera si gira la montagna da soli col giro dimostrativo, oppure si gioca con le levette e il gamepad.
- **Cartelle:** `src/` il gioco (JavaScript e three.js, nessun framework), `public/` modelli, trame e terreno, `strumenti/` gli script Python e Blender che generano i modelli, `prove/` prove e pagine di studio, `prove/fogli/` le foto prima e dopo.
- **File da cui partire:** `src/main.js` (schermate e ciclo di gioco), `src/scena.js` (camera e disegno), `src/aperto.js` (il mondo aperto), `src/sciatore.js` e `src/atleta.js` (chi gioca), `src/avventura.js` (tutto quello che succede in giro), `src/qualita.js` (livelli di grafica).

**Il percorso di chi gioca**
1. Copertina con un pulsante solo, «Entra».
2. Una schermata per scegliere: corpo o levette, sci o snowboard.
3. Col corpo: permesso della fotocamera e sagoma per mettersi in posizione, poi i primi gesti.
4. Si è a Racines, nel mondo aperto: si scia dove si vuole, si sale con gli impianti, si trovano gare, snowpark, cubi «?», pedane, percorsi nel bosco, gente, animali.
5. Chi ha un fascio di luce sopra ti cerca: incontri, dialoghi, missioni.
6. Le forze calano: ci si ferma sul cerchio d'ambra davanti a un rifugio, si apre il banco, si sceglie piegandosi, si paga coi gettoni, si beve e si mangia. È qui che si vedono mani, barista e bar.
7. Se si spara o si fanno danni arrivano i carabinieri: inseguimento, fuga o arresto.
8. Chi resta senza forze lontano da un rifugio crolla nella neve: notte, lupi, fine corsa, poi ci si sveglia al rifugio.
9. Dal menu: cartina, Scuola sci (le lezioni), impostazioni.

Prima di cambiare qualcosa fai questo giro una volta e fotografa ogni tappa, così hai il «prima».

**Il lavoro ha due parti, in quest'ordine:**
- **Parte A: finire e pubblicare subito** quello che è già pronto. Il sito online è ancora alla versione vecchia.
- **Parte B: il giro di rifinitura** (punti da 1 a 9), pubblicando di nuovo a ogni punto finito.

Hai già il permesso di unire su `main` e di pubblicare sul sito: non chiederlo.

Obiettivo della parte B: un giro solo di rifinitura da tripla A su quello che è rimasto debole. Segui l'ordine qui sotto: le mani, la barista e il bar vengono prima di tutto.

## 1. Le mani di chi gioca, in tutte le azioni
Oggi lo sciatore ha un guanto rigido (`guanto` in `src/attrezzi.js`) e le mani vere sono nascoste (`src/atleta.js`). Al bar pizzica il bicchiere con la punta del guanto, il boccale gli entra nella mano e la forchetta quasi non si vede.
- Guanti con dita e pollice che si piegano, falange per falange, come le persone dei rifugi (`dita()` in `src/persone-ossa.js`). Palmo, cuciture, polsino e pieghe quando la mano si chiude.
- Al bar si toglie i guanti e li appoggia sul banco: mani nude con pelle, nocche e unghie. Quando riparte se li rimette.
- Una presa diversa per ogni cosa: boccale dal manico, bicchierino con due dita e pollice, tazza calda a due mani, forchetta, cucchiaio, coltello, panino, fetta di speck, strudel, tavoletta, termos.
- Le dita toccano l'oggetto senza attraversarlo. Il bicchiere arriva alle labbra, non dentro il viso, e il liquido scende e si inclina.
- Il cibo cala a ogni boccone, la mascella mastica, poi si pulisce la bocca, brinda e paga posando i gettoni sul banco.
- Stesse mani nelle altre azioni: bastoncini e laccio, zaino e cerniera, palla di neve, granata, fucile col dito sul grilletto, vassoio, barra della seggiovia, ganci degli scarponi, occhiali, saluto, caduta con le mani avanti.

## 2. La barista, l'oste e il banco
File: `src/oste.js`, `src/bancone.js`, `src/locanda.js`, `src/cibi.js`, `src/movimenti.js`.
- Una barista vera al posto della persona in giacca da sci col berretto: donna adulta, dirndl o camicia e grembiule, corpo proporzionato e naturale, spalle, braccia, collo e capelli raccolti fatti bene, viso vivo con occhi che ti seguono, palpebre e sorriso. Vestita e credibile, niente di volgare.
- Persone diverse da rifugio a rifugio: almeno tre bariste e due osti, con età, visi e vestiti diversi.
- Mani che lavorano davvero: prende il bicchiere, stappa, versa col getto che riempie, spilla la birra con la schiuma, taglia lo speck, porta il piatto con due mani, asciuga i bicchieri, prende i gettoni, dà il resto.
- Il peso passa da una gamba all'altra, si gira verso lo scaffale con tutto il corpo, si china, ride, brinda con te. Niente gesti a scatti o ripetuti uguali.
- La barista deve esserci già quando si apre il menu: oggi a volte arriva un attimo dopo.
- Le inquadrature devono far vedere mani, bicchiere e viso di tutti e due.

## 3. Il bar da rifare in 3D
Il chiosco dove si beve il bombardino (`src/bancone.js`) da vicino sembra ancora fatto a blocchi: assi lisce, spigoli vivi, bottiglie tutte uguali in fila, paiolo e lanterna semplici. La camera ci sta a un metro, quindi deve reggere da un metro.
- Legno vero: assi una per una con venatura, nodi, fessure, teste tagliate, chiodi, bordi consumati e smussati, macchie di vino e cerchi di bicchiere sul piano.
- Bottiglie di almeno dieci forme, con vetro, livello del liquido, tappo, etichetta e polvere. Bicchieri, boccali, tazze appese, spillatore con le leve, macchina del caffè, paiolo di rame martellato col vin brulé che fuma, taglieri, coltelli, cesto del pane, speck appeso, lavagna del menu, cassa, strofinaccio, tovaglioli, fiori secchi.
- Tetto con scandole, neve che pesa sui bordi, ghiaccioli, gocce, lucine e lanterna con la fiamma.
- Bombardino, vin brulé, birra, grappa, cioccolata, canederli, speck, strudel: panna, schiuma, vapore, cannella, briciole, unto. Devono far venire fame.
- Un bar diverso per ogni rifugio: legni, insegna, oggetti e luci cambiano. Dentro ci deve essere un ambiente, non un fondale.

## 4. Barbe, carabinieri e marche
- **Barbe e baffi** (`src/persone-corpo.js`, `src/persone-guardaroba.js`, `src/volti.js`): oggi sono quasi un colore sulla pelle. Farli a ciocche e peli, con bordo sfumato, densità diversa sulle guance, ricrescita, brina e neve quando fa freddo. Almeno sei tipi: ricrescita, corta, piena, lunga da montanaro, pizzetto, baffi. Stessa cura per sopracciglia e attaccatura dei capelli.
- **Carabinieri** (`src/corpo-vero.js`, `src/carabinieri.js`): oggi hanno blu notte e banda rossa ma nessuna scritta. Rifare la tuta da sci di servizio il più vicino possibile a quella vera, guardando foto pubbliche come riferimento: taglio, blu notte, bande rosse, inserti, zip, tasche, radio, cinturone, guanti, casco. Scritta CARABINIERI grande sulla schiena e piccola sul petto, sul casco, sulla motoslitta e sull'elicottero. La fiamma va ridisegnata da zero, riconoscibile ma non copiata: lo stemma ufficiale è protetto e il gioco è online. Gradi e mostrine semplici.
- **Marche** su tute, caschi, occhiali, sci, tavole, scarponi, guanti, zaini, bottiglie, striscioni e furgoni: una ventina di marche inventate in stile parodia da gioco d'azione. Devono sembrare marche vere dello sci, con nome, logo, colori e carattere propri, e far sorridere chi conosce le originali. Niente loghi veri e niente copie quasi uguali, perché il sito è pubblico. Metterle in un file solo (`src/marche.js`) usato da tutti: grandi sulla schiena e sulla spatola, piccole su petto, manica e cinturino. Ricamo, stampa in rilievo, gomma, usura.

## 5. Ogni altro oggetto 3D, uno per uno
Fai l'elenco completo dei modelli (parti dai file in `src/` e dalle pagine `prove/vetrina*.html`, `prove/oggetti.html`, `prove/gente.html`), fotografali tutti da vicino e dai a ciascuno un voto da 1 a 10. Rifai tutto quello che sta sotto l'8, dal peggiore.
- Da guardare: sciatore e tuta, viso, zaino, gettoni e stelle, cubi «?», pedane, armi, granata, palla di neve, motoslitta, elicottero, gatto delle nevi, bandierine e porte, archi, cartelli, reti, panche, tavoli, ombrelloni, portasci, lanterne, cabine, seggiole, piloni, animali, alberi, sassi, auto, case.
- Per ognuno: sagoma senza spigoli vivi, smussi, spessori veri, giunti e viti, materiali diversi fra loro, usura, neve e ghiaccio dove si posano, ombra e contatto col terreno.
- I triangoli in più vanno dove la camera arriva vicino. Da lontano restano le versioni leggere.

## 6. Persone e movimenti
- **Meno robotici (chiesto da chi gioca, 26/12: viene prima del resto dei movimenti):** anticipo prima di ogni gesto, peso che passa da una gamba all'altra, ritardo di testa, spalle e braccia rispetto al bacino, piccole correzioni, respiro; niente velocità costanti e niente pose tenute ferme. Codice e movimenti presi da GitHub vanno bene se la licenza permette di ripubblicarli: nome e licenza nei crediti.
- Capelli a ciocche che si muovono con vento e velocità (`src/capelli.js` non è stato iniziato).
- Movimenti presi da catture vere, solo con licenza libera che permette di ridistribuirli e senza bisogno di account. Oggi i gesti sono fatti a mano.
- Mani e dita anche per la gente vicina che beve, mangia, balla e filma col telefono.
- `src/persone-corpo.js`: la dissolvenza da vicino (`vVia`) non scatta lontano dall'origine, perché confronta spazi diversi.
- Con lo snowboard, in seggiovia il corpo attraversa lo schienale.
- La tavola di chi scia da vicino ha un colore solo: metterci un disegno.
- Scarponi `Brace` nero su nero: far distinguere scarpetta e linguetta.

## 7. Rifugi e paese
- Case del paese: da vicino sono blocchi d'intonaco con la stessa finestra ripetuta. Aggiungere cornici dipinte, meridiane, balconi, numeri civici, parabole, auto e vialetti fino alla strada.
- Rinneralm: le vetrate mostrano tutte la stessa stanza. Rinneralm e Seeber: intonaci troppo lisci, senza zoccolo né giunti.
- Flecknerhütte: la neve sul tetto della veranda sembra a gradini.
- Tavoli delle terrazze: le gambe sono blocchi semplici.
- Confrontare ogni rifugio con Street View e le foto pubbliche, solo come riferimento a occhio: mai copiare immagini, texture o loghi dentro l'app.

## 8. Lupi e finale
- Ringhio col labbro alzato e passo d'agguato basso e lento (`src/animali*.js`).
- Nel finale le gambe di chi è a terra restano un po' sollevate dalla neve.

## 9. Comandi, luce e telefono
- `src/comandi.css`: col telefono in orizzontale il tasto «mira» finisce sotto la minimappa quando ci sono le armi.
- Guardare in movimento, non solo in foto: rami che si piegano, sfocato in seggiovia, neve soffiata sulle creste.
- Stesso aspetto per tutti, scalato con la tabella di `src/qualita.js`: PC ricco, telefoni forti quasi uguali, telefoni deboli più leggeri. Sul Pixel 10 Pro XL deve restare fluido e senza ritardo.

## 10. Neve, atterraggi e valanga
- **Atterraggio:** si sprofonda secondo la velocità di caduta, l'altezza, l'angolo con il pendio, il peso sulle gambe e soprattutto il tipo di neve. In pista battuta poco e secco, con un colpo sulle ginocchia; fuori pista gli sci spariscono, la neve arriva alle ginocchia o alla vita, ci si rialza spingendo e si riparte lenti.
- **La neve si sposta davvero:** cratere, bordi alzati, zolle che rotolano, nuvola che sale e ricade addosso, tracce profonde che restano, neve che si stacca dai rami vicini. Lo stesso in curva stretta, in frenata e quando si cade.
- **La scia dietro agli sci (chiesto da chi gioca, 26/12: viene prima di tutto il resto della neve):** oggi arriva in ritardo e dietro agli altri sciatori non si vede. Deve nascere nello stesso fotogramma sotto le code, attaccata agli sci anche in velocità, continua, senza buchi né scatti, e restare a lungo. La stessa cosa, più leggera, dietro a tutti gli sciatori vicini: solco e spruzzo in curva.
- **Cadute diverse tra loro:** di fianco e si scivola, in avanti sopra le punte, seduti, girandola, sci che si stacca, faccia nella neve, capriola in fresca, urto contro un albero. Dipendono da velocità, causa, neve e pendio; il corpo ha peso, si protegge con le mani e si rialza in modi diversi. Valgono anche per gli altri sciatori. Mai due uguali di fila.
- Quello che si sente: camera che affonda e trema, suono ovattato in neve fresca e secco sul duro, vibrazione del gamepad.
- Atterrare bene in neve fresca deve essere bello: si galleggia, si riemerge con lo sbuffo. Atterrare male fa cadere.
- **Valanga** (`src/slavina.js`): oggi è grezza. Fronte alto che si gonfia, blocchi veri, polvere che toglie la vista, crepa che si apre prima, alberi che si piegano, rombo che cresce, neve depositata dopo. Si scappa, si può finire sotto e uscirne.

## 11. Cose da fare in giro
- **Sfide al volo:** alcuni sciatori si affiancano, ti guardano, ti fanno un cenno o ti provocano, e si parte subito, senza scena cinematografica e senza fermare il gioco. Si accetta con un gesto o un tasto, si ignora continuando a sciare. Puoi essere anche tu a sfidare loro. Tipi: chi arriva prima, chi fa il salto più lungo, chi segue la traccia, chi resta in piedi, duello a palle di neve. Rivali riconoscibili, che si ricordano com'è andata, vogliono la rivincita e diventano più forti.
- **Easter egg:** molti di più, fatti bene, da trovare girando. Piccoli e grandi, comici e misteriosi, alcuni solo a una certa ora o col brutto tempo, alcuni in catena con indizi.
- **Percorsi nascosti e secondari** (`src/percorsi-segreti.js`): di più e più fantasiosi, anche magici: grotta di cristalli, bosco che si accende al passaggio, pista d'aurora che appare solo di notte, tunnel di ghiaccio, passaggio dietro la cascata gelata. Ingressi che si notano senza essere scritti, e un premio in fondo.
- Una collezione dei segreti trovati, con quelli mancanti come sagome. La schermata la disegna chi fa l'interfaccia: qui servono solo i dati.


## Regole
- Tieni lo stile grafico di adesso: più dettaglio sì, cambio di look no.
- **Niente doppioni.** Prima di ogni pezzo: `bash strumenti/novita.sh`, poi `git merge origin/main`. Dopo ogni pezzo: due righe nel tuo `diario/<nome>.md`, commit e push. Se ti serve qualcosa che è di un altro, usalo se c'è e scrivilo nel diario se manca.
- Una cosa alla volta: finita, provata, caricata, poi la prossima.
- **Prove: solo quelle indispensabili** scritte nel tuo incarico, più la build. La prova completa la fa chi unisce. Le foto da vicino invece sempre: se una mano, un viso o un oggetto sembra di plastica, non è finito.
- Un foglio prima e dopo con poche coppie grandi per ogni pezzo, in `prove/fogli/`.
- Stesso aspetto per tutti, scalato con `src/qualita.js`: PC ricco, telefoni forti quasi uguali, deboli più leggeri. Fluido sul Pixel 10 Pro XL. Il mondo aperto non deve pesare di più: quello che aggiungi da vicino si toglie da lontano.
- Niente download grossi, niente loghi di marche vere, niente dati personali nelle richieste a siti esterni, niente account. Foto e Street View solo come riferimento a occhio. I crediti di OpenStreetMap, Provincia di Bolzano e Copernicus restano.
- La Scuola sci resta com'è e leggera. Bambini e scuola mai bersagli. Persone adulte e vestite in modo credibile.
- Un giro solo: finiti i punti si chiude, senza ricominciare.
- Commit a nome `mengo1234 <104265848+mengo1234@users.noreply.github.com>`. Non toccare `main` né `gh-pages`: unisce e pubblica la sessione di casa.
