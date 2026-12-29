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
