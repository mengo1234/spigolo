# Incisivi del protagonista nella U

Copia modelli, ramo codex/mondo-incisivi da e1787d6c. Controllati main, novità, PR, cantiere, sovrapposizioni e rami Claude pubblicati. Registrazione centrale e Mac al coordinatore.

## Diagnosi

Nelle tre macro tu-u-1 a 0 e ±65° di 52465172931 si vedono una porzione ampia di smalto e due piccoli tratti bianchi di tre quarti. Le foto di riferimento precedono e1787d6c. Sul modello di e1787d6c la prova numerica attribuisce tutti i campioni dentali scoperti della U agli incisivi centrali superiori. Le altre corone restano coperte. Si tratta di quanto emerge sotto il labbro quando si protende, senza evidenza di denti passanti attraverso la pelle.

La riduzione comune alle due teste penalizzava la bevuta del maestro. Accorciare i soli superiori di tu portava il distacco verticale a riposo a 1,641 mm e falliva mondo-bocca. Scartate entrambe le varianti.

## Intervento e limiti

In src/arcate.js i margini dei quattro incisivi centrali giocabili di tu salgono insieme di 0,68 mm, con il colletto fisso. In src/volti.js il solo percorso conBocca passa la base a denti e arcate. La cache è per geometria della testa, già distinta per gioca:tu, gioca:maestro e id dei dialoghi. Nessuna modifica alle labbra, ai pesi, al parlato o al materiale. Restano 960 punti e 1664 triangoli delle arcate. Nessun aggiornamento aggiunto per fotogramma.

Dalla radice con Node 24 e storia Git eseguire `node prove/mondo-incisivi.mjs`. La prova importa in memoria anche la versione base e riesegue mondo-canini esponendone la proiezione numerica. Conteggi dei campioni attribuiti ai due centrali superiori, a 28 cm e FOV 30°. Nessun rendering o antialiasing.

| Tu | Prima | Intervento |
|---|---|---|
| U −65°, 0°, +65° | 53 / 1573 / 52 | 0 / 780 / 0 |
| Riposo e M nelle tre viste | 0 | 0 |
| Sorriso ±25° (− poi +) | 6513 / 6518 | 5777 / 5768 |
| Bevuta ±35° (− poi +), apertura 0,25 | 1292 / 1249 | 649 / 641 |

Le pose di controllo del maestro danno gli stessi conteggi, inclusi 12 campioni a +65° sulla sua U. Distacco verticale minimo di tu 0,961 mm, distanza minima tra superfici a riposo 1,383 mm. Passate anche mondo-sorriso, mondo-labbra-profilo, mondo-commissure, mondo-curva-labbra, mondo-bocca, mondo-lingua e mondo-viso senza cambi alle prove precedenti.

La correzione anatomica vale in ogni posa. In bevuta si vede circa metà dello smalto centrale, nel sorriso rimane circa l'89%. A bocca aperta i centrali inferiori risultano più esposti. Da verificare sul Mac con le due versioni sul rispettivo server, CHROME impostato e `PORTA=5410 ANGOLO=metal LABBRA_MAC=prima node prove/mondo-labbra-profilo.mjs` poi LABBRA_MAC=dopo. Confrontare anche le macro di studio labbra-beve, labbra-apre e lato-sorride-35 a ±25°. Nessun browser, workflow o giudizio visivo sul risultato locale.

La correzione delle normali di Jason resta separata. Nessun cambiamento a bordo-labbra.js o alla fine di arrotondaLabbra.
