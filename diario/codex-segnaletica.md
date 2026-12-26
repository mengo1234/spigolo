# Protezioni dei cartelli di pista

Base `e39c02f`. Ho controllato `CANTIERE.md`, `diario/oggetti.md`, il foglio cartelli e il montaggio dei modelli in `piantaCartelli`. Claude aveva già curato reti, paline e stampa delle insegne. Sono partito dagli appoggi dei cartelli. La protezione del cartellone aveva un collo di raggio 100 mm attorno a un tubo di 57 mm, con 43 mm di luce per lato. Le guide dietro ai tre pannelli lasciavano 5 mm d'aria verso la lamiera.

A oggetti: in `src/cartelli.js` ho collegato `src/protezioni-cartelli.js`. Restano il banco, le serie, le scritte bilingui, i colori di pista, la ferramenta di Claude, le controventature e i cumuli a terra.

A urti: restano invariati posizioni, raggi, gestione degli ostacoli e marcatura SUOLO. Il test copre anche i due piedi del cartellone distanti 3,56 m fra loro su un pendio trasversale.

## Forme e riferimenti

Ho osservato il [panorama 76](https://www.sudtirol360.it/clienti/ratschings-jaufen/it/index.html#s=pano76) per la sagoma della protezione arancione sotto la neve, il [90](https://www.sudtirol360.it/clienti/ratschings-jaufen/it/index.html#s=pano90) per la fodera gialla attorno a un montante e il [159](https://www.sudtirol360.it/clienti/ratschings-jaufen/it/index.html#s=pano159) per il bollo rosso sul palo sottile. Nessuna immagine importata. La minuteria è ricostruita, le foto non consentono di misurarla. Il bollo nel panorama è su un semplice palo. Nel gioco ho conservato la protezione colorata di Claude e ho lasciato la sezione più tonda rispetto alle protezioni larghe.

- L'imbottitura ha facce gonfie e spigoli morbidi. Il profilo si stringe sotto le cinghie, con pieghe sulla spalla, sormonto verticale e bordo saldato a metà altezza. Sul dorso ci sono due fibbie metalliche a scorrimento, traversino, nastro ripiegato e passante in gomma.
- La neve chiude attorno al tubo o al montante quadrato del quadro LED. La sommità cambia con l'esposizione simulata di ciascun piede. Il colore di serie si applica alla fodera e lascia intatte neve, fasce e fibbie.
- Una sezione a omega collega le fascette alla lamiera dei sei avvisi, dei bolli e dei cartelloni. Il profilo ha spessore di 2 mm, ali a contatto col retro e normali separate a ogni piega. Ho prolungato le alette delle fascette e portato le teste dei rivetti a contatto con le targhe.

## Prove e costo

`node prove/protezioni-cartelli.mjs` verifica i quattro modelli ai tre livelli. Controlla gli indici e gli attributi, 32 raggi attorno a ciascun collo, cinghie, fibbie e alette di montaggio. Fa anche comparire tutte e sei le stampe degli avvisi in una scena Node con una pista in pendenza. `node prove/urti.mjs` e `git diff --check` superati. Il raster software di controllo non simula le trame né le ombre del gioco.

| Triangoli prima → dopo | Lontano | Medio | Vicino |
|---|---:|---:|---:|
| Avviso | 300 → 266 | 1468 → 1422 | 3646 → 4574 |
| Bollo | 326 → 292 | 1402 → 1356 | 3990 → 4918 |
| Cartellone | 476 → 408 | 2788 → 2792 | 7352 → 9160 |
| Quadro LED | 386 → 352 | 982 → 960 | 2000 → 2808 |

Le forme nuove usano le maglie e gli shader già presenti. Nessun caricamento aggiuntivo di trame. Le fibbie e il profilo piegato compaiono solo al livello vicino. Le guide aggiungono vertici per distinguere le normali delle pieghe. Il cartellone vicino passa da 4618 a 6370 vertici, il medio da 1781 a 2055. Sul Pixel 10 Pro XL restano da misurare fluidità e scarto visivo passando dal profilo pieno alle guide semplificate. Verificare anche la leggibilità sulla pista nera in ombra e gli appoggi in forte contropendenza.

## Riprese comparabili

Dalla radice della copia in prova, con un solo server sulla 5420. Cambiare il nome di uscita per la seconda copia. Per le distanze maggiori ripetere con il grado 1 e poi 0 e le viste `20,12,1.5,.3,30|145,32,1.5,.2,28`.

```sh
mkdir -p prove/uscite
PORTA=5420 L=720 A=520 node prove/oggetti.mjs banco prove/uscite/protezione.jpg cartelli:provaCartello:cartellone '25,2.25,1.05,.44,49,1.78,0|145,.82,1.28,.19,40,1.78,0|-55,.87,1.7,.32,43,-1.78,0|142,1.12,2.96,.14,46,-1.78,0' 2
PORTA=5420 L=720 A=520 node prove/oggetti.mjs banco prove/uscite/avviso.jpg cartelli:provaCartello:avviso '26,1.5,.66,.23,48|-146,.65,.82,.16,39|-48,.54,1.09,.18,43|155,.91,1.91,.1,49' 2
```
