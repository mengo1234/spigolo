# Raccordo dei passanti e dei gesti nei rifugi

A persone: modifica in `src/persone.js` circoscritta a `Persone.muovi`, al suo aggiornamento del gesto e al raccordo delle pose. Materiali, modelli, repertorio dei gesti e strumenti di confronto generali restano al gruppo Windows. Base 3a1b920a, riallineata a 4f857d66 con le note del cantiere.

Quando un intervallo superava 120 ms, il personaggio perdeva la parte di strada eccedente. Fra due calcoli della posa intera rimanevano fermi anche lo scheletro e gli oggetti in mano. Ora la camminata visibile, i primi piani, la fuga, i copioni e le prese visibili seguono il tempo del fotogramma. Dietro la camera resta l'aggiornamento diradato, con recupero del tempo al rientro. Per il ballo sul posto distante si raccordano le rotazioni locali lungo l'arco breve e la posizione del bacino. La gerarchia ricostruisce le articolazioni prima di calcolare le prese.

## Confronto Node

`node prove/raccordo-folla58.mjs` controlla 39 sequenze da 30 s. Per misurare il prima, aggiungere come primo argomento il percorso della copia 3a1b920a. Con una copia sparsa indicare in DATI la radice della copia che contiene public. Il copione condiviso in `prove/folla58-copione.js` usa il vero movimento di una persona in isolamento, senza imprevisti e ostacoli.

Qualità media a 60 Hz. In ogni cella prima → dopo. I fermi sono matrici identiche fra due quadri su 1.800. Le ultime tre colonne riportano i massimi fra quadri consecutivi sul percorso, sulle articolazioni locali e sulla rotazione della mano destra.

| Azione e distanza impostata | Fermi | Avanzamento cm | Ossa cm | Polso ° |
| --- | ---: | ---: | ---: | ---: |
| Passo 5 m | 0 → 0 | 2 → 2 | 4,37 → 4,37 | 7,03 → 7,03 |
| Passo 20 m | 1.200 → 0 | 6 → 2 | 14,31 → 4,37 | 20,83 → 7,03 |
| Passo 60 m | 1.600 → 0 | 14,4 → 2 | 51,15 → 4,37 | 55,52 → 7,03 |
| Passo 150 m | 1.600 → 0 | 14,4 → 2 | 51,15 → 4,37 | 55,52 → 7,03 |
| Ballo 5 m | 0 → 0 | 0 → 0 | 10,34 → 10,34 | 12,42 → 12,42 |
| Ballo 20 m | 1.200 → 0 | 0 → 0 | 31,31 → 10,69 | 37,41 → 13,98 |
| Ballo 60 e 150 m | 1.600 → 0 | 0 → 0 | 73,92 → 11,89 | 91,87 → 16,28 |
| Ballo 5 → 150 → 5 m | 1.382 → 0 | 0 → 0 | 61,12 → 13,59 | 91,77 → 18,07 |
| Parla, brinda, beve 12 m | 900 → 0 | 0 → 0 | 13,19 → 6,83 | 13,54 → 6,80 |

A 150 m e 1,2 m/s, la strada torna da 28,8 a 36 m su media e da 19,872 a 36 m su leggera. Anche a 12 Hz e con intervalli fra 12 e 90 ms si percorrono 36 m su media, prima 25,92 e 24,336 m. Tornando a inquadrare il pedone ogni 62 fotogrammi irregolari, l'errore massimo sulla strada scende da 10,757 m a meno di un micrometro. Nel cambio di gesto il boccale passa da 9,94 a 5,03 cm di picco, con zero quadri immobili e scarto inferiore a 1e-6 sulla matrice di presa corretta per il sorso.

## Costo e limiti

Su Node 24, tempo CPU del thread per 24 persone a 60 Hz dopo 120 quadri di riscaldamento, media di 240 quadri. In terrazza mista 0,933 → 1,084 ms, tutte a 150 m 0,281 → 0,783 ms, dietro la camera 0,181 → 0,250 ms. Le pose complete per quadro passano rispettivamente da 10,18 a 13,17, da 2,7 a 7,33 e da 2,4 a 4. Prove aggiuntive passate con `passo-gente`, `passi-ballo`, `appoggi-ballo`, `gesto-sorso` e `cpu-festa`.

Il raccordo dei gesti lontani introduce fino a circa un intervallo di ritardo. Nei quadri da 90 ms il ballo può ancora muoversi molto, con un picco di 67,8 cm fra pose. Restano da verificare in gioco su Pixel il costo di aggiornamento della trama delle ossa, la cadenza nelle terrazze affollate e il ritmo rispetto alla musica.

## Ripresa mirata

In una copia di collaudo con il server già avviato sulla 5410, CHROME impostato e il commit precedente disponibile, eseguire in sequenza

```sh
git show 3a1b920a:src/persone.js > src/folla58-prima.js
PORTA=5410 AZIONE=passo METRI=150 node prove/folla58-film.mjs
PORTA=5410 AZIONE=brinda METRI=12 node prove/folla58-film.mjs
PORTA=5410 AZIONE=balla METRI=150 node prove/folla58-film.mjs
```

La prova scrive 120 JPEG per revisione a 60 Hz e i dati in `prove/uscite/fluido/folla-<azione>-<metri>`. A 30 Hz si vede il rallentatore a metà velocità. La distanza imposta il livello effettivo del personaggio, mentre la camera fissa ravvicinata rende leggibile lo scatto. La prova verifica che tempi, posizione della camera e livello coincidano. Il file temporaneo `src/folla58-prima.js` va escluso dal commit.

## Verifica indipendente su Mac

[Prova 52385493263](https://github.com/mengo1234/spigolo/actions/runs/52385493263). Su 119 intervalli a 60 Hz, passo e ballo a 150 m passano da 105 intervalli immobili a zero. Il passo avanza di 20 mm per quadro contro 0–144 mm. Nel brindisi a 12 m le soste del boccale passano da 60 a zero, il picco nel tratto ripreso da 20,72 a 10,37 mm. Nel filmato di confronto si fermano entrambe le riprese del passo al quadro 94 perché la camera fissa perde il passante più veloce.

Voto indipendente alla continuità 4,5 → 8/10. Braccia ancora rigide durante il passo e dita poco articolate sul boccale. Le riprese isolano i movimenti nel motore. Non misurano il costo di una terrazza piena su telefono. Superate anche avventura, salite, fiato, comandi e build. La prova Ultra55 di Claude sulle giacche riposte è già documentata come scartata. Nessuna sua modifica ai modelli è inclusa qui.
