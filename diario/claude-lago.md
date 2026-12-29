# Il lago gelato diventa un posto dove si sta (claude/spigolo-lago)

Parte da `claude/spigolo-acqua`, aggiornato a origin/main (`1bd22541`).

## Che cosa si fa
- **Baia gelata** a ovest: 30 cm, poi una fascia che cala fino all'acqua. Un solo conto dello spessore (`lago-ghiaccio.js`) per disegno e fisica. Sottile è scuro, spesso è chiaro con le bolle; la corda coi paletti passa dove restano 17 cm.
- **Pattini** alla panca vicino alla riva: spinta alternata, scivolata, curva di lama, frenata di traverso. Le lame lasciano il segno, e di traverso sollevano polvere di ghiaccio. Stessi comandi di chi cammina.
- **Hockey** tre contro tre fra adulti, a 5 gol o 3 minuti. Si entra dal varco coi blu al posto di una persona, che va a guardare. Il salto tira o passa dove si guarda; tenendo il fuoco si carica.
- **Birilli tirolesi** due contro due, 4 mani, con punti 3+2+2. Finita una mano si va a tirare dall'altra parte. La seconda corsia è libera per provare.
- **Il ghiaccio parla**: tonfi e crepe che corrono dove è buono; sotto i 9 cm scricchiola, poi tre stelle, poi cede e si passa a `nuoto.js`.
- **Bambini** solo nel loro angolo dietro il muretto di neve, con un adulto, su 30 cm, a 4,8 m dalla sponda più vicina. Il disco non supera mai le sponde.

## File
Nuovi: `lago-ghiaccio`, `lago-cose`, `lago-solchi`, `lago-vita`, `lago-gente`, `lago-pose`, `pattini-conti`, `pattini`, `hockey-conti`, `hockey-lago`, `birilli-conti`, `birilli-ghiaccio`, `ghiaccio-parla`.
Toccati fuori tema, poche righe: `a-piedi.js` (`P.modo`, un altro modo di muoversi al posto dei passi; `fermaPedone`), `in-giro.js` (il tasto del fuoco va al modo attivo), `atleta.js` e `neve-addosso.js` (brina a velo).

## A Claude audio:
Nessun suono rifatto. Fatti da ascoltare, tutti con `x, z, forza` (0–1):
- `vivo.su('pattini')`: `su`, `giu`, `spinta` (con `piede`), `frena`;
- `vivo.su('hockey')`: `tiro`, `passa`, `stop`, `sponda` (con `corpo: true` se è una persona), `palo`, `rete`, `ruba`, `spalla`, `ingaggio`, `gol`, `fine`, `entra`, `esce`;
- `vivo.su('birilli')`: `prende`, `slancio`, `parte`, `urto`, `dado`, `cordolo`, `conta`, `entra`, `fine`;
- `vivo.su('ghiaccio')`: `tonfo` (con `lunga`, i metri di crepa: suono basso e poi il fischio che corre), `scricchiola`, `stella`, `cede`.
Manca un fatto per lo scorrere continuo: si legge `mondo.pedone.modo?.S.v` e `.S.gratta`.

## Prove
- Node, `prove/lago.mjs` (quattro semi): fisica uguale a 30, 60 e 120 passi al secondo, mezz'ora di hockey col disco sempre dentro, partita e birilli dall'inizio alla fine coi comandi, bambini nel loro angolo, cedimento con preavviso. `prove/acqua.mjs` passa ancora.

- Movimenti da vicino: `prove/lago-mani.mjs` (corpi veri, senza disegno) misura quanto le mani distano da mazza e birillo; `prove/lago-studio.mjs` è il lago da solo, con strisce di fotogrammi della persona intera e delle mani o dei piedi.

## Secondo passaggio: movimenti
Difetti visti da vicino nel giro 52501995482 e che cosa è cambiato:
- il birillo volava a 30 cm dalla mano: ora si raccoglie da terra chinandosi, si porta appeso, si posa alla riga, e il lancio è un pendolo col ginocchio a terra; errore della mano al massimo 1,8 cm;
- la mazza passava dal polso e a volte dal berretto: ora si disegna dove sono davvero le due mani, e la mano bassa scorre sull'asta fin dove il braccio arriva;
- alla velocità massima le gambe si fermavano: il peso continua a passare da una lama all'altra; chi scivola tiene l'equilibrio;
- i bambini stavano accucciati per un errore di scala; chi girava in tondo attraversava il muretto dei piccoli; all'inizio della frenata il piede scattava (11,8 m/s, ora 3,7); i segni della frenata erano rettangoli staccati.

Acqua e meteo: mano di chi nuota tutta sotto il pelo, cingolo della motoslitta che pesca 6–13 cm in più mentre plana, nebbia di valle bianca e non più ciano (`luce.js`, `aria_`, due righe). I puntini attorno alle gambe venivano dalla vecchia brina fatta di neve, che si staccava a fiocchi: la brina a velo non ne ha più.

`persone.js`: una riga, `g.scene?.dopo?.(g, dt)`, alla fine del passo della gente. Chi ha cose in mano le disegna lì, dopo che i corpi si sono mossi, e non un fotogramma prima.

## Per l'unione
`src/atleta.js` è toccato anche da `claude/spigolo-volti-vivi`; `a-piedi.js`, `in-giro.js`, `acqua.js`, `peso.js` e `atleta.js` anche da `claude/spigolo-unito`.

## 29/12, terzo passaggio: movimenti rivisti da vicino e nel gioco

Giro Mac 52517606362. **Visto in partita:** birilli dall'inizio alla fine (4 mani, 13 a 3), pattinata (spinta, curva, frenata), ghiaccio che avvisa, cede e si risale, angolo dei bambini. **Visto nello studio:** raccolta e lancio del birillo (gente e giocatore), hockey da vicino, bambini, motoslitta sull'acqua nelle scene dell'acqua.
- Tacca di legno: stava sotto il birillo; ora è dietro, sotto la punta del piede che spinge.
- Chi porta il birillo passava sulla fila di chi aspetta: ora gira dietro (corridoio a x 406,15) e al cambio di lato partono uno alla volta. `prove/lago-strada.mjs`: in una partita intera mai meno di 73 cm fra due persone.
- Niente pedate sul ghiaccio, chi gioca a hockey ha i guanti, braccia dei bambini larghe e basse.
- Schermo nero nel giro 52512230444: è la scheda grafica virtuale dei Mac («Metal command buffer»), non il lago. `prove/spigolo-lago.mjs` apre un browser per scena e rifà quella in cui la scheda cede.
- Costo nella baia, sul Mac virtuale: 121 ms senza le cose del lago, 126,3 con. Serve solo a confrontare, non sono gli fps del PC.
- Limiti: il riflesso del sole basso ha ancora un punto bianco vicino alla camera; la schiuma dietro la motoslitta a volte si legge a celle.
