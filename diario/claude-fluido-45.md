# Ultra verso i 45 FPS sulla 890M (29 dicembre 2026)

Ramo `claude/spigolo-fluido-45-5e9000`, base `01fb7b9e`. PC vero: Ryzen AI 9 HX 370, Radeon 890M, Chrome su Direct3D 11, Ultra nativa, upscaling spento, quattro campioni, 1920 × 1080.
Banco: `prove/fluido45.mjs` (un comando, un turno), `prove/leve45.js`, `prove/vite45.config.js`. Risultati in `prove/uscite/fluido45/` (fuori da Git).

## File di `src` toccati

Nessuno finora.

## Quanto valgono le misure

Le altre chat lavorano sullo stesso PC. Nel primo giro il processore, tutto compreso, stava fra il 95 e il 130%. Scheda e processore si dividono gli stessi watt: lo stesso posto fermo passa da 23 a 39 ms di scheda (Saxner) e da 52 a 79 (bosco) senza che cambi niente. Perciò:

- le differenze valgono solo a coppie alternate, con e senza, nella stessa pagina;
- gli FPS in moto del primo giro sono **scartati** (in un caso 5 fotogrammi in 10 secondi, in un altro nessuno). Vanno rifatti a PC calmo: il banco adesso ferma il gioco, guarda quanto lavorano gli altri e aspetta.

Motion Assistant, che il 28 dicembre alzava il limite a 28 W, non risulta aperto. Non ho cambiato niente.

## Quanto pesa ogni parte (togliendola, solo per misura)

Millisecondi di scheda in meno, mediana di 12 coppie [quartili]. Le leve servono a capire dove guardare: nessuna è una proposta.

| Leva | Saxner | Bosco | Stazione | Festa |
| --- | --- | --- | --- | --- |
| niente (rumore) | 0,0 [-0,5 … 0,5] | 0,1 [-2,4 … 7,7] | -0,6 [-1,4 … 0,5] | -1,6 [-66,6 … 1,7] |
| senza ombra vicina | -1,2 [-26,9 … -1,0] | -4,5 [-20,1 … -0,3] | -14,3 [-15,9 … -12,2] | -16,8 [-19,3 … -7,2] |
| senza angoli | -2,0 [-3,2 … -1,7] | -2,3 [-3,4 … -1,7] | incerto | incerto |
| senza alberi vicini | 0,4 | -14,3 [-15,6 … -11,2] | -1,4 | 0,5 |
| senza alberi medi | -0,1 | -8,4 [-9,6 … -4,5] | -11,5 [-12,9 … -10,2] | incerto |
| senza gente | 0,1 | -1,2 | -18,5 [-20,3 … -17,4] | incerto |
| senza neve | -15,1 [-15,3 … -14,9] | -4,5 [-8,8 … -2,5] | -7,2 [-8,2 … -6,8] | -4,1 [-6,2 … -1,1] |
| un campione | -7,6 [-9,6 … -5,6] | -10,3 [-14,4 … -9,8] | -9,4 [-12,6 … -8,0] | -21,1 [-22,0 … -18,7] |

Rimbalzo, riflessi, bagliore e cielo valgono meno di 1 ms l'uno, oppure stanno dentro il rumore.

## Scartata: maschera RGB dei bordi su D3D11

`src/bordi-rgb.js` sul Mac toglie 28…69 ms di scheda. Sulla 890M con D3D11 non toglie niente: Saxner +0,04 [-0,11 … 0,52], bosco +0,19 [-0,60 … 0,59], stazione +1,39 [0,76 … 3,57], festa +2,89 [0,99 … 8,02]. In foto le differenze sono dentro il rumore (bosco 856 punti diversi su 2.073.600, contro 877 rifacendo la stessa foto). Resta spenta sul PC, com'è già.
