# Sentiero degli Gnomi · casette · 28 dicembre

Ramo codex/mondo-casetta nella copia esclusiva codex-mondo-natura. Modifica 545d2ef8 su 1932b63f. Riallineato a 3a1b920a729dcd868133cdd114902379c756706d (solo CANTIERE.md) con nuova esecuzione dei controlli.

## Intervento

Il foglio prove/fogli/codex-gnomi.jpg mostra i tre ingressi sul banco. Le porte erano già distinte per tinta e simbolo. Il profilo delle cupole usava gli stessi anelli con poche differenze di fase. La soglia veniva posata alla quota del centro del ceppo, pur trovandosi oltre un metro più avanti.

- src/casette-gnomi.js dà a Stella una cupola bassa, a Luna una spalla più larga con cima piegata e ad Abete un cappello alto e stretto. Neve e fungo seguono la stessa curva nei tre stampi. L’arco aggetta sopra la porta con un bordo color miele e una chiave nel colore dell’ingresso.
- src/bosco-segreto.js usa la quota dei due gradini quando il pendio sale davanti al ceppo. Casa, vetri e lanterna si alzano insieme. Un raccordo di neve sotto le radici si chiude nel terreno a valle. Le quote si calcolano una sola volta alla creazione. Nessuna modifica alle coordinate orizzontali, alle rotazioni, agli ostacoli, agli abitanti o ai premi. animali.js intatto.
- Scartata la prima spalla di Luna che raggiungeva 1,926 m contro il raggio disponibile di 1,9 m prima della scala. Ridotta e ricontrollata.

## Controlli locali

Superati node prove/gnomi.mjs e node prove/mondo-casetta.mjs. La seconda prova include il raccordo terreno. Controlla quattro pendenze sintetiche per casa e 324 raggi verso pomolo, intaglio, secondo gradino e chiave dell’arco, con occhi a 1,62 m e dislivelli simulati. Controlla anche profilo, triangoli degeneri, ingombro e limiti del test storico. Larghezze locali della fascia tra 2,38 e 2,64 m nello stampo più vicino, in metri prima della scala, rispettivamente 2,93, 3,12 e 2,38.

| Casa | Lontano | Vicino leggero | Vicino Ultra |
|---|---:|---:|---:|
| Stella | 2498 | 6204 | 9475 |
| Luna | 2588 | 6256 | 9465 |
| Abete | 2439 | 5989 | 9128 |

Rispetto alla base si aggiungono 194, 226 e 258 triangoli per casa nei rispettivi stampi, senza nuove maglie o materiali. Verifiche di sintassi Node e bash, fetch, merge, novita, PR e sovrapposizioni ripetuti. Nessun conflitto sui sei percorsi visibili. Per il ramo di misura iphone55 verificati entrambi gli antenati comuni.

## Ripresa indipendente

Usare tema casetta nell’harness di origin/codex/mondo-locale. Prima il commit del coordinatore subito precedente all’integrazione, dopo lo stesso con la modifica. Il job immagini esegue node prove/mondo-casetta.mjs sul nuovo codice e bash prove/mondo-foto-casetta.sh prima e dopo sui rispettivi server. prove/mondo-casetta-gioco.mjs usa il gruppo reale del sentiero e salva in prove/uscite/mondo/{prima,dopo}-casetta dodici JPEG e i JSON con camera, quota del ceppo, dislivello dei gradini rispetto al terreno, dettaglio corrente e otto campioni di tempo per vista con gl.finish.

Per Stella, Luna e Abete alle progressive 106, 182 e 310 m, camera a 1,62 m dalla neve e Ultra senza upscaling. Arrivo 26 m prima sul tracciato, sentiero 5 m prima, porta frontale a 3,8 volte la scala dal centro. Mezzogiorno per tutte, anche ore 16 per la porta. Mira ancorata alla quota del terreno per mantenere l’inquadratura. Controllare che la pendenza reale non copra le pedate, che la neve sotto le radici non formi uno scalino isolato e che il bordo dell’arco non nasconda gli oblò. Verificare anche la leggibilità delle tre sagome, il raccordo tra livelli in avvicinamento e il costo.

Nessuna ripresa locale, build o azione GitHub avviata. L’appoggio campiona il terreno alla costruzione, senza seguire deformazioni successive del manto. Viste su Mac, giudizio indipendente, integrazione e pubblicazione al coordinatore.
