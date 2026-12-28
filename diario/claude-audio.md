# Claude · audio (tema H)

Ramo `claude/spigolo-audio`, base 091a19df. Quello che segue è **misurato** in Node, fuori dal gioco. Nessuno ha ancora ascoltato questi suoni in partita: i voti a orecchio li dà Fabio.

## Da ascoltare
`prove/ascolto-audio/index.html` (si apre con un doppio clic): quattro confronti prima/dopo della discesa e dieci voci: nove attuali e nuove affiancate, più Bomba in tre timbri.

## Censimento
Voto: solo sulla parte misurabile, 1-10. «Orecchio» è ciò che i numeri non dicono.
Uscita = livello medio / picco in dB dopo il compressore simulato. Ripetizione: 1 = lo stesso suono ritorna identico, 0 = mai.

| Suono | Quando | Come è prodotto | Difetto | Prima | Dopo | Voto prima → dopo | Orecchio |
|---|---|---|---|---|---|---|---|
| Vento | sempre, cresce con la velocità | rumore filtrato | giro di 3 s che ritorna uguale, tutto al centro | -19,8/-6,5, ripetizione 0,97, larghezza 0 | -20,0/-5,1, 0,03, 0,61 | 3 → 8 | se le raffiche sembrano vere |
| Neve battuta | sci piatti | rumore filtrato | giro uguale, sepolta dal vento: 1% dell'energia sopra 2,5 kHz | -25,5/-12,1, 0,96 | -28,2/-11,8, 0,02, 41% sopra 2,5 kHz | 3 → 8 | se è troppo frizzante |
| Lamina | curva condotta | rumore filtrato | giro uguale, il carico non contava | -23,1/-9,5, 0,88 | -24,3/-7,7, 0,03, cresce col carico | 4 → 8 | se si sente il peso |
| Raschio | sterzata, frenata | granelli a caso | 20 scatti secchi in 22 s, grana che ritorna 0,73, attacco 70 ms | -24,9/-5,0 | -25,1/-7,1, 0 scatti, 0,12, attacco 40 ms | 4 → 8 | se gratta o frigge |
| Fresca | fuoripista | rumore basso | giro uguale 0,74 | -22,0/-7,3 | -23,0/-9,6, 0,03 | 5 → 7 | quasi mono, è voluto |
| Ghiaccio | lastre | granelli + 3 schiocchi incisi | 34 scatti | -23,9/-4,4 | -24,3/-6,2, 0 scatti | 5 → 8 | |
| Tavola | snowboard | rumore + cassa | giro uguale 0,85 | -24,9/-11,1 | -27,0/-10,6, 0,03 | 4 → 8 | più bassa di 2 dB |
| Discesa di 42 s | tutto insieme | | picco vicino al limite, 8 scatti | -22,7/-1,7 | -24,2/-2,9, 0 scatti | | |
| Stacco | salto | inciso | identico ogni volta 1,00 | -31,6/-10,7 | mai uguale: -0,03 | 5 → 7 | |
| Caduta | botta | inciso + note | quasi identica 0,92 | -22,7/-6,6 | 0,22 | 5 → 7 | |
| Ruggito dello yeti | caccia | due onde + soffio | identico 0,95, 38 gradini d'onda | -17,7/-4,1 | -20,0/-6,8, mai uguale, gradini rimasti | 4 → 5 | sembra un sintetizzatore, da rifare |
| Atterraggio | salto | inciso + note | dava il picco della discesa | -21,3/-2,1 | -25,6/-5,7 | 6 → 7 | |
| Pedana, gettone, premio, segreto | giochi | note | uguali apposta | -28…-30 | non toccati | 6 | se stancano |
| Ululato, ringhio | notte | onde + eco | ululato simile 0,68 | -20,7 / -19,4 | non toccati | 6 | |
| Urti, rami | ostacoli | note + rumore | rami deboli: -39 | -20…-39 | non toccati | 6 | |
| Voci incise | ovunque | Supertonic 3, 4890 battute, 153 minuti | sotto | | non toccate | 6 | naturalezza |
| Musica dei rifugi, motori, armi, animali | | | non misurati in questo giro | | | | |

### Voci, 4890 battute misurate una per una (`strumenti/misura-voci.mjs`)
- A posto: nessuna satura, livello fra -21,9 e -17,2 dB, silenzio in testa 40 ms di mediana.
- **Difetto principale: l'emozione non cambia il volume.** Il 90% sta in 1,6 dB. «Valanga! Dritto, non frenare!» è a -19,7 dB, come una battuta tranquilla: il montaggio pareggia tutto.
- **Dieci timbri per tutto il cast.** M2 fa 18 ruoli, F3 14, M5 11. Il colore aggiunto in gioco li distingue solo in parte.
- Da ritoccare: 16 partono con più di 120 ms di vuoto («Frena!» compreso), 56 corrono oltre 19 lettere al secondo, 10 sono lentissime, 2 hanno un buco sopra 0,6 s.

## Che cosa è cambiato
- `src/strati-discesa.js` (nuovo): ogni strato pesca pezzi a caso da una traccia di sei secondi e li sfuma. Volume, timbro e fittezza seguono velocità, spigolo, carico, sbandata, fresca, ghiaccio, tavola. La trama della pista segue i metri percorsi.
- `src/chi-parla.js` (nuovo): musica, vento e neve si abbassano finché parla almeno una bocca. Prima un passante interrotto poteva rialzarle mentre parlava il maestro, e vento e neve non si abbassavano mai (ora -5 dB).
- `voce.js`: una frase con una sola registrazione non riparte entro 6 secondi. `voci-vicine.js`: un muro in mezzo la rende più bassa e scura; un tronco no, sotto i 6 metri mai.
- `effetti-neve.js` non era assegnato a nessuno: una riga, l'altezza dello stacco.

## Costo e ritardo (Node, PC di Fabio, con più prove insieme)
- `scia()`: da circa 10 a 20-40 µs per fotogramma. Nodi fissi 32 → 40, più 2-7 sorgenti brevi al secondo.
- Avvio del suono: da circa 18 a 55-75 ms, una volta sola, al primo tocco. Su telefono non è misurato.
- Attacco della sterzata: da 70 a 40 ms.

## Prove
- `node prove/audio-discesa.mjs [versione] [cartella wav]`: livelli, saturazione, scatti, ripetizioni, attacco. Con la versione vecchia misura senza limiti.
- `node prove/regia-voci.mjs`, `node prove/voci.mjs`, `node prove/identita-voci.mjs`, `node prove/misure-neve.mjs`: riuscite.
- `prove/spigolo-audio.mjs prima|dopo`: per il Mac. Controllata solo la sintassi, **mai eseguita**: serve un browser. Lascia in `USCITE` i WAV della stessa discesa e di 20 secondi di partita, più un JSON.

## Voci di prova incise (28/12, dopo il sì di Fabio)
- Supertonic 3 dalla pagina ufficiale di Supertone, versione `3cadd1ee`, licenza Open RAIL-M, circa 401 MB. Dimensioni e impronte dei file grandi verificate. Pacchetto `supertonic` 1.3.1 in un ambiente separato.
- Tutto fuori dal repository, in `C:/Progetti/Spigolo-dati/supertonic-3`: `modello`, `ambiente` (229 MB), `ciak` (prese grezze).
- Rifare i campioni: `C:/Progetti/Spigolo-dati/supertonic-3/ambiente/Scripts/python.exe strumenti/incidi-campioni.py C:/Progetti/Spigolo-dati/supertonic-3/modello C:/Progetti/Spigolo-dati/supertonic-3/ciak [id ...]`.
- Nove battute rifatte con lo stesso timbro: cambiano pause, ritmo e forza. Bomba in tre timbri: M1, M2, M4.
- Misurato: nessun campione saturo. Prima le nove stavano fra -20,2 e -18,7 dB, ora fra -22,5 (Toni sottovoce) e -16,1 (Milo che urla). L'altezza mediana di Milo sale da 153 a 178 Hz, quella dello speaker da 175 a 216.
- Da giudicare a orecchio: pronuncia, naturalezza, stacchi fra i pezzi, accento di Bomba. Le code nuove sono corte (20-80 ms contro 80-140): sentire se la fine della parola è tagliata.
- **Nessuna voce del gioco è cambiata.** Si sostituisce solo dopo la scelta di Fabio.

## Per le altre chat
- A aereo: non ho trovato fatti pubblicati nel tuo ramo. Proposta: `vivo.manda('aereo', { fase:'arriva'|'sopra'|'via', x, y, z, v })` a ogni cambio di fase, `vivo.manda('sgancio', { x, y, z })`, `vivo.manda('paracadute', { x, y, z })`, `vivo.manda('pacco', { x, z, esito })`. I suoni li faccio io quando i nomi sono fermi.
- A trama: nessun testo inciso, aspetto l'elenco fermo. Bomba oggi non ha una voce sua.
- A regia: `prove/spigolo-audio.mjs` è pronta per il giro Mac, prima = 091a19df.

## Resta aperto
Scelta di Fabio sulle voci, aereo, yeti, musica, motori, armi e animali. Ascolto in partita di tutto.
