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
Due visioni vere sul PC, Ultra, 29/12. La seconda (ed ultima concessa) col codice `c46e49a8` e la prova `ff234089`: 10 scene, posto Ratschingser Stub'n. **La prima scena completa non è ancora stata vista: manca lo scambio.**

Visto e a posto
- venditori in piedi, gambe dritte e piedi sulla neve, a 8–9 m dal tavolo più vicino; adulti e diversi (Fulvio grigio col maglione, Mirte più giovane col piumino)
- accendino, conca della mano e brace; canna alle labbra: scarto massimo 1,2 mm fumando (3,5 mm nella scena della pattuglia)
- sbuffo visibile dalla camera di gioco; sette visioni intere da vicino; sciata con tinte e fiori a bordo strada

Difetti rimasti (non rilanciato)
| difetto | che cosa si sa | stato |
|---|---|---|
| **bambini a 16–24 m dal posto dei venditori** | la prova spegne la regola dei 45 m e la gente di pista entro 70 m, quindi restano probabilmente quelli dei tavoli. La regola nel gioco c'è (prove Node): lì il venditore starebbe zitto e non venderebbe quasi mai | **aperto, il più grave**: `angolo` deve scartare i posti a meno di 45 m dai bambini fissi |
| vestiti dei venditori color neve, tagliati da una riga obliqua che prosegue sul muro; viso e scarponi giusti | nella prima visione, in un altro punto, i colori erano giusti: dipende dal posto. Causa non trovata | **aperto** |
| venditori storti, inclinati col pendio, col mento in su | si vede in ogni foto di `attesa`, `altra`, `fischio` | **aperto** |
| scambio e secondo scambio mai fotografati | la prova rispondeva «sì» prima del quarto di secondo in cui il dialogo comincia ad ascoltare | prova corretta, scambio **mai visto** |
| la pattuglia vera passa e non ti nota | `guardia` leggeva la direzione della gente con l'asse z rovesciato | corretto (`rivolto`, prova Node), **non rivisto in partita** |
| foto da vicino della pattuglia nere | camera della prova, causa non trovata | aperto |
| prendendo la canna la bocca si spalanca e la canna passa fuori dalla guancia (3,2 s) | un solo fotogramma del foglio `accendino` | aperto |
| dal primo piano dello sbuffo non si vede fumo | nella scena `fumata`; da lontano invece sì | aperto |
| visioni quasi nascoste o fuori quadro dalla camera di gioco | la prova era ferma dietro una vetrata; fiori, monete e marmotta si intravedono | da rivedere all'aperto |

Mai visto: scambio in mano, venditore che contratta, pattuglia che si avvicina, passaggio al fermo vero.
Prossimo passo: posto lontano dai bambini, colori e postura dei venditori, poi una visione con scambio e pattuglia.
