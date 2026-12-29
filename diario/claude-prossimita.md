# Persone che capiscono la situazione · ramo `claude/spigolo-prossimita`

- **Fatto:** sei difetti delle prime foto, amici, famiglia, pericolo sentito (spento). Prove Node tutte giuste. Sul PC viste in partita solo le foto di `davanti` (prima parte): a piedi, sci di fianco, sguardo che si legge; il posto resta mezzo in ombra e il passo per scostarsi sembra troppo lungo.
- **Non visto in partita:** tutte le altre scene. Il giro Mac 52408258050 (versione ba3ea13d, senza famiglia e pericolo) è finito ma foto e registri non sono stati scaricati né letti: rete caduta.
- **Prossimo passo:** scaricare quel giro e guardarlo, accorciare il passo, cercare un posto al sole; poi la riga in `persone.js` e, dopo averlo visto, `accendi()`.

## Difetti visti nelle foto e corretti
| Che cosa si vedeva | Che cosa era | Adesso |
|---|---|---|
| gli sci in spalla ti attraversavano | sporgono 1,2 m davanti alla spalla destra; restavano puntati su di te (dentro il tuo corpo per 5-8 s a scena) | si gira e ti tiene di fianco; nessuna rotazione li porta a meno di 42 cm da te o dagli altri; camminando non riparte se te li porterebbe addosso |
| corpi uno nell'altro | si misuravano i centri | si misurano mani, gomiti, ginocchia, testa e sci veri |
| gambe nella neve a bordo strada | contava solo il muro | dal pulito non passa mai su neve, sassi, gradini, auto |
| alle spalle ti guardava solo il 12% | si girava a metà e gli occhi non arrivavano | si gira fino a vederti (la soglia della prova è la stessa) |
| chi infastidivi andava a consolare l'amico | mancava il confronto fra i due | va solo chi ti ha più lontano, una volta, girando attorno e non attraverso |
| camera nel muro, ombra, qualità leggera, posa da sci | era la prova | posto, ora e camere scelti coi raggi; ultra verificato prima di scattare; giocatore a piedi vero; viste di lato e a 2 m |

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

| amici: vede solo uno | l'altro lo capisce guardandolo; poi si scambiano un'occhiata |
| amici: insisti con uno | l'altro gli si mette accanto |
| amici: uno resta indietro | chi è avanti si volta, aspetta, ripartono insieme |
| famiglia: vai verso il bambino | il grande si mette in mezzo, il piccolo gli va dietro; se insisti lo porta via, poi tornano |

**Pericolo sentito** (`src/pericolo.js`), spento finché nessuno chiama `accendi()`: il suono arriva dopo un istante e con una direzione incerta; ognuno si ferma, cerca, ascolta, si allontana o scappa coi suoi tempi. Chi vede chi ha sparato scappa da lui, gli altri da dove credono. Petardo visto: si calmano. Un grande e il suo bambino partono sempre insieme.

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

Per accendere anche il pericolo, dopo averlo visto: `import { accendi } from './pericolo.js'` e `accendi()` nel costruttore di `Persone`. `src/panico-piedi.js` è già collegato e, da spento, fa quello che faceva.

## Prove
Tutte a 30, 60 e 120 Hz, senza browser; ognuna sta sotto il minuto tranne la folla.
- `prossimita.mjs`: le scene con una persona. `prossimita-corpi.mjs`: corpi e sci veri, suolo. `prossimita-insieme.mjs`: amici. `prossimita-famiglia.mjs`. `prossimita-pericolo.mjs`. `prossimita-tu.mjs`: il giocatore a piedi delle foto.
- `prossimita-folla.mjs`: sei minuti a caso e il costo. 64 persone in 7×7 m con te in mezzo: da 0,4 a 0,9 ms in più a fotogramma secondo quanto è occupato il PC; prima delle correzioni 0,06-0,8.
- `spigolo-prossimita.mjs prima|dopo [filtro]`: le stesse scene in partita, con tre camere.
- `fuga.mjs`, dopo aver toccato `panico-piedi.js`: due giri su due tutto a posto (prima del ramo era instabile). `scansa.mjs`: tutto giusto.

## Limiti
- Nel giro a caso due persone arrivano a 0,24 m fra loro, con e senza il mio lavoro.
- Non provati: terrazze, gruppi fuori dal paese, fila dell'impianto, sci in mano o altri oggetti lunghi.
- Le famiglie e gli amici reagiscono da fermi; se camminano resta il comportamento della persona singola.
