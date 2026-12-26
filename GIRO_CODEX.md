# Spigolo: il giro di Codex

Lavora su Spigolo, un gioco di sci nel browser in un mondo aperto che ricalca la vera zona di Racines-Giovo. La fotocamera legge il corpo di chi gioca e il maestro lo corregge mentre scia; si gioca anche con levette, tastiera e gamepad, con gli sci o con lo snowboard. Attorno c'è una vita da open world: rifugi, feste, incontri, missioni, gare, armi, carabinieri, animali, notte coi lupi.

**Obiettivo:** portare tutto a livello di un gioco tripla A. Prima audio e voci, che oggi sono la parte peggiore, poi ogni singolo oggetto 3D e ogni singola animazione. Hai molto tempo e molti token: lavora a fondo, un pezzo alla volta, finché ognuno regge da vicino.

Altre chat stanno lavorando sullo stesso gioco. Questo documento dice anche come non fare doppioni e non rompere il loro lavoro.

## 0. Prima di cominciare

- **Codice:** https://github.com/mengo1234/spigolo, ramo `main`. **Online:** https://mengo1234.github.io/spigolo/ (ramo `gh-pages`: solo il sito costruito, non si modifica a mano).
- **Lavora in una cartella tua.** Sul PC clona il repo in `C:\Progetti\Spigolo-codex`. Non lavorare dentro `C:\Progetti\Spigolo`: lì ci sono le copie di lavoro delle altre chat.
- **Leggi:** `CANTIERE.md` (chi sta facendo cosa), `GIRO.md` (il giro in corso), `LEGGIMI.md`, `MONDO_VIVO.md`. Poi lancia `bash strumenti/novita.sh`: dice che cosa hanno consegnato gli altri.
- **Avvio:** `npm install`, poi `npx vite --port 5420 --strictPort`. Le prove si lanciano con `PORTA=5420 node prove/<nome>.mjs`; la serie completa con `bash strumenti/suite.sh <nomi>`, che accende da sola il suo server sulla 5410 (spegni prima il tuo: Vite non ne accetta due sulla stessa copia).
- **Il PC è condiviso:** 16 GB di memoria e grafica integrata. Un solo Chrome di prova alla volta e niente processi lasciati accesi. Chiudi solo quelli che hai aperto tu.
- **Com'è fatto:** JavaScript e three.js, senza framework. `src/main.js` schermate e ciclo, `src/scena.js` camera e disegno, `src/aperto.js` mondo, `src/sciatore.js` e `src/atleta.js` chi gioca, `src/avventura.js` ciò che succede in giro, `src/qualita.js` livelli di grafica. `public/` modelli e trame, `strumenti/` generatori Python e Blender, `prove/` prove e pagine di studio, `prove/fogli/` confronti prima e dopo.
- **Fai il giro del gioco una volta**, ascoltando e fotografando ogni tappa: copertina, scelta, discesa, fuoripista, salto, caduta, ovovia, seggiovia, rifugio e bar, festa, dialogo, gara, carabinieri e arresto, sfinimento e lupi, menu. È il tuo «prima».

## 1. Chi fa cosa

| Zona | Quando puoi toccarla |
|---|---|
| Audio, musica e voci: `suono.js`, `voce.js`, `suoni-gioco.js`, `armi-suoni.js`, `animali-voci.js`, `voci-notte.js`, `schlager.js` e i nuovi file audio | Subito: sono tuoi. Nessun altro ci lavora |
| I file assegnati alle chat in `CANTIERE.md` | Solo quando il loro lavoro è entrato in `main` e il loro ramo non ha più modifiche in arrivo |
| `main.js`, `scena.js`, `aperto.js`, `mondo.js` | Poche righe d'aggancio, il resto in file tuoi |

- Lavora su rami `codex/<argomento>`, uno per argomento. Tieni un diario in `diario/codex.md`: che cosa hai fatto, quali file hai toccato, che cosa manca.
- Prima di ogni pezzo nuovo e prima di ogni consegna: `git fetch`, unisci `origin/main` nel tuo ramo, rilancia `novita.sh`.
- Prima di creare un sistema cerca se c'è già. Se trovi due versioni della stessa cosa, confrontale e tieni il meglio di entrambe: non si butta il lavoro di nessuno.
- Se devi toccare un file di un'altra chat fai il minimo e scrivilo nel diario con una riga che comincia per `A <chat>:`.

## 2. Voci (priorità massima)

Oggi parla la sintesi vocale del telefono (`src/voce.js`): robotica, diversa su ogni dispositivo, uguale per tutti i personaggi. Va sostituita con voci registrate in anticipo e distribuite come file nel gioco.

1. **Censimento.** Trova tutte le frasi dette nel gioco: cerca `voce.di(`, `dici(` e `parla(` in `src/`, più la tabella `FRASI` in `voce.js`. Mettile in una tabella sola, con personaggio, emozione, situazione e varianti.
2. **Riscrivi i testi** come li direbbe una persona vera: brevi, parlati, con carattere. Almeno 4 varianti per le frasi frequenti e mai la stessa due volte di fila.
3. **Un cast.** Il maestro (caldo, ironico, montanaro, ti sprona), tre bariste e due osti diversi, i carabinieri (secchi, via radio), chi ti dà le missioni, i rivali sbruffoni delle sfide, chi si arrabbia se lo urti, i ballerini ubriachi, lo speaker delle gare, i bambini della scuola sci. Italiano con naturale accento altoatesino dove serve, e qualche battuta in tedesco.
4. **Genera le voci** con i migliori modelli aperti di oggi che parlano bene italiano. Confrontane almeno tre sulle stesse dieci frasi e scegli ascoltando. Candidati da verificare: Chatterbox multilingue, Kokoro, Piper e i più recenti che trovi. Controlla **la licenza del modello e quella della voce**: devono permettere di ridistribuire l'audio in un sito pubblico. Niente voci clonate da persone reali o da attori.
5. **Recitazione.** Urlo da lontano, fiatone, risata, brindisi, paura, sussurro, radio. Se una frase suona letta, rifalla. Aggiungi i versi senza parole: sforzo, «uh!» nel salto, colpo preso, brividi, sorso soddisfatto, sbadiglio.
6. **Montaggio.** Taglia i silenzi, livella il volume, togli sibilanti e rumori. Poi ambiente vero: riverbero nel rifugio, eco in valle, radio per i carabinieri, voce attutita dal passamontagna.
7. **Frasi con numeri** («il rifugio è a 300 metri»): componile da pezzi registrati con la stessa intonazione, senza stacchi udibili.
8. **Regia.** Una coda con priorità: una correzione del maestro interrompe una chiacchiera, due persone non si parlano sopra per caso, la musica si abbassa quando qualcuno parla. Le correzioni devono partire subito, quindi tienile già caricate e decodificate.
9. **Labbra.** Bocca e mascella dei personaggi seguono l'audio (`volti.js`, `persone-ossa.js`: coordinati con la chat persone).
10. La sintesi del telefono resta solo come riserva se un file manca.

## 3. Suoni e musica

Oggi ogni suono è generato con rumore e oscillatori. Tieni la logica che lega i suoni a velocità, spigolo e neve, che è buona, ma falla suonare con registrazioni vere a strati.

- **Sci e snowboard:** scivolata, lamina, derapata, spazzaneve e frenata, su neve battuta, ghiaccio, fresca e bagnata. Strati che si fondono con velocità, angolo e carico, senza ripetizioni riconoscibili. Attacchi che scattano, bastoncini, scarponi sulla neve e sul legno, salto, volo, atterraggio leggero, pesante e in neve fresca.
- **Corpo:** respiro che segue la fatica, stoffa, zaino, cadute con impatto, rotolamento e neve.
- **Mondo:** vento diverso in valle, bosco e cresta, neve che cade dai rami, uccelli, ruscello, campane, paese, cannoni da neve, gatto delle nevi, motoslitta, elicottero.
- **Impianti:** motore di stazione, fune, rulli sui piloni, porte, sganciamento, interno della cabina.
- **Rifugi e feste:** brusio vero, stoviglie, bicchieri, spillatura, passi sul legno, coro, applausi. Fuori la musica arriva filtrata e si apre avvicinandosi.
- **Azione:** armi, esplosioni, eco in valle, valanga che cresce da lontano, vetri, legno e ghiaccio che si spezzano, sirene, animali, lupi.
- **Interfaccia:** pochi suoni belli e riconoscibili per scelta, conferma, errore, gettone, stella, missione, traguardo.
- **Musica originale:** tema della copertina, discesa che sale d'intensità con la velocità, inseguimento, gara, notte, finale, e per i rifugi schlager tirolese tamarro da ballare con almeno sei brani diversi. Nessuna melodia esistente. Chi balla resta a tempo: il battito parte da `battito()` in `schlager.js`.
- **Spazio:** ogni suono viene dal suo punto, con distanza, direzione, ostacoli ed effetto Doppler. Un mixer solo, con canali per voci, musica, effetti e ambiente e il loro volume nelle impostazioni.
- **Provenienza:** registrazioni e modelli solo con licenza che permetta uso e ridistribuzione in un sito pubblico, preferibilmente CC0, senza creare account. Per ogni file scrivi in `CREDITI_AUDIO.md` origine, autore e licenza. Nel dubbio non usarlo.
- **Peso:** Opus con riserva AAC per i browser che non lo leggono, caricamento a zone, all'avvio solo il necessario. Il gioco deve partire veloce e funzionare senza rete: controlla `sw.js`. Ritardo e fluidità sul telefono non devono peggiorare.

## 4. Ogni oggetto 3D, uno per uno

Comincia quando audio e voci sono pubblicati e i file sono liberi (tabella al punto 1).

1. Elenca **tutti** i modelli del gioco e fotografali da vicino, a distanza di gioco e da lontano, con le pagine di studio in `prove/`. Tieni l'elenco in `diario/codex-3d.md` con un voto da 1 a 10.
2. Parti dal peggiore. Tutto quello che sta sotto il 9 si rifà o si rifinisce, poi si rifotografa dalla stessa inquadratura.
3. Per ognuno: sagoma senza spigoli vivi, smussi, spessori veri, giunti e viti, materiali che reagiscono in modo diverso alla luce, usura, sporco, neve e ghiaccio dove si posano davvero, contatto e ombra col terreno.

- **Persone:** visi, occhi, pelle, denti, mani e unghie, capelli e barbe a ciocche, orecchie, corpi diversi per età e peso, tessuti che si piegano su gomiti, ginocchia, spalle, vita e inguine.
- **Attrezzatura:** sci, tavole, attacchi, scarponi, bastoncini, caschi, occhiali, guanti, zaini, ognuno con marchio inventato.
- **Rifugi, bar, paese, stazioni:** legno, pietra, intonaco, infissi, tetti, interni visibili dalle finestre, arredi, cibi e bevande, insegne. Ogni rifugio deve somigliare al suo originale.
- **Impianti:** cabine, seggiole, piloni, funi, pulegge, ingranaggi, sale macchine.
- **Natura:** alberi e rami, neve sui rami, rocce, sottobosco, ruscelli ghiacciati, neve battuta e fresca, montagne vicine e lontane, cielo e nuvole.
- **Tutto il resto:** paletti, porte, reti, cartelli, gettoni, stelle, cubi «?», pedane, armi, mezzi, animali.

## 5. Ogni animazione, una per una

Stesso metodo: elenco completo, ripresa di ognuna, voto, si parte dalla peggiore. `prove/cine.mjs` riprende le scene a fotogrammi.

- **Chi gioca:** curva, spigolo, uovo, spazzaneve, frenata, pattinata, spinta coi bastoni, salto, trick, atterraggi, equilibrio perso e ripreso, almeno dieci cadute diverse e altrettanti modi di rialzarsi, sci che si tolgono e si rimettono, seggiovia, cabina, bar, zaino, lanci, armi, saluto, attesa da fermo.
- **Gente:** sciatori di livelli diversi, bambini, chi balla, brinda, mangia, ride, litiga, filma, inciampa, fugge, si spaventa, soccorre. Carabinieri, baristi, animali.
- Peso e inerzia veri, anticipazione, piedi che non scivolano, mani che toccano ciò che prendono, sguardo che guida il movimento, passaggi morbidi fra un gesto e l'altro, niente ripetizioni in sincrono.
- Usa catture di movimento vere se la licenza permette di ridistribuirle, e adattale allo scheletro del gioco.
- **Il corpo letto dalla fotocamera resta fedele e immediato:** nessuna animazione deve aggiungere ritardo fra il movimento vero e quello sullo schermo.

## 6. Quando hai finito il resto

Rigioca tutto dall'inizio come se fosse la prima volta e correggi ciò che stona: ritmo delle missioni, varietà degli incontri, difficoltà, premi, scene, meteo e luce, particelle, vibrazione del gamepad, caricamenti, chiarezza di che cosa fare e dove andare.

## 7. Regole

- Stile grafico di adesso: più dettaglio sì, cambio di look no. Interfaccia pulita e con poche scritte.
- Stesso aspetto su PC e telefono, scalato dalla tabella in `src/qualita.js`. Sul Pixel 10 Pro XL deve restare fluido.
- Sito pubblico: niente loghi veri né copie quasi uguali, niente canzoni, voci o modelli protetti. Street View, Google Maps e foto si guardano come riferimento, non si copiano nel gioco. Restano i crediti di OpenStreetMap, Provincia di Bolzano e Copernicus.
- Puoi scaricare modelli vocali, registrazioni e catture di movimento con licenza libera, da fonti ufficiali e senza account. Annota sempre fonte e licenza. Oltre 5 GB in totale chiedi prima.
- Niente contenuti sessuali. I bambini e la scuola sci non sono mai bersagli. Niente dati personali nel codice o nelle richieste ad altri siti.
- Commit a nome `mengo1234 <104265848+mengo1234@users.noreply.github.com>`.

## 8. Consegna

- Hai già il permesso di unire su `main` e di pubblicare: non chiederlo. Si pubblica un argomento finito alla volta.
- Ogni volta: unisci `origin/main` nel tuo ramo, `npx vite build` senza errori, prove che riguardano ciò che hai toccato più `avventura`, `fiato`, `salite` e `comandi`. Poi porta tutto su `main` e, dal tuo clone sul ramo `main` pulito, `bash strumenti/pubblica.sh`. Se un'altra pubblicazione è in corso, aspetta che finisca.
- Per la grafica: un foglio prima e dopo con poche coppie grandi. Per l'audio: una pagina `prove/ascolto.html` dove si sentono vecchio e nuovo uno accanto all'altro.
- Una cosa è finita quando regge da vicino, in movimento e dentro il gioco. Se una voce suona sintetica o una mano sembra di plastica, non è finita.
- Alla fine di ogni argomento scrivi in poche righe che cosa è cambiato, che cosa resta debole e che cosa va provato sul telefono vero.

**Ordine:** voci, suoni e musica, pubblica; poi oggetti 3D e animazioni a gruppi, pubblicando ogni gruppo; infine il punto 6.
