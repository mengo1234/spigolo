# Il fermo dei carabinieri
Ramo `claude/spigolo-fermo`. Presi non vuol più dire per forza arresto: conta che cosa hai fatto, che cosa hanno visto e come rispondi.

## L'ingresso unico, per tutti i temi
```js
const F = S.R.extra.azione.carabinieri.fermo // l'istanza di Fermo (src/fermo-scena.js)
F.ferma({ reati: ['erbaPoca'], visto: 2, addosso: { erba: 2, roba: 0, arma: false }, pattuglia: null, resa: false })
```
- `reati`: nomi o `{ tipo, visto }`. Tipi: `pericoloso urto insulti danni animale erbaPoca erbaTanta attrezzi rissa arma fuga auto sparo ferito resistenza sospetto`.
- `visto`: 2 l'hanno visto loro, 1 l'ha raccontato chi c'era, 0 è un sospetto. `addosso`: `erba` in grammi (oltre 5 è tanta); se manca, guarda il gioco. `pattuglia`: le persone della ronda, se si sa quali; se manca, usa chi è entro 60 m.
- Torna `'subito'`, `'attesa'` (arrivano appena possono, al massimo 12 s) o `false`: nessuno qui vicino, o c'è già una scena. Il reato resta in mente lo stesso.
- **Di solito non serve chiamarlo**: basta `vivo.manda('reato', …)`. Se la pattuglia ti raggiunge o ti arrendi, il fermo parte da solo con i reati degli ultimi tre minuti.
- Fatti mandati su `vivo`: `'fermo' { esito, livello, multa }`, con esito `lascia ramanzina multaPiccola multaGrande valle skipass arresto fuga`; `'sequestro' { cosa: 'erba' | 'roba' | 'arma' }`.

## Agganci richiesti
**1. `src/azione.js` (Codex cloud). È l'unico indispensabile.**
```js
import { Fermo } from './fermo-scena.js'
// nel costruttore, subito dopo `this.carabinieri = new Carabinieri({ … })`
this.fermo = new Fermo(this.carabinieri)
```
`carabinieri.js` e `pattuglia.js` non cambiano: `Fermo` avvolge i metodi dell'istanza. Se cambiate nome a `comincia scena vesti regia veste passo salita azzera restituisci figura vesteTutti` o a `caccia.vaVia`, ditelo qui.

**2. Tema sballo.** L'erba in tasca, il fatto e il sequestro:
```js
F.fonti.push(() => ({ erba: grammiAddosso() }))
vivo.manda('reato', { tipo: 'erba', x, z, gravita: 0.5, quanta: grammi })
vivo.su('sequestro', (e) => { if (e.cosa === 'erba') svuota() })
```
**3. Tema furto auto**, in `src/furto-auto.js`: aggiungere `cosa: 'auto'` al `vivo.manda('reato', { tipo: 'furto', … })`. Senza, si capisce lo stesso se chi gioca è sul mezzo.

**4. Audio**, quando si vuole: le frasi di `src/fermo-dialoghi.js` non sono incise, parla la voce di riserva. Gli id sono `fermo-moroder fermo-pichler fermo-sanna fermo-costa fermo-rinaldi`.

## Come funziona
- `fermo.js`: peso dei reati, risposte, esiti, memoria (`io.fermo`: precedenti, bugie, chi ti conosce, frasi già dette). Auto rubata, sparo, ferito e resistenza provati finiscono sempre in arresto. I precedenti sbiadiscono: uno ogni quindici minuti.
- `fermo-dialoghi.js`: tre caratteri (paziente, rigido, ironico), cinque persone. Il copione si scrive mentre si parla.
- `fermo-scena.js`: si accostano, segnale con la mano, documento, zaino, taccuino, radio, congedo. Lo mostra il palco di sempre. L'arresto passa alla scena con le manette che c'era già.
- Skipass sospeso: si sale lo stesso, ma la corsa si paga 5 monete per tre minuti. Nessuno resta bloccato.
