# La versione di prova con tutti i lavori insieme

Ramo `claude/spigolo-unito`, partito da `origin/main` (01fb7b9e). Serve a giocare tutto acceso: non va su main così com'è.

## Che cosa c'è dentro
Uniti uno per volta, con build riuscita dopo ognuno: stazioni 8e979fae, bivio 6062471c, cadute 64da737b, prossimita 0cea86d7, fermo 3178569f, furto-auto eadda00c, mezzi 49612acc, rifugi 465c1680, oggetti f4b01907, acqua ab628ded, aereo 63472c54, gesti f5b7568e, parlato 3402899a, audio f66c228b, trama fda4dede, schermo 6ad46f17, sballo c46e49a8.

Conflitti: uno solo, in `MONDO_VIVO.md` (righe nuove di acqua e di aereo nella stessa tabella): tenute tutte.

**Audio della storia (447 battute, 51 pacchetti `storia26-*`): è solo qui. Fabio non l'ha ancora ascoltato.** Le bocche sono allineate con `allinea-parlato.mjs --nuove`.

## Agganci messi solo qui, uno per uno per Codex
Ogni riga cambiata porta il commento `UNITO`.

| # | File | Che cosa | Di chi |
| --- | --- | --- | --- |
| 1 | `azione.js` | `this.fermo = new Fermo(this.carabinieri)` subito dopo i carabinieri | fermo |
| 2 | `azione.js` | con un'arma in mano, `segnala({ tipo: 'arma', r: 18 … })` a ogni passo | prossimita |
| 3 | `persone.js` | `Prossimo.recita(this, p, dt)` al posto di `d.recita(p, dt, this)` | prossimita |
| 4 | `persone.js` | `accendi()` di `pericolo.js` nel costruttore | prossimita |
| 5 | `gente-pista.js` | `raduna(K, n, dt, d, this.t, [chiArriva(d)])` al posto di `K.segue(n, dt, d)` | prossimita |
| 6 | `avventura.js` | `FONTI.add(…)`: i mezzi in moto contano come pericolo per i bambini | prossimita |
| 7 | `main.js` | `collega(io, null)`: la gente si ricorda di te | prossimita |
| 8 | `anima.js` | postura più dritta con `postura(posa, d, uovo)` | cadute |
| 9 | `folla.js` | numeri delle pose di chi scia, più dritti | cadute |
| 10 | `scena.js` | niente evidenza verde mentre si è a terra | cadute |
| 11 | `palco.js` | chi gioca parla coi suoi gesti (`Tuo`), tenendo i cenni di parlato; `voceTua` alla compagnia | gesti |
| 12 | `movimenti.js` | `turno(…)` in `parla` e `siede`: i turni non sono più tutti uguali | gesti |
| 13 | `atleta.js` | la clavicola sale con una curva, senza scatto | gesti |
| 14 | `main.js` | `sballa(S, dt, azioni, scena, io)` dopo gli incontri | sballo |
| 15 | `impostazioni.js` | «Effetti visivi: Pieni / Leggeri» | sballo |
| 16 | `imprese.js` | `vivo.manda('ronzio', …)` in Ronda, Ascolto e Leggero al posto delle note | audio |
| 17 | `sballo-scena.js` | fischio e sbuffo registrati (`fumo`), con la nota di prima se l'audio manca | audio |
| 18 | `regia-montagna.js` | nota del vassoio solo se nessuno ha già suonato | audio, aereo |
| 19 | `in-giro.js` | chi ruba un'auto a piedi non si ritrova gli sci ai piedi | furto-auto |

Proposte lette nei diari e **non** messe: `tavola.js` (bivio, mai provata), numero civico in `facciate.js`, colore lista in `scultura.js:98`, `atleta.js:394`, i nomi degli incontri nella memoria (terzo argomento di `collega`), oscillazione della mira col gelo.

## Prove
- Prove Node online (giro 52459725353, dopo gli agganci): 33 passate su 38. `in-giro` e `sfide` vogliono il browser, `parlato` e `colonna` vogliono ffmpeg, che su quel computer non c'è (`parlato` passa sul PC).
- `gesti-vivi` non passa per una soglia: «velocità delle mani appena prima degli accenti» 1,08 contro 1,15. Viene dalla trama, che ha tolto il limite di 7 secondi alle battute (`comparse.js`, `durata`): le frasi ora sono più lunghe e la media cambia. I colpi restano sugli accenti (30 ms). A gesti: rivedere la soglia con le durate nuove.
- `protetti-urti` passa con gli agganci accesi.
