# Marta e le ciocche sotto il berretto

Nel confronto dei ritratti di dialogo di Marta, le ciocche esterne formavano segmenti dritti accanto all'orecchio e poi si aprivano all'improvviso. Ho mantenuto la distribuzione delle radici, il colore, gli strati di fibre e i pesi di testa, collo e busto usati dalla simulazione.

- In `src/filamenti.js` una guida separa il fascio della tempia dalla nuca e lascia le punte cadere davanti o dietro la spalla. Una seconda passata pettina le sezioni, poi una curva cubica inserisce più campioni nella parte che si libera dal risvolto.
- `src/capelli.js` usa il raccordo solo nel taglio lungo sciolto da vicino. I nastri riprendono un po' di volume per chiudere gli spazi tra le ciocche.
- In `src/persone-corpo.js` il solo argomento aggiunto a `pressioneLana` consente di distribuire la pressione del berretto su 49 mm nel taglio lungo ravvicinato. La transizione dei corti, degli altri copricapi e dei livelli lontani rimane invariata.

## Misure da ripetere

`node prove/chioma-lunga.mjs` controlla 24 combinazioni fra cranio, seme e berretto, compresa la forma del viso di Marta. Lo stesso file con `MISURA=1` raccoglie i numeri senza imporre le soglie. Confronto con 05b5030.

| Marta, 229 fasci principali | Prima | Dopo |
| --- | ---: | ---: |
| Segmento massimo nella fascia fra tempia e spalla | 51,50 mm | 26,86 mm |
| Spostamenti laterali sopra 16 mm con berretto | 112 | 0 |
| Spostamenti laterali sopra 16 mm senza berretto | 38 | 0 |
| Angolo al 99° percentile con berretto | 51,81° | 27,58° |
| Distanza dei due fasci esterni di fronte con berretto | 5,73 mm | 1,88 mm |
| Distanza dei due fasci esterni di profilo con berretto | 8,95 mm | 1,98 mm |
| Triangoli del taglio vicino | 11.484 | 16.074 |

Le distanze sono fra le linee centrali dei nastri proiettate su sei sezioni orizzontali. Non misurano il vuoto fra i singoli peli nel fotogramma. Il costo vicino cresce di 4.590 triangoli per Marta, senza aggiungere materiali o chiamate. I livelli più lontani conservano le forme originali. `node prove/capelli-vicini.mjs` verifica 486.164 vertici e `node prove/capelli-berretti.mjs` controlla i bordi dei copricapi.

`PORTA=5420 CHROME=… node prove/chioma-lunga-studio.mjs cartella` riprende fronte, entrambi i lati e nuca di Marta in posa di dialogo, con e senza berretto. I due fogli sono `berretto.jpg` e `libera.jpg`. Sul telefono verificare in movimento il profilo nei cambi di direzione e la transizione fra le ciocche fini e la sagoma a media distanza. Il contatto con la giacca resta affidato alla sagoma procedurale, senza collisioni dinamiche fra fibre.
