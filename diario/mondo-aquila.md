# Natura · aquila in uscita dal battito

Base origin/main 01fb7b9ee5e5ace0e644783a2e54a3562d5cf0c5, ramo codex/mondo-aquila. Assegnazioni in CANTIERE, riprese, valutazione, integrazione e pubblicazione al coordinatore.

## Scelta e confini

In origin/codex/mondo-locale b477fb65, animale/aquila è a 8 storico e da riprendere per il passaggio dal battito alla planata. Nel censimento animazioni battito, planata e virata attendono un voto proprio. Il 7 di bosco/specie è in verifica ed è coinvolto alberi.js, in modifica anche su origin/claude/spigolo-fluido-45-5e9000. Rocce su spigolo-oggetti, neve su spigolo-meteo, lupo già consegnato a parte. Controllati anche i diff da base comune dei rami recenti di Claude. Nessuna modifica ad animali.js, alla regia, al caricamento o alle misure cloud. Consultati gli indici esistenti, con i limiti già rilevati su questa stessa base in diario/mondo-natura-alpina.md del ramo precedente.

Il foglio codex-animali-ali.jpg mostra le penne in planata e discesa, non il raccordo. In src/animali-volo.js il massimo fra zero e spinta cambiava pendenza all'inversione della risalita. Inoltre il comando smorzato di Animali.vola cambiava subito l'ampiezza quando passava da .8 verso zero, prolungando poi i piccoli battiti.

Solo per SPECIE.aquila il raccordo fra -.5 e .5 del coseno di fase usa una curva di quarto grado con valore e prime due derivate coincidenti ai bordi. La risposta di ampiezza ha tangente orizzontale a zero e .8. La fase continua a integrare il comando originale. Cambiano anche le piccole componenti del timone e del tremolio già dipendenti dall'ampiezza. Nessuno stato temporale aggiuntivo, nessuna nuova trigonometria, maglia, istanza o chiamata grafica. Rimangono poche operazioni scalari per aggiornamento, costo effettivo da verificare su Mac.

## Prove Windows

Eseguiti in serie con Node 24 `node prove/animali-ali.mjs` e `node prove/mondo-aquila.mjs`. Per il riferimento usare lo stesso secondo copione con --base e sorgenti 01fb7b9e. Qui letto il modulo originale da Git in memoria. Vertici estremi delle due remiganti dalla maglia vicina, trasformati con i quattro pesi effettivi. Le seconde differenze sono il modulo di p(t+h) − 2p(t) + p(t−h), in mm. Confrontare alla medesima cadenza. Nessuna misura di prestazione.

| Controllo | Prima | Dopo |
| --- | ---: | ---: |
| Inversione a passo di fase 0,01 rad, tre rollii | 1,921 | 0,070 |
| Primo cambio di comando a fase fissa, 24 fasi e tre rollii | 35,04 | 5,07 |
| Scarto dalla planata a pari fase dopo un secondo | 33,06 | 4,43 |
| Escursione massima dalla planata a battito pieno | 693,50 | 693,41 |
| Picco seconda differenza a 30 Hz, 24 fasi | 147,15 | 101,82 |
| A 60 Hz | 56,40 | 28,22 |
| A 120 Hz | 22,51 | 7,36 |
| Animali.vola su terreno piano, picco sui 121 campioni a 60 Hz | 33,54 | 21,30 |
| Stesso giro, prima terna con rilascio, 29–31 | 33,12 | 14,11 |

Gracchio e aquila passano i controlli esistenti. Sul caso reale di regia il comando vale .8 al campione 30, .76 al 31, .00791 al 120 su entrambe le versioni. Il test non certifica l'aspetto o interferenze fra tutte le penne.

## Mac

Tema aquila nel banco mondo del coordinatore, base sopra o genitore dell'integrazione a parità degli altri file. Stesso checkout del copione e stessa cartella di uscita vuota, cambiare solo il server Vite su 5410. Chrome del Mac in CHROME, Node 24 recente. Nessun workflow modificato o avviato qui.

```sh
node prove/mondo-aquila.mjs
bash prove/mondo-foto-aquila.sh prima
# dopo il cambio del server
bash prove/mondo-foto-aquila.sh dopo
```

Per l'IVF affiancato includere nel banco il modulo esistente prove/mondo-video.mjs di origin/codex/mondo-mac-giocatore (355434a4, blob c8ed6477). Senza quel modulo il copione conserva la sequenza JPG a 60 Hz. In prove/uscite/mondo attesi 137 JPG per versione e due registri JSON. Il secondo giro richiede il primo e confronta comando, fase, posizione, camera, livello e ora. Non rilanciare nella stessa uscita, scrittura esclusiva.

Esemplare di controllo in mondo aperto con Animali.nuovo e Animali.vola, orologio fissato. Entra nella lista uccelli soltanto durante l'aggiornamento della scena. Guardia attiva, verifica differenziale al centro sui campioni 30 e 120. Moto a 3 m alle 12, dorso a 2 m, vista da sotto a 20 m e spalla a 20 cm alle 16, lontano a 80 m alle 12. Controllare le inversioni, la fase iniziale 29–38, il residuo 72–120 e il bordo delle remiganti. È una traiettoria preparata in quota, non un incontro casuale dalla pista. Su Windows controllate sintassi Bash e JavaScript, nessun browser o build. Filmato, resa in gioco, verifiche generali e voto indipendente ancora da acquisire.
