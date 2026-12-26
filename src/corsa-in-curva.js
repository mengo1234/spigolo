// Nara Motion, sequenze di corsa in curva generate con Kimodo e MotionBricks.
// 24 campioni per giro del passo, 13 canali per lato. Le posizioni sono in mm.
// La caviglia è campionata dalla fase del piede libero, mai dall'orologio.
import { CURVE } from './curve-registrate.js'

const liscio=(a,b,x)=>{
  const t=Math.max(0,Math.min(1,(x-a)/(b-a)))
  return t*t*(3-2*t)
}
const tra=(a,b,k)=>a+(b-a)*k
function campione(fase,lato,canale,veloce) {
  const x=(fase-Math.floor(fase))*24,i=Math.floor(x)
  const k=lato*13+canale, a=i*26+k, b=(i+1)%24*26+k
  const p=CURVE[0],q=CURVE[1]
  return tra(tra(p[a],p[b],x-i),tra(q[a],q[b],x-i),veloce)*.001
}

// Il moto angolare è quello del corpo, già filtrato dall'inerzia della camminata.
// Il passo di partenza rimane quello catturato da ACCAD. Cambiano la
// controspinta delle braccia e l'altezza del tallone nella fase di volo.
export function corsaInCurva(c,B,v,fase) {
  const omega=c.moto.w, velocita=liscio(1.95,2.95,v), peso=velocita*liscio(.1,.92,Math.abs(omega))
  if(!(peso>0))return
  const specchio=omega<0, veloce=liscio(2.85,3.8,v), t=fase+(specchio?.5:0), T=c.T
  for(let i=0;i<2;i++){
    const lato=specchio?1-i:i, o=i?B.R:B.L
    for(let j=0;j<12;j++){
      const segno=specchio&&j%3===0?-1:1
      let x=segno*campione(t,lato,j,veloce)
      if(!j) x=(i?-1:1)*Math.max(.216, Math.abs(x)+.024)
      T[o+j]=tra(T[o+j],x,peso*(j<6?.72:.83))
    }
    const a=campione(t,lato,1,veloce)
    T[i?B.spR:B.spL]+=peso*(i?-1:1)*(a-1.08)*16
  }
}

// L'alzata registrata è maggiore per la gamba esterna. Non spostare mai
// un appoggio, nemmeno quando la curva cambia segno fra due fotogrammi.
export function talloneInCurva(c,i,f,v) {
  const omega=c.moto.w
  if(!c.va||f.t<=0||f.t>=1||v<=1.95||!(Math.abs(omega)>.1))return 0
  const l=omega<0?1-i:i, fase=.30+.70*f.t+.5*l
  const h=campione(fase,l,12,liscio(2.85,3.8,v))
  const k=liscio(1.95,2.95,v)*liscio(.1,.92,Math.abs(omega))
  return Math.min(.058,Math.max(0,(h-.105)*.31))*Math.sin(Math.PI*f.t)**2*k
}
