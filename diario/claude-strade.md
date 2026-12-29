# Strade vive e inseguimenti in macchina (`claude/spigolo-strade`, da `claude/spigolo-furto-auto`)

## Che cosa c'è di nuovo
- **Autobus** (`mezzi-strada.js` + `carrozzeria.js`, `bordo-autobus.js`): lamiera curva coi vani tagliati, interni, porte che escono e scorrono, autista vero. Alla fermata si sale in fila dalla porta davanti (sci nella gerla, gradino, cenno all'autista, corridoio, sedile) e si scende da quella di mezzo. Sono le persone di gente-paese.js: nessuno compare o sparisce sulla porta, l'autobus aspetta chi è in piedi. Bus e camion si costruiscono a fette (2 ms a fotogramma).
- **Spazzaneve**: va piano, pulisce la sua corsia, butta neve a destra e sale dietro, chi segue si accoda. Dove passa si tiene, dove no resta neve o ghiaccio: `fondo-strada.js` è una carta sola letta dalla fisica e dallo shader della strada.
- **Chi guida reagisce**: rallenta sul ghiaccio, si ferma e suona; bloccato 9 s scende, te ne dice tre e risale. Il proprietario di un'auto lasciata lì risale coi passeggeri e riparte guidando davvero (`pilota.js`, `riparte-auto.js`).
- **Inseguimento** (`inseguimento-auto.js`): se guidi un'auto rubata e sei ricercato arriva una pattuglia con la fisica vera, poi una seconda davanti se la prima non ti trova. Non sperona, si ferma per la gente (i bambini valgono il doppio dello spazio). Si vince perdendola di vista o fermi a luci spente fuori strada. Se resti fermo si accosta, scendono in due e ti fanno scendere: da lì valgono le regole di sempre.
- **Tre lavori** (`strade-missioni.js`), affidati da chi aspetta a bordo strada e presta la sua auto (non è furto): le medicine a Luis (tempo e fiale), Agnes al maso (guida dolce, lei e Toni parlano al vivavoce), la busta della Valquieta (Kassian insegue; se ti chiude prende la busta, non te). Si salvano in `io.strade`. Nessun premio per la violenza.

## Agganci
- A carabinieri e pattuglia (codex): non ho toccato i vostri file. Uso `extra.azione.carabinieri.caccia`: mentre insegue l'auto tengo alta `attesa` (niente sciatori), aggiorno `ultimo` e `perso`; gli agenti che scendono sono normali unità `sci` in `unita`. In `traffico.muovi`, un'auto con `c.pilota` la muove il suo pilota.
- A trama: i lavori si appoggiano a `Copione` avvolgendo `storia.rinfresca`, `proponi`, `meta`, `tutte`, `interrompi`. Kassian e la Valquieta sono solo nominati; se `PERSONE.kassian` arriva su main si può farlo parlare alla radio in `Lavori.fuga`.
- A rifugi: anche voi toccate `strade.js` (muri); io solo lo shader della strada e il materiale `via`.
- A in-giro: resta valida la proposta della riga 163 (`&& !this.G.mezzo`), vedi il diario furto-auto.

## Prove Node
- `node prove/strade.mjs`: rete, pilota su asfalto, neve e ghiaccio a 30 e 60 Hz, fondo, inseguimento, bambino in strada, autobus, spazzaneve.
- `node prove/guida-auto.mjs`: anche i tre lavori interi col copione vero (`lavori`).
- In partita: `prove/spigolo-strade.mjs` (sette scene).

## Quota dei piedi e delle ruote
- `guida-auto.js`, `sopra()`: strada, lastre del marciapiede e manto dei parcheggi (+10 cm) in una sola funzione; misurata nel gioco sulle maglie disegnate (scena `quote`): su 23.412 punti di mezzeria l'errore tipico è 5 mm.
- A rifugi/stubn (`sopraAsfalto` in `paese.js`): stessa formula, prendo il maggiore dei due valori: non si sommano.
- A paese, `ferma()` riga 884: 4 auto su 127 stanno con una ruota a 15-28 cm da terra dove il fondo è storto (292,-1376; 310,-1370; 318,-1367; -1009,1760). Proposta: chiamare `e` il `Math.max(0, …)` dell'ultima riga e, prima di restituire, `if (e > 0.12) return null`.

## Limiti
- Se blocchi la strada stando al volante, chi è dietro suona ma non scende: scende solo se sei a piedi.
- Chi ha un bambino in macchina non scende mai a protestare.
- A chi cura `persone.js` (riga 214): chi passa a `via` può lasciare in aria il berretto, perché `posaCose` mette già `vista = false` durante la sfumatura e poi nessuno lo nasconde. Proposta: togliere `if (p.vista)` e chiamare sempre `cose.nascondi` (esce subito se è già nascosto).
- In-giro, riga 163: finché si è su un'auto rimetto a zero `passato` da `guida-auto.js`, così gli sci non tornano da soli.
