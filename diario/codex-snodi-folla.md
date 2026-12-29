# Caviglie, ginocchia e braccia al rifugio

La punta dello scarpone ora si distende gradualmente prima di accogliere il peso. Quando cambia la seduta i piedi partono dalla loro posa reale, sfalsati di 36 ms. Dopo la caduta dalla panca resta attiva la molla delle braccia. Nel ripararsi le mani passano davanti al deltoide anche quando tornano lungo i fianchi.

`node prove/snodi-folla.mjs` controlla 14 articolazioni, due corporature e tutte le 29 azioni della folla in movimenti.js, con ingresso e uscita, a 30, 60 e 90 Hz. Picco della rotazione locale, normalizzato a un sessantesimo di secondo, nella stessa scena simulata.

| Azione | Prima | Adesso |
| --- | ---: | ---: |
| Alzarsi dalla sdraio | 218,63° | 20,39° |
| Alzarsi dopo l'angelo sulla neve | 247,58° | 21,39° |
| Sedersi e rialzarsi | 86,51° | 12,49° |
| Ballo | 47,77° | 17,57° |
| Paura | 68,80° | 31,31° |
| Ballo e caduta dalla panca | 143,30° | 54,69° |

Il valore normalizzato a 90 Hz può superare 180° anche se ogni rotazione misurata resta entro 180°. Resta brusco il ginocchio durante la caduta dalla panca. Sul telefono verificare soprattutto le transizioni tra seduta e fuga. Nessuna modifica alla lettura del giocatore.
