# Postura del giocatore con leva, prova isolata

Base 57d4ff06 con origin/main 01fb7b9e, unione f704e702. Proposta da origin/claude/spigolo-cadute a1f3fbf8, diario/claude-cadute.md e src/postura.js. Le sovrapposizioni segnalano postura.js sui rami Claude cadute e mac-cadute. Nessun file di gioco modificato nella prova.

## Aggancio da valutare
In prove/mondo-postura-prova.mjs, proposta() sostituisce in memoria solo le due basi di piega e busto, sulla seconda importazione di anima.js. Per integrare, usare postura di Claude quando disponibile con la guardia this.gioco && posa.leva. Altrimenti usare esattamente i due valori di partenza, incluso il massimo fra busto misurato e soglia. Restano molla, spinta e tutti i contributi successivi. La funzione locale è la specializzazione della formula di Claude per leva attiva. Nessun filtro o stato nuovo.

## Riproduzione e misure
Node 24, dalla radice, node prove/mondo-postura-prova.mjs e poi node prove/mondo-postura-prova.mjs --inverti. Stessi risultati invertendo l’ordine sullo scheletro condiviso. Confronto di Anima.passo nello stesso quadro, anche alternando leva assente, falsa e vera. Identici tutti i valori di uscita nei 90 quadri fuori gioco e 60 in gioco senza leva. Identico lo stato degli animatori anche con la modifica attiva. Con leva si verificano anche le differenze attese prima delle saturazioni. Uovo pieno identico nei campioni.

Busto medio in gradi fra bacino e base del collo rispetto alla verticale locale, 30 Hz, 46 quadri per serie. In rettilineo e a uovo scheletro campionato ogni tre quadri. La curva inverte da −36° a +36°. Il salto comprende carica, parabola di 0,8 s e atterraggio. Due colpi accodati per serie di spinta.

| m/s | dritto | curva | spinta | uovo | salto |
|---|---|---|---|---|---|
| 3 | 19,8 → 9,7 | 21,1 → 13,0 | 30,5 → 20,5 | 53,6 → 53,6 | 23,2 → 13,2 |
| 7 | 19,8 → 11,3 | 21,0 → 14,5 | 30,2 → 21,8 | 53,6 → 53,6 | 23,3 → 14,9 |
| 11 | 20,4 → 15,0 | 21,7 → 18,2 | 28,2 → 22,8 | 53,6 → 53,6 | 23,9 → 18,6 |
| 16 | 21,2 → 18,0 | 22,4 → 21,2 | 28,9 → 25,9 | 53,6 → 53,6 | 24,7 → 21,6 |

## Rischi
- Attacchi invariati. In curva a 3 e 7 m/s lo scarto massimo fra caviglia risolta e bersaglio dello scarpone passa da zero a 3,81 e 2,07 mm. In salto a 3 m/s passa da 6,37 a 7,40 mm al quadro 8, poco dopo lo stacco. La soglia di prova di 10 mm intercetta solo errori grandi.
- Sommando le due punte sotto 31 mm locali durante spinge > 0,74 si passa da 11 a 8 campioni a 3 m/s e da 10 a 8 a 7 m/s. A 11 e 16 m/s restano 8. Sono campioni di prossimità, non un conteggio di piantate. Entrambi gli impulsi fisici scattano.
- Prima di integrare controllare in particolare sostegno nella spinta lenta, gamba esterna e stacco. Verificare anche la transizione fra leva e fotocamera, che è immediata e può produrre uno scatto visivo. La guardia vale per ogni posa con leva, anche eventuali altri attrezzi.
- Simulazione locale su piano con comandi e scheletro reali ma ingressi sintetici, senza acquisizione video, pendio irregolare, dinamica completa, tavola o render. L’uguaglianza fotogramma per fotogramma riguarda Anima, non misura la latenza del dispositivo.
