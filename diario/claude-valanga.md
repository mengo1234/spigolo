# Chat Claude «valanga»

Ramo `claude/spigolo-valanga`, partito da `claude/spigolo-cadute`.

## Che cosa non convinceva

Letti `slavina.js`, `lastra.js`, `lastra-disegno.js`, `soccorsi-pista.js`, `soccorso-vicino.js`.

- Il muro di neve è bello, ma arriva senza segni: scattava sempre a 62 metri dall'ingresso.
- Si poteva fare una cosa sola, stare giù a uovo. Chi andava di lato veniva riportato in mezzo, oppure il percorso finiva per «lasciato».
- Il fronte si regolava su chi gioca: non aveva un peso suo.
- Presi dalla neve: un secondo di bianco, e in piedi.
- Nessuno da cercare, niente Artva, sonda, pala. `lastra.js` spiega la placca, ma resta una lezione a parte.

## Che cosa c'è ora

1. **Segni.** Scendi con Nives, adulta. Crepe piccole a 26 m, tonfo sordo e crepa che scappa dagli sci a 40 m, placca che cede a 52 m, stacco a 62 m.
2. **Fronte.** Parte 24 m dietro a 5 m/s, corre con pendenza, attrito e neve raccolta: fino a 106 km/h. Non ti aspetta e non ti rincorre a comando.
3. **Scelte.** A uovo la semini; di lato ne esci; col tasto dello zaino apri l'airbag; se ti prende puoi nuotare.
4. **Corpo.** Il trascinamento è la caduta di `caduta.js`, spinta dalla velocità della neve.
5. **Sotto.** Buio, respiro da tenere calmo, voce di Nives, sonda, pala, luce. Se la neve sopra è poca scavi da solo.
6. **Tocca a te.** Se ti salvi, sotto c'è Nives: Artva, sonda, pala, viso, 112. Se non la trovi arriva il Soccorso alpino: non muore nessuno.

## File

Nuovi: `src/valanga.js` (regole, senza schermo), `src/ricerca-valanga.js` (Artva e scavo, senza schermo), `src/valanga-scena.js` (disegno, suoni, dialoghi), `prove/valanga.mjs`, `prove/spigolo-valanga.mjs`.
Cambiati: `slavina.js`, `percorsi-segreti.js`, `giochi.js`, `suoni-gioco.js`, `caduta.js`.
Le missioni usano ancora `Slavina` come prima: impostano `f` e `v` e chiamano `anima`.

**`sopravvivi.js`, una riga**: il tasto dello zaino non fa mangiare mentre sei nella valanga, perché lì tira la maniglia. Nessuno ci stava lavorando.

`soccorso-vicino.js` non è toccato.

## Prove senza schermo

- `prove/valanga.mjs`: sei modi di scendere a 30, 60 e 120 passi al secondo, stessi esiti; 48 ricerche su 48 riuscite.
- `prove/valanga-via.mjs`: cinque discese intere col filo vero dei percorsi. Mai «lasciato», mai rimesso in pista, una caduta al massimo.
- Costo della logica e della forma del fronte, in Node su questo PC: 1,2–1,4 ms a metà classifica, contro 1,2–1,6 di prima. Il costo sulla scheda video si misura nel gioco.

## Crepe rifatte

Da vicino, nello studio nuovo (`prove/crepe-studio.html` e `.mjs`), le crepe erano nastri azzurri dipinti e metà cambiava tinta. Ora sono spaccature: labbro chiaro, parete in ombra, fondo scuro, orlo basso rotto, e i bordi sfumano nella neve. Mentre si aprono chiedono al massimo 110 altezze del terreno a fotogramma, contro le circa 270 di prima: si calcola solo la punta che avanza.

Conflitto noto con `claude/spigolo-unito` in `src/percorsi-segreti.js`: si tengono entrambe le parti.

**Viste nello studio col browser** (codice di `eca8b905`, sei viste), non in partita: reggono da 10 m, 2 m e 50 cm. Difetto piccolo: nel distacco, dove le crepe laterali incrociano la grande, il loro labbro chiaro la taglia in due punti. Mai visto: il riquadro della valanga sul telefono in verticale.

Corretto: le crepe laterali si fermano prima della grande e non la tagliano più (rivisto nello studio col browser, sei viste). Il riquadro sul telefono si guarda con `prove/valanga-telefono.mjs`.

Telefono, visto nello studio coi comandi veri: il tasto dell'airbag copriva «Nuota! Resta a galla» in verticale, e in orizzontale restava sempre sullo schermo. Ora il tasto sparisce quando non serve, la scritta ha il suo riquadro scuro e sta sopra il tasto.
