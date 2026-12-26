# Pantaloni al rifugio e all'après-ski

A persone: in `src/persone-corpo.js` tre righe per conservare le coordinate della pezza dopo il rialzo del cavallo e applicare `src/strati-gambe.js` ai soli calzoni con quel rialzo. Restano il taglio di `taglio-gambe.js`, i dettagli delle ghette, il movimento degli orli e le pieghe dello shader. Il capo dei figuranti in discesa ha un raccordo suo in `corpi-pista.js` e resta invariato.

Il cartamodello di festa risaliva fino a 17 cm fra le gambe, mantenendo nello stesso punto l'influenza della tibia. Piegando il ginocchio tirava la parte interna della coscia. Nelle maglie più lontane alcuni punti della cintura seguivano la tibia. Alla caviglia arrivava anche parte del movimento dell'altra gamba.

Ho ridistribuito i pesi dopo il taglio, prima dell'adattamento alla corporatura. Il lembo interno passa progressivamente da una coscia all'altra e al bacino, la rotula esterna conserva il profilo dei pesi di origine. Il bordo basso segue il piede intorno al malleolo e la tibia sopra il gambetto. Sono sempre quattro pesi per vertice, calcolati alla cucitura. Stessi triangoli, attributi e costo per fotogramma.

## Confronto

`node prove/strati-gambe.mjs` controlla quattro abiti e quattro livelli di dettaglio, sei istanti per movimento, con le matrici che il gioco invia alla scheda. Sul codice precedente si usa lo stesso file con `--misura`. Base di confronto 0eddd6d.

| Movimento | Lati oltre il doppio prima | Dopo | Allungamento massimo prima | Dopo |
| --- | ---: | ---: | ---: | ---: |
| Seduto a tavola | 12.200 | 0 | 6,95× | 1,90× |
| Ballo | 9.968 | 0 | 11,28× | 1,95× |
| Piegamento | 14.808 | 0 | 9,04× | 1,64× |

Ogni riga conta 307.896 lati di triangoli della zona fra 66 e 78 cm, da almeno 2 mm in posa di riposo. Si contano le occorrenze nei triangoli, comprese quelle condivise. Il massimo trascinamento dovuto ai pesi di tibia oltre 67 cm scende da 112,16 mm a zero. Fra 21,2 e 27 cm la ghetta segue il gambetto senza scarto nella posa di base, anche sui 9.168 campioni degli inserti per movimento. Il confronto isola la deformazione dovuta alle ossa prima delle pieghe e del vento. Verifiche complementari con `ghette-festa`, `gambe-pista` e `appoggi-ballo`.

## Foto e limiti

```sh
PORTA=5420 L=610 A=620 node prove/persone-studio.mjs prove/strati-gambe.studio prove/uscite/strati.jpg 3
```

Stessa panca, piega e sequenza sul ritmo a due distanze. Usare lo stesso copione sulle due revisioni. Le misure locali non comprendono le ultime deformazioni dello shader. Restano da controllare dal vivo il lembo posteriore sopra la panca, la piega in controluce e il cambio fra i livelli sul Pixel.
