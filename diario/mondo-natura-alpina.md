# Natura · collo del lupo

Ramo codex/mondo-natura-alpina, base origin/main 01fb7b9e. CANTIERE, verifica Mac, voto indipendente, integrazione e pubblicazione al coordinatore.

## Confini e sincronizzazione

- Confronto Git al 28 dicembre. In origin/codex/mondo-locale e46e4919 i file alberi.js, alberi-lontani.js, natura-rami.js e bosco-specie.js coincidono con 39a08c4f. La griglia della neve in aperto.js usa indice-neve.js, come su ultra63.
- origin/codex/ultra63 c253a30f rispetto al suo antenato comune con main aggiunge il controllo sui tasselli della neve (fuori-dal-campo.js, neve-campo.js) e limita la coda delle istanze degli alberi per la camera principale (alberi.js, alle-spalle.js, campo-bosco.js). La distanza sfalsata usa gli stessi coefficienti .37 e .73 di SOGLIE. I due controlli extra vengono esclusi vicino ai gruppi con musica entro 90 m. Verifica statica, nessuna misura cloud.
- Ultra63 e main non discendono da 39a08c4f. Hanno ancora atan(vNormal.z,vNormal.x) al piede e il vecchio profilo. Nell'integrazione mantenere brinaPiede, profiloBosco, rametti e cartelli di mondo-locale insieme alle modifiche puntuali di Ultra63. Ripetere confronto su tre lati della radice e passaggio di livello della latifoglia. Nessuna modifica qui a quei file.
- Censimenti con --check sulla base pulita. Il 3D si arresta su “Voto senza modello stazioni di sera/luci”, quello delle animazioni trova il documento diverso dall'indice calcolato. Nessuna rigenerazione. Nel registro del coordinatore bosco/specie (7) è in verifica. Massi/masso (8) rinviato perché il percorso scolpito usa rocce.js in modifica da Claude su spigolo-oggetti. Anche acqua.js e nevicata.js risultano occupati.

## Animale/lupo · 8 storico, da rivedere

Il foglio prove/fogli/codex-animali-lupo.jpg mostra le punte separate in fila sotto le guance e un collo uniforme. È uno studio CPU senza gusci. Sul .dat di gioco la lunghezza raggiunge già 255 in parte del collo. Variarla riseminerebbe anche i nastri del resto del corpo.

In src/animali-profili.js il verso scende e si apre sui due lati della gorgiera in coordinate locali. I 46 ciuffi già fissati alla testa si assottigliano e curvano verso il collo con lunghezze diverse. Elaborazione al caricamento. Nessuno shader, materiale aggiuntivo, richiesta, osso o aggiornamento per fotogramma. Il costo effettivo in gioco resta da misurare.

Prova leggera Windows con `node prove/mondo-natura-alpina.mjs` sui dati reali. Componente verticale media del verso sui due lati (81 e 126 campioni) da −0,599 e −0,582 a −0,809 e −0,796. 736 facce dei ciuffi orientate verso l'esterno. Invariati 18.235 vertici come numero, indici dei quattro gruppi, UV, pesi, ossa e attributo pelo. Matrici finite in quattro pose. Posizioni, normali e versi di cane e volpe identici alla base. La prova non misura intersezioni durante il moto.

## Ripresa Mac

Sul medesimo Mac usare il copione nuovo anche nella copia prima, Chrome in CHROME, Vite sulla porta 5410 o PORTA, cartella di uscita dedicata vuota. Eseguire dal progetto corrispondente:

```sh
bash prove/mondo-foto-natura-alpina.sh prima
bash prove/mondo-foto-natura-alpina.sh dopo
```

JPG e JSON in prove/uscite/mondo, prefissi prima-lupo e dopo-lupo, senza sovrascrittura. Se le due uscite sono separate confrontare posa e istanze dei JSON prima del giudizio. Il copione usa il gioco aperto e un esemplare di prova con Corpo e Disegno nella stessa radura, simulazione fermata e Guardia attiva. Non è un incontro spontaneo del branco. Ultra nativo 1920×1080, ore 12 e 16, macro, profilo, gola, nuca, 2 e 20 m, ululato, campione del galoppo, lati delle soglie fitto e pelo. La macro è a 32 cm dal centro del collo, distanza dalla superficie stimata. Verificare ciuffi sospesi o che attraversano la pelle, esposizione del collo in ululato, righe e stacco di volume ai cambi di livello. La differenza al centro con e senza il lupo aiuta a scartare scatti vuoti. Verificare visivamente che il collo sia libero. Servirà anche il moto continuo per giudicare la stabilità.

Solo sintassi Bash e JavaScript del copione su Windows, niente browser, build o workflow. Ripresa, test generali e controllo indipendente ancora da effettuare.
