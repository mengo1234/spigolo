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

## Per l'unione
`src/atleta.js` è toccato anche da `claude/spigolo-volti-vivi`; `a-piedi.js`, `in-giro.js`, `acqua.js`, `peso.js` e `atleta.js` anche da `claude/spigolo-unito`.
