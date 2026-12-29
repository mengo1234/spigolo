# Claude · acqua, nuoto e gelo

Ramo `claude/spigolo-acqua`, incarico in `diario/claude-incarichi/acqua.md`. **Niente di questo è stato ancora visto in partita**: ci sono prove Node con la fisica e il rilievo veri e uno scheletro disegnato di profilo. Aspetto, luce, schiuma, brina e camera vanno guardati nel giro Mac.

## Com'era prima
- **Sci e tavola.** Sul laghetto il ghiaccio cedeva, partiva una finta caduta di 1,7 s e poi si ricompariva a riva (teletrasporto).
- **A piedi.** In acqua non si entrava: il bordo era un ostacolo.
- **Motoslitta.** Planava con una soglia secca a 9,5 m/s: sopra stava su, sotto affondava in circa 2,7 s.
- **Gatto.** Affondava in circa 3,5 s. In tutti e due i casi si veniva sbalzati fuori e il mezzo spariva.
- Dopo il bagno non restava niente: né vestiti bagnati, né freddo.

## Com'è adesso
- **Surfata** (`src/sull-acqua.js`). L'immersione segue la portanza, che cresce col quadrato della velocità: nessuna soglia. Conta l'assetto, si sterza poco, la tavola porta di più. Scia, spruzzi, uscita sciando dall'altra riva.
- **Nuoto** (`src/nuoto.js`). Tonfo, riemersione, bracciate in ogni direzione, mani sull'orlo, spinta, pancia, ginocchio, in piedi. Senza comandi per 5 s, o a forze finite, si torna a riva da soli. Sci, bastoni e tavola galleggiano fino a riva e si raccolgono con le regole di `sci-lasciati.js`.
- **Mezzi** (`src/peso.js`, `src/guidare.js`). Si inclina, si allaga, il motore muore, va a fondo. Si scende quando si vuole col tasto di sempre; se l'acqua arriva al sedile si esce comunque. L'autista che non sei tu finisce sempre a riva.
- **Gelo** (`src/gelo.js`). Tinte più scure, gocce, brina (la neve di `neve-addosso.js`), braccia strette, tremito solo nel corpo e mai nella camera, passo più lento al massimo del 25%.
- Spento in giro dimostrativo, primi passi, scuola e gare: lì resta il vecchio ripiego.

## Misure (`node prove/acqua.mjs [sci|tavola|piedi|mezzi|gelo|gente|attrezzi]`)
| Che cosa | Risultato |
|---|---|
| Sci, metri d'acqua a 4 / 8 / 14 / 20 m/s | 2,9 / 8,3 / 37,9 / 70,7 a 60 Hz; a 30 e 120 Hz cambia meno dell'1,5% |
| Tavola, stesse velocità | 3,2 / 13,6 / 46,9 / 79,9 |
| Traversate a 21 m/s, dritti e di sbieco | sci 57 su 96, tavola 62 su 96; si arriva a riva a circa 9 m/s |
| A nuoto da 86 punti del contorno e rientro a piedi | tutti a terra, in media 12–13 s, il peggiore 17 |
| A nuoto da 27 punti sparsi nel lago | tutti fuori, in media 16 s, il peggiore 33; senza toccare niente 36 e 73 |
| Dal centro senza forze | 88 s |
| Dal cedimento all'uscita forzata | motoslitta 3,8–4,3 s, gatto 10,5–12,9 s, uguale a 30, 60 e 120 Hz |
| Usciti subito dal mezzo | a riva in media in 13,7 s, il peggiore 23,2 |
| Quanto dura il gelo | da fermi 318 s, muovendosi 99, al sole 75, in rifugio 24 |
| Velocità a piedi da congelati | 1,5 m/s invece di 2,0; la svolta non cambia |
| Attrezzi | 43 paia su 43 ritrovate, mai a più di 6,8 m dall'acqua |
| Gente, bambini, scuola | 4854 punti del lago tutti chiusi per loro |
| Continuità del corpo | nessun punto oltre 7,7 m/s; nuotando la testa resta almeno 4 cm sopra l'acqua |
| Costo di un passo sull'acqua | circa 7 µs con gli sci e con la tavola (fino a 20 col PC occupato) |

La motoslitta a tutto gas da 14 m/s attraversa il lago; una delle 16 partenze a 3 m/s (484, 521) resta arenata su un rialzo della sponda e non arriva mai all’acqua: è giusto che non affondi.

## Righe nei file condivisi
- `src/libero.js`, in testa a `DiscesaLibera.passo`: `if (this.mondo.lago?.passo(this, m, dt)) return`. Nient'altro. `fisica.js` e `main.js` non sono toccati.

## Agganci richiesti
- **A chi ha `atleta.js`**: oggi `gelo.js` scurisce la tuta entrando nelle uniformi del materiale (`cG`, `cS`, `cP`, `cL`), e se cambiano nome smette di funzionare senza errori. Proposta: `bagnata(k) { for (const c of tinte) c.value.copy(base).multiplyScalar(1 - 0.5 * k) }`, che chiamerei da `Gelo.colora`.
- **A chi ha `sciatore.js` / `anima.js`**: per la posa sugli sci `gelo.js` avvolge `d.vesti`. Basterebbe una riga dopo la posa: `mondo.lago?.gelo.posa(p, d)`; poi tolgo l'avvolgimento.
- **A chi ha le armi**: «mani meno pronte» per ora è solo nella posa. Proposta: moltiplicare l'oscillazione della mira per `1 + 1.5 * (mondo.lago?.gelo.tremore ?? 0)`.
- **A Claude audio**: suoni per i fatti `acqua` e `gelo` (tabella in `MONDO_VIVO.md`): planata, tonfo, riemersione, motore che muore, denti che battono.
- **A Claude schermo**: se serve una scritta, i fatti giusti sono `acqua: cede` (esci!) e `gelo: brina` (cerca un rifugio).
- **Alla regia**: giro Mac con `prove/spigolo-acqua.mjs prima|dopo`. Qui ne è stata controllata solo la sintassi: può servire un ritocco al primo giro.

## Limiti
- Riguarda il laghetto: nei torrenti di `acqua.js` non si nuota.
- Nella prova la ricerca del varco a piedi e il nuoto usano comandi simulati, non quelli del corpo né un joystick vero.
- Sulla riva ripida ci si arrampica entro 7 m dall'acqua anche dove altrove si scivolerebbe: è voluto, per non restare chiusi sotto l'argine.
- Per sbaglio ho lanciato sul PC `prove/fiato.mjs` intera, che apre Chrome: si è fermata subito perché non c'era il server. La parte di soli conti (`fiato.mjs conti`) passa; quella in partita non è stata provata.

## Giro Mac 52407499958 (commit f8c07959): voto dell'autore 4
Prima volta vista in partita. Il giro vecchio conferma il teletrasporto; in quello nuovo si surfa per 51 m. Difetti visti e che cosa ho cambiato:
- Gli spruzzi erano neve: nuvole tonde come fumo. Ora `src/schizzi-lago.js` (nuovo, del tema): gocce che cadono col loro peso, lembi d'acqua, corona al tonfo, anelli e schiuma.
- La scia era un riquadro piatto dai bordi netti. Ora è schiuma stretta in punta, che si apre in due creste e si sfalda.
- I bastoni stavano piantati in piedi sull'acqua: ora galleggiano di piatto.
- Chi nuotava era un fagotto col viso in acqua: rana con la testa fuori, stile libero quando si spinge.
- La motoslitta affondava solo nei conti: in partita `solchi-mezzi.js` riscrive `f.sotto` a ogni fotogramma. Ora scende la quota del mezzo intero.
- I mezzi spruzzavano neve sull'acqua: tolto. Le lastre rotte comparivano anche al largo: ora solo dove c'è ghiaccio.
- Il ghiaccio di riva si confondeva con l'acqua: ora in `acqua.js` si vede dove regge davvero.
- Aperti: un salto di posto da spiegare con la tavola; la prova usciva dal lago nel verso lungo e non faceva in tempo a mostrare bordo e gelo (corretta).

## Foto sul PC della surfata (commit 87ef0e2a): voto dell'autore 6
È acqua e non più fumo. Difetti: scia troppo bianca e piena, lembi come pennellate, schizzi bassi. Corretti subito dopo (scia rotta in due creste, più gocce e più alte, lembi sgranati): **questo ritocco compila ma non è stato visto in partita**. Prove Node su Linux, giro 52415391860: 7 parti su 7; un passo sull'acqua costa circa 4 µs.

## Giro Mac 52415237955 (commit 87ef0e2a): voto dell'autore 5
Bene: surf 51,9 m, tavola 38,3 m, nuoto con tonfo, riemersione, bordo e uscita; nessun errore di pagina. Difetti:
- **Scesi dal gatto o dalla motoslitta si veniva sparati in aria.** Rimettendosi gli sci, il primo istante prendeva la quota del fondale e quello dopo il ghiaccio: fino a 154 m d'altezza in Node. Corretto in `peso.js` (`aggancia`); ora 0 m in 88 punti, con verifica fissa `node prove/acqua.mjs stacco`.
- Ghiaccio visibile e ghiaccio che regge non combaciavano: rumore dell'orlo ridotto in `acqua.js`.
- Chi nuota stava troppo fuori dall'acqua: abbassato di 7 cm. Anelli lattiginosi: più sottili e tenui.
- Gelo: la prova non girava verso la riva vicina perché non era ancora in acqua; corretta. La brina resta da vedere.

**Tutte queste correzioni, e quelle a scia e schizzi di 8f97d96e, NON sono state viste in partita.** Rilanciate in Node solo `piedi` e `stacco`.
Aperti: motoslitta, un salto di 2,67 m a 0,62 s non spiegato, e chi scende su ghiaccio che regge non fa il tonfo che la prova pretende; bracciata ancora raccolta, con la testa bassa; voto da rifare con un giro nuovo.

## Ripresa dopo il voto 5
- **Salto di 2,67 m della motoslitta:** non è fisica (in Node al massimo 12 cm per passo). Prima della prima foto il ciclo vero del browser faceva qualche fotogramma che nessuno registrava; ora la prova ferma il tempo dall'inizio.
- **Tonfo preteso dove il ghiaccio regge:** nuova scena `sponda` (si scende in piedi, niente tonfo, mai più di 40 cm da terra); `slitta` parte a 13 m/s e affonda al largo.
- **Testa sott'acqua:** il segno dell'inclinazione della testa era al contrario, a busto steso si guardava il fondo (−87°). Ora lo sguardo è orizzontale.
- **Una bracciata sola:** passando da rana a stile libero la mano attraversava la spalla e il gomito si ribaltava (fino a 12 m/s, trovato su Linux nel giro 52436535264; le prove di prima passavano per caso). Ora sempre a rana, più svelta quando si spinge: al massimo 5,6 m/s in 16 combinazioni di ritmo e momento.
- **Bracciata:** le mani arrivano 35 cm oltre le spalle e si aprono fino a 60 cm di lato; busto a 60°, corpo più basso, gambe stese.
- **Brina:** anche su giacca, maniche, guanti e casco, visibile prima; il fatto `brina` parte da 0,25. Foto da vicino nella prova.

## Giro Mac 52437584436 (commit bf475113): voto dell'autore 7
Visto bene: spruzzi e scia credibili (`dopo-surf-1_5`), tonfo, testa fuori e bracciata a rana, uscita sul bordo in ginocchio, chi scende dal gatto resta a terra, motoslitta che affonda. Surf 52,1 m, tavola 38 m, brina 9 s dopo l'uscita. Le 4 voci «NO» erano della prova: tre contavano come salto la messa in posto del mezzo, una pretendeva di restare asciutti cadendo nel buco del mezzo. Corretto dopo le foto:
- brina troppo bianca e a chiazze come una mimetica: dimezzata; e non cade più a grumi di continuo;
- chi usciva sembrava in piedi sull'acqua: il lago disegnato contava la distanza verso il centro, non dalla riva vera; ora usa `riva()` e il ghiaccio è più chiaro.

**Queste ultime correzioni, se qui sotto non c'è altro, NON sono state viste in partita.**
Restano: polso staccato alla vista quando la mano passa sotto il pelo dell'acqua (`dopo-nuoto-6`), motoslitta che plana un po' alta sull'acqua.

## Dopo il voto 6 della regia
Anelli bianchi quasi tolti; al loro posto onde vere nel riflesso del lago (`uOnde` in `acqua.js`, le accende `Lago.onda` in `sull-acqua.js`): partono dalle mani a ogni bracciata e dai tonfi. Giro Mac `dopo` lanciato su questa versione.

## Giro Mac 52445218220 (commit dfc48bf1): voto dell'autore 8
Tutte le verifiche passano, nessun errore di pagina. **Visto in partita:** onde vere attorno a chi nuota (`dopo-nuoto-6`), niente più cerchi bianchi, uscita a riva sul ghiaccio chiaro e leggibile (`dopo-gelo-bordo-2_1`, `dopo-nuoto-fuori`), brina più leggera sulla giacca (`dopo-gelo-vicino`).
Dopo le foto non è cambiato codice. Restano:
- fiorellini di puntini attorno alle gambe a 35 s dall'uscita (a 15 s non ci sono): la correzione alla neve che si stacca non basta, causa da trovare;
- brina sui pantaloni ancora a chiazze, disegno di `atleta.js`;
- mano che sembra staccata sotto il pelo dell'acqua;
- motoslitta che plana un po' alta.
