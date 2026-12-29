# Pompon dei clienti al rifugio

Jason · codex/mondo-pompon da 01fb7b9e. I berretti 0, 1, 5, 7 e 9 hanno voto storico 8 per rigidità o regolarità dei ciuffi. I colbacchi da 7 sono già in verifica con 00e1c19e. Il corpo è condiviso con il lavoro di Claude, le pieghe del personale con b1e4d2e3. Nessun altro ramo divergente rilevato sui file scelti.

In src/berretti.js e src/pompon-rifugi.js vario la piegatura quadratica dei cinque fili di ogni ciuffo e la lunghezza libera. Mantengo le radici dentro il nucleo, i colori dei fili e l'inerzia esistente. A distanza il vecchio rumore sul raggio assegnava altezze diverse ai meridiani dello stesso polo, oltre 6 mm in cima. Adesso convergono nella stessa posizione con tinta e normale comuni. La sagoma segue l'ingombro dei fili, con centro ribassato e leggermente arretrato. Solo generazione iniziale. Stessi indici, vertici e numero di pezzi. Resta la topologia della sfera con triangoli ad area nulla ai poli come nel nucleo vicino.

Il taglio condiviso riguarda anche berretto3 norvegese, i dialoghi e chi indossa questi berretti fuori dal rifugio. Nappe e accessorio sul casco separati. Nessun cambio a fisica, shader, folla, materiali comuni o animazioni.

## Prove Node seriali

- node prove/mondo-pompon.mjs richiede il commit Git 01fb7b9e. Confronta i sei colori reali LANE ai tre livelli. A parità di radici misura l'apertura dei fili estremi dalla seconda differenza dei centri delle sezioni. Verifica gli altri pezzi, le nappe, la finitezza degli attributi e le coincidenze ai poli.
- Per 96 direzioni della metà superiore confronto l'estensione delle punte col supporto della sagoma distante a riposo. Intervallo delle medie assolute in mm sulle sei varianti, livello 0 verso 2 da 2,986–4,365 a 1,083–1,554. Livello 1 verso 2 da 3,123–4,565 a 1,674–2,190. Prima prova sullo 0 scartata perché saliva da 4,135 a 4,262 mm. La misura esclude larghezza dei nastri, occlusione, vista dal basso e movimento.
- node prove/inerzia-lana.mjs superata a 30, 60 e 120 Hz, 96 pose di discesa invariate.
- node prove/berretti-misure.mjs superata, 14 varianti, 171 misure etichetta, margine minimo sulle calotte campionate 2,8 mm, 80 passaggi di distanza.

## Riprese Mac per il coordinatore

Confrontare 01fb7b9e e il ramo a parità di camera, seme, ora e passo. Per studio con CHROME impostato e server della rispettiva revisione, sostituire prima con dopo nella seconda esecuzione.

```sh
PORTA=5410 COLONNE=3 LATO=768 CELLE='[["pompon",-37,0.48,0.2,0.12,0],["pompon",-37,0.48,0.2,0.12,1],["pompon",-37,0.48,0.2,0.12,2],["trecce",115,0.52,0.15,0.13,0],["trecce",115,0.52,0.15,0.13,1],["trecce",115,0.52,0.15,0.13,2]]' node prove/berretti-studio.mjs prove/uscite/mondo/prima-pompon.jpg
PORTA=5410 node prove/inerzia-lana-studio.mjs prove/uscite/mondo/prima-inerzia
```

In gioco Ultra nativo, terrazza con neve e poi luce radente davanti al legno. Per il banco NPC vesti('montanaro', seme) restituisce berretti 0, 1, 3, 5, 7, 9 rispettivamente con semi 33, 6, 12, 58, 1, 14. Sono semi del guardaroba, non numeri di posto. Riprendere seduto mentre canta o si gira, profilo e tre quarti a 0,8 e 2 m, sequenza di allontanamento e ritorno a 8 e 16 m. Verificare anche la base del pompon contro la calotta, l'eventuale alone dei fili, lo stacco del volume lontano e l'ombra in oscillazione. Campionare tempi di costruzione e fotogramma. Nessuna verifica visiva locale né voto nuovo.
