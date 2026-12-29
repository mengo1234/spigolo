// Misure in millimetri sulla pelle originale. La base e i rami usano tutti
// l'osso 30: anche la rosa scompare quando la femmina non porta il palco.
const radici = {
  // Centro laterale, raggio, spessore, sporgenza sopra l'attacco
  cervo: [35, 33.6, 34, 24],
  capriolo: [18, 12.6, 17, 12],
  camoscio: [19, 15.1, 21, 14],
}
const limita = x => Math.max(0, Math.min(1, x))

function rosa(F, griglia) {
  const misure = radici[F.nome]
  if (!misure) return
  const [x0, r, h, sopra] = misure
  const [,y0,z0] = F.giunti.corna
  const uncino = F.nome === 'camoscio'
  for (const lato of [-1,1]) {
    // Bordo rialzato, perle irregolari in luce e solco di attacco più scuro.
    griglia(20, 4, (u,v) => {
      const a = u * Math.PI * 2 * lato
      const perla = Math.sin(8*a + .53*lato + Math.sin(3*a))
      const forma = Math.sin(v*Math.PI)
      const largo = r * (.58 + forma * (.42 + (uncino ? .044 : .112) * perla))
      const y = sopra - h * (1-v) + h * .091 * Math.cos(3*a + lato)
      const x = x0 + .11*y + largo * Math.cos(a)
      const z = z0*1000 - largo*Math.sin(a) + y * (uncino ? .18 : -.08)
      return [lato*x, y0*1000+y, z, 30, uncino ? 7 : 2,
        .22 + forma*.29 + .168*v + .13*perla*forma]
    })
  }
}

// Il semiasse del palco si allarga nella diramazione. Lungo il fusto
// rimangono i solchi, con anelli più ravvicinati dove rallenta la crescita.
function corna(F,M) {
  const A=F.attributi, p=A.position.array, n=A.normal.array, k=F.scala/65.535
  const [,y0,z0]=F.giunti.corna, capra=F.nome==='stambecco', uncino=F.nome==='camoscio'
  const grande=F.nome==='cervo', r=capra?2.45:grande?1.95:uncino?.74:.92
  const sposta=(i,valore)=>{p[i]=Math.max(0,Math.min(65535,p[i]+Math.round(valore/k)))}
  for(let i=0;i<F.n;i++){
    if(M[i]!==3)continue
    const j=i*3, b=i*4, lato=p[j]*k+F.da[0]*1000<0?-1:1
    const x=(p[j]*k+F.da[0]*1000)*lato, y=p[j+1]*k+(F.da[1]-y0)*1000, z=p[j+2]*k+(F.da[2]-z0)*1000
    const d=Math.hypot(y,z), profondita=limita(1-d/(capra?730:grande?830:uncino?190:165))
    const fase=(capra?d*.1337:uncino?y*.75:y*.32) + .43*Math.sin(x*.71+z*.13)
    const s=Math.sin(fase), fessura=Math.cos(x*.57+z*.29+y*.029)
    const dx=n[b]/127, dy=n[b+1]/127, dz=n[b+2]/127
    // Le copie con UV differenti di uno stesso vertice ricevono lo stesso
    // spostamento. Conicità naturale e lieve asimmetria dei due lati.
    const scarto=r*profondita*(1.16+.62*s+.29*fessura)
    const curva=limita(y/(grande?740:capra?530:uncino?210:143))
    const flessione=(grande?27:capra?21:6)*curva*curva
    sposta(j,dx*scarto+flessione*(.26+.54*lato))
    sposta(j+1,dy*scarto-flessione*(lato>0?.59:.17))
    sposta(j+2,dz*scarto+flessione*lato*.85)
    const ad=profondita*Math.cos(fase)*(uncino?.33:capra?.42:.20)
    const nx=dx+lato*.10*fessura*profondita, ny=dy-ad*(capra?y/(d||1):1), nz=dz-(capra?ad*z/(d||1):.08*fessura)
    const t=127/Math.hypot(nx,ny,nz)
    n[b]=Math.round(nx*t); n[b+1]=Math.round(ny*t); n[b+2]=Math.round(nz*t)
  }
}

function barbetta(F, M, griglia) {
  const uv = colore(F, M, 0, 5, [13, 894, 706])
  if (!uv) return
  // La criniera mobile del mento è già nei gusci. Questi ciuffi formano
  // il centro più fitto e seguono il cranio in primo piano.
  for(let i=0;i<23;i++){
    const a=2*Math.PI*i/23, lato=Math.sin(a), fronte=Math.cos(a)
    const x=17*lato, z=705+20*fronte, lung=75+11*Math.sin(13*a)+7*fronte
    griglia(2, 4,(u,t)=>{
      const s=(1-2*u)*(1-.97*t*t)
      const r=1-.65*t, bordo=2.1*(1-s*s)
      const px=x*r+9.4*s*fronte+bordo*lato+3*Math.sin(a*4+t*3)
      const pz=z+bordo*fronte-9.4*s*lato-(20+7*fronte)*t*t+6*t*Math.cos(i*3)
      return [px,918-t*lung,pz,5,11,.48-.19*t+.12*Math.sin(a*5)-.12*s*s,uv]
    })
  }
}

function vibrisse(F,M) {
  const A=F.attributi, p=A.position.array, g=A.verso.array, k=F.scala/65.535
  const lepre=F.nome==='lepre'
  // La direzione comune ai tre vertici di ogni anello identifica il pelo
  // anche dopo lo sdoppiamento delle UV.
  for(let i=0;i<F.n;i++) {
    if(M[i]!==10)continue
    const j=i*3, b=i*4, x=p[j]*k+F.da[0]*1000
    const t=limita((Math.abs(x)-10)/55), curva=Math.sin(Math.PI*t)
    const q=Math.sin(g[b+1]*.43+g[b+2]*.131)
    p[j+1]+=Math.round((curva*(2.1+q)-(lepre?6:5)*t*t+q*t*3.1)/k)
    p[j+2]+=Math.round((curva*(1.9+q*.5)-t*t*3.8)/k)
  }
}

export function inverno(F,M,griglia) {
  if (F.nome==='volpe'||F.nome==='lepre') vibrisse(F,M)
  if (F.nome in radici || F.nome==='stambecco') {
    corna(F,M)
    rosa(F,griglia)
    if(F.nome==='stambecco')barbetta(F,M,griglia)
  }
}

function colore(F, M, materiale, osso, ref) {
  const A = F.attributi, p = A.position.array, k = F.scala / 65.535
  let uv, min = Infinity
  for (let i = 0; i < F.n; i++) {
    if (M[i] !== materiale || A.osso.array[4*i] !== osso) continue
    const j = 3*i
    const d = (p[j]*k + F.da[0]*1000 - ref[0])**2 +
      (p[j+1]*k + F.da[1]*1000 - ref[1])**2 + (p[j+2]*k + F.da[2]*1000 - ref[2])**2
    if (d >= min) continue
    min = d
    uv = [A.uv.array[2*i], A.uv.array[2*i+1]]
  }
  return uv
}

// Fiocchi di sottopelo piegati dal bordo verso l'interno del padiglione.
// Il colore proviene dall'atlante di ciascun animale. La volpe ha
// l'esterno scuro, dentro è chiara come il pelo sotto gli zigomi.
export function peluria(F, M, griglia, profilo) {
  const volpe = F.nome === 'volpe', fitto = volpe || F.nome === 'lepre'
  if (!(fitto || F.nome in radici || F.nome === 'stambecco')) return
  const ref = volpe ? [24, 354, 330] : profilo(.5, fitto ? .3 : .63, 1, 0, 1)
  const uv = colore(F, M, fitto ? 0 : 5, volpe ? 5 : 7, ref)
  if (!uv) return
  const n = fitto ? 22 : 4
  for (const lato of [-1, 1]) for (let i = 0; i < n; i++) {
    const s = i%2 ? 1 : -1, fase = i*2.39 + lato, q = i/n
    const u0 = s*(.23 + .092*Math.sin(fase))
    const y = .095 + .42*q + .036*Math.cos(fase)
    const lungo = (fitto ? .176 : .23) + .065*Math.cos(3*fase)
    griglia(2, 3, (u, t) => {
      const w = (2*u-1)*lato
      const x = .5 + u0*(1-.46*t) + w*(fitto ? .048 : .069)*(1-.95*t*t)
      const h = -.022 + .13*Math.sin(t*1.85) - .025*w*w
      const v = profilo(x, y+t*lungo, lato, h, .46+.32*t-.16*w*w+.09*Math.sin(fase))
      v[4] = 11
      v[6] = uv
      return v
    })
  }
}
