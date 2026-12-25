// Fin dove si disegna ogni cosa degli impianti e delle piste, in metri. Un posto solo: i livelli di qualità cambiano questi numeri
// (si possono toccare anche a gioco avviato: si leggono a ogni passo). Vale anche per quanti pezzi al massimo.
export const MISURE = {
  piloniVicini: 140, // oltre, la sagoma leggera
  piloniLontani: 1100,
  cabineVicine: 95, seggioleVicine: 72, // oltre, la sagoma leggera
  veicoliVicini: 21, // quanti interi al massimo (fino a 23)
  veicoliLontani: 720, // lungo la linea, dal punto più vicino
  stazioniIntere: 270, // oltre, solo i corpi grossi delle stazioni
  minuterie: 90, // bulloni, ringhiere, scale e cartelli delle stazioni
  figuranti: 130, // chi sale, scende e lavora in stazione si muove entro questa distanza
  palineVicine: 48, palineLontane: 330,
  reti: 300, corde: 180, cartelloni: 340,
  cannoni: 420,
  guardrail: 260, paramassi: 420, // lungo la strada del passo
  bordiPieni: 170, bordiVia: 520, // la riga di colore sulla neve: fin dove si legge bene, dove è sparita
  treccia: 11, // entro questa distanza dall'occhio la fune ha i trefoli in rilievo (0 = mai)
  funeVia: 1500, // la fune si assottiglia da sola con la distanza; qui è sparita del tutto
}
