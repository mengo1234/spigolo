# Sballo — venditori vicino ai rifugi, scambio, fumata, visioni

Incarico: `diario/claude-incarichi/sballo.md`. Ramo `claude/spigolo-sballo`. Voto finale da un'altra chat: finché non c'è un 9, resta aperto.

## Che cosa c'è
- `src/spaccio.js` — solo decisioni: abitudini pescate senza ripetersi, chiamate, pattuglia, bambini, trattativa, scorta, memoria salvata, sospetto delle guardie fino a quando si avvicinano.
- `src/spacciatori.js` — chi sono e come parlano (Fulvio “Larice”, 61 anni; Mirte “Turbo”, 29), e il corpo: passi con il piede piantato, mani in tasca, telefono, fischio, cenno, scambio.
- `src/canna.js` — canna, accendino, bustina, monete, scatoletta, paio di guanti, telefono, e le prese delle dita.
- `src/fumata.js` — le due mani di chi gioca, a partitura: posti ricalcolati a ogni quadro dal corpo, senza inseguimenti.
- `src/sballo.js` — curva, vista, tempo, sciata, scelta delle visioni. `src/sballo-visioni.js` — sette visioni scolpite.
- `src/sballo-scena.js` — monta tutto nel gioco. `prove/sballo.mjs` (Node), `prove/spigolo-sballo.mjs` (foto prima/dopo).

## Che cosa si riusa
`Comparsa`, `Attore` e `CorpoAttore` per i corpi · `Dialogo`, `Copione` e `Regia` per parlare, con il pulsante «Parla» già esistente · `Sacca` e `Zaino` per lo zaino · `VisoMio` per le labbra · `prese.js` e `Mano` per dita e guanti · `Fumo` per il fumo · `ARIA_VIVA` per il vento · `scultura.js` per tutti gli oggetti · `svolta` di `fiato.js` per la sciata · il fatto `reato` per inseguimento e arresto · `dalMuro` e `mondo.urto` per trovare gli angoli.

## Limiti fissi, e dove stanno
- Bambini entro 45 m, o maestro con una classe di bambini entro 60 m: non si vende, non si offre, la voce «Canna» non compare nello zaino (`vietato` in `spaccio.js`). Entro 20 m il venditore se ne va. Se arrivano mentre fumi (26 m) la canna si mette via da sola.
- Solo erba già pronta. Nessuna istruzione su dosi, coltivazione o acquisto.
- Modalità leggera (`io.sballo.leggero`, o «riduci movimento» del sistema): niente onde, rollio o campo che respira. Mai lampi: le onde stanno sotto 0,3 Hz.

## Agganci richiesti
A regia (o a chi tiene `main.js`): due righe. Senza, il gioco resta identico a prima.
```js
import { sballa } from './sballo-scena.js'
// subito dopo la riga «if (!S.giro?.salita) incontri(S, dt, azioni); else …»
if (S.giro) sballa(S, dt, azioni, scena, io)
```
Il resto si avvolge a runtime in `Sballata.avvolgi` (`sballo-scena.js`), senza toccare i file altrui: `H.vicino/proponi/tutte/interrompi`, `vita.mangia`, `Sacca.riempi/scrivi/comando/disegna`, `azione.tempo`, `scena.disegna`, `d.ritocca`.

A Codex cloud, `impostazioni.js`, una riga in `righe().gioco`:
```js
['Effetti visivi', { k: 'visivi', valori: () => [[false, 'Pieni'], [true, 'Leggeri']], ora: () => !!io.sballo?.leggero, metti: (v) => { (io.sballo ??= {}).leggero = v }, nota: () => 'Leggeri: niente onde né dondolii' }],
```

A fermo (`claude/spigolo-fermo`): quando la pattuglia ti nota e si avvicina chiamo `S.R.extra.azione.carabinieri.fermo.ferma({ reati: [{ tipo: 'erbaPoca', visto }], visto, visti: { comprare, fumare }, buttata, pattuglia })`. L'erba addosso la leggete da `fonti` (un grammo a canna, quella accesa compresa). Ascolto `sequestro` con `cosa: 'erba'`. `visti` e `buttata` sono fatti in più: oggi `fermo.js` non li legge. Finché il vostro ramo non è su main, il segnaposto è `vivo.manda('reato', { tipo: 'erba', … })` con gli stessi fatti.

A audio: registrazioni richieste. Per ora sono sintetiche (`Sballata.suona`).
| suono | momento | durata |
|---|---|---|
| fischio di richiamo, due versioni (uomo, donna) | il venditore chiama, da 10 a 26 m | 0,5 s |
| scatto dell'accendino a vuoto, e quello buono | ogni colpo di rotella | 0,08 s |
| fiamma piccola nel vento | finché la fiamma è accesa | giro di 1,5 s |
| tiro: aria aspirata a labbra strette | ogni tiro | 1,1–1,8 s |
| brace che crepita | sotto il tiro | giro di 1,5 s |
| sbuffo lento | dopo ogni tiro | 1,4–2,2 s |
| due colpi di tosse | a volte, dopo il terzo tiro | 0,7 s |
| bustina e monete in mano | scambio | 0,3 s ciascuno |
| latta che si apre e si chiude | si spegne | 0,15 s ciascuno |
Il mondo ovattato è un passa-basso fra `suono.insieme` e `suono.fine`, da 20 kHz a circa 2 kHz.

## Che cosa si è visto in partita
Prima visione vera: PC, Ultra, 29/12 (giro Mac 52418996592: foto nere, colpa della prova, non del gioco).
| difetto visto | causa | stato |
|---|---|---|
| venditori con le gambe piegate di lato a mezz'aria | punto del piede calcolato a quota zero in un corpo inclinato a 1300 m | corretto; `prove/sballo-piedi.mjs` fallisce col codice vecchio e passa col nuovo |
| venditore in mezzo ai tavoli della terrazza | `angolo` non guardava tavoli e piazzale quando i muri erano già noti | corretto, da rivedere |
| maniche senza mano e viso vuoto nei primi secondi | mani nude e bocca mostrate prima che la scheda grafica fosse pronta | corretto con `vesti()`, da rivedere |
| se ti interrompono mentre il venditore si avvicina, non si parla più con nessuno | il canale «incontro» restava occupato | corretto |
| scambio non fotografato, visioni e fumo invisibili nelle foto | la prova aspettava a orologio e faceva scorrere le visioni solo allo scatto | prova corretta, da rivedere |
| pattuglia non fotografata | tempo finito | da vedere |

Visto e buono: canna fra le labbra, accendino in mano, conca che ripara la fiamma, tinte dello sballo.
Prossimo passo: rivedere in partita tutte le scene.
