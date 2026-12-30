# Regia online: da dove si riparte (30 dicembre 2026, ore 15:15)

Online: `spigolo-13ea33fbf33d`, main `9fd5c85d4`. Il prossimo aggiornamento si prepara su `claude/spigolo-consegna-3012-sera`.
Dentro finora: chiome-donne 17a751e96, fasce-poche 97f45c4fe, gazebi-accesi b4589af91, auto-passi 30f4d3017. Prove online: giro 52766402980.

## Come si lavora
- Niente prove sul PC di casa: solo `strumenti/giro-nuvola.sh` (Linux e Windows) e `strumenti/giro-mac.sh`, mai due giri sullo stesso ramo (il secondo annulla il primo).
- Chi consegna spinge `claude/spigolo-<tema>` con ultimo commit «PRONTO: …», prove e difetti nel testo. Su main e gh-pages solo la regia.
- Dopo ogni cambio al programma della gente: `windows:compila='node prove/gente-compila.mjs'` (al massimo 16 immagini).
- Obbligatorie sempre: costruzione, protetti-urti, bambini-salvi. Bambini, scuola sci e maestri mai bersagli.
- Il sito si pubblica con `strumenti/pubblica.sh` da main pulito, dopo il sì di chi gioca.
- Vota chi non ha fatto il pezzo. Sotto 9 resta lavoro aperto.

Capelli: ricci, trecce e lunghi sono tornati al taglio di prima (`TAGLIO_DI_PRIMA` in `src/persone-corpo.js`), i nuovi erano peggio. Da rifare meglio.

## In arrivo
- Berretti sospesi senza corpo: `claude/spigolo-berretti-sospesi`. È la prima cosa da portare.
- Prossimità 8256adbe7 (`claude/spigolo-sci-in-spalla`): mancano le foto della spalla che cede.
- Coda a quattro d5878c976: giro Mac 52766037647. Si porta se i tempi scendono e nessuno è calvo o senza corpo.
- Conducenti 82353bb85: foto dal giro Mac 52763025864, millisecondi da misurare sul PC (tetto 1 ms).
- Krampus: `claude/spigolo-krampus-camera`, poi `claude/spigolo-krampus-neve`. Mancano le foto.
- Tunnel: `claude/spigolo-ghiaccio-duro` 6658035b3. Mancano le foto.
- Armi: `claude/spigolo-armi-partita`, giro Mac 52764534541. Mollica: `claude/spigolo-mollica`. Negozio a passi 59125b4a4: da unire e riprovare.
- 426 letture per le frasi mute (neve, vernice, carne), tetto 83 MB.
- Fuori: bosco-fluido, sipario-corpi, giacca simulata, edifici magri (spenti in `src/magri.js`).

## Difetti più importanti
1. Ultra: festa circa 9 fps, discesa veloce circa 11, paese 17 (PC non del tutto libero).
2. Arrivando in paese il gioco non risponde per almeno 8 secondi; sul Mac 12-36 s arrivando in terrazza.
3. Nel dialogo coi Krampus uno copre la camera.
4. Vernice assente su auto, reti e vetri; specchi arancioni della compatta sotto la neve.
5. Caschi: 7 incastri della testa (1,7-9 mm). Toni mostra troppi denti; macchia verde-azzurra nei capelli di Volpe.

## Da misurare sul PC quando è libero
Conducenti, stoffe strette, arredi dei tunnel, paese a voci separate, festa e discesa contro la versione della mattina (dcfd323de).
