// Confronta le lunghezze dei due fianchi nella posa di destinazione.
// Le sagome di servizio hanno zaino esplicito (anche quando è false).
// La sagoma sportiva 2 è condivisa da più sciatrici.
export function caricoVita(J, C) {
  if (!C.donna || C.piuma || C.tavola || C.zaino !== undefined ||
      J.seduto || !J.sci || J.su.y < .65 || J.fr.y >= -.25) return 0
  // A sci piatti la sola rotazione delle spalle non comprime la vita.
  const inclinazione = Math.min(1, Math.abs(J.assB.y)*6)
  if (!inclinazione) return 0
  const sx = J.spalle[0].distanceTo(J.anche[0])
  const dx = J.spalle[1].distanceTo(J.anche[1])
  if (Math.abs(dx-sx)<.001) return 0
  return inclinazione*Math.max(-1, Math.min(1, (dx-sx)*38))
}

// La cresta risale verso il fianco corto. Una gola più bassa la collega
// al centro del pannello. La cresta intercetta la prima sezione utile
// anche nei tagli radi, che saltano tutta la zona tra .085 e .495 al centro.
export function piegaVita(t, lato, dietro, carico) {
  if (t <= .21 || t >= .55 || dietro <= 0) return 0
  const u = carico > 0 ? lato : -lato
  const quota = t - .397 - .114*u + .092*u*u
  const bordo = Math.min(1, (t-.21)/.095, (.55-t)/.075)
  const tela = bordo*bordo*(3-2*bordo)*dietro*Math.abs(carico)
  const cresta = Math.max(0, 1-(quota/.123)**2)
  const gola = Math.max(0, 1-((quota+.114)/.091)**2)
  // Sul lato disteso una trazione larga contrasta la raccolta,
  // anche quando rimane un solo anello fra elastico e petto.
  const tiro = Math.max(0, 1-((t-.427)/.114)**2)*Math.max(0,-u)
  // Le sezioni rade passano a .495 dietro. Incava la tela sopra la raccolta
  // fino a quella fila, con una diagonale che si inverte in curva.
  const centro = Math.max(0,1-((t-.414-.081*u)/.097)**2)
  const ponte = -.005*centro*centro*Math.max(0,1-5*u*u)
  return tela * (ponte + (.0115+.0105*u)*(cresta*cresta - .46*gola*gola) - .009*tiro*tiro)
}
