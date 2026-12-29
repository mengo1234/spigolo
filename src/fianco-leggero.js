// Solo per le due superfici dei pantaloni. Il campo condiviso con la giacca resta intatto.
const sfuma = (a, b, x) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

export function fiancoLeggero(F, J, C, lod) {
  if (lod || F.pieghe || C.tavola || J.seduto || F.su.y < .45) return F
  // In alcune pose sedute manca il flag. Evita di scavare la stoffa in appoggio.
  if (Math.max(J.ginocchia[0].y, J.ginocchia[1].y) >= J.anca.y - .10) return F
  const k = C.largo > 1 ? 1.12 : C.donna ? .955 : 1
  const campo = (x, y, z, quale, tasca) => {
    const d = F.campo(x, y, z, quale, tasca)
    if (y <= -.240 || y >= -.018 || z >= .105) return d
    // Alleggerisci il centro dietro, sfumando prima dei fianchi.
    const centro = .010 * sfuma(.090 * k, 0, Math.abs(x)) * sfuma(.025, -.075, z)
    // Togli pienezza alla piega bassa, lungo il passaggio alle due cosce.
    const piega = .009 * sfuma(-.070, -.155, y) * sfuma(-.115, -.025, z) * sfuma(.105, .005, z)
    // Escludi dalla piega larga il primo anello della calotta.
    const anello = sfuma(.12, .23, (x * x + z * z) / (y * y))
    const peso = sfuma(-.240, -.180, y)
    const base = d + anello * k * peso * sfuma(-.018, -.100, y) * Math.sqrt(centro * centro + piega * piega)
    // In flessione profonda mantieni la forma di appoggio della caduta.
    if (F.su.y < .55 || z >= -.015) return base
    const r = Math.abs(x) / k
    // Rientra sotto il centro senza spostare il polo comune alle due cosce.
    const sotto = sfuma(-.028, -.048, z) * sfuma(-.075, -.052, z) * sfuma(-.125, -.150, y) * sfuma(.035, 0, r)
    // Due volumi poco profondi, rastremati verso il fianco e la cintura.
    const curva = sfuma(-.075, -.104, z) * sfuma(-.018, -.067, y)
    const lobo = sfuma(.012, .068, r) * sfuma(.12, .068, r)
    // Rastrema la calotta, lasciando alla coscia il suo sostegno in curva.
    const fianco = tasca ? sfuma(.087, .13, r) * sfuma(-.015, -.06, z)
      * sfuma(-.145, -.10, y) * sfuma(-.018, -.06, y) : 0
    const alto = sfuma(-.103, -.118, z) * sfuma(-.018, -.064, y) * sfuma(.065, 0, r)
    return base + k * peso * (.009 * sotto - .006 * curva * lobo + .008 * fianco + .004 * alto)
  }
  return { ...F, campo }
}
