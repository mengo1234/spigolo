# Mani e guanti del protagonista · 28 dicembre

Ramo `codex/mondo-mani` dalla base `4f857d6627b38a78084807865bedc382534210e8`. Il commit si ritrova con `git log -1 --format=%H -- prove/mondo-mani.mjs`. La base non comprende il ramo della posa delle mani. Per confrontare i materiali mantenere la stessa posa nei due checkout.

## Materiali

In `src/mani-materia.js` e `src/mani-grana.js` il disegno segue la mano a riposo. Il cambio netto di proiezione sui fianchi delle dita è sostituito da grana volumetrica su pelle e cuoio e da trama pesata sulle tre direzioni per la stoffa. La finezza dipende dall'area del pixel. Il soffietto si distende sulla nocca quando il dito si chiude. Il rinforzo del palmo, le cuciture, la gomma e la stoffa hanno rugosità diverse. Le unghie hanno bombatura e strie nel rilievo. Eliminati i bordi luminosi additivi e corretti gli intervalli invertiti di smoothstep. Conservati tinta, ricamo, neve e livelli di dettaglio. Nessuna nuova texture, geometria o passata. I materiali sono condivisi anche col maestro e la pelle con chi serve al bar.

## Prove ripetibili

- `node prove/mondo-mani.mjs` controlla la composizione degli shader, le uniformi della neve e il contatto su entrambe le mani ai due livelli, in sette pose per lato e livello tra curva e spinta. Distanza con segno dei vertici già deformati dal profilo tornito del manico, assegnati secondo il peso osseo maggiore. Il segno negativo indica compenetrazione.
- `node prove/mondo-mani.mjs --glsl` superata sul PC senza browser, con avvisi per la presa a mano nuda. Compilati vertici e frammenti GLSL ES 3.00 per guanto e pelle, normali e LEGGERA, mediante glslangValidator locale. La prova espande i blocchi di Three e usa un prefisso di prova con una luce diretta e nebbia. Non misura il risultato su Metal.
- `--solo-contatto` permette di confrontare con il vecchio materiale. Ripetuto caricando da Git il modulo originale della base. Distanze identiche al millesimo di mm. `--stretto` applica la soglia di 1 mm anche alla mano nuda e fallisce per il difetto esistente. La prova normale segnala questi casi e blocca peggioramenti oltre il margine di 0,05 mm.

| Massima penetrazione in mm | Palmo | Pollice | Indice | Medio | Anulare | Mignolo |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Guanto 0 | 0,689 | 0,456 | 0,641 | 0,183 | 0,296 | 0,352 |
| Guanto 1 | 0,523 | 0,366 | 0,572 | 0,183 | 0,304 | 0,253 |
| Pelle 0 | 1,929 | 0,939 | 1,495 | 2,129 | 2,413 | 4,764 |
| Pelle 1 | 1,839 | 0,833 | 1,288 | 1,808 | 2,367 | 4,685 |

Prima misura scartata perché il pollice era ancora in transizione dal guanto alla mano nuda. La prova inizializza la presa senza tempo prima di avviare ogni sequenza. Per il mignolo nudo serve una correzione della presa nei moduli di posa esclusi da questo incarico. Nessuno spostamento dei vertici nello shader.

## Ripresa con lo studio del coordinatore

Selezionare `tu`, parte `mani`, centro `q.manine[1]`, distanza iniziale 0,55 m e poi dettaglio a 20 cm. Confrontare dorso, taglio, palmo e polsino nelle stesse pose con luce neutra, radente e in ombra. Per la pelle attivare `tu.dita.nude(true)` prima di applicare la posa e ripristinare con `false`. Verificare anche la neve, apertura e chiusura, il cambio di dettaglio e la resa in movimento a 2 m. Sorvegliare lo scintillio delle cuciture, la leggibilità del guanto scuro e il costo GPU. Restano da fare le riprese, il controllo in gioco e la valutazione indipendente. Nessun browser, servizio di generazione o workflow avviato qui.
