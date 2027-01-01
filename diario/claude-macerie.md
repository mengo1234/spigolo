# Scontri e macerie

Ramo `claude/spigolo-macerie`. Foglio: `prove/fogli/macerie-stazioni.jpg`. Prova: `node prove/macerie.mjs` (due secondi, senza browser).

## Che cosa si rompe, e come (1° gennaio)
«Visto» = visto in foto dal gioco in questo giro. «Codice» = letto nel codice, non riguardato in foto.

| Cosa | Con che cosa | Che cosa succede adesso | Da dove lo so |
|---|---|---|---|
| Paline di pista, porte | sci, mezzi, scoppi | si piegano e tornano; forte si sradicano o si spezzano | codice |
| Cartelli, bolli, webcam, cartelloni di ferro | sci, corpo, mezzi, scoppi | cedono al piede e si coricano. **Non cadevano più: rimesso a posto** | visto (avviso); gli altri dalla prova di caduta |
| Frecce dei bivi, insegne di legno, panchine di pista | come sopra | si spezzano dove sono prese | codice |
| Reti rosse | sci, mezzi | si tendono, i pali si sfilano, poi si strappano. Uno scoppio non le tocca | visto a 45 e 78 all'ora |
| Staccionate delle stazioni | sci, corpo, mezzi, scoppi | **nuovo:** si rompono le loro stanghe vere, dove sono colpite; mezze stanghe appese al chiodo; pali che si inclinano o si troncano | visto |
| Paraventi di tavole | come sopra | **nuovo:** prima erano un muro; adesso cedono le assi all'altezza del corpo | visto |
| Transenne di ferro | come sopra | **nuovo:** si piegano, o via un pannello intero ammaccato | visto |
| Corsie rosse della coda, pali dei cartelli di stazione | come sopra | **nuovo:** ci si passava attraverso, adesso fermano e si rompono | visto |
| Vetri di casotti e case | sci, corpo | **nuovo:** in cocci dove si batte, il muro resta. Mezzi e scoppi li rompevano già | visto (un casotto) |
| Tavoli, panche, botti, rastrelliere dei rifugi | tutto | si staccano, si spaccano, quello che c'era sopra cade | codice |
| Chiosco | mezzi, scoppi | a pezzi, dal punto colpito | codice |
| Case, muri, tetti | granate, mezzi | a blocchi, mattoni, assi | codice, `prove/breccia.mjs` |
| Piloni, fune, cabine, seggiole | granate, gatto | il pilone si piega e cade, la fune cala, i veicoli vuoti si staccano | codice |
| Lampioni, cassonetti, sbarra, garitta a valle | nessuno | **fermano e basta, non si rompono** | visto che mancano |
| Panche, cestini, tornelli e colonnina dei varchi nelle stazioni | nessuno | **panche, cestini e tornelli si attraversano; la colonnina ferma** | codice |
| Guardrail, paramassi, muretti, plinti | nessuno con gli sci | fermano; il gatto sfonda il guardrail | codice |
| Auto | altre auto, scoppi | della chat Fluidità, non guardate | — |

## Com'è fatto
- **Il difetto dei pali:** nella classe `Urti` c'erano due funzioni `cede`. La seconda, per scansare i bambini, aveva cancellato la cerniera di ferro. Adesso si chiama `cerniera`, e la prova cerca i nomi doppi in quattordici file.
- **`src/urti-pezzi.js`:** ogni stazione è fusa in maglie enormi. Arrivando a 45 metri si cercano a fette i triangoli che si toccano: ogni gruppo è una stanga, un palo, una sbarra. Al colpo si spendono i joule un pezzo per volta, dal più vicino al busto.
- I pezzi cadono col motore di `sfuse.js`: peso, appoggio, numero massimo e riciclo sono i suoi. Restano finché non si è lontani 110 metri.
- **Cose scoperte:** 52 pali e correnti che si vedevano soltanto. Diventano ostacoli solo se si sanno rompere, mai nei varchi stretti e mai sulle uscite degli impianti.
- **Bambini, allievi, maestri:** se ce n'è uno entro 14 metri, nessun pezzo parte verso di lui (1020 pezzi provati).

## Difetti rimasti
- Un colpo costa fra 4 e 35 ms su questa macchina senza scheda grafica, occupata anche a disegnare; il primo è il più lento. **Sul telefono non è misurato.**
- Le schegge di ferro e legno non fanno male a nessuno e non urtano le persone: le attraversano.
- Un palo preso proprio in pieno a 60 all'ora a volte tiene, e ci si ferma.
- Scontri fra persone: `prove/scontri.mjs` verde, ma in questo giro non li ho toccati né riguardati.
