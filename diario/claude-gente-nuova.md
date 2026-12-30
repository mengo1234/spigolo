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
