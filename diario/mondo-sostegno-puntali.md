# Preparazione e sostegno del puntale

Ramo codex/mondo-sostegno-puntali da 37565179. Preflight Fabio prima del tema e alla consegna con fetch, main compreso, novita.sh, PR, sovrapposizioni e rami recenti di Claude. Assegnazione Maxwell in CANTIERE del coordinatore. Unico sorgente di gioco src/ik-puntali.js.

## Diagnosi e scelta

A 240 Hz su Fuorivia −1, fra 614 e 615 la Z mondo sinistra in ingresso alla preparazione passa da −13,758 a −13,625 m. L'ancora è ancora assente. La correzione di spalla passa da circa 0,015 a 0,082 rad. Il picco non dipende dal rilascio. Ridurre la correzione in base alla sola inclinazione ha spostato lo scatto verso l'impulso su Fuorivia +1.

Ora, in preparazione veloce, la spalla può anticipare fino al 4% dell'angolo correttivo nel tratto finale se c'è spazio sopra la neve. Per la sola rotazione aggiunta dall'IK si usa l'ultima correzione per lato, sullo stesso terreno, a meno di 50 ms di distanza. Si limita la discesa in preparazione a 315 °/s di correzione a pieno peso, lasciando passare la posa in ingresso e la rotazione dell'avambraccio. Si ricalcola il gomito alla distanza originale dalla spalla. Nessun filtro sul movimento letto, sulla camera o sulla presa sotto carico. Il limite non agisce durante l'ancoraggio.

Ho escluso le modifiche della deriva. A 60 Hz il cammino massimo nasce sul secondo colpo sinistro Cresta +1. Spostare l'ancora e rallentare il ritorno ha portato il cammino a 93,58 mm ma il picco dell'omero da 459,29 a 493,94 °/s. Un'altra variante a 109,80 mm ha perso 16 intervalli bloccati. Resta il rilascio di 37565179.

## Verifica ripetibile

Node 24. La nuova prova rilegge 37565179 con git show. Per la prova storica servono anche 9dd547fa, 7f73e8e1 ed e20e868e. Dalla radice eseguire in serie.

```sh
for hz in 30 60 120 144 240; do
  node --max-old-space-size=320 prove/mondo-sostegno-puntali.mjs "$hz" --tutto || exit 1
done
for hz in 30 60 120; do
  node --max-old-space-size=320 prove/mondo-rilascio-puntali.mjs "$hz" || exit 1
done
```

Per ogni impulso da −90 a +180 ms, soglie distinte per lato, sci, pendenza, osso e frequenza contro il massimo di 37565179. Misure in °/s per la rotazione dei quaternioni e la differenza assoluta di velocità fra quadri consecutivi. Soglie assolute aggiuntive per il quarto colpo. 320 finestre osso/lato in tutto. Nessuna crescita dei due massimi locali. La quota considera la maglia del puntale. A contatto e agli impulsi si richiede anche identità delle posizioni rispetto alla base.

Hz | Massimo omero quarto prima → dopo | Cammino massimo invariato mm | Intervalli XZ fermi invariati
---|---:|---:|---:
30 |467,73 → 467,73|108,55|32
60 |443,61 → 443,61|114,40|72
120 |509,91 → 509,91|125,40|144
144 |613,35 → 498,69|124,57|152
240 |1163,55 → 553,93|134,57|288

Fuorivia −1, destro al 308 a 120 Hz invariato a 440,84 °/s, destro al 370 a 144 Hz 613,35 → 480,59 e sinistro al 615 a 240 Hz 1075,65 → 486,46. A 240 Hz il massimo della variazione di velocità dell'intera sequenza per le due ossa passa da 945,46 a 351,57 °/s. Verificare in particolare il nuovo massimo su Fuorivia +1 sinistro al 618 e Cresta −1 destro al 617. Sono misure numeriche, restano da vedere le superfici di giacca, guanto e lacciolo. Nessun browser, workflow o Mac avviato.
Passate anche mondo-rilascio-puntali a 30/60/120 Hz con 27 interruzioni, mondo-ik-puntali, mondo-deriva-puntali, mondo-deriva-puntali-racines e mondo-neve-puntali. A 60 Hz restano 187 campioni di contatto, zero penetrazioni e rotazione relativa massima del polso presso gli impulsi 4,34°.
