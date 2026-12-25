// Fin dove si disegna ogni cosa degli impianti e delle piste, in metri. Un posto solo: i livelli di qualità cambiano questi numeri
// (si possono toccare anche a gioco avviato: si leggono a ogni passo). Vale anche per quanti pezzi al massimo.
export const MISURE = {
  piloniVicini: 140, // oltre, la sagoma leggera
  piloniLontani: 1100,
  cabineVicine: 95, seggioleVicine: 72, // oltre, la sagoma leggera
  veicoliVicini: 21, // quanti interi al massimo (fino a 23)
  veicoliLontani: 720, // lungo la linea, dal punto più vicino
  genteVeicoli: 60, // chi sta seduto o in piedi nei veicoli: oltre c'è la sagoma
  minuterie: 90, // bulloni, ringhiere, scale e cartelli delle stazioni
  figuranti: 130, // chi sale, scende e lavora in stazione si muove entro questa distanza
  palineVicine: 48, palineLontane: 330,
  reti: 380, corde: 200, cartelloni: 420,
  cannoni: 420,
}
