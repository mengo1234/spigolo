# La piega del busto in curva

Il bacino seguiva il torace con lo stesso asse verticale anche al massimo carico. Ora il busto guarda a valle mentre il fianco scende verso la curva, la gamba interna si raccoglie e l'esterna si allunga. La fase resta legata alla traiettoria dell'NPC.

A persone: in `src/corpi-pista.js` due chiamate fra l'orientamento del bacino e la soluzione delle gambe. Nessun cambiamento a scheletro, risolutore, direzione degli sci o contatti delle mani.

## Provenienza e limiti

[SO-SEE, Royal Society, 2026](https://doi.org/10.6084/m9.figshare.32150592.v1), dataset [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/legalcode), autore e modifiche in `public/gente/LICENZA.md`. [Archivio](https://ndownloader.figshare.com/files/64199001) di 12.107.192 byte, valore MD5 e83746f28b3182a7fc386ed928f4d1df uguale a quello del deposito. Si legge la serie articolare in ingresso al modello biomeccanico. L'articolo studia l'attività muscolare e la cinematica nello sci alpino. Il supplemento non identifica la singola discesa né fornisce tutti i sensori originari. Le semionde sono stimate dal piegamento della colonna. Non conosciamo il momento esatto in cui gli sci cambiano lamina né la pressione sulla neve.

`JointAngle_Spine.mat` ha 24.001 campioni da 1 a 25 s a intervalli di 1 ms. I commenti e le operazioni in `SO_SEE_230712.mlx` confermano radianti, AX lombare positivo in estensione, AY positivo piegandosi a destra e AZ di rotazione. Abbiamo usato la somma dei cinque livelli lombari come nello studio. L'ampiezza dei due Knee_AZ è la flessione del ginocchio, con segno negativo nel file. Non trasferiamo le rotazioni delle anche dal loro riferimento locale. Le caviglie nel campione sono a zero e non ci sono braccia.

Per rigenerare la tabella con NumPy e SciPy, senza eseguire il codice del deposito, usare `python3 strumenti/angolazione-sci.py /percorso/rsif20250951_si_002.zip > src/angoli-registrati.js`. Filtro Butterworth del quarto ordine a 6 Hz avanti e indietro. Nei primi 19 secondi usati dal programma del supplemento ci sono sette semionde complete tra 3,369 e 19,496 s. Il verso è stimato dalla gamba più raccolta, coerente in tutti e sette i tratti con il fianco opposto alla flessione laterale del torace. I due versi hanno ampiezze diverse. Si mediano separatamente prima di combinarli a pari peso.

## Inserimento

`src/passo-pista.js` prepara l'intervento su adulti intermedi ed esperti a sci paralleli. `src/angolazione-sci.js` interpola 36 valori su nove fasi, inverte le gambe al cambio e adegua la quota del bacino con le misure anatomiche e la posizione delle due caviglie. Si applicano tre quarti della flessione sagittale e l'80% della correzione verticale per conservare la postura individuale. L'intervento diminuisce mentre si schiva o si gesticola e si rilascia in 0,2 s in preparazione alla sosta e al salto. Nessuna nuova geometria, istanza per fotogramma, richiesta di rete o lettura del terreno. Stessi limiti di distanza di CorpiPista, stesso controllo del giocatore.

## Prove

`node prove/angolazione-sci.mjs`, con `prove/arco-pista.mjs` e i figuranti di gioco. Due passaggi con gli stessi comandi di AltriSciatori, abilitando la fase solo nel secondo. Una destra e una sinistra complete per ciascuna delle tre corporature a 30, 60 e 90 Hz, due livelli e un arco supplementare a metà ampiezza.

| Misura su curve a piena ampiezza | Prima | Dopo |
| --- | ---: | ---: |
| Scarto medio della flessione sagittale rispetto al profilo | 29,54° | 7,38–7,39° |
| Scarto medio laterale | 9,19–9,20° | 0,17° |
| Scarto medio ginocchia, intervallo fra i casi | 12,94–29,44° | 3,07–9,06° |
| Angolazione laterale all'apice | 0° | 11,9° |

Il confronto misura la fedeltà al profilo ridotto, senza convalidare l'intera tecnica di sci. Su 2.592 controlli scarto fra asse del manico e centro del guanto e fra caviglia e attacco inferiore a 0,001 mm. Puntale minimo −15,05 mm in coordinate locali, con origine a +30 mm sul piano. Controlli anche su uscita verso la sosta e il salto. Dieci casi di esclusione, inclusi rettilineo senza onda, principiante, bambino, tavola e frenata, con posizioni e rotazioni identiche.

Ripetere anche `node prove/passo-pista.mjs`, `node prove/gesti-pista.mjs`, `node prove/presa-pista.mjs` e `node prove/appoggi-pista.mjs`. Su Pixel controllare il cambio di spigolo e l'uscita verso la sosta con più sciatori vicini. I test numerici non misurano il costo grafico effettivo sul telefono.

Usare lo stesso `prove/gesti-pista-studio.mjs` aggiornato con il server precedente e quello nuovo, uno alla volta.

```sh
CELLE='[["scuola",151,-16,3.8,1,1],["paralleli",61,-16,3.8,1,1],["arco",37,-16,3.8,1,1],["arco",1,75,3.8,1,1],["arco",37,75,3.8,1,1],["arco",109,-22,3.8,1,1]]' PORTA=5420 CHROME=/percorso/chrome node prove/gesti-pista-studio.mjs prove/uscite/angoli-dopo.jpg
```
