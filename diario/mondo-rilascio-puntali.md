# Rilascio dei puntali in accelerazione

Ramo codex/mondo-rilascio-puntali da 7f73e8e1. Preflight con novita.sh, main compreso, CANTIERE, PR e sovrapposizioni Claude. Unico sorgente modificato src/ik-puntali.js. Copione su ramo distinto codex/mondo-quarto-colpo a32fb2ed.

Con la presa quasi al limite di velocità, al quarto colpo restavano pochi campioni per annullare la correzione prima dei 7 m/s. Al secondo colpo pesava anche il recupero orizzontale. Ora il puntale si prepara durante la discesa in posizione arretrata e leggermente esterna, campionando la neve nel punto spostato. La velocità all'inizio della presa determina quanto trattenere lo scarto iniziale e quando liberare la punta nelle due direzioni. A velocità elevata il rilascio orizzontale va da 17 a 56 ms. Restano il limite a 7 m/s, la presa solidale, le lunghezze e i limiti articolari. Nessun filtro sul comando o sulla camera.

## Riproduzione

Node 24 con storia git disponibile, incluso e20e868e di origin/codex/mondo-recupero-ik. La prova importa in memoria il banco di Pascal e rilegge l'IK originale con git show. Eseguire in serie dalla radice.

```sh
for hz in 30 60 120; do
  node --max-old-space-size=320 prove/mondo-rilascio-puntali.mjs "$hz" || exit 1
done
node --max-old-space-size=320 prove/mondo-ik-puntali.mjs
node --max-old-space-size=320 prove/mondo-deriva-puntali.mjs
node --max-old-space-size=320 prove/mondo-deriva-puntali-racines.mjs
node --max-old-space-size=320 prove/mondo-neve-puntali.mjs
```

Massimi delle rotazioni complete in °/s su entrambi i lati, Cresta e Fuorivia, profili +1 e −1. Per ogni osso le colonne seguono 9dd547fa, 7f73e8e1 e questo ramo.

Hz | Omero senza IK | IK | Qui | Avambraccio senza IK | IK | Qui
---|---:|---:|---:|---:|---:|---:
30 |429,03|532,98|467,91|462,31|508,90|470,54
60 |428,93|553,76|459,29|462,66|635,79|517,26
120 |429,26|559,30|509,91|464,45|756,02|521,13

Fuorivia +1, secondo colpo sinistro ai quadri 38, 75 e 150, omero a 416,09 / 414,54 / 412,79 °/s. A 120 Hz il nuovo massimo dell'omero è a destra al 310 su −1. Al 316 a sinistra su −1 l'avambraccio scende a 513,70 °/s, il massimo passa al +1. A 60 Hz controllare ancora il 159 su +1.

Passano 27 interruzioni, uguaglianza del recupero dalla fase 0,54, lunghezze, assenza di penetrazioni e contatto entro 1 mm agli impulsi. Minimi polso e gomito dal ginocchio 318,612 e 576,969 mm. A 120 Hz il minimo del polso torna a 320,259 mm da 320,918. A 60 Hz restano 187 campioni nelle finestre di dieci quadri, primo intervallo con XZ fermo entro 0,001 mm in tutti i 32 appoggi. Picco per passo 47,79 → 46,70 mm, rotazione relativa polso intorno agli impulsi 4,34°. Su Saxner II cammini 37,22 / 6,10 e 26,66 / 29,14 mm.

Il rilascio anticipato lascia più corsa tangenziale. Intervalli bloccati 78 → 72, percorso massimo 101,75 → 114,40 mm. I picchi restano sopra 9dd547fa che perdeva il quarto appoggio. Restano da vedere sul Mac gli ingombri di manica, guanto, asta e lacciolo e la leggibilità del rilascio. Il copione a32fb2ed copre 60 Hz, gli indici a 120 Hz sono del banco numerico. Nessun browser, workflow o Mac avviato.

Superate anche mondo-appoggio-giocatore, mondo-spinta-gioco, mondo-spinta e mondo-polsi.
Verificato anche il copione a32fb2ed caricato in memoria in modo secco contro il presente ramo. Quota al 155 da 0,156 a 0,297 mm e XZ al 156 sotto 0,001 mm nei quattro casi. Separazione in proiezione delle ginocchia almeno 130 px in una delle viste.
