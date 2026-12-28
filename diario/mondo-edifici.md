# Gruppo 5 · Pedane après-ski

Ramo codex/mondo-edifici, base fc400c494b38298137a3c78ddd8e1801aa55e6ac. Prima correzione in src/pedana-festa.js. Verifica visiva indipendente ancora da fare.

La posa casuale produceva 9 coppie di giunti allineati tra file vicine alla Stub’n e 7 a Saxnerhütte e Kalcheralm. Le lunghezze massime tra le teste arrivavano a 10,38 e 7,04 m. Ora le riprese si alternano sui tre travetti centrali, con massimi di 6,94 e 4,95 m arrotondati al centimetro. I fissaggi e le fessure di ritiro seguono i tagli. Restano invariati quota, perimetro, materiali e gruppi di dettaglio.

Riferimenti consultati in [Racines-Giovo](codex-riferimenti.md) e [malghe](codex-malghe.md). La [foto della terrazza](https://www.racines-giovo.it/media/8b281fab-e432-4e08-b425-cd36f338ad72/197-ski-huetten-ratschings-kottersteger-180326-kot-0747.jpg) non si è aperta direttamente. Le note documentano facciata e arredi. Lunghezze e posa sono stime originali.

## Controlli Windows

- node prove/mondo-edifici.mjs intercetta il difetto sulla base e passa sul ramo. Verifica la lunghezza della faccia superiore dopo lo smusso, lo sfalsamento, le fughe, i travetti e i fissaggi su 107 e 72 file.
- node prove/pedana-festa.mjs passa prima e dopo anche con neve inclinata e rimozione delle sdraio. Sul primo pendio restano 4858 + 4232 triangoli per la grande e 3286 + 2904 per la piccola. Nessuna misura GPU.
- I due censimenti 3D e animazioni con --check falliscono già sulla base per indici non aggiornati. Nessun indice modificato.

## Ripresa sui Mac del coordinatore

Confrontare la base e la punta del ramo con Vite sulla 5420 e CHROME impostato. Usare DIR diverso per revisione, Ultra senza upscaling da verificare nel gioco. Mantenere identici browser e renderer.

    export PORTA=5420 ANGOLO=swiftshader LIVELLO=ultra LATO=1920x1080 L=1920 A=1080
    for ora in 12 17.5; do
      ORA=$ora MISURA=1 node prove/amalgama.mjs "$DIR/gioco-$ora" m-festa2
    done
    node prove/apres-studio.mjs "$DIR/studio" stubn '0,1.65,4|0,0,1|55=piano' insieme
    node prove/pedana-studio.mjs "$DIR/dettagli" incastro passaggio sdraio panca

Controllare in movimento se i tre allineamenti diventano troppo regolari e se i chiodi cambiano al passaggio di dettaglio. Restano da verificare le distanze da 20 cm a oltre 20 m, i tempi e gli interni. Nessun browser, build o workflow avviato qui.

## Paese · bordo strada

La voce scritte degli alberghi (7,5) descrive dc630ae8 e il controllo del solo Seeber. Lo stesso src/case-segni.js è stato poi rivisto in 65e4b562 e documentato in 49577a21 con il confronto delle sette insegne di giorno e di sera (8,5 storico, [foglio](../prove/fogli/rifugi-alberghi-da-vicino.jpg)). Trattare le due righe come un solo tema, ancora sotto 9. Nessuna modifica alle insegne o ai voti.

Base del confronto 93654c53 dopo l’unione di origin/main 1e204c16. In src/ciglio.js i grumi seguivano la media tra due sezioni, mentre il banco è formato da triangoli. Ora posizione e quota seguono la diagonale di Tela.faccia anche in curva. I centri oltre il ciglio rientrano sulla neve e quelli a valle restano davanti alla copertura del parapetto. Stessi modelli, quantità impostate, distanze e materiali.

Prova ripetibile con node prove/mondo-ciglio.mjs. Su un tracciato sintetico in curva costruito da strade.js in Ultra, raggi verticali sulla maglia misurano lo scarto dalla quota del centro prevista (12% del raggio sopra il banco). Nel primo passaggio in piano 168 su 290 superavano 1 mm, massimo 25,882 mm. Sul marciapiede 188 su 289, massimo 21,069 mm. Dopo la correzione nessuno oltre 1 mm nei quattro profili, massimo 0,159 mm, anche spostando il punto di osservazione di 20 m e tornando indietro. Una prima versione portava ancora otto centri sotto la copertura a valle. Corretto il margine e ripetuta la prova. Passa anche node prove/pedana-festa.mjs dopo il merge.

Sui Mac confrontare 93654c53 e il commit del bordo strada con DIR diverso per revisione, CHROME configurato, Vite sulla 5420 e Ultra senza upscaling da verificare.

    export PORTA=5420 ANGOLO=swiftshader LIVELLO=ultra LATO=1920x1080
    for ora in 12 17.5; do
      ORA=$ora MISURA=1 node prove/amalgama.mjs "$DIR/paese-$ora" 15-strada-paese
    done

Da controllare in gioco in movimento anche a livello del ciglio, presso un marciapiede e un parapetto. La prova geometrica misura i centri, non la sagoma dei singoli pezzi, il costo GPU o i cambi di dettaglio. Nessun voto nuovo.

## Confronti automatici edifici

Usare come base comune 1e204c16202c7355fda8f8fc92dde37492a3bd59, che precede entrambe le correzioni e include le ultime modifiche alla nitidezza. Il workflow mondo.yml serve prima e dopo su 5410. Il copione prove/mondo-foto-edifici.sh usa l’ambiente del Mac, esegue mondo-ciglio e pedana-festa solo sul dopo. Il workflow esegue già mondo-edifici.

In prove/uscite/mondo/{prima,dopo}-edifici sono previsti otto JPG fissi per versione e due sequenze da 16 JPG a mezzogiorno. Camera in movimento a scena ferma. In gioco si guarda il piano della Stub’n e si segue il ciglio più vicino al punto 330, -1405 con profilo idoneo. In studio la strada è la curva sintetica della prova Node e le luci sono direzionali, non la simulazione del cielo. Il controllo finale confronta pose, campo visivo, dimensioni e profilo fra le revisioni.

campioni.json conserva sette tempi di disegno con lettura sincrona di un pixel per ciascuna vista fissa, più contatori del renderer. Non comprende aggiornamento del mondo, caricamento o codifica JPG. Verifiche locali a secco, nessuna cattura né misura eseguita su Windows.
