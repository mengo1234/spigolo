# Orlo in curva · 43

Ramo `codex/mondo-orlo-curva` da `9851413d`. Preflight con novita, prenotazioni, PR e sovrapposizioni. Lavoro circoscritto a orloGiacca nelle sagome leggere. Fianco dei pantaloni riservato a Pascal. Riferimento 52458583440, retro e lato 45/90/135, profilo.

## Correzione

A 4 e 8 m il bordo si legge come una fascia quasi orizzontale, sporgente ai fianchi. Il sollevamento già presente segue soprattutto quanto avanza una gamba. In alzaOrlo ora misuro anche il dislivello delle ginocchia lungo il busto e l'inclinazione opposta del bacino. In orloGiacca il lato raccolto sale più nella prima fila che nella seconda. L'altro si distende. L'appoggio sui pantaloni riduce l'agio laterale fino a 5 mm. Il contributo si annulla a t=.32 e al centro davanti e dietro. Nessun anello aggiunto.

## Prova seriale Windows

`node --max-old-space-size=256 prove/mondo-orlo-curva.mjs` con 9851413d disponibile in Git. Confronto in memoria del solo modulo del bacino. Sulla linea continua della giacca taglia 2, distanza fra i punti laterali ridotta di 11,53 mm nelle pose pure 1/2 e 12,30 mm nelle 15/16. Salita del lembo interno lungo il busto rispettivamente 11,91 e 12,00 mm. Queste sono misure di posa piena, non del fotogramma miscelato.

- 164 combinazioni taglia/posa fuori curva identiche alla base su tre file e 18 angoli, comprese seduta, cadute e tavola, taglie 2, 0, 6 e 8.
- 99 campioni senza incroci fra triangoli del fondo giacca e pantaloni, taglie 2, 0, 6 e LOD 0/1/2. Cinque valori di curva con AltriSciatori.muovi, compresi −0,7, 0 e +0,7 come nei quadri 45, 90 e 135 di mondo-turchese, più tre passi per lato verso la conduzione esperta.

Prova CPU su campioni discreti con segmenti contro triangoli. Non esclude contatti coplanari o fra i campioni. Integrazione con eventuali modifiche successive ai pantaloni da riprovare. Nessuna ripresa nuova in locale. Su Mac ripetere mondo-turchese leggera, retro e lato 45/90/135, profili 45/135, ore 12 e 16 a 0,85/2/4/8/20 m. Controllare l'angolo davanti in profilo e il passaggio al centro, lasciato invariato. Per le altre taglie la verifica qui è geometrica.
