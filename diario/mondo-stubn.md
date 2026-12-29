# Ratschingser Stub’n · padiglione vetrato

Ramo codex/mondo-stubn, base aggiornata 1932b63fa6de804db51f5f7f03c969451c735f68. Solo src/stubn-padiglione.js nel gioco. Pedana, ciglio, persone, soglia e pianta invariati.

## Confronto con Racines

Consultate la [vista invernale](https://www.racines-giovo.it/media/19c38358-e5e4-4a7f-a59f-1fa499827c19/kulinarik-ratschingserstubn-winter.jpg) e la [foto della terrazza](https://www.racines-giovo.it/media/8b281fab-e432-4e08-b425-cd36f338ad72/197-ski-huetten-ratschings-kottersteger-180326-kot-0747.jpg) del comprensorio. Sono due versioni della stessa inquadratura. Dietro al timpano basso si vede la lanterna con costole bianche e campi scuri che si stringono sopra la cornice. Il terzo superiore appare chiaro. La guglia ora cambia pendenza in due punti e termina con un puntale chiaro. Altezza complessiva conservata. Nessuna immagine importata nel progetto.

L’ombrellone e le persone nascondono la parte bassa. Materiali, profilo preciso, struttura e arredi interni sono stime originali. Nel padiglione le sei sospensioni finivano nel vuoto. Sul primo cavo la superficie fissa era circa 72 cm oltre la sua estremità. Ora una corona a dodici lati è appesa alla trave della lanterna con quattro tiranti. Otto puntoni collegano gli spigoli alla lanterna. Banco con zoccolo arretrato, fronte scandito da listelli, bordo smussato e poggiapiedi in ottone. Invariata la quota superiore di 1,60 m. La sala della casa principale non è stata ricostruita.

## Prove e ripresa

- node prove/mondo-stubn.mjs interroga le maglie del Cantiere con raggi. Riprodotto il mancato appoggio sul codice precedente. Il ramo passa i controlli di corona, sospensioni, tiranti, puntoni, profilo, banco e numero di persone.
- Prima della lavorazione in fabbrica il solo padiglione passa da 4228 a 4980 triangoli di base e da 4796 a 5564 di dettaglio aggiuntivo. Da controllare costo e transizione a distanza in gioco.
- bash -n e bash prove/mondo-foto-stubn.sh prima --secco e dopo --secco eseguiti senza browser. Nessun workflow avviato.
- Mac del coordinatore, tema stubn. In prove/uscite/mondo/{prima,dopo}-stubn confrontare f-stubn in gioco e in studio profilo, vetri, banco, corona e piede con due luci. Il gioco usa amalgama in Ultra e l’impostazione predefinita di upscaling spento su profilo nuovo. In studio le due luci sono simulate e i cinque tempi per vista in studio.json includono la lettura sincrona di un pixel. La vista interna è una camera di ispezione. Controllare in particolare la leggibilità oltre il vetro e le ombre sui tiranti. Attesi confronto visivo e valutazione indipendenti.
