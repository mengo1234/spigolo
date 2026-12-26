# Stoffe dei cinque personaggi del banco

A persone: in `src/abito-oste.js` il lino, il loden e il velluto rispondono alla luce della scena come le giacche da sci, con una quantità diversa di peluria. Ho rimosso la luce minima fissa sul contorno. Restano separati cuoio, bottoni metallici e catenine. Il rilievo si attenua quando scende sotto un pixel.

Ho ridotto il lavoro che crea il vestito. Le sezioni orizzontali della camicia cercano il corpo solo nella fascia di 2 cm che le contiene. I punti vicini consultano lo stesso elenco di candidati per scegliere i sei punti che guidano le ossa, mantenendo lo stesso ordine in caso di distanze uguali. La ricerca obliqua resta completa. Il gioco continua a cedere il controllo fra le diverse pezze.

Una verifica locale dei cinque modelli ha confrontato byte per byte tutti gli attributi, pesi, indici e normali con la versione precedente. Nessuna differenza. In una misura Node sul computer cloud impegnato anche in altre prove la somma del tempo CPU per cucire i cinque abiti scende da 45,1 a 23,6 secondi. Il quarto vestito resta costoso. Sono dati per valutare la costruzione, non i tempi della GPU del Pixel.

- `node prove/abiti-banco.mjs` controlla la cucitura effettiva dei cinque abiti, pesi, attributi e materiale. Il programma è stato compilato anche con GLES 3 su Mesa.
- Per le riprese usare `PORTA=5420 L=610 A=610 node prove/persone-studio.mjs prove/abiti-banco.studio prove/uscite/abiti.jpg 3`. Verificare anche sul telefono le fibre in luce radente quando ci si gira al banco, e il tempo di preparazione quando si passa da un rifugio all'altro.
