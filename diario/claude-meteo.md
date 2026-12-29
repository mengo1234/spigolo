# Il tempo che cambia la discesa (claude/spigolo-meteo)

Base `01fb7b9e`. File nuovi: `src/fronte.js` (i conti), `src/fronte-vista.js` (muro e mare), `src/impianti-vento.js`, `src/tempo-gioco.js`, `prove/fronte.mjs`, `prove/spigolo-meteo.mjs`.

## Critica: che cosa non rendeva (letto nel codice, prima di toccare)
1. **Il tempo era un numero solo per tutta la montagna.** `cielo.meteo(nome, 60)` mescolava i valori in un minuto, ovunque insieme. Niente arrivava: si accendeva.
2. **Nessuna quota.** `bufera` = 240 m di vista in paese come in cresta; salire o scendere non cambiava niente, quindi non c'era una scelta.
3. **`nebbia` era un velo uniforme** di 260 m dalla valle alla cima. Il «mare» non poteva esistere: mancavano una superficie e un sopra.
4. **Il tempo si estraeva a sorte.** Dopo il sereno poteva venire la neve senza un segno prima, e dopo la bufera il cielo tornava variabile senza una schiarita.
5. **Non contava.** Spinge chi scia, posa neve, la gente dei rifugi si copre (e questo è fatto bene, resta), ma gli impianti giravano sempre, in pista c'era la stessa gente, nessuno avvisava.
6. **Neve uguale su ogni versante:** dopo ore di vento, sopravvento e sottovento avevano gli stessi centimetri.
7. **Costo nascosto:** durante ogni cambio la carta del cielo si rifaceva di continuo, anche per differenze che non si vedono.

Restano com'erano: folate, forza sulle cose, fiocchi, neve posata, tracce, gesti della gente.
