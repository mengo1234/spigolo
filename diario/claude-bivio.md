# Il Bivio della Ghiandaia (tema E, ramo `claude/spigolo-bivio`)

Primo percorso a rete: tre linee nello stesso bosco che si dividono, si incrociano e tornano in pista. Visto in partita sui Mac: primo giro 52403096829, voto 6 della regia; poi rifatti imbocchi, bosco, salto, radura e arredo. Il voto lo dà la regia.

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
| 262–330 | radura larga, col larice della ghiandaia in mezzo a 314: si passa da una parte o dall'altra | | |
| 326–392 | a sinistra | a destra | |
| 392 | secondo incrocio, poi si esce insieme sulla Blosegg | | |

- **Guida**: con gli sci piatti si fa la morbida. Curvando si passa alla linea verso cui si va. Al salto, di suo, si va dal passaggio basso.
- **Sorpresa**: tre campanacci con tre note, uno sulla nascosta, uno sulla tecnica, uno di lato nella radura. Il larice della radura accende un lume per ognuno. Per averli tutti bisogna cambiare linea: alla fine si legge 1/3 e si capisce che cosa manca.
- **Monete**: 40, che ricrescono come le altre. L'arco sul salto si prende solo in volo; ce ne sono anche sul passaggio basso. Una **moneta rara** sulla nascosta, una volta per salvataggio (+5).
- **Discesa fluida**: ogni tratto senza cadere, frenare o fermarsi vale +2 monete su qualunque linea, senza saltare.
- **Premio che resta**: casco «Ghiandaia» con tre campanacci su tre. Non è in vendita e non si raddoppia.
- Qui nessuno viene riportato in mezzo al sentiero da fermo.

## Dopo il primo giro in partita
- **Imbocchi**: le linee si aprono a 20 m invece di 15. Al naso del bosco (54 m) un palo con due frecce, SALTO a sinistra e GOBBE a destra. Ogni linea ha un segno suo: paletti arancio, paletti blu, penne azzurre legate a bastoni. I solchi sulla neve seguono solo le linee.
- **Bosco**: fra le linee c'erano 24 alberi in tutto, ora 152 (`strumenti/bivio-bosco-conta.mjs`). Entrano da `alberiRilevati`, quindi stesso disegno e stessi urti degli altri. Fra due linee la neve fa una spalla di 60 cm.
- **Salto**: labbro e bordi tinti d'arancio, frasche fra rampa e passaggio basso, frecce blu in basso, un cartello per parte. Il labbro ora scende in 1,6 m invece di 1,1. Il passaggio basso è un solco vero, con una sponda a destra: chi arriva piano ci finisce da solo, sia a sci piatti (guida) sia frenando a spazzaneve senza curvare (pendenza). Prima la neve della curva lo portava sulla rampa.
- **Larice**: radici, cima schiantata, cavità con le ghiande, penne, lumi sui rami bassi, cerchio di pietre. Una ghiandaia vera sta su un ramo, si alza quando arrivi e con tre campanacci ti accompagna verso il secondo incrocio.
- **Sci nascosti nella neve** nelle foto dei due incroci: era la prova, che si fermava nella fresca fra due linee. Ora le foto stanno sulle linee.
- **Insegna**: le fasce di ferro coprivano la prima e l'ultima lettera; ora stanno fuori. Vale per tutte le porte.

## File
Nuovi: `src/bivio-bosco.js` (forma e regole), `src/bivio-arredo.js` (quello che si vede), `strumenti/bivio-cerca.mjs`, `prove/bivio-*.mjs`, `prove/spigolo-bivio.mjs`. Toccati, tutti miei: `percorsi-segreti.js`, `percorsi-linee.js`, `percorsi-porte.js`, `progressi.js`. «Tutti i percorsi segreti» ora si chiama «Sei percorsi segreti», perché sono sette; chi l'aveva lo tiene. Il gruppo «Percorsi segreti» del registro passa a 7: chi l'aveva chiuso torna a 6 su 7, senza secondo premio.

## Prove Node
| prova | esito | tempo |
|---|---|---|
| `bivio-terreno.mjs` | tutto ok: pendenze, alberi, atterraggio, incroci, tane e sorprese ferme al loro posto | 4 s |
| `bivio-discese.mjs sci` | tutto ok: 33 discese, 33 cadute, 112 partenze fuori linea | 48–60 s |
| `bivio-discese.mjs tavola` | tutto ok, con una riserva qui sotto | 44–58 s |
| `bivio-premi.mjs` | tutto ok: salvataggi vecchi e rovinati, doppioni | pochi s |
| `bivio-arredo.mjs` | tutto ok: 210 mila triangoli in tutto il percorso, porta e uscita comprese, divisi in zone; le minuzie si spengono oltre 90 m | 17 s |
| `bivio-costo.mjs` | tutto ok: 19 µs a fotogramma dentro, 1 µs altrove | 10 s |
| `progressi.mjs` (già c'era) | tutto ok | 1 s |

**Riserva sulla tavola.** Da 7 dei 112 punti fuori linea, partendo da ferma, la tavola non parte: pendio del 10–19% in neve fonda. La prova le dà una spintarella (2 m/s) e poi esce. Senza bivio, a tavola piatta, succede in 4 punti su 5 provati. Le discese vere e le cadute sulle linee non ne risentono.
**Buca naturale** vicino a (−296, 384), a destra della nascosta: con gli sci piatti ci si resta, anche senza il bivio. Girando verso la linea se ne esce.

## Richieste
**A chi tiene `tavola.js`**: fra il 7% e il 20% di pendenza la tavola ferma in neve fonda non spinge e non scivola. Proposta, non provata: `serve = tr < 0.05 && (giu < 0.07 || d.v < 0.5 && giu < 0.22) && d.v < lento + 0.6`.

**A audio**: due cose. Una frase nuova da incidere, «Il Bivio della Ghiandaia. Scegli tu la strada». E un campanaccio vero al posto di `suono.nota`: l'evento è `nota` con `f` 523, 659 o 784 e `V.id === 'bivio'` in `giochi.js` (`racconta`).

**A schermo**: il casco si annuncia con l'avviso «premio» e tre stelle; nel riquadro si legge «Campanacci 1/3». Vanno guardati lì.

**A Codex locale (alberi)**: le isole fra le linee le pianta `piantati()` in `src/bivio-bosco.js`, non ne servono altri. I margini da non riempire li dà `percorsi.occupa`.

## In partita
`PORTA=… USCITE=… node prove/spigolo-bivio.mjs prima|dopo` (`SOLO=foto` senza discese): quindici foto e tre discese a fotogrammi in Ultra bloccata, con triangoli, chiamate e millisecondi, massi e gente sulle linee. Parte da «giretto»: se lì il gioco è in dimostrazione, traguardi e casco non si contano, e per quello vale `bivio-premi.mjs`.
Restano da vedere: luce dei lumi di notte, fluidità sui telefoni.

Dopo, non in questo giro: sentieri a piedi e altre attività.

## Rifinito dopo il voto 7 (`claude/spigolo-bivio-rifinito`)
- **Labbro del salto**: riga arancio più larga, frecce a punta sulla rampa, una banderuola fuori dalla linea. Si legge anche in ombra, perché non dipende dal sole.
- **Radura vissuta**: mangiatoia dei caprioli col fieno, catasta con ceppo, accetta e panca, orme di capriolo e lepre, otto larici giovani sull'orlo.
- **Notte**: lanterne con luce vera al cartello, ai due cartelli del salto e alla catasta.
- **Costo**: 241 mila triangoli in tutto; il tetto della prova è passato da 230 a 245 mila.
- **Per guardarlo da solo**: `node strumenti/turno-pc.mjs bivio --minuti 5 -- node prove/bivio-studio.mjs [nome …]`. Neve e arredo veri, alberi a sagoma.

## Dove mi sono fermato
- **Visto in partita, da fermo e in Ultra**: giro Mac 52408881788 (su `61be83c7`, con tre discese filmate) e foto sul PC (su `5a9ac659`). Insegna intera, alberi fra le linee, salto e passaggio basso leggibili arrivando, larice con lanterne nella radura senza più la costa di neve. Nelle tre discese dei Mac nessuna caduta, chi va piano non vola, 3 campanacci su 3; niente massi né persone sulle linee. Il giro risulta fallito solo perché nella parte "prima" il browser non si è aperto.
- **Costo in Ultra**: il bivio pesa 163-183 mila triangoli e 23 chiamate, su 2,3-4,0 milioni e 318-525 della scena. I millisecondi misurati (50-340) ballano troppo, su macchine condivise, per dire quanto costi il bivio da solo.
- **Fatto dopo le foto, non visto in partita**: il cartello del primo bivio, che da 30 m era piccolo e dietro allo sciatore, ora è 1,7 volte più grande e sopra la sua testa. Visto solo nel disegno di prova con Node.
- **Prossimo passo**: rivedere il primo bivio col cartello nuovo. Restano da vedere le lanterne di notte e il gioco sul telefono.

## Secondo giro nello studio (29 dicembre)
Visto nello studio, non in partita (`node strumenti/turno-pc.mjs bivio --minuti 5 -- node prove/bivio-studio.mjs`): 18 foto, nessun errore.
- Cartello: davanti non ci sono più alberi, si legge da 10 m e da 30 si vede dove sta. Di notte la lanterna sta sopra le frecce e le due scritte si leggono.
- Salto: il labbro si distingue anche in ombra, con le righe arancioni e i rametti; di notte pure.
- Radura: albero secco con le lanterne, mangiatoia, catasta con la panca, campana.
- Restano: le lanterne si vedono accese ma non schiariscono la neve attorno; il fieno da 50 cm sembra ancora una palla pettinata; `radura-entrata` ha la camera dietro un palo (è la prova, non il gioco). Gli alberi delle foto sono segnaposto dello studio.
