# Il rientro delle mani durante il dialogo

A persone: in `src/movimenti.js` ho aggiunto gli agganci alle conversazioni in piedi, a quelle da seduti e all'uscita dalla sola conversazione seduta. Resta attivo il bicchiere di `gesto-sorso.js`. Nessun intervento su voce, bocca, sguardo o lettura della fotocamera.

In `src/conversazione.js` il polso si distende sopra le assi, il palmo ruota prima del rientro e le dita si aprono prima di ritirarsi. La mano segue la differenza di 15 mm tra il tavolo largo e quello da birra. La variante stretta si riconosce solo alla distanza dalla mezzeria definita in `Terrazza.posto`, 53 cm. Il braccio che porta il bicchiere rimane al gesto del sorso. Alzandosi, le mani si liberano prima che il bacino si raddrizzi. Dopo 420 ms la corsa riprende il pieno controllo delle braccia. In piedi si piegano leggermente i gomiti per far posto al piumino, si sfalsano le braccia conserte e si passa lateralmente quando i polsi si staccano da dietro la schiena.

## Misure ripetibili

`node prove/contatti-conversazione.mjs` usa le maglie del livello vicino cucite sui personaggi e le quattro matrici pesate di ogni vertice. Cinque persone, tre sequenze D3 ciascuna, in piedi e sedute. Quindici alzate con fuga di lato o indietro. Si simulano 30 quadri al secondo, campionando le mani sul tavolo a 10 Hz e a ogni quadro durante l'alzata. La prova considera il bordo alto delle assi di `edile.tavolo`, compresa la tolleranza di 2 mm. Le quote sono in millimetri, positive sopra il piano.

| Fase e parte | Prima | Dopo |
| --- | ---: | ---: |
| Da seduti, dita | −50,1 | +0,7 |
| Da seduti, palmo | −13,6 | +36,4 |
| Da seduti, manica | −18,0 | +12,1 |
| Alzata, dita | −135,6 | +19,5 |
| Alzata, manica | −37,2 | +8,2 |

Durante l'alzata il picco di rotazione locale, riportato a 60 Hz, scende da 14,1° a 12,3° per il braccio, da 17,9° a 15,9° per il gomito e da 15,8° a 13,5° per il polso. La clavicola conserva i suoi 0,57°.

Il controllo avambraccio-busto campiona a 5 Hz l'inviluppo convesso del vestito in sezioni orizzontali da 16 mm con 16 direzioni per sezione. La manica entrava nell'inviluppo fino a 83 mm durante D3, ora circa 13 mm. Resta un contatto stimato di 18 mm per la mano che torna al fianco durante l'attesa. Il metodo può includere lo spazio vuoto tra le pieghe e non misura puntualmente le intersezioni dei triangoli, il movimento del tessuto nello shader o l'effettivo contatto con le teste delle viti.

Per i confronti in studio usare lo stesso copione sulle due revisioni con `PORTA=5420 L=610 A=540 node prove/persone-studio.mjs prove/contatti-conversazione.studio prove/uscite/contatti.jpg 3`. La lastra neutra riproduce la quota di servizio del tavolo pesante. Rivedere sul telefono la rotazione al cambio di direzione e l'apertura dei polsi da dietro la schiena. Altri controlli Node in `prove/conversazione.mjs`, `prove/scatto-seduto.mjs`, `prove/gesto-corsa.mjs`, `prove/gesto-sorso.mjs` e `prove/sorso-festa.mjs`.
