# Oggetti smossi in terrazza

A sessione principale: in `src/festa.js` e `src/sfuse.js` ho collegato la preparazione e il riordino della terrazza allo stesso `Cose.apparecchia` di `src/persone-cose.js`. In `src/persone.js` ho modificato solo l'origine del lancio della palla di neve.

Prima del raccordo, dopo un urto gli oggetti riposti sul tavolo e sulla rastrelliera uscivano dal cambio di dettaglio. Ora tornano nell'elenco degli oggetti fermi anche quando il modello vicino arriva durante la caduta. I pezzi a una sola risoluzione restano fuori da quell'elenco.

Con la camera a 60 m, dopo 2.000 passi da 1/30 s rimanevano visibili due forchette per uno stesso posto. Il riordino oltre i 45 m precedeva la rimozione degli oggetti caduti oltre i 75 m. Ora la fisica conserva il riferimento al posto d'origine anche per i pezzi del piatto e del vassoio. Durante il riordino si recuperano solo gli oggetti di quel posto. Se un pezzo è rotolato entro 7 m dalla camera si aspetta. Le cose perse di mano e i cocci conservano il loro ciclo. La stessa prova ora mostra sempre una forchetta.

Il lancio di neve usava `set()` su un oggetto con tre coordinate e si bloccava al rilascio. Adesso passa direttamente la posizione del corpo alla trasformazione già presente. La giacca lunga sulla panca pesa 900 g come le altre giacche, prima il suffisso 1L la classificava come berretto da 100 g.

## Verifiche

`node prove/sfuse-accessori.mjs` controlla la perdita delle posate a 1 e 6 metri, la scomparsa del boccone, la coperta e i due esiti del gesto con la neve. Per otto tipi di oggetti ripete due volte urto e riordino, verifica le matrici, il passaggio al profilo leggero, il caricamento differito, la separazione dei pezzi, i cocci e il rilascio delle istanze. Chiude con i 2.000 passi a camera lontana.

Passano anche le prove Node `neve-npc`, `boccone`, `tessili`, `rastrelliera`, `sci-portasci`, `calici-misure` e `cose-misure`. Il paio di sci delle cabine usa il proprio portasci, separato dalla rastrelliera dei rifugi.

Resta da verificare sul Pixel il ritorno alla terrazza dopo il riordino e il lancio delle palle di neve con pochi fotogrammi al secondo. Il boccone e la coperta restano comandati dal gesto del personaggio e si nascondono quando viene interrotto.
