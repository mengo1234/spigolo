// Coordinate locali al sedile. Le gambe del tavolo sono a 72 cm dal
// centro nel modello in legno, a 82 cm in quello pieghevole di edile.js.
// Si calcola solo quando si prende posto. Poi i riferimenti restano fermi.
export function sottoTavolo(c, f, i) {
  const { u, v, d } = c.panca, k = c.k, stretto = d < .6
  const segno = i ? -1 : 1, fuori = -Math.sign(u) * v
  const rigido = c.calzata?.rigida
  const largo = (.118 + .018 * Math.sin(c.s)) * k
  const spazio = (stretto ? .82 - .018 : .72 - .065) - Math.abs(u) - .087 * k
  // Quando il piede esterno sfiorerebbe il cavalletto, i due piedi si
  // spostano insieme verso il centro, senza incrociare le ginocchia.
  const sposta = Math.max(0, largo - spazio)
  const x = segno * largo - fuori * sposta
  const angolo = segno * (rigido ? .084 : .13) - fuori * Math.min(.13, sposta * 2)
  // Una scarpa avanza appena più dell'altra. Sulle panche strette le
  // punte rimangono dalla propria parte, anche con lo scarpone lungo.
  const avanzo = Math.min(.409 * k, d - .02 - .212 * k - .01)
  const z = avanzo - (.018 + .015 * Math.sin(c.s + .9)) * (segno * Math.cos(c.s) > 0 ? 1 : 0)
  const co = Math.cos(c.giro), si = Math.sin(c.giro)
  f.x = c.x + x * co + z * si
  f.z = c.z - x * si + z * co
  f.g = c.giro + angolo
}
