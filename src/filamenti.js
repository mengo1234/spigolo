// I peli minuti si costruiscono alla prima visita, sul taglio a distanza
// di dialogo. Restano nella maglia del proprietario, con gli stessi pesi.
import { lineaDi, stempioDi } from './capelli.js'
const S = (a,b,x) => {const t=Math.max(0,Math.min(1,(x-a)/(b-a))); return t*t*(3-2*t)}
const caso = (i,j) => {const q=Math.sin(i*37.31+j*113.57)*6735.995;return q-Math.floor(q)}

// I ciuffi vicini hanno una corrente comune che cambia ogni 6–10 mm.
// Alla mandibola il peso della barba porta il pelo in basso anche dove
// la tangente della pelle sarebbe quasi orizzontale.
export function pesoBarba(pt,p,i,baffi,L,folta) {
  const x=p[0], a=Math.abs(x), s=Math.sign(x)||1
  const piena=S(.006,.036,L)
  if (piena<.01 && !baffi) return
  // Nelle barbe piene la curva continua anche fra due fasci adiacenti.
  const fase=(folta ? a*185 : Math.floor(a*125)*1.69)+p[1]*94+p[2]*77+s*.78+caso(i,13)*(folta ? .60 : .85)
  const guancia=S(.025,.065,a), basetta=S(.062,.021,p[2])
  const lungo=S(.021,.068,L)
  const libero=.74+.48*caso(i,21)
  const centro=S(.023,.002,a)
  const collo=S(1.645,1.57,p[1])
  const raccogli=folta ? (piena+(1-piena)*.35*guancia)*(.39+.35*lungo+.065*guancia) : piena*(.28+.40*lungo)
  const rientro=folta ? .18*lungo+.16*collo*guancia-.094*guancia : .24*lungo
  for(let j=1;j<pt.length;j++) {
    const t=j/(pt.length-1), q=pt[j]
    const onda=Math.sin(fase+t*(2.5+2.7*lungo))
    if (baffi) {
      // La riga centrale scopre il filtro. I baffi piegano in fuori
      // e il pelo si raccoglie in due punte sopra gli angoli della bocca.
      q[0]+=s*t*L*(.25*centro+.055*onda)
      q[1]+=t*L*(.14*centro+.073*onda*libero)
      q[2]+=t*L*(.08+.072*Math.cos(fase+t*3.1))
      if (folta) q[1]-=L*t*t*(.085-.12*centro)
    } else {
      const k=raccogli*S(0,folta ? .67 : .70,t)
      const dx=L*libero*(onda*(folta ? .124 : .163) - s*rientro)
      const dy=-L*(.55+.45*libero)
      const dz=L*(.32+(folta ? .14*basetta : 0)+(folta ? .145 : .155)*Math.cos(fase+4.9*t))
      q[0]+=k*(p[0]+t*dx-q[0])
      q[1]+=k*(p[1]+t*dy-q[1])
      q[2]+=k*(p[2]+t*dz-q[2])
      // Curvatura anche sulle ciocche più corte delle guance.
      const curva=L*t*S(.007,.021,L)*(.83+.17*libero)
      q[0]+=(folta ? .086 : .112)*curva*Math.sin(fase+4.6*t)
      q[1]+=.092*curva*Math.sin(fase+1.4*t)
      q[2]+=.085*curva*Math.cos(fase+t*3.7)
    }
  }
}

// Un filo esce dal fascio, segue la torsione e si assottiglia. Radice,
// vento e coordinate longitudinali coincidono dove il filo si separa.
export function sfila(N,pt,no,seme,molle,ossa,da,v0) {
  const f=N.fine, n=pt.length
  if (f.resto<4 || n<3 || n>30) return
  const id=v0+seme*21+f.seme*71
  if(caso(id,6)>(f.barba ? .037:.030))return // pochi: tanti fili soli sembrano nylon
  const start=n<=5?0:Math.floor(n*.32)
  const passi=n-start-1
  if (2*passi>f.resto) return
  const lato=caso(id,3)<.5?-1:1, P=[], O=[], q=caso(id,11)
  const r=f.barba ? .00019+q*.00017:.00023+q*.00026
  const faz=caso(id,7)*6.28, a=f.barba ? .0017:.0042
  for(let j=start;j<n;j++){
    const t=(j-start)/passi, p=pt[j], o=no[j]
    const v=(v0+j*2+(lato>0?1:0))*3
    const s=(.42+.45*q)+t*(.80+.20*Math.sin(faz+6*t))
    const b=a*t*(.6+.55*Math.sin(faz+t*4.5))
    const e=(j===n-1 ? .17*q : 0)
    P.push([0,1,2].map(k=>p[k]+(N.P[v+k]-p[k])*s+o[k]*b+e*(p[k]-pt[Math.max(0,j-1)][k])))
    O.push(o)
  }
  f.resto-=2*passi
  N.fine=null
  N.ciocca(P,O,t=>r*(.8+.2*Math.sin(Math.PI*t))*(1-.83*t*t),{
    tinta:q>.76?3:q<.17?2:0, seme:molle?seme:(seme+13)%32, molle, storta:lato*.49, tonda:.82,
    da:da+(1-da)*start/(n-1), ossa:ossa ? (p,t)=>ossa(p,(start+t*passi)/(n-1)) : null
  })
  N.fine=f
}

// Un campione della pelle per ciascuna delle due teste, condiviso fra
// tutte le pettinature di quella forma. Le orecchie rimangono libere.
const margini = new WeakMap()
export function* radiciFini(N, nome, testa, seme, maglia, sullaPelle, peli, attaccatura) {
  if(!maglia)return
  let radici=margini.get(maglia)
  if (!radici) {
    radici=yield* sullaPelle(testa,740,(p,n)=>{
      const x=Math.abs(p[0]),y=p[1],z=p[2]
      if(y<1.594||y>1.782)return 0
      if(z<-.033 && y<1.654 && n[2]<-.32)return 1
      if(z<.018 || x>.093)return 0
      if(y<1.705 && x>.060 && Math.abs(n[0])>.52 && y>1.665 && z<.066)return 1
      const a=Math.abs(Math.atan2(p[0],z-.008))*180/Math.PI
      const d=y-attaccatura(a,.1)
      return d>-.009 && d<.011 && a<65 ? 1 : 0
    },87)
    margini.set(maglia,radici)
  }
  const casco=nome==='sottoCasco', corona=nome==='corona'
  const raccolti=['raccolti','coda','codabassa','trecce','treccia'].includes(nome)
  const fronte=[], nuca=[], tempia=[]
  for(const q of radici){
    const [x,y,z]=q.p, a=Math.abs(Math.atan2(x,z-.008))*180/Math.PI
    const d=y-attaccatura(a,raccolti ? lineaDi(nome) : Math.max(.1,stempioDi(nome)))
    const r=caso(q.i,seme)
    if(z<-.033) {
      if(r<.65 && d>-.003)nuca.push(q)
    } else if(a>55 && y<1.709) {
      if(d>-.003 && (casco?y<1.691:!raccolti||y>1.698))tempia.push(q)
    } else if(!casco&&!corona && a<58 && d>-.006 && r<.82)fronte.push(q)
  }
  // Limite per zona, distribuendo comunque i fili su entrambi i lati.
  for(const [a,n] of [[fronte,86],[tempia,94],[nuca,55]]) if(a.length>n){
    for(let i=0;i<n;i++)a[i]=a[Math.floor(i*a.length/n)]
    a.length=n
  }
  const su=(p,n,i)=>[Math.sign(p[0])*(.30+caso(i,seme)*.45), .52+.50*caso(i,11),-.68]
  const giu=(p,n,i)=>[Math.sign(p[0])*.13,-1,-.28+.32*Math.sin(p[2]*136+seme)+.32*(caso(i,7)-.5)]
  yield* peli(N,fronte,{lungo:(p,i)=>.005+.012*caso(i,seme),largo:.00048,
    verso:su,alza:.0017,base:-.00032,passi:4,attacco:true,punta:.91,storta:.55})
  yield* peli(N,tempia,{lungo:(p,i)=>Math.min(raccolti ? .005+.008*caso(i,27) : .011+caso(i,27)*(casco ? .013:.020),p[1]-1.653),
    largo:casco ? .00109:raccolti ? .00045:.00082,verso:giu,alza:.0031,base:-.00060,passi:4,attacco:true,punta:.92,storta:.96})
  // chi li ha tirati su ha solo peluria corta che segue la nuca verso l'elastico: in giù pendeva a dentini
  const allElastico=(p,n,i)=>[-p[0]*4+.5*(caso(i,7)-.5),1,-.2]
  yield* peli(N,nuca,{lungo:(p,i)=>raccolti ? .008+.012*caso(i,37) : .010+.018*caso(i,37),largo:raccolti ? .00050:.00091,
    verso:raccolti ? allElastico:giu,alza:raccolti ? .0010:.0039,base:-.0006,passi:4,attacco:true,punta:.94,storta:1.04})
}

// Lo chignon e la treccia tirano il fascio dietro il padiglione. Una
// geodetica sul solo cranio lo taglierebbe al centro. La guida passa
// sopra il bordo, poi si appiattisce accanto al punto di raccolta.
export function dietroOrecchio(p, maestro) {
  const x = Math.abs(p[0]), y=p[1], z=p[2]-(maestro ? .008:0)
  if (x<.058 || Math.abs(z)>.055 || y>1.724) return
  const quota = maestro ? 1.683 : 1.670
  const arco = S(.055,.014,Math.abs(z))*S(.058,.078,x)
  const alza = S(quota-.027,quota+.013,y)*arco
  p[1]+= Math.max(0,quota+.034-y)*alza
  const passa = S(.031,.013,Math.abs(z))*S(.040,.024,Math.abs(p[1]-quota))
  const sotto = maestro ? .073 : .078
  p[0]-= Math.sign(p[0])*Math.max(0,x-sotto)*passa
}

// Misure di berretto(), cappellino() e fascia() in berretti.js, riportate
// nel riferimento di Persone.posaCose. La pressione cala fuori dall'orlo.
/** Sotto il casco i capelli sciolti finiscono nel colletto: da lì in giù si stringono al collo e non vanno oltre, se no le punte bucavano la giacca. In coordinate di base, prima di deforma(). */
export function nelColletto(p) {
  const k=S(1.556,1.526,p[1]); if(!k)return
  const z=p[2]+.012, r=Math.hypot(p[0],z), m=.040+.012*S(1.50,1.55,p[1])
  if(r>m){ const q=1+(m/r-1)*k; p[0]*=q; p[2]=-.012+z*q }
  if(p[1]<1.500)p[1]=1.500-.012*Math.tanh((1.500-p[1])/.08)
}
export const SOTTO_CASCO = ['mediolungo','caschetto','lunghi','lisci','frangia','boccoli']
export function pressioneLana(lana, a, y, lunga = false, taglio = '') {
  if (lana==='fascia') {
    const c = Math.cos(a), centro = 1.7085 + (c>0 ? .030 : .005)*c*c
    const b = (a-1.6)/.7
    const altezza = .022 + .016*Math.exp(-b*b) + .004*Math.max(0,c)
    return 1-S(altezza-.002,altezza+.016,Math.abs(y-centro))
  }
  const bordo = lana==='cappellino' ? 1.740 - .034*S(.7,1.7,a) - .012*S(1.8,2.8,a)
    : lana==='tirolese' ? 1.734 + .018*S(.55,1,a) - .010*S(1.2,2.6,a)
    : 1.6995 + .0235*Math.cos(a) + (lana==='marinaio' ? .0132 + .0044*Math.cos(a) : 0)
  // Un fascio lungo si distende progressivamente sotto il risvolto.
  // Il punto di compressione massima rimane dentro la maglia.
  const t=lunga && lana==='berretto' ? S(bordo-.041,bordo+.008,y) : S(bordo-.022,bordo+.004,y)
  if (lana!=='norvegese' && lana!=='colbacco' && lana!=='casco') return t
  // I paraorecchi si stringono in basso, la chioma rimane libera sulla
  // nuca e dietro ai lacci. Il colbacco scende altri due centimetri.
  // Il casco preme sui lati coi cuscini: i capelli sciolti ci passano sotto ed escono dal bordo.
  const h=lana==='norvegese' ? 1.601 : lana==='casco' ? 1.622 : 1.580
  const orecchio=S(h-.016,h+.002,y)*(lana==='casco' ? S(1.20,.90,Math.abs(a-1.64)) : S(.76,.55,Math.abs(a-1.64)))
  // Fuori dal guscio i capelli sciolti restano accostati al collo: stretti
  // sopra e larghi sotto uscivano di lato come due ciuffi.
  const collo=lana==='casco' && SOTTO_CASCO.includes(taglio) ? .92*S(1.47,1.56,y) : 0
  return Math.max(t,orecchio,collo)
}

// Dopo il pettine anche i bordi dei nastri devono passare accanto
// all'orecchio. Una ciocca sciolta gli passa sopra, quelle raccolte
// vengono trattenute sotto il padiglione. Coordinate dei due crani.
export function liberaOrecchio(P,testa,sciolti) {
  const maestro=testa==='maestro'
  const y=maestro ? 1.683 : 1.670, z=maestro ? .008 : 0
  const dentro=maestro ? .067 : .072, fuori=maestro ? .095 : .100
  const raggio = i => {
    const a=(P[i+1]-y)/.023, b=(P[i+2]-z)/.017
    return a*a+b*b
  }
  for(let i=0;i<P.length;i+=6) {
    const x=Math.abs(P[i]), u=Math.abs(P[i+3])
    if(x<dentro && u<dentro)continue
    const r=Math.min(raggio(i),raggio(i+3))
    if(r>3.6)continue
    // Muove insieme i lembi, altrimenti il nastro si allarga dove piega.
    const t=(1-S(1.13,3.6,r))*Math.sign(P[i])
    const dx=sciolti && Math.min(x,u)>dentro+.006 ? Math.max(0,fuori-Math.min(x,u)) : dentro-Math.max(x,u)
    P[i]+=dx*t
    P[i+3]+=dx*t
  }
}

// Il lato alla luce non finisce con una striscia piatta. Nei corti
// l'estremità si avvolge attorno alla tempia. Nel lungo le ciocche
// laterali escono dal gruppo appena scavalcato il bordo del berretto.
export function piegaFascio(pt,i,seme,sciolti) {
  const lato=Math.sign(pt[0][0])||1, f=caso(i,seme+76), g=caso(i,seme+18)
  const fase=Math.floor((pt[0][2]+.01)*89)*1.46+seme+lato+f*2.7
  for(let j=1;j<pt.length;j++){
    const p=pt[j], t=j/(pt.length-1)
    if(sciolti) {
      const w=S(1.702,1.617,p[1]), r=(1.68-p[1])*32+fase
      p[0]+=lato*w*(.005*Math.sin(r)+.016*(g-.46))
      p[2]+=w*(.011*Math.cos(.92*r)+.029*(f-.5))
      p[1]+=w*t*(.024*(g-.5))
    } else {
      const a=.0037*t*(.56+.56*f)
      p[0]+=a*Math.sin(fase+t*3.1)
      p[2]+=a*Math.cos(fase+t*3.5)
      p[1]+=t*t*.006*(g-.5)
    }
  }
}

// Dove la chioma esce dal risvolto prende la curva del padiglione, poi
// cade in gruppi vicini. Le punte ai due lati della spalla restano libere.
export function cadutaLunga(pt,no,maestro,i,seme) {
  const fine=pt.length-1, orecchio=maestro ? 1.683 : 1.670
  const lato=pt.find(p=>p[1]<1.666) ?? pt[fine]
  const s=Math.sign(lato[0]) || 1
  const fase=Math.floor(lato[2]*47)*1.62+seme+s*.89+caso(i,37)*.68
  const fuori=maestro ? .096 : .101
  for(let j=1;j<=fine;j++) {
    const p=pt[j], y=p[1], x=Math.abs(p[0]), peso=S(1.716,1.665,y)*S(.048,.089,x)
    // Alla nuca le ciocche seguono il collo prima di aprirsi sul dorso.
    // Una saturazione morbida contiene solo i fili più esterni del gruppo.
    const nuca=(maestro ? .091 : .100)+.012*S(1.68,1.59,y)+.048*S(1.57,1.43,y)
    if(-p[2]>nuca) {
      const e=-p[2]-nuca
      p[2]+=S(1.69,1.637,y)*(e-.008*Math.tanh(e/.008))
    }
    if(!peso)continue
    const spalla=S(1.55,1.42,y)
    const onda=Math.sin((1.67-y)*34+fase)
    const r=fuori+.004+.0045*onda+.049*spalla
    const limite=r+.006*Math.tanh((x-r)*63)
    p[0]+=s*peso*(limite-x)*S(r-.018,r+.006,x)
    p[2]+=peso*(.0045*Math.cos((1.65-y)*32+fase)-.002)
    // Passa davanti o dietro l'orecchio come un unico fascio.
    const z=p[2]-(maestro ? .008 : 0)
    if(Math.abs(z)<.038 && Math.abs(y-orecchio)<.083) {
      const bordo=S(.083,.033,Math.abs(y-orecchio))*S(.038,.013,Math.abs(z))
      p[0]+=s*bordo*S(.057,.077,x)*Math.max(0,fuori+.004-Math.abs(p[0]))
    }
  }

  // Due passate locali tolgono gli spigoli lungo la tempia, lasciando
  // ferme radice e punta. La normale segue la stessa curva del nastro.
  for(let k=0;k<2;k++){
    const p=pt.map(a=>a.slice())
    for(let j=1;j<fine;j++){
      const peso=.23*S(1.745,1.70,p[j][1])
      for(let d=0;d<3;d++)pt[j][d]+=peso*(p[j-1][d]+p[j+1][d]-2*p[j][d])
    }
  }
  // Campionamento per lunghezza d'arco. Nella fascia che la lana stringe
  // occorre più risoluzione perché qui il raggio cambia in pochi millimetri.
  const lung=[0]
  for(let j=1;j<=fine;j++){
    const a=pt[j-1],b=pt[j],y=.5*(a[1]+b[1])
    const peso=1+1.65*S(1.72,1.68,y)*S(1.605,1.642,y)
    lung.push(lung[j-1]+peso*Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]))
  }
  const n=Math.max(fine,Math.min(29,Math.ceil(lung[fine]/.0195)))
  const P=pt.slice(),N=no.slice()
  let j=0
  for(let k=1;k<n;k++){
    const u=lung[fine]*k/n
    while(j<fine-1 && u>lung[j+1])j++
    const t=(u-lung[j])/(lung[j+1]-lung[j]||1), v=1-t
    const a=P[Math.max(0,j-1)], b=P[j], c=P[j+1], d=P[Math.min(fine,j+2)]
    const p=[],m=[]
    for(let e=0;e<3;e++){
      p.push(b[e]*v+c[e]*t+.5*v*t*(v*(2*b[e]-a[e]-c[e])+t*(2*c[e]-b[e]-d[e])))
      m.push(N[j][e]*v+N[j+1][e]*t)
    }
    const l=Math.hypot(...m)||1
    pt[k]=p
    no[k]=[m[0]/l,m[1]/l,m[2]/l]
  }
  pt[n]=P[fine]
  no[n]=N[fine]
}
