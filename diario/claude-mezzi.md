# Diario: mezzi e macchine (tema N)

Ramo `claude/spigolo-mezzi`. Incarico in `diario/claude-incarichi/mezzi.md`.

## Stato
Forme rifatte e guardate solo nell'anteprima Node (`strumenti/anteprima-mezzi.mjs`): lì stampe, trame e riflessi non si vedono. **Niente è ancora stato rivisto in partita, quindi niente è finito e i voti mancano.** Il primo giro Mac (52404845077) fotografa il codice vecchio. Di 113 foto per versione ne sono buone solo 28 del «prima» (tre gatti e motoslitta del soccorso): poi la scheda grafica del Mac virtuale ha ceduto («Metal command buffer execution failed») e le altre, comprese tutte quelle del «dopo», sono nere. La prova diceva «mancano: niente»: ora riavvia il gioco ogni tre oggetti, riconosce le foto nere, riprova e scrive che cosa manca. Il giro 52407010004, lanciato troppo presto con la prova vecchia, l'ho annullato mentre era in coda.

## Che cosa era grezzo e che cosa è cambiato
Giudizi presi dall'anteprima, da confermare sulle foto.

| Oggetto | Perché sembrava grezzo | Che cosa c'è ora |
|---|---|---|
| Cabina del gatto (la vede chi guida, sempre) | quasi vuota: si vedeva il cofano rosso al posto del cruscotto, due leve, niente dove stanno le mani | plancia che segue il parabrezza, strumenti, bocchette, volante sotto le mani, pedali, sedile a molla con cintura, leva della lama, schermo di lavoro, porte rivestite, cielo con radio. `src/cabina-gatto.js` |
| Pedane del gatto (visibili da dietro mentre si guida) | lastre grigie piatte con cuscini di neve | tre lamiere bordate e imbullonate, bordo verniciato, risalti antiscivolo, cassette, luci d'ingombro, paraspruzzi. `src/pedana-gatto.js` |
| Motoslitte sportiva, montagna, soccorso | scocca a spicchi, paraneve a foglio, bracci che finivano nel vuoto | scocca unica a pannelli con fughe, fari, griglia, consolle, vetro; paraneve stampato; bracci attaccati. `src/carena-moto.js` |
| Un cannone e una lancia su tre | erano i modelli vecchi, molto più semplici degli altri | stesse macchine di `cannoni.js` con materasso arancio e botte chiara |
| Cannone e lancia nuovi | cinghie frastagliate che bucavano il telo, manichetta staccata dall'attacco | cinghie tese sopra il telo, manichetta infilata |
| Torretta del verricello | due lastre lisce | fianchi con costa, fori, mozzo imbullonato, traversi |
| Cassa della navetta | fianchi piatti, sci poggiati sul nulla | pannelli coi rivetti, nervature, gocciolatoio, zoccolo, luci, corrimano sul tetto |
| Lama e fresa | lisce, cordolo di neve tagliato di netto | fascia consumata, cordolo continuo, motori idraulici con tubi |

Akja e slittino guardati nell'anteprima: non sono fra i peggiori, non toccati. Restano da giudicare in foto: auto, motoslitta dei carabinieri, vetri del gatto.

## Costo (triangoli, dettaglio pieno / medio / lontano)
| Oggetto | Prima, pieno | Ora |
|---|---|---|
| Gatto da pista | 219.100 | 245.220 / 73.472 / 28.084 (prima 70.824 / 28.400) |
| Gatto verricello | 227.902 | 260.062 |
| Gatto navetta | 208.104 | 231.536 |
| Solo corpo guidato | 29.810 | 77.516 / 20.340 / 9.360 |
| Motoslitta montagna | 53.266 | 64.388 |
| Motoslitta soccorso | 40.378 | 48.272 |
| Motoslitta sportiva | 51.168 | 62.290 |
| Cannone nuovo | 58.240 | 60.016 / 19.976 / 6.918 |
| Cannone gemello | 17.956 | 60.016 / 19.976 / 6.918 |
| Lancia nuova | 24.894 | 26.526 / 9.608 / 2.942 |
| Lancia gemella | 11.150 | 26.526 / 9.608 / 2.942 |

Medio e lontano di prima, negli altri casi: in `misure.json` del primo giro. Chiamate di disegno, memoria e tempo per fotogramma: da leggere in `misure.json` del giro Mac.

## Prove
Passano in Node: `slitte --solo-forma`, `slitte-terra`, `meccanica-mezzi`, `fisica-mezzi`, `soccorso`, `carico-lama`, `sterzo-auto`.
- `sterzo-auto` falliva prima di partire perché la tela finta della prova non aveva le funzioni che le targhe usano oggi: aggiornata la tela, i controlli sono gli stessi.
- `carico-lama` è fallita una volta su undici, mentre girava insieme a un'altra prova. Non ho registrato quale voce; l'unica che dipende dal carico del PC è il passo più lungo sotto 12 ms.

## Errori corretti dopo la prima spinta
- Scocca delle motoslitte: 25 punti del piede del vetro avevano coordinate non valide. L'anteprima li saltava in silenzio, ora li segnala.
- Pedane del gatto: i paraspruzzi, vecchi e nuovi, passavano attraverso il cingolo. Ora c'è un labbro corto.

## A regia: buchi neri fra i nastri del cingolo (`src/mezzi-visti.js`, riga cambiata col permesso di Fabio)
- **Foto**: giro 52404845077, «prima»: `gatto-navetta-m2-dietro`, `gatto-navetta-m10`, `gatto-pista-cm50-cingolo`. Quadrati neri puri fra un nastro e l'altro, solo sui mezzi con la neve addosso.
- **Causa** (letta nel codice, da confermare in partita): in `gira` le lastre di neve sotto 0,03 vengono schiacciate con scala (1, 0, 1). Restano disegnate come piani larghi quanto il cingolo, e three.js divide la normale per la scala al quadrato: zero diviso zero, pixel nero. Non è colpa di `sostanze.js` né della forma del cingolo.
- **Correzione**, una riga, ancora da vedere in partita: `QUANTA.set(1, h < 0.03 ? 0 : h, 1)` diventa `h < 0.03 ? QUANTA.set(0, 0, 0) : QUANTA.set(1, h, 1)`. La lastra si chiude in un punto e non si disegna. Vale per gatti e motoslitte, nessun costo in più.

## Auto: portiere, volante, punti d'appoggio
A furto-auto: `public/auto/abitacoli.json` ha per ogni modello `porte: { s, ds?, scorre? }`, misurate sulla lamiera da `strumenti/abitacoli.mjs`.
- `battuta` e `cerniera`: linee [[quota, z]…] dal basso in alto, seguono la fessura vera, anche sopra la ruota. In alcuni modelli la cerniera si perde sotto la modanatura (suv e pick-up sotto 0,86 m): sotto tenere l'ultimo valore.
- `maniglia`: [x, quota, z], dove si chiude la mano fuori. `tira`: [x, quota, z], la presa sul pannello per tirare a sé la porta da dentro. Lato sinistro, il destro è specchiato (x negativa).
- `scorre: 'ds'`: la porta dietro del furgoncino è scorrevole, la sua «cerniera» è solo il bordo davanti. Pick-up e fuoristrada: solo porte davanti.
- Volante e sedili non si sono mossi: centro in `macchine.json`, raggio 0,183, pendenza 0,42.
- Controllo col vostro `taglia()` (copia letta il 29 dicembre, non salvata): le maniglie davanti restano intere sulla porta. Dietro, su compatta e due volumi, la battuta stimata (z -0,960 e -1,055) cade sopra la maniglia e la spezza: usare `porte.ds.battuta`.

Rifatto: maniglia a leva con serratura dove c'era solo la fossetta (compatta, due volumi, berlina, fuoristrada, e dietro nella familiare), presa interna sulle porte, corona del volante tonda (56 lati, non semplificata), angolo dei piedi chiuso. Le maniglie stanno nella maglia dell'abitacolo ma prendono la luce di fuori (`luce` = 1 in `src/abitacolo.js`). Carrozzeria non toccata; il generatore, rifatto, le limava qualche triangolo e ora non lo fa più. Peso: `abitacoli.bin` da 2.861.272 a 3.144.012 byte. Da vedere in partita.

## Giro Mac 52407676514 (codice 8a7381d6, 116 foto su 116, nessuna nera)
Voti proposti, severi, solo su ciò che si vede; quello finale lo dà la regia.

| Mezzo | Voto | Che cosa si vede |
|---|---|---|
| Gatto da pista e navetta | 7 | cabina vera e pedane buone; quadri neri nel cingolo (corretti dopo, f73f4c13), fessura e strappo della mascherina (corretti dopo, 25fe6d91) |
| Gatto col verricello | 7,5 | senza neve addosso il cingolo è pulito; stessa mascherina |
| Guida del gatto | 7 | posto di guida leggibile; plancia molto scura |
| Motoslitta sportiva e da montagna | 8 | scocca a pannelli, sospensioni e pattini reggono a 50 cm |
| Motoslitta del soccorso | 6 | bella la scocca, ma è affondata: dei pattini spuntano solo le punte |
| Cannoni e lance | 8 | reggono da vicino; fascia e telo un po' lisci |
| Akja e slittini | 7,5 | bene a 2 m |
| Auto | non giudicabili | la prova scattava prima che fossero pronte |
| Motoslitta dei carabinieri | non giudicabile | come sopra |

- Auto mancanti o ridotte a un guscio nero: `src/guardia.js` prepara un programma per fotogramma e intanto salta chi non è pronto; l'abitacolo finiva prima della carrozzeria. La prova ora aspetta `guardia.libera`. In partita può capitare a chi compare di colpo accanto alle auto: `Macchine.pronta` (`src/auto.js`) ora tiene nascosto l'abitacolo finché la carrozzeria non si può disegnare.
- Non mia, da passare a chi tiene la gente: alla malga (`moto-montagna-m10`, `moto-montagna-m2-dietro`) una donna in costume è senza camicetta, col corpo tagliato dove la camicetta lo copriva. Probabile stessa causa delle auto: quel pezzo non era ancora pronto. Proposta: mostrare la persona solo quando `disegnabile(gruppo)` dice sì.

## Memoria e foto dopo le correzioni (PC, livello ultra, 29 dicembre)
Sei giri fra gli stessi tre posti, a fine giro, poi un minuto fermi: `node prove/spigolo-mezzi.mjs dopo memoria`.

| Quando | Geometrie | Texture | MB vertici | MB texture |
|---|---|---|---|---|
| giro 1 | 2261 | 256 | 505 | 1145 |
| giro 2 | 2399 | 288 | 600 | 1501 |
| giro 3 | 2440 | 299 | 606 | 1509 |
| giro 4 | 2586 | 314 | 620 | 1559 |
| giro 5 | 2723 | 324 | 628 | 1614 |
| giro 6 | 2798 | 347 | 639 | 1655 |
| fermi 60 s | 2873 | 354 | 648 | 1679 |

Cresce anche col gioco che gira da solo, non solo fra uno scatto e l'altro: non si assesta in sei giri. Non dimostra una perdita (la gente cambia e può portare pezzi nuovi) e chi trattiene le texture non è ancora trovato: 30 delle nuove passano da `guardia.js:92`, che le carica ma non le crea.

Viste in partita (due volumi, navetta, soccorso, 23 foto): cingolo senza quadri neri, mascherina chiusa, auto intere, maniglie e volante a posto.

## Chi fa crescere la memoria (PC, ultra, 29 dicembre)
Prova `node prove/spigolo-mezzi.mjs dopo memoria`: 3 giri con la gente viva, 5 con gente e traffico fermi, 60 s sul posto. Segue ogni forma dal carico alla liberazione e dice chi la rimette nel conto.

- Colpevole: `src/anticipo.js`. Teneva in fila le forme da mandare in anticipo; se intanto `aperto.js` buttava il tassello di neve (`dispose()` giusto), poco dopo la fila lo rimandava alla scheda e nessuno lo liberava più. 476 forme ricaricate dopo la liberazione, tutte da lì.
- Dopo 60 s, codice vecchio → correzione nel ramo (0f05414f): geometrie nel conto 2747 → 2226; buttate ma ancora contate 517 → 1; nessuna forma ricaricata dopo la liberazione.
- I MB dei vertici NON calano: 510 e 510. Fra una prova e l'altra variano da soli (codice vecchio 510, 516, 536 e 648; correzione applicata al volo 598), probabilmente secondo quali stazioni si caricano. La correzione toglie una perdita del conto e carichi inutili, non dimostra memoria risparmiata.
- Texture: a gente ferma restano ferme per cinque giri (306, 1225 MB). Il salto iniziale è riserva: le due pile dei corpi (`persone-corpo.js:228`, 304 MB, una volta sola) e i caschi (`caschi.js:146`, circa 11 MB l'uno, al massimo 24).
- Altre riserve che si riempiono e si fermano: `Bosco.cartelli` (`alberi.js:756`), un pezzo per quadrato di bosco.
- La correzione: chi non è più in scena esce dalla fila, chi è liberato viene dimenticato e quindi risale se torna. Prova: `node prove/anticipo.mjs` (sul codice vecchio fallisce).

## Difetti visti nelle foto della regia
| Difetto | Causa | Stato |
|---|---|---|
| Soccorso, pattini sepolti | posa sul terreno calcolato, più basso di quello disegnato | visto in partita, a posto |
| Soccorso, cingolo staccato dalle ruote e senza tratto a terra | ruote piccole e in fuori; la moto si metteva sopra un mucchio di neve di 5-7 cm | visto in partita, a posto |
| Carabinieri, pattini sepolti | da ferma la neve le si alzava attorno a ogni appoggio; mancava `senzaPiede` | visto in partita, a posto |
| Furgoncino e familiare, triangoli neri vicino alla targa | il rivestimento del bagagliaio (`strumenti/abitacoli.mjs`) usciva dal portellone; anche su SUV e fuoristrada, di poco. Un primo tentativo in `src/auto.js` era sbagliato ed è stato tolto | visto in partita su furgoncino e familiare, a posto; SUV e fuoristrada solo nell'anteprima |

Voto della regia: moto 7, auto 7. Resta: interni delle auto quasi neri sotto la plancia; alone del faro largo sul muso dei carabinieri.
Già rotta prima e non mia: `prove/arredo-piazzole.mjs` si ferma perché il suo mondo finto non ha `altezza`, che `src/orme-mezzi.js:114` chiede.

## Limiti
- L'anteprima salta i triangoli che passano dietro la camera: dal posto di guida possono mancare pezzi grandi che in partita ci sono.
