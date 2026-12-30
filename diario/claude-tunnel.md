# I tunnel di ghiaccio (ramo claude/spigolo-tunnel)

## Il primo: L'Organo di Ghiaccio
- Parte a 1910, 672, 52 m al coperto. Dei sei posti di partenza nessuno aveva insieme arrivo e ritorno sciando: questo sì (da una pista a 324 m, ritorno dopo 366 m), e lo controlla `prove/tunnel.mjs`.
- `src/tunnel-ghiaccio.js`: via, forme, ghiaccio, regole. `src/tunnel-arredo.js`: quello che c'è dentro.
- Le monete fanno suonare la canna più vicina. Baule (+30) e moneta nascosta (+15) una volta per salvataggio.
- A colpi (evento `sparo`, solo se `da` è `tu`): cinque geodi (3 monete l'uno, +20 una volta sola se tutti), le canne suonano.

## Il ghiaccio da vicino
- Le pareti sono scavate a conche come nelle grotte glaciali: pendenza, altezza e crepe aperte in una carta fatta dal gioco. Fondi più scuri, creste più chiare. Il lucernario non brucia più il bianco e il raggio si spegne quando ci passi dentro.

## Prove
- `prove/tunnel.mjs organo` senza grafica; `prove/spigolo-organo.mjs` studio e partita; `prove/tunnel-partita.mjs` scende nel gioco vero e misura neve sopra gli sci e tempi di entrata e uscita.
- Mammut, lupi e yeti stanno nel ramo `claude/spigolo-tunnel` e arrivano dopo.

## Visto in partita sui Mac
- **La prima volta dentro la galleria la neve saliva fino al tetto**: solchi e impronte leggevano la cima della duna. Ora sotto la volta non la leggono.
- **Duna e rampe avevano la faccia in giù**: di fianco e dall'alto si vedeva il guscio di ghiaccio. Ora guardano in su, e `prove/tunnel.mjs` lo controlla.
- **Attacco col pendio**: fianchi larghi e irregolari, sponde di neve soffiata ai lati delle bocche, che si sentono sotto gli sci.
- Ghiaccio scavato a conche; il raggio di sole si spegne quando la camera ci entra.
- Discesa intera senza cadute né scatti. **Manca la misura dei ms sul PC di Fabio.**

## Organo di Ghiaccio pronto per main (30 dicembre 2026)
- Visto in partita sui Mac (giro 52729517520), giorno, notte e con la neve: nessuna caduta, pavimento intero dietro gli sci, moneta nascosta che si fa piccola vicino all’occhio, gocce delle canne senza taglio.
- Il ghiaccio si disegna per primo fra le cose piene ma **dopo** i solchi degli sci (ordine -20): prima di -26 il solco buca il pavimento.
- Scatti: sei con e sei senza tunnel sulla stessa discesa, quindi non sono suoi.
- **Peso, PC di Fabio, Ultra 1920×1080:** prima di cambiare l’ordine 3,1 ms da fuori, 5,1 alla bocca, 6,3 dentro. Dopo: non ancora misurato. Il limite era 1 ms, la regia lo fa entrare lo stesso.
- Fuori: gli altri sentieri nascosti.

## La Culla dei Mammut
- `src/tunnel-cuccioli.js`: tunnel a -900, 1150. Tre cuccioli dormono nel nido, si svegliano, spruzzano 3 monete a testa, ti corrono dietro. All'uscita tre lupi veri: scappano se spari o se gli vai addosso sciando (+40 la prima volta, +10 dopo, mai più spesso di ogni 7 minuti). Senza arma si passa lo stesso. I cuccioli non si possono colpire.
- Visto pulito nello studio (nido, risveglio, monete, pitture, corsa, discesa intera), **mai in partita**; i lupi nello studio non ci sono. Va su main per la consegna del 30 dicembre 2026, che non chiede la partita.
- Peso non misurato.

## Pavimento e mira
- Da fermi si affondava fino a mezza gamba: per il gioco lì la neve era fresca, e il pavimento del tunnel non si scava. Ora dentro è pesta e la nevicata non si accumula sotto la volta. Visto il difetto sui Mac (giro 52743212947); la correzione è provata solo in Node.
- Accanto alla parete, mirando, la camera guardava fino a 42 gradi via dal colpo: ora la direzione non cambia. Provato solo in Node.
## Mirare dentro il ghiaccio
- La camera che resta nella galleria spostava anche il punto guardato: accanto alla parete, mirando, si guardava fino a 42° via dal colpo. Ora mentre si mira la direzione non cambia; con gli occhi suoi (e nel cannocchiale) l'occhio resta dov'è. `prove/tunnel.mjs` lo misura, `prove/spigolo-ghiaccio-duro.mjs` lo guarda in partita.
- `tunnel.sguardo` lo chiama già `montagna-mani.js`, per ultimo, anche dentro il cannocchiale. In `armi.js` `this.M.tunnel` non c'è (il tunnel sta in `mondo.montagna`): quella riga non fa niente e si può togliere.

## Il ghiaccio ferma i colpi, gli arredi nascosti non si disegnano (30 dicembre 2026, sera)
- `src/tunnel-colpi.js`: `colpito` cerca il primo triangolo vero del ghiaccio, a mazzetti di 48 con la loro scatola (0,2-0,3 ms a colpo in Node). `armi.js` lo chiede in `raggio`: schegge azzurre, foro e suono di sasso sul ghiaccio; da fuori la duna ferma i colpi come neve.
- `inVista`: baule, nido, polvere, fiammelle, geodi e cuccioli non si disegnano se in mezzo ci sono parete e duna, o se da lontano sono più piccoli di cinque punti. Nel dubbio si disegnano.

### Visto in partita (30 dicembre 2026, notte)
- Giro Mac 52765388666: la prova degli spari era rotta (leggeva gli argomenti di `arriva` spostati di uno) e le foto da fuori prendevano lo sciatore in volo o girato dall'altra parte. Corrette tutte e due.
- Giro Mac 52840585709, tutto verde: i colpi arrivano su `muro`, duri, a 8 m di lato, 12-13 m con le spalle al ghiaccio, 21 m lungo la galleria. Fori chiari, schegge e polvere si vedono (`segno-*`). Di fianco 0 arredi su 11, davanti 11, da 90 m 9.
- **Corretto:** mirando dalla spalla con la parete a destra o alle spalle la camera scivolava lungo il ghiaccio e finiva di fianco allo sciatore, che usciva dal quadro (307 volte su 1629 nella prova). Ora `accorcia` la avvicina a lui, dove manca posto la alza sopra il casco, e non la fa passare dentro canne e colonna. Con le spalle proprio al ghiaccio si vede solo la galleria, senza di lui: è voluto.
- **Da misurare sul PC:** `partita:arredi:organo` e l'Organo da fuori, che costava circa 2,2 ms su Ultra 1920×1080 in una misura sporca. Sui Mac di GitHub la differenza con e senza arredi sta nel rumore (1-2 ms su 35-50).
- **Difetti aperti:** la Culla dei Mammut e i suoi tre lupi non sono mai stati visti in partita. Da molto vicino la polvere dello sparo copre il foro per mezzo secondo.
- **Dopo, uno alla volta:** Tubo di Ghiaccio, Grotta dei Cristalli, tunnel con gli indizi dei Krampus (vicino al villaggio, forse 334, 1203), altri sentieri nascosti. Ognuno con un'idea sua.
- **Non toccare:** l'aspetto di mammut e yeti, approvato da Fabio. Il pelo con meno strati è stato provato e scartato: si vede la pelle.
