// I gesti registrati seguono il turno di parola esistente. La presa
// dell'altra mano, il viso e gli appoggi restano al copione.
import { GESTI } from './conversazione-registrata.js'
const curva=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)}
const tra=(a,b,u)=>a+(b-a)*u
function dato(a,o,n,u){
  return .005*tra(a[o],a[o+n],u)
}

// Conserva anche le pose conserte, in tasca e coi polsi sul tavolo.
// Il richiamo successivo interpola il gesto procedurale con questa base.
export function maniInAscolto(c,B){
  const q=c.primaDelGesto??=new Float32Array(28)
  for(let i=0;i<28;i++)q[i]=c.T[B.L+i]
}

// Nel riposo del colloquio il braccio incrociato passa sopra il piumino,
// le dita in tasca seguono il fianco e la presa posteriore resta fuori.
export function spazioGiacca(c,B,m){
  const T=c.T
  if(m.libere===false&&m.bicchiere<0)return
  for(let i=0;i<2;i++)if(i!==m.bicchiere){
    const o=i?B.R:B.L,s=i?-1:1
    const incrocio=curva((.04-s*T[o])*9)*curva((T[o+1]-1.03)*8)
    const dietro=curva((-T[o+2]-.04)*10)
    const tasca=curva((1.06-T[o+1])*15)*curva((s*T[o]-.14)*13)*curva((.14-T[o+2])*14)
    T[o+2]+=.077*incrocio-.083*dietro+.035*tasca
    T[o]=tra(T[o],-s*.021,incrocio)
    T[o+1]+=incrocio*(i?-.025:.056)+.076*dietro
    T[o+5]+=.86*incrocio-.74*dietro
    T[o+3]+=s*1.36*dietro
    T[o]+=s*(.025*tasca+.044*dietro+.35*dietro*(1-dietro))
    T[o+6]=tra(T[o+6],s*.06,tasca)
    T[o+8]=tra(T[o+8],.53,tasca)
    // La manica invernale richiede un gomito leggermente piegato
    // anche quando il braccio scende quasi in verticale.
    const fianco=curva((.23-Math.abs(T[o+2]))*10)*curva((1.17-T[o+1])*10)*(1-dietro)
    T[o]+=s*fianco*Math.max(0,.311-s*T[o])
    T[o+1]=tra(T[o+1],Math.max(T[o+1],.967),fianco)
    T[o+3]+=s*.92*fianco
    T[o+6]=tra(T[o+6],s*.06,fianco)
    T[o+8]=tra(T[o+8],.57,fianco)
  }
}

export function conversazione(c,B,m,fase,tav=0){
  const T=c.T,giro=Math.floor(fase),u=2*(fase-giro)
  const seduto=tav>0,vetro=m.bicchiere??(seduto?1:-1)
  if(!seduto&&m.libere===false&&vetro<0)return
  if(u>=1){
    // Nell'attesa i due polsi oscillano appena, solo se sono al fianco.
    if(seduto||m.mani)return
    const a=GESTI[3],f=(u-1)*(a.length/6-1),n=Math.floor(f)
    for(let i=0;i<2;i++)if(i!==vetro){
      const o=i?B.R:B.L,j=n*6+i*3,s=i?-1:1
      const k=.48*curva((u-1)*5)*curva((2-u)*5)*curva((1.04-T[o+1])*10)*curva((s*T[o]-.16)*12)
      T[o]+=k*(dato(a,j,6,f-n)-s*.10)
      T[o+2]+=k*dato(a,j+2,6,f-n)
    }
    return
  }
  // Il lato dominante cambia con la persona. A tavola si muove la
  // stessa mano che il copione sollevava dal piano, mai quella del vino.
  const tipo=((giro+(c.seme|0))%3+3)%3, a=GESTI[tipo],n=tipo===1?12:6
  const mano=vetro>=0?1-vetro:seduto?1:(giro+c.seme)&1
  const durata=.72+.018*c.s, v=(u-(1-durata)*.45)/durata
  const f=Math.min(a.length/n-1.001,Math.max(0,v)*(a.length/n-1)),p=Math.floor(f),d=f-p
  const voce=curva(u*6)*curva((1-u)*6)
  const peso=curva(v*6)*curva((1-v)*6)
  // Il capo guarda già il centro. Le spalle seguono dopo l'attacco
  // della voce e tornano prima della pausa. Il bacino resta sulla panca.
  // Non alterare la presa di chi porta il bicchiere alla bocca.
  if(seduto && vetro<0 && m.panca && m.centro){
    const {u:posto,v:lato,d:profondita}=m.panca
    const verso=Math.atan2(posto*lato,profondita-.02)*180/Math.PI
    const accompagna=curva((u-.04)/.21)*curva((1-u)/.24)
    T[B.sy]+=Math.max(-15,Math.min(15,verso*.36))*accompagna
  }
  for(let i=0;i<2;i++){
    if(i===vetro||seduto&&i!==mano)continue
    const s=i?-1:1,o=i?B.R:B.L
    const attivo=tipo===1||i===mano
    const q=c.primaDelGesto,incrocio=curva((.03-s*q[i*14])*10)
    const dietro=curva((-q[i*14+2]-.03)*10)
    const k=voce*(attivo?1:.36+.64*Math.max(incrocio,dietro))
    for(let b=0;b<14;b++)T[o+b]=tra(q[i*14+b],T[o+b],k)
    // Chi apre le braccia allontana prima i polsi dal petto.
    if(!seduto){
      const arco=incrocio*k*(1-k)
      // Dalla presa dietro la schiena si passa fuori dalla giacca.
      const uscita=dietro*k*(1-k)
      T[o]+=s*1.16*uscita
      T[o+6]+=s*.54*uscita
      T[o+1]+=s*.25*arco
      T[o+2]+=(i?.32:.12)*arco
    }
    if(!attivo||!peso)continue
    const j=n*p+(tipo===1?i*6:0),sx=tipo===0?-s:tipo===1?1:s
    const x=sx*dato(a,j,n,d),y=dato(a,j+1,n,d),z=dato(a,j+2,n,d)
    const ex=sx*dato(a,j+3,n,d),ey=dato(a,j+4,n,d),ez=dato(a,j+5,n,d)
    const su=curva((y+.52)*3),w=peso*.82
    // Riduciamo l'apertura attorno al tavolo. La spalla è più bassa
    // da seduti, il polso si stacca dal piano e torna in appoggio.
    const px=s*Math.max(.13,.21+s*x*(seduto?.43:.88))
    const py=seduto?tav+.042+Math.max(0,y+.52)*.53:1.438+y*.91
    const pz=seduto?.34+.26*z:Math.max(.06,z+.055)
    T[o]=tra(T[o],px,w)
    T[o+1]=tra(T[o+1],py,w)
    T[o+2]=tra(T[o+2],pz,w)
    T[o+3]=tra(T[o+3],s*(seduto?.34:.69)+ex*2,w)
    T[o+4]=tra(T[o+4],ey*3,w)
    T[o+5]=tra(T[o+5],-.51+ez*2,w)
    // Le riprese terminano al polso. Prolunghiamo la direzione
    // dell'avambraccio e apriamo appena le dita sull'accento.
    T[o+6]=tra(T[o+6],(x-ex)*2.1-.12*s,w)
    T[o+7]=tra(T[o+7],(y-ey)*2.2,w)
    T[o+8]=tra(T[o+8],.38+(z-ez)*1.6,w)
    T[o+9]=tra(T[o+9],-s*(.92-.34*su),w)
    T[o+10]=tra(T[o+10],(tipo===1?.82:.32)*su,w)
    T[o+11]=tra(T[o+11],-.14,w)
    T[o+12]=tra(T[o+12],.29-.18*su,w)
    T[o+13]=tra(T[o+13],.24-.08*su,w)
  }
}

// Il bordo non passa per il polso. Il polsino della giacca scende di
// circa 55 mm e la punta delle dita si trova 16 cm oltre l'articolazione.
export function appoggioAlTavolo(c,B,m,tav){
  const T=c.T
  // Terrazza.posto pone il centro a 53 cm dalla panca stretta e 76
  // dalla larga. Il servizio è a quota comune, le assi da birra sono
  // 15 mm più basse (edile.tavolo). Si abbassa soltanto la mano libera.
  const z=m.centro? (m.centro.x-c.x)*Math.sin(c.giro)+(m.centro.z-c.z)*Math.cos(c.giro) : 0
  const scarto=m.tavolo===.783&&Math.abs(z-.53)<.005?.015/c.k:0
  for(let i=0;i<2;i++)if(i!==m.bicchiere){
    const o=i?B.R:B.L,s=i?-1:1
    const h=T[o+1]-tav,appoggio=curva((.25-h)/.17)
    T[o+1]+=.040*curva((.13-h)/.095)-scarto*appoggio
    T[o+6]=tra(T[o+6],-s*.46,appoggio)
    T[o+7]=tra(T[o+7],.025,appoggio)
    T[o+8]=tra(T[o+8],.89,appoggio)
    T[o+9]=T[o+9]*(1-appoggio)-.95*s*appoggio*(1-appoggio)
    T[o+10]=tra(T[o+10],-1,appoggio)
    T[o+11]*=1-appoggio
    T[o+12]=tra(T[o+12],.086,appoggio)
    T[o+13]=tra(T[o+13],.13,appoggio)
  }
  c.staccoParla=0
}

// Nel rialzarsi il bacino è ancora basso. Prima si sollevano le dita
// e si ritrae il gomito, poi il braccio raggiunge il primo passo.
export function lasciaTavolo(c,B,dt){
  if(c.nuovo||c.cade||c.leva){c.pianoParla=0;return}
  const T=c.T,t=c.staccoParla+=dt
  if(t>.42){c.pianoParla=0;return}
  const k=curva((.42-t)/.24),f=curva(t/.25)
  for(let i=0;i<2;i++){
    const o=i?B.R:B.L,s=i?-1:1
    T[o]=tra(T[o],s*(.24+.06*f),k)
    T[o+1]=tra(T[o+1],c.pianoParla+.22+.075*f,k)
    T[o+2]=tra(T[o+2],.36-.19*f,k)
    T[o+3]=tra(T[o+3],s*.8,k)
    T[o+4]=tra(T[o+4],-.4,k)
    T[o+5]=tra(T[o+5],-.7,k)
    T[o+6]=tra(T[o+6],-s*.24,k)
    T[o+7]=tra(T[o+7],.07,k)
    T[o+8]=tra(T[o+8],.93,k)
    T[o+9]=tra(T[o+9],-s*.85,k)
    T[o+10]=tra(T[o+10],-.25,k)
    T[o+11]*=1-k
    T[o+12]=tra(T[o+12],.09,k)
    const j=i?B.mR:B.mL
    T[j]=tra(T[j],1,k)
  }
}
