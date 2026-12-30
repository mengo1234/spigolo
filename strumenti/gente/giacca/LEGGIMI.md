# La giacca simulata

La giacca del gioco (zip, tasche, polsini) segue una tela semplice che Blender fa cadere sul corpo in ogni posa.

1. `node strumenti/gente/giacca/esporta.mjs` scrive la giacca di oggi in `prove/uscite/sarto/gioco/`.
2. `bash strumenti/gente/giacca/giro.sh "giu conserte alzate seduta curva"`: circa otto minuti a posa, una alla volta, solo con più di 6 GB liberi.
3. `bash strumenti/gente/giacca/rivedi.sh "seduta"`: rifà solo il legame e le foto, un minuto.

Imparato: legare la giacca a un triangolo solo strappa l'orlo, servono sedici punti pesati (`legato`). Il corpo che spunta si corregge sulla tela, mai sulla giacca, che ha strati dentro. L'orlo si distende (`fuori`) forte da seduti, poco a conserte e in curva, niente in piedi: troppo accorcia la giacca. Gomito tenuto a .6.
Non è ancora nel gioco: mancano peso e millisecondi misurati lì.
