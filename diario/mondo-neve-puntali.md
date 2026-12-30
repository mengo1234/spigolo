# Neve sotto i puntali nella spinta automatica

Ramo sperimentale `codex/mondo-neve-puntali`. Prima Mac `09ec1d6e8d7b955c3823d81ea6ce92dbfcf7d571`, dopo la punta del ramo. Main 01fb7b9e compreso. Verificati novita.sh, CANTIERE del coordinatore, PR, sovrapposizioni e rami recenti Claude. Unico file di gioco modificato `src/sciatore.js`. Invariati camera, lettura del corpo, fisica, Anima e file cloud.

## Intervento

La posa a leva sugli sci fornisce già quotaAsta. In applica conservo il comando di ciascuna impugnatura prima del vincolo, soltanto nella fase bassa della remata del protagonista. In colloca, una volta orientato lo sciatore sul pendio, proietto sul piano locale degli sci la punta nominale e interrogo mondo.altezza una volta per lato attivo. Proietto lo scarto verticale sulla normale del piano, con tolleranza 0,1 mm e correzione limitata a ±16 mm. Ricalcolo la presa originale con la quota corretta e aggiorno anche il lacciolo e i riferimenti di mano e punta. Nessun aggiornamento aggiuntivo dei comandi, delle dita o degli sci. I dati della presa sono consumati nello stesso quadro prima di aggiornare le matrici.

Una prima variante interveniva anche quando il bastone era già sollevato e portava il picco del polso a 4,59°. La versione consegnata sfuma fra 6 e 15 mm di quota richiesta e lascia invariata la fase alta. Escluse anche prese speciali, caduta, seduta, mani vuote, tavola e distacco dal suolo.

## Confronto a 60 Hz

`prove/mondo-puntali-accelerazione.mjs` espone ora lo stesso percorso anche per il confronto, con opzione di osservare lo stato a ogni quadro. `prove/mondo-neve-puntali.mjs` carica lo Sciatore della base con git show e quello di gioco su disco. Quattro discese da 181 quadri per versione, Cresta e Fuorivia, profili +1 e −1 da 2,87 a 9,10°, accelerazione fisica da 2 a oltre 7 m/s. Impulsi 23, 66, 110, 155. Identici in tutti i quadri velocità, rincorsa, forza, fase, passi, tempo, quota richiesta e matrici mondo di gruppo, piedi e sci.

| Misura | Base | Variante |
|---|---:|---:|
| Campioni lato-quadro sotto neve | 53 | 0 |
| Minimo sui vertici, mm | −8,43 | +0,33 |
| Finestre senza campioni entro 1 mm su 32 | 12 | 8 |
| Massimo cammino in appoggio, mm | 231,63 | 228,91 |
| Massimo passo in appoggio, mm | 50,18 | 49,75 |
| Rotazione relativa massima del polso adiacente all’impulso | 4,34° | 4,34° |

Ai primi tre impulsi tutti i lati sono entro 1 mm dalla neve nel quadro dell'impulso. Il cammino considera solo coppie consecutive entro 1 mm. Cambiando durata del contatto alcuni totali crescono, ad esempio Cresta −1 lato 1 al secondo colpo da 31,14 mm su due campioni a 161,11 mm su otto. La correzione verticale non blocca la deriva tangenziale.

Quarto impulso verificato con uguaglianza completa delle tracce dal quadro 147 al 168, comprese punte e polsi. Restano le otto finestre sollevate della dissolvenza a 6,63–6,94 m/s, con 15,31–31,18 mm di distacco al quadro 155. Nessun anticipo o ritardo aggiunto. Altri 100 quadri esclusi su pendio curvo con identità delle trasformazioni di guanti, polsi e bastoni e dei riferimenti di presa. Verificate anche le braccia webcam simulate.

## Prove seriali superate con Node 24 su Windows

```sh
node --max-old-space-size=320 prove/mondo-neve-puntali.mjs
node --max-old-space-size=320 prove/mondo-appoggio-giocatore.mjs
node --max-old-space-size=320 prove/mondo-spinta-gioco.mjs
node --max-old-space-size=320 prove/mondo-spinta.mjs
node --max-old-space-size=320 prove/mondo-polsi.mjs
```

Conservate le soglie sul piano inclinato, incluse frequenze 30/60/120 Hz e prove di velocità. Nessun browser o workflow. Su Mac controllare di profilo i quadri 23–30 e 66–74, e il rilascio del quarto colpo. La misura riguarda i vertici su superficie analitica, con una sola stima sotto ogni asta. Restano da verificare la neve renderizzata, i dossi più corti, la fresca e il costo in gioco. Nessuna misura della latenza fisica.
