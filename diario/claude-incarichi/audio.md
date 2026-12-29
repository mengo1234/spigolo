# Incarico Spigolo H: voci, suoni e musica

Ramo claude/spigolo-audio. Scritto dalla regia il 28 dicembre 2026.

## Contesto e regole
Spigolo è il gioco open world di sci e snowboard di Fabio (three.js senza framework, repo mengo1234/spigolo, codice su main). Fabio vuole qualità da grande gioco contemporaneo, con contenuti originali, e ha autorizzato più chat Claude in parallelo. La regia è la chat capofila su `claude/spigolo-coordinamento`: integra, lancia i giri Mac e pubblica. Sullo stesso gioco lavorano anche due chat Codex, locale e cloud. Confini e file di ciascuno stanno in `CANTIERE.md`, sezione «Claude · presa in carico»; leggi anche `MONDO_VIVO.md` e `diario/claude-coordinamento.md`.
Regole comuni. Lavora solo nella tua copia e non aprire altre chat. Per prima cosa rinomina il tuo ramo con `git branch -m claude/spigolo-audio` e pubblicalo; tieni il diario in `diario/claude-audio.md`. Modifica solo i file del tuo tema; se serve una riga altrove scrivi nel diario `A <chat>:` con funzione e codice proposto. Prima di ogni pezzo e della consegna: `git fetch origin`, `git merge --no-edit origin/main`, `bash strumenti/novita.sh`, `node strumenti/sovrapposizioni.mjs <file>`. Commit con `git -c user.name=mengo1234 -c user.email=104265848+mengo1234@users.noreply.github.com commit`. Niente reset, push forzati, `git stash` semplice, modifiche alla configurazione Git, a `gh-pages` o alle copie altrui. Non unire su main e non pubblicare: lo fa la regia. Sul PC solo modifiche e prove Node leggere, senza browser né Vite; le prove in gioco girano sui Mac di GitHub e le lancia solo la regia. I moduli Node stanno nella cartella madre `C:/Progetti/Spigolo/node_modules`. Nessun acquisto, download pesante, dato personale o contenuto protetto. Comunica in italiano semplice e non chiamare finito ciò che non è stato visto o ascoltato in partita.

## Incarico
Tema H: voci, suoni e musica. Tuoi: `src/voce.js`, `voci-*.js`, `cast-voci.js`, `cadenza-voci.js`, `acustica-voci.js`, `profili-voci.js`, `misure-voci.js`, `regia.js`, `suono.js`, `suoni-gioco.js`, `armi-suoni.js`, `male-suoni.js`, `urti-suoni.js`, `animali-voci.js`, `schlager.js`, `public/voci`, `CREDITI_AUDIO.md`. Fabio vuole voci e suoni perfetti.

Leggi le sezioni 2 e 3 di `GIRO_CODEX.md`, `CREDITI_AUDIO.md`, `diario/voci-da-rifare.md` e `strumenti/incidi-voci.py`, poi lancia `node strumenti/censimento-voci.mjs`. Scrivi nel diario una tabella: suono o voce, quando si sente, come è prodotto, difetto, misura (livello, picchi, durata, silenzi, ripetizione), voto. Tu non puoi ascoltare: separa sempre ciò che hai misurato da ciò che va giudicato a orecchio.

Poi:
1. I tre suoni peggiori della discesa, partendo da neve, lamina e vento. Strati legati a velocità, spigolo, carico e tipo di neve, senza ripetizioni riconoscibili, con ritardo e costo misurati.
2. Voci. Verifica che cosa è già installato sul PC per incidere (Supertonic 3 è quello usato finora) senza scaricare modelli. Se manca, fermati su questo punto e scrivi nome, dimensione, fonte e licenza: serve il sì di Fabio. Se c'è, prepara dieci frasi campione con personaggi ed emozioni diverse, versione attuale e nuova affiancate, in una cartella e con una pagina HTML locale semplice per ascoltarle. Non sostituire le voci del gioco finché Fabio non le ha ascoltate.
3. Regia sonora: priorità fra voci, musica che si abbassa quando qualcuno parla, nessuna frase sovrapposta o ripetuta subito, spazio, eco e ostacoli. Poi l'aereo del tema F, dai fatti che manda con `vivo`.

I testi nuovi arrivano dal tema L: non inciderli finché il suo diario non li dà per fermi. Solo suoni originali o con licenza ridistribuibile, con fonte in `CREDITI_AUDIO.md`. Nessuna voce clonata da persone reali.

Fatto quando: prove Node o offline misurano livelli, saturazione, scatti e ripetizioni prima e dopo; `prove/spigolo-audio.mjs` accetta `prima` o `dopo`, usa `PORTA`, registra in `USCITE` l'audio di una stessa discesa e gira anche sulla versione vecchia. Spingi il ramo e chiudi riferendo hash, percorso assoluto dei campioni da ascoltare, misure, richieste a Fabio e limiti.
