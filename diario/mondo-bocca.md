# Bocca del protagonista al banco · 28 dicembre

Ramo codex/mondo-bocca, partenza 4f857d6627b38a78084807865bedc382534210e8. Originale recuperabile con git show 4f857d66:src/arcate.js. Commit «Unisci le gengive alle corone e chiudi i fianchi dei denti». Restano al coordinatore viso-mio.js, volti.js, ricerca, Blender, riprese, valutazione e pubblicazione.

## Geometria

In src/arcate.js le venti strisce separate diventano due arcate con una gengiva continua per lato di chiusura. I vertici dei festoni sono condivisi fino al colletto. Gli incisivi hanno margini diversi, i canini una cuspide e una cresta, i premolari un ritorno interno più spesso. Le facce laterali chiudono le corone, il fondo nella gengiva resta aperto. Colori per vertice dal colletto al margine, con sfumature distinte per smalto e mucosa. Forme e tinte sono stime artistiche sul modello esistente. Nessuna risorsa esterna.

Conservati i primi 480 vertici fissi e i successivi 480 mobili, la geometria condivisa con gli altri volti e il materiale esistente. Denti e gengive passano da 1400 a 1664 triangoli, 264 in più. La bocca con lingua e gola ne ha 2457. Nessuna nuova chiamata di disegno o texture. Deformazioni, pesi e normali continuano a essere generati da volti.js.

## Controlli ripetibili

Eseguire node prove/mondo-bocca.mjs senza argomenti. La prova monta VisoMio sul modello tu e percorre riposo, apertura, masticazione, sorso, sorriso e rilascio, 438 passi a 60 Hz. Sulla base falliva il controllo delle gengive, con 20 regioni separate. I colori distinguono le 20 corone dalle 2 gengive. Le connessioni degli indici verificano che ciascuna arcata sia un pezzo unico e che nessun triangolo unisca le due.

| Misura sul modello | Prima | Dopo |
| --- | ---: | ---: |
| Distanza minima campionata vertice–faccia fra corone opposte a riposo | 0,94 mm | 1,09 mm |
| Margine verticale minimo fra estremi delle due arcate | 0,018 mm | 0,328 mm |
| Margine verticale massimo in apertura | 22,98 mm | 23,32 mm |
| Variazione relativa massima dei lati mobili a 10 Hz | 0,820% | 0,817% |

Il margine verticale è una separazione conservativa degli estremi, non la distanza fra due denti adiacenti. La piccola variazione di lunghezza deriva dall'interpolazione lineare della rotazione della mandibola. Nella proiezione frontale a 5 Hz, 33.046 confronti con la pelle esterna danno una profondità minima di 5,60 mm. Questa misura esclude le superfici interne e non dimostra l'assenza di collisioni con la lingua, le posate o il bicchiere.

Passato node prove/volti-vicini.mjs su 14 volti condivisi, zero pixel di smalto a riposo. Nessuna autovalutazione. Da verificare nello studio centrale il profilo dei colletti in sorriso, le due arcate dal basso durante il morso, il raccordo con la lingua e il bicchiere in tre quarti. Ripetere i due test dopo l'integrazione dei cambi al volto. Nessun browser, workflow o build avviato.
