// Sotto il rinforzo la tela deve scavalcare il dorso del gambetto
// anche a caviglia flessa. Sul collo del piede resta la chiusura originale.
// t sfuma da 1 a 0 fra 110 e 152 mm, prima di ricalcolare le normali.
export function chiudiGhetta(z, t) {
  const u = Math.min(1, Math.max(0, (-z - .025) / .055))
  const retro = u*u*(3 - 2*u)
  return z - (z + .010) * (.18 - .17*retro) * t
}
