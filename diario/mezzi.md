# Mezzi: motoslitte, gatti delle nevi, cannone

Ramo `claude/ecstatic-brown-maiixj`. Prova da nodo: `fisica-mezzi`, `neve-mossa`, `carico-lama`. Nel gioco: `node prove/mezzi.mjs <scena>` (`gatto`, `carico`, `lama` con `CASI=slitta,gente,festa,muro`, `barista`, `cannone`, `lago`, `fuoco`, `gente`, `motoslitta`, `urti` con `QUALE=cartello,rete,albero,carica-albero,carica-gente…`), foto in `DOVE`.

## Che cosa c'è
- `guidare.js`: salire, rubare, mettere in moto, scendere, mappa. `fisica-mezzi.js`: i conti. `mezzi-visti.js`: come si vedono. `autisti.js`: chi c'era sopra. `danni.js`: ammaccature, fumo, fuoco, scoppio. `urti-mezzi.js`: contro che cosa si va.
- `neve-mossa.js`: l'unico posto che sa quanta neve è stata aggiunta o tolta. `mossa.versa(x, z, m3, raggio)`, `mossa.quanto(x, z)`; `altezza` la conta già, quindi ci si sale sopra senza fare niente.
- `gatto.js` (lama, mucchio, rovescio), `neve-lama.js` (la neve sulla lama), `carico-lama.js` (tronchi, cartelli, panche, assi: corpi rigidi appoggiati sull'acciaio), `gente-lama.js` (le persone da lontano), `corpi-lama.js` (le persone col corpo vero), `slitte-lama.js` (le motoslitte: finché l'acciaio le tocca sono corpi rigidi, ferme a terra tornano mezzi).
- `cannone-guida.js` e `getto.js`: il cannone in mano e il suo pennacchio.
- `sotto-cingoli.js`: un albero sotto il gatto si piega, si spezza e va in ciocchi, rami e aghi; i pezzi si raccolgono con la lama. `sotto.dosso(x, z)` dice quanto alza un tronco a terra.
- `incendio.js`: come si vede il fuoco (lingue, cortina, fumo, riverbero, macchia sulla neve, carrozzeria che brucia, pezzi che si staccano). Per un fuoco altrove: `danni.inc.fiamma({ x, y, z, r, forza }, alto, lontano, dt)` a ogni fotogramma; `danni.inc.sbuffo(...)` per il fumo da solo. Quantità in `INCENDIO`.
- La neve attorno al fuoco si scioglie davvero (`mossa.scioglie(x, z, r, giu, k)`): il mezzo scende nella conca, in fondo escono terra, erba secca, sassi e ciuffi, sul ciglio (`ciglio()` in `incendio.js`) fuliggine, fango schizzato, pozze rigelate e lastre di ghiaccio; `rivoli()` fa le lingue d'acqua che corrono a valle e rigelano. Prova: `node prove/mezzi.mjs terra` (la conca da sola) e `fuoco`.
- `VELO` in `neve-mossa.js`: dove la neve spostata è un velo, la maglia passa sotto il pendio. Così il bordo di mucchi e crateri segue la loro forma; prima si vedevano i quadretti da mezzo metro.
- I rottami (`schegge.js`) più pesanti di 0,4 kg e i pezzi che si staccano bruciando lasciano il loro solco; quelli roventi affondano e fumano.
- `danni.inc.scalda(scena)` prepara i colori del fuoco quando ci si avvicina a un mezzo: senza, la prima fiamma si vedeva con secondi di ritardo.
- `chiosco-rotto.js` (`Rovina`): il chiosco del bar che cede. Le sue assi si ritrovano dalla maglia di `chiosco.js` (parti staccate fra loro), si raggruppano in pezzi e ogni pezzo sa chi lo regge: se chi lo reggeva va via, cade. Si prepara poco per volta mentre un mezzo si avvicina. Il gatto lento si ferma e il legno geme finché la spinta supera `TENUTA.serve`; di slancio passa e perde velocità; la motoslitta apre un buco e si ferma lì. Ritorna intero quando si è lontani più di `TENUTA.lontano` metri. Se cambia la forma del chiosco non c'è niente da aggiornare. Prova: `CASI=piano,slancio,slitta,scoppio node prove/mezzi.mjs chiosco`.
- `sottopelle(scena, geometria)` in `neve-mossa.js`: neve disegnata per prima sotto ogni coperchio di sola profondità. Chi ne aggiunge uno nuovo la usi, se no visto di striscio lascia buchi neri.
- `peso.js`: ghiaccio del lago, torrenti, tetti. Il ghiaccio regge 3,5 kg per centimetro di spessore al quadrato.
- `zolle.js`: `materiaZolle({ sforma: 0.34 })` rende ogni pezzo diverso dagli altri partendo da una maglia sola; `ZOLLE` dice quanto è fitta, livello per livello.

## Per le altre chat
- A joystick: `giro.mezzo` è vero quando si guida (anche il cannone). Si sale anche a piedi se `mondo.pedone = { attivo, x, z, y, v, rotta }` esiste. I comandi aggiunti in `comandi.js` sono solo quelli del mezzo.
- A incontri: `n.azione.fa === 'cade'` resta acceso finché uno è sulla lama; poi si rialza da solo. Eventi in `vivo.js`: `sepolto`, `innevato`, `rovesciato`.
- A neve: un tronco caduto non è più «un albero in piedi» per `CaricoRami.trova` e `tocca`. Prima si rispezzava da solo a ogni contatto e si moltiplicava.
- A distruzione (sessione centrale): i muri li apre `breccia.js`, qui non si rifà niente. La lama raccoglie da sola calcinacci, assi e lamiere (`sfuse.js` sopra 0,8 kg, `schegge.js`). `peso.js` chiede `pavimentoRotto`: da un tetto sfondato si cade dentro.
- A distruzione: in `urti-mezzi.js` due righe in `altri` (motoslitta lasciata lì davanti alla lama lenta e bassa: `lama.slitte.prendi`) e due in `gente` (`lama.corpi.prendi`, in pista e ai rifugi). In `investire.js` `sotto` salta chi è sulla lama (`B.lama`).
- A incontri: chi è in pista e chi sta in piedi ai rifugi finisce sulla lama col suo corpo vero (`corpi-lama.js`). Bambini, allievi e maestri mai: `protetto` si ricontrolla lì.
- A cubi: `corsa(n)` in `cubi.js` misura la velocità vera di chi scia. Prima la palla di neve mirava dove puntavano gli sci, che in curva non è dove si va.
- Ad alberi: in `alberi.js` un albero steso ora poggia sul piano sotto il fusto, coi rami di sotto che si aprono di lato. Prima si schiacciava sul piano del suo piede.

- A feste e rifugi: in `abito-oste.js` il vestito di chi serve al banco ora si vede a ogni distanza (prima spariva oltre pochi metri).
- A feste e rifugi: il chiosco ora si rompe. `bancone.js` tiene la `rovina` (anche `mondo.chiosco`); finché `p.rotto` il banco non serve, non ferma chi scia e non si sposta. In `sopravvivi.js` due controlli, in `urti.js` una riga dentro `scoppio`, in `urti-mezzi.js` il metodo `chiosco`. Chi serve e chi beve scappano di lato se vedono arrivare il mezzo.
- A distruzione: il blocco di 2-3 secondi al primo oggetto che cade vicino a un rifugio appena raggiunto è risolto in `appoggi.js` (`Zuppa`). Prima si preparavano caselle e bordi di tutto l'edificio (130-210 mila triangoli); ora solo un indice a fette (25-90 ms in tutto) e il resto quadretto per quadretto, dove qualcosa tocca. Le caselle si chiedono con `z.facce(i, j)` e `z.bordi(i, j)`, non più con `z.celle.get(...)`: si calcolano da sole. `z.anticipa(ms)` le prepara con calma. `avanza` è circa tre volte più svelto con traiettorie identiche al bit (`sfiora` scarta prima di `bordoIn`). In `gusci.js` si fa una sola forma esatta di mobile per passo; in `mobili.js` uno scoppio stacca i mobili a onda (`CONTATTI.onda`). Prove: `prove/zuppa.mjs`, e `prove/mezzi.mjs arrivo` nel gioco.
- A distruzione: resta un sussulto quando una granata apre due muri insieme (`brecce.apri`, circa 180 ms qui senza scheda grafica): non l'ho toccato. In `breccia.js` ho corretto `scava`: le maglie di neve senza `vM` nel materiale davano errore di disegno e sparivano accanto a una casa sfondata.
- A cubi: la palla di neve ora piega un poco in volo verso chi scia (`segue` in `cubi.js`, al massimo `CURVA`). Prima la mira prevedeva una corsa dritta e in curva passava a un metro: per questo `prove/giochi.mjs` ogni tanto dava rosso, anche su `main`.
- A chi scrive prove: `festa.js` va con l'orologio vero. Chi fa correre il gioco più svelto del tempo deve spostare `M.festa.prima` a ogni passo (vedi `T.passo` in `prove/mezzi.mjs`), se no le cose del rifugio sembrano ferme in aria.

## Numeri da sapere
- Il fuoco si regola in `INCENDIO` (lingue, sbuffi) e `FUOCHI` (quanti fuochi insieme), con i valori per ogni livello.
- `posa.vento` va da 0 a 1, non in metri al secondo: con la velocità intera la giacca si gonfia fino a bucare lo zaino.
- Contro un mucchio fatto col gatto non c'è raccordo: chi ci sale perde la velocità che batte nella faccia (`peso.js`, `sciatore`). Le rampe del parco non cambiano.
- `RETTO` in `corpi-lama.js`: la neve pigiata sul coltello sporge 0,85 m e regge le persone. Senza, scivolano giù appena la lama sale.

## Resta debole
- Niente è stato provato su un telefono vero. Le forme di gatti, motoslitte e cannoni non sono state confrontate con foto vere: il sito delle foto rifiuta le richieste.
- Buttarsi con un mezzo dentro un tetto sfondato: la regola c'è (`peso.js`), una foto no.
