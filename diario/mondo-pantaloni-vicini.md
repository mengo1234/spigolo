# Pantaloni degli NPC vicini in curva

Copia modelli, ramo codex/mondo-pantaloni-vicini da 7ffa2162. Durante il preflight finale main è avanzato a 0a983230, unito separatamente in 739a4c33. Ripetute tutte le prove dopo il merge. Controlli su main, novità, PR, sovrapposizioni e rami pubblicati di Claude. Nel cantiere Ampere segue orlo-gambale.js. Registrazione e riprese al coordinatore.

## Geometria

Nella serie 52472289466, corpo taglio retro 45, 90 e 135, lato 45 e moto 135, la tela descrive un arco largo e continuo fra le due cosce. Il taglio vicino aveva già due rilievi posteriori, seguiti da una sagomatura comune e da un forte rialzo della cucitura centrale in corpi-pista. Le file centrali si raccolgono a quote simili dopo il rialzo. Aumentare indiscriminatamente la quota rischia di comprimerle ancora.

Intervento nel solo taglioCalzoni di src/sartoria.js, prima del calcolo delle normali. Il tassello centrale rientra in profondità e risale nella parte inferiore. Due appoggi scendono ai lati. Una piega obliqua sotto ciascuno raccorda la seduta alla parte posteriore della coscia. Sopra il ginocchio una ripresa esterna corta con inclinazioni diverse segue la tela nelle pose. La piega dinamica esistente rimane attiva. Nessuna modifica a topologia, ossa, pesi, shader, giacca, gambe leggere, ghette o scarponi. Lavoro aggiunto durante la preparazione del capo, nessuna nuova elaborazione per fotogramma.

## Prove seriali con Node 24

Dalla radice con 7ffa2162 disponibile in Git. Tutte superate senza modificare le prove precedenti.

```sh
node prove/mondo-pantaloni-vicini.mjs
node prove/mondo-cosce.mjs
node prove/mondo-cosce-moto.mjs
node prove/mondo-ginocchia.mjs --piega
```

La nuova prova usa il banco di mondo-ginocchia, compresa la verifica predefinita della 43. Carica anche sartoria.js dalla base. Stesse matrici, stessi indici e pesi, calzoni di livello zero, rialzo applicato e ricostruzione CPU di snoda con pieghe. Figuranti 43 e 5 (taglia 6) con il movimento della 43. I numeri 45, 90 e 135 indicano fotogrammi. Gruppi scelti sulla tela della base, esclusi i pannelli aggiunti.

| 43 | Centro ΔZ medio mm | Seduta ΔZ medio mm | Coscia ΔZ medio mm | Spostamento massimo zona ginocchio mm |
|---|---:|---:|---:|---:|
| 45 | +3,60 | −2,27 | +1,82 | 2,45 |
| 90 | +3,44 | −1,82 | +1,78 | 2,46 |
| 135 | +3,44 | −1,57 | +1,75 | 2,45 |

Z positivo verso il davanti. Nelle sei pose, fra 12.921 e 13.456 triangoli confrontati per posa. Area proiettata sulla normale della stessa faccia in posa nella base fra 0,539 e 1,452 volte l'originale, senza cambio di verso. Escluse le facce sotto 5 mm² e quelle con vertici fuori dalla fascia 0,35–0,95 m. La prova cosce-moto non rileva aperture tra punti coincidenti.

## Limiti e ripresa Mac

Il confronto relativo non esclude inversioni già presenti. Nel controllo assoluto del retro delle ginocchia della 43 restano 8, 11 e 21 facce a segno invertito come nella base. Quelle sotto il 20% passano da 27/80/64 a 27/79/64. A 45 l'area negativa centrale cresce da 63,56 a 64,80 mm², a 90 da 59,70 a 60,01 e a 135 scende da 435,13 a 433,97. La taglia 6 resta critica con 74/240/100 inversioni posteriori. Nessun intervento sul perno condiviso. Nessuna verifica GPU, di costo reale o delle collisioni con la giacca.

Ripetere su Mac la serie turchese corpo di 52472289466 su 739a4c33 (stessa sartoria di 7ffa2162) e sul commit di questo ramo. Confrontare retro e lato 45/90/135, profili, diritta e sequenza moto, soprattutto il sottogluteo in appoggio, la transizione fra le cosce e la piega esterna. Ripetere sulla taglia 6 e controllare il contatto con le pezze. Nessun browser, workflow o render locale.
