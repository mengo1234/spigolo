# Upscaling, grafica «Estrema» e fotogrammi liberi su PC

**Fotogrammi** (`src/ritmo.js`). Su PC senza fotocamera non c'è più nessun limite: si disegna a ogni giro dello schermo (120, 144, 240, 360 Hz…). Se la scheda non ce la fa si scende a uno su due, uno su tre: sempre un passo regolare, mai sotto i 60 circa per scelta nostra. Telefono e fotocamera accesa restano fra 60 e 100, perché lì il fiato serve a chi legge il corpo.

**Livello «Estrema»** (`src/qualita.js`), solo computer. Ombre più fini e più lontane, alberi veri fino a 110 m invece di 74, bosco fino a 6,5 km, più neve, più sottobosco, gente e impianti visibili da più lontano. L'automatico ci parte sulle schede forti e ci sale sulle altre se reggono i 60. Per i moduli che non lo conoscono vale come `ultra` (`come`), quindi nessuna tabella va toccata; chi vuole numeri propri aggiunge `estrema` alla sua in `perLivello`.

**Upscaling in modalità Qualità** (`src/nitidezza.js`), su tutti i dispositivi. Si disegna a due terzi per lato e si ricostruisce l'immagine intera:
1. la camera si sposta a ogni fotogramma di meno di un punto e i fotogrammi si sommano, riportando ogni punto dov'era prima (profondità e camera; chi scia si riconosce dalla posizione, e si muove con sé);
2. dove il passato non vale si ricostruiscono i bordi dal solo fotogramma (EASU di FSR 1, licenza MIT);
3. un filo di nitidezza (RCAS di FSR 1).

Trame e disegni degli shader si leggono fini come l'immagine finale (`LUCE.uScarto`, il «mip bias»). Al livello leggera solo i passi 2 e 3; alla tacca più bassa niente. Parte spento: si accende dalle Impostazioni, che ne scelgono anche la misura (`diario/impostazioni.md`).

**Perché non FSR 4.1.** Passa dal driver AMD e da DirectX 12: dentro un browser non c'è modo di chiamarlo. Le altre strade guardate a dicembre 2026: `@pmndrs/upscaler` (schema FSR 2/3) vuole WebGPU e il gioco disegna in WebGL; Apex Neural Rendering di novembre ha pubblicato solo la generazione di fotogrammi per giochi Windows, l'upscaling è annunciato; SGSR 2 di Qualcomm si può portare, ed è nella prova (`prove/sgsr2.js`) come termine di paragone: lascia puntini e bordi doppi attorno a chi scia.

**Prova**: `prove/nitidezza.mjs` confronta la stessa veduta disegnata a quattro punti per punto con intera, tirata, ricostruita (ferma e in movimento) e con SGSR 2.
Misure (vicinanza al vero, più alto è meglio; 960x600): livello alta, tirata 30,9 dB, ricostruita da fermi 39,0 (intera 39,0), sciando 32,4, SGSR 2 sciando 31,9. Foglio: `prove/fogli/nitidezza.jpg`. `prove/nitidezza-gioco.mjs` prova il tasto, i livelli e il telefono dentro il gioco.

**Da sapere.** Sciando l'immagine resta un filo più morbida che da fermi: la nitidezza sale da sola, ma non è uguale. Chi scia lontano non ha una velocità sua: il suo passato si scarta e si vedono i bordi del solo fotogramma. Mai provato su una scheda video vera: qui si disegna col processore.

## Il corpo di chi scia, parte per parte (28 dicembre 2026)

- `src/passi-corpo.js`: testa, busto, zaino, braccia, gambe, sci e bastoncini sono stanghette attaccate alle loro ossa. `src/nitidezza.js` riporta ogni punto dov'era nel fotogramma prima insieme alla parte che ha più vicino. Prima il corpo era un blocco solo mosso coi piedi: casco, scritte e rete dello zaino si impastavano.
- Lo zaino segue tre vertebre (Spine, Spine1, Spine2), ognuna alla sua altezza.
- Nel passato è scritto anche se il punto era del corpo (16 in più nel conto dei campioni): dove il corpo se n'è andato lo sfondo riparte da capo, senza aloni.
- Vicinanza all'immagine piena, attorno all'omino e in movimento (mediana di 8 fotogrammi, pose diverse fra prima e dopo): Prestazioni da 25,9 a 28,1 dB, Qualità da 26,8 a 29,6.
- Ultra, 2560×1365, 28 W, chip a 98 gradi: in pista Spento 22-30 fps, Nativo 27-28, Qualità 23, Prestazioni 38; nel bosco Spento 15, Nativo 13-14, Qualità 21, Prestazioni 29. Nativo costa circa 2 fps.
- Provato e lasciato fuori: trame di roccia e bosco lontano a 1024 in Ultra. Nelle foto non si vede la differenza e l'avvio si allunga di circa mezzo secondo.
- Prove: `node prove/passi-corpo.mjs`.

## Verso FSR 4: chi si muove, lo sfondo che si scopre, la rete piccolissima (28 dicembre 2026)

**Come si misura adesso** (`prove/ricostruzione*`). Si registrano una volta 32 fotogrammi veri del gioco (disegno rado, profondità, passi e l'immagine «fitta» con 16 campioni per punto, che fa da verità) in sei posti; poi ogni versione del ricostruttore gira sugli STESSI fotogrammi. Numeri: dB a schermo intero, attorno all'omino e sugli altri che si muovono; nitido = energia dei bordi rispetto alla verità (100 = uguale); sfarfallio = quanto l'errore cambia da un fotogramma all'altro (meno è meglio).
- `node prove/ricostruzione.mjs cattura <posto> 32` registra dal gioco aperto; `node prove/ricostruzione.mjs …` con `VERSIONI`, `FOTO`, `COSTO` confronta. `prove/ricostruzione-gioco.mjs` alterna prima e dopo nel gioco vero.
- `prove/ricostruzione-compila.mjs` controlla gli shader senza aprire Chrome.

**Che cosa è cambiato**
1. Chi si muove da solo (`src/passi-altri.js`): sciatori, mezzi, seggiole, cabine, animali. Per ognuno una scatola col suo passo, disegnata su un foglio di movimenti; i punti dentro la scatola lo seguono. Si trovano da soli nella scena, niente liste da tenere.
2. Lo sfondo che si scopre: si tiene la distanza del fotogramma prima e si confronta. Vale per tutto, non solo dietro chi scia.
3. Vettori presi dal vicino più davanti, ma solo dove c'è un bordo vero (salto di profondità sopra il 10%): prenderli sempre faceva scivolare la neve in pendenza.
4. Tutte le passate leggono con `textureLod`: costano meno.
5. Una rete minuscola (`src/rete-nitidezza.js`, `src/pesi-nitidezza.js`): 8 ingressi, 8 canali, 4 uscite, a metà della finezza disegnata. Non disegna niente: decide punto per punto quanto fidarsi del passato, quanto pesa il fotogramma nuovo e quanto incidere. Per questo non può inventare forme. Allenata qui, solo su immagini del gioco; «veloce» è rimasto fuori dall'allenamento e fa da esame. Lavora solo quando si ingrandisce: in Nativo restano i numeri scelti a mano.
6. I puntini isolati non si incidono più (`PUNTINI`): diventavano chiodi chiari sul bordo del casco e sui rami.

**Numeri** (prima → dopo; accanto Spento, cioè il gioco senza upscaling)

| Posto | Modo | dB | dB sugli altri | nitido % | sfarfallio | dB di Spento |
|---|---|---|---|---|---|---|
| veloce (esame) | Prestazioni | 29,7 → 32,0 | 20,5 → 25,7 | 66 → 69 | 10,0 → 8,3 | 34,8 |
| veloce (esame) | Qualità | 31,1 → 33,7 | 21,7 → 27,7 | 66 → 76 | 8,8 → 7,0 | 34,8 |
| pista con altri | Prestazioni | 29,9 → 32,4 | 26,6 → 30,9 | 76 → 70 | 10,5 → 8,3 | 35,0 |
| pista con altri | Qualità | 31,2 → 34,0 | 27,9 → 32,9 | 74 → 77 | 9,1 → 7,0 | 35,0 |
| bosco | Prestazioni | 21,7 → 23,1 | 19,2 → 20,2 | 44 → 65 | 22,3 → 21,7 | 24,7 |
| bosco | Qualità | 22,7 → 24,5 | 20,1 → 21,9 | 47 → 71 | 20,8 → 19,1 | 24,7 |
| nevicata | Prestazioni | 34,4 → 38,2 | 23,5 → 29,5 | 100 → 86 | 6,3 → 4,1 | 41,8 |
| nevicata | Qualità | 35,6 → 40,1 | 24,7 → 31,5 | 89 → 90 | 5,5 → 3,3 | 41,8 |
| paese | Prestazioni | 26,9 → 27,0 | 23,8 → 23,8 | 46 → 65 | 14,7 → 15,0 | 27,7 |
| paese | Qualità | 28,0 → 28,0 | 24,8 → 24,7 | 49 → 69 | 13,3 → 13,4 | 27,7 |
| seggiovia | Prestazioni | 31,1 → 34,5 | 26,7 → 30,8 | 58 → 64 | 8,3 → 6,1 | 40,6 |
| seggiovia | Qualità | 32,4 → 36,1 | 28,0 → 32,3 | 50 → 66 | 7,4 → 5,3 | 40,6 |

Nella nevicata e in pista il «nitido» di prima era gonfiato da scacchiere e puntini, non da dettaglio: scende perché sono spariti.

**Costo** (890M, 2560×1365, solo il ricostruttore, prima e dopo alternati nel gioco): scheda da 2,0-2,4 a 2,2-3,0 ms, cioè da 0,15 a 0,7 ms in più secondo il posto; con l'uscita vera a 3200×1706 (il PC mostra più punti dello schermo) circa una volta e mezza. Processore: trovare chi si muove costa 0,7 ms in pista, 1,0 in paese, 1,8 alla festa. Fotogrammi al secondo in pista, medie di quattro giri alternati: Qualità 38 e 39, Prestazioni 53 e 50, con il chip che nel frattempo si scaldava. Sul Pixel non è stato provato.
- Attenzione a misurare gli fps col fotogramma di mezzo: fra 16,7 e 33,3 ms salta da 60 a 30 per mezzo millisecondo. Si usa la media.
- La forma di una cosa enorme (261 mila vertici) si misura a salti: intera fermava il gioco 7 ms alla festa.

**Provato e lasciato fuori**: stringere di più o di meno il passato, peso del campione, tetto dei campioni, interpolare i vettori (tutti entro 0,1 dB); trame ancora più fini (0,1-0,3 dB); un solo campione per punto (i rami vicini cambiano aspetto, meno 4 dB nel bosco); cercare il movimento rimasto confrontando le immagini (nessun guadagno nel bosco); allenare solo i numeri fissi, senza rete (+0,4 dB dove la rete fa +1,0); rete doppia alla finezza disegnata (da 1,2 a 2,3 ms in più: troppo cara); nitidezza fino a 1,8 (l'incisione esplode); allenamento che premia di più il dettaglio (immagine troppo incisa) o per niente (troppo morbida).

**Resta indietro**: i rami mossi dal vento e quelli semitrasparenti vicino all'occhio (il loro passo lo sa solo lo shader degli alberi, `alberi.js`: dovrebbe scriverlo lui); la rete dello zaino e le scritte piccole in Prestazioni; qualche puntino sui rami sottili dei larici.

## 28 dicembre · Contrasto sui bordi, giro 55

Normale e Forte recuperano i bordi morbidi senza superare gli estremi locali con la correzione aggiuntiva. Morbida la disattiva. In nativa, nei livelli con finitura, si lavora nella passata esistente in pista senza un'altra immagine intermedia. Con ricostruzione il limite del filtro evita di invertire il contrasto, le trame stampate usano la scala interna anche in movimento. La ricostruzione resta spenta in partenza.

Confronto A/B/A su Mac virtualizzati, Ultra, finestra 1920×1080, a Saxner, nel bosco, in stazione e alla festa. In nativa 1920×1080, con Qualità 1600×900 ricostruiti a 2400×1350. Si confrontano le varianti dello stesso modo. Il primo giro ha ripreso tutte le scene. Nel secondo la tela alla festa è cambiata durante Qualità in movimento. Manca quella serie lunga. La prova ora attende una tela stabile entro il limite esistente, modifica ancora da confermare sui Mac. Dati delle esecuzioni 52373641833 e 52376072460.

| Modo | Terne valide | Contrasto mediano | Terne GPU in movimento | Delta mediano B − media A | Scarto mediano fra A |
|---|---:|---:|---:|---:|---:|
| Nativa | 78 | +5,95% | 70 | +1,49 ms | 5,37 ms |
| Qualità | 61 | +3,25% | 54 | −0,95 ms | 6,63 ms |

Solo terne con lo stesso numero di chiamate e scarto AB superiore ad AA. Contrasto misurato come differenza assoluta media di luminanza fra punti adiacenti prima della compressione. Nuovi canali saturi sotto 0,003%. Il delta GPU è dentro la variabilità, nessun guadagno FPS dimostrato. Non è una misura della 890M.

Valutazione indipendente di Posate sui ritagli di Saxner in prove/fogli/giro30-nitidezza.jpg. Nativa 7,3 → 7,5. Qualità 5,9 → 6,4. Più chiari fibbie e polsini. La scritta sullo zaino e il secondo sciatore restano morbidi. Non aumentare indiscriminatamente il contrasto della rete. Controllare scintillio su rami, racchette e trama dello zaino sui dispositivi reali.

## 29 dicembre · Dettaglio delle scritte e degli aghi, giro 62

In nativa con upscaling spento, contrasto-locale riconosce le linee lungo gli assi con i quattro punti già disponibili. Il guadagno tiene conto della direzione ed è limitato dagli estremi locali e dal tetto relativo precedente. In Qualità la ricostruzione temporale usa gli stessi cinque campioni della storia e gli stessi pesi della rete. Cambiano la tensione della cubica, la concentrazione del campione corrente e il limite al bordo finale. La regolazione si attenua allontanandosi dal rapporto 1,5. Upscaling ancora spento in partenza.

[Prima prova su Mac](https://github.com/mengo1234/spigolo/actions/runs/52417424668), completata la stazione e annullati gli altri tre posti ancora in coda quando la prova dei rami ha escluso la prima taratura. Sulle lettere il primo filtro riduceva gli aloni, ma a 1,5× l'errore dei rami e delle diagonali saliva. Scartata anche la taratura estesa a 2× per le frange nella legenda.

`python3 prove/temporale62.py` compila gli shader veri su OpenGL ES in Mesa. Prova coppie di sequenze indipendenti a sette scale e quattro traslazioni, 32 fotogrammi ciascuna. Con STAZIONE impostato al JPEG nativo in movimento, usa tre strisce della scena di Saxner e ne simula la traslazione. A 1,5×, errore assoluto medio su 255 per cartello, abeti e legenda da 3,575 / 6,781 / 4,061 a 3,545 / 6,738 / 4,058. Variazione dell'errore da 6,384 / 9,491 / 6,246 a 6,301 / 9,465 / 6,193. Sugli altri sei rapporti temporali risultato identico nel banco. Nella prova sintetica cala anche l'errore delle diagonali ma si perdono 0,01 punti percentuali di contrasto su questa sola fascia. Mancano ancora le occlusioni in 3D e il vento indipendente dei singoli rami.

[Quattro scene su Mac](https://github.com/mengo1234/spigolo/actions/runs/52420108486), sorgenti d256a814. Avventura, fiato, salite e comandi superati, build riuscita. Ultra nativa 1920 × 1080 e Qualità da 1600 × 900 a 2400 × 1350. Fra le terne a parità di chiamate e segnale maggiore del rumore A/A restano 39 native e 37 Qualità. Contrasto medio delle differenze adiacenti rispettivamente +0,73% e −0,64%. Valutati separatamente i bordi e gli aloni, perché un contorno doppio può far salire quella media.

Posate ha verificato i JPEG. Qualità in movimento, profili delle lettere Saxner con escursioni di almeno 8 livelli dal 14,3 al 9,3%. Voto stazione 7,5 → 7,7, pista 7,6 → 7,7, bosco 7,5 → 7,7, festa 7,2 → 7,4. In nativa voto invariato. In movimento il delta GPU mediano delle terne del filtro è di −0,31 ms in nativa e −0,53 in Qualità, entro la variabilità A/A di 3,75 e 3,37 ms. Non è una misura dei fotogrammi al secondo del PC. Nelle terne A/B/A il passato temporale è comune. La verifica su sequenze indipendenti è quella su Mesa.

A persone: nella ripresa della festa verificare le scalettature sulle mani, le cerniere e il contatto fra neve e gambe accanto alla pedana. Il banco porta il giocatore sotto il terrazzo e la parete copre una parte della pista da ballo. Difetti visibili anche prima.
