# Il Bivio della Ghiandaia (tema E, ramo `claude/spigolo-bivio`)

Primo percorso a rete: tre linee nello stesso bosco che si dividono, si incrociano e tornano in pista. **Provato solo in Node con la fisica vera: nessuno l'ha ancora visto in partita.** Non è finito finché non passa il giro sui Mac.

## Che cosa c'era
- **Percorsi segreti** (11): porta, corridoio, uscita col baule. Divertono Slavina (fuga), Serpentina (sponde) e Tubo (pareti). Si ripete lo schema: una sola linea, si decide solo quanto andare forte. Le nascoste danno la sorpresa la prima volta e poi basta.
- **`sfide.js`**: persone che sfidano in pista, scelta accetta/rifiuta. **`segreti.js`**: solo il registro, con premio di gruppo.
- **Salto**: in volo si va quando la neve scende di oltre 9 cm in un sessantesimo sotto gli sci. Un dosso tondo quindi non stacca mai, serve un labbro netto. L'atterraggio in discesa è morbido.
- **Dove mancava una scelta**: ovunque nel bosco. Nessuna via aveva un incrocio, un'alternativa al salto o un motivo per rifarla da un'altra parte.

## Dove sta e perché
`node strumenti/bivio-cerca.mjs` (40 s, nessun numero a caso) parte da ogni bordo di pista, scende con curve larghe e tiene chi torna da solo in pista. Su 5838 partenze ne tornano 401, che si riducono a **due tratti distinti**:
1. Waldabfahrt → Waldabfahrt, 370 m, voto più alto. Scartato: tocca il limite di rispetto degli altri percorsi ed è troppo corto per tre zone.
2. **Collegamento Wasserfalleralm-Enzian → Blosegg**. Scelto.

Ingresso (−317, 524), uscita (−375, 100), 454 m, circa 118 m di dislivello, bosco all'85%. Tolti i primi 40 m la spina passa a 174 m dagli impianti, 151 dai rifugi, 48 dagli altri percorsi, 96 dai torrenti, 336 dalle partenze delle gare. I sentieri a piedi non sono misurati uno per uno: nascono entro 214 m dai rifugi, quindi vicino al rifugio più prossimo il contatto **va guardato in partita**.
Le regole di partenza (22 m oltre il rispetto, pendenza 0,10–0,36, almeno 460 m) non davano nessun risultato: le ho allentate e i valori finali sono nello strumento.

## Com'è fatto (metri dall'ingresso)
| metri | morbida | tecnica | nascosta |
|---|---|---|---|
| 0–60 | porta di legno con insegna, si parte insieme | | |
| 60–105 | a destra, gobbette da pompare | a sinistra, curve in sponda e due dossi (84, 102), rasoterra sul lato destro | dalla morbida, a destra: penne azzurre e una traccia sola |
| 132 | primo incrocio | primo incrocio | rientra nella tecnica a 160 |
| 160–240 | a sinistra | salto a 200 sulla metà sinistra, passaggio basso sulla destra | |
| 262–326 | radura larga per riprendersi | | |
| 326–392 | a sinistra | a destra | |
| 392 | secondo incrocio, poi si esce insieme sulla Blosegg | | |

- **Guida**: con gli sci piatti si fa la morbida. Curvando si passa alla linea verso cui si va. Al salto, di suo, si va dal passaggio basso.
- **Sorpresa**: tre campanacci con tre note, uno sulla nascosta, uno sulla tecnica, uno di lato nella radura. Il larice dopo la radura accende un lume per ognuno. Per averli tutti bisogna cambiare linea: alla fine si legge 1/3 e si capisce che cosa manca.
- **Monete**: 40, che ricrescono come le altre. L'arco sul salto si prende solo in volo; ce ne sono anche sul passaggio basso. Una **moneta rara** sulla nascosta, una volta per salvataggio (+5).
- **Discesa fluida**: ogni tratto senza cadere, frenare o fermarsi vale +2 monete su qualunque linea, senza saltare.
- **Premio che resta**: casco «Ghiandaia» con tre campanacci su tre. Non è in vendita e non si raddoppia.
- Qui nessuno viene riportato in mezzo al sentiero da fermo.

## File
Nuovi: `src/bivio-bosco.js`, `strumenti/bivio-cerca.mjs`, `prove/bivio-*.mjs`, `prove/spigolo-bivio.mjs`. Toccati, tutti miei: `percorsi-segreti.js`, `percorsi-linee.js`, `percorsi-porte.js`, `progressi.js`. «Tutti i percorsi segreti» ora si chiama «Sei percorsi segreti», perché sono sette; chi l'aveva lo tiene. Il gruppo «Percorsi segreti» del registro passa a 7: chi l'aveva chiuso torna a 6 su 7, senza secondo premio.

## Prove Node
| prova | esito | tempo |
|---|---|---|
| `bivio-terreno.mjs` | tutto ok: pendenze, alberi, atterraggio, incroci, tane e sorprese ferme al loro posto | 4 s |
| `bivio-discese.mjs sci` | tutto ok: 33 discese, 33 cadute, 109 partenze fuori linea | 48–60 s |
| `bivio-discese.mjs tavola` | tutto ok, con una riserva qui sotto | 44–58 s |
| `bivio-premi.mjs` | tutto ok: salvataggi vecchi e rovinati, doppioni | pochi s |
| `bivio-arredo.mjs` | tutto ok: 55 mila triangoli, 18 pezzi | 4 s |
| `progressi.mjs` (già c'era) | tutto ok | 1 s |

**Riserva sulla tavola.** Da 5 dei 109 punti fuori linea, partendo da ferma, la tavola non parte: pendio del 10–19% in neve fonda. La prova le dà una spintarella (2 m/s) e poi esce. Senza bivio, a tavola piatta, succede in 4 punti su 5 provati. Le discese vere e le cadute sulle linee non ne risentono.
**Buca naturale** vicino a (−296, 384), a destra della nascosta: con gli sci piatti ci si resta, anche senza il bivio. Girando verso la linea se ne esce.

## Richieste
**A chi tiene `tavola.js`**: fra il 7% e il 20% di pendenza la tavola ferma in neve fonda non spinge e non scivola. Proposta, non provata: `serve = tr < 0.05 && (giu < 0.07 || d.v < 0.5 && giu < 0.22) && d.v < lento + 0.6`.

**A chi tiene `segreti.js`**: manca la figura del bivio nel registro. Da aggiungere a `FIGURE`:
``bivio: `<path ${T} d="M24 44V30C24 20 12 22 11 10M24 30c0-10 12-8 13-20M6 15l5-7 5 7M32 15l5-7 5 7"/>`,``

**A audio**: due cose. Una frase nuova da incidere, «Il Bivio della Ghiandaia. Scegli tu la strada». E un campanaccio vero al posto di `suono.nota`: l'evento è `nota` con `f` 523, 659 o 784 e `V.id === 'bivio'` in `giochi.js` (`racconta`).

**A schermo**: il casco si annuncia con l'avviso «premio» e tre stelle; nel riquadro si legge «Campanacci 1/3». Vanno guardati lì.

**A Codex locale (alberi)**: fra le linee contano gli alberi veri che ci sono già, non ne servono altri. I margini da non riempire li dà `percorsi.occupa`.

## Da guardare in partita
`PORTA=… USCITE=… node prove/spigolo-bivio.mjs prima|dopo`: undici foto negli stessi punti e due discese a fotogrammi. **Controllata solo la sintassi, mai eseguita.** Il suo giro parte da «giretto»: se lì il gioco è in dimostrazione, traguardi e casco non si contano, e per quello vale `bivio-premi.mjs`.
Restano da vedere: se penne e traccia si notano, se il bosco fra le linee è abbastanza fitto, se il labbro si legge da lontano, massi e gente vicino alle linee, luce dei lumi di notte, fluidità sui telefoni.

Dopo, non in questo giro: sentieri a piedi e altre attività.
