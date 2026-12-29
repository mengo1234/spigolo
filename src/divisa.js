// La dotazione dei carabinieri sugli sci: cinturone con fibbia, fondina, porta manette, radio sul petto col suo microfono a spirale.
// Tutto cucito nel corpo (una maglia sola con la persona), appoggiato alla giacca vera: ogni pezzo segue le ossa del punto dove è agganciato.
// I colori stanno nel posto «costume»: 0 nero, 1 metallo, 2 grigio scuro, 3 rosso.
import * as THREE from 'three'
import { alleggerisciCavo } from './spirale-radio.js'
import { Nastri } from './capelli.js'
import { appoggi, raccordo, VITA, RADIO, SPALLA } from './fascia-divisa.js'

const V = (x, y, z) => new THREE.Vector3(x, y, z)
/** Da vicino arrotondiamo tutti gli spigoli. Per il corpo più lontano
 * bastano otto lati e il contorno inclinato agli angoli. */
function ottagono(l,h,d,r) {
  const x=l*.5, y=h*.5
  const contorno=[[-x+r,-y],[x-r,-y],[x,-y+r],[x,y-r],[x-r,y],[-x+r,y],[-x,y-r],[-x,-y+r]]
  const p=[]
  for(let i=0;i<8;i++) {
    const a=contorno[i], b=contorno[(i+1)%8]
    p.push(...a,-d/2,...b,-d/2,...b,d/2,...a,-d/2,...b,d/2,...a,d/2)
    if(i>0 && i<7) p.push(...contorno[0],d/2,...a,d/2,...b,d/2,...contorno[0],-d/2,...b,-d/2,...a,-d/2)
  }
  const g=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(p,3))
  g.computeVertexNormals()
  return g
}

function arrotonda(l,a,p,r=.004) {
  const g=new THREE.BoxGeometry(l,a,p,3,3,3), P=g.attributes.position, N=g.attributes.normal
  const h=[l/2,a/2,p/2], v=V(0,0,0), q=V(0,0,0)
  for (let i=0;i<P.count;i++) {
    v.fromBufferAttribute(P,i)
    const c=[v.x,v.y,v.z].map((x,k)=>Math.sign(x)*(Math.abs(x)>h[k]-1e-6 ? h[k] : h[k]-r))
    const b=c.map((x,k)=>Math.max(-h[k]+r,Math.min(h[k]-r,x)))
    q.set(c[0]-b[0],c[1]-b[1],c[2]-b[2]).normalize()
    P.setXYZ(i,b[0]+q.x*r,b[1]+q.y*r,b[2]+q.z*r)
    N.setXYZ(i,q.x,q.y,q.z)
  }
  return g
}

export function dotazione(z, fine = 0) {
  const {fuori,vicino,sommo}=appoggi(z), F=new Nastri(), scatola=fine ? ottagono : arrotonda
  const metti=(g,m,tinta,ossa)=>{
    const n=F.P.length/3, P=g.attributes.position, N=g.attributes.normal
    const p=V(0,0,0), q=new THREE.Matrix3().getNormalMatrix(m)
    for (let i=0;i<P.count;i++) {
      p.fromBufferAttribute(P,i).applyMatrix4(m)
      F.P.push(p.x,p.y,p.z)
      p.fromBufferAttribute(N,i).applyMatrix3(q).normalize()
      F.N.push(p.x,p.y,p.z)
      F.T.push(tinta)
      F.U.push(.5,.5)
      const w=typeof ossa==='function' ? ossa(i) : ossa
      F.O.push(...w[0]); F.W.push(...w[1])
    }
    if (g.index) for (const i of g.index.array) F.I.push(n+i)
    else for (let i=0;i<P.count;i++) F.I.push(n+i)
  }
  /** Un punto sulla stoffa, col suo sistema: x a destra di chi guarda la persona, y in su, z in fuori. */
  const base = (y,a,sp,rx=0) => {
    const r=fuori(y,a), correzione=Math.atan2(fuori(y,a-.14)-fuori(y,a+.14),.28*r)
    const angolo = a + THREE.MathUtils.clamp(correzione,-.4,.4)
    return new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,angolo,0,'YXZ'))
      .setPosition(Math.sin(a)*(r+sp),y,Math.cos(a)*(r+sp))
  }
  const su = (M, x, y, z, rx = 0, ry = 0, rz = 0) => M.clone().multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z))

  // Una sezione in tre punti segue la svasatura della giacca. I due risvolti
  // rientrano nella stoffa, sul lato esterno corrono le nervature in pelle.
  const Y=VITA, n=fine ? 26 : 52, interno=fine ? -.017 : -.009
  const H=[[-.0225,interno,-1],[-.0225,.005,-.85],[-.0205,.006,0],[0,.006,0],[.0205,.006,0],[.0225,.005,.85],[.0225,interno,1]]
  const raggi=[-.0205,0,.0205].map(dy=>Array.from({length:n},(_,i)=>fuori(Y+dy,i*2*Math.PI/n)))
  // Le corde fra sezioni possono tagliare una piega anche se i due
  // estremi poggiano bene. Campioniamo la stoffa dentro ciascun arco
  // solo alla costruzione della cintura intermedia.
  const ponte=fine ? new Float32Array(n) : null
  if(fine){
    const passo=2*Math.PI/n
    for(let i=0;i<n;i++){
      const j=(i+1)%n
      let extra=0
      for(let k=1;k<8;k++){
        const a=passo*k/8
        const u=Math.sin(passo-a)/Math.sin(passo), v=Math.sin(a)/Math.sin(passo)
        for(let l=0;l<3;l++){
          const corda=1/(u/raggi[l][i]+v/raggi[l][j])
          extra=Math.max(extra,fuori(Y+(l-1)*.0205,i*passo+a)-corda)
        }
      }
      const agio=Math.min(.011,Math.max(0,extra-.003)*1.45)
      ponte[i]=Math.max(ponte[i],agio)
      ponte[j]=Math.max(ponte[j],agio)
    }
  }
  for (let i=0;i<=n;i++) {
    const a=i*2*Math.PI/n, s=Math.sin(a), c=Math.cos(a)
    const r=raggi.map(q=>{
      const v=q[i%n], media=(q[(i+n-1)%n]+v*2+q[(i+1)%n])/4
      return Math.max(fine ? v+.0005 : v-.002, Math.min(v+.002,media)) // nella versione da lontano la giacca ha facce larghe: il cinturone non scende mai sotto la stoffa
    })
    let w=vicino(V(s*r[1],Y,c*r[1]))
    // Un peso comune per tutta la sezione mantiene la larghezza del
    // cuoio. Nella curva il bordo alto segue di più la torsione del busto.
    if(fine){
      const sotto=raccordo(w,vicino(V(s*r[0],Y-.0205,c*r[0])),.90)
      const sopra=raccordo(w,vicino(V(s*r[2],Y+.0205,c*r[2])),.90)
      w=raccordo(sotto,sopra,.62)
    }
    // Il bordo della tasca attraversa la fascia in diagonale tra due
    // sezioni. Scavalcalo solo sul cuoio esterno, lasciando i risvolti
    // dentro la giacca e i pesi sul punto di appoggio originale.
    const angolo=Math.min(a,2*Math.PI-a)
    const agio=fine ? ponte[i%n] : .0026*THREE.MathUtils.smoothstep(angolo,.48,.71)
                          *(1-THREE.MathUtils.smoothstep(angolo,.93,1.10))
    const pendenza=(r[0]-r[2])/(fine ? .068 : .048)
    for (let k=0;k<H.length;k++) {
      const [h,d,b]=H[k], livello=k<3 ? 0 : k===3 ? 1 : 2
      // Non lasciare che la media fra sezioni schiacci il cuoio sulle
      // creste della giacca. Solo i due risvolti scendono nella stoffa.
      const esterno=Math.max(r[livello],raggi[livello][i%n])
      const R=d+(d>0 ? esterno+agio : r[livello])
      // I bordi smussati hanno una normale propria. Su una giacca
      // svasata quella della faccia centrale può puntare sotto lo smusso.
      const ny=b||(k===2?-.21:k===4?.21:pendenza/Math.hypot(pendenza,1)), nx=Math.sqrt(1-ny*ny)
      F.P.push(s*R,Y+h,c*R)
      F.N.push(s*nx,ny,c*nx)
      F.T.push(b ? 2 : 0)
      F.U.push(i/n,k/6)
      F.O.push(...w[0]); F.W.push(...w[1])
      if (i && k) {
        const B=i*H.length+k, A=B-H.length
        F.I.push(A-1,B-1,B,A-1,B,A)
      }
    }
  }
  const fineCintura=F.P.length/3
  // Fibbie e passanti si montano con l'inclinazione del cinturone, non con
  // quella del busto in piedi.
  const cintura=(a,sp)=>base(Y,a,sp,THREE.MathUtils.clamp(Math.atan((fuori(Y+.0205,a)-fuori(Y-.0205,a))/.041),-.28,.28))
  const pesi=M=>vicino(V(0,0,-.013).applyMatrix4(M))
  const vite=(M,w,x,y,z,r=.003)=>metti(new THREE.CylinderGeometry(r*.87,r,.0025,8).rotateX(Math.PI/2),su(M,x,y,z),1,w)
  const bordo=(M,w,x,y,z,l,h,t=2)=>metti(new THREE.BoxGeometry(l,h,.0016),su(M,x,y,z),t,w)
  {
    const M=cintura(0,.01), w=pesi(M)
    metti(scatola(.074,.05,.011,.003),M,2,w)
    metti(scatola(.05,.037,.006,.0025),su(M,0,0,.0065),1,w)
    if (!fine) {
      bordo(M,w,0,0,.010,.035,.021,0)
      bordo(M,w,0,0,.011,.023,.004,1)
      for (const s of [-1,1]) {
        vite(M,w,s*.031,0,.006,.0038)
        for(const y of [-.013,.013]) bordo(M,w,s*.031,y,.006,.007,.002,0)
      }
      for (const a of [-.405,.39,-1.055,-2.16,2.18,3.14]) {
        const P=cintura(a,.007), q=pesi(P)
        metti(ottagono(.021,.055,.011,.003),P,2,q)
        vite(P,q,0,.013,.0064,.0042)
        bordo(P,q,0,-.018,.0057,.016,.0018,0)
      }
    }
  }
  // La guaina rastremata mantiene il taglio originale. Il calcio inclinato,
  // il fermo e i ribattini sono vincolati allo stesso passante.
  {
    const M=cintura(-1.62,.016), w=pesi(M), q=scatola(.056,.145,.034,.009)
    const P=q.attributes.position
    for (let i=0;i<P.count;i++) {
      const t=(.0725-P.getY(i))/.145
      P.setX(i,P.getX(i)*(1-.32*t)+.006*t)
    }
    q.computeVertexNormals()
    metti(q,su(M,0,-.052,.006,0,0,.05),0,w)
    metti(scatola(.030,.062,.024,.008),su(M,-.014,.046,.006,0,0,.30),2,w)
    metti(scatola(.060,.018,.038,.005),su(M,0,.008,.006,0,0,.05),2,w)
    if (!fine) {
      vite(M,w,.009,.008,.026,.004)
      vite(M,w,.011,-.103,.023,.0027)
      for (let k=0;k<6;k++) bordo(M,w,-.013+.0016*k,-.020-.013*k,.023,.0012,.006)
    }
  }
  {
    const M=cintura(1.30,.016), w=pesi(M)
    metti(scatola(.062,.066,.024,.007),su(M,0,-.006,0),0,w)
    metti(scatola(.063,.030,.026,.006),su(M,0,.014,.001),2,w)
    if (!fine) {
      metti(new THREE.CylinderGeometry(.0055,.0055,.004,10).rotateX(Math.PI/2),su(M,0,.005,.015),1,w)
      for (const s of [-1,1]) {
        bordo(M,w,.019*s,.005,.014,.015,.0018,0)
        for(let k=0;k<3;k++) bordo(M,w,.022*s,-.006-k*.011,.012,.0012,.006)
      }
    }
  }
  {
    const M=cintura(1.75,.014), w=pesi(M)
    metti(scatola(.040,.092,.022,.007),su(M,0,-.016,0),0,w)
    if (!fine) {
      metti(scatola(.042,.026,.026,.005),su(M,0,.018,0),2,w)
      vite(M,w,0,.012,.014,.003)
    }
  }
  // Borsa lombare. La patta supera il soffietto, due nastri la serrano
  // fino ai fermagli. Il centro della cintura dà i pesi a tutto il blocco.
  {
    const M=cintura(Math.PI,.037),w=pesi(M)
    metti(scatola(.192,.114,.083,.018),su(M,0,-.013,0),2,w)
    metti(ottagono(.193,.059,.013,.012),su(M,0,.014,.042),0,w)
    for(const s of [-1,1]){
      const x=.062*s
      metti(new THREE.BoxGeometry(.019,.117,.009),su(M,x,-.013,.048),2,w)
      if(!fine){
        metti(ottagono(.025,.027,.009,.004),su(M,x,-.02,.054),1,w)
        bordo(M,w,x,-.02,.059,.015,.017,0)
      }
    }
    if(!fine) bordo(M,w,0,.018,.05,.058,.007,1)
  }
  // La tasca di servizio riprende il filetto già tracciato sulla giacca.
  // Le due bretelle dietro seguono invece gli attacchi della borsa lombare.
  pannelli(F,fuori,vicino,sommo,fine)
  // Radio fissata alla destra di chi la porta. La sacca si piega col
  // pannello del busto, il corpo rigido resta solidale alla sua clip.
  const M=base(RADIO,-.62,.016,-.095), w=pesi(M)
  metti(scatola(.056,.10,.032,.006),su(M,0,-.012,0),0,w)
  metti(scatola(.050,.062,.025,.005),su(M,0,.052,.001),2,w)
  metti(ottagono(.034,.018,.004,.0015),su(M,0,.058,.0125),0,w)
  metti(new THREE.CylinderGeometry(.0034,.0046,.105,fine ? 6 : 10),su(M,-.016,.133,0),0,w)
  if (!fine) {
    // Alloggiamento cucito, patta ripiegata e bottone automatico.
    metti(ottagono(.063,.107,.015,.004),su(M,0,-.012,-.015),2,w)
    metti(scatola(.06,.018,.036,.004),su(M,0,.018,0),2,w)
    bordo(M,w,0,.011,.018,.051,.001,0)
    vite(M,w,0,.021,.019,.0041)
    for (const s of [-1,1]) {
      bordo(M,w,s*.022,-.025,.016,.0018,.055)
      for (const y of [-.047,-.021,.001]) bordo(M,w,s*.019,y,.016,.0015,.007)
    }
    // Quattro feritoie sotto il display, tasto laterale e spia.
    for (let k=0;k<4;k++) bordo(M,w,0,.031+k*.0037,.0139,.026,.0019,0)
    bordo(M,w,-.003,.061,.0148,.018,.0014,1)
    bordo(M,w,-.006,.056,.0148,.012,.0015,2)
    bordo(M,w,.012,.062,.0148,.003,.003,3)
    metti(scatola(.004,.016,.012,.0014),su(M,-.025,.055,0),3,w)
    metti(new THREE.CylinderGeometry(.0052,.0056,.010,12),su(M,.004,.087,0),0,w)
    metti(new THREE.CylinderGeometry(.0065,.007,.012,10),su(M,-.016,.088,0),2,w)
    for (let k=0;k<3;k++) metti(new THREE.CylinderGeometry(.0048,.0048,.002,8,1,true),su(M,-.016,.096+k*.004,0),2,w)
  }
  // Il microfono segue la pendenza dello spallaccio. Sedi del connettore
  // sul bordo inferiore del microfono e sul bordo superiore della radio.
  // A livello 1 il guanto ha circa 3 mm di spessore in meno.
  const Q=su(base(SPALLA,fine ? -.263 : -.283,.014,-.52),0,0,0,0,0,.12), wq=pesi(Q)
  metti(scatola(.04,.054,.022,.006),Q,0,wq)
  if (!fine) {
    metti(ottagono(.030,.064,.016,.004),su(Q,0,0,-.014),2,wq)
    for (let k=0;k<5;k++) bordo(Q,wq,0,.014-k*.005,.011,.027,.0022)
    vite(Q,wq,0,-.016,.011,.0027)
  }
  metti(scatola(.007,.024,.014,.002),su(Q,.0212,0,0),3,wq)
  for(const [m,osso,x,y] of [[M,w,.018,.086],[Q,wq,0,-.030]]) {
    metti(new THREE.CylinderGeometry(.0044,.0044,.008,8),su(m,x,y,0),2,osso)
  }
  const A=V(0,-.034,0).applyMatrix4(Q), B=V(.018,.090,0).applyMatrix4(M)
  const passi=fine ? 6 : 17*8, lati=fine ? 4 : 5
  const anelli=Array.from({length:passi+1},(_,i)=>raccordo(wq,w,i/passi))
  // L'asse della spirale segue l'arco tra gli spinotti. Le spire hanno
  // raggio costante e rallentano alle estremità per entrare nella gomma.
  const curva=Array.from({length:passi+1},(_,i)=>{
    const t=i/passi, f=(i<8 ? i*i/16 : i>passi-8 ? passi-8-(passi-i)**2/16 : i-4)*Math.PI/4
    const s=Math.sin(Math.PI*t), r=fine ? 0 : .0052
    return A.clone().lerp(B,t).add(V(.011*s+r*(Math.cos(f)-1),0,.025*s+r*Math.sin(f)))
  })
  const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(curva),passi,fine ? .0044 : .0017,lati)
  const inizioCavo=F.P.length/3
  metti(g,new THREE.Matrix4(),0,i=>anelli[Math.floor(i/(lati+1))])
  const pezzo=F.pezzo(7)
  if (!fine) {
    // Conserva il profilo dei risvolti e la sezione del cavo. Un collasso
    // trasversale può unire due spire o invertire la luce sullo smusso.
    const fermi=new Uint8Array(pezzo.n)
    fermi.fill(1,0,fineCintura)
    fermi.fill(1,inizioCavo)
    alleggerisciCavo(fermi,inizioCavo,passi,lati)
    pezzo.fermi=fermi
  }
  return pezzo
}

// Ogni riga segue una sezione del tessuto. Due risvolti ai lati e alle
// estremità chiudono la pezza nella giacca, anche durante una torsione.
function pannelli(F,fuori,vicino,sommo,fine) {
  function pezza(righe, tinta, orlo, fondo=-.009) {
    let prima
    for (const [y,a,arco,rilievo] of righe) {
      const r=fuori(y,a), pesi=vicino(V(Math.sin(a)*r,y,Math.cos(a)*r))
      const sez=fine ? [-1,-.82,0,.82,1] : [-1,-.91,-.77,0,.77,.91,1]
      const punti=sez.map(u=>{
        const q=a+arco*u, l=Math.abs(u), sp=l===1 ? fondo : rilievo-(l>.84 ? .002 : l>.6 ? .001 : 0)
        const d=fuori(y,q)+sp
        return {p:V(Math.sin(q)*d,y,Math.cos(q)*d),pesi}
      })
      if(prima) for(let j=1;j<sez.length;j++){
        const c=j===1||j===sez.length-1 ? 0 : !fine&&(j===2||j===sez.length-2) ? orlo : tinta
        tria(prima[j-1],prima[j],punti[j],c)
        tria(prima[j-1],punti[j],punti[j-1],c)
      }
      prima=punti
    }
  }
  function tria(a,b,c,tinta) {
    const n=new THREE.Triangle(a.p,b.p,c.p).getNormal(V())
    for(const {p,pesi} of [a,b,c]) {
      F.I.push(F.P.length/3); F.P.push(p.x,p.y,p.z); F.N.push(n.x,n.y,n.z)
      F.T.push(tinta); F.U.push(.5,.5); F.O.push(...pesi[0]); F.W.push(...pesi[1])
    }
  }
  // Spalline imbottite, bordino e due traverse riflettenti sopra la
  // scritta di servizio. Gli estremi ritornano nella cucitura della manica.
  for (const s of [-1,1]) {
    const sezioni=fine ? [-1,-.8,0,.8,1] : [-1,-.9,-.73,0,.73,.9,1]
    let prima
    for(const [x,larghezza,sp,colore] of [
      [.12,.012,-.007,0],[.13,.021,.008,0],[.14,.026,.008,2],[.163,.027,.009,2],
      [.17,.027,.01,1],[.176,.027,.009,0],[.183,.027,.010,1],[.195,.027,.009,2],
      [.209,.026,.008,0],[.217,.025,-.009,0]
    ]) {
      const punti=sezioni.map(u=>{
        const z=-s*u*larghezza, y=sommo(s*x,z)
        const alza=Math.abs(u)===1 ? -.01 : Math.max(-.007,sp-.003*u*u)
        return {p:V(s*x,y+alza,z),pesi:vicino(V(s*x,y,z))}
      })
      if(prima) for(let j=1;j<sezioni.length;j++) {
        const c=j===1||j===sezioni.length-1||!fine&&(j===2||j===sezioni.length-2) ? 0 : colore
        tria(prima[j-1],punti[j-1],punti[j],c)
        tria(prima[j-1],punti[j],prima[j],c)
      }
      prima=punti
    }
  }
  // Soffietto, patta sporgente e linguetta per la presa con i guanti.
  const a=.675
  pezza([[1.055,a,.26,-.005],[1.10,a,.32,.022],[1.145,a,.32,.023],[RADIO,a,.32,.022],[1.205,a,.31,.017],[1.23,a,.28,-.005]],2,0)
  pezza([[1.145,a,.30,.012],[RADIO,a,.34,.033],[1.205,a,.34,.029],[1.23,a,.32,-.004]],0,3)
  pezza([[1.10,a,.049,.015],[1.145,a,.064,.031],[RADIO,a,.066,.038],[1.205,a,.064,.023]],3,2,.014)
  const p=Math.PI
  for (const s of [-1,1]) {
    const A=p+s*.43
    pezza([[VITA,A,.14,-.003],[1.055,A,.135,.014],[1.10,A,.14,.012],[1.145,p+s*.50,.17,.013],[RADIO,p+s*.62,.18,.011],[1.205,p+s*.74,.17,.009],[1.23,p+s*.81,.14,-.006]],0,2)
  }
  pezza([[1.10,p,.42,-.004],[1.145,p,.56,.018],[RADIO,p,.61,.017],[1.205,p,.62,-.003]],2,0)
  // Patta sul soffietto lombare. Stesse sezioni e pesi della borsa
  // sottostante, il bordo inferiore le passa sopra poi rientra.
  if (!fine) {
    pezza([[1.145,p,.54,.016],[RADIO,p,.588,.025],[1.205,p,.59,-.005]],0,2)
    // Due passanti con fermatura rossa. La presa si chiude alle
    // estremità dentro la borsa, anche quando il busto ruota.
    for (const s of [-1,1]) {
      const angolo = p+s*.255
      pezza([[1.10,angolo,.045,-.004],[1.145,angolo,.057,.024],
        [RADIO,angolo,.057,.031],[1.205,angolo,.045,-.004]],2,3)
    }
  }
}
