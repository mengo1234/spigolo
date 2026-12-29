# Le mani quando si tolgono gli sci, a piedi e in seggiovia

Base della misura 3326771, proseguimento della presa dei bastoncini. In precedenza gli sci salivano alla spalla lungo due traiettorie fisse e il guanto destro continuava a stringere il bastone. Sul campione in cammino le dita restavano a 225–279 mm dalla sezione dello sci destro.

## Intervento

- In `src/presa-sci.js` la destra prende gli sci appaiati per la soletta davanti agli attacchi. La presa si adatta a larghezza e spessore mediante `taglio` e al guanto mediante `chiudi`. La posa relativa agli sci segue il pugno, compensando il movimento di piedi e bacino.
- In `src/stacco.js` lo sciatore si china durante lo sgancio e accompagna gli sci di lato prima di portarli sulla spalla. Alla rimessa l'azione si svolge in senso inverso. Restano i tempi di gioco, gli scatti degli attacchi e il percorso della tavola.
- In `src/sciatore.js` il gomito della destra punta dietro il polso, seguendo l'orientamento della coppia. Rimane il bastone sul laccio. La mano sinistra è libera di puntare il suo.
- In `src/salita.js` gli sci passano dal portasci alla presa del giocatore. In seggiovia i guanti incontrano la sbarra durante la chiusura usando la stessa trasformazione `barraMossa` del veicolo.

## Controlli

Usare `node prove/presa-sci.mjs` per le misure e `MISURA=1` per il confronto con la versione precedente. Il giocatore è quello reale, caricato da `prove/giocatore-nodo.mjs`.

| Picco | Prima | Dopo |
| --- | ---: | ---: |
| Polso destro durante sgancio e rimessa | 76,72° | 34,95° |
| Polso destro camminando | 61,25° | 28,98° |
| Distanza delle dita dalla sezione nominale durante il campione a piedi | 225–279 mm | entro 2,0 mm |
| Scarto dalla sbarra quando è chiusa all'85% | 195,52 mm | sotto 0,01 mm |
| Scarto dalla sbarra chiusa | sotto 0,01 mm | sotto 0,01 mm |

In uscita dalla cabina lo spostamento massimo in venti intervalli è 88,64 mm, entro la soglia di 160 mm di `prove/sedile.mjs`. Fra un fotogramma e il successivo a 60 Hz gli sci si spostano fino a 131 mm allo sgancio e 154 mm alla rimessa. La presa è vincolata dal momento in cui gli sci sono appaiati. I primi centimetri di avvicinamento sulla neve rimangono guidati. Le misure sulle dita sono riferite alla sezione nominale del modello, con la pelle deformata, e non comprendono il rilievo fine del dorso. Restano da verificare su telefono il passaggio al dettaglio medio, il profilo dei lacci e la rapidità di sollevamento.

Per le riprese, stessa prova contro i due server, cartelle di destinazione diverse.

```sh
PORTA=5420 CHROME=… node prove/presa-bastoni-studio.mjs prove/uscite/prese-sci piegato solleva spalla afferra sedile
```
