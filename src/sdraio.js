// Telaio pieghevole di faggio. L'origine è sotto il bacino. La seduta
// tira sui due rulli e scende a 22 cm dove il copione posa la persona.
const ZF = .62, ZR = -.62, TESTA = -.72, PIEDI = .55
const alto = z => .038+(.929-.038)*(ZF-z)/(ZF-TESTA)
const basso = z => .038+(.326-.038)*(z-ZR)/(PIEDI-ZR)
const pernoZ = (alto(0)-basso(0))/(basso(1)-basso(0)-alto(1)+alto(0))

function telaio(C,M) {
  const chiaro = {...M.chiaro,neve:0}, miele = {...M.miele,neve:0}
  const acciaio = {...M.inox,neve:0}, presa = {...M.ferroA,neve:0}
  for (const l of [-1,1]) {
    const A = z=>[l*.291,alto(z),z], B = z=>[l*.325,basso(z),z]
    C.smussa(A(ZF),A(TESTA),.035,.047,chiaro,.006)
    C.smussa(B(ZR),B(PIEDI),.029,.041,chiaro,.005)
    // Il puntone si appoggia alla seconda delle tre tacche della cremagliera.
    const z = -.47, u = -.38
    C.smussa([l*.325,basso(z)+.041,z],[l*.325,alto(u),u],.027,.034,miele,.005)
    C.smussa([l*.325,basso(-.58)+.023,-.58],[l*.325,basso(-.34)+.023,-.34],.03,.013,M.zinco,.003)
    for (const d of [-.077,0,.077]) C.smussa([l*.325,basso(z+d)+.024,z+d-.023],[l*.325,basso(z+d)+.05,z+d-.016],.031,.012,acciaio,.002)
    // Quattro pattini con tutta la pianta sul tavolato. La parte superiore
    // supera 27 mm, così mobili.js li estrae insieme ai montanti.
    for (const [x,v] of [[.291,ZF],[.325,ZR]]) C.scatola(.048,.038,.076,presa,l*x,.019,v)
    for (const [h,v,asse] of [[alto(pernoZ),pernoZ,.27],[alto(u),u,.27],[basso(z)+.041,z,.31]]) {
      const P = x=>[l*x,h,v]
      C.tondo(P(asse),P(.344),.008,acciaio,8)
      C.tondo(P(.339),P(.344),.0155,M.zinco,10)
      C.in(1,()=>{
        C.tondo(P(.343),P(.35),.0105,acciaio,6)
        C.tondo(P(.349),P(.352),.0045,presa,6)
      })
    }
    for (const [y,v,spessore] of [[alto(TESTA),TESTA,.308],[basso(PIEDI),PIEDI,.339]]) {
      C.tondo([l*(spessore-.004),y,v],[l*(spessore+.005),y,v],.012,miele,9)
    }
  }
  for (const [y,z,x] of [[alto(TESTA),TESTA,.291],[basso(PIEDI),PIEDI,.325]])
    C.tondo([-x,y,z],[x,y,z],.021,chiaro,12)
  C.smussa([-.324,basso(-.55),-.55],[.324,basso(-.55),-.55],.032,.034,chiaro,.004)
  C.smussa([-.29,alto(.517),.517],[.29,alto(.517),.517],.031,.032,miele,.004)
}

// Sezione a riposo del telo caricato. I due orli avvolgono il legno.
// All'esterno la tela rimane un po' più alta del centro dell'amaca.
const punti = [
  [.307,.538,0],[.302,.553,0],[.319,.574,0],[.340,.570,0],[.351,.55,0],
  [.296,.432,.018],[.254,.306,.029],[.231,.169,.037],[.22,.024,.044],
  [.235,-.086,.041],[.288,-.184,.037],[.373,-.276,.03],[.483,-.374,.026],
  [.617,-.476,.023],[.768,-.584,.016],[.903,-.691,.004],
  [.948,-.705,0],[.952,-.723,0],[.938,-.743,0],[.916,-.741,0],[.904,-.724,0],
]
function telo(C,M,m,seme) {
  const tinte = [m,M.tela2].map(q=>({...q,base:M.B.tessuto,mosso:.012,neve:0}))
  const orlo = {...tinte[0],c:tinte[0].c.clone().multiplyScalar(.69)}
  const filo = {...tinte[1],c:tinte[1].c.clone().multiplyScalar(.82)}
  const P = (i,x,h=0)=>{
    const [y,z,e] = punti[i], [a,b] = punti[Math.max(0,i-1)], [c,d] = punti[Math.min(punti.length-1,i+1)]
    const n = Math.hypot(c-a,d-b), u=x/.265
    const piega = e*(u*u+.08*Math.sin(u*19+.65*i+seme)*Math.abs(u))
    return [x,y+piega-(d-b)*h/n,z+(c-a)*h/n]
  }
  let v = 0
  for (let i=0;i<punti.length-1;i++) {
    const [y,z] = punti[i], [a,b] = punti[i+1], w = v+Math.hypot(y-a,z-b)
    const n = 12
    for (let j=0;j<n;j++) {
      const x = .53*(j/n-.5), u = .53*((j+1)/n-.5)
      const colore = tinte[Math.floor(j/3)%2]
      const uv = [[x,v],[u,v],[u,w],[x,w]]
      C.quad(colore,P(i,x),P(i,u),P(i+1,u),P(i+1,x),uv)
      C.quad(colore,P(i,x,-.003),P(i+1,x,-.003),P(i+1,u,-.003),P(i,u,-.003),[uv[0],uv[3],uv[2],uv[1]])
    }
    for (const l of [-1,1]) {
      const x=l*.265, u=l*.253
      const q = [P(i,x),P(i+1,x),P(i+1,x,-.003),P(i,x,-.003)]
      C.quad(orlo,...(l===1?q:q.reverse()))
      const bordo = [P(i,u,.002),P(i,x,.002),P(i+1,x,.002),P(i+1,u,.002)]
      C.quad(orlo,...(l===1?bordo:bordo.reverse()))
      C.in(1,()=>{
        if (w-v<.05) return
        const a = P(i,l*.258,.003), b = P(i+1,l*.258,.003)
        const T = (r,s)=>[a[0]+s*.00085,a[1]+r*(b[1]-a[1]),a[2]+r*(b[2]-a[2])]
        const n = Math.ceil((w-v)/.021)
        for (let j=0;j<n;j++) {
          const f=(j+.12)/n, g=(j+.78)/n
          C.quad(filo,T(f,-1),T(f,1),T(g,1),T(g,-1))
        }
      })
    }
    v = w
  }
}

export function sdraio(C,M,x,z,giro,m) {
  C.entro(x,0,z,giro,()=>{
    C.mobile('sdraio')
    telaio(C,M)
    telo(C,M,m,3*x+z)
  })
}
