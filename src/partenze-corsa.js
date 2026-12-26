// Partenza e frenata per gli NPC di corsa. Il passo di ACCAD, l'inerzia
// e i due appoggi rimangono quelli di Corpo. Qui si raccordano le braccia
// e il carico sulle ginocchia con quattro transizioni di Nara Motion.
import { CORSE } from './partenze-registrate.js'

const tra=(a,b,t)=>a+(b-a)*t
function curva(a,b,x){
  const u=Math.max(0,Math.min(1,(x-a)/(b-a)))
  return u*u*(3-2*u)
}

// versoPunto applica già un filtro di 0,25 s. Anticipiamo di mezzo
// metro lo scarico. Rimane una velocità minima per varcare la soglia
// anche al passo corto, senza oltrepassare il punto di destinazione.
export function velocitaArrivo(v,resto){
  return v<2 ? v : Math.min(v,Math.max(.23,resto*2.35-.48))
}

// Venticinque pose a 30 Hz. Due velocità, le prime due prese partono,
// le altre si arrestano. Lo specchio scambia le mani e ribalta solo X.
function leggi(lenta,rapida,i,t,k){
  return .001*tra(tra(lenta[i],lenta[i+28],t),tra(rapida[i],rapida[i+28],t),k)
}

export function raccordaCorsa(c,t,B){
  const v=Math.hypot(c.vx,c.vz),T=c.T,pre=c.vCorsa??0
  const dt=t-(c.tCorsa??-1)
  c.tCorsa=t
  c.vCorsa=v
  if(c.partito===undefined||dt>.3||dt<0||c.nuovo){
    // Chi è già in corsa quando entra nell'inquadratura non riparte.
    c.partito=v<1.6 ? t : -Infinity
    c.frenata=-Infinity
    c.specchioCorsa=c.turno===1
    c.puntaCorsa=v
  }else if(v>1.8 && pre-v>dt*1.35 && t-c.frenata>1.1 && t-c.partito>.34){
    c.frenata=t
    // Anticipare il braccio che sta già avanzando, senza invertirlo.
    c.specchioCorsa=T[B.R+2]>T[B.L+2]
    c.puntaCorsa=pre
  }
  const frena=c.frenata>=c.partito
  const tempo=t-(frena?c.frenata:c.partito)
  if(tempo<0||tempo>=.8||c.fermi||c.aria||c.siede)return
  if(!frena)c.puntaCorsa=Math.max(v,c.puntaCorsa)
  // L'azione assume il ritardo naturale delle molle di Corpo. Quando
  // si gira di scatto diamo la precedenza all'equilibrio in curva.
  const peso=curva(0,.15,tempo)*curva(.80,.46,tempo)*curva(2.7,.32,Math.abs(c.moto.w))
    *(frena?curva(.06,.68,v):curva(.14,1.08,v))
  if(peso<.001)return
  const a=frena?2:0,L=CORSE[a],R=CORSE[a+1],k=curva(2.8,4.35,c.puntaCorsa)
  const x=tempo*30,n=Math.min(23,Math.floor(x)),u=x-n,h=n*28,riflessa=c.specchioCorsa
  for(let i=0;i<2;i++){
    const o=i?B.R:B.L, j=h+12*(riflessa?1-i:i), s=i?-1:1
    for(let b=0;b<12;b++){
      let m=leggi(L,R,j+b,u,k)
      if(riflessa&&b%3===0)m=-m
      if(b===0)m=s*Math.max(.212,Math.abs(m)+.013)
      T[o+b]=tra(T[o+b],m,peso*(b<3?.69:b<6?.63:.72))
    }
    T[i?B.spR:B.spL]+=s*peso*(T[o+1]-1.015)*15
  }
  const basso=leggi(L,R,h+25,u,k), petto=leggi(L,R,h+27,u,k)*180/Math.PI
  T[B.by]=tra(T[B.by],Math.max(-.075,basso*.70),peso*.70)
  T[B.bx]+=(riflessa?-1:1)*peso*leggi(L,R,h+24,u,k)*.53
  T[B.bz]+=peso*leggi(L,R,h+26,u,k)*.26
  // La spinta è già in inerzia(). Evitiamo di contarla per intero
  // due volte nelle spalle, specialmente quando il busto si raddrizza.
  const spinta=c.moto.az
  T[B.sx]=tra(T[B.sx],petto+3-spinta*2.35,peso*.72)
  T[B.tx]=tra(T[B.tx],-petto*.56+spinta*1.25,peso*.64)
}

// Rientro dal saluto o dal soccorso. Le mani descrivono un arco davanti
// alla spalla per raggiungere il primo passo. La postura di chi si copre
// ha già il proprio raccordo in Corpo.quadro.
export function lasciaGesto(c,t,B){
  const u=t-c.partito
  if(!(u>=0&&u<.54))return
  if(u===0){
    c.liberaMani=0
    if(c.nuovo||c.era||c.riparo)return
    for(let i=0;i<2;i++){
      const o=i?B.R:B.L
      if(c.X[o+1]<1.32&&c.X[o+1]>.62&&c.T[o+1]<1.5)continue
      c.liberaMani|=1<<i
      const a=c.gestoCorsa??=new Float32Array(6),j=i*3
      for(let k=0;k<3;k++)a[j+k]=c.X[o+k]
      // Da inginocchiato la mano era vincolata al suolo, ora risale
      // con il bacino. Lascia morbido il gomito mentre il busto si alza.
      if(a[j+1]<.62){
        a[j+1]+=Math.max(0,-c.X[B.by])+.15
        a[j+2]-=.10
      }
    }
  }
  if(!c.liberaMani)return
  const f=curva(0,.54,u),w=4*f*(1-f)
  for(let i=0;i<2;i++)if(c.liberaMani&(1<<i)){
    const o=i?B.R:B.L,j=3*i,s=i?-1:1
    for(let k=0;k<3;k++)c.T[o+k]=tra(c.gestoCorsa[j+k],c.T[o+k],f)
    c.T[o]+=s*.08*w
    c.T[o+2]+=.17*w
  }
}
