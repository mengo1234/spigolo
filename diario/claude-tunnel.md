# I tunnel di ghiaccio (ramo claude/spigolo-tunnel)

## Il primo: L'Organo di Ghiaccio
- Parte a 1910, 672, 52 m al coperto. Dei sei posti di partenza nessuno aveva insieme arrivo e ritorno sciando: questo sì (da una pista a 324 m, ritorno dopo 366 m), e lo controlla `prove/tunnel.mjs`.
- `src/tunnel-ghiaccio.js`: via, forme, ghiaccio, regole. `src/tunnel-arredo.js`: quello che c'è dentro.
- Le monete fanno suonare la canna più vicina. Baule (+30) e moneta nascosta (+15) una volta per salvataggio.
- A colpi (evento `sparo`, solo se `da` è `tu`): cinque geodi (3 monete l'uno, +20 una volta sola se tutti), le canne suonano.

## Visto nello studio (Mac, giro 52570198229, versione 9a5bde95)
Buona la base; da rifare facciata gonfia, neve ritagliata davanti alla bocca, raggio di sole bruciato, poco blu di giorno, canne staccate dalla volta. Corretti nella versione dopo, **non ancora rivista**.

## Limiti
- Mai visto in partita: né con la neve vera né con la nevicata, che potrebbe cadere anche dentro.
- Nasce in circa 450 fotogrammi, il più lungo 45 ms in Node sul PC occupato.

## La Culla dei Mammut e la madre nel bosco
- `src/mammut-forma.js` scolpisce il cucciolo e l'adulto in un lavoratore a parte (`mammut.worker.js`); `src/mammut.js` li muove: ossa, passo da elefante coi piedi fermi a terra, proboscide in ritardo, pelo a strati e ciocche.
- `src/tunnel-cuccioli.js`: tunnel a -900, 1150. Tre cuccioli dormono nel nido, si svegliano, spruzzano 3 monete a testa, ti corrono dietro. All'uscita tre lupi veri: scappano se spari o se gli vai addosso sciando (+40 la prima volta, +10 dopo, mai più spesso di ogni 7 minuti). Senza arma si passa lo stesso. I cuccioli non si possono colpire.
- `src/mammut-bosco.js`: la madre nella radura a -250, 450. La prima volta +50. Se le spari o le vai sotto avvisa, poi carica dritto: di lato ci si salva (+15). Dopo sei colpi se ne va. Salvati i cuccioli, due stanno con lei.
- Prove: `prove/mammut.mjs`, `prove/mammut-bosco.mjs`, `prove/tunnel.mjs cuccioli`. Studio: `prove/mammut-studio.html`.
- Limiti: i lupi nello studio non ci sono; niente di tutto questo è ancora stato visto in partita.
