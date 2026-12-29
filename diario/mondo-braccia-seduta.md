# Traiettoria locale delle braccia durante l’allaccio

Ramo codex/mondo-braccia-seduta da 65841987. Main 01fb7b9e compreso. Controlli iniziali e finali su novità, PR, sovrapposizioni e rami Claude recenti rispetto alla base comune. Ripetuti fetch e merge dopo un errore DNS transitorio. Tre file nuovi. Nessun aggancio nel gioco, nessuna modifica a sorgenti esistenti, shader o pesi della folla. La funzione globale del ramo antenato resta inattiva.

## Soluzione verificata in memoria

Il polso deve uscire di lato dal fianco, passare sopra il ginocchio e ridiscendere alla cinghia. La prima traiettoria provata tagliava ancora la coscia fra i campioni 15 e 29 su 32 del vicino. Ho anticipato l’apertura del gomito e alzato l’avambraccio. Il modulo ricostruisce sette campioni interni usando l’originale modellatore di maniche e guanti, spalle sul segmento 7–6, omero di 285 mm e avambraccio di 250 mm. Conserva le due pose estreme. Interpola con una cubica solo la differenza di posizione e normale rispetto all’interpolazione lineare della maglia. I campioni sono dati CPU del solo braccio, nessun nuovo morph o peso. La posa 8 non entra nel calcolo.

A tre secondi nel rientro della 87 la variante iniziale compensava i pesi laterali solo sulle braccia. Prolungando la prova a cinque secondi ricompariva il contatto fra guanto e coscia al quadro 130 a 30 Hz e 260 a 60 Hz. Il difetto compare anche sulla base azzerando 6 e 7. La versione consegnata lascia i pesi laterali invariati e, durante il rientro, allarga i polsi fino a 9 mm secondo il cambio di appoggio. Lo spostamento si attenua lungo la manica e si azzera sulla spalla.

## Prova ripetibile

Node 24 dalla radice con `node prove/mondo-braccia-seduta.mjs`. Solo per leggere il costruttore interno la prova espone tre nomi in una seconda importazione di folla.js in memoria. Nessuna sostituzione delle funzioni del gioco. Regia ordinaria di AltriSciatori e pesi letti dopo muoviFermo.

- Taglie 8 e 9, livelli 0, 1, 2. Per maglia 33 campioni in andata per ciascun peso di seduta 1, 0,87, 0,93, 0,99 e 33 al ritorno pieno. A metà 7→6, dalle 159, 120 e 73 coppie iniziali per i tre livelli a zero su entrambe le taglie. Su tutta la griglia nessun incrocio rilevato di guanti o maniche contro gambe, scarponi, tavola inclusi attacchi, casco, viso o maschera. Nelle 33 pose piene verificate 92400 facce non degeneri fra i sei modelli, senza inversioni rispetto alle normali.
- Regia taglia 8, identità 3, 45 e 87 a 30 e 60 Hz, due secondi di allaccio e tre di guarda. Inclusa la 45 dopo un secondo da seduta per i primi 0,5 s di chiusura. 1395 quadri per livello, nessuna coppia nei gruppi verificati. Nella 87 vicina a tre e cinque secondi la base presentava otto coppie a ogni frequenza. Sul vicino a 1,5 e 2 s lo scarto massimo fra mano e cinghia è 4,765 mm.
- Per ogni passaggio controllati pesi invariati, posizioni e normali identiche fuori dai due gruppi di vertici braccio e guanto, compresi busto, orlo, bacino, gambe, scarponi e tavola. Verificati anche isolamento di due istanze, ripristino degli estremi e geometria condivisa intatta. Gli incroci orlo–gambe già presenti nella base restano invariati.

## Raccordo da valutare separatamente

Solo sulle maglie ferme con tavola. Preparare una volta per geometria e livello con preparaBraccia(g,lod,F,parte,pose,cuci). La prova mostra come comporre cuci con i due bracci originali. Usare un’istanza per persona e livello e i suoi attributi privati di posizione e normale su una geometria di proprietà dell’istanza. Lasciare intatti gli attributi relativi e i pesi originali. Non applicare insieme maniAllaccio di 7720dd02. Chiamare aggiorna(w,rientro) con i pesi visivi originali. Nel banco rientro vale true durante guarda dopo l’allaccio, false nelle altre fasi. Il chiamante dovrà distinguere il rientro dalla normale sosta, gestire il termine della correzione senza scatti, il cambio di forma e il rilascio delle risorse.

Limiti. Il modulo non è collegato. Due attributi privati interi Float32 a tre componenti costano 24 byte per vertice per istanza e livello, oltre alle tabelle riutilizzabili. Da misurare sul Mac caricamento, copie GPU e invio degli aggiornamenti. L’apertura laterale non ricalcola le normali della piccola deformazione aggiuntiva. Nessun controllo di autocollisione del tessuto o della visibilità dei raccordi. Nessun browser, workflow o voto. Riprendere la 45 da seduta di profilo e a tre quarti, la 87 da 2 a 5 s e l’uscita dal rientro, con attenzione a spalla, polsino, cinghie e cambi di dettaglio.
