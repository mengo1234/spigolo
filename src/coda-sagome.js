// Coda della testa leggera. Stessa radice e stessa linea di caduta ai tre livelli.
// Le due ciocche vicine condividono la tinta dell'atlante della folla.
export function codaSagoma(B, J, C, lod, H, { tubo, spezzata, V, Z }) {
  const lato = V(1, 0, 0).applyQuaternion(J.qTesta)
  const scala = C.bimbo ? .90 : 1
  // La sezione sottile passa fra nuca e bordo inferiore del casco.
  const radice = V(0, -.010, -.099).applyMatrix4(H)
  const nodo = V(-.005, -.059, -.150).applyMatrix4(H)
  const punta = V(.014, -.215, -.177).applyMatrix4(H)
  // Una parte della lunghezza cade sotto il proprio peso invece di ruotare
  // rigidamente con il casco. Nelle cadute il richiamo resta limitato.
  punta.addScaledVector(V(0, 1, 0).applyQuaternion(J.qTesta), .045)
  punta.y -= .045
  // Il colletto segue il busto anche quando la testa si gira. Lascia spazio
  // alla profondità della ciocca sul retro, senza spostare l'attacco alla nuca.
  const dietro = (v, distanza) => {
    const z = V().subVectors(v, J.petto).dot(J.fr)
    v.addScaledVector(J.fr, -Math.max(0, distanza + z))
  }
  dietro(nodo, .123)
  dietro(punta, .132)
  const linea = spezzata(radice, nodo, punta, .23)
  const zona = Z('capelli')
  // Strozzatura alla nuca, ventaglio schiacciato contro la giacca, punta fine.
  // La torsione sposta la luce lungo il dorso senza una seconda tinta.
  tubo(B, {
    tagli: lod ? [0, .46, 1] : [0, .19, .44, .72, 1],
    lati: lod ? 4 : 6, centro: linea, assi: lato, zona,
    raggi(t, a) {
      const onda = Math.sin(Math.PI * t)
      const r = (.013 * (1 - t) + .0015 + (lod ? .024 : .021) * onda) * scala
      const solco = 1 + .11 * onda * Math.cos(3 * a + 3.8 * t)
      return [r * solco, r * (.32 + .30 * onda) * solco]
    },
  })
  if (lod) return
  // Ciocca esterna: nasce dentro la massa, segue il dorso e si stacca
  // lateralmente prima della punta. 48 + 12 triangoli, 47 vertici.
  const fuori = V(0, 0, -1).applyQuaternion(J.qTesta)
  tubo(B, {
    tagli: [0, .54, 1], lati: 3, zona, assi: lato, giro: Math.PI / 2,
    centro(t) {
      const u = .12 + .76 * t
      return linea(u).addScaledVector(lato, -.004 - .022 * t)
        .addScaledVector(fuori, .015 * Math.sin(Math.PI * u))
    },
    raggi(t) {
      const r = (.004 * (1 - t) + .001 + .010 * Math.sin(Math.PI * t)) * scala
      return [r, r * .74]
    },
  })
}
