// Durante il servizio il braccio sinistro compensa la torsione del busto.
// La presa resta l'unico riferimento di vassoio e bicchieri, anche nelle curve.
export function reggiVassoio(c, t, B) {
  const dt = t - (c.ultimoServizio ?? t)
  c.ultimoServizio = t
  if (!c.nuovo && dt > 0 && dt < .28) {
    // Nei tornanti stretti la direzione del percorso può invertire in un quadro.
    // Con il vassoio carico ruota prima lo sguardo e lascia mezzo secondo per il mezzo giro.
    const limite = 2.7 * Math.min(.12, dt)
    const angolo = c.giro - c.moto.g
    c.giro = c.moto.g + Math.min(limite, Math.max(-limite, angolo))
    c.T[B.ty] += 12 * Math.sin(angolo)
  }
  const curva = Math.min(1, Math.max(-1, c.moto.w / 2.7))
  const passo = Math.min(1, Math.hypot(c.vx, c.vz))
  // Il polso è in coordinate del corpo (peso 1). In sosta offre il vassoio un poco in avanti.
  c.mano(0, .325 - .012 * curva, 1.22 + .008 * passo, .38 - .03 * passo, 1)
  c.gomito(0, .35, -1, -1.2)
  c.palmo(0, .07, .006 * Math.sin(2.4 * t + c.s), .98, -.017 * curva, 1, 0)
  // Le falangi si distendono sotto il fondo piatto. Il pollice si apre per sostenere il bordo.
  c.dita(0, -.214, -.98)
  c.T[B.ditaL] = .5
  c.T[B.spL] = 7
  c.T[B.sz] = -3
  c.T[B.sorriso] = .4
}
