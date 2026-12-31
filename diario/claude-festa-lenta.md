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

- `fabbrica.js`, `negozio-stanza.js`, `scheda-libera.js`: le fotografie per i riflessi a passi. Una faccia nuova parte solo quando la scheda ha finito; quella per i vetri prima prova in piccolo i programmi mai visti, dieci per volta. Facce e stanza identiche a main (`prove/foto-vetri.mjs`, `prove/negozio-riflessi.mjs`).
- `tessili.js`: la coperta di lana in 44 passi, il più lungo 10 ms invece di 92 in un colpo (Node); stessa impronta di forma e colori.
- `copricapi.js`, `una-copia.js`: dei copricapi da festa il gioco tiene la sua copia (`resta`), invece di rileggerla dalla scheda (3 s in una sosta, giro 52789785731).

## Numeri sui Mac (Ultra 1920×1080, «prima» = `dcfd323de`)
Sosta più lunga di ogni arrivo alla festa, in secondi. La prova ci porta con un salto, quindi tutto il paese sale insieme: più duro che arrivarci sciando.

| giro | che cosa c'è in più | prima | dopo |
|---|---|---|---|
| 52781617944 | festa a un quarto del fotogramma, elenchi dei magri poco per volta | 13,0 · 26,5 · 15,0 | 17,2 · 10,5 · 15,4 · 8,8 · 15,2 |
| 52789785731 | riflessi a passi | 23,3 · 17,2 | 4,9 · 9,9 · 4,8 · 10,1 · 9,4 |
| 52796806723 | coperta e copricapi | 17,7 · 15,4 | 10,1 · 9,6 · 6,5 · 4,2 |

Il tempo fermo totale (somma dei fotogrammi sopra 250 ms) invece **non cala**: circa un minuto per arrivo prima e dopo. I lavori sono gli stessi, solo più spezzati.

Partenza da Rinner, 45 s di discesa (giro 52802465913), sosta più lunga: prima 11,6 · 1,3 · 1,0; dopo coi magri 7,4 · 3,4 · 3,2 · 1,5; dopo senza magri 2,8 · 2,8 · 2,6 · 3,4. Le aperture dello stesso giro diventano più veloci una dopo l'altra: fra prima e dopo qui non si può dire chi vince.

Fotogrammi al secondo col gioco in moto, in giri diversi: festa prima 3,5 e 3,5 (52775238058), dopo da 2,8 a 3,4; veloce prima 5,6 e 5,0, dopo da 4,3 a 7,6. **Nessun guadagno chiaro.** Spegnendo a turno magri e gazebi a scena ferma, i ms della scheda restano dentro lo scarto: il lavoro tolto (triangoli lontani) sui Mac non si vede.

## Scheda grafica persa
- Arrivi alla festa: dopo le correzioni 14 su 14 reggono (3 giri; coi magri 8, senza 6); prima 7 su 7. Nel giro 52775238058, prima di queste correzioni, il ramo l'aveva persa una volta alla festa; la mattina una volta nel giro 52767546336.
- Partenza da Rinner: nel giro 52796806723 una volta, coi magri accesi, la pagina si è riaperta da sola nei primi secondi. Può essere la scheda persa (`scheda-persa.js` riapre) o il server di prova: **non si sa**. Ripetuta otto volte (quattro coi magri, quattro senza) non è più successo.
- I magri restano accesi. Per spegnerli: `MAGRI.accesi` in `src/magri.js`. Alla festa la differenza fra le foto è pari al rumore; nella discesa cambiano circa mille punti su due milioni contro 450 di rumore, i più forti di 140 su 255: **le foto di Rinner e della terrazza le deve guardare la regia** (da qui non si scaricano).

## Prove
Giro 52796820986 su `209e053b`, tutto verde: costruzione, protetti-urti, bambini-salvi, festa-passi, magri, tele-lette, foto-vetri, visi-mischiati-conti, bancone-davanti, guardia-chiave, negozio-riflessi, una-copia; su Windows gente-compila (al massimo 15 immagini), tele-lette, foto-vetri. Dopo sono cambiati solo una prova e il diario. Con la consegna della sera (`claude/spigolo-consegna-3012-sera`) si unisce senza conflitti.

## Difetti che restano
- Arrivando alla festa con un salto, sui Mac due arrivi su quattro superano ancora gli 8 s: è il primo disegno di tutto il paese. Arrivarci sciando fino in fondo non è provato.
- Lavori ancora in un colpo: il copricapo a stambecco del negozio (`trameDa`), le forme degli scarponi in vetrina, qualche tavolo coi pelli alla Saxner (circa 0,1 s in Node, la prima volta).
- Un punto velato delle tele rilette può cambiare di 1 su 255.
- `prove/mascherine-vasche.mjs` è rossa anche senza queste modifiche.

## Da misurare sul PC (Radeon 890M)
- Peso della scheda, con le leve che spengono: `MISURA=1 NUOVE=consegna45.js POSTI=festa,veloce GIRI=12 node prove/fluido45.mjs consegna-leve "leve=main,senza-magri,senza-gazebi" fette`
- La sosta arrivando in paese sciando, e i fotogrammi al secondo a festa e veloce, contro `dcfd323de`: `node prove/spigolo-festa-lenta.mjs dopo` con `GIRI=tutto`, e lo stesso con `prima` nella cartella della mattina.

# 31 dicembre: le fermate rimaste a terrazza, veloce e festa

## I Mac di GitHub in quei momenti non misurano il gioco
Giro 53025832664, `prove/spigolo-festa-lenta.mjs` (giro «posti», gli stessi passaggi della partita di controllo). Accanto a ogni posto la prova cronometra un conto sempre uguale, fuori dal gioco, e guarda la memoria:
- meno di 220 MB liberi, da 0,4 a 2,3 GB su disco, carico fra 18 e 50;
- quel conto rallenta di 1,5-4 volte in mezzo e **fino a 33 volte** al peggio, proprio ai primi arrivi.

Così un lavoro piccolo sembra enorme: la prima persona di una festa costa 21 ms in Node e 5,7 s sul Mac (giro 53022728114); il passo più lungo del colbacco 8 ms, sul Mac oltre un secondo. **Le fermate di 2-4 s della partita di controllo non si possono leggere come fermate sul PC**, e anche i secondi della tabella qui sopra valgono solo come confronto grossolano. Da usare per i Mac: errori, schede perse, chi lavora. Per i secondi serve il PC.

## Che cosa è cambiato
- `sci-lasciati.js`: gli sci piantati vicino alle feste si costruiscono uno per volta, il più vicino per primo. Prima tutti insieme, e un modello nuovo costa fino a 49 ms in Node.
- `guardia.js`: se la coda della scheda è ancora piena si aspetta fino a un secondo e mezzo prima di chiederle qualcosa (prima quattro quadri), e i lavori in attesa non partono più a coda piena dopo mezzo secondo mentre si disegna. Un programma nuovo può comparire un po' più tardi.

Fotogramma più lungo nel giro 53025832664, main → ramo (due aperture): terrazza 10,1 → 2,9 e 5,4 s; veloce 2,5 → 2,1 e 2,4; paese 3,0 → 1,2 e 1,5; festa 5,4 → 2,4 e 4,4; terrazza la seconda volta 1,3 → 0,6 e 0,9. Main è stato provato per primo e una volta sola, con la macchina più in affanno: **non è una prova che il ramo sia più svelto**. Nessuna scheda persa, tre aperture su tre.

Prove: giro 53025844547, verde: costruzione, protetti-urti, bambini-salvi, festa-passi, magri, guardia-chiave, guardia-stadio, guardia-tiene, foto-vetri, gente-compila su Windows. Gli sci piantati che compaiono uno per volta: non visti in foto.

## Da misurare sul PC
Le fermate vere, posto per posto, con chi le causa: `GIRI=posti node prove/spigolo-festa-lenta.mjs dopo` (serve il server del gioco su PORTA).
