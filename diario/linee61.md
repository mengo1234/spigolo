# Giro 61 · Sciatori solitari

Base `158b1255`. Nuovo modulo `src/linee-sciatori.js`, prova `prove/linee61.mjs`.
Il coordinatore collega `latoSolitario(n, this, s)` in `AltriSciatori.lat` e
`cede = passoSolitario(n, this, d, dt, cede)` prima di `momento` in `scia`.

La nuova scelta di ampiezza e ritmo riguarda sole svolte future. La quintica di
`tecnica.js` resta quella che leggono il corpo, l'avanzamento e le previsioni.
Ogni persona conserva tecnica, estro, asimmetria e affaticamento. L'ampiezza
extra richiede spazio sul tratto davanti a sé. Se arriva un altro mentre la
curva è già tracciata, il velocista rallenta e continua a valere la precedenza
decisa da `Cervello`. Il modulo può solo ridurre il passo richiesto. Sono
esclusi gruppi, classi, tavole, bambini, soccorsi e ruoli o azioni speciali.

## Riproduzione

`node prove/linee61.mjs` ripete la stessa discesa su 30 m di larghezza per
36 identità a carattere, 400 m a persona. La fascia è la distanza fra i due
estremi laterali di ogni traccia, mediata fra le persone. Il passo è quello
richiesto prima dell'intervento del terreno e delle precedenze.

| Carattere | Fascia prima → dopo | Cambi per 100 m | Passo in m/s |
|---|---:|---:|---:|
| Imbranato | 23,23 → 26,35 m | 4,09 → 2,88 | 3,91 → 2,48 |
| Velocista | 8,38 → 21,55 m | 4,43 → 3,86 | 13,54 → 13,54 |
| Esperto | 7,83 → 3,57 m | 8,18 → 11,84 | 10,30 → 10,30 |
| Prudente | 22,95 → 10,53 m | 3,87 → 5,62 | 3,42 → 3,42 |

L'apertura media del principiante nella prova di posa passa da 0,888 a
0,918, misurando la somma dei pesi di spazzaneve centrale e laterali.
Il velocista passa da 0,18 a 0,46 m laterali per metro di discesa.
A fase iniziale identica il primo cambio cade in 10–16 tempi distinti su
16 sciatori per tipo, arrotondando a 1/15 s. Tra 12 Hz, 60 Hz e tempi misti
lo scarto massimo sugli istanti di inversione è 0,103 s in 45 secondi.
Controllati anche margini, derivata, raccordi, restringimenti, precedenze
e assenza di variazioni sulle traiettorie riservate.

Con i due agganci in memoria sul codice di gioco di `cdba799a`,
`prova(1.5, 11)` di `prove/gente-scende.mjs` simula 10,2 minuti sul monte.
Un urto tra sciatori vicino a chi gioca, varco minimo 5,9 m, zero blocchi,
uscite o bambini a terra. Il banco Node segnala che manca l'URL assoluto
dei corpi visivi e misura il movimento senza questi modelli.
Sul telefono verificare la lettura delle diagonali in mezzo alla folla e
lo spazzaneve da vicino. Su una pista trafficata il comportamento più
ampio cede volutamente il posto alla linea ordinaria.
