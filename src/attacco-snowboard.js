// Telaio, spoiler e chiusure. Coordinate locali dello scarpone destro,
// origine sul dorso della tavola. L'intero stampo si specchia per il sinistro.
import { COSA as C, normali } from './attrezzi-forme.js'
import { TAVOLE } from './attrezzi-grafiche.js'
import { telo } from './scarponi.js'
import { brugolaTavola as brugola } from './viti-attacchi.js'

export { brugola }

const grafite = 0x282e37, alluminio = 0xb9c3cf, incavo = 0x0d1015, antracite = 0x414851
const pi = Math.PI
const lati = [-1,1]

// La fiancata si alza per sostenere l'archetto e le cerniere delle due
// fasce. Le boccole passano nei fianchi, senza sporgere verso la scarpa.
export function telaio(o,c1,c2) {
  const fine = !o.livello, semplice = o.livello===2
  // Traversi sotto ai due cuscini, con le estremità solidali alle sponde.
  for (const z of [-.103,.067]) o.scatola(.129,.009,.033,C.plastica,c1,0,.009,z,0,0,0,.003)
  for (const s of lati) {
    const profilo = [
      [-.127,.003,.009,.038,.061],[-.117,.005,.006,.064,.064],
      [-.101,.005,.003,.063,.064],[-.078,.005,.003,.036,.063],
      [-.023,.006,.002,.029,.059],[.019,.005,.002,.046,.060],
      [.052,.005,.003,.086,.064],[.068,.005,.003,.110,.065],
      [.083,.004,.006,.112,.064],[.108,.003,.009,.066,.056]
    ]
    o.corpo(profilo.map(([z,w,b,a,x])=>[z,w,b,a,s*x]),C.plastica,c1,{e:.24,lati:fine?12:8})
    if (!semplice) {
      // Sede inclinata della regolazione del tallone.
      o.corpo([[-.064,.0008,.015,.021,.067*s],[-.015,.0018,.011,.021,.065*s],
        [.018,.0018,.016,.034,.063*s],[.064,.0018,.059,.089,.070*s],
        [.08,.0008,.079,.102,.069*s]],C.vernice,c2,{e:.38,lati:8})
      boccola(o,.06,.030,.026,s,.009,.006)
      brugola(o,s*.065,.030,.026,.0066,.0032,0,-s*pi/2)
    }
  }
}

// Altezza, arrotondamento, spalla, inclinazione laterale, rientranza.
// Il secondo colore identifica la livrea anche per i modelli in vetrina.
const forme = {
  ognidove:    [4.3, .34,.48, 0,   0],
  direzionale: [4.48,.35,.43,.24,  0],
  lamina:      [4.6, .18,.26, 0,   0],
  parco:       [3.95,.49,.59, 0, .28],
  pesce:       [4.22,.44,.34,-.24,.19],
  bimba:       [3.58,.55,.57, 0,   0],
  mista:       [4.14,.28,.45, 0, .13]
}
// Le quote di una finestra dello spoiler, più fitte dove il contorno gira.
const finestre=(a,b)=>[-1,-.93,-.76,-.45,0,.45,.76,.93,1].map(k=>(a+b)/2+(b-a)/2*k)
const livree=new Map(Object.values(TAVOLE).map(({c2,forma})=>[c2,forma]))

// Quattro aperture passanti nello spoiler. Rivestimento interno in gomma,
// schiena rigida e bordo continuo. Le due superfici condividono la stessa
// griglia parametrica ma le normali sono indipendenti da quelle del bordo.
export function spoiler(o,scarpone,c1,c2,leggero) {
  // La ghetta si allarga sopra alla caviglia. La parte alta si apre
  // progressivamente perché il bordo del pantalone rimanga all'interno.
  const S=(t,a,h=0)=>{
    const p=scarpone(t,a,h)
    const w=Math.min(1,Math.max(0,(p.y-.158)/.054))
    p.z+=(.012+.006*Math.abs(Math.cos(a)))*w*w*(3-2*w)
    return p
  }
  S.normale=scarpone.normale
  S.qui=scarpone.qui
  const L=o.livello, fine=!L
  const tipo=leggero?'bimba':livree.get(c2)??'ognidove'
  const rigido=tipo==='lamina', morbido=tipo==='parco'||tipo==='bimba'
  const [h,curva,spalla,fuori,vano]=forme[tipo]??forme.ognidove
  const mappa=(u,v)=>{
    const b=2*v-1, a=(.92-.09*u)*Math.sqrt(1-spalla*u**6)
    const bordo=curva*b*b-fuori*b+vano*(1-b*b)**6*u**5
    return [8.05+u*(h-bordo),pi*1.5+a*b]
  }
  const altezze = L===2 ? [0,.16,.53,.85,1] : L===1 ?
    [0,.16,.21,.35,.40,.48,.54,.69,.74,.87,1] :
    o.fino ? [0,.08,...finestre(.16,.40),...finestre(.48,.74),.81,.87,.93,.97,1] : [0,.08,.16,.21,.29,.35,.40,.48,.54,.61,.69,.74,.81,.9,.967,1]
  const colonne = L===2?3:L===1?4:6, k=2*colonne+1
  const dietro=[], davanti=[], indici=[], bordo=new Map()
  const a=altezze.length
  const anello=(i,j)=>{
    const u=altezze[i], t=Math.abs(j)
    const r=(u===.16||u===.40||u===.48||u===.74) ? .09 :0
    let interno=(rigido ? .275 :.225)+u*.07+r, esterno=(morbido ? .68 :.62)-u*.06-r
    if(o.fino) for(const [x,y] of [[.16,.40],[.48,.74]]) if(u>=x-.001&&u<=y+.001) { // finestre col contorno tondo, non a otto lati
      const d=Math.abs(2*u-x-y)/(y-x), f=Math.max(.38,(1-Math.min(1,d)**3)**(1/3)), i=(rigido ? .275 :.225)+u*.07, e=(morbido ? .68 :.62)-u*.06, m=(i+e)/2
      interno=m-(m-i)*f; esterno=m+(e-m)*f
    }
    const p=fine?[0,.135,interno,esterno,.755,.91,1]:L===1?[0,interno,esterno,.855,1]:[0,.31,.73,1]
    const b=p[t], arco=mappa(u,.5+.5*b*Math.sign(j))
    const nervo=t===0 ? .003 :t===colonne-1 ? .0019 :0
    const smusso=t===colonne||i===0||i===a-1 ? .0014 :0
    const imbottitura=.0052+.0018*u
    dietro.push(...S(...arco,.014+nervo-smusso).toArray())
    davanti.push(...S(...arco,imbottitura+smusso).toArray())
  }
  for(let i=0;i<a;i++) for(let j=-colonne;j<=colonne;j++) anello(i,j)
  const lato=(x,y)=>{
    if(!bordo.delete(y*k*a+x)) bordo.set(x*k*a+y,[x,y])
  }
  for(let i=0;i<a-1;i++) for(let j=0;j<k-1;j++) {
    const u=altezze[i], v=Math.abs(j+.5-colonne)
    if(L<2 && v===(fine?2.5:1.5) && ((u>=.16&&u<.40)||(u>=.48&&u<.74))) continue
    const p=i*k+j, q=p+1, r=q+k, s=p+k
    indici.push(p,q,s,q,r,s)
    lato(p,q); lato(q,r); lato(r,s); lato(s,p)
  }
  const monta=(v,i,cosa,colore)=>{
    const n=Array(v.length).fill(0)
    normali(v,n,i)
    o.aggiungi(v,n,i,cosa,colore)
  }
  monta(dietro,indici,C.plastica,c1)
  monta(davanti,[...indici].reverse(),C.gomma,grafite)
  const fianchi=[], tagli=[]
  for(const [x,y] of bordo.values()){
    const n=fianchi.length/3
    for(const j of [y,x]) for(const p of [dietro,davanti]) fianchi.push(p[3*j],p[3*j+1],p[3*j+2])
    tagli.push(n,n+2,n+1,n+1,n+2,n+3)
  }
  monta(fianchi,tagli,C.vernice,c2)
  // Traversa in rilievo e registro posteriore della pendenza.
  telo(o,S,(u,v)=>mappa(.805+.125*u,.18+.64*v),4,14,.018,C.vernice,c2,{orlo:.003,fondo:.0125})
  o.sopra(S.qui(8.92,pi*1.5,.015),()=>{
    o.scatola(.025,.008,.043,C.gomma,incavo,0,.0015,0,0,0,0,.002)
    o.scatola(.018,.006,.028,C.vernice,c2,0,.007,.002,0,0,0,.002)
    if (L!==2) {
      o.tondo([-.013,.009,.001],[.013,.009,.001],.003,C.metallo,alluminio,10)
      o.entro(0,.011,.006,-.19,0,0,()=>{
        o.scatola(.013,.005,.024,C.plastica,grafite,0,0,0,0,0,0,.001)
        if (fine) for(const z of [.001,.005,.009]) o.scatola(.009,.0016,.0016,C.gomma,antracite,0,.0027,z)
      })
    }
  })
}

// Lo spessore di pelle, cuciture e lacci cambia sul collo del piede.
// Il foro della cremagliera e la cerniera si allineano alla stessa superficie.
export function superficieFascia(S,caviglia) {
  const altezza=a=>{
    const dorsale=Math.max(0,Math.sin(a))
    const alto=Math.max(0, Math.min(1,(dorsale-.66)/.34))
    return caviglia ? .0112+.0042*alto : .0026+.007*(1-dorsale)**2
  }
  const f=(t,a,h=0)=>S(t,a,h+altezza(a))
  f.qui=(t,a,h=0)=>S.qui(t,a,h+altezza(a))
  f.normale=S.normale
  return f
}

// Scala del disco che regola il passo. Le tacche sono sui settori liberi,
// fra le viti, con l'indice dell'angolo al centro di ciascun arco.
export function scalaDisco(o) {
  if (o.livello) return
  const p=[], n=[], indici=[]
  for (const s of lati) for(let j=-5;j<=5;j++) {
    const theta=j*pi/24, k=p.length/3, versante=j%3===0 ? .031 :.034
    for(const y of [.0161,.0155]) for(const [r,d] of [[versante,-1],[versante,1],[.037,1],[.037,-1]]) {
      const t=theta+d*(j===0 ? .034 :.015)
      p.push(s*r*Math.cos(t),y,s*r*Math.sin(t)-.004)
      n.push(0,1,0)
    }
    indici.push(k,k+1,k+2,k,k+2,k+3)
    for (let d=0; d<4; d++) {
      const i=k+d, j=k+(d+1)%4
      indici.push(j,i,i+4,j,i+4,j+4)
    }
  }
  o.aggiungi(p,n,indici,C.gomma,incavo)
}

// La cinghia della caviglia si apre un po' verso la punta per passare
// davanti al gambale. Le fasce hanno le tre deformazioni dell'attacco.
// La 2 resta lo spostamento fra i due estremi, la 0 completa l'arco di
// cerchio e la 1 lascia flettere la cinghia sganciata verso il collo.
const apertura=1.74, diametro=2*Math.sin(apertura/2), coseno=Math.cos(apertura/2)
const inclina=.42, ay=Math.sin(inclina), az=Math.cos(inclina)
export function articola(g,lato,perni) {
  const p=g.attributes.position, [arco,lasco,mossa]=g.morphAttributes.position
  const co=Math.cos(apertura),si=lato*Math.sin(apertura)
  for(const {inizio,fine,H,caviglia} of perni) {
    const a=caviglia?ay:0, b=caviglia?az:1
    for(let i=inizio;i<fine;i++) {
      const x=p.getX(i)-H.x, y=p.getY(i)-H.y, z=p.getZ(i)-H.z
      const u=b*y-a*z
      const dx=x*(co-1)-si*u, du=u*(co-1)+si*x
      mossa.setXYZ(i,dx,b*du,-a*du)
      arco.setXYZ(i,lato*du,-lato*b*dx,lato*a*dx)
      if(caviglia) {
        const f=Math.min(1,Math.hypot(x,y)/.117)
        lasco.setXYZ(i,lato*.028*Math.max(0,lato*p.getX(i)/.06),0,-f*.112)
      }
    }
  }
  return g
}

export function apriFasce(m,w) {
  if(w<=0||w>=1) {
    m[0]=m[1]=0
    m[2]=w<=0?0:1
    return
  }
  const mezzo=(w-.5)*apertura
  m[0]=(Math.cos(mezzo)-coseno)/diametro
  m[1]=(1-(1-w)**7)*(1-w**14)
  m[2]=.5+Math.sin(mezzo)/diametro
}

// Ombre di contatto nelle sedi, sotto i rilievi della gomma e lungo
// la battuta del tallone. Una volta per stampo, prima della rotazione.
// Si riserva 20 al materiale degli attacchi, 40 ai perni torniti.
export function finisci(g) {
  const {color:c,position:p,normal:n,strato:t}=g.attributes
  for(let i=0;i<p.count;i++) {
    const x=Math.abs(p.getX(i)), y=p.getY(i), z=p.getZ(i), tipo=t.getX(i)
    t.setY(i,20+t.getY(i))
    if(tipo===C.metallo) continue
    let luce=1
    if(y<.027) {
      // La pedana è in gran parte riparata dalle sponde.
      const bordo=Math.max(0,1-Math.abs(x-.055)*50)
      luce*=1-.38*bordo
      if(y<.016) luce*=.81
    }
    if(x>.045 && y<.12) luce*=1-.32*Math.max(0,-Math.sign(p.getX(i))*n.getX(i))
    if(z>.098 && y>.09) luce*=1-.36*Math.max(0,1-Math.abs(y-.116)*36)
    if(tipo===C.stoffa || tipo===C.cuoio) luce*=1-.48*Math.pow(t.getY(i)-20,3)
    const b=Math.max(0,n.getY(i))
    luce*=.77+.23*b
    c.setXYZ(i,c.getX(i)*luce,c.getY(i)*luce,c.getZ(i)*luce)
  }
  return g
}

// Anello di tenuta. Il foro centrale viene occupato dalla testa della vite.
export function boccola(o,x,y,z,s,r,h) {
  const N=o.livello?8:12
  const p=[], i=[], norm=[]
  for(const [j,[rho,prof,nr,ny]] of [[1,0,1,0],[.9,1,.48,.88],[.62,1,0,1]].entries()) {
    for(let k=0;k<N;k++) {
      const t=2*pi*k/N, a=Math.cos(t), b=-Math.sin(t)
      p.push(r*rho*a,h*prof,r*rho*b)
      norm.push(nr*a,ny,nr*b)
      if(j) {
        const da=(j-1)*N+k, a=(j-1)*N+(k+1)%N
        i.push(da,a,da+N,a,a+N,da+N)
      }
    }
  }
  o.entro(s*x,y,z,0,0,-s*pi/2,()=>o.aggiungi(p,norm,i,C.gomma,incavo))
}

// Fascia di rinforzo del tallone e dente inferiore del registro. Il
// fermo poggia sull'archetto e lascia il bordo del gambale libero.
export function rinforzo(o,S,archetto) {
  o.scatola(.027,.016,.010,C.plastica,grafite,0,.099,.144,0,0,0,.002)
  if(o.livello===2) return
  const fascia=(u,v)=>{
    const a=pi+.22+v*(pi-.44), w=Math.sin(a)**2
    return [7.6+.15*w+(u-.5)*(.5-.18*w),a]
  }
  telo(o,archetto,fascia,3,28,.0157,C.plastica,antracite,{orlo:.0028,fondo:.012})
  if(!o.livello) for(const s of lati) {
    const a=pi*1.5+s*.65
    o.sopra(S.qui(7.7,a,.019),()=>brugola(o,0,0,0,.0048,.0027))
  }
}
