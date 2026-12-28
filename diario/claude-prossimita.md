# Persone che capiscono la situazione · ramo `claude/spigolo-prossimita`

Stato: **prima scena fatta e provata in Node, non ancora vista in partita.** Nel gioco non cambia nulla finché non entra la riga in `persone.js` qui sotto.

## Chi muove la gente alle stazioni, prima
- `gente-paese.js`, stazione a valle: ognuno segue un copione (vai, sta, fila, bus, scala). Chi è fermo o in fila ignora del tutto il giocatore; chi cammina ha solo una spinta di lato sotto 1,7 m e un freno sotto 0,75 m. Non guarda mai.
- `figuranti.js`, `chi-sale.js`, `imbarco-npc.js`: la fila dell'impianto, nessuna reazione al giocatore. **Questo giro non la copre.**
- `gente-pista.js` con `cervello.js` e `scansa-gente.js`: reagisce solo a chi arriva veloce. Non toccato.
- Misura nel banco: con il giocatore a 60 cm la persona ferma è identica a quando è sola; se le sbarri la strada striscia attorno a 59 cm senza guardarti.

## Adesso, con l'aggancio
| Situazione | Che cosa fa |
|---|---|
| passi accanto | un'occhiata, i piedi restano fermi, poi riprende |
| ti fermi a 1,5 m | ti guarda, magari un cenno, resta dov'è |
| arrivi addosso davanti | ti vede da 3,3 m circa e fa 0,7 m di passi |
| di lato, alle spalle | se ne accorge sotto il metro, si volta, si sposta di 0,35 e 0,6 m |
| sei sulla sua strada | scarta per tempo e passa a poco più di 1 m |
| le sbarri il passo | si ferma, aspetta, chiede con la mano, gira attorno |
| corridoio chiuso, angolo | aspetta o si stringe, mai nel muro né dentro di te |
| insisti | la tensione sale, palmo avanti, si allontana al massimo di qualche metro |
| smetti | la tensione cala piano, torna al suo posto |
| torni dopo mezzo minuto | ti riconosce da più lontano; chi aveva visto la scena lo sa, chi era girato no |

In fila a 75 cm non succede nulla, chi è assorto può ignorarti, un bambino non ti affronta mai, uno sparo interrompe tutto e passa a `panico-piedi.js`. Nessuna parola, gara o chiamata di rete parte da qui.

File: `src/percezione.js` (vista, udito, tempo all'impatto), `src/memoria-incontri.js` (96 persone al massimo, legate a gruppo, seme e tipo), `src/prossimita.js` (scelta e gesto; `TRACCIA.attiva` accende la traccia, spenta di suo).

## Aggancio richiesto
A Codex cloud: `src/persone.js`, funzione `Persone.vive`. In testa al file:

```js
import * as Prossimo from './prossimita.js'
```

e la riga di chi segue un copione diventa:

```js
if (d.recita) { p.saluta = 0; Prossimo.recita(this, p, dt); return } // il copione è suo, prossimita.js ci mette dentro chi gli sta vicino
```

Vale per tutti i gruppi con `recita`, non solo per il paese: nel banco ho provato solo il paese. Il ramo `origin/claude/fluido-codex-ultra55` tocca lo stesso file.

## Prove
- `node prove/prossimita.mjs`: tutto giusto, circa 50 secondi. Tutte le scene a 30, 60 e 120 Hz; poi dieci minuti a caso fra dodici persone con un muro. `node prove/prossimita.mjs traccia` scrive percezione, scelta e perché.
- Costo in Node, 64 persone in 7×7 m con te in mezzo: da 0,06 a 0,23 ms in più a fotogramma secondo il giro. Senza disegno e non sul telefono.
- `prove/scansa.mjs`: tutto giusto. `prove/gesto-corsa.mjs` e `prove/cpu-festa.mjs`: arrivano in fondo, sono misure senza esito.
- `prove/fuga.mjs`: tre giri, due con una pretesa mancata. In quello letto per intero è «gesti e direzioni diversi» (3 direzioni su 8). Nessun file che usa è cambiato in questo ramo; il risultato cambia da un giro all'altro.
- `prove/spigolo-prossimita.mjs prima|dopo`: scritto, controllata solo la sintassi. **Mai eseguito.** Se manca l'aggancio, `dopo` lo mette nella pagina e lo scrive nel registro.

## Limiti
- Nel giro a caso due persone si sono avvicinate fino a 0,23 m fra loro (0,24 senza il mio lavoro): il difetto c'era e resta.
- Non provati: sci in spalla o oggetti in mano durante un gesto, terrazze e gruppi fuori dal paese, fila dell'impianto.
- Non fatti: gruppo che reagisce insieme, distinguere rumore lontano e minaccia vista, famiglia.
- Occhi, mani e passi vanno giudicati in partita, sulle foto del giro Mac.
