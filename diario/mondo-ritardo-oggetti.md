# Prima comparsa degli oggetti a tavola

codex/mondo-ritardo-oggetti da 0a08eea2. Preflight novita.sh fuori copia, main incluso, PR e sovrapposizioni controllate. I rami tavoli, mac-tavoli-a, tavoli-angoli e terrazza-strumenti hanno lo stesso contenuto della base per prove/mondo-oggetti-tavola.mjs. Solo quel banco assegnato, prove/mondo-ritardo-oggetti.mjs e il diario. Nessun cambiamento a Guardia, gioco, camere o script Mac.

## Originale 52444325733

prima/terrazza-strumenti.EuTjtlYq/originale, visibilita.tsv e 18 JSON della panca alle 11. Verificate 216 righe. Le sei forchette e i cinque coltelli di scena hanno matrici valide, sono attivi, ricevono richieste ma zero invii al passo 120. Stessa camera nei due aggiornamenti osservati, scarto zero. Nessuna attesa del modello. Nel copione sono completi già al campione 60.

Nel passaggio principale della scena al 120 e 240 i materiali 875 e 880 sono in corso, fuori fila, vede falso, nessun veto osservato di suoTurno. Le mappe 370 e 372 non sono ancora in provate. Al 330 passano tutte le parti delle posate e le mappe sono pronte. Primo invio osservato dopo il 240 ed entro il 330, quindi tra oltre 8 e 11 secondi simulati. I campioni separati non escludono transitori. Al 120 la scena ha 76 preparazioni in corso e il copione zero. Guardia.vede rinvia le risorse non pronte e la finalizzazione è contingentata. I dati non separano attesa del programma, sincronizzazione GPU e preparazione delle immagini.

Vassoio 10396 completo al 90 nel copione. Nella scena al 120 e ancora al 330 è inviata solo la parte 22. Le parti 932 e 864 risultano in corso e rinviate, anche senza mappa. Un invio parziale non dimostra che si veda il supporto. Ai campioni successivi cambia la ripresa. Nessuna prova che il difetto sia permanente. Gli identificativi dei materiali valgono solo in questa esecuzione.

## Ripresa Mac

Con Vite e CHROME come nel banco precedente, cartella nuova. Nessun lancio da Windows.

    node prove/mondo-oggetti-tavola.mjs --ritardo 5410 "$RUNNER_TEMP/ritardo-$GITHUB_RUN_ID-$GITHUB_RUN_ATTEMPT"

Due contesti indipendenti sulla sola panca alle 11. Conserva i 24 passi iniziali (numerati da -24 a -1, senza tempo simulato) e i passi 0..359. Una foto per contesto al passo 120, stessa funzione ed esatti controlli originali. Nessun riscaldamento extra né attesa di materiali. Solo dopo il giro, se incompleto, continua al massimo fino al 720. La modalità --mac precedente resta distinta. Il costo della raccolta più fitta può cambiare i tempi asincroni. Non si presume identità dei pixel fra esecuzioni.

comparsa.tsv riporta primo invio parziale o totale, primo completo, primo completo con centro in quadro, stato a 120, recupero e prima ricaduta. ND indica evento non osservato. ritardo.json registra per passo e parte motivo, invio, centro, materiale, stato mappa, fila e corso. I numeri non negativi sono trentesimi di secondo del banco. Non confondere posto logico e indice fisico dopo soloPiene. Controlliamo matrice logica, gerarchia e invio della maglia condivisa, senza certificare i pixel o le occlusioni.

Node superato senza browser. --secco confronta la sequenza, simula 384 ingressi per contesto sul passo originale e verifica l'unico scatto al 120. --archivio CARTELLA_ORIGINALE incrocia TSV e JSON, riporta solo gli istanti campionati. Senza argomenti passa la sonda CPU a freddo e a caldo.
