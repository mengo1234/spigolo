// Sagome di pista. Si montano le chiusure sui triangoli appena generati da
// griglia() e tubo() in folla.js. La gabbia bassa segue lo stampo del piede,
// le chiusure alte seguono la cuffia che ruota verso lo stinco. Il numero e
// l'ordine dei pannelli restano fissi in ogni posa.
import { Vector3 } from 'three'

export function leveSagome(B, suola, cuffia, lato, tavola, quadro, zona, lati=12, lod=-1) {
  // Coordinate di riga e settore. L'ultima coordinata è il rilievo in mm.
  // La diagonale di griglia unisce (i+1,j) con (i,j+1).
  function superficie(inizio,t,u,mm) {
    const i=Math.floor(t), j=Math.floor(u), x=t-i, y=u-j
    const primo=inizio+(lati*i+j)*6, k=x+y>1 ? 3 : 0
    const p=new Vector3(), n=new Vector3()
    for (let l=0;l<3;l++) {
      const q=B.I[primo+k+l]*3
      const w=k ? (l===0 ? 1-y : l===1 ? x+y-1 : 1-x) : (l===0 ? 1-x-y : l===1 ? x : y)
      p.x+=B.P[q]*w; p.y+=B.P[q+1]*w; p.z+=B.P[q+2]*w
      n.x+=B.N[q]*w; n.y+=B.N[q+1]*w; n.z+=B.N[q+2]*w
    }
    return p.addScaledVector(n.normalize(),mm*.001)
  }
  // Coordinate delle chiusure sulla superficie triangolata del piede.
  // Le maglie precedenti hanno settori da 30 gradi e fasce a quote diverse.
  const alta=lod<0 ? (u,h,z)=>superficie(cuffia,h<20 ? (h+40)/60 : 1+(h-20)/72,6-u*lato,z) : (u,h,z)=>{
    const t=lod ? h<0 ? 1+h/46 : h<22 ? 1+h/22 : 2+(h-22)/65
      : h<2 ? 2+(h-2)/34 : h<20 ? 2+(h-2)/18 : 3+(h-20)/47
    return superficie(cuffia,t,lati*(.5-u*lato/12),z)
  }
  const bassa=lod<0 ? (u,h,z)=>superficie(suola,(tavola ? 4.65 : 5.78)-h/50,6+u*lato,z)
    : (u,h,z)=>superficie(suola,lod ? 5.52-h/57 : 9.91-h/30,lati*(.5+u*lato/12),z)
  function pannello(a,b,c,d,k) {
    const col=zona(k)
    const luce=!tavola ? (k===4 ? 2 : 1) : 0
    if(lato>0) quadro(B,a,b,c,d,col,luce)
    else quadro(B,b,a,d,c,col,luce)
  }
  // Un secondo tirante sul collo, un ponte sopra il perno e le due
  // nervature che trattengono la scarpetta. Non dipendono dal colore scelto.
  function fascia(p,h,mezzo,k) {
    for(let i=-2;i<2;i++) {
      const z=i===-2?.2:2.5, w=i===1?.2:2.5
      pannello(p(i,h-mezzo,z),p(i+1,h-mezzo,w),p(i+1,h+mezzo,w),p(i,h+mezzo,z),k)
    }
  }
  if(lod>0) {
    if(tavola) {
      for(const h of [26,54])for(const s of [-1,1]){
        const a=alta(0,h-4,5),b=alta(0,h+4,5)
        pannello(alta(-1,h-10*s-4,.7),a,b,alta(-1,h-10*s+4,.7),3)
        pannello(a,alta(1,h+10*s-4,.7),alta(1,h+10*s+4,.7),b,3)
      }
      fascia(bassa,7,9,2)
    } else {
      for(const [p,h] of [[alta,42],[bassa,6]]) {
        fascia(p,h,9,3)
        pannello(p(.16,h-7,5),p(1.05,h-6,5),p(1.05,h+6,5),p(.16,h+7,5),4)
      }
      const a=alta(3,5,4)
      for(let j=0;j<6;j+=2){
        const p=k=>alta(3+.37*Math.cos(k*Math.PI/3),5+12*Math.sin(k*Math.PI/3),.75)
        pannello(a,p(j),p(j+1),p(j+2),4)
      }
    }
    return
  }
  if(lod===0 && tavola) {
    // Bordo della pezza di pelle e cavetto del registro, all'esterno.
    for(const l of [-1,1]) {
      for(let i=0;i<3;i++) {
        const a=i*24, b=a+24
        pannello(bassa(2*l,a,2),bassa(2*l,b,2),bassa(3*l,b,2),bassa(3*l,a,2),2)
      }
    }
    const centro=alta(2.84,14,9)
    const p=(j,r,z)=>alta(2.84+.54*Math.cos(j*Math.PI/6)*r,14+16*Math.sin(j*Math.PI/6)*r,z)
    for(let i=0;i<12;i++){
      pannello(p(i,1,1),p(i+1,1,1),p(i+1,.82,8),p(i,.82,8),1)
      if(i%2===0)pannello(centro,p(i,.82,8),p(i+1,.82,8),p(i+2,.82,8),3)
    }
  } else if(lod===0) {
    // Dentiera sul fianco. La piastra ha una gola scura fra due bordi
    // metallici, il gancio si chiude sopra il bordo fra guscio e linguetta.
    for(const h of [0,36]) {
      for(const [a,b] of [[1.55,2],[2,2.4],[2.4,2.85]]) {
        const k=(l,z)=>pannello(bassa(a,h-l,z),bassa(b,h-l,z),bassa(b,h+l,z),bassa(a,h+l,z),l===8?3:1)
        k(8,3); k(4,4)
      }
      for(const x of [1.73,2.12,2.52]) {
        pannello(bassa(x-.075,h-6,5),bassa(x+.075,h-6,5),bassa(x+.075,h+6,5),bassa(x-.075,h+6,5),4)
      }
    }
    fascia(bassa,36,8,1)
    for(const i of [-1,1]){
      const a=i-.38,b=i+.38
      pannello(bassa(a,29,4),bassa(b,30,4),bassa(b,42,4),bassa(a,43,4),3)
      pannello(bassa(a,33,5),bassa(b,34,5),bassa(b,38,5),bassa(a,39,5),4)
    }
    for(const u of [-3,3]) {
      const a=u-.53,b=u+.53
      for(const [lo,hi] of [[-16,5],[5,26],[26,57]]) {
        const d=lo>10?.32:0
        pannello(alta(a+d,lo,1),alta(b-d,lo,1),alta(b-d,hi,1),alta(a+d,hi,1),1)
      }
    }
  }
  if(tavola) {
    // Tre incroci sul collo imbottito. Il laccio che passa sopra cambia
    // ad ogni incrocio e le estremità rientrano sotto le due asole.
    for(const [p,h,verso] of [[alta,53,1],[alta,24,-1],[bassa,0,1]]) {
      for(const s of [-1,1]) {
        const a=p(0,h-2.7,s===verso?6:2), b=p(0,h+2.7,s===verso?6:2)
        pannello(p(-1,h-8*s-3,.6),a,b,p(-1,h-8*s+3,.6),3)
        pannello(a,p(1,h+8*s-3,.6),p(1,h+8*s+3,.6),b,3)
        const u=s-.13, v=s+.13
        pannello(p(u,h-12,1),p(v,h-12,1),p(v,h+12,1),p(u,h+12,1),2)
      }
    }
    return
  }
  for(const [p,h] of [[alta,46],[bassa,0]]) {
    // Quattordici pannelli per chiusura. La fascia si appoggia sulle quattro
    // facce del guscio. Il cavallotto d'acciaio si piega al centro.
    for(let i=-2;i<2;i++){
      const a=i===-2 ? -.6:2, b=i===1 ? -.6:2
      pannello(p(i,h-10,a),p(i+1,h-10,b),p(i+1,h+10,b),p(i,h+10,a),3)
    }
    for(const v of [-5,5]){
      const a=p(0,h+v-1.6,4.4), b=p(0,h+v+1.6,4.4)
      pannello(p(-.78,h+v-1.6,3),a,b,p(-.78,h+v+1.6,3),4)
      pannello(a,p(.63,h+v-1.6,3),p(.63,h+v+1.6,3),b,4)
    }
    pannello(p(-.86,h-8,3.8),p(-.68,h-8,3.8),p(-.68,h+8,3.8),p(-.86,h+8,3.8),4)
    const a=p(.52,h-8,4.6), b=p(.52,h+8,4.6), c=p(1,h-7,8), d=p(1,h+7,8)
    const e=p(1.63,h-6,1), f=p(1.63,h+6,1)
    pannello(a,c,d,b,4)
    pannello(c,e,f,d,3)
    pannello(c,p(1,h-7,1),e,p(1.37,h-6,5),4)
    pannello(d,p(1.37,h+6,5),f,p(1,h+7,1),4)
    pannello(p(.61,h-6,6),p(.76,h-6,7),p(.76,h+6,7),p(.61,h+6,6),1)
  }
  // Un bottone ottagonale per lato al posto del perno squadrato.
  for(const u of [-3,3]) {
    const centro=alta(u,5,5)
    const p=Array.from({length:8},(_,i)=>{
      const a=i*Math.PI/4
      return alta(u+.35*Math.cos(a),5+12*Math.sin(a),.3)
    })
    for(let k=0;k<8;k+=2)pannello(centro,p[k],p[k+1],p[(k+2)%8],4)
  }
}
