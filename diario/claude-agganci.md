# Gli agganci della versione unita, uno per uno

Ramo `claude/spigolo-agganci`, da `origin/main` 0a983230. Nessuna voce della storia. Niente `UNITO` nei commit: sono righe da tenere.

## Si reggono da soli: un commit ciascuno
Funzionano anche se il ramo da cui vengono non c'è. Build riuscita dopo ognuno.

| Commit | File | Che cosa fa | Prova |
|---|---|---|---|
| b1d10a74 | `folla.js` | chi scia sta più dritto | visto in partita (unita) |
| ae08e82b | `scena.js` | niente verde su chi è a terra | visto in partita (unita), senza confronto prima e dopo |
| 42e63d45 | `atleta.js` | la spalla sale con una curva, senza scatto | solo Node (prova di gesti) |
| 95e7dbd9 | `in-giro.js` | chi guida un mezzo non si ritrova gli sci ai piedi | visto nel furto (unita); da solo su main non cambia niente di visibile |
| 19216707 | `oste.js` | l'oste nasce già vestito | visto in partita (unita) |
| 28641152 | `palco.js`, `scena.js` | nei dialoghi è a fuoco chi parla | visto nel fermo (unita) |
| 0fbe7031 | `segnali.js` | monete nascoste mentre si parla | visto e contato: 24, 0, poi 48 |
| 3b9dac49 | `a-piedi.js` | sull'asfalto non si affonda | visto accanto all'auto (unita) |

«Unita» vuol dire visto in `claude/spigolo-unito`, con tutto il resto acceso.

## Devono entrare insieme a un ramo
Importano un file che su main non c'è: da soli rompono la build. In `diario/agganci/` c'è una pezza pronta per ognuno. Provata sulla punta del ramo indicato: si applica con `git apply diario/agganci/<nome>.patch` e la build passa.

| Pezza | Ramo provato | File | Che cosa accende | Prova |
|---|---|---|---|---|
| `cadute` | cadute 64da737b | `anima.js` | postura più dritta di chi gioca | visto in partita |
| `fermo` | fermo 3178569f | `azione.js` | il fermo dei carabinieri | visto in partita |
| `prossimita` | prossimita ede96c72 | `avventura.js`, `azione.js`, `gente-pista.js`, `main.js`, `persone.js`, `carabinieri.js` | bambini avvisati di mezzi e armi, memoria, spari sentiti, voci che girano | `protetti-urti`, `prossimita`, `dicerie` in Node; acceso in partita, ma **armi vicino ai bambini e voci che girano mai provate in partita** |
| `gesti` | gesti f5b7568e | `movimenti.js`, `palco.js` | gesti di chi parla | visto nel dialogo |
| `sballo` | sballo 2687faef | `main.js`, `impostazioni.js` | sballo e «Effetti visivi» | **mai provato in partita** da qui |
| `sballo-con-audio` | sballo 2687faef, dopo `sballo` | `sballo-scena.js` | fischio e sbuffo registrati | mai ascoltato; senza audio torna la nota di prima |
| `trama-con-audio` | trama 6df7313d | `imprese.js` | ronzio in Ronda, Ascolto, Leggero | mai provato; **senza audio quei tre punti restano muti**: solo dopo audio |
| `aereo-con-audio` | aereo 92851c56 | `regia-montagna.js` | la nota del vassoio non si sente due volte | mai provato; innocuo senza audio |
| `furto-auto` | furto-auto eadda00c | `guida-auto.js` | si resta sull'asfalto dove il terreno è molto più basso | visto in partita (14 punti su 11748) |
| `acqua` | acqua ab628ded | `sull-acqua.js` | non cade se manca il paesaggio | solo Node; serve a `guida-auto`, innocuo prima |

`prossimita` e `fermo` toccano le stesse righe di importazione in `azione.js`: la seconda che entra può chiedere un ritocco a mano, si tengono entrambe.

## Altri rami sugli stessi file
- `fluido-45` 244aa75e: `persone.js` (chi si vede davvero) e `scena.js` (prima foto). Righe diverse dalle mie.
- `codex-corpi`: quando ho guardato era ancora uguale a main. `folla.js` e `anima.js` sono da ricontrollare quando spinge.
- `volti-vivi` 4a01788c e `telefono` 8a954f3a toccano `palco.js`; `volti-vivi` anche `atleta.js`, in un'altra riga.

Unione di prova con i rami vicini: nessun conflitto con fluido-45, telefono, prossimita, cadute, fermo, gesti, rifugi, meteo, oggetti, stazioni. Due conflitti di una riga:
- **acqua** in `a-piedi.js` (3b9dac49): si tiene la riga di acqua (`if (duro) { d.fresca = d.affondo = 0; d.gelo = duro === 'ghiaccio' ? 0.6 : 0 }`) e dopo si aggiunge l'`else if (M.paese?.asfalto…)` della mia. In `claude/spigolo-unito` è già così.
- **volti-vivi** in `palco.js` (28641152): si tiene la riga di volti-vivi e si aggiungono i tre `aFuoco`.
