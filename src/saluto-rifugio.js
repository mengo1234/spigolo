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
export function saluto(c,t,B,mano=1,finestra=Infinity){
  const q=c.cenno??={da:t,ultimo:t}
  if(t<q.ultimo || t-q.ultimo>.48 || c.nuovo)q.da=t
  q.ultimo=t
  const T=c.T,u=t-q.da,v=c.s*.1
  // Dopo un mezzo giro resta meno tempo. Togli un cenno, mai la
  // discesa del braccio. Tiene conto anche dei quadri saltati nei LOD.
  const alza=.70+.14*v, spazio=finestra-alza-.65
  const passo=.50+.055*v
  const n=Math.max(1,Math.min(2+(Math.floor(c.s*3)&1),Math.floor(spazio/passo)))
  const periodo=Math.min(passo,spazio/n)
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
  const base=1-k, o=mano?B.R:B.L, lato=mano?1:-1
  c.mano(mano,T[o]*base+lato*k*(x*(1-h)+(-.37-.055*v+.081*onda)*h),
    T[o+1]*base+k*(y+.038*h-.015*onda*onda),
    T[o+2]*base+k*(z*(1-h)+(.24+.025*v+.013*ritardo)*h))
  c.gomito(mano,T[o+3]*base+lato*k*(-.35+dato(BRACCIO,f,6,3)*.003-.09*h),
    T[o+4]*base+(dato(BRACCIO,f,6,4)*.003-.7*h)*k,
    T[o+5]*base+k*(-.2+dato(BRACCIO,f,6,5)*.001))
  const palma=curva((u-.15)/.48)*curva((fine-u)/.55)
  // Dita e palmo partono dal vero orientamento a riposo. Invertire
  // la normale al primo quadro torceva il polso prima di alzare la mano.
  c.palmo(mano,T[o+6]*base+lato*k*(-.04+palma*(.10+.43*ritardo)),
    T[o+7]*base+k*(-1+2*palma),T[o+8]*base+k*(.22+2.55*palma*(1-palma)-.19*palma),
    T[o+9]*base+lato*k*(1-palma),T[o+10]*base+.05*palma,
    T[o+11]*base+k*(-.15+1.15*palma))
  c.dita(mano,T[o+12]*base+k*(.26-.20*palma),T[o+13]*base+k*(.27-.16*palma))
  T[mano?B.ditaR:B.ditaL]=palma
  T[mano?B.spR:B.spL]+=h*(12+4*v+1.3*onda)
  T[B.sy]+=lato*4.5*h
  T[B.tx]+=3*Math.sin(Math.min(1,u/.68)*Math.PI*2)*k
  appoggio(c,B,u,k)
}
