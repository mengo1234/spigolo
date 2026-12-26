// Banco di neve dello Stub'n e bottiglie di Malga Calice.
// Assi locali del banco, +Z verso il pubblico. La parte destra del piano
// resta libera per chi ci balla sopra (spruzza in follie.js).
import { BufferGeometry, Float32BufferAttribute } from 'three'
import { caso, cuscino, tornito } from './edile.js'
import { FORME, VETRO, DENTRO } from './profili-bar.js'
import { spinaDoppia } from './spina-doppia.js'

const PIANO = 1.08, MENSOLA = .577
const tono = (M, c, base = 'tinta', neve = 0) => M.T(base,c,{neve,mosso:.01})

// Giri continui con i quattro spigoli arrotondati. La rientranza anteriore
// è nella sezione della neve, così resta libera anche vista di sbieco.
function neve(C,M,w) {
  const pos = [], ind = []
  let sotto = 0, N = 0
  for (const [y,sp,scavo] of [
    [-.009,.073,0],[.035,.066,0],[.111,.031,0],[.29,.009,0],
    [.465,.004,0],[.497,0,.06],[.526,0,.15],[.552,0,.228],
    [.731,0,.23],[.881,0,.228],[.92,0,.19],[.951,0,.071],[.978,0,.009],[1.028,0,0]
  ]) {
    const a=w/2+sp, b=.36+sp, r=.135+sp*.6, deb=pos.length/3
    function punto(x,z) {
      // Neve battuta, spazzolata in fasce oblique dal bordo della pala.
      const crosta = .014*Math.sin(x*8.6+y*4)*Math.sin(z*12+y*9)+.007*Math.sin(x*21+y*23-z*5)
      const incavo = z===b ? Math.max(0,Math.min(1,(a-r-Math.abs(x))/.175)) : 0
      pos.push(x+x*crosta*.59,y,z+z/b*crosta*.77-scavo*incavo)
    }
    for (let i=0; i<18; i++) punto((a-r)*(i/9-1),b)
    const curva = (sx,sz,da) => {
      for (let i=0; i<4; i++) {
        const t = (da-i/4)*Math.PI/2
        punto(sx*(a-r)+r*Math.cos(t),sz*(b-r)+r*Math.sin(t))
      }
    }
    curva(1,1,1)
    for (let i=0; i<4; i++) punto(a,(b-r)*(1-i/2))
    curva(1,-1,0)
    for (let i=0; i<12; i++) punto((a-r)*(1-i/6),-b)
    curva(-1,-1,-1)
    for (let i=0; i<4; i++) punto(-a,(b-r)*(i/2-1))
    curva(-1,1,-2)
    N=pos.length/3-deb
    if (deb) for (let i=0; i<N; i++) {
      const j=(i+1)%N
      ind.push(sotto+i,sotto+j,deb+i,deb+i,sotto+j,deb+j)
    }
    sotto=deb
  }
  // Nessun tappo interno sotto la pedana o sotto il tavolato.
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(pos,3))
  g.setIndex(ind)
  g.computeVertexNormals()
  C.metti(g,M.banco)
  g.dispose()
}

// Etichetta di carta che segue la curvatura del vetro, senza texture in più.
// Filetti a caldo e due cime sotto il sole, tre varianti di colore.
function etichetta(C,M,r,y,h,i) {
  const carta=tono(M,[0xf7e5bb,0xf6ebdc,0x214037][i%3])
  const segno=tono(M,[0x87262d,0x275144,0xf8e3b1][i%3])
  const oro=tono(M,0xe3b357,'metallo')
  const punto = (u,v,d) => [(r+d)*Math.sin(u),y+v*h,(r+d)*Math.cos(u)]
  function fascia(m,da,a,d,l=-1.24,f=1.24,n=7) {
    const c=C.tinta(m)
    for (let k=0; k<n; k++) {
      const u=l+(f-l)*k/n, v=l+(f-l)*(k+1)/n
      C.quad(m,punto(u,da,d),punto(v,da,d),punto(v,a,d),punto(u,a,d),null,c)
    }
  }
  // Le facce della carta stanno sopra la corda del vetro a dodici lati.
  fascia(carta,0,1,.0011)
  for (const q of [.065,.90]) fascia(oro,q,q+.036,.0015)
  fascia(segno,.18,.24,.0016,-.72,.72,5)
  C.tondo([0,y+h*.722,r+.0008],[0,y+h*.722,r+.0022],.006,oro,10)
  const F=C.foglio(segno), c=C.tinta(segno), n=[0,0,1], uv=[0,0]
  for (const u of [-.38,.38]) {
    const cima=punto(u,u<0 ? .66 : .565,.0027), base=punto(u,.33,.0027)
    C.tri(F,c,punto(u-.37,.33,.0027),base,cima,n,n,n,uv,uv,uv)
    C.tri(F,c,base,punto(u+.37,.33,.0027),cima,n,n,n,uv,uv,uv)
  }
}

// Stessi vetri del chiosco, ripartiti fra bevanda piena e collo trasparente
// come i boccali dei tavoli. Il livello e il colore variano da una bottiglia all'altra.
export function bottiglia(C,M,x,y,z,m=M.vetroV,h=.29,i=0) {
  const seme=C.n, k=[0,1,3,7,2,9,10,5,4][i%9], profilo=FORME[k]
  const [colore,alfa]=VETRO[m===M.vetroB ? 1 : m===M.lastra ? 2 : 4]
  const vetro=tono(M,colore,'lastra',Math.max(.32,alfa))
  const liquido=tono(M,DENTRO[m===M.vetroB ? 1 : m===M.lastra ? 5 : i%2 ? 0 : 4],'bevanda')
  const R=profilo.map(([a,b])=>[a*.082,b*h]), pieno=h*(.59+.19*caso(23*i+4))
  const j=R.findIndex(([,y])=>y>=pieno), [u,f]=R[j-1], [v,a]=R[j], r=u+(v-u)*(pieno-f)/(a-f)
  const collo=R.at(-1)[0], bordo=R.at(-2)[1], lati=12
  C.entro(x,y,z,.49*(caso(x*13+z*3)-.5),()=>{
    tornito(C,liquido,[...R.slice(0,j),[r,pieno]],lati,{da:2})
    tornito(C,vetro,[[r,pieno],...R.slice(j,-1)],lati)
    const capsula=tono(M,[0x952e25,0xc79749,0x3e3030][i%3],'metallo')
    C.tondo([0,bordo-.0002,0],[0,h*1.013,0],collo+.0012,capsula,lati)
    C.in(1,()=>{
      tornito(C,liquido,[[r,pieno],[r*.86,pieno-.001],[.0005,pieno-.001]],lati,{da:2})
      // Anello di battuta del tappo e collarino sul collo.
      C.tondo([0,bordo-.0016,0],[0,bordo+.0024,0],collo+.0018,M.ottone,lati,collo+.0019,false)
      const [r1,a1]=R[1], [r2,a2]=R[2]
      if (Math.abs(r2-r1)<.0015) etichetta(C,M,r1,a1+.013,Math.min(.086,a2-a1-.018),i)
      else tornito(C,capsula,[[r1+.001,a1],[r2+.001,a2]],lati)
    })
  })
  // Conserva la sequenza di tinte della festa e dei tavoli.
  C.n=seme+5
}

function mensola(C,M,w) {
  const l=w/2-.299
  C.smussa([-l,MENSOLA-.023,.25],[l,MENSOLA-.023,.25],.243,.046,M.vecchioP,.006)
  for (const v of [-1,1]) {
    const x=v*(l-.015)
    C.smussa([x,.553,.218],[x,.953,.218],.043,.182,M.scuro,.005)
  }
  for (let k=0; k<4; k++) bottiglia(C,M,(k-1.5)*.51,MENSOLA,.257,M.vetroV,.28,9+k)
  C.in(1,()=>{
    // La barretta tra le staffe impedisce alle bottiglie di scivolare fuori.
    C.tondo([-l,.625,.334],[l,.625,.334],.009,M.ottone,8)
    for (const v of [-1,1]) {
      const x=v*(l-.015)
      C.tondo([x,.625,.3],[x,.625,.35],.015,M.ferroA,9)
      C.tondo([x,.625,.35],[x,.625,.355],.01,M.inox,6)
    }
    for (const x of [-.51,0,.51]) cuscino(C,M,.265,.042,.192,x,MENSOLA-.006,.242,.11*Math.cos(8*x))
  })
}

function piano(C,M,w) {
  const l=w/2+.13
  // Cinque tavole spesse e una fascia scura che copre il bordo della neve.
  C.scatola(2*l-.024,.04,.754,M.scuro,0,1.05,0)
  for (let k=-2; k<=2; k++) C.smussa([-l,PIANO-.0325,k*.156],[l,PIANO-.0325,k*.156],.154,.065,M.mieleP,.004)
  C.smussa([-l-.01,1.016,.393],[l+.01,1.016,.393],.052,.096,M.scuro,.007)
  C.in(1,()=>{
    for (const s of [-1,1]) {
      const x=s*(l-.035)
      C.scatola(.058,.096,.008,M.lamiera,x,1.016,.42)
      for (const y of [.987,1.044]) C.tondo([x,y,.423],[x,y,.427],.007,M.ottone,8)
      for (let k=-2;k<=2;k++) C.tondo([x,1.077,k*.156],[x,1.081,k*.156],.006,M.ferroA,7)
    }
  })
}

export function banco(C,M,x,z,w=2.6,giro=0) {
  const seme=C.n, commesse=C.nc
  C.entro(x,0,z,giro,()=>C.senza(()=>{
    neve(C,M,w)
    mensola(C,M,w)
    piano(C,M,w)
    for (let k=0; k<9; k++) bottiglia(C,M,-w/2+.15+k*.13,PIANO,-.22+.03*(k%2),
      k%3===0 ? M.vetroB : k%3===1 ? M.vetroV : M.lastra,.26+.06*caso(k),k)
    C.entro(-w*.40,PIANO,.094,0,()=>spinaDoppia(C,M,true))
  }))
  C.n=seme+71
  if (!C.zitto && C.gruppo<2) C.nc=commesse+2
}
