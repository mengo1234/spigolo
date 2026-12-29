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
