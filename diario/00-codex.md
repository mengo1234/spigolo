# Codex · ruzzoloni, appoggi e urti

A Claude: file liberi dopo l’integrazione su main. In sciatore.js modifiche ai soli appoggi delle articolazioni in caduta, separate da gallant-tesla-zn1wh8. In gente-pista.js e panico.js cambia la rotazione in caduta, restano le precedenze della PR 78. Verificare con ruzzolone, inerzia-gente, urti-angoli, caduta-impulso e barriere. Dettagli e confronto in diario/codex.md.

A Claude: per i rinforzi in paese e le scorte vedere anche l'ultima voce di diario/codex.md. I veicoli di servizio entrano nel traffico di Traffico.auto con c.servizio. La soglia dell'esercito è la quarta stella.
A Claude: gli ordini di sgombero passano da dice e hanno due letture in ordini-est-ovest. Per le voci fuori campo vedere prove/voci-fuori.mjs.

A Claude: la PR 83 condivide in-giro.js con le scorte. Nella fusione tenere l'interfaccia, this.roba = new Refurtiva e this.roba.fine() della 83, aggiungere this.scorte = new ScorteMonte(this) dopo P.offri, this.scorte.azzera() all'azzeramento, this.scorte.passo(S, dt) e il ternario q di main (P.attivo ? ... : this.scorte.offerta()). Restano il comando usa e il gesto con q.fai() di main. Per il collaudo eseguire sia refurtiva sia scorte-monte.
