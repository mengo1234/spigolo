# Rinforzo della manica leggera

Ramo codex/mondo-rinforzo da 0eae5bc4 con origin/main 01fb7b9e incluso. Preflight e ricontrollo con fetch, merge, novita.sh, PR e sovrapposizioni. La prenotazione storica di giacche-pista.js riguarda anche altri interventi. Il merge f59aebf3 del ramo abiti NPC non aggiunge una differenza sul file rispetto alla base scelta. Incarico limitato alla manica di rinforziSagoma.

## Origine e modifica

Nelle viste dopo-presa-43--55 e dopo-presa-43-55 del Mac 52432982516 le righe seguono l'avambraccio. Nell'atlante una colonna ogni sei era scurita per tutta la lunghezza, sopra una pezza uniforme con bordo a contrasto pieno. La saia spezzata 2/2 alterna passaggi sopra e sotto e cambia verso ogni sette fili. Nove ripetizioni da 28 texel chiudono il giro di 252. Sei stesure leggere sfumano il cambio di tessuto verso gomito e manicotto. Restano il tracciato obliquo, i punti, le travette e la cucitura al polso. Nessun cambio a geometrie, busto, materiali o shader.

## Misure ripetibili

Eseguire node prove/mondo-rinforzo.mjs. Per il riferimento impostare RINFORZO_PRIMA=1 con la stessa prova caricando src/giacche-pista.js da 0eae5bc4. La prova applica i rettangoli della funzione su fondo uniforme 244 e misura un canale sRGB su scala 0–255 con copertura frazionaria. Conta a parte le travette.

| Misura | Prima | Dopo |
| --- | ---: | ---: |
| Massima differenza di media fra colonne adiacenti su tratti da 17 a 29 texel | 8,14 | 0,70 |
| Deviazione standard locale su 252 × 24 texel | 3,03 | 3,13 |
| Scarto medio dal fondo nei cinque texel a cavallo del taglio | 57,01 | 31,74 |
| Tono medio della pezza | 189,36 | 210,76 |
| Massimo salto con spostamento di un texel e filtro 5 × 3 | 1,63 | 1,25 |
| Stesso controllo con filtro 7 × 5 | 1,16 | 0,36 |
| Rettangoli uniformi di preparazione della manica | 813 | 4252 |

Chiusura UV verificata su tutte le righe, 128 punti di ribattitura e due travette. Sul campione interno a 6 × 4, 8 × 4 e 16 × 8 la media resta uniforme al cambio di fase. A 16 m deve rimanere la distinzione tonale del rinforzo. Il singolo filo è sotto il pixel. I rettangoli aggiuntivi sono disegnati una volta nell'atlante esistente, senza nuove mappe o operazioni per fotogramma. Tempi di preparazione effettivi da misurare su Mac.

Altri controlli Node con prove/mondo-manica-obliqua.mjs e prove/giacche-pista.mjs. Nessun browser, build o workflow avviato.

## Limiti per il confronto indipendente

Le medie mobili approssimano un filtro spaziale. Non simulano il mipmap anisotropo, la luce o la deformazione della manica. Ripetere le prese a ±55° a 1,65 m, la vista a 2 m e quella a 16 m, anche in curva e durante il cambio di distanza. Controllare il contrasto della pezza, la tenuta dei punti e l'eventuale scintillio. In folla.js rimangono due linee di cucitura sovrapposte all'atlante, le coste finali e la banda di colore del polso dalla quota 0,87. Una separazione netta in quel punto può persistere. Nessuna modifica a quel file.
