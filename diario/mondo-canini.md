# Canini · codex/mondo-canini

Base 2cfbf3fa con main 01fb7b9e già incluso. Preflight su CANTIERE, novita, sovrapposizioni e rami remoti. Riservato il solo src/arcate.js, con prove/mondo-canini.mjs. Riferimento 52434434623, dopo-studio di tu e maestro, sorriso laterale ±25°, apertura frontale e bevuta a 35°, fotogramma 35.

## Corone e contatti

Il canino lontano appariva appuntito da entrambi i lati. Il dislivello del centro rispetto ai due campioni a ±0,52 della semilarghezza passa da 0,755 a 0,139 mm con un raccordo quadratico sia sul margine sia sul rilievo anteriore. Le facce delle corone si avvicinano e il colore dello smalto si attenua meno sui fianchi. Resta la separazione fra le singole corone. Ho accorciato i laterali inferiori lungo l'arco e mantenuto l'altezza degli incisivi centrali inferiori. Gli incisivi superiori centrali guadagnano 0,04 mm per mantenere la distanza a riposo sotto 1 mm in verticale. Nessuna modifica alle animazioni, alle labbra, a volti.js o al parlato. Restano 20 corone, 960 vertici e 1664 triangoli.

## Controllo ripetibile

Eseguire `node prove/mondo-canini.mjs` dalla radice. Per misurare la base con lo stesso script su 2cfbf3fa usare CANINI_PRIMA=1. La prova impiega i due modelli di gioco, VisoMio a 60 Hz, scala delle ossa, inclinazione della testa e prospettiva locale dello studio. Risolve la profondità di pelle, bocca e arcate nella zona delle labbra. I vuoti sono i campioni senza arcata superiore tra il primo e l'ultimo campione dei sei denti anteriori su ciascuna riga. Comprendono le rientranze del margine. Non misurano il colore finale delle ombre.

| Sorriso 35 | Vuoti prima → dopo | Campioni dei canini superiori prima → dopo |
| --- | --- | --- |
| tu −25° | 722 → 418 | 2673 → 2681 |
| tu +25° | 715 → 419 | 2641 → 2644 |
| maestro −25° | 819 → 455 | 2386 → 2395 |
| maestro +25° | 784 → 452 | 2399 → 2409 |

Nella bevuta del maestro a 35° al fotogramma 35 i due frammenti coinvolgevano incisivo laterale, canino e primo premolare inferiori (81, 93 e 27 campioni). Ora zero su entrambi i modelli ai fotogrammi 30–40 a 35° e al 35 anche a 34° e 36°. A bocca aperta restano visibili gli incisivi di entrambe le arcate. Si vede meno la fila inferiore laterale, in particolare su tu (incisivi laterali inferiori da 466 a 138 campioni, canini da 69 a zero). Da verificare nelle stesse otto immagini su Mac. Proiezione CPU senza shader, illuminazione o antialiasing GPU.

Superate anche le prove Node mondo-bocca, mondo-sorriso, mondo-lingua e mondo-viso. Nessun browser, build o workflow avviato.
