# Racines e il Passo Giovo

A rifugi: dopo la richiesta di usare i nomi reali, `src/insegne.js` risolve anche i vecchi soprannomi. Le chiavi non cambiano. In `src/disegni.js` le scritte rispettano i margini della tavola e le lettere spaziate delle facciate. `src/rifugi-veri.js` aggancia le lavorazioni di [malghe e alberghi](codex-malghe.md), [Tenne](codex-tenne.md) e il ristorante di monte.

A mondo: in `src/mondo.js`, `src/cartelli.js`, `src/bancone.js` e `src/sopravvivi.js` applico lo stesso nome nei punti in cui era già prevista la traduzione. Da `src/aperto.js` e `src/paese.js` richiamo l'appoggio della [passerella a valle](codex-valle.md) e la costa sotto la terrazza dell'Enzianhütte. Il sentiero attraversa i due gradoni senza cambiare la quota della baita o della strada.

A impianti: in `src/stazioni.js`, `src/veicoli.js` e `src/biglietteria.js` ho raccordato piazzale, tornelli, passaggi vetrati, porte e appoggi. `src/facciate-impianti.js` ospita le aperture della Malga Calice, i vetri e gli argani delle rimesse di Enzian e Rinneralm. Le nuove soglie e le vie di corsa sono controllate in `prove/facciate-impianti.mjs`.

## Quali cose si riconoscono

- Il nome pubblico della chiave cartografica Bergrestaurant Rinneralm è Summit Mountain Club. La malga Rinneralm e l'impianto Rinneralm restano distinti dal ristorante. In `src/rinneralm-facciata.js` le sale si vedono dietro due ordini di vetri, il timpano si piega sulle saette e l'ingresso è segnalato dal parapetto. `src/segno-racines.js` descrive un profilo per il vetro della stazione e per il rilievo di `src/summit-insegna.js`.
- Nelle [35 scritte dei 14 locali](../prove/insegne-vere.mjs) e negli altri cartelli i simboli sono ricostruzioni originali a partire dalle forme visibili. I file e le fotografie dei siti restano fuori dal gioco. [Fonti dei nomi](codex-identita-rifugi.md) e [panorami del comprensorio](codex-panorami.md). Google Street View ha restituito HTTP 429. I panorami alternativi includono immagini di stagioni e anni diversi. Per il Summit ho usato la fotografia invernale recente, perché il panorama con il vecchio edificio mostra tutt'altra copertura.
- Le indicazioni di luogo sono reali. Spessori, profondità e retro non visibili sono stimati. A Kalcher-Alm la lettura della vecchia targa è 1850 m mentre la scheda turistico-sportiva riporta 1840 m. Nel gioco resta la prima sulla tavola. Il profilo della targa del Tenne e il posizionamento di alcune lettere sono interpretazioni.

- Alla Panorama-Hütte, `src/panorama-passo.js` riprende la coppia di finestre suddivise in sedici vetri, le imposte verdi interne accostate, le insegne sovrapposte e il segnale di quota sul passo. La tavola appesa sotto il portico raffigura un riassunto delle piste del gioco.

## Verifiche

`prove/rifugi-studio.mjs` e `prove/stazioni-studio.mjs` ripetono le stesse viste in WebGL. I fogli con due colonne mostrano il prima a sinistra. Il piano neutro dello studio non riproduce il terreno né la luce della partita. Verificare su Pixel i riflessi del vetro, la lettura dei caratteri da lontano e i tempi di ingresso nel piazzale. Le finestre più alte usano ancora interni disegnati a strati e le viste laterali non sono tutte misurate.

I 96 scatti iniziali degli edifici e degli impianti sono riuniti nei fogli `codex-rifugi-*.jpg` e `codex-impianto-*.jpg`. I voti dopo il rifacimento si riferiscono ai particolari visibili negli studi. Il test `prove/panorama-passo.mjs` controlla la distanza dal legno e dai vetri in 70 punti. Nel modello del passo, dopo aver distanziato la targa BAR da quella delle due lingue, si contano 28.781 triangoli di base e 89.837 di particolari in 10 celle.
