# Quarto impulso e ancoraggio XZ del giocatore

Ramo sperimentale `codex/mondo-ik-puntali` da `9dd547fa105191620a3333f0f267b73098d6b7b3`, main 01fb7b9e compreso. Controllati novita.sh scaglionato prima e a fine lavoro, PR, sovrapposizioni, CANTIERE e rami Claude. Lasciati a Claude atleta.js e anima.js. Nessun intervento su camera, lettura del corpo, rendering, fisica o file cloud.

## Soluzione e confini

In `src/sciatore.js` aggancio `src/ik-puntali.js` dopo la correzione della quota in colloca, prima dell'aggiornamento delle matrici. Solo nel percorso già abilitato per la spinta automatica a leva sugli sci. Richiamo fasciaPolso dopo il movimento della presa.

Al primo massimo di spinge vicino a terra salvo la posizione mondo del puntale. È un segnale della posa, verificato sui colpi del copione. Ogni lato conserva la propria ancora. Il vincolo termina quando manca l'appoggio automatico e si azzera al cambio di mondo o alla discontinuità del tempo. Nessun filtro sui comandi. La corsa orizzontale è limitata a 65–103 mm. Si segue il punto per al massimo 34–67 ms, poi si restituisce la correzione durante il recupero. In velocità la preparazione abbassa il braccio senza anticipare il contatto. Si torna alla posa originale a 7 m/s. La quota nominale di 2,97 mm tiene conto della distanza fra riferimento e vertici della punta.

Centro della spalla e clavicola invariati. Il gomito è il punto sul cerchio di intersezione delle sfere centrate su spalla e puntale più vicino alla direzione originale del gomito. Omero e avambraccio ruotano sulle ossa di Atleta. Avambraccio, guanto e asta ruotano insieme. Il polso conserva la flessione e il quaternione relativo. Rifiuto geometrie degeneri e soluzioni oltre 0,24 rad di correzione alla spalla, 0,16 rad all'avambraccio o fuori 0,18–2,1 rad di flessione del gomito. Sono limiti prudenziali per questa animazione, senza validazione clinica. Nessun allungamento o spostamento degli sci.

## Verifiche a 60 Hz da 2 a oltre 7 m/s

Quattro discese, Cresta e Fuorivia, profili opposti e impulsi 23, 66, 110, 155. `prove/mondo-ik-puntali.mjs` confronta il codice sul ramo con Sciatore da git show 9dd547fa. Controlla anche estremi delle ossa di Atleta, presa, matrici del gruppo, scarponi e sci, velocità e tempi. La prova neve ora richiede il contatto al quarto impulso e al quadro successivo al posto del precedente limite sulla distanza dalla posa sospesa. Conservati i controlli angolari e le 100 esclusioni.

| Misura | 9dd547fa | IK |
|---|---:|---:|
| Min–max sui due lati al quadro 155, mm | 14,59–31,18 | 0,11–0,25 |
| Finestre senza contatto entro 1 mm | 8 | 0 |
| Campioni entro 1 mm | 151 | 187 |
| Passo tangenziale massimo fra contatti, mm | 47,88 | 47,79 |
| Cammino massimo in contatto, mm | 177,68 | 101,75 |
| Somma dei primi sei passi dopo i primi tre impulsi, mm | 2666,99 | 1301,90 |
| Rotazione relativa massima al polso adiacente all'impulso | 4,34° | 4,34° |
| Picco relativo al polso sull'intera discesa | 10,14° | 10,14° |

Zero penetrazioni misurate. Nei 32 casi lato e impulso la deriva XZ nominale nel primo intervallo è inferiore a 0,001 mm. Nei dieci quadri da ogni impulso, 78 intervalli consecutivi in contatto rispettano questa tolleranza. Rimane scorrimento oltre la corsa utile. Nei due casi più rapidi Fuorivia −1 al quadro 157 le punte sono già a circa 14 mm dalla neve. La soglia a 7 m/s è vicina.

Correzione massima di omero 8,38°, avambraccio 4,82°. La velocità angolare locale aumenta. Massimo passo per quadro dell'omero 6,19° → 8,38°, avambraccio 7,64° → 10,39°, flessione del gomito 3,58° → 3,95°. Mano 11,45° → 11,44°. Controllare su Mac spalla, torsione della manica e distanza dal ginocchio in particolare ai quadri 71–76 e 152–165 di profilo e tre quarti. L'IK usa la geometria del braccio senza un secondo calcolo della collisione asta–gamba dopo la rotazione.

## Saxner II e altre frequenze

Riproduzione Node con JSON del Mac 52457594755, sei quadri e cinque intervalli XZ. Al primo colpo 102,38 → 37,22 mm sx, 51,00 → 6,10 mm dx. Al secondo 90,46 → 26,66 mm sx, 97,04 → 29,14 mm dx. Tutte le quote entro 1 mm. Profilo Fuorivia −1 a 30 e 120 Hz con accelerazione, entrambi i lati entro 1 mm ai quattro impulsi. A 30 Hz il campione successivo può essere già oltre 7 m/s.

Prove leggere seriali Windows con Node 24, senza browser, Mac o workflow. Per verificare anche gli originali passare alla prova Racines la cartella immagini di 52457594755 come argomento.

```sh
node --max-old-space-size=320 prove/mondo-ik-puntali.mjs --frequenze
node --max-old-space-size=320 prove/mondo-deriva-puntali-racines.mjs
node --max-old-space-size=320 prove/mondo-deriva-puntali.mjs
node --max-old-space-size=320 prove/mondo-appoggio-giocatore.mjs
node --max-old-space-size=320 prove/mondo-neve-puntali.mjs
node --max-old-space-size=320 prove/mondo-spinta-gioco.mjs
node --max-old-space-size=320 prove/mondo-spinta.mjs
node --max-old-space-size=320 prove/mondo-polsi.mjs
```
