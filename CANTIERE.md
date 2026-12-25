# Cantiere: chi sta facendo cosa

Più lavori vanno avanti insieme, ognuno sul suo ramo. **Prima di ogni passo nuovo e prima di consegnare: `git fetch` e unire `origin/main`**, poi rileggere questa pagina. Chi ha bisogno di una cosa che è di un altro la usa se c'è già, altrimenti lascia un aggancio piccolo; non la rifà.

## Già su `main`
- Lettura del corpo (`corpo.js`, `segui.js`, `gesti.js`), snowboard e joystick (`tavola*.js`, `comandi`, `scelta.js`), sciatore nuovo con tuta (`atleta.js`, `sciatore.js`), rifugi e paese secondo giro, archi, cartelli, macchine e snowpark (`segnali.js`, `gare-aperte.js`).
- Caschi, occhiali, copricapi, zaini e cubo di ghiaccio (`caschi.js`, `copricapi.js`, `zaini.js`, `ghiaccio.js`).
- Orizzonte vero fino a 60 km (`orizzonte.js`, dati Copernicus) e aria limpida: la foschia di tutto il mondo aperto sta solo in `cielo.js`.

## Di chi è
| Parte | File principali | Ramo |
|---|---|---|
| Sci, tavole, bastoncini, scarponi | `tavola-3d.js`, `attrezzi.js` | peaceful-heisenberg |
| Stanchezza, soldi, cibo, notte, morte, contenuto dello zaino | `sopravvivi.js`, `zaino.js`, `dispensa.js`, `cibi.js`, `scelta-corpo.js` | upbeat-fermat |
| Animali, lupi compresi, col loro sangue | `animali*.js` (`mondo.animali`) | bold-curie |
| Armi, palle di neve, sangue delle persone, folla che scappa, carabinieri | ramo suo | brave-franklin |
| Incontri, facce, missioni, storia | `volti.js`, `corpo-attore.js` e file suoi | trusting-cray |
| Corpi e vestiti delle persone, capelli, feste | `persone*.js`, `capelli.js` (`mondo.persone`) | stoic-mendel |
| Archi e cartelli, caschi, occhiali, cappelli, modello dello zaino, paline | `segnali.js`, `caschi.js`, `zaini.js` | ecstatic-brown |
| Luce, cielo, neve, aspetto delle montagne, aria | `luce.js`, `aria.js`, `cielo.js`, `rilievo.js` | gallant-tesla |
| Rifugi e case in rilievo | `rifugi*.js`, `casa.js` | adoring-knuth |
| Livelli di grafica e avvio | `qualita.js` | in casa, arriva su `main` |
| Funivie, seggiovie, stazioni | `impianti.js`, `stazioni.js`, `veicoli.js` | in casa, arriva su `main` |
| Riconoscimento: soglie dei gesti e filtri | `corpo.js`, `gesti.js` | in casa, arriva su `main` |

## Pronto altrove, non ancora su `main`
Se ti serve, unisci quel ramo nel tuo (`git merge origin/claude/<ramo>`); non rifarlo. Rami completi: `git branch -r`.

| Ramo | Pezzi nuovi in `src/` |
|---|---|
| stoic-mendel | `persone*.js`, `movimenti.js`: corpi, vestiti e mosse della gente; `terrazza.js`, `follie.js`: le feste; `sci-fermi.js`: sci e tavole posati nelle rastrelliere (`sci(n)`, `tavola(n)`, chi ha modelli migliori può sostituire le due funzioni); `lanterne.js`: luci della sera (`festa.sera`); `caschi-gente.js`: i pezzi migliori entrano in `caschi.js` |
| peaceful-heisenberg | `attrezzatura.js`, `attacchi.js`, `scarponi.js`, `attrezzi-*.js`, `figurine.js`: sci, tavole, attacchi, scarponi e la loro scelta nell'armadio |
| bold-curie | `animali*.js`: la copia buona degli animali. brave-franklin e upbeat-fermat ne hanno una loro copia: si riallineano a questa |
| brave-franklin | `armi*.js`, `granate.js`, `sangue.js`, `ferite*.js`, `panico.js`, `inseguimento.js`, `carabinieri.js`, `mezzi.js`; `corpo-vero.js`: il corpo di stoic-mendel per chi scia vicino |
| upbeat-fermat | `sopravvivi.js`, `fiato.js`, `dispensa.js`, `cibi.js`, `zaino.js`, `locanda.js`, `bancone.js`, `oste.js`, `lavoretto.js`, `notte.js`, `finale.js` |
| trusting-cray | `storia.js`, `incontri.js`, `dialogo.js`, `personaggi.js`, `volti.js`, `attori.js`, `corpo-attore.js` (i corpi della gente per chi parla), `comparse.js`, `figure.js` (disegni delle scelte) |
| gallant-tesla | `luce.js`, `aria.js`: sole, cielo e luce a ogni ora; `rilievo.js`, `lontano.js`, `suolo.js`, `ombre-lontane.js` |
| adoring-knuth | `fabbrica.js`, `muri-forme.js`, `pezzi.js`, `occlusione.js`, `edifici-livelli.js`: muri, tetti e finestre in rilievo |
| in casa | `qualita.js` (livelli), `materia.js`, `grana.js`, `barriere.js`, `officina.js`, nuove soglie dei gesti |

### Incroci da rispettare
- Persone: chi modifica `persone*.js` lo fa sul ramo stoic-mendel; gli altri le usano e basta.
- In `persone-corpo.js` ci sono già la `banda` della divisa, `taglia` (toglie quello che sta sotto la giacca) e 188 posti; per le macchie `GANCI.push(insanguinaOssa)` invece dell'import diretto. Chi si unisce tiene la versione di stoic-mendel.
- Caschi e occhiali: un sistema solo, `src/caschi.js`. Da stoic-mendel sono entrati il casco `jet`, gli occhiali `classici`, la lente `ARANCIO`, il cinturino chiuso per chi ha il collo nudo (`mento`) e la correzione delle lenti bianche; `copricapi.js` ha il dettaglio 3 per la folla; `zaini.js` ha `zainoFermo()`. Confronti in `prove/fogli/caschi-confronto-*.jpg`.
- Berretti e fasce di maglia: un insieme solo, `src/berretti.js`. La gente li prende con `LANE` (`persone-guardaroba.js`, modello e colori) e `spec.lana`; il berretto scolpito di `persone.bin` resta solo oltre i 50 m (`da: 3`), con gli stessi colori. Colbacco, tirolese, corna e marmotta restano di stoic-mendel. I capelli con `lana` stanno schiacciati sotto l'orlo (`cuciPiano`). Confronto in `prove/fogli/berretti-confronto.jpg`.
- Gente in pista da vicino: `src/corpi-pista.js` mette il corpo di `persone-corpo.js` a chi scia o sta fermo entro 14–18 m (quanti e fin dove: `QUALITA_PISTA`), con sci, tavola, casco, zaino e colletto; da lontano resta la figura leggera di `folla.js`. Chi ha `n.azione` o `n.ossuto` lo veste `corpo-vero.js` di brave-franklin, che ha inventato il metodo dei punti: quando i due rami si uniscono, `CorpiVeri` può prendere da qui attrezzi, tavola e `colletto`. Prova: `prove/corpi.mjs`; confronto in `prove/fogli/gente-da-vicino.jpg`.
- Animali: si modificano solo su bold-curie.
- Notte: `notte.js` decide quando e quanto; la luce a quell'ora la calcola `luce.js`, quando c'è.
- `officina.js` è dei livelli di grafica (prepara le figure in secondo piano): quello degli edifici prende un altro nome.
- Ordine di unione previsto: lavori in casa, gente e caschi, sci e scarponi, animali, armi, stanchezza, storia, luce, edifici.

## Regole comuni
- **Non si perde lavoro di nessuno.** Se due chat hanno fatto la stessa cosa, si confrontano le due versioni fianco a fianco, il meglio di ognuna finisce in una sola e si toglie solo ciò che è davvero ripetuto. Prima di ogni unione o cancellazione si salva e si carica il proprio ramo; nella richiesta di unione, una riga per ogni scelta.
- Un aspetto solo per tutti: su PC più fine, sui telefoni forti quasi uguale, sui deboli più leggero. I numeri in una tabella per livello.
- File condivisi (`main.js`, `scena.js`, `aperto.js`, `mondo.js`): poche righe d'aggancio, il resto nei propri file.
- Nomi dei file nuovi: guardare prima che nessun altro ramo li usi già.
