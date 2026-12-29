# Sballo — venditori vicino ai rifugi, scambio, fumata, visioni

Incarico: `diario/claude-incarichi/sballo.md`. Ramo `claude/spigolo-sballo`. Voto finale da un'altra chat: finché non c'è un 9, resta aperto.

## Che cosa c'è
- `src/spaccio.js` — solo decisioni: abitudini pescate senza ripetersi, chiamate, pattuglia, bambini, trattativa, scorta, memoria salvata, sospetto delle guardie fino a quando si avvicinano.
- `src/spacciatori.js` — chi sono e come parlano (Larice, 61 anni, e Turbo, 46: vengono dal Congo; la loro storia la scriverà Fabio, per ora solo accennata), e il corpo: passi con il piede piantato, mani in tasca, telefono, fischio, cenno, scambio.
- `src/canna.js` — canna, accendino, bustina, monete, scatoletta, paio di guanti, telefono, e le prese delle dita.
- `src/fumata.js` — le due mani di chi gioca, a partitura: posti ricalcolati a ogni quadro dal corpo, senza inseguimenti.
- `src/sballo.js` — curva, vista, tempo, sciata, scelta delle visioni. `src/sballo-visioni.js` — sette visioni scolpite.
- `src/sballo-scena.js` — monta tutto nel gioco. Prove Node: `prove/sballo.mjs` (regole, curva, inquadratura delle visioni), `sballo-pezzi.mjs` (oggetti e dialoghi), `sballo-piedi.mjs` (piedi e corpo a piombo), `sballo-polsi.mjs` (polsi di chi gioca su tutta la partitura: mai oltre 70° di piega e 45° di lato), `sballo-posti.mjs` (i posti; con `tabella` li ricalcola). Nello studio, senza il gioco: `prove/sballo-studio.mjs` (scambio, contrattazione, fumata, facce). In partita: `prove/spigolo-sballo-prova.mjs`, la scena intera sul ciclo vero, regole accese.

## Che cosa si riusa
`Comparsa`, `Attore` e `CorpoAttore` per i corpi · `Dialogo`, `Copione` e `Regia` per parlare, con il pulsante «Parla» già esistente · `Sacca` e `Zaino` per lo zaino · `VisoMio` per le labbra · `prese.js` e `Mano` per dita e guanti · `Fumo` per il fumo · `ARIA_VIVA` per il vento · `scultura.js` per tutti gli oggetti · `svolta` di `fiato.js` per la sciata · il fatto `reato` per inseguimento e arresto · `mondo.urto`, piste, alberi veri e percorsi segreti per trovare i posti.

## Limiti fissi, e dove stanno
- Bambini entro 45 m, o maestro con una classe di bambini entro 60 m: non si vende, non si offre, la voce «Canna» non compare nello zaino (`vietato` in `spaccio.js`). Entro 20 m il venditore se ne va. Se arrivano mentre fumi (45 m) la canna si mette via da sola.
- Solo erba già pronta. Nessuna istruzione su dosi, coltivazione o acquisto.
- Modalità leggera (`io.sballo.leggero`, o «riduci movimento» del sistema): niente onde, rollio o campo che respira. Mai lampi: le onde stanno sotto 0,3 Hz.

## Dove stanno i venditori
`POSTI` in `spaccio.js`: otto posti fissi, uno per rifugio, esclusi quelli in paese (bambini per strada). Ognuno è ad almeno 63 m dal bordo di ogni pista (quindi da famiglie e scuola sci), 82 m dai rifugi, 75 m dalle stazioni, 36 m dai percorsi segreti; ci si arriva sciando da una pista più in alto, con pendenza media di almeno il 17%. In partita `correggi` scarta anche quelli a meno di 50 m da un sentiero a piedi. La regola dei 45 m resta sempre accesa. Il fischio si sente fino a 92 m, perché ora stanno lontani.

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

A chi tiene `azione.js`: il fermo è pronto ma nessuno lo crea. `import { Fermo } from './fermo-scena.js'` e, dopo la creazione dei carabinieri, `this.fermo = new Fermo(this.carabinieri)`. Senza, resta il segnaposto `reato`.

Il ramo `claude/spigolo-sballo-prova` contiene questo ramo, `claude/spigolo-fermo` e i due agganci: serve solo a provare, **non va unito**.

A fermo (`claude/spigolo-fermo`): quando la pattuglia ti nota e si avvicina chiamo `S.R.extra.azione.carabinieri.fermo.ferma({ reati: [{ tipo: 'erbaPoca', visto }], visto, visti: { comprare, fumare }, buttata, pattuglia })`. L'erba addosso la leggete da `fonti` (un grammo a canna, quella accesa compresa). Ascolto `sequestro` con `cosa: 'erba'`. `visti` e `buttata` sono fatti in più: oggi `fermo.js` non li legge. Finché il vostro ramo non è su main, il segnaposto è `vivo.manda('reato', { tipo: 'erba', … })` con gli stessi fatti.

A chi tiene `scena.js` e il fermo (chat oggetti): durante il fermo l'immagine è sfocata, anche nel gioco vero. `regia.js` (riga 87 circa) sposta direttamente `camera.position`, ma `scena.js` (riga 396 circa) calcola il fuoco con `this.pos.distanceTo(this.mira)`, cioè 10,8 m contro soggetti a 3,3–6 m. Proposta: usare `this.c.position` e la distanza dal soggetto inquadrato quando la regia tiene la camera.

A audio: registrazioni richieste. Per ora sono sintetiche (`Sballata.suona`).
| suono | momento | durata |
|---|---|---|
| fischio di richiamo, due versioni (uomo, donna) | il venditore chiama, da 10 a 92 m | 0,5 s |
| scatto dell'accendino a vuoto, e quello buono | ogni colpo di rotella | 0,08 s |
| fiamma piccola nel vento | finché la fiamma è accesa | giro di 1,5 s |
| tiro: aria aspirata a labbra strette | ogni tiro | 1,1–1,8 s |
| brace che crepita | sotto il tiro | giro di 1,5 s |
| sbuffo lento | dopo ogni tiro | 1,4–2,2 s |
| due colpi di tosse | a volte, dopo il terzo tiro | 0,7 s |
| bustina e monete in mano | scambio | 0,3 s ciascuno |
| latta che si apre e si chiude | si spegne | 0,15 s ciascuno |
Il mondo ovattato è un passa-basso fra `suono.insieme` e `suono.fine`, da 20 kHz a circa 2 kHz.

## Che cosa si è visto
**In partita** (giro Mac 52517275950, scena intera sul ciclo vero, regole accese, nessuna foto nera):
- Waldhütte: fischio, incontro, contrattazione, scambio intero, fumata. Mentre si vende o si fuma il bambino più vicino è a 80 m dal venditore e a 79 m da chi gioca. Flecknerhütte: 77 m.
- Pattuglia: ti guarda a 38 m, si avvicina a 23 m, fermo vero, sequestro, sei libero. Se entra un bambino nei 45 m la canna si mette via da sola e la pattuglia non ha più niente da vedere: la prova cambia posto e riprova.
- Visioni: sempre dentro l'inquadratura in verticale; in largo i fiori escono in qualche curva.

**Nello studio** (`prove/sballo-studio.mjs`, meno di un minuto): volti da 50 cm a 10 m, scambio con tutti e due, mano alla tasca laterale dello zaino, accensione, tiri, sbuffi.

**Corretto guardando**: polso che si ripiegava andando allo zaino da sopra la spalla (ora va sul fianco); prese di canna, bustina e monete; canna fra le labbra chiuse; pelle dei venditori, che moltiplica una pelle chiara e a 0,5 restava solo abbronzata; vestiti «color neve», che erano colpa della prova (spegneva la carta delle quote della neve) e non del gioco.

**Col main nuovo** (giro Mac 52524995385 su 2257324f, tutte le scene, nessuna foto nera): incontro e scambio alla Waldhütte coi bambini a 108 m, fumata a 107 m, Turbo alla Flecknerhütte coi bambini a 72 m da chi gioca. Nello studio la mano del venditore arriva a 0,5-3,3 cm dalle monete e a 1,4 cm dalla bustina. La pattuglia è stata vista solo nel giro 52517275950, sul ramo di prova: qui il fermo non c'è ancora.

## Limiti che restano
- Finché il fermo dei carabinieri non è su main, la pattuglia segnala il reato ma la scena del controllo non parte.
- In largo la visione dei fiori esce dall'inquadratura in 3 foto su 8.
- Durante il fermo l'immagine è sfocata: vedi la segnalazione qui sopra.
- Il volto di Turbo dimostra meno di quarantasei anni.
- I suoni sono sintetici finché non arrivano le registrazioni.
