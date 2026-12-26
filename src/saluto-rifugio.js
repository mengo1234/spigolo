// Millimetri e angoli ricavati dalle riprese sono già sulla scala del rig
// adulto. La Posa applica la scala della persona una sola volta.
import { BRACCIO, PESO } from './saluto-registrato.js'
const curva=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)}
function dato(a,t,n,i){
  const k=Math.floor(t),u=t-k,o=k*n+i
  return a[o]+u*(a[o+n]-a[o])
}
function appoggio(c,B,t,k){
  const a=PESO[Math.floor(c.s)&1],T=c.T,s=(c.seme%3===0?-1:1)
  const f=Math.min(a.length/9-1.001,15*t+3*c.s)
  T[B.bx]+=s*k*dato(a,f,9,0)*.001
  T[B.by]+=k*dato(a,f,9,1)*.001
  T[B.bz]+=k*dato(a,f,9,2)*.001
  T[B.brx]+=k*dato(a,f,9,3)*.1
  T[B.bry]+=s*k*dato(a,f,9,4)*.045
  T[B.brz]+=s*k*dato(a,f,9,5)*.1
  T[B.sx]+=k*dato(a,f,9,6)*.1
  T[B.sy]+=s*k*dato(a,f,9,7)*.09
  T[B.sz]+=s*k*dato(a,f,9,8)*.1
}

// Una sola alzata, due o tre cenni, poi il braccio torna al fianco.
// L'orologio parte quando l'ospite vede il giocatore, anche a festa iniziata.
export function saluto(c,t,B){
  const q=c.cenno??={da:t,ultimo:t}
  if(t<q.ultimo || t-q.ultimo>.48 || c.nuovo)q.da=t
  q.ultimo=t
  const T=c.T,u=t-q.da,v=c.s*.1
  const alza=.70+.14*v, n=2+(Math.floor(c.s*3)&1), periodo=.50+.055*v
  const posa=alza+n*periodo, fine=posa+.65
  if(u>=fine)return
  const k=curva(u/.26)*curva((fine-u)/.28)
  const h=curva((u-.22)/(alza-.22))*curva((fine-u-.11)/.54)
  const a=Math.max(0,Math.min(n,(u-alza)/periodo))
  const fase=a*2*Math.PI,amp=curva(a*3)*curva((n-a)*3)
  const onda=Math.sin(fase)*amp,ritardo=Math.sin(fase-.54)*amp
  // Tratto di ingresso e di uscita del gesto Urban, con il gomito
  // all'esterno del piumino. In alto il polso descrive un arco.
  const f=u<alza?23*u/alza:23+16*curva((u-posa)/.65)
  const x=-.19-Math.abs(dato(BRACCIO,f,6,0))*.00067-.095*h
  const y=1.43+dato(BRACCIO,f,6,1)*.001
  const z=dato(BRACCIO,f,6,2)*.001
  const base=1-k
  c.mano(1,T[B.R]*base+k*(x*(1-h)+(-.37-.055*v+.081*onda)*h),
    T[B.R+1]*base+k*(y+.038*h-.015*onda*onda),
    T[B.R+2]*base+k*(z*(1-h)+(.24+.025*v+.013*ritardo)*h))
  c.gomito(1,-.35+dato(BRACCIO,f,6,3)*.003-.09*h,
    -.25+(.25+dato(BRACCIO,f,6,4)*.003-.7*h)*k,
    -1+k*(.8+dato(BRACCIO,f,6,5)*.001))
  const palma=curva((u-.15)/.48)*curva((fine-u)/.55)
  c.palmo(1,-.04+palma*(.10+.43*ritardo),-1+2*palma,.2+.65*(1-Math.abs(2*palma-1))-.19*palma,
    -.87*(1-palma),.05*palma,.32+.68*palma)
  c.dita(1,.26-.20*palma,.27-.16*palma)
  T[B.ditaR]=palma
  T[B.spR]+=h*(12+4*v+1.3*onda)
  T[B.sy]+=4.5*h
  T[B.tx]+=3*Math.sin(Math.min(1,u/.68)*Math.PI*2)*k
  appoggio(c,B,u,k)
}
