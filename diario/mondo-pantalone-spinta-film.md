# Pantalone, copione Mac

Ramo codex/mondo-pantalone-spinta-film da 584dbe91. Preflight 53. Solo prove/mondo-pantalone-spinta-film.mjs e questo diario.

Usare lo stesso file di prova per entrambe le versioni. È sufficiente lanciarlo dalla copia del ramo del banco, puntando ai due server locali, prima af507314 e dopo 584dbe91. Con due cartelle di esecuzione impostare USCITA_PANTALONE allo stesso percorso assoluto dedicato. CHROME come nel banco spinta. Esempio con porte da adattare ai server già attivi

    PORTA=5410 ANGOLO=metal node prove/mondo-pantalone-spinta-film.mjs prima
    PORTA=5411 ANGOLO=metal node prove/mondo-pantalone-spinta-film.mjs dopo

La prova cerca il blocco del collare nel modulo servito. Il coordinatore seleziona i commit esatti. Spinta a 3 m/s, tasti 12 e 40, da 0 a 71 senza salti di simulazione. Due viste per la stessa posa ai passi 040–045 e 066–071. Il maestro reale viene trasferito nella scena libera solo durante la sua passata, con il proprio equipaggiamento e le stesse istruzioni di spinta. Si controllano proiezione, trasformazioni di tutte le ossa, gambali, comandi e inquadrature per ciascuna coppia. Tolleranza sul percorso camera 0,1 mm e 0,00002 rad prima di riapplicare la camera della prima passata.

In prove/uscite/mondo/pantalone, salvo variabile, sono previsti 48 PNG interi per versione, due JSON e 48 schede di confronto 2× con le variazioni di almeno 23 livelli di canale in ciano, arancio prima in giallo e dopo in rosa. Iniziare da confronto-tu-recupero-066.png e dal profilo 040–045. I conteggi primaPx, dopoPx e variati usano due zone proiettate sopra il riflettente. Includono possibili occlusori, non misurano millimetri né isolano il contorno del pantalone. Sul maestro lo scarpone è rosso, leggere principalmente contorni e ingombro. Foto originali conservate senza segni.

Windows, node prove/mondo-pantalone-spinta-film.mjs --secco superato per 48 inquadrature, compresi rifiuto di una posa alterata e di una camera traslata. Nessun browser, Mac o workflow. Render, acquisizione PNG e schede da verificare sul Mac.
