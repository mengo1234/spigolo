# Gente nuova: visi, capelli, barbe e media distanza in un ramo solo

Ramo `claude/spigolo-gente-nuova`. Ordine delle unioni: visi, barbe, chiome-folte, visi-passanti, media-distanza (poi gente-media), la main in arrivo (`claude/spigolo-consegna` 4b42ecd4), barbe votate 45e024c9.

## Conflitti, e che cosa si è tenuto
- **visi** · `persone-corpo.js`: gli import di main e quelli del viso; il volume dei capelli lo dà `gonfia()`, via `chiomaPiena`. `una-copia.js`: main.
- **barbe** · nessun conflitto.
- **chiome-folte** · `corpi-pista.js`: il taglio viene da `chiomaPista`, la gamba da `tagliaGamba` di main. Tolto `BARBE_LONTANE`: le barbe l'avevano eliminato apposta.
- **visi-passanti** · `persone-guardaroba.js`: corporatura robusta, tinte d'origine per pelle, capelli e iride, barbe a quote con la tinta calda più scura; un giovane coi capelli grigi li ha castani, o del colore della sua origine. `corpi-pista.js`: restano `figuraPista` e `unoDiPista`. `visi-studio.html`: le luci delle barbe si chiamano `luciBarbe`. `persone-ossa.js`: `piede()` è di main.
- **media-distanza** · `corpi-pista.js`: figura media insieme a capelli scoperti e testa vera. L'unione automatica aveva scritto `conMedie` due volte: copia tolta.
- **consegna** · `corpi-pista.js`: zaini nuovi insieme alla figura media. `persone-guardaroba.js`: il petto torna nella corporatura e l'abito di chi serve al banco resta.
- **luce dei visi** (dodici-meglio bf14fa54) · `persone-corpo.js`: vale la formula nuova, il viso prende solo la luce della scena; resta che le parti con la barba rasata non si arrossano al confine dell'ombra.
- **capelli votati** (chiome-folte 665797fd) · `persone-corpo.js`: resta la formula della luce; dei capelli entra la fascia chiara del cielo più forte.

## Donne: tutto come su main, per ora (voto 5 di Fabio)
- Capelli di donne e bambine: i tagli di main in `capelli-donne.js` e `telo-donne.js` (copia, meno le parti rimaste uguali). Chi li porta ha `prima: 1` nel capo. Interruttore: `DONNE_PRIMA` in `scelta-chioma.js`.
- Viso delle donne adulte, nonne comprese: niente tratti scolpiti e niente testa vera da vicino. Interruttore: `VISI_DONNE_PRIMA`, stesso file.
- Quando arriva la versione nuova si mettono a `false` e si tolgono i due file.
- Non è identico al pixel: attaccatura, orecchie e luce della pelle sono in comune con gli altri e sono quelle nuove.

## Difetti nati dall'unione, corretti
- Lo zaino ora si cuce sulla giacca di chi lo porta e senza giacca non nasce: la figura a media distanza cadeva. Usa quello rigido (`zainoGente`).
- `visi-vicini.js` cadeva con una figura senza guardaroba (prove dei bastoni e del cambio di presa).
- `prove/visi-studio.html`: persa una graffa unendo i visi e le barbe, la pagina non partiva.

## Prove Node verdi
testa-nuova-conti, facce-gente, barbe-bocca, barbe-luce, spigolo-chiome-conti, spigolo-chiome-forma, capelli-vicini, visi-passanti-conti, gente-media, protetti-urti, zaino-gente-misure, guscio-gente, gambe-dritte, bastoni-corpo, cambio-presa, carne-fresca, occhiali-misure, scansa, capelli-berretti, bc7-conti.

## 30 dicembre, dopo il primo foglio delle facce
- **Difetto dell'unione:** in `capelli-donne.js` mancava `dietroOrecchio`, e i capelli raccolti da vicino facevano cadere la cucitura. Ora `prove/tagli-cuciti.mjs` cuce tutti i 26 tagli ai tre livelli.
- **Chi gioca e il maestro** come su main: tolto `chioma-mia.js`. Li rifà claude/spigolo-viso-bomba.
- **Bambini:** unito 47be812a.
- **Labbra aperte:** la forma degli anni (1,05 mm) e la testa di piero (0,91 mm) staccavano le labbra fino a 2 mm. `src/labbra-chiuse.js` le riporta a contatto quando la testa nasce; `prove/labbra-chiuse.mjs` lo misura (massimo 0,2 mm).
- **Nonni:** una seconda testa vera conta di più e i tratti si staccano dal mezzo (`visi-donne.js`).
- **Capelli chiari:** meno lustri al sole, bianchi più bassi, ciocche dei tagli corti più sottili (820 guide invece di 520).
- **Ombre nere dei ciuffi:** erano dello studio, 1 mm per punto d'ombra contro i 2,7 cm del gioco in Ultra. `luci-visi.html` ora usa la finezza del gioco (`?ombre=fini` per quella di prima).
- **Foglio secco sul PC:** `node prove/luci-visi.mjs <cartella> 'tipo#seme=Nome,…' secco`, con `ANGOLO=gl` e `PROFILO=<cartella>`: due minuti. Con D3D11 tre minuti non bastano per la prima persona.
- **Restano:** il collo del nonno sfuma a puntini nel maglione; la macchia rossa sulla guancia delle donne c'è anche su main. In partita non è ancora stato visto niente.

## 30 dicembre, ramo unico `claude/spigolo-gente-tutta`
- **Dentro:** primo gruppo, passanti, dodici, viso di Bomba, donne e anziani, corpi e giacca. Fuori: la chioma da vicino delle donne.
- **Collo:** dove c'è una maglia (`colloEntra`) il collo della testa vera scende tre centimetri di più, e il corpo perde i triangoli che la testa copre (`testaInFondo`). La regola va per punti, come negli elenchi corti di `fasce-lontane.js`: per triangoli ne restavano quattro in più. Prove: `collo-testa`, `collo-anziane`.
- **`suo(7).x` si legge solo con `colloG()`:** un metro in meno vuol dire «infilato nella maglia».
- **`pari.json` e `pari.bin`** vanno rifatti (`strumenti/volti-nuovi/pari.mjs`) ogni volta che si aggiungono teste: se no il viso da lontano è un altro.
- **Aperto: D3D11.** `gente-compila` è verde su Linux ma sul PC «vero» e «con ferite» non si collegano, con messaggio vuoto. Succede anche su main delle 12:19. Si vede in 10 s su Windows di GitHub: `giro-nuvola.sh <tema> windows:compila='node prove/gente-compila.mjs'`. Linux da solo non basta.
- **Aperto:** labbra-chiuse 0,36 mm contro 0,35; teste degli uomini fino a 15,1 centesimi della statura (figure-misure); ciuffo davanti all'orecchio di anni80 235.
- **Visto** nello studio sui Mac, a mezzo busto. Non visti insieme: figura intera e partita.
