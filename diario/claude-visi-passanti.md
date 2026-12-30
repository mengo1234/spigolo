# Visi di tutta la gente (visi-passanti)

## Com'era: ventiquattro persone a caso, a 1 e 3 metri (giro Mac 52601016361), dal difetto peggiore
1. Tutti uguali: due visi d'uomo in tutto; le donne erano gli stessi, stretti, con labbra dipinte e occhi sbarrati.
2. Bambini: visi da uomo adulto su corpi piccoli.
3. Pelle di cera, bianca di gesso o arancione, guance bruciate dal sole, ombra nera sotto le sopracciglia.
4. Espressione imbronciata, sguardo fisso.
5. Nonne: lo stesso viso con le rughe disegnate.
6. Collo lungo e pallido.
7. Cappelli a calotta, ricci di fil di ferro, puntini di barba sul collo: sono di capelli, barbe e figure.

## Come funziona adesso
- Sedici forme di base (`strumenti/volti-nuovi/forme.py`) più naso, mandibola, zigomi, occhi, labbra, orecchie, peso, età, gobba e proporzioni da bambino. Ognuno ne mescola due o tre, con un filo di asimmetria; il dado è suo, quindi resta sempre uguale.
- La stessa somma piega sia la testa cucita nel corpo (`visi-forme.js`, per tutte le distanze) sia la testa da vicino (`visi-cuce.js`, `visi-vicini.js`): avvicinandosi la faccia non cambia. Distanza fra le due: mezzo millimetro in mezzo, 1,6 al 90% (2 nei bambini). Prova: `prove/visi-passanti-conti.mjs`.
- Da vicino al massimo 6 teste in Ultra, 4 in Alta, 2 in Media, 1 in Leggera, entro 4,4 / 4 / 3,4 / 2,6 metri. Foto e mosse una volta sola per tutti.
- Il programma di `persone-corpo.js` non è cambiato: la testa ha un materiale suo.
- La usano feste, terrazze, paese, sentieri (`persone.js`), chi scia (`corpi-pista.js`) e il corpo vero di pista (`corpo-vero.js`).

## Visto (studio su Linux di GitHub, `PARTI=voto,forme,caso,facce,casco`)
Prima e dopo, stesse sei persone, a 1, 3 e 8 metri, davanti, di lato e dietro, al sole e all'ombra, con e senza cappello; ventiquattro a caso a 1 e 3 metri.
Corretto guardando: pelle arancione, sopracciglia troppo basse (aria torva), angoli della bocca in giù, labbra troppo rosse su uomini e bambini, labbra gonfie nel sorriso, bambini che sembravano ragazzi di sedici anni, buco sulla nuca delle nonne, cranio che bucava i berretti sottili.

## Chi resta da portare ai corpi nuovi
Sono ancora sagome di `folla.js`, senza un viso vero nemmeno da vicino: chi è seduto su seggiole e cabine (`chi-sale.js`, `veicoli.js`, `impianti.js`), la fila e l'addetto (`figuranti.js`, `imbarco-npc.js`), chi guida auto, gatti e motoslitte (`auto.js`, `autisti.js`), la gente fissa di stazioni e missioni (`stazioni.js`, `scenografia.js`).
Hanno già il viso nuovo, perché passano da `persone.js`, `corpi-pista.js` o `corpo-vero.js`: chi scia, scuola sci, feste, terrazze, paese, sentieri, osti e camerieri, carabinieri in primo piano. Da vedere uno per uno in partita.

## Non visto
In partita niente: passaggio fra le due teste mentre ci si avvicina, chi parla, gli occhi in movimento.

## 30 dicembre
- Ogni gruppo ha il suo file (`visi-uomini.js`, `visi-donne.js`, `visi-bambini.js`; istruzioni in `visi-di.js`). Donne e anziani usano anche `visi-adulti.js`.
- Dentro ci sono i capelli folti e il ramo delle donne.
- Luce: tolti riflesso della neve e lume di sera messi a mano. Nel mondo aperto li dà già `luce.js`, con ombre e posti veri: contarli due volte accendeva i visi in ombra e di notte.
- Colbacco di pelo anche in cima e dietro. I peli sono stati spostati dalla fascia, che sta quasi tutta sotto la falda.
- Da misurare: quante teste da vicino e fin dove (`PARTI=quante`). La fa l'unione.

## 30 dicembre, notte: la biblioteca di teste (voto 5: «la forma, la pelle; i dodici molto meglio»)
- Dodici teste d'uomo nuove (`strumenti/volti-nuovi/uomini.json`, pacchetto `uomini`, 1,8 MB col campo) accanto alle otto che c'erano. I dodici restano fuori.
- Prima ognuno era la somma di due o tre teste: veniva un viso medio. Ora ha una testa intera e certe zone (occhi, naso, bocca, orecchie, mento) prese da altre, coi bordi fusi. Una zona presa da un'altra testa lasciava un gradino davanti all'orecchio e fra naso e bocca: `combacia` la sposta intera finché i bordi si toccano (stiramento massimo da 0,57 a 0,41; le teste intere arrivano a 0,31).
- `aggiusta` controlla nove misure contro le teste vere. Cento uomini: tutti dentro; i due più simili distano 1,05 mm in media quadratica.
- La pelle da vicino è `pelle-dodici.js`, lo stesso codice dei dodici, con i numeri di ognuno nella trama `viviT` (casella 13). Foto compresse BC7: 2048 punti in Ultra.
- `prove/luci-visi.mjs … accanto` mette gente comune (`tipo#seme`) e dodici nella stessa scena.
- Dopo il foglio accanto a Loris (barba rossa 8, biondo 7): spessore delle labbra, larghezza della bocca, sporgenza delle orecchie e guance si scelgono a misura (`misura-teste.mjs`), non a caso. Carnagioni intorno a quella dei dodici. Rosso al bordo dell'ombra dimezzato in `persone-corpo.js` (riga di `gSole`): faceva l'orlo rosso dietro il collo.
- Attenzione nelle foto: chi non si propone a ogni quadro torna al viso cucito. Nel primo foglio la barba rossa era la testa vera solo nella prima cella.

## 30 dicembre, mattina: il cambio a 4,4 m e gli anziani
- **Sembravano due persone** più per la pelle che per la forma: sul viso cucito `r8.jpg` portava il naso, la bocca e le pieghe della faccia di partenza, uguali per tutti, e `c8.jpg` una barba rasata dipinta. Ora il viso cucito degli uomini è legato punto per punto alla testa vera (`pari.mjs`, file `pari.json/.bin`), con foto e rilievo neutri (`c8`, `c9`, `r9`). `prove/visi-pari.mjs` misura la distanza zona per zona.
- **Se cambiano le teste** vanno rifatti `pari.mjs`, `pari-esporta.mjs`, `pari-foto.py`, `pari-vecchi.py`.
- **Anziani**: rughe, borse e pieghe del viso cucito (r8 e r11) stanno anche su `nonno_n.jpg` e `nonno_c.jpg`. Le occhiaie arancio della foto sono portate alla tinta della guancia. `MEDIE_ANNI` è giusta così: è la guancia, non la mandibola.
- **Rughe del viso cucito**: per gli uomini con ricetta seguono gli anni della ricetta, come la testa vera. Prima un trentenne poteva averne più di un sessantenne.
- **Occhi al cambio**: `PARI` in `visi-vicini.js` dice quanto chiudere le palpebre perché l'apertura sia uguale. Si controlla con `prove/due-teste.mjs`.
- **Le foto le fanno i Mac** (`prove/visi-passanti-fogli.txt`); il PC serve solo ai ms.
- **Donne**: nel gioco hanno ancora il viso di prima (`VISI_DONNE_PRIMA`).
- **Occhi**: marroni leggibili, pupilla nera, palpebra più alta. Il puntino del sole mancava perché l'occhio era una palla liscia e il riflesso finiva sotto la palpebra: ora la cornea sporge (`visi-vicini.js`, `d_ * 1.4`).
- **Iride**: il colore è uno solo, la tinta `P.viso + 2`, portata a una luce giusta da `irideUomo` (`persone-guardaroba.js`). La leggono il viso cucito e la testa vera; le tre foto dell'occhio danno solo il disegno.
- **Naso**: `mira` (`visi-forme.js`) sceglie larghezza, lunghezza e sporgenza a misura, fra la più piccola e la più grande delle teste vere. `visi-mischiati-conti` stampa le misure.
- **Attorno all'orecchio** la testa vera degli uomini prende la tinta dei capelli dove le ciocche non arrivano. La zona si misura dall'occhio (`fondo_`), perché le teste degli anziani stanno 3 cm più avanti.
- **Rughe al sole**: `pari-vecchi.py` scurisce il fondo delle rughe anche in `nonno_c.jpg`.
- **Resta**: la fronte cucita dei giovani è 15-35% più chiara; l'anello del collo degli anziani nel maglione; tutto visto solo nello studio.
