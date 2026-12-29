# Vista dal posto di guida (`claude/spigolo-abitacoli`)

Tasto «cambia» (G, o LB) mentre si guida: si passa dentro, su auto, gatto e motoslitta. Cede da sola a dialoghi, riprese fisse e film.

## Che cosa c'è
- **Vista** (`vista-dentro.js`): occhio dove sta la testa di chi guida, inerzia, sguardo che anticipa la curva. Viso e collo del corpo si tagliano nel loro materiale (`atleta.taglio`), l'ombra per terra resta intera.
- **Strumenti** (`strumenti-vivi.js`): giri, velocità, ora, temperatura, spie; sul gatto anche lama e neve.
- **Vetro** (`vetro-vivo.js`): neve che si posa, tergicristalli che la spazzano davvero, condensa ai bordi. **Specchi** (`specchietti.js`), **fari** (`fari-mezzi.js`).
- **Mani** (`presa-volante.js`): due prese nuove, `volante` e `manopola`, aggiunte a `PRESE` senza toccare `prese.js`. La mano rotola attorno alla corona finché il polso segue l'avambraccio. Oltre 42° di volante le mani si staccano una alla volta, si aprono e riprendono. In auto e sul gatto le mani sono nude, in motoslitta coi guanti.
- **Volante** (`volante-vero.js`): pelle, cuciture, razze coi tasti, leve. C'è solo per chi guida: 35 mila triangoli che da fuori non si disegnano. Lo stemma è una cima, non un marchio.
- **Interni** (`abitacolo.js`, `strumenti/abitacoli.mjs`): plancia liscia con cucitura, bocchette, manopole, porte con la leva vera, grana di pelle e plastica, cielo e montanti di feltro.
- Il traffico non paga i dettagli: in `abitacoli.json` `base` dice fin dove disegna chi non è l'auto guidata.
- Seduta cambiata in `guida-posa.js`: in motoslitta più indietro (prima gomito a 70°, ora 104°), sul gatto schiena indietro e volante inclinato.

## Prove
- `node prove/abitacoli.mjs`: vetri, spazzole, strumenti, occhio.
- `node prove/presa-volante.mjs`: contatto delle dita, polso e gomito su nove mezzi, dritti e girati.
- `node strumenti/anteprima-guida.mjs uscita.png familiare 0 occhio mani sinistra`: foto senza browser (senza trame né colori veri).
- In partita: `prove/spigolo-abitacoli.mjs`.

## Interni in Blender (iniziato, non montato)
Fabio: specchietto, schermo centrale e dettagli degli interni sono grezzi. `strumenti/interni.py` (Blender 5.3) modella otto pezzi: specchio, sensori sul vetro, schermo, bocca, clima, cambio, aletta, cielo (circa 76 mila triangoli, da alleggerire: il cambio da solo ne ha 24 mila). Non ancora guardati in foto, non ancora caricati dal gioco.
Da fare: `src/interni-veri.js` che legge `interni.json/bin` e li monta con `materiaFine` solo nella vista da dentro; dare ai pezzi vecchi di `strumenti/abitacoli.mjs` un numero di cosa proprio, così spariscono quando ci sono quelli veri; scrivere nella cottura i punti di aggancio per modello; schermo davanti al ciglio della plancia (ora ci affonda, bordo di sotto tagliato) con una grafica più fitta; vetro dello specchio nuovo in `specchietti.js`; montanti davanti lisci (ora a facce).
