# La presa in pista

Base `3326771`, riallineata a `07d81af` per il passaggio fra le distanze. Il lavoro riguarda gli sciatori e gli snowboarder che si vedono da vicino, entro le distanze già previste da `QUALITA_PISTA`. Restano il corpo, l'abbigliamento, le attrezzature e le animazioni di partenza di Claude, compresi gli stati esclusivi e le cadute. Il giocatore, la fotocamera e i passeggeri degli impianti non usano questo percorso.

A persone: in `src/corpi-pista.js` ho agganciato la presa dopo l'IK delle gambe e la matrice dell'asta dopo la scrittura delle ossa. Il percorso preesistente continua a gestire la mano che lascia andare l'attrezzo.

## Movimento

- `src/presa-pista.js` mette il manico tra le dita e il palmo del guanto, obliquo dal mignolo all'indice. I 21 angoli della presa si riferiscono alle falangi del corpo della gente. Il pollice si oppone alle altre dita. La pronazione è distribuita sull'avambraccio e il giro del gomito sull'omero, mantenendo le lunghezze e l'orientamento finale del guanto. Il puntale ritarda al cambio di direzione e resta vincolato durante l'appoggio.
- `src/passo-pista.js` calcola la quota del polso a partire dalla distanza effettiva tra polso e puntale. La spinta si esaurisce prima che il gomito superi il fianco. `src/gesti-pista.js` prepara l'apertura del bastone prima del salto e riporta il gomito in avanti al rilascio, evitando di ribaltare il polso dietro il ginocchio.
- `src/presa-tavola-pista.js` porta la destra sul bordo tra le punte degli scarponi. Altezza e larghezza dipendono dalla tavola montata. Gambe e busto si raccolgono in volo, il gomito oltrepassa il ginocchio, il pollice preme sul dorso e le altre dita passano sotto la soletta. Il rilascio inizia prima di toccare terra. Il gruppo della tavola sale con gli attacchi, la simulazione del salto resta invariata.
- Nessuna geometria, texture, nuova chiamata di disegno o richiesta di rete. Il calcolo usa vettori di lavoro riutilizzati. La presa della tavola si attiva solo nel salto `afferra`.

## Misure in Node

`node prove/presa-pista.mjs` usa le matrici delle ossa scritte dal gioco sui veri vertici dei due guanti, il profilo del bastone di `PRESE` e i triangoli centrali delle sette tavole. Le prove precedenti usano ora `prove/centro-presa.mjs` che ricava il centro da quattro ossa della mano. Rimane il controllo a 1 mm. Per l'anulare si controllano la falange alla base, meno chiusa per la presa obliqua, e le altre due piegate attorno al manico.

| Misura, 14 casi sugli sci a 30, 60 e 90 Hz, 3.360 pose di mano | Prima | Dopo |
| --- | ---: | ---: |
| Massimo vuoto tra manico e una regione del guanto vicino | 27,30 mm | 0,56 mm |
| Massima penetrazione nel profilo del manico, vicino | 19,49 mm | 3,44 mm |
| Angolo massimo avambraccio–metacarpo del medio | 87,09° | 48,72° |
| Rotazione locale massima del polso, torsione compresa | 179,96° | 52,03° |
| Rotazione massima della mano tra fotogrammi, riportata a 60 Hz | 102,61° | 27,03° |

Otto salti sulla tavola, incluse due taglie da bambino. Prima il dito più vicino restava a oltre 40 cm dai triangoli centrali della tavola al primo campione di presa. Ora lo scarto massimo per dito è 1,42 mm vicino e 3,37 mm al livello medio. L'interferenza con l'inviluppo della sezione al centro è al massimo 2 mm. La rotazione tra fotogrammi, a 60 Hz, arriva a 11,07° per la mano e 16,94° per l'omero. La prova controlla anche la velocità del gomito e la distanza dal ginocchio.

- `node prove/passo-pista.mjs` ha verificato 192 appoggi dei puntali, con scarto massimo di 0,35 mm.
- `node prove/gesti-pista.mjs` ha verificato i gesti e cinque salti con gli sci, con distanza massima palmo–sci fra 8,6 e 21,6 mm a seconda del caso.
- `node prove/appoggi-pista.mjs` ha verificato 4.688 appoggi su 34 stampi, con scarto verticale nullo e laterale massimo di 1,343 mm.

## Confronti in gioco

Usare lo stesso `prove/gesti-pista-studio.mjs` da questo ramo con il server della base e poi con quello aggiornato. Impostare `CHROME` al percorso del browser e adeguare porta e nome di uscita. Per riprendere la sola spinta usare `CELLE='[["spinta",11,76,3.5,1.04],["spinta",31,76,3.5,1.04]]'` e due colonne.

```sh
PRESA=1 L=560 A=560 COLONNE=3 PORTA=5420 node prove/gesti-pista-studio.mjs prove/uscite/presa-pista-dopo.jpg
TAVOLA=1 L=560 A=560 COLONNE=3 CELLE='[["afferra",28,-62,3.8,1],["afferra",42,-65,3,1.3],["afferra",68,-65,3.6,1],["afferra",42,-70,0.88,0,0,"R",-0.32],["afferra",42,42,1.12,0,0,"R",-0.2],["afferra",42,-17,0.94,0,1,"R",0.11]]' PORTA=5420 node prove/gesti-pista-studio.mjs prove/uscite/presa-tavola-dopo.jpg
```


## Il guanto medio e il raccordo con la sagoma lontana

A persone: in `corpi-pista.js` ho raccordato alla posa di `folla.js` l'entrata e l'uscita della maglia dettagliata. In `gente-pista.js` la riga del gesto lontano chiama ora `gestoLontano` in `cambio-presa.js`. Nessun cambiamento ai modelli di folla o alle animazioni del giocatore.

La maggiore distanza dal manico era sotto il mignolo. I vertici del guanto medio perdevano l'imbottitura sul lato interno del palmo. `imbottisciPresa` in `presa-pista.js` la ricostruisce solo per gli sciatori in fase di montaggio del corpo. La maglia vicina resta identica. Nei 14 casi di `node prove/presa-pista.mjs` la massima luce sul manico medio passa da 6,02 a 0,91 mm. La massima penetrazione è di 2,79 mm.

La figura leggera spegneva il saluto appena arrivava il corpo vicino, quando quest'ultimo era ancora invisibile. Inoltre per metà della dissolvenza comparivano assieme i bastoncini delle due figure. La dissolvenza avviene ora con le braccia nella posa della sagoma. Quando termina, appare un solo paio di bastoncini e la mano passa gradualmente alla posa individuale. L'intero raccordo dura un terzo di secondo. In allontanamento la sequenza si inverte. Al riutilizzo si azzerano le fasi dello sciatore scomparso.

`node prove/cambio-presa.mjs` prova saluto, spinta e curva in otto attraversamenti di andata e ritorno sui quattro profili grafici, anche quando si inverte la direzione prima della fine della dissolvenza. In 240 pose a distanza variabile fra vicino e medio restano identiche le posizioni e le rotazioni di tutte le ossa e le matrici dei bastoncini. I valori nella tabella confrontano lo stesso istante sulle due sagome al cambio, prima e dopo il raccordo, senza lo spostamento dovuto al movimento.

| Scarto massimo al cambio | Prima | Dopo |
| --- | ---: | ---: |
| Polso nel saluto | 555,17 mm | 0,01 mm |
| Polso in spinta | 450,14 mm | meno di 0,01 mm |
| Gomito nel saluto | 303,58 mm | 99,29 mm |
| Gomito in spinta | 443,64 mm | 45,02 mm |
| Fotogrammi con due paia di aste, complessivi | 104 | 0 |

## Limiti

La figura lontana accorcia l'avambraccio quando interpola due gesti. Per il corpo dettagliato si mantiene la lunghezza dell'osso. La differenza sul gomito è ancora visibile in una parte della breve dissolvenza e va controllata in movimento. Nella presa sullo sci la mano tiene anche il bastone e resta meno aderente che sulla tavola. Si misurano distanze da vertici e superfici di riferimento, senza simulare la compressione del tessuto. Sul Pixel reale restano da verificare la fluidità in gruppo, la transizione alla sagoma lontana, il rientro dopo una rotazione e l'assenza di scatti cambiando distanza durante una spinta.
