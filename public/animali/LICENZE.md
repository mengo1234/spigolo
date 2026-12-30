# Animali: da dove vengono

**Nessun modello, texture o movimento è stato scaricato.** Dal computer dove sono stati fatti si arrivava solo a GitHub, e lì non c'erano modelli o movimenti di queste specie realistici e con una licenza chiara. Tutto quello che c'è in questa cartella nasce dal codice di Spigolo.

| file | specie | autore | origine | licenza |
|---|---|---|---|---|
| `cervo.dat`, `cervo.webp` | cervo, *Cervus elaphus* | Spigolo | `strumenti/animali.py cervo` | quella del progetto |
| `capriolo.dat`, `capriolo.webp` | capriolo, *Capreolus capreolus* | Spigolo | `strumenti/animali.py capriolo` | quella del progetto |
| `camoscio.dat`, `camoscio.webp` | camoscio, *Rupicapra rupicapra* | Spigolo | `strumenti/animali.py camoscio` | quella del progetto |
| `stambecco.dat`, `stambecco.webp` | stambecco, *Capra ibex* | Spigolo | `strumenti/animali.py stambecco` | quella del progetto |
| `lupo.dat`, `lupo.webp` | lupo, *Canis lupus* | Spigolo | `strumenti/animali.py lupo` | quella del progetto |
| `volpe.dat`, `volpe.webp` | volpe, *Vulpes vulpes* | Spigolo | `strumenti/animali.py volpe` | quella del progetto |
| `cane.dat`, `cane.webp` | bovaro bernese | Spigolo | `strumenti/animali.py cane` | quella del progetto |
| `lepre.dat`, `lepre.webp` | lepre variabile, *Lepus timidus* | Spigolo | `strumenti/animali.py lepre` | quella del progetto |
| `marmotta.dat`, `marmotta.webp` | marmotta, *Marmota marmota* | Spigolo | `strumenti/animali.py marmotta` | quella del progetto |
| `aquila.dat`, `aquila.webp` | aquila reale, *Aquila chrysaetos* | Spigolo | `strumenti/animali.py aquila` | quella del progetto |
| `gracchio.dat`, `gracchio.webp` | gracchio alpino, *Pyrrhocorax graculus* | Spigolo | `strumenti/animali.py gracchio` | quella del progetto |
| `mucca.dat`, `mucca.webp`, `mucca-bruna.webp`, `mucca-pezzata.webp` | mucca di montagna, *Bos taurus* (razza inventata; targhette con numeri inventati) | Spigolo: modello e texture originali del progetto | `strumenti/animali.py mucca` (`strumenti/animali_mucca.py`) | quella del progetto |

Anche le voci (ululato, abbaio, fischio, gracchio…) sono sintetizzate: `src/animali-voci.js`.

## Le misure dei movimenti
Le andature sono calcolate, non registrate. Dagli articoli (trovati con PubMed) vengono solo numeri e proporzioni, nessun file:

- Heglund e Taylor 1988, «Speed, stride frequency and energy cost per stride», *J. Exp. Biol.* 138, [10.1242/jeb.138.1.301](https://doi.org/10.1242/jeb.138.1.301): a che velocità si passa dal trotto al galoppo secondo il peso
- Biewener 1983, «Allometry of quadrupedal locomotion», *J. Exp. Biol.* 105, [10.1242/jeb.105.1.147](https://doi.org/10.1242/jeb.105.1.147): quanta parte del passo la zampa resta a terra
- Griffin e altri 2004, «Biomechanics of quadrupedal walking», *J. Exp. Biol.* 207, [10.1242/jeb.01177](https://doi.org/10.1242/jeb.01177): il passo dei cani, ritardo fra zampa dietro e davanti
- Biancardi e Minetti 2012, «Biomechanical determinants of transverse and rotary gallop», *J. Exp. Biol.* 215, [10.1242/jeb.073031](https://doi.org/10.1242/jeb.073031): il galoppo di 89 mammiferi
- Fischer e altri 2018, «Three-dimensional kinematics of canine hind limbs», *Sci. Rep.* 8, [10.1038/s41598-018-34310-0](https://doi.org/10.1038/s41598-018-34310-0): le zampe dietro dei cani
- Basu e altri 2019, «The running kinematics of free-roaming giraffes», *PeerJ* 7, [10.7717/peerj.6312](https://doi.org/10.7717/peerj.6312): appoggio e velocità a confronto con altri ungulati
- Li e altri 2020, «Forelimb joints contribute to locomotor performance in reindeer», *PeerJ* 8, [10.7717/peerj.10278](https://doi.org/10.7717/peerj.10278): le zampe davanti della renna al passo e al trotto
