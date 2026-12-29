# Lombare della sciatrice leggera

Ramo `codex/mondo-lombare-sciatrice` da `9851413d`. Preflight e ricontrollo con fetch, main incluso, novita.sh fuori repository, PR, sovrapposizioni, CANTIERE e diario locale. Nessuna modifica concorrente al dorso trovata. I rami orlo-curva, bacino-43 e rientro-braccia hanno lo stesso blob di partenza. Scritture di gioco limitate a `src/abiti-npc-lombare.js` e al raccordo in `src/dorso-sagome.js`.

## Diagnosi e taglio

Nelle macro 52458583440 a 0,85 m e ore 12 i lati mostrano piccoli incavi ma la parte centrale cambia poco fra le due curve. Alle 16, anche a 4 m, domina l'ombra. A 20 m il pannello occupa pochi pixel. Nel taglio precedente la torsione della curva standard spostava la quota della piega di appena 0,00845 per il coseno laterale, nulla al centro. La prima cresta era stretta e sbilanciata sempre verso lo stesso lato. Le sezioni intermedie e lontane saltano da 0,085 a 0,495 al centro. Le normali sono mediate sulla griglia, e nel fotogramma il peso della curva è solo 0,7.

La differenza fra lunghezze spalla-anca è circa 23 mm nella curva standard e si inverte col cambio di spigolo. Su quel segnale e sull'inclinazione del bacino la piega sale in diagonale dal centro al fianco corto. Una gola più bassa e una trazione larga sul lato opposto accompagnano la cresta. Intervallo aperto 0,21–0,55 sul retro, senza spostare l'elastico o la prima sezione soprastante a 0,20. La nuova funzione è valutata alla generazione delle pose. Nessun nuovo vertice, materiale, campionamento di texture o aggiornamento per fotogramma.

È un taglio condiviso dalla corporatura sportiva 2, quindi interessa anche altre sciatrici dello stesso modello, comprese le frenate inclinate. Il corpo con ossa rimane invariato. Le divise di servizio usano zaino esplicito, anche se false. Gli altri due profili di pattuglia e soccorritori in pista sono 4 e 0.

## Prove seriali Windows

`node prove/mondo-lombare-sciatrice.mjs` confronta 9851413d con le griglie dopo orloGiacca. Verifica anche le due curve con il costruttore reale di busto. Per 045 e 135 usa i pesi registrati in dopo-turchese-leggera.json (0,135 base, 0,70 curva, 0,165 posizione raccolta). La colonna angolare è la variazione massima della normale geometrica interpolata nella zona, non una misura fotografica.

| Livello | Spostamento massimo fianco corto nelle due curve | Variazione normale | Allungamento massimo su lati oltre 4 mm, intera prova |
| --- | --- | --- | --- |
| 0 | 7,11–7,12 mm | 7,38–7,45° | 8,08% |
| 1 | 6,44–6,45 mm | 0,91–0,92° | 7,61% |
| 2 | 3,33 mm | 0,50° | 3,76% |

Nessuna inversione nelle pose sci o nei 13 campioni di transizione per livello. Attive solo le pose sci 1, 2, 15, 16, 22 e 23. Confronti esatti superati su tutte le pose servizio per i tre tagli, soccorso della taglia 2 e serie sportive delle altre corporature. Invariati gli anelli dell'orlo in posizione. Sui livelli radi la media delle normali si estende alle file adiacenti.

Anche la prova combinata, con bacino-sagome.js di e6d4eaf2 e fianco-leggero.js di 7e4704dc caricati in memoria, passa senza integrazione di quei rami. `node prove/mondo-abiti-npc-leggeri.mjs` passa su 69 casi, margine minimo del banco 11,99 mm. `git diff --check` pulito.

Il banco storico `node prove/mondo-abiti-moto.mjs` si ferma alla riga 94 (1,918 mm contro zero). Proteggeva tutta la zona fino a 0,48 nell'intervento sulle sole scapole. È rimasto intatto. Nel confronto dedicato sono protetti il davanti, le posizioni fino a 0,21 e da 0,55, le divise e le altre corporature.

## Mac

Ripetere le viste di 52458583440 con la stessa camera e luce, sinistra, diritta e destra a 0,85, 2, 4, 8, 20 m e passaggio 045–090–135. Controllare scorrimento della piega, profilo delle cuciture, orlo e passaggio a 16 m. Il segnale misurato a distanza è modesto. Resta da controllare se le ombre del gioco lo rendono visibile. Nessun browser, render, workflow o build avviato qui.
