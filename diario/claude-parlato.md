# Claude · parlato, bocca e denti

## Che cosa muove la bocca oggi (prima di questo tema)
| Chi | Dove | Che cosa la muove | Fin dove si vede |
|---|---|---|---|
| Chi parla nei dialoghi e nelle missioni | `attori.js` `faccia()` | una lettera per volta (`BOCCHE`) presa dalla fase della frase, moltiplicata per la forza del suono: la lettera non cade dove la si sente | i 3 più vicini (4 nei dialoghi), sotto 110 m |
| Gente alla festa e ai rifugi | `persone.js` | solo apertura, osso Mandibola | finché c'è il corpo intero |
| Oste | `oste.js` | solo apertura | al banco |
| Sciatori in pista, maestri | `corpi-pista.js` | solo apertura, o un'onda se non c'è voce | corpo intero |
| Pattuglia | `gesti-pattuglia.js` | solo apertura | corpo intero |
| Bomba | `viso-mio.js` | mangia, beve, sorride. Quando parla è fermo e coperto dallo scaldacollo; non ha ancora una voce incisa | sempre |

## Com'è fatto adesso
- `strumenti/allinea-parlato.mjs` + `.py`: dai testi e dalle 4890 registrazioni impara da solo come suona ogni lettera (nessun modello scaricato) e scrive `src/visemi-dati.js` (275 KB, 151 compressi, si carica alla prima voce). I confini vanno poi sul salto vero dell'onda. Dopo ogni nuova incisione: `node strumenti/allinea-parlato.mjs --nuove` rifà solo i pacchetti cambiati (40 battute in 44 secondi, stesso risultato del giro intero); se cambia tutto il cast si lancia senza `--nuove`, così reimpara dalle voci nuove. `--controlla` dice che cosa è rimasto indietro. Legge `public/voci/*.ogg`, `src/battute-incise.json` e `prove/testi-voce.json`: i testi di ogni pacchetto vanno nell'ordine dei tagli.
- `src/visemi.js`: suoni → mascella, labbra, lingua. I vicini si mescolano; p, b, m, f, v arrivano sempre in fondo.
- `src/labbra-voce.js`: stessa interfaccia di prima (`labbra(detto).apertura`), più `forma` e `forza`. Tiene conto di cadenza, accento, velocità della sorgente e ritardo delle cuffie. Festa, oste, pista e pattuglia ne guadagnano senza cambiare niente.
- `src/bocca-parla.js`: `BoccaParla` (labbra che si chiudono a mandibola aperta, denti sul labbro, lingua vera, ombra e saliva, sopracciglia, ciglia e cenni sugli accenti) e `BombaParla`.

## Agganci chiesti
Tutti in `strumenti/agganci-parlato.mjs`; si mettono con `node strumenti/agganci-parlato.mjs --scrivi <file> <file>`, solo i propri. La prova in partita li mette da sola se mancano.

| File | Proprietario | Che cosa si aggiunge | Senza |
|---|---|---|---|
| `src/attori.js` | **gesti (S)**, sul suo ramo (deciso dalla regia) | import di `BoccaParla`; `this.vuole` (il viso prima della voce); `this.bocca` montata dopo `daiVolto`; i cenni sommati alla testa; `this.bocca.passo(...)` in fondo a `faccia()` | **nel gioco non si vede niente della bocca nuova**: resta la lettera per lettera |
| `src/incisioni.js` | **audio (H)**, sul suo ramo (deciso dalla regia) | `crea()` restituisce il taglio con `orologio` | dopo la cadenza i tempi preparati non si trovano: si stima dal testo |
| `src/palco.js` | **parlato (deciso dalla regia), già scritto** | `BombaParla` a ogni quadro, e i cenni di Bomba in `inPiedi()`; più `fermi()`, che rende solida la piadineria di Loris quando c'è `storia.presenze` | Bomba parla a bocca ferma |
| `src/regia.js` | **audio (H)**; ci lavora anche schermo (I) | `detto:C?.detto ?? riga` | la voce di Bomba, quando ci sarà, non guida la sua bocca |
| `prove/voci.mjs` | **audio (H)** | sei controlli che volevano la bocca spalancata appena c'è suono | la prova fallisce |

Provati, senza scriverli, sulle versioni di main, audio, trama e gesti: si attaccano tutti. Festa, oste, pista e pattuglia non chiedono agganci: guadagnano già dal nuovo `apertura`.
- A audio: Bomba non ha una voce incisa. Finché manca, la bocca segue il testo.

- A audio: quando incidi voci nuove rilancia lo strumento qui sopra nello stesso commit. Un pacchetto senza tempi non si rompe: la bocca ripiega sulla stima dal testo.
- A gesti: `accenti(detto)` di `labbra-voce.js` dà ora, fine e vocali forti della battuta coi loro tempi.
- A Codex viso (`codex/mondo-mac-viso-c`): provato in Node con le tue teste, le prove dei denti passano. Unendo i due rami però chi parla avrebbe due lingue, la tua ferma dentro i denti e la mia che si muove: la tua può restare per chi mangia e beve, ma va tolta da chi ha `BoccaParla`. Da decidere insieme.

## Misure (Node, `node prove/parlato.mjs`)
```
ok 4890 tagli, tutti coi loro suoni; 275 KB
   com'è incisa: 117 frasi · chiusure sul buco della voce 87, scarto mediano -18 ms, assoluto 38 ms, 90% entro 98 ms · insieme della frase 20 ms
   cadenza lenta 0,91: 117 frasi · chiusure sul buco della voce 96, scarto mediano -15 ms, assoluto 35 ms, 90% entro 108 ms · insieme della frase 25 ms
   cadenza svelta 1,09: 117 frasi · chiusure sul buco della voce 91, scarto mediano -18 ms, assoluto 38 ms, 90% entro 95 ms · insieme della frase 15 ms
   con accento: 117 frasi · chiusure sul buco della voce 90, scarto mediano -15 ms, assoluto 35 ms, 90% entro 100 ms · insieme della frase 20 ms
   al rallentatore 0,5: 117 frasi · chiusure sul buco della voce 85, scarto mediano -43 ms, assoluto 60 ms, 90% entro 115 ms · insieme della frase 30 ms
ok La bocca segue la voce incisa, allungata, accentata e rallentata
ok Numeri composti, arresto, fine frase chiusa e battute senza registrazione
   labbra chiuse su p, b, m almeno in un quadro: 30 quadri 100.00% · 60 quadri 100.00% · 120 quadri 100.00% · caso peggiore 0.96
ok 17557 chiusure guardate; la mandibola non salta mai più di 0.44 gradi in 1/120 di secondo
   toni: denti oltre la pelle 0.0 mm · lingua oltre la pelle 0.0 mm · lingua oltre i denti 0.0 mm · spiragli sulla p 0
   greta: denti oltre la pelle 0.0 mm · lingua oltre la pelle 0.0 mm · lingua oltre i denti 0.0 mm · spiragli sulla p 0
   milo: denti oltre la pelle 0.0 mm · lingua oltre la pelle 0.0 mm · lingua oltre i denti 0.0 mm · spiragli sulla p 0
   bomba: denti oltre la pelle 0.0 mm · lingua oltre la pelle 0.0 mm · lingua oltre i denti 0.0 mm · spiragli sulla p 0
ok Denti e lingua dentro la bocca per ogni suono, con sorriso e rabbia
   scarto massimo fra 30, 60 e 120 quadri 0.16 mm · velocità massima delle labbra 30: 199 mm/s · 60: 209 mm/s · 120: 225 mm/s
ok Stesso moto a 30, 60 e 120 quadri, anche con la frase interrotta
```

La misura di denti e lingua ignora fino a tre punti isolati di mezzo millimetro per vista (di tre quarti, sul filo del contorno, ne resta qualcuno).
La prova `prove/offline.mjs` è stata lanciata per sbaglio sul PC: apre un browser, è uscita subito in errore e non ha cambiato niente. `offline` e `voci-offline` restano da fare sui Mac.

## Limiti
- Bomba senza voce incisa: tempi stimati dal testo.
- La gente alla festa e in pista ha solo la mandibola: niente labbra tonde né chiusura separata.

## Giro Mac 52407944257 (confronto, 28/12) e correzioni
Agganci attivi nel «dopo», nessuna foto nera nei fogli guardati, labbra che si toccano sulla p per tutti e sette. Il giro risulta fallito per due controlli su Bomba.
- **Tre quarti:** la parete interna della bocca era grigia e il fondo nero. Era fatta con la pelle del viso e rifletteva il cielo. Ora ha un materiale suo, color guancia e in ombra.
- **Vocali troppo chiuse:** mandibola da 0,60 a 0,74 di quella di `volti.js`; il labbro di sotto scende meno, quello di sopra scopre un po' di più.
- **Bomba, «poi torna com'era»:** difetto vero, lo scaldacollo restava giù se nessun altro muoveva il viso. Corretto.
- **Bomba, «stesso moto a 30, 60 e 120»:** la prova partiva ogni volta da una bocca diversa. Ora aspetta che si chiuda.
- **Aperto:** nelle prime tre colonne di Bomba manca la lente a specchio della maschera, nelle altre c'è. Causa non trovata: si riguarda al prossimo giro.
- Samuel (`p2`) ha la mentoniera davanti alla bocca: al suo posto c'è Nives (`p4`), solo dal prossimo giro.

## Pause e battute non incise
- La vocale prima di un punto si prendeva anche il silenzio: bocca aperta per mezzo secondo. Ora la pausa si cerca nell'onda: 1966 pause in 1715 frasi su 4251.
- `src/accenti-parole.js`: dove cade l'accento quando non è sulla penultima (tàvola, scìvola, piadinerìa). Vale per bocca e gesti.
- `stima` usa le durate misurate nelle voci del gioco. Scarto dai tempi veri: mediano da 47 a 35 ms, 90% entro 109 invece di 128 (misurato sulle stesse frasi da cui vengono le durate). Se il testo resta sullo schermo più della voce, la bocca finisce e si chiude.
- `node prove/parlato-nuove.mjs <elenco>`: le 447 battute della trama, 1973 chiusure su 1973. Non serve preparare un file di tempi: si calcolano dal testo nel gioco.

## Stato e prossimo passo (29/12)
- **Agganci:** `palco.js` è su questo ramo (la trama è d'accordo e non lo tocca), `attori.js` su gesti `2569c151`, `incisioni.js`, `regia.js` e `prove/voci.mjs` su audio `6777bd13`. Uniti in una copia temporanea con questo ramo: nessun conflitto, `voci`, `volti-vicini` e `parlato` (suono, chiuse, scatti) passano. Anche la trama si unisce senza conflitti. Da soli i rami di gesti e audio non hanno tutti i pezzi: vanno uniti insieme.
- Guardati anche i fogli a 3 metri e il movimento di Sepp, Greta, Bomba e Milo: il buco nero di tre quarti si vede in quasi tutti i quadri a bocca aperta. A 3 metri la bocca si legge poco, tranne le vocali larghe.
- La lente di Bomba compare una volta sola, durante le prime foto, e poi resta: sembra un caricamento della prova, non verificato.
- **Prossimo passo:** guardare la prova sul PC (Toni e Bomba) e il giro 52417023621 con le correzioni; nessun altro giro finché non lo dice Fabio. Controllare prima di tutto l'interno della bocca di tre quarti, l'apertura delle vocali di Greta e lo scaldacollo di Bomba che torna su.

## Giro Mac 52417023621 (solo «dopo», su f25bd9ca)
Nessuna foto nera, agganci attivi, 43 controlli passati e 3 no (moto a 30/60/120 di Milo, Sepp e Bomba).
- **Meglio:** di tre quarti la guancia interna è rosa e non più grigia, le vocali si aprono di più, lo scaldacollo di Bomba torna su.
- **Difetto serio, Bomba senza testa:** la testa con la bocca si montava alla prima battuta e non si disegnava finché i programmi non erano pronti. Ora `palco.js` la monta mentre il gioco si carica (`BombaParla.prepara`). **Non ancora visto in partita.**
- **Resta un buco nero** fra i denti e la guancia di tre quarti: il fondo ora ha un minimo di rosso scuro, da vedere. Le arcate strette sono di Codex (`arcate.js`).
- Moto a 30/60/120: la prova partiva da bocche diverse; ora le chiude prima di ogni misura. In Node lo scarto è 0,17 mm. Da confermare.
- Greta si apre ancora poco: nella sua battuta la «a» sta fra due consonanti che chiudono.
- Alcuni cappelli e la maschera mancano nelle prime foto di ogni browser: la prova ora aspetta di più.

## Prova sul PC e battute nuove (29/12, notte)
- **Bomba ha la testa dalla prima battuta:** otto fotogrammi di fila dal primo, senza scaldare niente, da vicino e a un metro: testa e lente ci sono sempre, montate prima di parlare. Nei primi due si vede un filo bianco sul bordo dello scaldacollo che scende. `palco.js` si può unire insieme a `bocca-parla.js`.
- **Buco nero di tre quarti:** ora è rosso scuro in Toni, Greta e Bomba. In Bomba restava nero perché i suoi denti hanno un'ombra a parte: aggiunto `fondo()` in `bocca-parla.js`. Il vuoto fra denti e guancia c'è ancora (arcate strette, `arcate.js`).
- **Greta:** la foto della «a» era presa mentre le labbra si chiudevano già per la «m»; spostato l'istante (nuova foto non fatta). Nessuna vocale a, e, o di almeno 60 ms resta chiusa in tutte le voci di questo ramo. L'apertura resta piccola.
- **30/60/120:** lo scarto è solo all'attacco della frase: a 30 quadri la bocca parte fino a 33 ms dopo e si riallinea in circa un decimo di secondo. Per chi ha la voce la prova ora lo misura a parte; per Bomba, che attacca a 0,35 s, il controllo segna ancora 0,065 contro 0,06.
- **447 battute di `b9f78275`:** in una copia col ramo audio, `allinea-parlato.mjs --nuove` ne allinea 447 su 447 in 51 pacchetti, in circa 2 minuti; i 352 pacchetti di prima non cambiano. Contro l'onda, su 219 battute nuove: scarto mediano 38 ms, 90% entro 103 (le vecchie: 38 e 98). `parlato` suono, chiuse, scatti e `voci` passano. A cadenza 0,91, sulle sole battute nuove, la mediana è 40 ms su 37 chiusure e il limite è sotto 40: al pelo, non passa.
- **A regia:** dopo aver unito audio e parlato va rilanciato `node strumenti/allinea-parlato.mjs --nuove`; senza, le battute nuove hanno la bocca coi tempi stimati. I due file già pronti sono in `parlato-storia26` nella cartella condivisa.

## Volti vivi (ramo `claude/spigolo-volti-vivi`)
- `src/volto-vivo.js` (solo numeri): l'umore del copione è un traguardo. Prima gli occhi, poi le sopracciglia, poi la bocca, e la faccia cambia ancora dentro la battuta secondo le parole. Chi ascolta reagisce dopo due o tre decimi, a modo suo (carattere per persona: caldo, duro, timido, ironico). Gli occhi saltano fra un occhio e l'altro, scappano quando si cercano le parole, tornano. Respiro, freddo e fatica.
- `src/bocca-parla.js`: tre muscoli in più (mezzo sorriso da un lato solo, occhi socchiusi, sopracciglia alte al centro), naso guance e orecchie che arrossano. Riconosce la bocca nuova di Codex (`codex/mondo-canini`): usa la loro lingua, non monta la mia, e la loro mucosa segue le mie labbra. Senza Codex resta tutto come prima.
- `src/inquadrature.js` (la camera dei dialoghi, prima dentro `regia.js`): si apre vedendo chi c'è, poi campo e controcampo sempre dalla stessa parte, più vicino quando la battuta pesa, taglio su chi ascolta alla fine di una frase. Se un muro, una palina o una persona copre, si sposta. Un piano scritto nel copione (`p:`) comanda sempre.
- `src/alito.js`: vapore dalla bocca sul respiro e sulle parole. Ha nuvolette sue (una sola chiamata di disegno, solo quando qualcuno respira): quelle degli spruzzi svaniscono vicino all'obiettivo e da lì il fiato non si vedeva.
- La camera sceglie il posto al taglio: scarta muri e pali, poi facce coperte, poi schiene che rubano il quadro.
- Errore trovato in partita: `Tuo` vuole un umore con tutti e quattro i numeri; con `{}` il corpo di Bomba diventava NaN e lo schermo nero. Ora passa da `umoreDi()`, e `prove/volto-vivo.mjs` lo controlla.
- Bomba: scaldacollo giù per tutto il dialogo, ascolta e reagisce, e si muove coi gesti di `Tuo` (aggancio chiesto da gesti in `palco.js`: fatto, con `voceTua`).
- Prove: `node prove/volto-vivo.mjs` · `node prove/volti-studio.mjs cartella` (facce senza browser) · `prove/spigolo-volti-vivi.mjs prima|dopo` (in partita).

**A gesti (`attori.js`):** ho riscritto `faccia()`, lo scarto degli occhi (`G2.sguardo` → quello del volto, `occhiVia` resta tuo) e chi si guarda quando parla un altro. Corpo, mani e testa non toccati. Nell'unione parlato + gesti, già prima di questo pezzo, la tua prova 3 dà 1,08 invece di 1,20 sulla velocità delle mani prima degli accenti (l'errore sui colpi scende da 39 a 30 ms): gli accenti ora vengono dalla voce e non dal testo, la soglia va rivista.
**A chi tiene `prove/sguardo-gente.mjs`:** fallisce (3435 triangoli contro 2184) anche su `3402899a`, senza questo lavoro.
**A Codex (`volti.js`, `bordo-labbra.js`, `commissure.js`):** niente da cambiare. Unione di prova senza conflitti; labbra tonde e guance chiuse arrivano da voi.
**A chi tiene `src/una-copia.js`:** quando la scheda si perde, `bufferData` segna `buffer: null` e `togli()` si ferma con «Invalid value used as weak map key» (visto sul Mac, giro 52488253135). Proposta in `salita`: `if (!u?.buffer) return` subito dopo il controllo su `SALITA`. La perdita della scheda viene prima: l'errore è solo la conseguenza.

**Consegna volti vivi.** Visto sul Mac, giro 52496012403 sul codice `4a01788c` (main compreso): facce che ascoltano, freddo, fiato corto, vapore a ultra e ad alta, 14 inquadrature con 4 tagli su chi ascolta, nessun quadro nero. Tempo di persone e camera nel dialogo: da 0,9 a 1,1–1,4 ms a fotogramma. Limiti: l'ultimo taglio su Bomba è di tre quarti da dietro; bocca di Codex vista insieme alla mia solo nello studio, non in partita; labbra da vicino mentre parlano non rifotografate in partita; il Mac ha perso la scheda video in un giro su sei dopo la correzione di Bomba; dialogo finale non ancora girato sul PC.

## Portato su main (29/12) e pagina di prova
Parlato, volti vivi, camera e facce della gente sono su main con `b4cd298e`.

**Pagina di prova.** `node prove/dialogo-studio.mjs <cartella> [tagli,bocche,film,gente]`: dialogo vero (attori, Bomba, volti, gesti, camera, vapore) su neve piana, senza il gioco. Sul Mac: `giro-mac.sh facce-gente dopo`.

**Camera (visto nello studio, 3 dialoghi, 51 tagli).** Al taglio contano viso e petto: chi si guarda non è mai di spalle. L'ultimo taglio su Bomba passa da petto 0,51 (quasi di profilo, zaino in vista) a 0,78. `prove/inquadrature.mjs` di main guidava la camera vecchia: ora prova ogni taglio di tutte le scene vere, 798 tagli, nessun viso coperto; senza dare gli attori alla camera ne trova 107, quindi sa ancora fallire.

**Facce della gente comune (visto nello studio a 3 m e a 1 m, 9 persone).** `src/facce-gente.js`:
```js
import { faccia } from './facce-gente.js'
faccia(c.T, 'diffida', k)                    // sopra la posa, dopo l'azione: 'stima' | 'diffida' | 'paura' | 'allegria', k da 0 a 1 (salire e scendere piano lo fa chi chiama)
faccia(c.T, 'paura', k, { parla: true })     // la bocca resta alla voce
faccia(VISO, 'stima', k)                     // anche su un oggetto { bocca, sorriso, occhi, stupore, broncio }
```
Muove solo il viso: spalle, busto e mani restano a chi chiama (`umori.js` di prossimità). In `persone-ossa.js` le sopracciglia ora si inclinano: broncio da solo = giù in mezzo; broncio e stupore insieme = su in mezzo (paura). Su donne e bambini il broncio vale una volta e mezza. Vale per tutti quelli che già usano `B.broncio`.
**A prossimità:** in `umore()` si possono togliere le righe `piu(T, B.sorriso…/B.broncio…/B.stupore…)` e chiamare `faccia(T, che, k, { parla })`; i nomi sono gli stessi. Con `B.broncio` a 1,7 su una donna non cambia niente: il tetto resta 1,7.

**Denti col sole in faccia.** Lo smalto degli attori si bruciava (bianco): ora la luce in bocca ha un tetto.

## Facce della gente rifatte (29/12)
Fabio ha visto le prime (su main con `b4cd298e`): i sorrisi fanno paura. Causa: si muovevano solo gli angoli della bocca. Ora, nel ramo `claude/spigolo-facce-gente`:
- `src/muscoli-viso.js`: zigomi, guance, palpebre di sotto, labbra, fronte; una tabella sola per shader e prove. La forma di `faccia()` non cambia.
- bambini con occhi più grandi, naso corto e mento piccolo (`deforma` in `persone-corpo.js`).
- bocca di Codex (già su main): angoli in ombra, lingua più stretta e scura (`bocca-parla.js`).
- `prove/visi-disegno.mjs`: disegna i visi senza browser. `prove/facce-gente.mjs` passa.
**Visto nello studio del Mac (giro 52520467135), non in partita:** stima, diffidenza e paura sono naturali a 1 metro. L'allegria aveva la bocca come un buco scuro: ora mandibola quasi chiusa (0,14), denti di sopra in vista e più chiari.
- Bocca di Codex a 20 e 50 cm: Greta, Toni, Milo e Sepp bene. Bomba: la lingua non tocca più l'angolo delle labbra, resta grande nei suoni aperti.
- `identita-voci` e `voci-fuori` fallivano su main perché chiedevano una bocca esattamente lineare: ora segue la cadenza della voce, con uno scarto massimo dello 0,5% della frase. Corretta la prova, non il codice.
- `persone.mjs` vuole il gioco servito in locale: senza, non parte. `gesti-vivi.mjs` non passa per la velocità delle mani prima degli accenti: falliva già prima, è della chat dei gesti.
- Limite noto: angolo della bocca dei bambini un po' a uncino da vicino.
- **Errore mio, su main da `c64ddec6` e corretto dopo:** i muscoli del viso scrivevano nelle caselle 218-219 della riga delle ossa, già usate dalle molle di `orli.js` (216-219). Con la stoffa in movimento il sorriso si cancellava. Ora la riga ha due caselle in più, 222-223, solo del viso (`VISO` in `muscoli-viso.js`). `prove/facce-gente.mjs` lo controlla: col vecchio posto 0 quadri su 30, ora 30 su 30.
- Bocca della gente: denti con colore vero (nella foto erano già in ombra), lingua e guance interne scure e calde (prima riflettevano il cielo ed erano viola), denti arretrati di 2,5 mm perché bucavano il labbro.
- Foto finali: giro Mac 52535003092, studio. Non ancora visto in partita.

## 30 dicembre, Krampus: luce della scena e foglio per il voto
Tolte dal pelo le due luci proprie; corna di Vigil e Burga fuori dal crine, barba di Vigil dal mento, pelo fin sotto la maschera. Prova nuova: `krampus-corpo.mjs <cartella> <chi> voto|buio` con la luce del gioco; a luci spente zero (giro 52641864226). Visto nello studio, non in partita.

Pelo della tuta rifatto (c79e8340): immagine nuova a ciuffetti, radici distribuite uguali, niente chiazze nude. Camera dei dialoghi da vicino: ramo claude/spigolo-inquadrature, ddfe3990, prova `inquadrature-vicini`. Studio e numeri, non partita.

Poi 686f87c2: il pelo della tuta si piega attorno alla mandibola di ogni maschera (prima attraversava la bocca di Vigil e Perchta e copriva il mento di Zottel). Costo non rimisurato.

Tetti di triangoli della regia (4c3682b4): maschere sfoltite nei file, sagoma sola da 8 m, corpo di sole facce da 25 e da 60 m, ombra sempre leggera. Foto secche di passaggi e bocche su cinque maschere, studio e non partita. ms non misurati.

File dei Krampus da 28,4 a 11,6 MB: immagini AVIF alla stessa risoluzione, forme strette (strumenti/krampus/stringi.*, src/krampus-forme.js). Si nasce con la maschera leggera, piena() porta quella da vicino, leggera() la lascia. Prima e dopo a 1,5 m su Vigil, Perchta e Murl: nello studio non si distinguono (qualche ciocca della barba di Vigil a parte). Non visto in partita.

Maschera per il telefono (38f76a63): piena(prepara, true), 0,18 MB, 3,3 MB in tutto. Vigil, Vroni e Nandl a 1,5 m nello studio: si perde solo un poco di vena fine. Non vista su un telefono vero. Il peso da 28,4 a 11,6 MB è votato dalla regia 8,5.
## Visi e capelli della gente (29/12, ramo `claude/spigolo-visi`, in lavorazione)
**Perché sembravano rasati.** Sciatore, montanaro, piumino, nonna e bambini nel gioco portano il berretto, che schiaccia i capelli apposta; la pagina di prova non disegnava il berretto. Il foglio nuovo (`prove/spigolo-visi.mjs`) mostra le teste scoperte e, a parte, col berretto vero.
- `src/visi.js`: tratti scolpiti sopra le due teste di partenza; otto donne con nome (`DONNE`), nonne, bambini. Ci passano anche ossa, ciglia e capelli.
- `src/pelle-viso.js`: palpebre, sopracciglia, narici, lentiggini, trucco, rughe, pieghe delle orecchie. I bambini non hanno trucco. Casella 60 delle tinte: lentiggini, trucco, rosso delle labbra, età.
- `src/capelli.js`: `gonfia()` dà volume mentre si cuce, solo a testa scoperta; attaccatura più bassa e irregolare; coda, trecce e chignon con uno strato largo sotto e il bordo più fitto. `src/chiome.js`: un capello che piega oltre 35 gradi si distende.
- `src/volti.js`: denti separati uno a uno, colletto caldo, bordo chiaro; lingua con papille e solco.
- `prove/visi-sagome.mjs`: disegna visi e chiome senza browser, in pochi secondi. Non mostra la pelle dipinta dalla scheda grafica.
- `capelli-vicini` e `ciocche-dialoghi` falliscono già su main `e419c40e`, agli stessi punti.
- **Unito `claude/spigolo-figure` (`c99baa86`)**: questo ramo entra su main solo dopo quello. In `deforma()` il viso di chi ha i tratti lo fa `visi.js` (campo `forma.tratti`); `forma.viso` resta il numero dei corpi (quanto il viso è di donna, 0,35 per le bambine). `testaModello()` serve anche ad attaccatura e capelli dipinti. Il volume dei capelli lo dà `gonfia()`, al posto di `chiomaPiena()`.
- `figure-cappelli`, `figure-misure` (600 minori senza forme da adulto), `figure-giunture`, `figure-lontane`, `facce-gente`, `chioma-lunga`, `volto-vivo`, `protetti-urti` passano. `capelli-berretti` falliva (9 invece di 7) anche su `c99baa86` da solo: ora anche la testa porta il segno `lana`, per schiacciare l'orecchio, e la prova la contava fra i capelli. Corretta la prova.

## Fabio: i personaggi non sono tripla A, principali e gente (29/12). Proposta, aspetta il suo sì
**Limite trovato:** principali e gente nascono da due sole teste da uomo Rocketbox (circa 10.000 triangoli) con foto di pelle da 1024 punti che contiene anche occhi, denti e collo. Scolpirle ancora non basta.
**Da scaricare (niente è stato scaricato):**
- Google GNM Head 4.0, `gnm_head.npz`, 53,8 MB, huggingface.co/google/gnm-v4, Apache 2.0; i due campionatori in github.com/google/GNM (`identity_decoder_model.npz` 1,2 MB, `expression_decoder_model.npz` 1,5 MB). Forme da scansioni di persone, occhi, denti, gengive e lingua veri. Senza foto di pelle.
- Pelli dei Microsoft Rocketbox, github.com/microsoft/Microsoft-Rocketbox, MIT (la licenza che usiamo già): 2048 punti, colore, rilievo e rughe, circa 38 MB a persona.
**Scartati:** MetaHuman (vuole Unreal, licenza ufficiale non leggibile da qui), scansioni Ten24 (non commerciali), Digital Reality Lab e Human Scan Repository (i file non si possono ridistribuire, e in un gioco nel browser si scaricano).

## Teste nuove: la prova su due persone (29/12, sì di Fabio ai download)
Scaricati GNM Head 4.0 (impronta uguale a quella pubblicata), i due campionatori e due pelli Rocketbox (f001, m002). Strumenti e ordine in `strumenti/volti-nuovi/LEGGIMI.md`.
- La testa Google combacia con quella Rocketbox (mediana 0,4 mm, 99 su 100 entro 2,3 mm) e usa lo stesso disegno della pelle: ogni pelle Rocketbox ci va sopra senza lavoro a mano.
- Lineamenti a millimetri (`tratti.py`: mandibola, naso, occhi, labbra, collo) ricavati dalle scansioni; capelli a strisce di ciocche che crescono dalla cute.
- Triangoli da vicino: ragazza circa 73.000, uomo circa 63.000. Vanno fatte le versioni leggere per chi è lontano.
**Visto solo in Blender.** La pagina con la luce del gioco (`prove/volto-nuovo.mjs`) è in coda sul PC; al primo tentativo si è fermata a 3 minuti senza foto. Non fatti: espressioni, parlato, ossa, costo in ms.
- **Da fare, da trama:** il fiato di notte è una macchia bianca su bocca e naso (`otto-proposta`, `otto-rosa`): col cielo nuovo `SCURO` resta a 1. Si corregge in `src/alito.js`. I seduti sospesi (`parlato-con-trama.patch`) li porta trama.
- **Confine coi gesti:** io testa, collo, pelle del viso e capelli; loro giacche e pieghe; corpi e spalle a figure. Proposto di tenere il taglio del collo di oggi.
- **Fabio dice sì alla strada (29/12).** Prime foto **viste nello studio** (luce del gioco, scheda del PC): le due teste stanno sul corpo del gioco e nella giacca senza toccare i vestiti. Da correggere: capelli troppo pieni e gialli, luce che passa sotto la mascella, bianco degli occhi, petto di lei di un altro colore.
- Undici mosse del viso dal modello Google (`mosse.py`): apri, sorriso, riso, stretta, tonda, stupore, ira, triste, sigilla, denti, chiudi. I denti di sopra restano fermi. In coda le foto.

**Teste nuove, dodici personaggi principali.** `src/testa-nuova.js`, file in `public/gente/teste/` (16 MB), ricette in `strumenti/volti-nuovi/`.
- Visti nello studio interi: solo Thea ed Egon (prima versione). Gli altri dieci visti solo in Blender. Niente ancora visto in partita.
- Costo in studio, una misura: a 1 m 15,5 ms la testa nuova, 65,4 la vecchia; a 4 m 17,9 contro 30,2. Da rifare: numeri ballerini.
- Corretti ma non ancora rivisti in foto: bordi dei peli, sopracciglia piu' leggere, capelli lunghi sopra la giacca (`appoggia`: punti dentro da 287 a 6), tinta di Thea, fiato di notte (`src/alito.js`).
- La prova `testa-attore` passava l'umore come parola: le facce restavano serie. Corretta; le espressioni sui personaggi interi vanno riguardate.
- In coda: foto di tutti e dodici e costo, poi espressioni di Thea, Toni e Cardamone. Poi: partita, gente comune (servono altre pelli, chiedere a Fabio), nonni e bambini, foglio per il voto.

**Otto donne per la gente comune** (chiara, nora, marta, amina, giulia, elena, sofia, irene): ricette in `strumenti/volti-nuovi/`, pelli chiara con lentiggini, olivastra e scura ricavate dalla stessa foto con `pelli.py`, nessun download nuovo. Viste solo in Blender, non ancora agganciate al gioco. Prova in partita dei dodici personaggi: `prove/spigolo-visi.mjs`, giro Mac 52558804936 in corso.

## 29 dicembre, sera: i dodici visti in partita, e le correzioni

Visto in partita (giro Mac 52558804936): ognuno ha la sua faccia, Thea, Greta e Ilse sono donne. Disegno mediano 102 ms contro 121 di prima, 0 errori. Non era finito, e la causa era sempre nelle teste nuove:

- pelle scura e grigia: mancava la luce che rimbalza dalla neve (la gente ce l'ha in `persone-corpo.js`);
- il collo bucava la giacca di Ilse e Milo: ora la pelle coperta rientra sotto la stoffa;
- capelli della nuca aperti ad ala: `appoggia` spingeva fuori anche quelli corti;
- trattini sulla fronte sotto il cappello: le ciocche che spuntano meno di un dito ora stanno tutte sotto;
- barba di due giorni a trattini: peli più sottili;
- la gioia sembrava disgusto: la mossa del sorriso allargava la bocca senza alzare gli angoli (`sorridi`);
- palpebre rosa: `strumenti/volti-nuovi/palpebre.py`.

Le correzioni sono provate coi conti e il sorriso in Blender: **in partita vanno ancora viste**.

### Da fare quando mascherine e teste nuove stanno insieme (accordo col ramo `claude/spigolo-mascherine`)
- In `corpo-attore.js`, `testa()`, subito dopo `N.calza`: `calzaSciatore(this.a.s, N.maglie.find((m) => m.name === 'pelle'))` da `mascherine.js`. La mette chi arriva secondo su main.
- `N.calza` misura tutto quello che sta sulla testa: una mascherina sugli occhi non deve entrare in `punti`, se no il berretto si allarga per lei. Quella sul berretto invece deve allargarsi con lui (Volpe).
- Cambiate le teste della gente: `node strumenti/cuoci-pelle.mjs`, poi `node prove/mascherine-misure.mjs`.

### Dopo le foto in studio del 29 sera (12 personaggi, `testa-attore.mjs`)
Visto nello studio: pelle, sguardo e fronte sotto il cappello a posto. Corretto dopo, da rivedere: basette a ciuffi (circa 500 capelli nascevano nella zona della barba), ciocche corte troppo larghe, nero troppo nero (Loris, Cardamone), piega dei capelli di Greta dietro il collo, pelle di Milo che bucava la giacca sul petto.
Costo del solo disegno in studio, Thea: a 1 m 8,9 ms contro 42,7 di prima; a 4 m 1,3 contro 20,1 (una misura sola).
Unito main cac5a6c6: il petto è quello di main; i tratti del viso della gente restano quelli di `visi.js`.

### Fabio, 29 dicembre 18:13: «la barba quelli che ne hanno poco molto meglio e anche ciglia forse, capelli in qualcuno troppo grezzi»
Cambiato in `testa-nuova.js`, **ancora da vedere**: la barba di pochi giorni è disegnata pelo per pelo nella pelle, più 1300 peli veri sottili (0,3-0,5 mm) con la punta; ciglia più piene e con la riga scura dove nascono; sopracciglia e capelli corti a ciocche più fini e meno coprenti da lontano.

## 29 dicembre, 19:20: barbe corte viste in partita
Giro 52573181911 (codice b064dbd4, Ultra). **Visto in partita**: barba di pochi giorni di Rudi e Loris fatta di peli, ciglia che si vedono; disegno 93,4 ms sul Mac, 5,27 M triangoli. Il giro segna rosso: nella scena di notte la grafica si perde (`grafica persa`), poi al secondo tentativo ombra non valida ed errore in `una-copia.js:28`. Non so ancora se c'entrano le teste.
Corretto dopo, da rivedere: basette rade di Milo (700 ciocche di barba scambiate per soli baffi), tre o quattro ciuffi isolati sulla fronte sotto il berretto (Rudi, Kassian), tempie a macchie.
**Aperto**: sul PC la prima immagine di una persona resta ferma circa due minuti, coi visi e coi Krampus; `prove/testa-attore.mjs … compila` misura pezzo per pezzo.
Dal disco tolti 6 GB di mie copie vecchie.

## 29 dicembre, 20:10: lo scollo di Greta (segnalato da Fabio)
Fabio: «questa tipa atacco magletta da fixare per bene». Il maglione ha un girocollo normale: era la pelle della testa nuova che lo bucava, fino a 2,4 cm, a dentini. Ora la pelle segue il tubo vero del colletto e sta 6 mm sotto la stoffa. `prove/scollo-misure.mjs`: 0 punti fuori con maglione, giacca e piumino su Greta, Thea, Ilse, Sepp e Toni; col codice di prima ne trova 153 su 374. **Da vedere** in studio e in partita.
Visto in partita nel giro 52583791453 (3670cbab, riuscito): grigi non più viola, barba di Milo a posto. Corretti dopo: ciuffetti sotto il berretto di Rudi e Kassian.

## 29 dicembre, 20:45: unione di main e girocollo
Visto nello studio (`n8`): fronti di Rudi e Kassian pulite, colletti delle giacche a posto; Greta aveva ancora l'orlo seghettato e, in posa, un lembo di pelle dietro la spalla. Ora la pelle coperta prende i pesi della stoffa e il maglione ha un girocollo a coste (`colletto()` in `testa-nuova.js`). `scollo-misure.mjs` prova anche testa girata, spalle su e busto curvo: 0 punti fuori. **Girocollo da vedere.** Unito main (cd533d6f); la mascherina si adatta alla testa nuova (`calzaSciatore` in `corpo-attore.js`), da vedere.

## 29 dicembre, 21:10: «scollo di greta regolare deve essere»
La prima versione del girocollo non andava: ai lati la pelle passava sopra il bordo, e la prova non lo vedeva. Ora la pelle entra dentro l'anello (raggio e altezza lisciati, `anello()`), e `scollo-misure.mjs` controlla anche che nessun punto lo passi e che il bordo non faccia gradini (0,28 mm). Forma vista in Blender da quattro lati; **nel gioco ancora da vedere**.

## 29 dicembre, 22:00: «è il manichino del collo che devi mettere più in basso»
Fabio aveva ragione: dal mento alle spalle c'erano circa 12-13 cm invece di 8-9. Testa, collo e spalle delle teste nuove scendono di 3,2 cm (`GIU` in `testa-nuova.js`), col cappello (`testaGiu` in `sciatore.js`). Lo scollo del maglione scende 3,4 cm davanti e resta su dietro; i colletti delle giacche scendono di 2-3 cm, se no il mento li tocca (`scolla`). Tolta una piega alla gola: i punti sull'asse della testa prendevano l'altezza dell'orlo di dietro.
Prove: scollo-misure pulita per i dodici coi loro vestiti in quattro pose, tranne Luis chinato in avanti (mento nell'imbottitura, 4 cm, sotto la barba). Forma vista in Blender (`prove/forma-collo.mjs`), **nel gioco da vedere**.

## 29 dicembre, 22:45: le correzioni chieste dalla regia
- **Berretto che mancava nel primo quadro** (Loris, Fumagalli): `guardia.js` salta un pezzo finché la sua immagine non è sulla scheda, e il berretto arrivava dopo la testa. Ora la persona compare solo quando è completa (`compare()` in `attori.js`, al massimo 6 secondi).
- **Memoria**: contati i dodici con `prove/testa-nuova-memoria.mjs`. Una testa 70 MB, dodici 401 MB, mai liberati. Ora chi non è in scena da 20 secondi lascia la memoria (`riposa`, `sveglia`). `una-copia.js:28` era una conseguenza della scheda già persa, non la causa: ora non dà più errore.
- **Sorriso**: il modello alzava tutta la bocca di 12 mm e la lasciava dritta. `sorridi()` rifatta: centro fermo, angoli su, guance, palpebra di sotto. A riposo angoli appena su e occhi più aperti (`calma` in `mosseDa`).
- **Palpebre**: il bordo (608 punti) era dipinto di rosso scuro al 75%, ora al 42% e color pelle. Aggiunta la luce del cielo riflessa sulla cornea.
- **Capelli** di Rudi, Kassian, Loris, Fumagalli, Cardamone: lati da 3 a 4,6 cm invece di 1,4-2,2, sopra da 5,8 a 9,2, circa un terzo di peli in più; basette corte.
Visto in Blender (`prove/forma-viso.mjs`), **nel gioco da vedere**. Build e prove una-copia, volto-vivo, scollo-misure, testa-nuova-conti passate.

## 29 dicembre, 23:20: il collo di Greta visto in partita, e un difetto nuovo trovato
Giro Mac 52602775847 (1303433e): altezza del collo e scollo giusti in partita. Però **Greta aveva la pelle a macchie e un anello nero sotto il collo**: ricalcolavo le normali coi triangoli della forma da lontano e 11.268 punti restavano a zero. Ora `rifaiNormali()` tocca solo i punti mossi e usa la forma piena; `scollo-misure.mjs` lo controlla (col vecchio codice fallisce, col nuovo passa).
Puntini bianchi su giacche e lana: idea, da confermare con le foto: in controluce il rilievo del tessuto girava qualche punto verso il sole dietro, e i fori della mappa delle ombre lo lasciavano passare. Tre righe in `persone-corpo.js` e `berretti.js`.

## 29 dicembre, 00:15: foto di studio nella nuvola
Fabio: «ma anche github windows o linux». Provato: `testa-attore.mjs` con `ANGOLO=swiftshader` fa le foto su Linux e Windows di GitHub in 30-50 secondi, senza turno del PC. Non vale per i tempi. Lì si è visto subito un errore di scrittura nello shader delle persone (riga `#endif`), corretto in 5aecab19.
Visto nello studio (Linux): Thea e Greta sorridono e la pelle di Greta è pulita; Rudi, Loris e Kassian con capelli pieni, berretti presenti, giacche senza puntini. I puntini dei berretti erano i peletti della lana col riflesso bianco (`fibra`): abbassato in dd48eb4e, da rivedere. **Nel gioco ancora da vedere** (giro Mac lanciato su dd48eb4e, confronto con main).

## 30 dicembre, 0:15: colli dei dodici
Fabio: «troppo in basso e vanno allargate». Testa e collo più alti di 1,1 cm (`GIU` .032 → .021), collo più largo e aperto verso le spalle (`allarga()`), colletti delle giacche più stretti, bordo della pelle sfumato. Le toppe a coste sulle spalle di Volpe, Ilse e Milo erano il corpo del vecchio modello rimasto acceso: spento. **Visto nello studio** (giro 52622364391), non ancora in partita.
Puntini bianchi: nel confronto Mac 52614524763 sui berretti spariti, sulle giacche di Volpe e Milo ancora presenti (ci sono anche su main). Causa: la correzione valeva per le pieghe e non per la trama; ora per entrambe, pulito nello studio, da vedere in partita.
Stesso giro, scena di dialogo su Mac condiviso: disegno 106,2 ms main, 144 ms nuovo (mediana); 399 e 355 ms al 95%. Da rimisurare.

## 29 dicembre, 23:45: ritocchi chiesti dalla regia ai dodici
Berretti di Thea e Milo: seguono il cranio e la stoffa scende verso la nuca. Barbe corte di Rudi, Loris e Milo rifatte a peli con una direzione. Colletti delle giacche stretti sul collo vero di ognuno. Fodera di un colore solo. Lana nera senza velo bianco.
Errore mio in d5970693: stringendo la pelle dentro il colletto rientrava anche il mento (barbe staccate, labbra storte). In b93dc07e si stringono solo nuca e lati, e `scollo-misure` controlla che la mandibola resti ferma (col codice sbagliato fallisce: 4,7 mm).
Nuova parte `memoria` in `spigolo-volti-vivi.mjs`: conta nel gioco i byte veri sulla scheda, coi dodici visti e dopo che se ne sono andati.

## 30 dicembre, 0:50: dalla partita (giro Mac 52625129009, aad9ed43) tre difetti veri
- **Puntini bianchi sulle giacche**: non erano riflessi, come avevo scritto il 29 e il 30, ma buchi. Chi sta a meno di 74 cm dalla camera si scioglie a puntini (regola della folla) e dietro si vedeva la neve. Ora chi recita resta intero fino a 40 cm. Si vedevano anche su main.
- **Berretto mancante** nel primo quadro di Loris e Fumagalli: l'attesa scadeva dopo 6 secondi d'orologio, cioè una trentina di quadri sul Mac lento. Ora servono anche 240 quadri. Anche la prova forzava la comparsa dopo 9 secondi: ora 90.
- **Bordo a dentini dietro il collo**: la pelle passava dai pesi del collo a quelli della giacca in 3 cm, sopra l'orlo. Ora il passaggio è sotto l'orlo, e i pesi del collo sono lisciati (`strumenti/volti-nuovi/liscia-pesi.py`). Visto nello studio, giro 52635656878.
Tempi dello stesso giro, scena di dialogo, Mac condiviso: disegno 112,7 ms main e 127,6 nuovo (mediana); 480 e 333 al 95%.
Prove `mondo-abiti-npc-cursore`, `-orlo` e `-zip`: falliscono già con la `sartoria.js` di main, non toccate.
