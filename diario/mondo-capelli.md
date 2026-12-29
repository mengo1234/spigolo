# Gruppo 4 · Caschetto a distanza

Ramo `codex/mondo-capelli`, copia esclusiva `codex-mondo-modelli`. Base aggiornata `3a1b920a729dcd868133cdd114902379c756706d`. Per recuperare il commit usare `git log -1 -- src/telo-capelli.js` sul ramo.

## Osservazione e intervento

Nel [foglio storico](../prove/fogli/persone-capelli-lontani.jpg), in basso a destra, il caschetto sporge sulla nuca e scende quasi diritto. La distanza minima dalla schiena dei capelli lunghi veniva applicata anche al caschetto che finisce già al collo.

In `src/telo-capelli.js` le colonne del caschetto descrivono un arco dalla testa alle punte, con più volume dietro e un rientro verso il collo. Resta il vincolo di spazio intorno al collo. Invariati attaccatura, frangia, triangoli, livelli di dettaglio e logica dei raccordi. Nessun intervento sui file della chat cloud.

## Verifiche geometriche Windows

`node prove/mondo-capelli.mjs` controlla la maglia quantizzata, sei varianti per entrambi i crani, tre livelli e due personaggi vestiti con e senza frangia. Il primo tratto è misurato come variazione del raggio orizzontale fra le prime due sezioni della nuca. La prova falliva sul livello 1 della base. Misure in mm, confrontando anche gli altri livelli senza interrompere la misura al primo errore.

| Livello | Salto massimo prima | Salto massimo dopo | Rientro minimo dopo | Distanza minima dal cranio di riferimento dopo |
|---|---:|---:|---:|---:|
| 1 | 31,76 | 7,08 | 4,97 | 8,69 |
| 2 | 31,96 | 11,55 | 4,83 | 10,05 |
| 3 | 32,03 | 15,38 | 4,50 | 10,74 |

Prova superata. Controllati i bordi condivisi e la chiusura centrale sulla nuca. Confronto in memoria con il modulo della base su 36 combinazioni, con indici e numero di vertici del caschetto invariati e dati dei capelli lunghi identici. Le misure sul cranio non coprono i contatti dinamici con collo, spalle e indumenti.

## Ripresa sui Mac

Tema `capelli`. Il workflow del coordinatore esegue la prova Node sul dopo e chiama `bash prove/mondo-foto-capelli.sh prima` e poi `bash prove/mondo-foto-capelli.sh dopo` con i rispettivi server sulla porta 5410. Passati `bash -n` e i due comandi con `--secco`. Nessun browser, build o workflow avviato qui.

Sono previsti 96 JPG per versione sotto `prove/uscite/mondo/`, con prefissi `prima-capelli-` e `dopo-capelli-`. A Saxner, Ultra nativo 1440 × 960 alle 11 e alle 16, due sciatrici in posa. Profilo e nuca a 85 cm, punta a 20 cm, pista a 5, 20, 30, 65 e 145 m. Le maglie sono esplicite per isolare il modello. In particolare 5 e 20 m mostrano il livello 1 anche quando Ultra potrebbe mantenere il livello 0. Nessuna misura dei raccordi automatici.

Due sequenze di 24 fotogrammi a 24 Hz durante la rotazione della testa. I JSON dei costi riportano il tempo di creazione per ogni maglia, ripetuto nelle sue viste, e otto campioni di disegno in 16 inquadrature, separando invio CPU e tempo complessivo con lettura di un pixel. JPEG escluso. Il costo riguarda l'intera scena. Da controllare sui Mac il profilo contro la neve, eventuali occlusioni in pista e i contatti durante la rotazione. Valutazione indipendente al coordinatore.
