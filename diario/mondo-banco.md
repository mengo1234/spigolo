# Volto del protagonista in partita

Ramo codex/mondo-banco dalla base 09c0057d. Solo prova e diario.

Sul Mac, con CHROME impostato, ANGOLO metal e server sulla porta PORTA (5410 di default), eseguire lo stesso copione sulle due revisioni servite.

    node prove/mondo-banco.mjs prima
    node prove/mondo-banco.mjs dopo

La prova entra in partita libera Ultra nativa con joystick, con profilo temporaneo, aggiunge una barretta se manca e chiama Zaino.apri. Il ciclo di gioco muove mano e mandibola. Ferma il primo quadro di masticazione dopo 0,2 secondi dal suo inizio. Le due viste seguono lo stesso osso Head nella medesima posa. Il tempo effettivo può variare di un quadro fra le esecuzioni.

In prove/uscite/mondo si trovano prima-banco-fronte.jpg, prima-banco-tre-quarti.jpg e prima-banco.json, analogamente per dopo. Il JSON registra tempo, apertura, posizione delle labbra e pixel cambiati nel controllo di visibilità. Oltre al passaggio della testa nella camera principale, almeno 900 pixel su 96 × 96 attorno alle labbra devono cambiare nascondendo temporaneamente la testa. Il fotogramma di controllo viene scartato. La soglia va verificata sul Mac e non esclude coperture parziali.

Windows, senza browser. Sintassi Node e simulazione in memoria con camera e scheletro Three.js, proiezione delle due viste, rifiuto di volto coperto e gesto assente. Scatti effettivi e confronto demandati al Mac.

## Correzione del timeout Mac 52394275056

Alla riga 96 di be0406d7 il predicato aspettava Vita in Giretto. In main.js quel pulsante passa demo=true e vivi() in sopravvivi.js esce prima di costruire Vita. Anche con unâ€™istanza preesistente la demo spegne accesa. Zaino.passo collega tu tramite addosso solo quando la simulazione prosegue in scia. Il predicato terminava con dita.pronte, un booleano. Il blocco precedeva quel controllo.

fiato.mjs toglie demo e primi passi e avanza a mano. Qui si entra invece da aperta, lasciando al ciclo del gioco sia il morso sia il rilascio. Il solo waitForFunction rimasto restituisce un booleano e il suo handle viene liberato. Nei log [banco] si leggono valori scalari a ogni passaggio e ogni cinque secondi di attesa. Limiti di 90 secondi per caricamento e singola chiamata di protocollo, 120 per la partita, 20 per lo zaino, 30 per il morso e 40 per il rilascio. Demo, primi passi e morso perso interrompono la prova.

Dopo le foto si ripristina la camera e si lascia ripartire il ciclo. Il JSON include il controllo di un unico evento consuma per la barretta, mano nascosta e VisoMio a riposo. In uscita si rimuove lâ€™ascoltatore e si lascia lâ€™eventuale merenda interrotta.

Controllo Node in memoria con Fiato, Zaino e VisoMio del gioco, testa sostitutiva e ciclo simulato a 60, 20 e 10 Hz. Verificati collegamento al protagonista, primo morso, pausa, ripresa, una sola conclusione e ritorno a riposo. Restano da verificare sul Mac gli eventi della partita, la resa e i tempi reali.
