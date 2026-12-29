# DJ dello Stub’n · gruppo 3

Ramo codex/mondo-dj. Base comune per il Mac 3a1b920a729dcd868133cdd114902379c756706d, tema dj. Voto storico 7. Commit «Raccorda cuffia, tasti e vinili del DJ sul palco dello Stub’n». In attesa del confronto indipendente.

Il DJ di src/terrazza.js usa il copione src/gesto-dj.js. Il padiglione sinistro segue l'osso Head e la misura della testa usata per l'accessorio. Il polso compensa la lunghezza del palmo. La mano si stacca ad arco, torna ai tasti e raggiunge il vinile con il busto. La destra lavora mentre la sinistra ascolta o saluta. I 32 battiti conservano la fase personale, il coro e il richiamo. Il copione avrebbe escluso la vestizione automatica con la neve, quindi src/al-riparo.js mantiene il trattamento del DJ per giubbotto e riparo. Nessuna modifica ai file di mondo-rifugi, cloud o giocatore.

## Prove leggere

Eseguire node prove/mondo-dj.mjs --prima e node prove/mondo-dj.mjs sul ramo. La prima usa il gesto preesistente AZIONI.dj. La seconda passa da Persone.vive al nuovo copione. Tre semi, incluso 17426 dello Stub’n, a 30 e 60 Hz per due cicli con e senza ritornello. Massimi osservati sullo scheletro animato nelle finestre di contatto, palmo stimato a 85 mm dal polso e 22 mm verso la superficie.

| Misura | Prima | Dopo |
| --- | ---: | ---: |
| Distanza dal centro esterno della cuffia | 63,6 mm | 11,2 mm |
| Distanza dal riferimento dei tasti | 111,0 mm | <0,01 mm |
| Oltre il bordo del disco | 204,2 mm | 0 mm |
| Scarto verticale dal piano del vinile | 14,6 mm | 4,5 mm |
| Velocità del palmo nelle transizioni e durante il gesto | 15,60 m/s | 2,37 m/s |

Passate anche consolle-festa e regia-piatti. Il test copre il centro stimato del palmo. Restano da verificare sul modello il contatto delle dita, i polsini, le leve, la vestizione con neve e il rientro dopo un allarme.

## Riprese da eseguire sul Mac

Il workflow mondo.yml serve prima e dopo sulla porta 5410. Esegue node prove/mondo-dj.mjs e bash prove/mondo-foto-dj.sh prima e dopo dalla radice del dopo. Lo script aggiunge consolle-festa e regia-piatti solo sul dopo. Il film usa il DJ reale in terrazza e due viste isolate dello stesso seme con banco e cuffie. In studio la consolle conserva geometria e colori dei vertici con materiale semplificato. Profilo Ultra nativo 1600×900, ore 11 e 16.30 in gioco, illuminazione direzionale corrispondente in studio.

In prove/uscite/mondo, 287 JPG e 6 JSON previsti per versione. Confrontare prima-dj-gioco-giorno-000.jpg e la stessa serie dopo a 10 immagini/s. In cuffia-giorno il fotogramma 023 è al battito 3,96, in piatti-giorno il fotogramma 026 al battito 12,32. Per la sera sono previsti fotogrammi a 1 Hz. Nei JSON fine indica il quadro relativo a 60 Hz, b il battito assoluto. Confrontare posaMs diviso passi e renderMs allo stesso quadro e dettaglio, escludendo il primo campione. Sono tempi CPU per aggiornare il DJ e inviare il disegno, esclusa la codifica, non tempi GPU.

Verificati a secco sintassi, nomi prima e dopo, regia delle tre camere con renderer e gestione del gruppo simulati in Node, ossa, banco e indicatori reali. Nessun browser, build o workflow avviato. Da controllare anche la visibilità delle cuffie e il caricamento effettivo delle trame.
