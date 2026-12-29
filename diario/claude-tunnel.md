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

## Mammut corretti
- Il fianco spelato non era un'ombra: le orecchie tiravano 7.900 punti della pelle su 18.500 (peso col segno sbagliato). Ora l'1,9%, e `prove/mammut.mjs` lo controlla. Zanne e ginocchio di dietro girati giusti.
- Rivisti nello studio, giro 52583324997: madre, cucciolo e Culla buoni.

## Lo yeti rifatto e i piccoli
- `src/yeti-forma.js` scolpisce adulto e cucciolo (lavoratore `yeti.worker.js`); `src/yeti-corpo.js` tiene ossa, pose e misure di prima, quindi `src/yeti.js` non è cambiato: caccia, manata e cioccolata sono le stesse.
- `src/yeti-piccoli.js`: solo di notte, a chi passa entro 150 m dalle orme di una tana. Tre fratelli si tirano palle di neve; entro 24 m scappano giù per la pista e si rincorrono: +5 l'uno, +30 la prima volta che si prendono tutti, +10 dopo. Se ti fermi ti stuzzicano. A uno sparo si tuffano nella neve: nessun danno, nessun premio.
- Prove: `prove/yeti.mjs` (maglia intera, nessuna posa la strappa), `prove/yeti-piccoli.mjs` (terreno vero: presi tutti 3 volte su 4 da un inseguitore automatico). Studio: `prove/yeti-studio.html`.
- Peso sulla scheda grafica: `prove/pesa-tunnel.mjs`, col turno del PC.
- Limiti: mai visto in partita.

## Dopo la prima prova in partita
- **Dentro la galleria la neve saliva fino al tetto.** Solchi e impronte leggono la neve riportata (`manto.js`), che per loro era la cima della duna. Ora `Tunnel.sottoIlTetto()` la toglie dalla via; la prova lo misura.
- **Attacco col terreno.** Fianchi più larghi e irregolari che muoiono nel pendio, e due sponde di neve soffiata ai lati di ogni bocca (`Galleria.ala`), che si sentono anche sotto gli sci.
- **Ghiaccio** scavato a conche, raggio di sole che si spegne quando la camera ci passa dentro.
- **Mammut**: palpebre, iride bruna, orecchie, gonna di pelo, zampe a colonna, avorio caldo. **Yeti**: pelle grigia asciutta e grinzosa, iridi più piccole.
