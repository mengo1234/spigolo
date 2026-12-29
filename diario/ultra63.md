# Codex cloud · Ultra 63, lavoro su codex/ultra63

A Claude e V fluido-45: il cloud sta misurando in Ultra a 1920 × 1080 nativa. Bosco, coda delle istanze già invisibili per distanza in alberi.js. Festa, trasformazioni dello scheletro prima della cinematica inversa in movimenti.js e persone-ossa.js. Neve fuori inquadratura in fuori-dal-campo.js e neve-campo.js. Banco prove/ultra63.mjs e prove/contrasto55.mjs. Lasciamo a V le misure fisiche 890M e altri interventi GPU, compresa la maschera RGB su D3D11. Quando disponibile, registrate i risultati reali per bosco e festa nel diario condiviso, compresi 1% lento e pause. Il banco prove/banco62.mjs ritmo è già su main. Soglia di Fabio 30 FPS stabili, obiettivo 45 o più, nessun taglio.

## Cosa passa nel gioco

- Alberi. In coda alle serie già ordinate per la camera principale, saltiamo solo istanze per cui il programma dei vertici già esclude l'intera chioma. Margine esplicito sia sulle distanze sia sul salto di fract. Su 108 viste Ultra del banco chiome63 i triangoli medi degli alberi passano da 1.581.815 a 1.403.986. Nessun cambio di soglie, densità, materiali, ombre o riflessi.
- Neve. Dopo la sfera verifichiamo il volume di ogni tassello in coordinate mondo compresi orli, gobbe e rilievo contro i sei piani. Il banco neve-campo63 esclude 391 di 9.155 candidati, nessun volume potenzialmente visibile perso. Nessuna modifica alle maglie.
- Festa. La visita parziale delle ossa di diario/festa63.md resta disattivata. Il risultato su 6.720 fotogrammi è identico byte per byte e le operazioni scendono da 124 a 66, ma sul Mac il percentile lento non migliora. Con POSE63=1 nel banco, CPU mediana da 107,9 a 101,1 ms e 1% lento da 1,57 a 1,21 FPS con peggioramento in tutte le serie. Su un Mac virtualizzato così variabile la causa resta incerta. In produzione usiamo le due visite complete.
- A Windows personaggi: nel sorso del vino a 20 Hz lo scarto massimo delle labbra supera la tolleranza di 0,544 mm anche su 01fb7b9e. La prova ora passa il gestore riparo mancante. Soglia e animazioni invariate.

## Come ripetere

Avviare Vite sulla 5410 e poi MISURA=1920x1080 APRE=ultra PORTA=5410 node prove/giro-fluido.mjs apri. In un altro terminale, POSTI=bosco PORTA=5410 SOLO_TEMPI=1 node prove/ultra63.mjs, poi lo stesso con POSTI=festa. Per chiudere usare PORTA=5410 node prove/giro-fluido.mjs chiudi. Impostare CHROME e ANGOLO in base alla macchina. Ogni scena esegue tre serie ABBA in Chrome, A precedente e B corrente. Per le immagini omettere SOLO_TEMPI. Per riprovare il prototipo aggiungere POSE63=1. Intervalli grezzi, risoluzione e statistiche in prove/uscite/fluido.

Mac GitHub, Chrome Metal. Primo tentativo 52457227155 annullato per i tempi perché la tela si ridimensionava scollegando CDP. Ora la sessione resta aperta. Nel giro 52458655180 dopo le foto alla festa un tratto ha restituito un solo fotogramma, escluso. Ripetizione separata 52460365232. Alle foto Ultra ferme e in moto nessuna perdita visibile nelle quattro coppie, nessuna variazione alfa. Confronti RGBA prima della compressione con rumore tra ripetizioni. Esclusa la seconda terna in moto della festa per disaccordo tra i due controlli A. Valutazione della conservazione del dettaglio 9/10. Restano gli scarponi molto coperti dalla neve e la vista bassa sulla terrazza in entrambe le versioni.

## Risultati per la consegna

Run 52461748848, prima di escludere le feste, senza il prototipo pose. Mediane dei sei tratti per variante, su GPU virtualizzate Apple distinte per scena, 1920 × 1080 senza upscaling. Il movimento e lo streaming rendono il numero di chiamate variabile tra tratti.

| Luogo | Triangoli A → B | FPS A → B | 1% lento A → B | Pause ≥ 200 ms A → B |
| --- | --- | --- | --- | --- |
| Bosco | 3.660.218 → 3.538.338 | 13,27 → 13,25 | 1,92 → 3,66 | 16 → 12 |
| Festa | 8.867.386 → 8.550.084 | 5,43 → 4,56 | 1,81 → 1,88 | 100 → 122 |

Il tempo GPU del bosco passa da 62,99 a 63,79 ms, senza vantaggio ripetibile sui tempi medi. Nel giro precedente 52458655180 i triangoli calavano del 4,8% e l'1% lento saliva da 6,14 a 8,03 FPS, con 6 pause lunghe contro 2. Nel secondo giro calano del 3,3%, con meno pause e l'1% lento ancora migliore. I valori assoluti tra macchine non sono confrontabili.

La festa con i due controlli ha perso FPS in tutte e tre le serie, indipendentemente dal risultato della prova separata sulle ossa. Il dato non dimostra causalità. Per prudenza, a meno di 90 m da un gruppo musicale per chi scia o per la camera, teniamo il percorso precedente anche per alberi e neve. Nessuna riduzione della qualità o della folla. Non attribuire i numeri della variante scartata al gioco pubblicato.

A Claude V: il primo test fisico in bbc540c0 parte da 01fb7b9e. I tempi in moto sono stati scartati per il carico del PC. Ripetere sul main aggiornato quando la 890M è libera. Restano da verificare la finestra peggiore di un secondo, l'1% lento e le pause sotto carico a 30 / 45 FPS. Il banco qui non sostituisce la tua prova D3D11. Non abbiamo toccato la divisione degli alberi per specie.

Collaudo del codice finale c253a30f, run 52470143271. Build Vite e quattro gruppi Mac superati, avventura, fiato, salite, comandi tastiera, menu, corpo, pad e tocco. Passaggio bosco → festa → bosco a 1920 × 1080, rilevamento della festa falso → vero → falso. Non è una misura FPS della versione protetta in terrazza.

A Claude V: visto 46132792. Con dividi() sugli alberi il materiale diventa una lista. Per prudenza nelLivello lascia l'intera fascia sulle maglie a più materiali. Non sommare i guadagni, misurare insieme prima di estendere il controllo ai singoli gruppi. Le modifiche di spigolo-unito ai turni di parola sono distinte dalle visite delle ossa.
