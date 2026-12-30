# Festa in paese e discesa veloce lente (30 dicembre, chat online)

Ramo `claude/spigolo-festa-lenta`. Prima = `dcfd323de` (la mattina). I ms dei Mac dicono solo chi è più lento, non quanto varrà sulla Radeon.

## Chi fermava il gioco
1. **Le tele di caschi e berretti rilette dalla scheda** (`gente-media.js`, `cuci`). Per ogni persona a media distanza `getImageData` aspettava tutta la coda della scheda. Sui Mac, 90 s di discesa: 21,7 s fermi sul ramo e 11,1 s sulla mattina (giro 52767546336), una volta 10,9 s in un fotogramma solo; nel giro 52775238058 la mattina ne perde 16,0. È vecchio, non è nato fra la mattina e main. È il candidato più forte per gli 8 s arrivando in paese, ma sul PC **non è provato**.
2. **I visi della gente nuova** (`visi-forme.js`, `misura`): rifaceva tutta la griglia del viso una ventina di volte per leggere otto punti. Arrivando alla festa sui Mac: 7 s in 90 (giro 52775238058, mattina).
3. **La terrazza montata in un colpo solo**: 2,7 s (misura della chat di prima).
4. **La neve sotto il banco del rifugio** (`bancone.js`, `neveVista`): 0,5 s in un colpo, online.
5. Domande alla scheda che aspettano la coda (`getParameter` a ogni immagine mandata a pezzi, e a ogni elenco di `magri.js`).

6. **Le fotografie per i riflessi**: quella per i vetri (`fabbrica.js`, sei volte tutto il paese) e quella del negozio (`negozio-stanza.js`, sei facce in un colpo). La coda della scheda si riempiva e il primo che le chiedeva qualcosa restava fermo: da 9 a 17 s per arrivo, sulla mattina e su questo ramo (giro 52781617944).

## Che cosa pesa
Fra la mattina e main la differenza che pesa sono edifici magri e gazebi leggeri, spenti su main. In discesa gli edifici lontani scendono da 912 a 90 mila triangoli. Alla festa contano poco: lì pesano corpi e vestiti (56% dei ms sulla 890M, misura vecchia), e su quelli questo ramo non toglie nulla.

## Che cosa è cambiato
- `tele-lette.js` + operaio: le tele si rileggono fuori dal filo del gioco. Punti pieni e trasparenze identici; un punto velato può cambiare di 1 su 255 (Chrome vero, Linux e Windows).
- `visi-forme.js`: le misure sommano solo le caselle che servono. 531 persone di nove tipi: stessa impronta sha1, da 108 a 1,1 ms a persona (Node).
- `festa.js`, `bancone.js`: montaggio della festa a passi (ramo `festa-passi`, unito), anche la ricerca delle maglie vicine e il banco. Da vicino un quarto del fotogramma: coi 25 ms fissi, a 3 fotogrammi al secondo la festa dopo 45 s non c'era ancora.
- `memoria-gl.js`: i numeri che three.js e noi chiediamo alla scheda si ricordano.
- `magri.js`: accesi; gli elenchi salgono al massimo un megabyte per disegno, chi non ci sta si disegna intero.
- `gradini-armi.js`: gazebi leggeri accesi (commit della regia).
- `persone-cose.js`: caschi con occhiali e berretti con mascherina in più passi.
- Pelle di pecora: i numeri di ogni ricciolo si tirano una volta sola, forma identica.
- `prove/consegna45.js`: le leve ora **spengono** magri e gazebi, perché sono accesi.

