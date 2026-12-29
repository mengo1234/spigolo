# Bosco / abete · piede del tronco · 28 dicembre

Ramo codex/mondo-radici, copia esclusiva codex-mondo-natura. Partenza da origin/main 4f857d6627b38a78084807865bedc382534210e8. Integrato ee38ca09, inclusi i rametti, nel commit 59930e0497ebbd2cd8d4b929df401b557589ce54. Questo è il prima per isolare la modifica alle radici. Il commit successivo si ritrova con git log -1 -- diario/mondo-radici.md.

## Osservazione e intervento

Foto Mac esaminata, esecuzione 52380365590, immagini/prima-albero-12.jpg. Fascia bianca con striature azzurre sulla corteccia alla base del tronco centrale e, più piccola, sul tronco a sinistra. La foto documenta l’aspetto fermo. Lo spostamento della maschera al variare della vista si riproduce con la formula originale.

In src/alberi.js la brina seguiva l’angolo della normale nello spazio della camera e il canale rosso della scorza, che varia anche nel passaggio al dettaglio vicino. La normale veniva poi inclinata verso l’alto con un peso fino a 3. Il materiale è Lambert.

- brinaPiede legge la direzione radiale dalle coordinate locali a riposo vCasa.xz e la quota vAlto rispetto al pendio. Il profilo non usa la camera, la tinta della corteccia o la distanza. Resta discontinuo nella copertura attorno al fusto, con bordi sfumati e senza taglio sulla cucitura.
- Tolta la rotazione artificiale della normale. La polvere copre al massimo il 43,5% del colore del legno, attenua il rilievo delle scaglie e si esaurisce entro 32 cm dal piano locale. Ombra di contatto sfumata entro 40 cm. La parte interna del colletto di neve si scurisce verso la corteccia.
- Stessa geometria, campioni di texture, distanze e chiamate. Il materiale è condiviso con altri fusti. La correzione interessa anche questi e il colletto, senza modifiche alla geometria delle chiome, al terreno o agli shader comuni.

## Prove

node prove/mondo-radici.mjs confronta le espressioni nel materiale effettivo e in quello dell’atlante con la formula numerica. Campiona 702 punti sulle fasce inferiori del fusto a 6, 12 e 18 lati, con tre pendenze e sei altezze. Per ogni punto interpola in prospettiva su 24 viste. Escursione massima della maschera precedente a rosso fisso 0,16 pari a 1, dopo circa 2e-15 in doppia precisione CPU. Questa misura riguarda la copertura, non il colore illuminato dei pixel.

Superati anche node prove/bosco-specie.mjs, node prove/mondo-natura.mjs, node --check src/alberi.js e git diff --check. glslangValidator ha compilato entrambi i fragment shader espansi con i chunk Three.js e prefisso di prova GLSL ES 300, nebbia e luce direzionale. Nel solo prefisso di prova alias per average, nome riservato dal validatore, e inclusione delle dichiarazioni colorspace del renderer. Nessun browser o workflow lanciato.

Fetch, merge, novita, PR e sovrapposizioni ripetuti. Il coordinamento e mondo-natura contengono già la versione di alberi.js di ee38ca09. Nessuna sovrapposizione ulteriore rilevata nei rami pubblicati esaminati. Verificati entrambi gli antenati comuni della misura iphone55.

## Ripresa del coordinatore

Nello studio Mac ripetere la vista albero a mezzogiorno e alle 16, quindi girare intorno allo stesso tronco con luce e meteo fissi. Usare le crepe della corteccia come riferimento. Controllare che la brina rimanga sullo stesso lato, senza strisce brillanti o anello scuro uniforme. Verificare anche sul pendio a monte e a valle, al cambio di dettaglio tra 9 e 17 m e su un larice. Resta da controllare il contatto col dosso reale, che può discostarsi dal piano locale del pendio, e da misurare il costo GPU. Regia, valutazione, integrazione e pubblicazione al coordinatore.
