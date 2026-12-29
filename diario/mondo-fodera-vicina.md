# Fodera vicina · codex/mondo-fodera-vicina

Base 0eae5bc4, copia codex-mondo-abiti-npc. Preflight 18 e 19, main 01fb7b9e già incluso. Ripetuto fetch dopo errore DNS. Nessuna modifica concorrente nuova al modulo individuata, 065379db è già ripreso nella base. Riferimento 52430598683, dopo-turchese-corpo-taglio-retro-90 e retro-135. Le due cavità scure si leggono soprattutto nella prima foto.

## Taglio

In src/abiti-npc-giacca.js il cordoncino mantiene posizione, normale e spessore. Le tre file di fodera interne risalgono prima di convergere sui pantaloni. La prima piega interna arretra sui fianchi per restare dietro il bordo quando il bacino ruota. Le file continuano a seguire le ossa e la molla del bacino esistenti. Il contatto è una sovrapposizione intenzionale sotto la cintura, senza collisioni calcolate a ogni fotogramma. Nessun nuovo vertice, triangolo, materiale o aggiornamento per fotogramma. Nessun intervento su sartoria, pantaloni, livelli, camera o shader.

## Prove Node 24 seriali

- node prove/mondo-fodera-vicina.mjs sulla sciatrice 43 taglia 2 e variante piumino. Le impronte ricavate da 0eae5bc4 proteggono indici, pesi, etichette, UV e tutte le posizioni e normali salvo le tre file scure del fondo. Verificate aree e normali a riposo.
- 32 sezioni laterali per capo e posa, tra 0,5 e 1,5 radianti per lato rispetto al centro posteriore. Curve ai fotogrammi 45, 90, 135, seduta e allaccio tramite FERMO. Con le matrici di pista, molla e parte radiale di orla, 320 contatti su 320 con i calzoni e zero attraversamenti del guscio nei segmenti testati. Nella base mancavano 11 contatti su 320. La molla è aggiornata a 60 Hz. Vento esterno nullo.
- Proiezione posteriore semplificata a 1,34 m. Massimo scarto verso il basso delle file scure, arrotondato in mm sul piano di riferimento. Al 90 da 39 a 0 per giacca e da 36 a 0 per piumino. Al 135 da 27 e 24 a 0. Anche seduta e 45 a 0. Allaccio profondo da 87 e 81 a 43 e 38 prima dell'occlusione. Tutti i punti sporgenti campionati in allaccio sono dietro il guscio o un pantalone nella prova a raggi.
- Passano anche mondo-abiti-npc-orlo, mondo-abiti-npc --pezze, mondo-abiti-npc-trama --cursore e mondo-abiti-npc-zip. Copertura minima del bordo interno lungo i raggi 24 mm nelle tre curve. Apertura 0,00 mm, allungamento massimo 6,97 mm come prima.

## Raccordo per il coordinatore

La prova esistente prove/mondo-abiti-npc-cursore.mjs fallisce sulle impronte che includono anche la fodera. Lasciata invariata come richiesto. Riprova in memoria superata con questi soli quattro aggiornamenti dei valori attesi, dopo verifica indipendente dei byte esterni alla fodera. Prima di main allineare le impronte nella prova condivisa se si integra questa versione.

| Capo | resto | h.digest fuori cursore e collo |
| --- | --- | --- |
| giacca | e7924968737d0d6f6f55f5cfc443ac70bf44f244996794339819a7f49e7cfe98 | 3ce4a2c0bd011a0f344b285fbc1a7860694d213b0d1719389af0e8ae683c5c8c |
| piumino | 9a9cfa84d20aff74971c6c436573925a0ae3ffb7fd55f435a1cc3e5bab91164e | e90f08ef8f61c42755917d8453ed1a7a9b874733cb1d94016270ca608ce837f5 |

Riprendere sul Mac gli stessi tagli posteriori 90 e 135 contro 0eae5bc4. Controllare anche dal basso nell'allaccio e di tre quarti da seduta. Restano da verificare la profondità GPU spostata dei pantaloni, snoda, vento, ombre, altri corpi, cadute e punti tra campioni. Nessuna esecuzione Mac, browser o render locale.
