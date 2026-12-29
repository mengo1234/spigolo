# Rifugi, maglie e maniche da vicino

Ramo codex/mondo-vestiti-personale da 390d9e29. Preflight novita.sh fuori copia, main incluso, PR aperte e differenze remote controllate. Nessuna sovrapposizione rilevata nei quattro file. Sartoria e animazioni lasciate intatte.

In 52437174966, panca Saxnerhütte, scena e copione a 120, il fondo della maglia chiara resta rigido e largo dietro il fianco. La manica lunga sul braccio piegato mantiene un profilo tubolare. Le foto di pista 52438714784 riguardano un altro taglio.

src/abiti-npc-personale.js entra in src/orli.js con import e interpolazione in ORLI, anche nelle ombre. Il bordo posteriore della maglia rientra e sale con la flessione delle due anche. La manica lunga si raccoglie sopra e sotto il gomito. Sul dirndl risale il bordo corto e si gonfia appena la stoffa sopra. Aggiunte al massimo tre letture di celle per vertice interessato e aritmetica, nessuna nuova mesh, texture, istanza o chiamata di disegno. Normali esistenti, costo GPU da verificare.

## Copertura
- Guardaroba vicino con posto 15 e strato 2. Nonna, nonno, montanaro e DJ. Cameriere e tirolese con camicia infilata a quota .99 ricevono solo le maniche. Strato 5 per cameriera e dirndl, soltanto maniche. Vale anche fuori rifugio quando usano questi stessi capi.
- Sui due tavoli della scena famiglia solo i primi due dei sette seduti hanno maglione. Restano fuori bambina, due sciatrici, sciatore e piumino. Fuori anche oste separato, altri tagli sportivi, costumi, pantaloni, gonna e livelli distanti.
- Prova diretta su nonna 10107 e nonno 10090 seduti, cameriera 10396 in vassoio, cameriere con seme di prova 123 in parla e vassoio. Gli altri tipi sono censiti dal guardaroba.

## Ripresa
node prove/mondo-vestiti-personale.mjs con risorse locali e Node 24. Pose a 0, 60 e 120 passi, 15 campioni senza inversioni rilevate. La prima variante invertiva facce sottili al fianco e al gomito. Ora la presa sfuma prima del fianco e la piega è più larga. A 120 distanza media fra 50 punti posteriori interni e triangoli dei calzoni da 29,4 a 22,8 mm per nonna, 49 punti da 29,7 a 24,1 per nonno. Minimo dopo 11 mm nei campioni. Movimento locale fino a circa 2 mm sulla manica lunga, 5 sulla corta.

La prova legge i profili scalari dal modulo e replica la parte vettoriale su mesh, pesi e matrici reali, con parametri locali di seduta. Distanza senza segno. Non certifica assenza di intersezioni. Mancano snoda, vento, ombre e compilazione GPU. Su Mac riprendere la stessa coppia panca scena/copione a 120 e controllare retro maglia chiara, gomiti con posate, bordo corto sul braccio del vassoio e transizione a distanza. Nessuna modifica alle prove di camera.
