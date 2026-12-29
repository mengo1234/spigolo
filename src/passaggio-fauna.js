// Il gruppo parte dal pascolo vero. Nessuna comparsa sulla neve battuta.
const SELVATICI = new Set(['cervo','capriolo','stambecco','camoscio','volpe','lepre'])
const punto = {}
function libero(M,x,z) {
  return !M.urto(x,z) && !M.paese?.occupato(x,z) && !M.paesaggio?.sagome?.dentro(x,z,.35)
}

function sentiero(A,b,dx,dz) {
  const M=A.mondo
  let dentro=0, oltre=0, y=M.altezza(b.x,b.z)
  for(let i=1;i<=116;i+=1) {
    const x=b.x+i*dx,z=b.z+i*dz, h=M.altezza(x,z)
    if(Math.abs(h-y)>.84 || !libero(M,x,z))return null
    y=h
    const p=A.margine(x,z)
    if(p>=0) {
      if(oltre)return null
      dentro ||= i
    } else if(dentro && !oltre) oltre=i
    if(oltre && i-oltre>=11 && p< -8 && A.sgombro(x,z,8)) {
      if(M.barriere?.tocca(b.x,b.z,x,z))return null
      return {x,z,dx,dz,oltre,ingresso:i-dentro,eta:0}
    }
  }
  return null
}

// Proiezione sulla direzione di discesa, poi sulla normale alla pista.
// Misuriamo il tempo fino all'incrocio anche per chi arriverà per ultimo.
export function passaggio(A,S,caso=Math.random) {
  const m=A.me,d=S.d,X=S.R?.extra
  if(A.t<(A.prossimoPassaggio??0) || A.quieto || m.v<2 || S.fermati || S.giro?.salita || S.giro?.mezzo ||
     d.caduta || d.piedi || d.scena || d.aria || A.notte || X?.giochi?.percorsi?.attiva || X?.giochi?.sfide?.fase==='corre')return
  A.prossimoPassaggio=A.t+.55
  if(A.margine(m.x,m.z)<0)return
  const a=d.moto??d.corsa??m.rotta, vx=Math.sin(a),vz=-Math.cos(a)
  for(const b of A.vivi) {
    const g=b.g
    if(!g || g.casa || g.riprova>A.t || !SELVATICI.has(b.nome) || !disponibile(b))continue
    const x=b.x-m.x,z=b.z-m.z,l=x*vx+z*vz
    if(l<Math.max(42,m.v*3.8) || l>Math.min(190,75+m.v*9) || Math.abs(x*vz-z*vx)>l*.7)continue
    const p=A.mondo.piste.vicina(m.x+l*vx,m.z+l*vz,punto)
    if(p.margine<0 || Math.abs(p.tx*vx+p.tz*vz)<.83)continue
    const lato=Math.sign((p.lat||0)+x*p.tz-z*p.tx-l*(vx*p.tz-vz*p.tx))
    const dx=-p.tz*lato,dz=p.tx*lato
    if(!lato || A.margine(b.x,b.z)>-6)continue
    g.riprova=A.t+5
    if(caso()>.68)continue
    let n=0
    for(const q of g.lista) {
      if(!disponibile(q))continue
      const f=sentiero(A,q,dx,dz)
      if(!f)continue
      const avanti=(q.x-m.x)*vx+(q.z-m.z)*vz
      const v=q.S.corre*.78, ritardo=.25+n*.45
      const giro=Math.acos(Math.max(-1,Math.min(1,dx*Math.sin(q.rotta)+dz*Math.cos(q.rotta))))
      const tempo=ritardo+.65+giro*.47+f.oltre/v
      if(avanti+(dx*vx+dz*vz)*f.oltre < m.v*tempo+10)continue
      f.attesa=ritardo; f.velocita=v; q.passaggio=f
      q.stato='attraversa'; q.t=0; q.vuole=0
      if(++n===3)break
    }
    if(n){ g.riprova=A.t+100; A.prossimoPassaggio=A.t+32+caso()*35; return n }
  }
}
function disponibile(b) {
  return b.vivo && !b.zoppa && !b.scossa && !b.passaggio &&
    ['pascola','allerta','cammina','siede'].includes(b.stato)
}

export function attraversa(A,b,dt,D) {
  const f=b.passaggio, m=A.me
  f.eta+=dt
  const x=f.x-b.x,z=f.z-b.z,r=Math.hypot(x,z)
  const esce=x*f.dx+z*f.dz<4
  const minaccia=D<Math.max(15,b.S.fugge)+m.v*.8
  const prima=r>f.ingresso+3
  const taglia=prima && D < m.v*(.8 + (r-11)/b.S.corre)+8
  if(esce || f.eta>21 || (prima && (minaccia || taglia || b.stato==='fugge'))) {
    b.passaggio=null
    if(minaccia || b.stato==='fugge' || !esce) {
      if(b.stato!=='fugge')A.fuggi(b,m.x,m.z)
      b.presto=0
    } else {
      b.stato='allerta'; b.dura=3; b.t=0; b.vuole=0
      b.g.x=f.x; b.g.z=f.z
    }
    return false
  }
  // Una volta in pista non ci si ferma né si fa dietrofront davanti agli sci.
  if(minaccia && b.stato!=='fugge') {
    A.fuggi(b,m.x,m.z)
    if(!(b.g.allarme>A.t)) { b.g.allarme=A.t+6; A.grida(b) }
  }
  b.verso=Math.atan2(x,z)
  const allineato=Math.cos(b.verso-b.rotta)
  b.vuole=f.eta<f.attesa ? 0 : allineato<.78 ? b.S.passo :
    b.stato==='fugge' ? b.S.corre : Math.min(f.velocita,Math.sqrt(16*r))
  return true
}
