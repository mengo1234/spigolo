// Pendio dell'Enzianhütte tra la cresta e la statale del Giovo. A monte della
// carreggiata rimangono due nodi del rilievo da 5 m per oltre 10 m di dislivello.
// Si raccordano le quote dopo l'interpolazione, senza muovere i nodi della strada.
function dolce(a, b, x) {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

// Limite interno della banchina nel sistema locale del rifugio. A destra
// la statale gira verso la casa. Il test copre tutta la larghezza della curva.
const piede = u => 24.8 - 0.26 * Math.max(0, u) - 0.56 * Math.max(0, u - 8)

export function costaEnzian(mondo) {
  const r = mondo.M.rifugi.find(q => q.n === 'Enzianhütte')
  if (!r) return null
  const [x0, z0] = r.p, s = Math.sin(r.rot), c = Math.cos(r.rot)
  const piano = mondo.altezza(x0, z0)
  const quote = Array.from({ length: 17 }, (_, i) => {
    const u = i * 4 - 32, v = piede(u)
    return mondo.grezza(x0 + u * c + v * s, z0 - u * s + v * c)
  })
  return (x, z, h) => {
    const dx = x - x0, dz = z - z0
    if (dx < -36 || dx > 44 || dz < -62 || dz > 30) return h
    const u = dx * c - dz * s, v = dx * s + dz * c
    const a = 1 - dolce(11, 32, Math.abs(u))
    if (a <= 0) return h
    if (v < 0) {
      // A monte si riprende la pendenza del crinale oltre la parete di fondo.
      const salita = Math.max(0, -v - 12.5)
      const y = piano + salita * 0.68 * dolce(-3, 4, salita)
      return h + (y - h) * a * (1 - dolce(32, 58, -v))
    }
    const fine = piede(u)
    if (v >= fine) return h
    const k = (u + 32) / 4, i = Math.floor(k), quota = quote[i] + (quote[i + 1] - quote[i]) * (k - i)
    // La neve resta in piano fino alle rastrelliere e alla gente davanti al varco.
    const inizio = Math.max(0, Math.min(12.45 - 0.085 * Math.abs(u), 19.8 - 0.76 * u))
    const t = Math.max(0, (v - inizio) / (fine - inizio))
    const y = piano + (quota - piano) * (0.8 * t + 0.2 * t * t * (3 - 2 * t))
    return h + (y - h) * a * (1 - dolce(0.76, 1, t))
  }
}
