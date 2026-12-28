// Quando l'ospite si veste per la neve, preparaGiubbotto ha già cucito
// in fondo al corpo un giaccone e un cappuccio. Finché sono riposti
// NASCOSTO (cappuccio-su.js) li riduce a un punto. Evitiamo di inviare
// proprio quei triangoli, con gli stessi indici e senza ricucire al cambio.
import { CASELLA, GIACCONE } from './cappuccio-su.js'
import { datiOssa, RIGA, POSTO } from './persone-corpo.js'
import { fasceDi } from './ordine-triangoli.js'

export const RISERVA = { tutta: false }

// Solo il suffisso interamente nascosto della singola fascia. Se il modello
// cambia, fermarsi al primo vertice diverso preserva tutto il resto.
function indiciVisibili(I, chi, riga, da, n) {
  let k = n
  while (k > 0) {
    const j = I[da + k - 1] * 4, posto = chi[j]
    if (chi[j + 1] !== riga || (posto < GIACCONE && (posto < POSTO.cappuccio || posto >= POSTO.cappuccio + 5))) break
    k--
  }
  return k + (3 - k % 3) % 3
}

/** Solo sui corpi singoli della festa, dopo ombraCorta. Gli indici si
 * consultano una volta alla consegna del sarto, prima di unaCopia. */
export function giaccaDiRiserva(o, riga) {
  const g = o.geometry, I = g.index.array, chi = g.attributes.chi.array
  const tagli = new Map(), offset = riga * RIGA + CASELLA * 4
  for (const [da, n] of fasceDi(g) ?? [[0, I.length]]) {
    const quanti = indiciVisibili(I, chi, riga, da, n)
    if (quanti < n) tagli.set(da, quanti)
  }
  if (!tagli.size) return o

  let era = -1
  const prima = () => {
    // Solo a vestito del tutto riposto. Dal primo accenno del gesto e
    // con neve sul tessuto si ripristinano esattamente i conti dello shader.
    if (RISERVA.tutta || o.geometry !== g || datiOssa[offset] !== 0 || datiOssa[offset + 1] !== 0 ||
        datiOssa[offset + 2] !== 0 || !(datiOssa[offset + 3] > .5)) return
    const n = tagli.get(g.drawRange.start)
    if (n < g.drawRange.count) { era = g.drawRange.count; g.drawRange.count = n }
  }
  const dopo = () => { if (era >= 0) { g.drawRange.count = era; era = -1 } }
  const ombra = o.onBeforeShadow, torna = o.onAfterShadow
  o.onBeforeRender = prima
  o.onAfterRender = dopo
  o.onBeforeShadow = () => { ombra.call(o); prima() }
  o.onAfterShadow = () => { dopo(); torna.call(o) }
  return o
}
