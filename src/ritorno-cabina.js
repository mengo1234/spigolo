// La coppia resta legata alla vettura fisica, anche al cambio di giro.
export const caricoRitorno = i => i % 9 === 2 ? 2 : 0

const liscio = (a, b, x) => {
  const u = Math.max(0, Math.min(1, (x - a) / (b - a)))
  return u*u*(3 - 2*u)
}

// Scendendo a valle si esce fra le stesse colonne dell'arrivo in cima.
// Dopo l'anta, però, c'è un corridoio fra il plinto a x=4,55 e la
// rete a x=5,98. Si prende in fila indiana e si sale sul tappeto.
export function uscitaValle(m, j, t) {
  const k = j ? liscio(3.08, 4.25, t) : liscio(2.21, 2.92, t)
  if (t <= 2.21) return true
  m.x += (5.45 - m.x) * k
  m.z += (m.strada - (j ? .83 : .53) - m.z) * k
  // Chi ha il vano più esterno taglia di 22 cm la curva e svolta
  // quando la coda del paio precedente ha liberato il passaggio.
  if (j) {
    m.giro *= 1 - liscio(3.08, 3.76, t)
    m.x -= .22 * liscio(2.92, 3.37, t) * (1 - liscio(3.55, 4.35, t))
  } else m.giro *= 1 - k
  // Il piede scende dal bordo di cemento più tardi rispetto al percorso
  // di monte. Qui il bordo è sempre alle nostre spalle dopo z=5,70.
  m.su = .02 + .18 * liscio(3.85, 4.15, m.x) * liscio(5.25, 4.98, m.x) * liscio(5.85, 5.55, m.z)
    + .14 * liscio(12.96, 13.36, m.z)
  return m.z < 16.65 // fino in fondo al tappeto, anche per chi è più lento
}
