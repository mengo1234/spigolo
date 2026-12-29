# Ginocchia del corpo vicino · codex/mondo-ginocchia

Base a12ecf41 (include 9f96f16c) unita a main 01fb7b9e, copia dedicata 66216c5d. Riservato per questa prova il solo taglioCalzoni in src/sartoria.js. Nessun intervento su cursori, giacca, shader, pose, sagome o file cloud e Claude. Riferimenti della serie 52424513993, dopo-turchese-corpo-taglio-retro-90.jpg e dopo-turchese-corpo-taglio-lato-45.jpg.


## Ripetizione con Node 24 dalla radice

- `node prove/mondo-ginocchia.mjs --base` legge da Git la sola sartoria a12ecf41 sulla stessa base unita a main.
- `node prove/mondo-ginocchia.mjs` controlla la nuova ripartizione con limiti sulle tre pose e su entrambe le ginocchia a 90.
- `node prove/mondo-ginocchia.mjs --shader` simula anche la variante facoltativa in prove/mondo-ginocchia-shader.patch. Patch lasciata separata, non applicata.
- Regressioni leggere mondo-cosce, mondo-cosce-moto e mondo-taglio superate senza ritoccare le rispettive soglie.

NPC 43 vicino con stoffa e morph di mondo-turchese, AltriSciatori.muovi, cuci, cavallo e matrici del gioco. Quote neve campionate dalla precedente sequenza 52406851604, senza ridisegnare il pendio. Valuto sulla tela di base il prodotto tra area orientata e normale media trasformata, rispetto al modulo dell'area a riposo compensato per la scala e col verso iniziale. Scarto triangoli con area sotto 0,5 mm² o verso nullo. Centro del triangolo fra 390 e 610 mm, retro per z sotto −20 mm. La fascia centrale va da 455 a 540 mm. La soglia del 20% comprende anche i valori negativi. Un segno invertito è un indice di rischio, non prova una faccia visibile o una collisione.

| Posa | Retro su 2081, segno invertito lineare / perno / pieghe prima | Dopo | Sotto 20% prima → dopo | Solo fascia su 719, sotto 20% |
| --- | --- | --- | --- | --- |
| 45 | 3 / 14 / 13 | 2 / 13 / 14 | 42 → 31 | 40 → 30 |
| 90 | 15 / 16 / 21 | 12 / 14 / 16 | 139 → 95 | 126 → 85 |
| 135 | 31 / 30 / 29 | 32 / 25 / 23 | 115 → 89 | 99 → 77 |

La rimappatura di snoda quasi raddoppia la pendenza del peso tibiale a metà corsa. Sul lato concavo il tessuto si comprime e pSnodo muove ancora i vertici lungo normali diverse. A 90 nella fascia le inversioni passano da 9 / 12 / 16 a 8 / 11 / 13. I casi sotto il 20% scendono da 57 a 31 e da 69 a 54 sui due lati. La correzione in taglioCalzoni distribuisce la rotazione lungo più tela e la sfuma verso l'interno dove sale il cavallo. Nessun cambio alla forma a riposo o al numero dei triangoli. Invariati i conteggi sul davanti. A 45 resta un'inversione finale in più, a 135 sul lato positivo della fascia i casi sotto soglia salgono da 15 a 20.

La proposta separata riduce la concentrazione della rotazione solo nell'incavo della gamba per il tipo di tela in esame. Insieme ai pesi nuovi porta il retro sotto soglia a 24 / 32 / 46, con 11 / 13 / 27 inversioni finali. A 135 le inversioni aumentano rispetto ai soli pesi nuovi. Valutare separatamente prima di adottarla.

Limiti della diagnosi CPU in double con smoothstep invertito interpretato come polinomio a denominatore negativo. Niente pannelli separati, rasterizzazione, luci, normali del frammento, verifica di ombre o costo GPU. Per verificare la fascia nera ripetere sul Mac le viste taglio retro 90 e lato 45 e controllare anche la curva opposta 135. Nessun browser, build o workflow avviato.
