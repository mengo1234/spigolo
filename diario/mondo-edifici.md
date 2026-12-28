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
