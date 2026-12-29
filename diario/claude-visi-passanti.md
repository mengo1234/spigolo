# Visi di tutta la gente (visi-passanti)

## Com'era: ventiquattro persone a caso, a 1 e 3 metri (giro Mac 52601016361), dal difetto peggiore
1. Tutti uguali: due visi d'uomo in tutto; le donne erano gli stessi, stretti, con labbra dipinte e occhi sbarrati.
2. Bambini: visi da uomo adulto su corpi piccoli.
3. Pelle di cera, bianca di gesso o arancione, guance bruciate dal sole, ombra nera sotto le sopracciglia.
4. Espressione imbronciata, sguardo fisso.
5. Nonne: lo stesso viso con le rughe disegnate.
6. Collo lungo e pallido.
7. Cappelli a calotta, ricci di fil di ferro, puntini di barba sul collo: sono di capelli, barbe e figure.

## Come funziona adesso
- Sedici forme di base (`strumenti/volti-nuovi/forme.py`) più naso, mandibola, zigomi, occhi, labbra, orecchie, peso, età, gobba e proporzioni da bambino. Ognuno ne mescola due o tre, con un filo di asimmetria; il dado è suo, quindi resta sempre uguale.
- La stessa somma piega sia la testa cucita nel corpo (`visi-forme.js`, per tutte le distanze) sia la testa da vicino (`visi-cuce.js`, `visi-vicini.js`): avvicinandosi la faccia non cambia. Distanza fra le due: mezzo millimetro in mezzo, 1,6 al 90% (2 nei bambini). Prova: `prove/visi-passanti-conti.mjs`.
- Da vicino al massimo 6 teste in Ultra, 4 in Alta, 2 in Media, 1 in Leggera, entro 4,4 / 4 / 3,4 / 2,6 metri. Foto e mosse una volta sola per tutti.
- Il programma di `persone-corpo.js` non è cambiato: la testa ha un materiale suo.
- La usano feste, terrazze, paese, sentieri (`persone.js`), chi scia (`corpi-pista.js`) e il corpo vero di pista (`corpo-vero.js`).

## Visto e non visto
- Viste: le sedici forme e i bambini, a testa nuda, in Blender.
- Non ancora viste nel gioco: tutto il resto.
