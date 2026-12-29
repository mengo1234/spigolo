# Giacca simulata (prova, non entra nel gioco)
Dalla cartella del progetto, con Blender 5.3 (`B` è il suo eseguibile) e uscite in `prove/uscite/sarto/g1`:
1. `DZ=.03 LW=.316 B -b --factory-startup -P strumenti/sarto/cuci.py -- cuci prove/uscite/sarto/g1/cucita.npz .016` taglia, cuce, salda; esce 3 se i lati non tornano lunghi come sul cartamodello (circa 50 s).
2. `B -b --factory-startup -P strumenti/sarto/posa.py -- <giu|seduta|alzate|conserte|curva> prove/uscite/sarto/g1/<posa> .016` simula e fotografa (circa 3 minuti; tre insieme al massimo). `SOLO=1` mostra la sola posa.
3. `node strumenti/sarto/esporta.mjs` e `foto-gioco.py -- <posa> prove/uscite/sarto/gioco/<posa>`: la giacca di oggi, stesse pose e stessa luce.

Imparato: la stoffa va fatta urtare su una pelle chiusa (`guscio.py`); sui gusci aperti del corpo si incastra e si strappa.
Difetti aperti: manica corta a braccia alzate (il manichino non alza le clavicole), stoffa presa sotto un'ascella da dritta, orlo storto, grumi sulla spalla da conserte. Mancano zip, tasche e polsini.
