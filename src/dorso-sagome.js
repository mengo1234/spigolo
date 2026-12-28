// Sezioni della giacca lungo l'asse bacino-collo, in metri.
// I punti usati dagli accessori passano dalla stessa superficie del tessuto.
const profilo = [
  [0, .188, .142], [.14, .182, .136], [.32, .164, .122],
  [.48, .166, .123], [.64, .184, .131], [.745, .199, .13],
  [.815, .202, .122], [.86, .193, .115], [.91, .158, .101],
  [.965, .096, .083], [1, .07, .07],
]
const campana = x => Math.exp(-x*x)
const satura = x => Math.min(1, Math.max(0, x))
const raccordo = x => { const t = satura(x); return t*t*(3-2*t) }

export function dorsoSagoma(J, C, tab) {
  // Quanto il braccio trascina avanti la rispettiva scapola. Interpolare
  // fra le due braccia evita uno scalino alla chiusura dell'atlante.
  const [sx, dx] = J.gomiti.map((g, i) =>
    satura(.35 + 2.8 * g.clone().sub(J.spalle[i]).dot(J.fr)))
  const torsione = J.assB.dot(J.fr)
  const flessione = satura(-1.6 * J.fr.y)
  return (t, a) => {
    const [x, z] = tab(profilo, t)
    const lato = Math.cos(a), avanti = Math.sin(a), dietro = Math.max(0, -avanti)
    const tiro = (sx + dx + lato * (sx - dx)) * .5
    const largo = 1 + (C.largo - 1) * (1 - .5 * raccordo((t - .4) / .4))
    const piuma = C.piuma ? (.02 + .085 * Math.abs(Math.sin(t * 7 * Math.PI))) * raccordo((.965-t)/.075) : 0
    const scala = largo * (1 + piuma)
    const petto = C.donna ? .018 * campana((t-.66)/.1) * Math.max(0, avanti) : 0
    const alto = campana((t-.69)/.19) * raccordo((1-t)/.16)
    const scapole = campana((lato*lato-.29)/.22)
    const schiena = alto * dietro * (.008 + .009*flessione + (.013 + .008*tiro)*scapole)
    // Piega obliqua sotto l'ascella e raccolta sopra la vita. Il lato
    // compresso cambia con la torsione, senza dipendere dal fotogramma.
    const quota = t - torsione*lato*.09
    const fianco = lato*lato
    const pince = quota - .48 - .17*fianco - .04*tiro
    const vita = quota - .23 - .075*fianco
    const piega = (C.piuma ? .35 : 1) * raccordo((t-.085)/.12) * raccordo((.82-t)/.16) *
      ((.004 + .006*fianco) * (campana(vita/.07) - .65*campana((vita-.09)/.052)) +
       (.004*dietro + .006*fianco) * (campana(pince/.065) - campana((pince+.075)/.052)))
    return [
      x*scala*(C.donna ? .94 : 1) + piega + .006*alto*tiro,
      z*scala + petto + schiena + piega,
    ]
  }
}
