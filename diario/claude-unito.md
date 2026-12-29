# La versione di prova con tutti i lavori insieme

Ramo `claude/spigolo-unito`, partito da `origin/main` (01fb7b9e). Serve a giocare tutto acceso: non va su main così com'è.

## Che cosa c'è dentro
Uniti uno per volta, con build riuscita dopo ognuno: stazioni 8e979fae, bivio 6062471c, cadute 64da737b, prossimita 0cea86d7, fermo 3178569f, furto-auto eadda00c, mezzi 49612acc, rifugi 465c1680, oggetti f4b01907, acqua ab628ded, aereo 63472c54, gesti f5b7568e, parlato 3402899a, audio f66c228b, trama fda4dede, schermo 6ad46f17, sballo c46e49a8.

Seconda tornata, sempre una per volta con build: prossimita 588b5455 (porta anche main 0a983230), trama 6df7313d, meteo ba8f1785, suono vivo 523e518f, rifugi beea4665.

Conflitti: due. `MONDO_VIVO.md` (righe nuove di acqua e di aereo nella stessa tabella) e `src/avventura.js` (importazioni di prossimità e di meteo sulla stessa riga). Tenuto tutto, protezione dei bambini compresa: `protetti-urti` passa.

**Per giocarla sul PC**, un comando solo, porta sua 5480:
`node C:\Progetti\Spigolo\node_modules\vite\bin\vite.js C:\Progetti\Spigolo\.claude\worktrees\spigolo-oggetti-c2e480 --port 5480 --strictPort --open`

**Audio della storia (447 battute, 51 pacchetti `storia26-*`): è solo qui. Fabio non l'ha ancora ascoltato.** Le bocche sono allineate con `allinea-parlato.mjs --nuove`.

## Agganci messi solo qui, uno per uno per Codex
Ogni riga cambiata porta il commento `UNITO`.

| # | File | Che cosa | Di chi |
| --- | --- | --- | --- |
| 1 | `azione.js` | `this.fermo = new Fermo(this.carabinieri)` subito dopo i carabinieri | fermo |
| 2 | `azione.js` | con un'arma in mano, `segnala({ tipo: 'arma', r: 18 … })` a ogni passo | prossimita |
| 3 | `persone.js` | `Prossimo.recita(this, p, dt)` al posto di `d.recita(p, dt, this)` | prossimita |
| 4 | `persone.js` | `accendi()` di `pericolo.js` nel costruttore | prossimita |
| 5 | `gente-pista.js` | `raduna(K, n, dt, d, this.t, [chiArriva(d)])` al posto di `K.segue(n, dt, d)` | prossimita |
| 6 | `avventura.js` | `FONTI.add(…)`: i mezzi in moto contano come pericolo per i bambini | prossimita |
| 7 | `main.js` | `collega(io, null)`: la gente si ricorda di te | prossimita |
| 8 | `anima.js` | postura più dritta con `postura(posa, d, uovo)` | cadute |
| 9 | `folla.js` | numeri delle pose di chi scia, più dritti | cadute |
| 10 | `scena.js` | niente evidenza verde mentre si è a terra | cadute |
| 11 | `palco.js` | chi gioca parla coi suoi gesti (`Tuo`), tenendo i cenni di parlato; `voceTua` alla compagnia | gesti |
| 12 | `movimenti.js` | `turno(…)` in `parla` e `siede`: i turni non sono più tutti uguali | gesti |
| 13 | `atleta.js` | la clavicola sale con una curva, senza scatto | gesti |
| 14 | `main.js` | `sballa(S, dt, azioni, scena, io)` dopo gli incontri | sballo |
| 15 | `impostazioni.js` | «Effetti visivi: Pieni / Leggeri» | sballo |
| 16 | `imprese.js` | `vivo.manda('ronzio', …)` in Ronda, Ascolto e Leggero al posto delle note | audio |
| 17 | `sballo-scena.js` | fischio e sbuffo registrati (`fumo`), con la nota di prima se l'audio manca | audio |
| 18 | `regia-montagna.js` | nota del vassoio solo se nessuno ha già suonato | audio, aereo |
| 19 | `in-giro.js` | chi ruba un'auto a piedi non si ritrova gli sci ai piedi | furto-auto |
| 20 | `persone.js` | `Prossimo.presenza(this, p, h)` in `gesto`: le voci che girano, anche nei rifugi | prossimita |
| 21 | `carabinieri.js` | `PATTUGLIE.add(…)`: chi ti vuole bene sa dove sono i carabinieri | prossimita |

## Corretto qui, da riportare nei rami
| File | Che cosa succedeva | Ora |
|---|---|---|
| `scena.js`, `palco.js` | nel fermo i personaggi erano sfocati: il fuoco seguiva la camera di sci | a fuoco chi parla |
| `oste.js` | l'oste compariva a torso nudo prima del vestito | nasce già vestito |
| `segnali.js` | le monete galleggiavano davanti ai visi nei dialoghi e nel fermo | spariscono mentre si parla (24, poi 0, poi di nuovo) |
| `guida-auto.js` | dove il terreno sta più di 2,5 m sotto la strada (14 punti su 11748) si finiva sotto l'asfalto e non si poteva rubare l'auto | conta da che altezza si arriva; sotto si passa ancora |
| `a-piedi.js` | sull'asfalto i piedi affondavano di 34 cm come nella neve fresca | non affondano |
| `sull-acqua.js` | `guida-auto` cadeva: il lago chiedeva `paesaggio` che lì non c'è | controllo in più |

Proposte lette nei diari e **non** messe: `tavola.js` (bivio, mai provata), numero civico in `facciate.js`, colore lista in `scultura.js:98`, `atleta.js:394`, i nomi degli incontri nella memoria (terzo argomento di `collega`), oscillazione della mira col gelo.

## Prove
- Prove Node online (giro 52459725353, dopo gli agganci): 33 passate su 38. `in-giro` e `sfide` vogliono il browser, `parlato` e `colonna` vogliono ffmpeg, che su quel computer non c'è (`parlato` passa sul PC).
- `gesti-vivi` non passa per una soglia: «velocità delle mani appena prima degli accenti» 1,08 contro 1,15. Viene dalla trama, che ha tolto il limite di 7 secondi alle battute (`comparse.js`, `durata`): le frasi ora sono più lunghe e la media cambia. I colpi restano sugli accenti (30 ms). A gesti: rivedere la soglia con le durate nuove.
- `protetti-urti` passa con gli agganci accesi.

## Partita di prova e dieci minuti di seguito
Giro Mac 52490503988 su 659dab22, con dentro anche dicerie, meteo, suono vivo e rifugi: 9 tappe su 9 riuscite (discesa, caduta, rifugio, dialogo, furto, arresto, acqua, ripartenza, dieci minuti), 0 errori in pagina, 0 foto nere.

Dieci minuti (10,3 simulati) nella stessa pagina: 5 discese, 5 discese con caduta, 5 seggiovie, 5 passeggiate in paese.
- Non si rompe niente: nessun errore, nessun numero rotto, grafica mai persa.
- Memoria JS fra 3,0 e 4,5 GB, sale e scende: 3,3 all'inizio, 4,3 alla fine (in paese).
- **Le forme in memoria crescono**: da 3357 a 4887. In paese, a parità di posto, 3977, 4296, 4466, 4665, 4887. Anche le immagini, da 468 a 585. I programmi si fermano a 440. Resta da capire se lo fa anche main.

Fermo a piedi in paese: asfalto sotto i piedi, non più dentro.

## Che cosa si pesta i piedi e che cosa non diverte
- **Fermo dopo il furto**: gli agenti dicono «Qui niente. Tutto a posto» e poi arrestano; frasi ripetute due volte; 60-80 secondi con poco da fare. Il controllo semplice (25 s) invece torna.
- **Partenza**: la radio di Toni, il contatore della gara e «Via!» insieme; ci si trova in gara solo passando sotto l'arco.
- Chi scia passa molto vicino alla telecamera e la copre.
- Furto: il fumetto finisce dietro il casco; per un attimo, arrivando, la telecamera guarda solo il muro.
- Lago: si attraversano le corde della recinzione; 16-20 s sul ghiaccio prima di cadere.
- Rifugio: servito e mangiato in circa 10 s.
- Il pulsante «Parla · Q» ha uno stile diverso dagli altri.

## Non verificato
Audio mai ascoltato da una persona; telefono; sballo, aereo, bivio, armi vicino ai bambini e voci che girano mai giocati apposta; una prova Node (`dicerie`) è fallita una volta e poi passata, causa non cercata.
