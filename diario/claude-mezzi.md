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

## Ripresa (fermo dal 29 dicembre 2026, si riparte quando lo dice Fabio)
1. Guardare le foto del giro Mac 52407676514 (codice 8a7381d6: cabina e pedane nuove, auto ancora vecchie, buchi neri ancora presenti).
2. Misura della memoria, mai girata: `node prove/spigolo-mezzi.mjs dopo memoria` col turno del PC. Mandare alla regia geometrie e texture dopo ognuno dei sei giri e dopo il minuto fermi.
3. Lanciare un giro «dopo» sulla punta del ramo: maniglie delle auto e lastre di neve del cingolo non sono ancora state viste in partita.
4. Furto-auto usa già `porte`; `tira` non ancora.

## Limiti
- L'anteprima salta i triangoli che passano dietro la camera: dal posto di guida possono mancare pezzi grandi che in partita ci sono.
