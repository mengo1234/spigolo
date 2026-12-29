# Ponte e piazzale della cabinovia a valle

## Riferimenti e decisione

Il [tour ufficiale del comprensorio](https://www.racines-giovo.it/it/impianti-di-risalita/live/webcam.html) collega la [scena 33, ingresso dalla strada](https://www.sudtirol360.it/clienti/ratschings-jaufen/it/index.html#s=pano33) e la [31, piazzale fra la scala e le casse](https://www.sudtirol360.it/clienti/ratschings-jaufen/it/index.html#s=pano31). Guardando dal ponte si vedono la scala mobile a sinistra, gli sportelli di fronte e il frontone in legno a destra. Dall'altro lato si riconoscono gli stessi parapetti e il passaggio fra le auto. La foto mostra assi trasversali, montanti chiari su piastre, corrimano e traverso tubolari, quattro tondini sopra e cinque sotto. Nel piazzale si vedono masselli chiari, grata all'ingresso delle scale mobili e cavalletti di legno. I riferimenti sono serviti per osservare la struttura. Nessuna immagine o marchio è entrato nel gioco.

Nel [file delle scene](https://www.sudtirol360.it/clienti/ratschings-jaufen/it/indexdata/index.xml) i punti di ripresa 31 e 33 distano circa 42 m. Proiettando la differenza GPS con la funzione UTM32 di `strumenti/edifici.mjs`, lo scarto trasversale sull'asse della stazione del gioco è circa 1,3 m. È un controllo dell'orientamento. Le coordinate delle fotocamere non sono un rilievo delle spalle del ponte.

Ho mantenuto un solo ponte e le dimensioni di gioco di 4,6 × 6,4 m. Nella stazione di `src/stazioni.js` il suo centro era a x locale −29,6, davanti all'estremità dell'ala vetrata. Ho usato l'asse delle sei casse in `src/biglietteria.js`, ricavato da `31 + (SALA.xs + SALA.x1) / 2 − 0,7 = 33` m. Il centro resta a z locale 20, sullo stesso torrente. Il totem conserva la posizione di prima. Non ho trovato nel gioco un secondo accesso pedonale sul tratto del torrente modellato davanti alla stazione. Il posizionamento è una ricostruzione allineata al modello esistente. L'estensione effettiva del ponte reale e l'eventuale presenza di altri attraversamenti oltre il tratto visibile restano da accertare.

| Misura nel mondo del gioco | Prima | Adesso |
| --- | ---: | ---: |
| Centro x, z in metri | 305,46 / −1345,30 | 243,45 / −1353,88 |
| Terreno lato stazione, z locale 16,8 | −2,116 m | +0,289 m |
| Terreno al centro, z locale 20 | −2,184 m | +0,426 m |
| Terreno lato strada, z locale 23,2 | −2,047 m | +0,617 m |
| Distanza dal centro al bordo stradale più vicino | 0,32 m | 7,95 m |

Quote relative al centro dell'annesso, dal DEM di `public/racines` con `Aperto.spiana()`, `PIAZZE` e i tracciati di `src/paese.js`. Prima la lastra a +0,65 m rimaneva 2,83 m sopra il terreno e occupava parte della strada laterale larga 4,5 m. Adesso anche gli angoli esterni dei raccordi stanno entro un raggio di 5,64 m dal centro del ponte. Le doghe salgono da +0,56 a +0,78 m. Le rampe raggiungono il piazzale a +0,40 m e la neve sul lato della strada.

## Modifiche e prove

- `src/ponte-valle.js` monta soletta, spalle, cordoli, quaranta doghe con biselli, piastre, bulloni, parapetti e tondini. Sotto le casse il basamento si abbassa per liberare il primo gradino. Masselli, grigliato e due cavalletti seguono la quota del piazzale. Le minuterie usano il livello di dettaglio della stazione e gli stessi materiali.
- `partenza()` in `src/stazioni.js` richiama il modulo e tiene i massi fuori dal passaggio. I soli due agganci in `src/aperto.js` attivano l'appoggio dopo la posa delle strade e lo consultano in `altezza()`. Fuori zona l'appoggio restituisce la quota originale, senza creare oggetti. La neve disegnata continua a usare `quotaNeve()`.
- `node prove/ponte-valle.mjs` controlla la geometria fusa di `annesso()`, il DEM, le strade e le collisioni effettive di `Barriere` sui parapetti e sui cavalletti. Tre traiettorie a x locale 31,25 / 33 / 34,75 restano libere nei due sensi. Lo scarto massimo su 159 appoggi campionati è 1 mm. Il raggio colpisce il centro delle doghe e i masselli. Le fughe da 8 mm e il dislivello fra massello e fondo non fanno sobbalzare gli sci.
- La prova Node esclude rendering, ombre, veicoli, comparse e scarpate aggiunte dal disegno delle carreggiate. Oltre la fine del raccordo, a z locale 25,9–26,2, ci sono salti di circa 7–10 cm fra le celle della neve. La quota lì coincide con quella preesistente. Sul Pixel controllare il raccordo con il terreno disegnato, la stabilità dei tondini sottili in movimento e il contatto dei piedi alle due estremità.

## Riprese ripetibili

Con il server Vite della copia di prova e Chrome già configurato per `prove/scatta.mjs`, riutilizzare queste inquadrature su entrambe le revisioni. Le altezze di `mondo` sono relative al suolo.

```bash
PORTA=5420 node prove/scatta.mjs prove/uscite/valle 'casse:mondo=244.50,2,-1361.50,241.56,2,-1340.20,65;strada:mondo=242.11,1.8,-1344.04,243.45,1.0,-1353.88,65;prima-posizione:mondo=306.51,3.8,-1352.93,303.55,3.4,-1331.44,65;piazzale:mondo=243.02,1.8,-1350.83,247.01,2,-1341.62,65'
```

### Controllo degli arredi del piazzale

La ripresa laterale ha rivelato le tre sdraio di `biglietteria.js`, in parte sotto la vecchia pavimentazione. La prima occupava la posizione del cavalletto e la terza entrava nel passaggio. Ho conservato sedute, tela e orientamento al sole, raggruppandole sul piano laterale davanti alla sala. Le rotazioni sono 0,25, −0,2 e 0,1 radianti. Le sedute sono prive di occupanti o accessori appoggiati. `prove/ponte-valle.mjs` monta anche la biglietteria con `officina-case.js`, controlla i dodici appoggi sulla piattaforma entro 3 mm ed esclude intersezioni fra sedute e cavalletti.

## Malga Calice, Enzian e Rinneralm

- **Malga Calice.** La [scheda ufficiale](https://www.racines-giovo.it/it/impianti-di-risalita/live/piste-e-impianti-a-fune.html) conferma la quadriposto raggiungibile dal passo Giovo. Nel modello, `st-3-0-medio` inquadra il lato della stazione d'imbarco del Jaufen Lift. I corsi di larice proseguivano dietro le tre lastre scure. Adesso si interrompono in corrispondenza delle aperture su entrambi i lati. Il vetro arretrato lascia vedere la linea e la meccanica. Ho conservato ingombri, colori e disposizione di Claude. Le cornici, le scossaline, la guarnizione e i dettagli della gronda sono una ricostruzione plausibile. Il [panorama 177](https://www.sudtirol360.it/clienti/ratschings-jaufen/it/index.html#s=pano177) è dedicato al rifugio e non consente di misurare gli infissi della stazione.
- **Enzian.** Nella [scena 106](https://www.sudtirol360.it/clienti/ratschings-jaufen/it/index.html#s=pano106) dal portale si vedono tre ordini vetrati sulla lamiera. La [scena 93](https://www.sudtirol360.it/clienti/ratschings-jaufen/it/index.html#s=pano93), guardando dalla Waldhütte, mostra l'avvolgibile chiaro, la protezione arancione d'angolo e i controventi dietro il vetro. Il nuovo nastro misura 2,55 m in altezza su un fabbricato di 5,2 m. Il lato visibile ha una serranda alta. I due accessi di servizio già presenti restano sul modello, ricollocati sul fianco opposto per liberare i pannelli in vista. La loro posizione reale non è documentata.
- **Rinneralm.** La [scena 159](https://www.sudtirol360.it/clienti/ratschings-jaufen/it/index.html#s=pano159) mostra l'arrivo in quota. Per la rimessa a valle ho mantenuto la fascia di finestre e i tre accessi del modello. Ora si vede la struttura dietro i vetri e il cartello è fissato al pannello fra due serrande. In entrambe le rimesse binari, staffe e luci sono una ricostruzione tecnica. La posizione degli edifici e la linea di risalita rimangono invariate.

Il modulo `src/facciate-impianti.js` usa solo i materiali e i livelli di dettaglio di `src/stazioni.js`. `node prove/facciate-impianti.mjs` verifica le aperture da entrambi i lati, l'arretramento delle lastre e l'occlusione del telaio e dei portoni. Prima del calcolo dell'occlusione ambientale, contando anche le minuterie, i triangoli passano da 86.428 a 89.032 per la stazione di Malga Calice, da 11.014 a 13.522 per la rimessa Enzian e da 7.398 a 9.710 per la rimessa Rinneralm. Sul telefono verificare soprattutto i riflessi in obliquo e il passaggio al dettaglio lontano.

Per fotografie appaiate si può eseguire lo stesso programma sul server della revisione precedente e poi su quello aggiornato. Lo studio costruisce solo gli impianti richiesti, le loro strutture accessorie e il terreno del DEM in materiale neutro. Il file `stazioni.json` conserva punti di ripresa e bersagli in coordinate mondiali.

```bash
PORTA=5420 node prove/stazioni-studio.mjs prove/uscite/stazioni ponte piazzale scala monte lato passaggio salone
PORTA=5420 node prove/stazioni-studio.mjs prove/uscite/rimesse calice calice-vetro calice-fronte enzian enzian-vetro enzian-portoni rinneralm rinneralm-vetro rinneralm-portoni
```
