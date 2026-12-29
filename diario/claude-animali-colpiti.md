
## 29 dicembre 2026, sera: ritocchi per l'8
- **Organi che non si vedevano**: nella ferita si copiava la carne prima che fosse arrivata; se era già arrivata la copia restava vuota. Ora vale nei due casi (`dentro()` in `src/animali-aperti.js`).
- **Lepre trasparente**: l'orlo stava rigido su un osso solo mentre la pelle si piegava con quattro. Ora ogni punto dell'orlo prende i pesi dalla pelle vicina e si piega con lei (`piega()`); se il corpo è fermo non si ricalcola niente.
- **Chiazze lisce sul pelo del cervo a terra** (c'erano già su main): il pelo ha una maglia più larga della pelle, e nelle pieghe la pelle fine sbucava. Sotto il pelo folto, da vicino, la pelle sta un po' più in dentro, anche nella sua ombra (`AFFONDA` in `src/animali-disegno.js`). Ne resta una piccola nella piega fra coscia e pancia.
- Foto di studio senza turno e senza Mac: `bash strumenti/giro-nuvola.sh animali-colpiti "linux:cervo=USCITE=prove/uscite/nuvola CASI=cervo ANGOLO=swiftshader node prove/con-server.mjs prove/spigolo-animali-colpiti.mjs dopo"`. I tempi misurati lì non valgono.

## 29 dicembre 2026, notte: ultime correzioni chieste dalla regia
- Uccelli: le penne sono in `src/animali-penne.js` (56 in tutto, restano sulla neve finché altre ne prendono il posto). La pozza ha quattro forme, girate e scalate a caso; è più piccola col piccolo calibro (`quanto` in `giudica()`).
- Gocce attorno a chi è colpito: tirate nel verso del colpo (`IMPRONTA.schizzo`).
- Lepre: chi è preso nel tronco non tinge la pelle della zampa; il pelo dei piccoli resta sopra il foro.
- Cervo aperto da due passi: niente getto dal foro d'uscita, spuntava staccato davanti al petto.
