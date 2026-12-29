# Orlo sui fianchi in discesa

Base 8c3e85d3, ramo codex/mondo-orlo-fianchi. Preflight novita, prenotazioni e sovrapposizioni. Riprese 52464832738 retro 90. Sul modello leggero il secondo anello del bordo ha più agio del primo anche in posizione raccolta. Sul corpo vicino il retro usa un altro percorso.

## Gioco, sagoma leggera

Solo src/bacino-sagome.js. Prima della proiezione sui pantaloni riduco l'agio laterale sull'elastico e più sulla seconda fila. Sfumo verso fronte, schiena e vita. Conservo la soglia lombare di 11,7 mm del calcolo di spazio. Il fattore dipende da inclinazione del busto, sci in appoggio e assenza di seduta. Intervento in costruzione delle forme, zero triangoli e nessuna operazione aggiuntiva per fotogramma.

Prove Windows seriali superate.

- `node --max-old-space-size=256 prove/mondo-orlo-curva.mjs`. Taglia 2, riduzione larghezza tra le colonne a ±80 gradi dal retro rispetto a 8c3e85d3. Pose 0 e 3 del quadro 90, bordo inferiore 10,18/10,17 mm e seconda fila 22,47/22,54 mm. Pose 1/2 e 15/16 seconda fila 19,12 e 19,24 mm. Restano le soglie storiche sulla compressione in curva rispetto a 9851413d. Invariate 149 combinazioni, 99 campioni interpolati senza incroci sul fondo nelle taglie 2, 0 e 6.
- `node --max-old-space-size=384 prove/mondo-orlo-seduta.mjs` esegue anche mondo-incroci. Esteso il confronto alle pose sci raccolte 0 e 3 e alle ferme 1, 8, 14 che usano lo stesso assetto. Al controllo di contatti, topologia, orientamento e copertura storica aggiunto quello di integrità e copertura rispetto a 8c3e85d3. 528 casi statici, nessuna coppia residua. Seduta e cadute nei vincoli a tre LOD. Le interpolazioni di allaccio tavola hanno ancora incroci preesistenti, fuori dalla modifica.

## Corpo vicino, solo proposta CPU

Il corpo è cucito separatamente. La funzione tagliaGiacca in abiti-npc-giacca.js agisce sul cartamodello condiviso anche dalle divise. Per isolare la modifica alla giacca da pista serve un aggancio alla costruzione in src/corpi-pista.js, citato in CANTIERE fra i file condivisi. Nessuna modifica a quel percorso o alle divise.

`node --max-old-space-size=320 prove/mondo-orlo-fianchi.mjs` prova in memoria, una volta sul solo capo giacca isolato da mondo-abiti-npc-orlo. Abbassamento fino a 24 mm sul cartamodello cucito, sfumato verso i fianchi e verso la vita. Il test misura la differenza di quota media tra bordo posteriore e fianchi su 104 posizioni dell'orlo in posa. Fotogrammi 45/90/135, da 34,41/39,04/33,05 a 18,75/24,23/17,35 mm. Piumino invariato. Nessun punto della terminazione interna scoperto o esterno nei campioni. Esclusi vento, molle, snoda, luce e proiezione GPU. Prima di applicare al corpo completo serve selezionare solo i vertici della giacca, trattare le normali e verificare anche la fodera in allaccio e seduta. La proposta non viene eseguita nel gioco.

Riprese Mac da rifare sulla leggera a 45, 90 e 135 retro e lato, incluse distanze e cambio di livello. Nessun browser o workflow avviato qui.
