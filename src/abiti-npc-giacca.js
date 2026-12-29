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

// L'orlo inferiore del guscio ha già un risvolto nella mesh di origine.
// Il suo margine libero punta verso l'alto, al contrario di polso e collo.
// Continuare all'interno con una ghetta antineve fino alla cintura.
const anelli = [.05,.22,.59,1]
const pieghe = [.002,.005,.004,0]
export function foderaGiacca(p, i) {
  const x=p[0], y=p[1], z=p[2]
  const t=anelli[i]
  const piega=pieghe[i]
  const dx=-.52*x, dy=.89-y, dz=.018-.62*z
  // Normale rivolta all'interno, ortogonale alla direzione della piega.
  const n=[-x*dy,x*dx+z*dz,-z*dy]
  return { punto:[x+t*dx,y+t*dy+piega,z+t*dz], n }
}
// Ultima piega dopo aver cucito la zip. Lascia in sede i paraspruzzi
// (da 887 mm), le cuciture e le influenze già assegnate alle ossa.
function fondo(x,y,z) {
  const basso = 1-sfuma(.81,.88,y)
  const lato = sfuma(.08,.18,Math.abs(x))
  const davanti = sfuma(.047,.128,z)
  return [x*(1-.09*basso*lato),
    y+basso*(.023*davanti-.006*(1-davanti)*(1-lato)),z]
}
export function ripiegaGiacca(q) {
  const [x,y,z]=q.p, [a,b,c]=q.n
  const p=fondo(x,y,z), e=.0001
  // Inversa trasposta della deformazione locale per le normali.
  const dx=fondo(x+e,y,z), dy=fondo(x,y+e,z), dz=fondo(x,y,z+e)
  const xx=dx[0]-p[0], xy=dy[0]-p[0], yx=dx[1]-p[1], yy=dy[1]-p[1]
  const nx=(yy*a-yx*b)*e, ny=(xx*b-xy*a)*e
  const nz=(xx*yy-xy*yx)*c-ny*(dz[1]-p[1])/e
  const l=Math.hypot(nx,ny,nz)
  q.p=p
  if(l>0) q.n=[nx/l,ny/l,nz/l]
}
