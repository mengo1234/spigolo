# Spinta lenta giocabile sugli sci

Confronto fra `aa689c1999e4e7c0e1185bc99ffed41f115479a7` e la punta di `codex/mondo-spinta-gioco`. La base contiene già `57d4ff06` e la prova in memoria, quindi il prima conserva gli interventi del giocatore. Main 01fb7b9e già compreso. Controllati novita.sh, PR, sovrapposizioni, rami Claude e CANTIERE del coordinatore. Nessun altro intervento trovato nell’area.

In `src/anima.js` cambia solo il valore di partenza di piega e busto, con gioco attivo, leva e attrezzo esplicitamente sci. Caduta e uovo pieno conservano la posa originale. Il calcolo usa lo stato esistente e non aggiunge filtri. Restano invariati impulso, sincronizzazione di spalle, gomiti e polsi, ingresso della fotocamera e altri termini della posa.

## Verifiche Node 24 su Windows

```sh
node --max-old-space-size=320 prove/mondo-spinta-gioco.mjs
node --max-old-space-size=320 prove/mondo-spinta-gioco.mjs --inverti
node --max-old-space-size=320 prove/mondo-spinta.mjs
node --max-old-space-size=320 prove/mondo-spinta-gioco-film.mjs --secco
```

Usare la nuova prova con la base disponibile in Git. Richiama le serie storiche di mondo-spinta-lenta con la terza colonna collegata al vero modulo su disco. Le vecchie prove in memoria standalone presuppongono il sorgente di aa689c19.

- 212 quadri nella sequenza di commutazione, 10 entrate e 10 uscite. Stato confrontato con la base a ogni quadro. Uscita immediata con gioco disattivato, webcam simulata con braccia mobili e leva assente o falsa, tavola, slitta, piedi, attrezzo assente, caduta e uovo. Rientro confrontato con una nuova istanza allo stesso stato. Anche i 157 quadri protetti del banco precedente e le quattro serie a uovo pieno passano.
- A 3 m/s, 11 campioni di prossimità a 30 Hz (5+6), 23 a 60 Hz, 44 a 120 Hz, 20 a ritmo lento a 30 Hz. A 7, 11 e 16 m/s rispettivamente 10, 8 e 8 a 30 Hz. Soglia di 31 mm per punta con spinge > 0,74. Scarto caviglia–attacco sotto 0,01 mm in tutte le serie, salto incluso. Entrambi gli ordini e la prova preesistente delle braccia superati.

## Riprese Mac da eseguire

Stesso copione `prove/mondo-spinta-gioco-film.mjs` del ramo nuovo per i due server in successione sullo stesso Mac. Conservare la cartella di uscita fra le esecuzioni. Con CHROME già impostato al percorso dell’eseguibile, prima servire aa689c19, poi la variante.

```sh
PORTA=5410 ANGOLO=metal CHROME="$CHROME" node prove/mondo-spinta-gioco-film.mjs prima
PORTA=5410 ANGOLO=metal CHROME="$CHROME" node prove/mondo-spinta-gioco-film.mjs dopo
```

Ultra nativo 1600×900, profilo e tre quarti da dietro, 157 quadri per vista a 60 Hz. JPG in `prove/uscite/mondo/sequenze/` con prefissi prima/dopo-spinta-profilo e prima/dopo-spinta-recupero. Controllo di comandi e camera inclusi up e quaternione. Velocità fissata a 3 m/s, comandi sintetici, impulsi ai quadri 23 e 66, secondo colpo al 56, fine al 97.

Punto da verificare visivamente. Nel copione secco il calo massimo del busto comandato in 83,3 ms fra i colpi passa da 4,45° a 8,96° (40–45). Dopo la seconda piantata da 5,66° (96–101) a 9,13° (82–87). Confrontare anche il rilascio fino al quadro 156, il contatto effettivo delle punte sul pendio e separatamente il cambio leva/webcam. Nessuna misura della latenza fisica, ripresa locale o esecuzione Mac.
