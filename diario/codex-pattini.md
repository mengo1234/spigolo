# Montaggio degli sci in divisa e in azione

Base di lavoro `946e290` con le scarpe e i guanti di Claude da `d1072d9`.

A persone: in [corpo-vero.js](../src/corpo-vero.js) ho aggiornato i parametri di montaggio degli scarponi. Ho conservato gli sci di ciascun figurante e il sistema di posa esistente. Nessuna modifica alle mosse, agli sganci, alla lettura della fotocamera, alle scarpe e ai guanti di Claude.

## Misure e correzione

Prima dell'intervento ho cucito gli scarponi delle tre divise e dei due tagli da pista. Nella posa di base, su entrambi i lati, il fondo era a 50,00 mm. I raggi sui triangoli di Nerofumo e Cresta trovavano il pattino a 56,00 mm davanti e 55,40 mm dietro. Inoltre la prima divisa aveva l'asse della punta spostato di 5,794 mm a sinistra dello sci, simmetrico dall'altra parte.

La correzione ora legge l'angolo del modello da `PIEDE.gira` e la quota da `pianoSuola`. Quando un corpo viene riutilizzato e riceve gli sci del figurante aggiorna anche la quota. Il modello Fuorivia ha un tampone a 54,50 mm e perni al tallone. La motoslitta conserva la quota precedente del predellino per chi guida e per il passeggero. Nessuna nuova geometria o richiesta di rete.

## Prove

[prove/pattini.mjs](../prove/pattini.mjs) usa l'abbigliamento di gioco, le pose, le ossa, le suole cucite e i due livelli del corpo, a 3 e 10 metri. Misura il pattino anteriore e quello posteriore sulla maglia dello sci e verifica la direzione dell'asse dello scarpone. Esegue anche il cambio di sci al riuso del corpo e controlla che gli oggetti già persi non riappaiano.

- `node prove/pattini.mjs` ha verificato le tre divise e i nove sci adulti su 1.032 appoggi nelle pose calzate, 74.304 vertici, 168 sganci e 24 appoggi in motoslitta. Scarto verticale dal pattino anteriore e scarto laterale dell'asse in punta entrambi inferiori a 0,001 mm. Il pedale posteriore alpino conserva il suo ribasso di 0,6 mm.
- Superate anche `node prove/appoggi-pista.mjs`, `node prove/gesti-pista.mjs` e `node prove/passo-pista.mjs`.

## Scarti di movimento da riprendere

A persone: la seconda parte di `node prove/pattini.mjs` stampa a parte le misure di cadute e curva interpolata. I casi qui sotto rimangono aperti per il lavoro sui movimenti. Gli sci esplicitamente sganciati sono esclusi da queste misure.

In [figure-azione.js](../src/figure-azione.js), dentro `libero`, il controllo contro la neve rialza lo sci in verticale dopo averlo posizionato sotto il piede. Il piede conserva la posizione precedente. Gli scarti verticali rispetto al piano del pattino, nel riferimento locale dello sci, arrivano a questi valori.

| Posa | Piede più distante | Scarto |
|---|---|---:|
| indietro | sinistro | 15,45 mm |
| voloI | destro | 176,85 mm |
| supino | sinistro | 249,17 mm |
| supinoB | sinistro | 38,14 mm |
| pronoB | destro | 9,61 mm |
| seduto | sinistro | 230,63 mm |

Fra `sci` e `destra`, a metà interpolazione dei punti, lo scarto arriva a 6,36 mm. Per il prossimo intervento sulle pose, verificare il riferimento dell'attacco dopo aver applicato l'interpolazione e il rialzo contro la neve, mantenendo indipendenti gli sci sganciati.

Su PC e Pixel controllare di profilo un agente in appoggio, il passaggio fra 6,5 e 7,5 m e i piedi sul predellino. Le verifiche qui sono numeriche. Non ho eseguito riprese WebGL né prove sul dispositivo.
