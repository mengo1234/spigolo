import { brugola } from './viti-attacchi.js'
// Particolari montati nell'unica maglia dello sci. Quote in metri, +z verso la coda.
import { COSA as C } from './attrezzi-forme.js'

const grafite = 0x272d34, gomma = 0x101419, acciaio = 0xbec6ce
const scale = {
  gara: [4, 8, 12, 1],
  libero: [4, 7, 10, 0],
  pista: [3, 6, 9, -1],
  bimbo: [1, 3, 5, -2],
}

// Segni piani serigrafati, senza texture o nuovi materiali. Il valore è scenografico.
function quadrante(o, tipo) {
  const scala = scale[tipo]
  o.scatola(.027, .0052, .0165, C.gomma, grafite, 0,-.002,0,0,0,0,.0013)
  o.scatola(.024, .0012, .013, C.vetrino, 0xe6e8df, 0,.0001,0,0,0,0,.00035)
  function tratto(x,z,w,d,rosso=false) {
    const y = rosso ? .00088 : .00079
    o.aggiungi([x-w,y,z-d,x+w,y,z-d,x+w,y,z+d,x-w,y,z+d],
      [0,1,0,0,1,0,0,1,0,0,1,0], [0,2,1,0,3,2], C.plastica, rosso ? 0xd82717 : gomma)
  }
  const cifre = [63,6,91,79,102,109,125,7,127,111]
  for (let i=0;i<3;i++) {
    const scritta = String(scala[i])
    for (let j=0;j<scritta.length;j++) {
      const x = (i-1)*.0076+(j-(scritta.length-1)/2)*.0031
      const z = -.0032, n = cifre[scritta[j]]
      for (const [bit,k] of [[1,-1],[64,0],[8,1]]) if (n&bit) tratto(x,z+k*.00182,.00124,.00029)
      for (const [bit,l,h] of [[2,1,-1],[4,1,1],[16,-1,1],[32,-1,-1]]) if (n&bit) tratto(x+l*.001,z+h*.00091,.00025,.00066)
    }
  }
  for (let i=-5;i<=5;i++) {
    const h = i%4===0 ? .0017 : .0009
    tratto(i*.0019,.00025+h,.00024,h)
  }
  tratto(scala[3]*.0019,.0038,.00054,.0019,true)
  tratto(scala[3]*.0019,.00565,.0016,.00036,true)
}

export function finestra(o,tipo,q) {
  // Dal naso dello sci i numeri sul puntale si leggono nel verso opposto.
  o.entro(0,.0895-q,-.236,0,Math.PI,0,()=>quadrante(o,tipo))
  o.entro(0,.0855,.253,.86,0,0,()=>quadrante(o,tipo))
}

export function puntale(o,tipo,q,colore,b) {
  // Labbro elastico sul risalto dello scarpone. Piastrina inclinata come il battistrada.
  o.scatola(.043,.0019,.008,C.gomma,gomma,0,.076,-.181,0,0,0,.00045)
  o.scatola(.062,.0058,.04,C.metallo,0xaab0b7,0,.05428,-.158,.052,0,0,.0014)
  for(let k=-2;k<=2;k++)
    o.scatola(.052,.0008,.002,C.plastica,0x33383e,0,.05704-k*.007*.052,-.158+k*.007,.052,0,0,.00015)
  for(const s of [-1,1]) {
    const x = s*.0425
    o.tondo([x,.061,-.1585],[x,o.fino ? .0746 : .075,-.1585],.0063,C.plastica,grafite,12)
    for(const y of [.062,.072]) o.tondo([x,y,-.1585],[x,y+.0014,-.1585],.0066,C.metallo,acciaio,12)
    // Costole affusolate sulla piastra da gara e paracolpi maggiorati da neve fresca.
    if(tipo==='gara' || tipo==='libero') {
      const gara = tipo==='gara', h = gara ? .005 : .008
      o.corpo([[-.288,.002,.050,.057,s*.016],[-.264,h,.061,.080,s*.021],
        [-.243,h,.071,.089,s*.025],[-.222,h*.85,.077,.088,s*.027],
        [-.21,.002,.075,.082,s*.024]],gara ? C.metallo : C.gomma,gara ? 0x5d6772 : grafite,{lati:12,e:gara ? .48 : .76})
    }
    const y=.0857-q
    o.tondo([s*.021,y-.004,-.228],[s*.021,y+.003,-.228],.0056,C.gomma,gomma,12)
    brugola(o,.021*s,y+.00425,-.228,.0045,'su',12)
  }
  if(tipo==='bimbo') {
    paraurti(o,b,colore)
  } else if(tipo==='pista') {
    for(let i=0;i<3;i++) o.scatola(.023,.0023,.0036,C.gomma,grafite,0,.0788+i*.0037,-.264+i*.006,-.55,0,0,.0008)
  }
}

// La cerniera alta coincide con l'asse della rotazione della ganascia.
// Quella bassa già presente sulla torre resta solidale alla slitta.
export function fulcro(o,largo) {
  const x = .031*largo
  o.tondo([-x,.098,.226],[x,.098,.226],.0078,C.metallo,0x68717d,16)
  for(const s of [-1,1]) {
    o.tondo([s*(x-.005),.098,.226],[s*(x+.0045),.098,.226],.0104,C.gomma,grafite,16)
    brugola(o,s*(x+.0066),.098,.226,.0077,s)
  }
}

export function pedale(o,y,z,salita,gira) {
  // Il freno e il suo pedale ruotano in verso opposto ai due lati dello stesso perno.
  const chiuso = o.muovi
  o.muovi = null
  const b = y-.012
  if(salita) {
    o.corpo([[.098,.017,b-.003,.046],[.11,.023,b-.004,.051],[.156,.023,b-.004,.051],[.174,.018,b-.003,b+.005]], C.plastica,grafite,{e:.35,lati:12})
  }
  else o.scatola(.05,.002,.022,C.gomma,gomma,0,.05495,.145,0,0,0,.00065)
  o.tondo([-.034,y,z],[.034,y,z],.0052,C.metallo,acciaio,12)
  for(const s of [-1,1]) {
    o.tondo([s*.029,y,z],[s*.035,y,z],.0076,C.gomma,grafite,10)
    o.tondo([s*.034,y,z],[s*.036,y,z],.004,C.metallo,acciaio,10)
  }
  // L'asse è fisso. Il pedale eredita solo la rotazione, senza l'allargamento dei bracci.
  const c=Math.cos(gira), t=Math.sin(gira)
  o.muovi = v=>{
    const dy=v.y-y,dz=v.z-z
    v.y=y+c*dy-t*dz
    v.z=z+c*dz+t*dy
  }
  if(salita) o.scatola(.038,.0016,.005,C.gomma,gomma,0,.05515,.139,0,0,0,.00035)
  const cima=salita ? .05575 : .05625
  o.corpo([[z-.036,.018,.051,.0562],[z-.028,.026,y+.003,.05635],[z-.009,.026,y-.004,cima],[z,.021,y-.004,.0558]],C.plastica,0x444c57,{e:.26,lati:12})
  for(const i of [1,2,3]) {
    const alto=salita ? .05608+.000275*(i-1) : .05652
    o.scatola(.044,.0012,.003,C.gomma,gomma,0,alto-.0006,z-.009*i,0,0,0,.0002)
  }
  o.muovi=chiuso
}

// Il perno della pinza è longitudinale. Il braccio gli ruota attorno lungo l'asse z.
export function pernoSalita(o,s) {
  const x = .03*s
  o.tondo([x,.008,-.022],[x,.008,.013],.0043,C.metallo,acciaio,12)
  if(o.livello) return
  o.tondo([x,.008,-.0224],[x,.008,-.0205],.0063,C.gomma,grafite,16)
  brugola(o,x,.008,-.0237,.0049,-2)
}

// Ponticello alleggerito, con luce centrale e impronta in gomma sull'appoggio.
export function ponteSalita(o,b,piano,colore) {
  for(const s of [-1,1]) {
    const x=.017*s
    o.corpo([[-.146,.006,b-.001,b+.012,x],[-.139,.007,b-.002,piano-.006,x],
      [-.127,.006,b-.004,piano-.003,x*.9],[-.122,.005,b-.004,piano-.005,x*.8]],C.metallo,0x646e79,{e:.4,lati:12})
    o.scatola(.002,.021,.005,C.vernice,colore,s*.0228,b+.021,-.131,-.19,0,0,.0007)
  }
  o.scatola(.049,.005,.021,C.plastica,grafite,0,piano-.006,-.128,0,0,0,.0013)
  o.scatola(.046,.004,.018,C.gomma,gomma,0,piano-.002,-.128,0,0,0,.001)
  for(const s of [-1,1]) o.scatola(.038,.001,.002,C.plastica,0x535961,0,piano-.00032,-.128+s*.006,0,0,0,.0002)
}

export function apriBraccio(s,b) {
  const a=-s*.265,c=Math.cos(a),t=Math.sin(a)
  return v=>{
    const x=v.x-s*.03,y=v.y-(b+.008)
    v.x=s*.03+x*c-y*t
    v.y=b+.008+x*t+y*c
  }
}

export function levaSalita(o,b,fai) {
  const prima=o.muovi
  o.muovi = v=>{
    const y=v.y-b-.012,z=v.z+.2
    v.y=b+.012+y*Math.cos(.5)+z*Math.sin(.5)
    v.z=-.2+z*Math.cos(.5)-y*Math.sin(.5)
  }
  o.entro(0,b+.012,-.2,.5,0,0,fai)
  o.muovi=prima
}

// La leva si assottiglia sul retro, dove accoglie il bicchierino del bastone.
// Piede della leva e becco hanno quote differenti, con un labbro di presa inferiore.
export function levaSagomata(o,largo,c2,tipo) {
  const gara=tipo==='gara', bimbo=tipo==='bimbo'
  o.corpo([[-.022,.0215,-.004,.0045],[0,.0265*largo,-.0045,.0065],
    [.018,.025*largo,-.005,.0064],[.033,.0215*largo,-.004,.0059],
    [.043,.021*largo,-.0035,.0029],[.06,.023*largo,-.004,.0021],
    [.072,.023*largo,-.004,.003],[.079,.019*largo,-.003,.0048],
    [.082,.012,-.001,.0027]],C.vernice,c2,{e:.4,lati:16})
  o.corpo([[.049,.011,-.005,-.0035],[.064,.017*largo,-.007,-.003],
    [.076,.020*largo,-.006,-.002],[.08,.017*largo,-.004,0]],C.gomma,grafite,{e:.5,lati:10})
  // Esterno metallico, spalla interna e battuta incassata.
  const n=20
  function fascia(profilo,cosa,colore) {
    const P=[],N=[],I=[]
    for(const [j,[r,y,u,v]] of profilo.entries()) for(let k=0;k<n;k++){
      const a=k*Math.PI*2/n,c=Math.cos(a),s=Math.sin(a)
      P.push(c*r,y,.055+s*r);N.push(c*u,v,s*u)
      if(j) {
        const i=(j-1)*n+k,l=(j-1)*n+(k+1)%n
        I.push(i,i+n,l,l,i+n,l+n)
      }
    }
    o.aggiungi(P,N,I,cosa,colore)
  }
  const bordo=bimbo ? .0073 : .009
  fascia([[.014,.001,1,0],[.0138,.005,1,.25],[.0126,bordo,-.03,1],[.0104,bordo,-.33,1],[.0096,bordo-.001,-1,0]],
    gara ? C.metallo : C.plastica, gara ? 0x7d8893 : 0x454d56)
  fascia([[.0096,bordo-.001,-1,0],[.0084,.0051,-.77,.5],[.0053,.0033,-.24,1]],C.gomma,gomma)
  o.tondo([0,.002,.055],[0,.00334,.055],.00545,C.gomma,0x15191f,12)
  for(const k of [-1,0,1]) {
    const z=.018+k*.0075
    o.scatola((.029-k*.002)*largo,.0025,.0035,C.gomma,gomma,0,.0068,z,0,0,0,.00095)
  }
}

export function paraurti(o,b,colore) {
  const sede=[[-.294,.009,b+.013,b+.021],[-.29,.018,b+.017,b+.032],
    [-.276,.021,b+.031,.066],[-.264,.022,.061,.075],[-.258,.016,.067,.078]]
  o.corpo(sede,C.plastica,grafite,{e:.52,lati:16})
  for(const s of [-1,1]) {
    o.corpo([[-.293,.004,b+.015,b+.025,s*.006],[-.288,.007,b+.021,b+.037,s*.010],
      [-.276,.0075,.054,.068,s*.013],[-.264,.006,.064,.076,s*.014],
      [-.259,.003,.071,.077,s*.013]],C.gomma,colore,{e:.62,lati:12})
  }
  for(const k of [0,1,2]) o.scatola(.009,.0023,.0033,C.gomma,0x47505c,0,.057+k*.006,-.285+k*.006,-.78,0,0,.0008)
}

// Denti in presa sul binario, con un fianco ripido e uno di invito.
// Resta aperto soltanto il fondo già annegato nella slitta.
export function cremagliera(o,b) {
  const P=[],N=[],I=[]
  for(let k=0;k<9;k++) {
    const z=.262+k*.0034
    const profilo=[
      [z-.00155,b+.00645,0,.79,-.61],
      [z-.00036,b+.00795,0,.86,-.51],
      [z+.00083,b+.00795,0,.88,.48],
      [z+.00136,b+.00645,0,.49,.87],
    ]
    const i=P.length/3
    for(const s of [-1,1]) for(const [a,y,nx,ny,nz] of profilo) {
      P.push(.006*s,y,a)
      N.push(nx,ny,nz)
    }
    for(let j=0;j<3;j++) I.push(i+j,i+j+1,i+j+4,i+j+4,i+j+1,i+j+5)
    I.push(i,i+2,i+1,i,i+3,i+2,i+4,i+5,i+6,i+4,i+6,i+7)
  }
  o.aggiungi(P,N,I,C.metallo,0x444c57)
}
