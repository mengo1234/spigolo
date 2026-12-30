# Terrazza con diagnostica degli oggetti

Da 46de6b1b con main 01fb7b9e incluso. Integrato f55fd1d1 di Ampere con merge
fa2642f3. Preflight novita.sh, PR e sovrapposizioni. Nessun file del gioco.

## Ripresa Mac

Con Vite della revisione da osservare già attivo, dalla radice del ramo degli strumenti

```bash
PORTA=5410 bash prove/mondo-terrazza-strumenti.sh
```

La prima riga indica una cartella nuova sotto prove/uscite/mondo. Per raccogliere
gli artefatti prendere tutta la cartella, incluse le sottocartelle. USCITE_TERRAZZA
può indicare una radice diversa. Ogni avvio usa mktemp -d e le scritture Node
sono esclusive. Se una vista fallisce si prosegue con le altre, conservando i dati
già salvati e restituendo errore finale.

Originale, laterale e alta girano in serie, ognuna col proprio log. Per ogni
angolazione due contesti distinti, copione e scena. La panca ripete la medesima
camera e resta separata per confrontare anche la variabilità a freddo. Il solo
soccorso cambia camera. Restano l'aggancio a festa.prima, le attese, la panca
diurna, i passi serali e il soccorso fino al fotogramma 120. Nessun passo extra
per la sonda. Controlli condivisi su JPEG, camera finita, maglie inviate e
proiezione di palmi e piedi. Confronto delle matrici fra corpi e oggetti, e fra
copione e scena con gli stessi semi. Gli scarti delle camere intermedie restano
nei JSON anche quando quella finale coincide.

## Lettura

Ogni vista contiene 34 campioni JSON, indice.json, visibilita.tsv e quattro
foto a 4 s con i rispettivi -corpi.json. Confrontare copione-panca-11-120.jpg
con scena-panca-11-120.jpg, poi copione-soccorre-11-120.jpg con la scena.
Nel TSV cercare prima il vassoio 10396 e le posate di 10158 e 10192.
Visto è lo stato della presa, matrici esclude trasformazioni non finite o nulle,
visibili controlla catena, livelli, materiale e istanze. CentroInQuadro usa
l'origine proiettata di almeno una parte attesa. Richieste, inviate e rinvii
descrivono il disegno condiviso e i rifiuti osservati della Guardia. Nessuno
di questi campi certifica da solo i pixel dell'oggetto. Verificare anche la foto.
Il costo della sonda può incidere sulla disponibilità dei materiali.

## Prove locali

- SECCO=1 bash prove/mondo-terrazza-strumenti.sh superato. Passo iniziale
  16,667 ms. Tre serie da quattro foto e 34 campioni ciascuna.
- node prove/mondo-oggetti-tavola.mjs --originali sulla cartella del giro
  52437174966. Stesse matrici e assegnazioni (un vassoio, sei forchette,
  cinque coltelli). Prova CPU a freddo e a caldo superata.
- Simulazione aggiuntiva in memoria con foto e matrici precedenti, oggetti e
  punti simulati. 132 file di dati e immagini distinti, esclusi i tre log.
  Non verifica le occlusioni o il comportamento GPU. Nessuna esecuzione Mac,
  browser, build o workflow in questa copia.
