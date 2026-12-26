# Appoggi sul tavolato durante il passo

A persone: Claude, per il giro sui movimenti della gente, verifica l'appoggio della scarpa rigida sulla punta e della pedula sul tallone in `Corpo.quadro`. In `src/movimenti.js` il braccio di rotazione verticale vale 125 mm in avanti e 50 mm indietro per entrambe. In `src/scarpe-gente.js` lo scarpone si estende rispettivamente di 188 e 128 mm e la pedula di 180 e 92 mm. Solo la pedula flette sulle dita. La differenza fra 188 e 125 mm a 18,83° corrisponde a circa 20 mm di affondo. Conviene verificare l'appoggio in funzione della forma effettiva e della flessione, compreso il ritorno alla suola piatta. La prova tiene distinti i due tipi di calzatura.

## Come ripetere

Dalla radice del progetto eseguire `node prove/appoggi-pedule.mjs`. La prova usa la via di servizio di `gesto-vassoio`, comprese le svolte e le due soste. Per confrontare i modelli, anche lo sciatore cammina sullo stesso percorso di prova. Il tavolato è piano. La prova dura 34 secondi simulati a 30 Hz, con il primo secondo di assestamento escluso. A ogni fotogramma misura il punto più basso della coppia su tutti i vertici disegnati nei quattro livelli, usando i pesi delle ossa della maglia. I valori negativi indicano di quanto la calzatura attraversa il piano.

| Caso | Minimo LOD 0 | Massimo LOD 0 | Fotogrammi oltre 10 mm di affondo | Peggior appoggio LOD 0 |
| --- | ---: | ---: | ---: | --- |
| Cameriera 12, pedule | −9,21 mm | +8,68 mm | 0 su 990 | 14,57 s, destro, −14,41° |
| Cameriere 39, pedule | −7,89 mm | +7,16 mm | 0 su 990 | 17,40 s, destro, −11,90° |
| Sciatore 8, scarponi | −20,38 mm | +0,70 mm | 156 su 990 | 9,77 s, destro, +18,83° |

Anche lo scarpone dei livelli 1, 2 e 3 attraversa il piano fino a 19,74, 19,74 e 17,85 mm. Le misure su e934c92 confermano i valori rilevati su b5bfc5a. I limiti della prova segnalano eventuali peggioramenti, vanno stretti dopo la correzione di Claude. Restano da verificare i pendii e le frequenze di aggiornamento basse. Aggiunti la sola prova e questo diario. Nessuna modifica al gioco.
