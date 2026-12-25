# Cantiere: chi sta facendo cosa

Più lavori vanno avanti insieme, ognuno sul suo ramo. **Prima di ogni passo nuovo e prima di consegnare: `git fetch` e unire `origin/main`**, poi rileggere questa pagina. Chi ha bisogno di una cosa che è di un altro la usa se c'è già, altrimenti lascia un aggancio piccolo; non la rifà.

## Già su `main`
- Lettura del corpo (`corpo.js`, `segui.js`, `gesti.js`), snowboard e joystick (`tavola*.js`, `comandi`, `scelta.js`), sciatore nuovo con tuta (`atleta.js`, `sciatore.js`), rifugi e paese secondo giro, archi, cartelli, macchine e snowpark (`segnali.js`, `gare-aperte.js`).
- Orizzonte vero fino a 60 km (`orizzonte.js`, dati Copernicus) e aria limpida: la foschia di tutto il mondo aperto sta solo in `cielo.js`.

## Di chi è
| Parte | File principali | Ramo |
|---|---|---|
| Sci, tavole, bastoncini, scarponi | `tavola-3d.js`, `attrezzi.js` | peaceful-heisenberg |
| Stanchezza, soldi, cibo, notte, morte, contenuto dello zaino | `sopravvivi.js`, `zaino.js`, `dispensa.js`, `cibi.js`, `scelta-corpo.js` | upbeat-fermat |
| Animali, lupi compresi, col loro sangue | `animali*.js` (`mondo.animali`) | bold-curie |
| Armi, palle di neve, sangue delle persone, folla che scappa, carabinieri | ramo suo | brave-franklin |
| Incontri, facce, missioni, storia | `volti.js` e file suoi | trusting-cray |
| Corpi e vestiti delle persone, capelli, feste | `persone*.js`, `capelli.js` (`mondo.persone`) | stoic-mendel |
| Archi e cartelli, caschi, occhiali, cappelli, modello dello zaino, paline | `segnali.js`, `caschi.js`, `zaini.js` | ecstatic-brown |
| Luce, cielo, neve, aspetto delle montagne, aria | `luce.js`, `aria.js`, `cielo.js`, `rilievo.js` | gallant-tesla |
| Rifugi e case in rilievo | `rifugi*.js`, `casa.js` | adoring-knuth |
| Livelli di grafica e avvio | `qualita.js` | in casa, arriva su `main` |
| Funivie, seggiovie, stazioni | `impianti.js`, `stazioni.js`, `veicoli.js` | in casa, arriva su `main` |
| Riconoscimento: soglie dei gesti e filtri | `corpo.js`, `gesti.js` | in casa, arriva su `main` |

## Regole comuni
- Un aspetto solo per tutti: su PC più fine, sui telefoni forti quasi uguale, sui deboli più leggero. I numeri in una tabella per livello.
- File condivisi (`main.js`, `scena.js`, `aperto.js`, `mondo.js`): poche righe d'aggancio, il resto nei propri file.
- Nomi dei file nuovi: guardare prima che nessun altro ramo li usi già.
