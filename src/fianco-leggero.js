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
    // Preserva polo e primo anello della calotta (raggio² / quota² circa .11).
    const anello = sfuma(.12, .23, (x * x + z * z) / (y * y))
    return d + anello * k * sfuma(-.240, -.180, y) * sfuma(-.018, -.100, y) * Math.sqrt(centro * centro + piega * piega)
  }
  return { ...F, campo }
}
