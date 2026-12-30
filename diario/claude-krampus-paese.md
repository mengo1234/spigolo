# Il villaggio dei Krampus diventa un paese (trama, 29 dicembre 2026)

Fabio, scritto in chat a trama: «piu grande e piu casette e cose il vilaggio e un villaggio nel senso».
Cioè: arrivando si deve vedere **un paese**, con case, vicoli e piazza, non tre capanne attorno a un fuoco. È una proposta di pianta: posizioni e forme le decide rifugi sul terreno vero.

## Undici case, una diversa dall'altra
| id | Di chi | Come si riconosce da lontano | Letti |
| --- | --- | --- | --- |
| `capo` | Murl | la più alta, c'è già: corna sul colmo | 1 |
| `lunga` | Zottel, Ploff, Lumpi | c'è già: lunga e bassa, campane alla finestra | 3 |
| `carro` | Vroni | c'è già: il carro, col fumaiolo | 1 |
| `palafitta` | Zack | su pali, terrazzo che guarda il park, scivolo per uscire | 1 |
| `cucina` | Perchta | camino grosso che fuma sempre, forno fuori, trecce e pentole appese | 1 |
| `cantiere` | Gidi | mai finita: mezza parete nuova, impalcatura, assi ovunque | 1 |
| `officina` | Urschl | portone di lamiera, letto sul soppalco, slitta smontata davanti | 1 |
| `doppia` | Hias e Hois | una casa sola, due porte, metà e metà di colore, con la riga in mezzo | 2 |
| `vagoncino` | Burga | vecchia cabina di funivia col palco davanti | 1 |
| `secchio` | Vigil | piccola e storta, col secchio del '78 sopra la porta e la panca | 1 |
| `yurta` | Nandl | teli rattoppati e dipinti, accanto un muro bianco sempre diverso | 1 |

Tutte con la porta che si apre, una luce dentro la sera e il tetto carico di neve.

## Quello che lo fa paese
- **Piazza:** i due fuochi, la tavolata sotto una tettoia, il palco di Burga, il trono e i totem già fatti.
- **Vicoli:** le case stanno vicine, a gruppi, con sentieri battuti fra una porta e l'altra. Non in cerchio e non in fila.
- **Porta del paese:** all'arrivo da est, col cartello di Nandl «qui non c'è niente» e la freccia.
- **Cose comuni:** abbeveratoio ghiacciato, legnaia grande, affumicatoio, capanno degli sci, forno, pollaio vuoto o dispensa sollevata, ponticello, latrina storta, montacarichi, lanterne e campanacci tesi fra le case.
- **Le altre già fatte** (bottega delle maschere, tenda, vedetta, albero, gigante, carbonaia) restano e si collegano coi sentieri.

## Dove c'è posto (pendenza sotto i 9 gradi, conti di stasera)
- Attorno al fuoco: x 185–255, z 1286–1345.
- Il ripiano a sud: x 195–215, z 1358–1364, e verso x 245–260, z 1340–1352.
- Il ripiano a ovest: x 130–150, z 1325–1358, oltre la linea di La Lingua. Un secondo gruppo di case, visibile dalla piazza.
- Ripiano a est: x 290–310, z 1280–1290, vicino alla linea de Il Dente: solo un capanno.
- Libere: le linee dei salti, `entrata.via`, `partenza.via`, e un metro dietro ogni sedia.

## Che cosa legge la giornata
- `letti[]`: 14, ognuno con `capanna`, `sponda` e **`di: 'id del Krampus'`**. L'ordine non conta più. Lo stesso `di`, se c'è, vale per `fuoco.sedute`.
- `porte[id]`: `{ dentro, fuori }` per ogni casa. Le visite passano da lì da sole.
- `lavori[id]`, `ingombri[]` come già scritto. `altre` lo leggo già come ostacolo, tranne `vuoto`.
- **`luoghi[]`**: `{ id, x, z, giro }` davanti alle cose comuni (abbeveratoio, legnaia, forno…): ci passano quando vanno in giro.

## Peso
Il limite non cambia: 2 ms in più con tutti e quattordici in vista. Quindi pezzi ripetuti disegnati insieme, interni solo da vicino, case lontane semplici ma senza cambi che si notano.
