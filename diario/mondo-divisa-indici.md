# Divisa, controllo del budget su 8c3e85d3 e 9851413d

Ramo codex/mondo-divisa-indici da 8c3e85d3. Preflight 46 e 47. Nessuna modifica al gioco o alle prove originali. Dal ramo eseguire in serie con Node dotato di registerHooks

    node prove/mondo-divisa-indici.mjs 8c3e85d3
    node prove/mondo-divisa-indici.mjs 9851413d

La prova legge da Git i sorgenti differenti e rifiuta differenze inattese. Stesso carica, dotazione isolata, riga 0 e semi 5, 12, 23 di prove/divisa.mjs. Risultati identici tra i tre semi per ciascuna revisione.

| Profilo | Buffer L0 | Triangoli per fascia L0 | L1 |
| --- | ---: | --- | ---: |
| 8c3e85d3 | 20866 | 5992 / 5750 / 5117 / 4007 | 1244 |
| 9851413d | 20923 | 5992 / 5755 / 5144 / 4032 | 1244 |

La riga 90 fallisce già in L0 su entrambe le versioni. persone-corpo.js accoda varianti di indici. ordine-triangoli.js seleziona un solo intervallo tramite fascia, verificato sul drawRange a 600, 220, 130, 60 px/m. Il buffer intero rileva per la memoria, il massimo per disegno è 5992 su 6100. L1 è sotto 1500 anche sul buffer intero.

Nessun triangolo di area <= 1e-10. Nessun doppione per posizione nelle mesh piene. Solo la quarta fascia L0 presenta 11 coincidenze per posizione, senza verifica dei pesi o degli attributi. A riposo in L1 su entrambe le revisioni risultano 20 componenti chiuse e 68, 70, 68 facce candidate interne per seme, stimate da semispazi con margine 0,1 mm. Non prova di occlusione in moto. Nessun taglio giustificato.

Proposta per il responsabile di prove/divisa.mjs, da concordare. Controllare ogni intervallo di fasceDi(g) con i limiti invariati, usare l'intero indice se mancano le fasce, verificare partizione contigua e selezione effettiva. Distinguere le verifiche di geometria piena con indici(g) da quelle sulle riduzioni. Controllare anche l'assunzione di cavo() sugli ultimi indici dopo riordino, individuando i triangoli della spirale dai vertici. La prova originale resta rossa. Nessuna esecuzione Mac.
