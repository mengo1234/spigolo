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
const risalita = [.05,.76,.94,1]
export function foderaGiacca(p, i) {
  const x=p[0], y=p[1], z=p[2]
  const t=anelli[i]
  // Il primo tratto è il cordoncino già cucito al bordo.
  const fianco=sfuma(.022,.106,Math.abs(x))*(1-sfuma(-.022,.08,z))
  if(i===0 || !fianco){
    const dx=-.52*x, dy=.89-y, dz=.018-.62*z
    return {punto:[x+t*dx,y+t*dy+pieghe[i],z+t*dz], n:[-x*dy,x*dx+z*dz,-z*dy]}
  }
  // Sul fianco il bacino ruotato trascina in basso la parte interna.
  // La fodera risale prima di stringersi. Il tratto centrale e la zip
  // conservano il taglio precedente e ogni fila eredita i pesi del bordo.
  const lato=sfuma(-.08,-.025,z)
  const dx=(-.52+.045*fianco)*x
  const dy=.89+(.020+.028*lato)*fianco-y
  const dz=.018-.62*z+fianco*(.205*z-.011-.014*lato)
  // La piega dietro la cresta iliaca resta arretrata durante l’allaccio.
  const richiamo=.025*lato*fianco
  const u=t+(risalita[i]-t)*fianco
  // Tangente lungo la sezione, dalla fila precedente alla successiva.
  const k=i-1, h=Math.min(i+1,3)
  const passo=anelli[h]-anelli[k]
  const alza=dy*(passo+(risalita[h]-risalita[k]-passo)*fianco)+pieghe[h]-pieghe[k]
  const rientro=(x*dx+z*dz)*passo+(k===1 ? z*richiamo : 0)
  const n=[-x*alza,rientro,-z*alza]
  return { punto:[x+t*dx,y+u*dy+pieghe[i],z+t*dz-(i===1 ? richiamo : 0)], n }
}
// Ultima piega dopo aver cucito la zip. Lascia in sede i paraspruzzi
// (da 887 mm), le cuciture e le influenze già assegnate alle ossa.
function fondo(x,y,z) {
  const basso = 1-sfuma(.81,.88,y)
  const lato = sfuma(.08,.18,Math.abs(x))
  const davanti = sfuma(.047,.128,z)
  // Coda arrotondata sotto il bacino. La ripresa si arresta prima
  // delle anche e lascia libere le estremità che seguono la coscia.
  const retro = basso * sfuma(.025,.081,-z)
  const centro = 1-sfuma(.050,.125,Math.abs(x))
  const caduta = retro * .014*centro
  const rientro = retro * .022*centro
  return [x*(1-.09*basso*lato),
    y-caduta+basso*(.023*davanti-.006*(1-davanti)*(1-lato)),z+rientro]
}
export function ripiegaGiacca(q) {
  const [x,y,z]=q.p, [a,b,c]=q.n
  const p=fondo(x,y,z), e=.0001
  // Inversa trasposta della deformazione locale per le normali.
  const dx=fondo(x+e,y,z), dy=fondo(x,y+e,z), dz=fondo(x,y,z+e)
  const xx=dx[0]-p[0], xy=dy[0]-p[0], yx=dx[1]-p[1], yy=dy[1]-p[1], yz=dz[1]-p[1]
  const zx=dx[2]-p[2], zy=dy[2]-p[2], zz=dz[2]-p[2]
  const nx=(yy*zz-yz*zy)*a+(yz*zx-yx*zz)*b+(yx*zy-yy*zx)*c
  const ny=-xy*zz*a+xx*zz*b+(xy*zx-xx*zy)*c
  const nz=xy*yz*a-xx*yz*b+(xx*yy-xy*yx)*c
  const l=Math.hypot(nx,ny,nz)
  q.p=p
  if(l>0) q.n=[nx/l,ny/l,nz/l]
}
