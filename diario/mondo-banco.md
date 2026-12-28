# Volto del protagonista in partita

Ramo codex/mondo-banco dalla base 09c0057d. Solo prova e diario.

Sul Mac, con CHROME impostato, ANGOLO metal e server sulla porta PORTA (5410 di default), eseguire lo stesso copione sulle due revisioni servite.

    node prove/mondo-banco.mjs prima
    node prove/mondo-banco.mjs dopo

La prova entra in Giretto Ultra nativo con profilo temporaneo, aggiunge una barretta se manca e chiama Zaino.apri. Il ciclo di gioco muove mano e mandibola. Ferma il primo quadro di masticazione dopo 0,2 secondi dal suo inizio. Le due viste seguono lo stesso osso Head nella medesima posa. Il tempo effettivo può variare di un quadro fra le esecuzioni.

In prove/uscite/mondo si trovano prima-banco-fronte.jpg, prima-banco-tre-quarti.jpg e prima-banco.json, analogamente per dopo. Il JSON registra tempo, apertura, posizione delle labbra e pixel cambiati nel controllo di visibilità. Oltre al passaggio della testa nella camera principale, almeno 900 pixel su 96 × 96 attorno alle labbra devono cambiare nascondendo temporaneamente la testa. Il fotogramma di controllo viene scartato. La soglia va verificata sul Mac e non esclude coperture parziali.

Windows, senza browser. Sintassi Node e simulazione in memoria con camera e scheletro Three.js, proiezione delle due viste, rifiuto di volto coperto e gesto assente. Scatti effettivi e confronto demandati al Mac.
