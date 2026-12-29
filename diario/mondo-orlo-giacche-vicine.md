# Giacche vicine, ripresa sotto il bacino

codex/mondo-orlo-giacche-vicine da 8c3e85d3. Preflight 51, log esterno, main allineato. I precedenti f858c364 e 065379db sono versioni storiche della mia fodera. Il ramo di Plato 303c8c44 modifica la sagoma leggera e contiene una proposta CPU sul vicino. Nessun incrocio di file. Unico sorgente src/abiti-npc-giacca.js.

Foto 52464832738 dopo-turchese-corpo-taglio-retro a 90°, 45° e 135°. Fascia sollevata al centro con due angoli scuri. L'abbassamento da solo aumentava la distanza tridimensionale dai pantaloni. Sul taglio vicino dopo la cucitura sposto il centro fino a 14 mm in basso e 22 mm verso la schiena, sfumando da 50 a 125 mm dall'asse e fino a quota 880 mm. Trasformo anche le normali con i cofattori della deformazione. Conservati pesi e differenza di risposta alla flessione delle due cosce. Nessuna operazione aggiunta per fotogramma, nessun triangolo aggiunto al modello, nessun cambio di livello. La giacca intera ha 22499 triangoli, il piumino 28719. Non misurati gli indici delle semplificazioni automatiche.

## Prove Node seriali

- prove/mondo-orlo-giacche-vicine.mjs confronta il modulo Git 8c3e85d3 e quello corrente sui medesimi vertici. Quattro profili, sei pose ciascuno, 45 attacchi posteriori. Invariati indici, UV, strati, pesi e ossa. Nessuna nuova inversione sui triangoli verificati a riposo dopo quantizzazione. Scartate varianti che collassavano facce sottili. Distanza minima euclidea non firmata dal pantalone per vertice, media sul settore centrale di mezzo radiante per lato. Rialzo in verticale rispetto ai settori oltre 1,1 radianti.
- prove/mondo-fodera-vicina.mjs conserva i limiti e aggiorna le due impronte del cartamodello cambiato. Nel settore laterale entrano ora 34 file anziché 32. Tutte incontrano il pantalone lungo la fodera, zero attraversamenti del guscio sui campioni. In allaccio la proiezione grezza supera il bordo fino a 20 mm sulla giacca e 16 sul piumino, coperti nella simulazione CPU.
- prove/mondo-abiti-npc-orlo.mjs e prove/mondo-abiti-npc.mjs per tenuta, agio, cuciture e trazione.
- prove/mondo-divise-moto.mjs per il cinturone. Il medesimo taglio basso veste anche le divise vicine e altri portatori dei due capi. Nessun cambiamento a divisa, riduttore, raccordi condivisi o sagome leggere.

| 43 | Distanza centrale prima → dopo, mm | Rialzo prima → dopo, mm |
| --- | --- | --- |
| Curva 45 | 67,1 → 56,3 | 30,7 → 14,1 |
| Flessione 90 | 69,4 → 58,2 | 34,9 → 17,8 |
| Curva 135 | 67,8 → 56,4 | 29,6 → 13,0 |
| Seduta | 65,8 → 55,3 | −62,3 → −63,5 |
| Allaccio | 87,7 → 84,3 | 51,9 → 34,6 |
| Fermo appoggiato | 73,7 → 62,5 | 24,9 → 8,7 |

Le cifre 45/90/135 nella tabella indicano passi di animazione, indipendenti dagli angoli della camera. L'effetto è centrale, sui fianchi della 43 la media scende solo di 0,2–0,7 mm. La corda rettilinea fino alla cintura interseca il pantalone in 42–45 punti su 45, stesso numero di prima. Non equivale al percorso reale della fodera. Prova CPU con skinning, molla e aria relativa, senza snoda completo, vento esterno, scarto GPU dei pantaloni o rendering. Non dimostra assenza di intersezioni fra campioni.

## Mac

Ripetere la terna retro e le diagonali in moto sulla 43, con attenzione alle punte, al passaggio al leggero e alla fodera durante l'allaccio. Snowboard 28 taglia 8, controllare la coda più bassa sui lati in curva e sulla seduta. Al passo 45 il centro scende da +0,9 a −14,1 mm rispetto ai fianchi. Controlli anche sullo sciatore 12 taglia 0, piumino 31 taglia 5 e sul fondo sotto il cinturone. Nessun Mac o workflow avviato qui.
