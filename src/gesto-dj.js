import { B, liscio, vivo } from './movimenti.js'
import { misuraCapo } from './persone.js'

const punto = {}
const tra = (a,b,u) => a+(b-a)*u
const fase = (u,a,b,c,d) => liscio(a,b,u)*(1-liscio(c,d,u))

// Il banco è fisso in metri, il polso si muove nello spazio locale del corpo.
// Dal polso al centro del palmo ci sono 85 mm in avanti e 22 verso il piano.
export function gestoDJ(p,dt) {
  const {corpo:c,m,t}=p, {T,k}=c, b=m.b
  c.vx=c.vz=0
  c.riposo()
  vivo(c,t)
  c.presto=.6
  const u=(b+8*c.s)%32, battuta=.5-.5*Math.cos(b*2*Math.PI)
  const ascolta=fase(u,0,1.8,6.3,8)
  const testa=fase(u,0,1.3,6.6,8.4)
  // Un coro può iniziare a metà gesto. Il richiamo aspetta il distacco
  // dalla cuffia e rientra gradualmente anche alla fine del giro.
  m.richiama=tra(m.richiama??0,m.coro?1:0,1-Math.exp(-dt*2.5))
  const saluta=tra(fase(u,16,18.3,21.7,24),fase(u,15.2,17.4,22.4,24.9),m.richiama)
  T[B.ginocchia]=.029+.034*battuta*(1-.8*testa)
  T[B.sx]=12+2*battuta*(1-testa)-4*testa
  T[B.tx]=tra(T[B.tx]+7*battuta,4,testa)
  T[B.ty]=tra(T[B.ty],9,testa)
  T[B.tz]=tra(T[B.tz],-11,testa)
  T[B.spL]+=9*testa+14*saluta
  T[B.sorriso]=.6
  if(m.hey) T[B.bocca]=.8

  for(let i=0;i<2;i++){
    const s=i?-1:1, disco=i?fase(u,2,3.2,5.6,6.8)+fase(u,18,19.2,21,22.2)
      : fase(u,9,10.3,13.8,15.1)+fase(u,25,26.3,29,30.3)
    // Tasti a 42 cm dal DJ e bordo interno del vinile di raggio 153 mm.
    const corsa=Math.sin(b*Math.PI)*.023
    // Il peso segue il piatto. Ruota il polso verso il centro del disco
    // così il gomito conserva margine anche con la cuffia premuta.
    T[B.bx]+=s*.048*disco
    T[B.sx]+=7*disco
    T[B.sy]-=s*6*disco
    let dx=s*.47*disco, dy=0, dz=Math.sqrt(1-dx*dx), nx=0, ny=-1
    let x=s*tra((i ? .24 : .26)+.0165,.46,disco)/k-.085*dx
    let y=(tra(1.037,1.035,disco)+.042*4*disco*(1-disco))/k+.022
    let z=tra(.42,.49+corsa,disco)/k-.085*dz
    const alza=i?0:ascolta+saluta
    if(alza>0){
      const arco=4*alza*(1-alza)
      if(ascolta>0){
        // Stesso riferimento Head e stessa scala di Persone.posaCose.
        const [,scala]=p.capo??=misuraCapo(p.spec.forma)
        const h=punto
        if(c.nuovo){
          // Prima del primo quadro le ossa non sono ancora in posizione.
          h.x=.15; h.y=1.65; h.z=.15
        } else {
          c.posa.punto(h,'Head',.128*scala,.09+.015*scala,.01*scala)
          c.locale(h,h.x,h.y,h.z)
        }
        x=tra(x,h.x+.022,ascolta)
        y=tra(y,h.y-.085,ascolta)
        z=tra(z,h.z+.014,ascolta)
      } else {
        x=tra(x,.34+.06*Math.sin(b*Math.PI),saluta)
        y=tra(y,1.92+.055*battuta,saluta)
        z=tra(z,.21,saluta)
      }
      x+=.107*arco
      y+=.085*arco
      dx=-.08*arco
      dy=alza
      dz=1-alza-.16*ascolta
      nx=-alza
      ny=alza-1
    }
    c.mano(i,x,y,z,1)
    c.gomito(i,s*(.62+.2*alza),-.55-.35*alza,-.75+.89*alza)
    c.palmo(i,dx,dy,dz,nx,ny,0)
    c.dita(i,.14+.14*alza,.22+.11*alza)
  }
}
