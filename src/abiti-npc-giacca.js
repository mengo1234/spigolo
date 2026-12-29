// Metri nel cartamodello, prima delle proporzioni individuali.
// Si sfuma prima dei paraspruzzi precalcolati delle tasche anteriori.
function sfuma(a,b,x) {
  const t = Math.max(0, Math.min(1, (x-a)/(b-a)))
  return t*t*(3-2*t)
}

export function tagliaGiacca(p, imbottita) {
  const x = p[0], y = p[1], z = p[2]
  if (y >= 1.31 || z >= .09 || Math.abs(x) >= .26) return
  const pannello = (1-sfuma(.015,.09,z)) * (1-sfuma(.205,.26,Math.abs(x)))
  const vita = sfuma(.94,1.115,y) * (1-sfuma(1.115,1.31,y))
  const fondo = 1-sfuma(.805,.93,y)
  const lato = sfuma(.065,.19,Math.abs(x))
  // La tela scavalca l'incavo lombare. L'elastico torna verso il
  // fianco e risale alle estremità senza accorciare la coda centrale.
  p[0] += x * pannello * ((imbottita ? .071 : .094)*vita - .034*fondo)
  p[1] += (imbottita ? .004 : .009) * lato * fondo * pannello
  p[2] -= sfuma(.02,.12,-z) * pannello * (.006*vita + .012*fondo)
}

// Al centro dietro l'elastico resta sul bacino. Il fianco segue
// in parte la propria coscia, la parte frontale conserva la presa.
export function presaOrlo(p, presa, imbottita) {
  const scarico = imbottita ? .32 : .54
  return presa * (1 - scarico*(1-sfuma(-.14,.09,p[2])))
}
