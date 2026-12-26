// I peli minuti si costruiscono alla prima visita, sul taglio a distanza
// di dialogo. Restano nella maglia del proprietario, con gli stessi pesi.
const S = (a,b,x) => {const t=Math.max(0,Math.min(1,(x-a)/(b-a))); return t*t*(3-2*t)}
const caso = (i,j) => {const q=Math.sin(i*37.31+j*113.57)*6735.995;return q-Math.floor(q)}

// I ciuffi vicini hanno una corrente comune che cambia ogni 6–10 mm.
// Alla mandibola il peso della barba porta il pelo in basso anche dove
// la tangente della pelle sarebbe quasi orizzontale.
export function pesoBarba(pt,p,i,baffi,L) {
  const x=p[0], a=Math.abs(x), s=Math.sign(x)||1
  const piena=S(.006,.036,L)
  if (piena<.01 && !baffi) return
  const fase=Math.floor(a*125)*1.69+p[1]*94+p[2]*77+s*.78+caso(i,13)*.85
  const lungo=S(.021,.068,L)
  const libero=.74+.48*caso(i,21)
  const centro=S(.023,.002,a)
  for(let j=1;j<pt.length;j++) {
    const t=j/(pt.length-1), q=pt[j]
    const onda=Math.sin(fase+t*(2.5+2.7*lungo))
    if (baffi) {
      // La riga centrale scopre il filtro. I baffi piegano in fuori
      // e il pelo si raccoglie in due punte sopra gli angoli della bocca.
      q[0]+=s*t*L*(.25*centro+.055*onda)
      q[1]+=t*L*(.14*centro+.073*onda*libero)
      q[2]+=t*L*(.08+.072*Math.cos(fase+t*3.1))
    } else {
      const k=piena*S(0,.70,t)*(.28+.40*lungo)
      const dx=L*libero*(onda*.085 - .19*s*lungo)
      const dy=-L*(.78+.22*libero)
      const dz=L*(.34+.096*Math.cos(fase+3.4*t))
      q[0]+=k*(p[0]+t*dx-q[0])
      q[1]+=k*(p[1]+t*dy-q[1])
      q[2]+=k*(p[2]+t*dz-q[2])
    }
  }
}

// Un filo esce dal fascio, segue la torsione e si assottiglia. Radice,
// vento e coordinate longitudinali coincidono dove il filo si separa.
export function sfila(N,pt,no,seme,molle,ossa,da,v0) {
  const f=N.fine, n=pt.length
  if (f.resto<4 || n<3 || n>30) return
  const id=v0+seme*21+f.seme*71
  if(caso(id,6)>(f.barba ? .037:.115))return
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
  const raccolti=nome==='raccolti'||nome==='coda'||nome==='trecce'
  const fronte=[], nuca=[], tempia=[]
  for(const q of radici){
    const [x,y,z]=q.p, a=Math.abs(Math.atan2(x,z-.008))*180/Math.PI
    const d=y-attaccatura(a,corona ? .4:nome==='corti'&&seme%5===0 ? .5:.1)
    const r=caso(q.i,seme)
    if(z<-.033) {
      if(r<.65 && d>-.003)nuca.push(q)
    } else if(a>55 && y<1.709) {
      if(d>-.003 && (casco?y<1.691:true))tempia.push(q)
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
  yield* peli(N,tempia,{lungo:(p,i)=>Math.min(.011+caso(i,27)*(casco ? .013:raccolti ? .033:.020),p[1]-1.653),
    largo:casco ? .00109:.00082,verso:giu,alza:.0031,base:-.00060,passi:4,attacco:true,punta:.92,storta:.96})
  yield* peli(N,nuca,{lungo:(p,i)=>.010+.018*caso(i,37),largo:.00091,
    verso:giu,alza:.0039,base:-.0006,passi:4,attacco:true,punta:.94,storta:1.04})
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
export function pressioneLana(lana, a, y) {
  if (lana==='fascia') {
    const centro = 1.742 - .052*S(.5,1.5,a) + .004*S(1.9,2.9,a)
    const b = (a-1.6)/.62
    const altezza = .027 + .017*Math.exp(-b*b)
    return 1-S(altezza-.002,altezza+.016,Math.abs(y-centro))
  }
  const bordo = lana==='cappellino' ? 1.740 - .034*S(.7,1.7,a) - .012*S(1.8,2.8,a)
    : lana==='tirolese' ? 1.734 + .018*S(.55,1,a) - .010*S(1.2,2.6,a)
    : (lana==='marinaio'?1.744:1.722) - .052*S(.55,1.45,a) - .014*S(1.7,2.9,a)
  return S(bordo-.022,bordo+.004,y)
}
