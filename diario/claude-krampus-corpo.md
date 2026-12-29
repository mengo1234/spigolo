# Corpo dei Krampus (parlato, 29 dicembre 2026, sera)
Ramo `claude/spigolo-krampus-corpo`. File: `src/krampus-corpo.js`, `public/krampus/` (20 MB, si carica solo la maschera di chi nasce), attrezzi in `strumenti/krampus/`.
**Stato: visti nello studio solo i primi due, in versione da correggere. In partita niente.** Gli altri cinque sono solo provati a conti.

    const k = await KrampusCorpo.nasce('murl', mondo)   // murl vroni zottel zack perchta ploff lumpi; null se la gente ha finito i posti
    scena.add(k.gruppo)                                 // sposta e gira k.gruppo
    k.P.azzera(); …gesti su k.P (una Posa)…; k.P.avanti(); k.passo(dt, metriDallaCamera, { detto, vento })
    k.suona = (quale, forza, campana) => {}             // un campanaccio ha battuto davvero
    k.libera()

- **gesti:** stessa Posa della gente. Non girate mandibola e viso: ci pensa `detto`. I campanacci sono pendoli mossi dal corpo: `campane.avanti/.lato` non serve.
- **audio:** `suona` arriva solo quando il battaglio tocca; forza 0..1; `campana.nome` = ferro, ferroPiccola, bronzo, bronzoPiccola. Fermo = silenzio.
- **trama:** la maschera è di legno: sorriso e rabbia non la cambiano, si apre solo la mandibola. L'umore va detto con testa e corpo.
- Maschere: Murl corna da montone, Vroni lingua lunga e un corno spezzato, Perchta vecchia col naso adunco, Zottel mascella e zanne, Zack pallido con le corna a spirale, Ploff muso di capra e cinque campane, Lumpi giovane e sdentato.

## 29 dicembre, 18:25: secondo giro nello studio (Murl e Vroni)
Visto: legno, occhi, denti, corna, pelo bicolore, cinturone e campanacci buoni. Corretto dopo, **da rivedere**: la criniera lasciava scoperta la nuca (ora in mezzo cade indietro, con curve morbide); le briciole di neve sui guanti scuri sembravano macchie (guanti col pelo corto).
Costo misurato, 1280x720, PC occupato anche da altri: Vroni 16,8 ms a 1,5 m, 17,5 a 5 m, 3,4 a 12 m, 2,8 a 25 m. Da 1,5 a 5 m non cala, quindi non sono i pixel: il corpo fine sotto il pelo restava acceso fino a 9 m. Ora solo sotto 1,6 m; ciocche ordinate dall'alto; ombra col 10% delle ciocche. **Da rimisurare**, il foglio dei costi dice anche quanto pesa ogni pezzo.

## 30 dicembre, 0:15: le altre sette, nello studio (Linux di GitHub, giro 52623793871)
Viste **nello studio, non in partita**: Burga, Vigil (schiena non più blu-nera), Hias e Hois (gemelli allo specchio), Gidi, Urschl, Nandl, più Zottel corretto. `alleggerisci.py` riscrive le immagini a qualità 75: tutta `public/krampus` è 27,6 MB (limite 30).
Aperto: Gidi visto di lato e da dietro ha la punta di un corno piatta come un disco; Urschl quasi nera da dietro; costo ancora 9,4 ms a 1,5 m e 2,2 oltre 12 m (misura vecchia di Murl), il limite è 2 ms per tutto il villaggio.
