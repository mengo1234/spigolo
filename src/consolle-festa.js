// La consolle dello Stub'n. Il DJ sta a -Z, il pubblico a +Z.
// Cantiere accorpa i pezzi per materiale. Le minuterie usano il gruppo 1.
import { CatmullRomCurve3, CylinderGeometry, TubeGeometry, Vector3 } from 'three'
const PI = Math.PI
function finiture(M) {
  const tono = (c, tipo = 'tinta') => M.T(tipo, c, { neve: 0, mosso: .012 })
  return {
    vernice: tono(0x282e38), gomma: tono(0x141619), ombra: tono(0x0b0e13),
    inox: tono(0xc3cbd3, 'metallo'), alluminio: tono(0x818b93, 'metallo'),
    lamiera: tono(0x46525e, 'metallo'), ottone: tono(0xd2994b, 'metallo'),
    vinile: tono(0x15151c), solco: tono(0x302f38), carta: tono(0xe4e1d3),
    ambra: tono(0xff9a32), azzurro: tono(0x20bcd9), rosso: tono(0xcd4023),
    verde: tono(0x66cc85)
  }
}

// Il coperchio ha i quattro angoli smussati sul piano della consolle.
function piastra(C,m,x,y,z,w,h,d,r) {
  C.smussa([x,y-h/2,z],[x,y+h/2,z],w,d,m,r)
}
function disco(C,m,x,y,z,r,h,n=24,r2=r) {
  // Ogni pezzo poggia sul piano o sul disco precedente. Lasciamo
  // aperto il fondo a contatto, conservando il tappo esterno.
  C.tondo([x,y,z],[x,y+h,z],r,m,n,r2,false)
  const foglio=C.foglio(m), col=C.tinta(m).map((w,i)=>i<3?Math.min(1,w*1.35):0)
  const N=[0,1,0], centro=[x,y+h,z]
  const punto=i=>[x+r2*Math.sin(i*2*PI/n), y+h, z+r2*Math.cos(i*2*PI/n)]
  for(let i=0;i<n;i++) C.tri(foglio,col,centro,punto(i),punto(i+1),N,N,N,[0,0],[.02,0],[0,.02])
}
function segno(C,m,x,y,z,w,d) {
  C.quad(m,[x-w,y,z-d],[x-w,y,z+d],[x+w,y,z+d],[x+w,y,z-d])
}
function cursore(C,F,x,z,corsa,posizione,lungo=false) {
  const y=1.032
  C.entro(x,y,z,lungo?PI/2:0,()=>{
    segno(C,F.ombra,0,0,0,.004,corsa)
    for(let i=-3;i<=3;i++)segno(C,F.alluminio,.012,.0003,i*corsa/3,i===0?.005:.003,.0009)
    const p=corsa*posizione
    C.smussa([-.016,.008,p],[.016,.008,p],.016,.015,F.gomma,.003)
    segno(C,F.carta,0,.016,p,.013,.0013)
  })
}
function manopola(C,F,x,z,angolo,indice) {
  disco(C,F.ombra,x,1.031,z,.015,.002,12)
  disco(C,F.lamiera,x,1.033,z,.0115,.016,12,.010)
  disco(C,F.gomma,x,1.049,z,.010,.003,12)
  C.entro(x,1.0524,z,angolo,()=>segno(C,indice,0,0,.005,.0013,.0045))
}
function bancoMixer(C,F) {
  piastra(C,F.gomma,0,1.0,.02,.625,.060,.412,.013)
  piastra(C,F.vernice,0,1.03,.02,.614,.003,.4,.009)
  C.in(1,()=>{
    // Quattro canali con guadagni, tre bande e corsa diversa delle leve.
    for(let i=0;i<4;i++){
      const x=(i-1.5)*.068
      cursore(C,F,x,-.045,.056,[-.5,.4,.34,-.16][i])
      for(let j=0;j<4;j++)manopola(C,F,x,.05+j*.044,Math.sin(i*1.6+j*2)*.92,j===3?F.rosso:F.carta)
    }
    cursore(C,F,0,-.139,.091,-.17,true)
    for(const s of [-1,1]){
      const luce=s<0?F.ambra:F.azzurro
      // I due banchi sotto i polsi del DJ, 24 e 26 cm dal centro.
      const x=s<0?-.24:.26
      for(let i=0;i<4;i++)for(let j=0;j<2;j++){
        const a=x+(i-1.5)*.033,b=-.110+j*.033
        C.scatola(.029,.006,.029,(i+j)%3===0?luce:F.alluminio,a,1.034,b)
      }
      segno(C,F.ombra,s*.222,1.032,.131,.066,.035)
      manopola(C,F,s*.19,.027,-.6,F.carta)
      manopola(C,F,s*.26,.027,.75,luce)
    }
  })
}
function piatto(C,F,s) {
  const x=s*.55,z=.02,etichetta=s<0?F.ambra:F.azzurro
  piastra(C,F.gomma,x,.983,z,.444,.026,.408,.018)
  piastra(C,F.lamiera,x,1.006,z,.442,.020,.406,.016)
  disco(C,F.ombra,x,1.016,z,.169,.005,40)
  disco(C,F.inox,x,1.021,z,.165,.010,40,.161)
  disco(C,F.vinile,x,1.031,z,.153,.004,48)
  disco(C,etichetta,x,1.035,z,.052,.001,32)
  C.in(1,()=>{
    // Fasce separate dal solco di invito. Le strisce sono superfici
    // anulari, senza dischi sovrapposti che tremolano in prospettiva.
    for(const r of [.063,.082,.107,.136,.147]){
      const p=(a,d)=>[x+d*Math.cos(a),1.0354,z+d*Math.sin(a)]
      for(let i=0;i<40;i++){
        const a=i*PI/20,b=(i+1)*PI/20
        C.quad(F.solco,p(a,r),p(b,r),p(b,r+.0013),p(a,r+.0013))
      }
    }
    disco(C,F.gomma,x,1.036,z,.016,.001,16)
    disco(C,F.inox,x,1.037,z,.004,.011,10)
    // Braccio incernierato, contrappeso e testina sul disco.
    const u=x+.184
    disco(C,F.gomma,u,1.016,-.126,.028,.017,16)
    disco(C,F.inox,u,1.033,-.126,.021,.029,16,.018)
    C.tondo([u,1.058,-.126],[u-.031,1.055,.031],.005,F.inox,10)
    C.tondo([u-.031,1.055,.031],[x+.110,1.053,.066],.005,F.inox,10)
    C.tondo([u,1.058,-.126],[u+.008,1.059,-.166],.013,F.vernice,12)
    C.scatola(.016,.012,.032,F.gomma,x+.108,1.049,.066,0,-.85)
    C.scatola(.010,.007,.013,etichetta,x+.103,1.040,.072,0,-.85)
    for(let i=0;i<3;i++)disco(C,i===0?etichetta:F.gomma,x-.186,1.016,-.14+i*.036,.013,.006,12)
    for(const k of [-1,1])disco(C,F.inox,x+k*.196,1.016,.202,.005,.002,8)
  })
}
// Il lato delle connessioni guarda il pubblico. I cavi appoggiano
// sul piano a quota .970, dietro le mani e fuori dai dischi mobili.
function collega(C,F,s) {
  const x = .455*s, u = .21*s, y = .998, colore = s < 0 ? F.ambra : F.azzurro
  for (const [a,z] of [[x,.224],[u,.226]]) {
    const manicotto = (m,da,aZ,r,r2=r) => C.tondo([a,y,z+da],[a,y,z+aZ],r,m,12,r2,false)
    manicotto(F.lamiera,-.003,.002,.015,.014)
    manicotto(F.inox,.002,.006,.014,.010)
    manicotto(colore,.006,.011,.010)
    manicotto(F.vernice,.011,.027,.010,.009)
    manicotto(F.lamiera,.027,.029,.009,.009)
    manicotto(F.vernice,.029,.032,.009,.008)
    manicotto(F.gomma,.032,.043,.008,.004)
  }
  const curva = new CatmullRomCurve3([
    [x,y,.266],[x,y,.277],[.432*s,.987,.301],
    [.375*s,.974,.309],[.30*s,.974,.306],
    [.233*s,.985,.30],[u,y,.279],[u,y,.268]
  ].map(p => new Vector3(...p)))
  const guaina = new TubeGeometry(curva, 23, .004, 6, false)
  // Schiaccia il fondo a contatto col piano anche dove la spline scende
  // sotto i punti di controllo. Lascia un decimo di millimetro fra le superfici.
  const p = guaina.attributes.position
  for (let i=0; i<p.count; i++) p.setY(i, Math.max(.9701, p.getY(i)))
  C.metti(guaina,F.gomma)
}

export function consolle(C,M) {
  const F=finiture(M)
  // Testa della vite conica, con sola calotta esterna. Il retro è nel legno.
  const vite = new CylinderGeometry(.005, .006, .0025, 8)
  const fondo = vite.groups[2].start
  vite.setIndex(Array.from(vite.index.array.slice(0,fondo)))
  vite.clearGroups()
  // Assi originali, con un giunto scuro sotto il piano e profili in metallo.
  for(let k=0;k<6;k++){
    const x=-.80+k*.32
    C.smussa([x,.07,.30],[x,.85,.30],.302,.027,k%2?M.scuroV:M.vecchioV,.005)
    C.in(1,()=>{for(const y of [.107,.816])for(const a of [-.106,.106])
      C.metti(vite.clone(),F.alluminio,x+a,y,.31475,PI/2)})
  }
  for(const s of [-1,1]){
    C.smussa([s*.974,.018,.30],[s*.974,.916,.30],.036,.042,F.lamiera,.006)
    // Maniglie incassate sui fianchi per il trasporto.
    C.scatola(.008,.123,.23,F.lamiera,s*.977,.651,0)
    C.scatola(.006,.092,.20,F.ombra,s*.984,.651,0)
    C.tondo([s*.988,.678,-.099],[s*.988,.678,.099],.014,F.alluminio,10)
  }
  for(const y of [.042,.88])C.smussa([-.975,y,.30],[.975,y,.30],.044,.045,F.lamiera,.006)
  bancoMixer(C,F)
  for(const s of [-1,1]){
    piatto(C,F,s)
    C.in(1,()=>collega(C,F,s))
  }
  // Disegna prima gli apparecchi opachi. Il test di profondità può
  // scartare i frammenti di piano e mobile già nascosti dai piatti.
  piastra(C,F.inox,0,.961,0,2.018,.018,.657,.034)
  piastra(C,F.lamiera,0,.937,0,2.02,.034,.66,.035)
  C.scatola(1.95,.92,.58,M.nero,0,.46,0)
}

// Il mobile mantiene sagoma, riferimento e ingombro della simulazione di urto.
// Piedini e calotte non invadono la cassa adiacente quando sono impilate.
export function diffusore(C,M,x,y,z,giro=0,s=1) {
  const F=finiture(M)
  C.entro(x,y,z,giro,()=>{
    C.mobile('cassa',{s})
    const blocco=(m,x,y,z,w,h,d)=>C.scatola(w*s,h*s,d*s,m,x*s,y*s,z*s)
    // Profilo dal bordo alla cupola centrale. La normale segue la
    // pendenza del cono anche quando la membrana rientra nel mobile.
    function anello(m,y,a,b,r,r2) {
      const foglio=C.foglio(m), tinta=C.tinta(m)
      const l=Math.hypot(b-a,r-r2), lati=28
      function punto(i,R,z) {
        const t=i*2*PI/lati, x=Math.cos(t), h=Math.sin(t)
        return [[R*x*s,(y+R*h)*s,z*s],[x*(b-a)/l,h*(b-a)/l,(r-r2)/l],[R*x*s,R*h*s]]
      }
      function tri(A,B,D) {
        C.tri(foglio,tinta,A[0],B[0],D[0],A[1],B[1],D[1],A[2],B[2],D[2])
      }
      for(let i=0;i<lati;i++){
        const p=punto(i,r,a), q=punto(i+1,r,a), u=punto(i+1,r2,b)
        tri(p,q,u)
        if(r2)tri(p,u,punto(i,r2,b))
      }
    }
    // Fiancate a sezione ottagonale e baffle arretrato.
    C.smussa([0,.034*s,-.013*s],[0,1.005*s,-.013*s],.60*s,.466*s,F.vernice,.035*s)
    for (const h of [.035,1.002]) {
      C.smussa([0,(h-.017)*s,0],[0,(h+.017)*s,0],.618*s,.52*s,F.gomma,.038*s)
      for(const lato of [-1,1])for(const a of [-1,1]){
        // I lati del piede superano i 27 mm richiesti da Mobili.estrai
        // anche sulla versione in scala 0,8 della terrazza piccola.
        const hPiede=h===.035 ? .036 : .021
        const cy=h===.035 ? hPiede/2 : 1.04-hPiede/2
        blocco(F.gomma,lato*.23,cy,a*.187,.098,hPiede,.074)
      }
    }
    blocco(F.ombra,0,.52,.222,.548,.934,.012)
    for(const lato of [-1,1]){
      blocco(F.lamiera,lato*.276,.52,.238,.024,.944,.059)
      blocco(F.gomma,lato*.303,.606,-.02,.010,.185,.217)
      blocco(F.ombra,lato*.31,.602,-.02,.006,.153,.177)
      C.tondo([lato*.319*s,.646*s,-.118*s],[lato*.319*s,.646*s,.078*s],.018*s,F.lamiera,10)
    }
    for (const [cy,r] of [[.70,.215],[.27,.165]]) {
      anello(F.lamiera,cy,.228,.252,1.084*r,1.046*r)
      anello(F.alluminio,cy,.252,.2526,1.046*r,1.012*r)
      anello(F.gomma,cy,.2526,.265,1.012*r,.943*r)
      anello(F.gomma,cy,.265,.255,.943*r,.854*r)
      anello(M.cono,cy,.255,.231,.854*r,.38*r)
      anello(F.vernice,cy,.231,.252,.38*r,.278*r)
      anello(F.vernice,cy,.252,.261,.278*r,.165*r)
      anello(F.vernice,cy,.261,.263,.165*r,0)
      C.in(1,()=>{
        for(let i=0;i<8;i++){
          const a=i*PI/4,u=Math.sin(a)*r*1.029*s,v=(cy+Math.cos(a)*r*1.029)*s
          C.tondo([u,v,.252*s],[u,v,.255*s],.004*s,F.gomma,6)
        }
      })
    }
    // Griglia affacciata sul pubblico. Barre ravvicinate arrotondate in pianta.
    C.in(1,()=>{
      for(let i=-13;i<=13;i++){
        const a=i*.018
        const b=.276-.01*(i/13)**2
        C.asta([a*s,.079*s,b*s],[a*s,.954*s,b*s],.003*s,.004*s,F.vernice,[0,0,1])
      }
      for(const h of [.073,.451,.96])blocco(F.lamiera,0,h,.27,.54,.014,.025)
      blocco(F.lamiera,0,.438,.282,.112,.036,.009)
      for(const a of [-1,0,1])blocco(F.ambra,a*.019,.438,.288,.012,.023-.008*Math.abs(a),.004)
      blocco(F.ombra,0,.438,-.248,.19,.28,.009)
      for(const a of [-1,1])C.tondo([a*.046*s,.46*s,-.25*s],[a*.046*s,.46*s,-.26*s],.025*s,F.lamiera,10)
    })
  })
}
