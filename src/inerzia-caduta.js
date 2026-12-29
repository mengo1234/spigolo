// Impulso nel riferimento del busto. La velocità persa decide l'energia
// assorbita, la componente trasversale decide il verso della torsione.
const limite = (x, a, b) => Math.max(a, Math.min(b, x))
export function impatto(d, u) {
  const r = u.rotta ?? d.rotta ?? 0
  const lato = Math.cos(r) * u.nx + Math.sin(r) * u.nz
  const dietro = Math.cos(r) * u.nz - Math.sin(r) * u.nx
  const impulso = limite(u.persa, 0, 30)
  return { ...u, lato, dietro, impulso }
}

// Risposta alla coppia frenata dalla neve. L'ampiezza si esaurisce
// durante il recupero, senza dover finire un giro per tornare in asse.
export function torsione(c, stile) {
  const u = c.urto, t = c.vero ?? c.t
  const attrito = limite(c.frena ?? 1, .4, 2)
  const omega = u ? -u.lato * u.impulso * .55
    : -(Math.sign(c.lato) || 1) * Math.min(1, stile?.giro ?? 0) * (c.v0 ?? 0) * .28
  const k = 2.4 + 1.4 * attrito
  return limite(omega / k, -.94, .94) * -Math.expm1(-k * t) * Math.exp(-.6 * attrito * t)
}
