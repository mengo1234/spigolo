# Oggetti sulla terrazza · codex/mondo-oggetti-tavola

Base 2b30db6c, copia codex-mondo-abiti-npc. Main 01fb7b9e incluso. Preflight 20 e 21. Mencius ha esteso i due banchi in 46de6b1b. Verificata anche la lettura delle funzioni da quella revisione tramite git show. Scrittura limitata alla prova nuova e a questo diario.

## Evidenze del giro 52437174966

Negli originali panca al fotogramma 120 si vedono vassoio e posate in copione. In scena mancano anche berretti e occhiali mentre rimangono i gesti. In soccorre scena, più tardi nella stessa pagina, parte degli accessori è di nuovo visibile. Le due figure aggiunte dal copione hanno righe 86 e 87. Non sono la cameriera o i clienti con le posate.

Nei quattro JSON si ritrovano gli stessi 12 oggetti assegnati. Cameriera 10396, vassoio L, occhiali sole2, distanza 3,66458 m alla panca in entrambi i modi. La riga cambia da 69 a 49 senza conflitti. I clienti 10090, 10107, 10124, 10158 e 10192 hanno forchetta R e coltello L. Il 10430 ha la sola forchetta R. Ospiti davanti alla camera, entro 9 m e scritture osservate finite. La camera salvata coincide fra le pagine. Scarto massimo delle distanze alla panca inferiore a 2e-12 m, nel soccorso 0,446 m per la cameriera in movimento. La posizione finale della camera da sola non certifica quella usata nell'aggiornamento.

Il banco terrazza registra tramite renderBufferDirect solo geometrie con chi e ossa4. L'elenco oggetti deriva da p.cose. Non risulta quali InstancedMesh siano arrivate al disegno. Nessuna prova per attribuire il fenomeno ai vecchi NaN o a un errore delle ossa.

## Percorso e ipotesi

- src/terrazza.js assegna il vassoio. In src/movimenti.js, gesto-vassoio.js e gesto-tavola.js la posa prosegue anche se il materiale non passa. In src/persone.js Gruppo.attiva prepara le vasche prima di pronto. Persone.passo usa la camera ricevuta da Festa, posaCose valuta distanza, via, stato e presa, poi passa la matrice in coordinate mondo a Cose.metti.
- In src/persone-cose.js le tre forme vicine provengono da calici-vicini.js e posate-vicine.js. Non usano il caricamento differito di modelloVicino. La costruzione a passi resta distinta dalla preparazione grafica. Le posate vicine usano DataTexture 128×128. Il vassoio ha tre parti vicine, fra cui il vetro. Il conteggio delle istanze è compattato da istanze-piene.js. La sonda legge il posto logico con getMatrixAt e controlla visibilità, banda e passaggi in fuori-dal-campo.js.
- src/scena.js esegue Guardia.finisci, ritrae e Guardia.passo. La Guardia in src/guardia.js può rinviare la singola chiamata mentre prepara programma o immagini. A sipario aperto il budget ordinario è uno per quadro. Il banco aspetta gruppo.pronto e usa 24 passi iniziali. Con corri la simulazione può avanzare senza disegno. Il copione fa anche lavoro di preparazione supplementare. Un ritardo della Guardia è compatibile con le immagini, ma manca ancora la traccia dell'effettivo rinvio dei materiali nella pagina interessata.

## Prove

Node 24 senza browser, dalla radice della copia

```sh
node prove/mondo-oggetti-tavola.mjs --originali "C:/Users/Fabio/Documents/Codex/2026-12-28/new-chat/work/52437174966/immagini"
```

Passati confronto JSON e controllo CPU. Senza argomenti esegue la parte CPU. Esercita due pose campione del gioco a 3, 14, 80 e 3 m, le vasche vere e la stessa sonda con un contatore al posto del terminale WebGL. Guardia a freddo rinvia le sei parti vicine. Nel controllo isolato con programma pronto le mappe non ancora preparate trattengono le posate. Con immagini e programmi dichiarati pronti nel solo doppio CPU tutte passano. Questo esperimento riproduce un meccanismo, non identifica la causa sul Mac.

## Ripresa per il coordinatore

Con server di gioco già attivo, CHROME e cartella di destinazione nuova

```sh
node prove/mondo-oggetti-tavola.mjs --mac 5410 "$RUNNER_TEMP/oggetti-$GITHUB_RUN_ID-$GITHUB_RUN_ATTEMPT"
```

Il banco riutilizza le funzioni delle due prove senza modificarle. Due contesti, stessa sequenza e foto al 120. Nessun preriscaldamento aggiuntivo, nessuna forzatura di materiale, visibilità o camera oltre la regia originale. Il costo della raccolta può cambiare il tempo reale disponibile per lavori asincroni. Conservare anche i giri in cui il problema non ricompare.

Leggere indice.json, le foto, i JSON per campione e i file -corpi.json. Per panca 11 confrontare scena e copione a 0, 30, 60, 90, 120, 150, 180, 240 e 330. Controllare prima 10396, 10158 e 10192.

1. Camere registra tutti i passi di Persone durante il campione, prima della ripresa. Confrontare scarto, occhio e matrice con finale. Piccoli scarti di proiezione possono dipendere dalla nitidezza.
2. Visto, mosse e matrici distinguono nascondi, assenza della presa e istanza a scala zero. Verificare anche la posizione px e la profondità ndc. Catena, livelli, count e materiale distinguono i motivi di esclusione. Campo include anche passaggi secondari.
3. Rinvii conta i rifiuti osservati di vede o suoTurno nella passata principale senza miniature. Fila e corso sono indizi aggiuntivi. Se le stesse parti prima rinviate vengono inviate più tardi, il ritardo è localizzato. Se non arrivano richieste, investigare prima istanze, campo e camera. Una chiamata inviata è di gruppo e non prova che i pixel del singolo oggetto fossero visibili.
4. Solo con conferma di un ritardo, proposta per Mencius di conservare sempre la foto originale e affiancarle un controllo separato dopo la disponibilità delle parti richieste, con termine massimo e segnalazione esplicita di eventuali rinvii. Evitare di disattivare Guardia o forzare la visibilità. Nessuna patch applicata ai banchi condivisi.

Mac, browser e workflow non eseguiti in questa copia.
