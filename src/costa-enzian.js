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

// Il ciglio del bastione curvo, da ponente a levante, nel sistema del rifugio.
// Ricalcato sulla pianta vista dall'alto; enzian-bastione.js ci alza sopra il muro.
export const CIGLIO = [[-19.65, 7.46], [-17.57, 8.46], [-15.47, 9.43], [-13.29, 10.19], [-11.05, 10.74], [-8.76, 11.11], [-6.46, 11.25], [-4.15, 11.17],
  [-1.87, 10.81], [0.33, 10.11], [2.42, 9.11], [4.34, 7.84], [6.05, 6.29], [7.43, 4.44], [8.41, 2.35]]
/** Quanto scende il terreno ai piedi del muro rispetto al piazzale. */
export const SALTO = 3.5
/** Distanza dal ciglio: negativa sul piazzale, positiva a valle. */
export function dalCiglio(u, v) {
  let m = 1e9, bordo = 0
  for (let i = 1; i < CIGLIO.length; i++) {
    const [ax, az] = CIGLIO[i - 1], [bx, bz] = CIGLIO[i], ux = bx - ax, uz = bz - az
    const t = Math.max(0, Math.min(1, ((u - ax) * ux + (v - az) * uz) / (ux * ux + uz * uz)))
    m = Math.min(m, Math.hypot(u - ax - ux * t, v - az - uz * t))
    if (u >= ax && u <= bx) bordo = az + uz * (u - ax) / ux
  }
  const [x0, z0] = CIGLIO[0], [x1, z1] = CIGLIO.at(-1)
  if (u < x0) bordo = z0 + 1.2 * (u - x0)
  if (u > x1) bordo = Math.max(0.2, z1 - 1.18 * (u - x1))
  return v < bordo ? -m : m
}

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
    const a = u < 0 ? 1 - dolce(20, 32, -u) : 1 - dolce(11, 32, u)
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
    // Il piazzale resta in piano fin sotto la pavimentazione. La maglia disegnata
    // ha nodi ogni 2,5 m: il salto si fa sotto le lastre, prima del muro, così la
    // neve non sbuca davanti ai sassi. Alle due estremità il salto si spegne.
    const d = dalCiglio(u, v), giu = SALTO * dolce(-23.5, -19.9, u) * (1 - dolce(8.2, 12.5, u))
    const t = d <= 0 ? 0 : d / (d + fine - v)
    const y = piano - giu * dolce(-5.2, -2.5, d) + (quota - piano + giu) * (0.8 * t + 0.2 * t * t * (3 - 2 * t))
    return h + (y - h) * a * (1 - dolce(0.76, 1, t))
  }
}
