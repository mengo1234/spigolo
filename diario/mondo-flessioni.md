# Orli e spinta degli sciatori

Base del confronto isolato 390d9e29. Ramo codex/mondo-flessioni con 0d0c1837 e 6bccd1ea (4ddd87aa di Maxwell). Su Windows confermate 28 pose corrette su 528 per 824 coppie e zero incroci sulle 615 pose e 360 transizioni della prova standard. Ora questa prova esige zero anche nelle 138 pose critiche. Le 609 interpolazioni ulteriori di --passaggi sono diagnostiche. Usano sette frazioni per tratto delle cadute da 4 a 9 e da riposo sportivo verso 12, 13 e 17. Non misurano il tempo di percorrenza né la fisica.

POSTURA=1 node prove/mondo-zip-npc.mjs controlla 51 viste, sul Mac con --mac confronta incluse 27 cadute, 6 allacci o appoggi della tavola e 18 profili e frontali con vista della spinta ed estensione. Il confronto normale rimane a 23 viste. Risultati da rivalutare da un agente estraneo alle modifiche. Restano da controllare il rialzo della giacca, la cintura nei passaggi e le mani durante il movimento. Nessuna pubblicazione.

## Camera sul pendio

Mac 52441950653, 51 viste della variante POSTURA con camera e proiezioni uguali confermate. Nel confronto caduta-8-8-0 scompare la punta verde tra le cosce, ma la camera sotto il pendio lascia vedere lo sfondo attraverso la neve in entrambe le versioni. Il primo banco misura solo la posa locale. In particolare i -20 mm del bastone non descrivono il terreno della pista.

Nuova prova isolata delle 51 viste a partire da a8a2b11b. Chiama AltriSciatori.posa come in discesa, +30 mm e normale del terreno, +65 mm per la tavola ferma. Mantiene la camera sopra al pendio e registra in terreno.minimiMm la quota minima dei vertici deformati rispetto ad altezza(x,z) per sci 10, bastoni 11 e tavola 16, senza confonderla con la superficie triangolata visibile o una caduta fisica in movimento. Confrontare con 390d9e29 in entrambe le viste di spinta e negli allacci.

Il controllo del Mac 52441950653 non trovava il commit originale di Maxwell 70a1f2e1 in cronologia. Per i due moduli di confronto, git diff --exit-code con 390d9e29 mostra file identici. Uso questo antenato anche nei cloni isolati. Comandi riuscito. In fiato manca il segno sulla neve a 11,8 s, ripetere senza cambi di soglia.
