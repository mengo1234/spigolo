# Mezzi: motoslitte, gatti delle nevi, cannone

Ramo `claude/ecstatic-brown-maiixj`. Prova da nodo: `fisica-mezzi`, `neve-mossa`, `carico-lama`. Nel gioco: `node prove/mezzi.mjs <scena>` (`gatto`, `carico`, `cannone`, `lago`, `fuoco`, `gente`, `motoslitta`, `urti` con `QUALE=cartello,rete,albero,carica-albero,carica-gente…`), foto in `DOVE`.

## Che cosa c'è
- `guidare.js`: salire, rubare, mettere in moto, scendere, mappa. `fisica-mezzi.js`: i conti. `mezzi-visti.js`: come si vedono. `autisti.js`: chi c'era sopra. `danni.js`: ammaccature, fumo, fuoco, scoppio. `urti-mezzi.js`: contro che cosa si va.
- `neve-mossa.js`: l'unico posto che sa quanta neve è stata aggiunta o tolta. `mossa.versa(x, z, m3, raggio)`, `mossa.quanto(x, z)`; `altezza` la conta già, quindi ci si sale sopra senza fare niente.
- `gatto.js` (lama, mucchio, rovescio), `neve-lama.js` (la neve sulla lama), `carico-lama.js` (tronchi, cartelli, panche, assi: corpi rigidi appoggiati sull'acciaio), `gente-lama.js` (le persone).
- `cannone-guida.js` e `getto.js`: il cannone in mano e il suo pennacchio.
- `sotto-cingoli.js`: un albero sotto il gatto si piega, si spezza e va in ciocchi, rami e aghi; i pezzi si raccolgono con la lama. `sotto.dosso(x, z)` dice quanto alza un tronco a terra.
- `incendio.js`: come si vede il fuoco (lingue, cortina, fumo, riverbero, macchia sulla neve, carrozzeria che brucia, pezzi che si staccano). Per un fuoco altrove: `danni.inc.fiamma({ x, y, z, r, forza }, alto, lontano, dt)` a ogni fotogramma; `danni.inc.sbuffo(...)` per il fumo da solo. Quantità in `INCENDIO`.
- La neve attorno al fuoco si scioglie davvero (`mossa.scioglie(x, z, r, giu, k)`): il mezzo scende nella conca, in fondo escono terra, erba secca, sassi e ciuffi, sul ciglio (`ciglio()` in `incendio.js`) fuliggine, fango schizzato, pozze rigelate e lastre di ghiaccio. Prova: `node prove/mezzi.mjs terra` (la conca da sola) e `fuoco`.
- I rottami (`schegge.js`) più pesanti di 0,4 kg e i pezzi che si staccano bruciando lasciano il loro solco; quelli roventi affondano e fumano.
- `danni.inc.scalda(scena)` prepara i colori del fuoco quando ci si avvicina a un mezzo: senza, la prima fiamma si vedeva con secondi di ritardo.
- `sottopelle(scena, geometria)` in `neve-mossa.js`: neve disegnata per prima sotto ogni coperchio di sola profondità. Chi ne aggiunge uno nuovo la usi, se no visto di striscio lascia buchi neri.
- `peso.js`: ghiaccio del lago, torrenti, tetti. Il ghiaccio regge 3,5 kg per centimetro di spessore al quadrato.
- `zolle.js`: `materiaZolle({ sforma: 0.34 })` rende ogni pezzo diverso dagli altri partendo da una maglia sola; `ZOLLE` dice quanto è fitta, livello per livello.

## Per le altre chat
- A joystick: `giro.mezzo` è vero quando si guida (anche il cannone). Si sale anche a piedi se `mondo.pedone = { attivo, x, z, y, v, rotta }` esiste. I comandi aggiunti in `comandi.js` sono solo quelli del mezzo.
- A incontri: `n.azione.fa === 'cade'` resta acceso finché uno è sulla lama; poi si rialza da solo. Eventi in `vivo.js`: `sepolto`, `innevato`, `rovesciato`.
- A neve: un tronco caduto non è più «un albero in piedi» per `CaricoRami.trova` e `tocca`. Prima si rispezzava da solo a ogni contatto e si moltiplicava.
- I muri delle case e i basamenti di cemento non cedono a niente. Staccionate, ringhiere e reti sì, e i pezzi si caricano.
- A incontri: chi sta sui terrazzi dei rifugi non si carica sulla lama (solo la gente in pista). Le motoslitte lasciate in giro si spingono, ma non si caricano.

## Numeri da sapere
- Il fuoco si regola in `INCENDIO` (lingue, sbuffi) e `FUOCHI` (quanti fuochi insieme), con i valori per ogni livello.
- `posa.vento` va da 0 a 1, non in metri al secondo: con la velocità intera la giacca si gonfia fino a bucare lo zaino.
- Contro un mucchio fatto col gatto non c'è raccordo: chi ci sale perde la velocità che batte nella faccia (`peso.js`, `sciatore`). Le rampe del parco non cambiano.
