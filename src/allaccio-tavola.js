// Posa ferma 6. Coordinate nel piano tangente della pista, prima di A.posa.
export function allaccioTavola({ V, inclina, euler, mano, SUOLA, PIEDI_TAVOLA }) {
  const inclinazione = euler(-0.42, 0, 0)
  // A.posa alza la radice di 65 mm. Con questa inclinazione il bordo
  // della tavola scende di circa 60 mm rispetto al centro.
  const centro = V(0, -0.005, 0.5)
  const piedi = [1, -1].map(l => {
    const q = inclinazione.clone().multiply(euler(0, l * 0.15, 0))
    // Inversa di sulPiede in tavola(), compresa la rotazione dello scarpone.
    const p = centro.clone().add(V(l * PIEDI_TAVOLA, 0, 0)).add(V(0, SUOLA, -0.03).applyQuaternion(q))
    return { p, q, sci: true }
  })
  return {
    ...inclina(50), anca: V(0, 0.068, -0.36), piedi,
    ginocchia: [V(0.5, 1, 0.2), V(-0.5, 1, 0.2)],
    // Gomiti in avanti sopra le ginocchia, guanti sulla cinghia interna.
    braccia: [0, 1].map(i => mano(i, 0.17, i ? 0.2085 : 0.21, 0.42, [0, 1, 1])),
    testa: [0.62, 0, 0], senzaZaino: false,
    rifinisci: J => (J.tavola = { p: centro, q: inclinazione.clone().multiply(euler(0, -Math.PI / 2, 0)) }),
  }
}

// Da chiamare in muoviFermo sui pesi visivi, dopo la convergenza di n.pesi.
// Le pose sono relative alla base e indicizzate a partire dalla prima.
export function maniAllaccio(n, w, F) {
  if (!n.tavola) return
  const a = F.allaccia - 1, s = F.seduto - 1
  const chiude = w[a], seduto = w[s]
  if (!(chiude > 0)) return

  // Il tratto rettilineo porta i polsi dalla neve dietro il fianco alle
  // cinghie passando dentro le cosce. La spinta apre i gomiti di lato.
  // Bézier quadratica fra le due pose, identica nei due versi.
  const passo = chiude * seduto
  // La seduta respira fra .87 e .99. Usa parte del peso neutro residuo
  // per aprire i gomiti anche quando il punto di partenza non è la 7 piena.
  let neutro = 1
  for (let i = 0; i < w.length; i++) neutro -= w[i]
  w[a] -= passo
  w[s] -= passo
  w[F.spinta - 1] += 2 * passo + 4 * passo * Math.max(0, neutro)

  // Nel rientro due spostamenti opposti sommati insieme stringono
  // la manica contro la coscia. Mantieni lo spostamento netto.
  const sx = F.pesoS - 1, dx = F.pesoD - 1
  // Sfuma anche la correzione quando dell'allaccio resta meno di 1/4096.
  const comune = Math.min(w[sx], w[dx]) * Math.min(1, 4096 * chiude)
  w[sx] -= comune
  w[dx] -= comune
}
