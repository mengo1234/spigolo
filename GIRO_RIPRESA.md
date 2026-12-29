# Ripresa del lavoro di Codex (dal 26 dicembre)

L'obiettivo: un gioco che sembri un tripla A del 2026. Non basta correggere errori tecnici, aggiungere poligoni o un dettaglio in più: devono migliorare a vista sagoma, proporzioni, materiali e movimento. Niente pupazzi di plastica in un paesaggio realistico, niente oggetti che sembrano primitive di Blender. Lo stile di Spigolo resta il suo.

## Chi fa cosa
| Argomento | Chat | Punti |
|---|---|---|
| **recupero** | «recupero Codex e scarponi» | Prima le modifiche rimaste in sospeso in `diario/innesti-pc/`, poi scarponi, sci, tavole, attacchi, bastoncini, caschi, maschere, guanti, zaini |
| **persone** | «visi, capelli, barbe…» | Corpi e vestiti di tutti: tessuti, piumini, cuciture, zip, tasche, pieghe; gambe (cosce, ginocchia, polpacci, caviglie); visi, capelli, barbe, occhi, bocca, orecchie, berretti |
| **animazioni** | «ogni oggetto 3D grezzo…» | Tutte le animazioni di chi gioca, della gente e degli animali |
| **après** | «mani, barista e bar» | Banconi, spillatori, bicchieri, piatti, cibi, caffè, sedie, tavoli, sdraio, ombrelloni, bracieri, tinozze, stufe, consolle, casse, palco, luci |
| **rifugi** | «rifugi, case e paese» | Rifugi, malghe, case e paese come quelli veri: sagome, tetti, facciate, balconi, finestre, terrazze, strade; pavimenti, ringhiere, porte, camini, insegne |
| **impianti** | «rifugi e paese in vero rilievo» | Stazioni, cabinovie, seggiovie, cabine, seggiole, funi, piloni, rulliere, pulegge, motori, sale macchine, tornelli, biglietterie, scale, nastri, corrimano, transenne |
| **natura** | «luce, atmosfera e amalgama» | Alberi, neve sui rami, rocce, sottobosco, ruscelli, laghi, neve battuta e fresca, ghiaccio, montagne, cielo, nuvole, auto, slitte, elicottero, animali, paletti, porte, segnaletica, gettoni, stelle, cubi, pedane |
| **mezzi, scontri, NPC, pugni** | le chat già al lavoro | Finiscono quello che hanno in mano |
| **sessione principale** | sul PC | Unisce, prova nel gioco vero, pubblica; cose che si rompono pezzo per pezzo (assi, pavimenti, muri, strade, impianti), investimenti e ferite |

Ognuno tocca i file del proprio argomento. In un file di altri: il minimo, scritto nel diario con una riga che comincia per `A <argomento>:`.

## Prima di cominciare
1. `git fetch`, poi `git merge origin/main` nel proprio ramo, e `bash strumenti/novita.sh`. Main cambia spesso: si rifà a ogni pezzo nuovo e prima di ogni consegna.
2. Leggere `CANTIERE.md`, `GIRO.md`, `GIRO_CODEX.md`, `LEGGIMI.md`, `MONDO_VIVO.md` e i `diario/codex-*.md` del proprio argomento: Codex ha già rifatto molte di queste cose. Si parte dalle sue versioni; se ce ne sono due, si confrontano e si tiene il meglio di entrambe.
3. Non si cancella il lavoro di nessuno. Niente reset distruttivi, niente push forzati.

## Le modifiche in sospeso (solo **recupero**)
Sono in `diario/innesti-pc/`. Non sono attive nel gioco: prima di applicarne una si guarda se è già entrata per altra via.
- `giacche-colori.patch`: gente che cambia giacca, scarponi o colori fra vicino e lontano.
- `morbidi-pista-dopo-giacche.patch` (se le giacche sono già dentro) **oppure** `morbidi-pista.patch`, mai tutte e due; con `attacco-morbido.patch`. Scarpone da tavola vero, taglia adulta e junior, fasce che appoggiano, attacchi giusti anche sulla tavola corta `t-marmotta`, niente che si attraversa quando la caviglia piega.
- `gusci-pista.patch`: collega `src/gusci-pista.js` a `folla.js`. Si controlla quando finiscono i posti per le persone dettagliate.
- `contatto-divisa.patch`: appoggi di carabinieri, soccorritori e servizio in `corpo-vero.js` (lo scarpone si staccava dallo sci fino a 25 cm). Si provano cadute, curve, sganci voluti e motoslitta. Attenzione: `corpo-vero.js` è appena cambiato su main.
- `profilo-giocatore-bozza.patch` e `studio-profilo-bozza.patch`: la **forma** nuova degli scarponi di chi gioca, salvata senza collaudo. Si confronta col modello attuale, si completa e si verifica: puntale e talloniera, battistrada, snodo, gambetto, ganci, attacchi, scarponi appoggiati a terra, file binari rigenerati, tutti i livelli. Non si pubblica una bozza.
- `passo-scarponi.patch` e `piede-rientro.patch` risultano già dentro: non riapplicarle.

Poi la forma: oggi alcuni sembrano scarpe, altri troppo spigolosi. Devono avere subito la sagoma di uno scarpone da sci alpino da gara: punta bassa e tonda, scafo anatomico, collo scavato, caviglia stretta, gambetto inclinato in avanti e svasato, tallone sagomato, linguetta sovrapposta, scarpetta imbottita, spoiler, quattro ganci con leve traforate, dentature e molle, fascia alta, labbri per gli attacchi; plastica satinata, metallo, gomma, usura, sporco, neve. Il pantalone ci si appoggia sopra davvero. Vale per chi gioca, gente vicina, media e lontana, bambini, maestri, carabinieri, soccorritori, scarponi esposti; a parte gli scarponi da tavola e le scarpe da rifugio. Tutto deve reggere una foto da 20 cm.

## Persone
Tessuto tecnico con la trama da vicino, piumini con volume, cuciture, cursori, tasche, elastici, polsini, ghette, pieghe che si muovono e stoffa che si comprime; bagnato, neve e usura. Gambe non più cilindriche, continuità fra pantalone e scarpone. **I volti originali migliorati restano** (la prova con Blender e MPFB non è piaciuta). Ognuno resta uguale quando cambia la distanza.

## Animazioni
Spalle, gomiti, polsi, dita; mani su bastoncini, sci e tavole; camminata, corsa, pattinata, curve, spazzaneve, frenata, salti, trick, atterraggi, cadute, rialzate, gare, inseguimenti, impianti, sedersi, salutare, parlare, bere, mangiare, ballare, brindare, litigare, soccorrere, arrestare, aspettare. Il passo cambia con scarpone da sci, da tavola e scarpa normale, e con battuta, fresca, ghiaccio, pendenza e pavimento: in parte c'è già, si conserva. Peso, inerzia, appoggio dei piedi, bacino, sguardo. Controllare che fine hanno fatto le otto clip di movimento (NVIDIA e altri dati reali): che cosa è davvero in uso e con quale licenza. Non si scrive «NVIDIA» se non si usa. Nessun ritardo in più nella lettura del corpo dalla fotocamera.

## Rifugi, après e impianti
Riferimenti: foto ufficiali, https://www.sudtirol360.it/clienti/ratschings-jaufen/it/index.html e https://www.racines-giovo.it/it/impianti-di-risalita/attivita-buoni-sapori/gastronomia.html. Si guarda e si rifà a mano: niente foto, texture o modelli copiati, niente marchi veri. Dove mancano i riferimenti si stima e lo si scrive. I piedi degli ospiti non devono più attraversare i sostegni dei tavoli, a nessuno dei quattro livelli. La risalita breve non supera i 15 secondi (`salita.js`).

## Come si lavora su ogni oggetto
Foto da vicino, a distanza di gioco e da lontano; voto; difetto principale; si migliorano forma e materiali; foto dalla stessa inquadratura; si guarda nel gioco e in movimento; prestazioni; si registra in `diario/voti-3d.json` o `diario/voti-animazioni.json`. Sotto il 9 si rifà. Un voto alto non si dà perché il codice funziona. Prima `node strumenti/censimento-3d.mjs` e `node strumenti/censimento-animazioni.mjs`, e si cercano anche i pezzi che il censimento non vede.

Le foto si fanno in qualità ultra, con modelli e texture definitivi caricati. PC al massimo; Pixel 10 Pro XL alto e fluido: i livelli stanno solo in `src/qualita.js`, e il PC non si abbassa per colpa dei telefoni.

## Regole
- Solo risorse libere e ridistribuibili, senza account, con i crediti. Niente sosia di altri giochi.
- Bambini e scuola di sci non sono mai bersagli e non si fanno mai male.
- Audio, musica e voci: fermi per ora, si conserva tutto.
- Prove: solo quelle indispensabili al pezzo toccato, più `npx vite build`. Si corregge una cosa alla volta.
- Consegna: un argomento finito per volta, sul **proprio ramo**, con commit di `mengo1234 <104265848+mengo1234@users.noreply.github.com>`, un paragrafo nel proprio diario (che cosa è cambiato, che cosa resta debole) e i fogli prima e dopo grandi. **Su main unisce e pubblica la sessione principale**, che prova tutto insieme nel gioco vero.
- Si lavora bene un giro intero e poi ci si ferma: niente rilanci senza fine per ritocchi che non si vedono.
