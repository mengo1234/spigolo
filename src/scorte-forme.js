// Portafucile e baule della montagna. Un solo stampo per tipo, il coperchio
// ha il perno sul lato a monte. Le armi sono quelle effettivamente indossate.
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { tavola } from './scorza.js'
import { fondi, metti, scatola, tinto, tubo } from './oggetti.js'

const pi2 = Math.PI/2, ferro = 0x344452, acciaio = 0x9caab1, oro = 0xffc138, buio = 0x17232b
const smusso = (w,h,d,col,p,r) => tinto(metti(new RoundedBoxGeometry(w,h,d,1,r),p),col)
const assi = [0x966041,0xaa7450,0x915836,0xa66b3e,0x885230]
const vite = (x,y,z) => tubo([x,y,z],[x,y,z+.009],.012,acciaio,6)
let baule
const pareti = new Map()
// Dove stanno i due ganci e a che altezza li tocca l'arma: le lunghe poggiano
// a ±34 cm, le corte su ganci fatti per la loro sagoma.
const LUNGHE = [[-.34,-.118],[.34,-.118]]
const GANCI = { pistola:[[.07,.023],[-.06,-.070]], mitraglietta:[[.12,.042],[-.155,-.056]] }
export const ganci = (id) => GANCI[id] ?? LUNGHE

function muro(id) {
  const mensola = id === 'mensola'
  const parti = [smusso(1.48,.78,.085,ferro,[0,0,.038],.028)]
  for(let i=0;i<5;i++) parti.push(tavola(1.39,.132,.029,assi[i],[0,(i-2)*.137,.092],31+i,false))
  for(const s of [-1,1]) {
    parti.push(scatola(.054,.76,.045,buio,[s*.68,0,.114]))
    for(const y of [-.3,.3]) parti.push(vite(s*.68,y,.136))
    parti.push(scatola(.096,.028,.021,oro,[s*.55,.29,.12]))
  }
  // Ganci con manicotto e fine corsa.
  if (!mensola) for(const [x,h] of ganci(id)) {
    const y=h-.016
    parti.push(scatola(.049,.18,.025,ferro,[x,y+.059,.122]),vite(x,y+.107,.135),
      tubo([x,y,.129],[x,y,.355],.016,acciaio,8),
      tubo([x,y,.35],[x,y+(GANCI[id] ? .035 : .091),.35],.017,oro,8))
  } else {
    // Un'asse con l'orlo davanti e due mensoline: le granate stanno in piedi.
    parti.push(tavola(1.3,.25,.028,assi[1],[0,0,0],47,false).rotateX(-pi2).translate(0,-.174,.235),
      scatola(1.3,.045,.016,ferro,[0,-.152,.366]))
    for(const s of [-1,1]) parti.push(scatola(.03,.16,.028,ferro,[s*.5,-.262,.127]),
      scatola(.03,.028,.2,ferro,[s*.5,-.202,.222]))
  }
  parti.push(smusso(1.56,.055,.34,ferro,[0,.406,.135],.018),
    smusso(1.58,.055,.35,0xeaf5ff,[0,.453,.135],.023))
  return fondi(parti)
}

function cassa() {
  const g = new T.Group()
  // Assi a incastro, suole e fasce rivettate. All'apertura si vede il vano.
  const parti = [scatola(.96,.075,.56,buio,[0,.106,0])]
  for(const s of [-1,1]) {
    parti.push(scatola(.115,.12,.58,ferro,[s*.335,.04,0]))
    for(let i=0;i<3;i++) {
      parti.push(tavola(1,.123,.039,assi[i],[0,.184+i*.128,s*.267],8+i+4*s,false))
      parti.push(tavola(.495,.123,.039,assi[4-i],[0,0,0],17+i+s,false).rotateY(Math.PI/2).translate(s*.478,.184+i*.128,0))
    }
    parti.push(scatola(.025,.088,.255,ferro,[s*.51,.32,0]),
      tubo([s*.552,.32,-.115],[s*.552,.32,.115],.018,acciaio,8))
    for (const l of [-1,1]) {
      parti.push(scatola(.043,.417,.047,ferro,[l*.491,.301,s*.273]),
        scatola(.082,.417,.025,ferro,[l*.328,.301,s*.292]),
        scatola(.055,.042,.032,oro,[l*.328,.49,s*.314]),
        tubo([s*.507,.32,l*.1],[s*.552,.32,l*.1],.016,acciaio,6))
    }
    for (const h of [.147,.283,.417]) parti.push(vite(s*.328,h,.303),vite(s*.49,h,.295))
    for (const l of [-1,1]) {
      const x=s*.328
      parti.push(smusso(.073,.073,.028,buio,[x,.467,l*.319],.008),
        smusso(.05,.056,.028,oro,[x,.48,l*.335],.008),
        tubo([x-.03,.46,l*.351],[x+.03,.46,l*.351],.007,acciaio,9))
    }
  }
  // Il segno in rilievo si legge anche senza una texture.
  parti.push(smusso(.29,.295,.035,buio,[0,.31,.296],.018))
  const curva = new T.CatmullRomCurve3([[-.073,.361],[0,.417],[.068,.364],[.052,.323],[0,.267]].map(([x,y])=>new T.Vector3(x,y,.32)))
  parti.push(tinto(new T.TubeGeometry(curva,14,.019,7,false),oro),
    tubo([0,.214,.312],[0,.214,.336],.021,oro,9))
  const sopra = [smusso(1.04,.119,.62,0x334a60,[0,.059,.29],.036),
    smusso(1.028,.05,.611,0xe5f2ff,[0,.126,.29],.024)]
  for(const s of [-1,1]) sopra.push(scatola(.089,.146,.638,ferro,[s*.328,.071,.29]),
    scatola(.058,.106,.022,oro,[s*.328,.018,.615]),
    tubo([s*.328-.066,0,0],[s*.328+.066,0,0],.025,acciaio,9))
  // L'imbottitura è visibile all'apertura. La ferramenta resta sul perno.
  sopra.push(smusso(.866,.028,.446,0x243133,[0,-.013,.29],.012))
  for(let i=0;i<18;i++) sopra.push(smusso(.037,.022,.408,i%2?0x374343:0x303c3c,[(i-8.5)*.046,-.032,.29],.011))
  for(const s of [-1,1]) {
    sopra.push(tubo([s*.328-.079,0,0],[s*.328+.079,0,0],.014,oro,10))
    for(const z of [.11,.47]) sopra.push(smusso(.093,.066,.028,acciaio,[s*.328,-.029,z],.007))
  }
  const coperchio = fondi(sopra)
  coperchio.name = 'coperchio'; coperchio.position.set(0,.514,-.29)
  const simbolo=parti.slice(-3).map(p=>p.clone())
  g.add(fondi(parti),coperchio)
  const lod=new T.LOD()
  lod.addLevel(g,0)
  const lontano=[scatola(1,.51,.56,assi[1],[0,.265,0]),
    scatola(1.04,.12,.62,ferro,[0,.56,0]),scatola(1.03,.046,.62,0xe5f2ff,[0,.638,0])]
  for(const s of [-1,1]) lontano.push(scatola(.083,.61,.64,ferro,[s*.328,.32,0]),
    scatola(.068,.095,.044,oro,[s*.328,.503,.324]))
  lontano.push(...simbolo)
  lod.addLevel(fondi(lontano),16,.12)
  return lod
}

/** `muroFisso`: l'arma che ci va, 'mensola' per le granate, niente per la cassa. */
export function costruisciScorta(muroFisso) {
  const g = new T.Group(), k = muroFisso === 'mensola' || GANCI[muroFisso] ? muroFisso : 'lunghe'
  if (muroFisso && !pareti.has(k)) pareti.set(k,muro(k))
  g.add((muroFisso ? pareti.get(k) : (baule ??= cassa())).clone())
  g.name = muroFisso ? 'Armeria a muro' : 'Cassa sorpresa'
  return g
}

/** Un pezzo del modello, coi suoi pezzi mobili fermi al loro posto. */
function copia(originale) {
  const g = new T.Group()
  for (const o of originale.children) if (o.name !== 'munizione' && (o.isMesh || originale.userData?.pezzi?.[o.name] === o)) {
    const c = o.clone(true); c.visible = true; g.add(c)
  }
  return g
}
/** Il profilo di sotto dell'arma attorno a un gancio, un punto ogni due millimetri. */
function sotto(g,x0) {
  const N=41, passo=.002, da=x0-.04, P=new Float32Array(N).fill(9), a=new T.Vector3(), b=new T.Vector3()
  g.updateWorldMatrix(true,true)
  g.traverse(o=>{
    if (!o.isMesh) return
    const p=o.geometry.attributes.position, I=o.geometry.index, n=I?.count ?? p.count
    for(let i=0;i<n;i++) {
      a.fromBufferAttribute(p,I ? I.getX(i) : i).applyMatrix4(o.matrixWorld)
      const j=i%3===2 ? i-2 : i+1
      b.fromBufferAttribute(p,I ? I.getX(j) : j).applyMatrix4(o.matrixWorld)
      const l=Math.min(a.x,b.x), r=Math.max(a.x,b.x)
      if (r<da || l>da+(N-1)*passo || r===l) continue
      for(let k=Math.max(0,Math.ceil((l-da)/passo));k<=Math.min(N-1,Math.floor((r-da)/passo));k++)
        P[k]=Math.min(P[k],a.y+(b.y-a.y)*(da+k*passo-a.x)/(b.x-a.x))
    }
  })
  return Array.from(P,(y,k)=>[da+k*passo,y]).filter(q=>q[1]<9)
}
const appoggi = new WeakMap()
/** Quanto si inclina e quanto si alza perché tocchi tutti e due i ganci. Si
 * misura una volta per modello: se il modello cambia, il conto lo segue. */
function appoggio(originale,v,id) {
  if (appoggi.has(originale)) return appoggi.get(originale)
  const G=ganci(id), S=G.map(([x])=>sotto(v,x)), quota=(L,a,x)=>{
    let y=9
    for(let k=1;k<L.length;k++) {
      const [[p,q],[r,s]]=[L[k-1],L[k]], c=Math.cos(a), n=Math.sin(a), X=p*c-q*n, Z=r*c-s*n
      if ((X-x)*(Z-x)>0 || X===Z) continue
      const A=p*n+q*c, B=r*n+s*c
      y=Math.min(y,A+(B-A)*(x-X)/(Z-X))
    }
    return y
  }
  let a=0
  if (!GANCI[id]) for(let k=0;k<12;k++) {
    const d=(quota(S[1],a,G[1][0])-quota(S[0],a,G[0][0]))/(G[1][0]-G[0][0])
    if (!Number.isFinite(d) || Math.abs(d)>1) break
    a-=d
  }
  const e=[a,Math.max(...G.map(([x,h],i)=>h-quota(S[i],a,x)).filter(y=>y>-1))]
  if (!Number.isFinite(e[1])) e[1]=0
  appoggi.set(originale,e)
  return e
}

/** I figli condividono geometria e materiali col modello di Armi. Il gruppo
 * originale resta libero per la schiena e le mani del giocatore. */
export function esposizione(originale,id) {
  const v = new T.Group(), g = copia(originale)
  const box = new T.Box3().setFromObject(g)
  g.position.copy(box.getCenter(new T.Vector3())).negate()
  v.add(g); v.rotation.y = -Math.PI / 2
  if (id) {
    const [a,y] = appoggio(originale,v,id)
    v.rotation.order='ZYX'; v.rotation.z=a
    v.userData.quota=y
  }
  return v
}

/** Le granate in vendita, in piedi sulla mensola: quante ce ne stanno, al massimo cinque. */
export function fila(originale) {
  const v = new T.Group(), prima = copia(originale), box = new T.Box3().setFromObject(prima)
  const c = box.getCenter(new T.Vector3()), d = box.getSize(new T.Vector3()), n = Math.max(2,Math.min(5,Math.floor(1.2/(d.x+.09))))
  for(let i=0;i<n;i++) {
    const g = i ? copia(originale) : prima, posto = new T.Group()
    g.position.set(-c.x,-box.min.y,-c.z); posto.add(g)
    posto.position.set((i-(n-1)/2)*Math.min(.26,1.2/n),-.16,0); posto.rotation.y=(i*1.7%1-.5)*.5
    v.add(posto)
  }
  return v
}

// Targhetta in scena, leggibile anche prima di entrare nel raggio del tasto.
const targhe = new Map()
export function cartellino(nome, costo, sotto = '') {
  const chiave = nome + costo + sotto
  if (!targhe.has(chiave)) {
    const tela = document.createElement('canvas'); tela.width = 768; tela.height = 144
    const c = tela.getContext('2d')
    c.fillStyle = '#152539'; c.beginPath(); c.roundRect(2,2,764,140,35); c.fill()
    c.strokeStyle = '#e8b44e'; c.lineWidth = 6; c.stroke()
    c.textAlign = 'center'; c.textBaseline = 'middle'
    c.fillStyle = '#fff'; c.font = 'bold 55px system-ui'; c.fillText(nome,297,sotto?52:69,538)
    if (sotto) { c.fillStyle = '#b9cbe0'; c.font = '600 40px system-ui'; c.fillText(sotto,297,107,538) }
    c.fillStyle = '#ffc031'; c.beginPath(); c.arc(603,72,24,0,Math.PI*2); c.fill()
    c.fillStyle = '#fff0b0'; c.font = 'bold 70px system-ui'; c.fillText(costo,686,71)
    const t = new T.CanvasTexture(tela); t.colorSpace = T.SRGBColorSpace
    targhe.set(chiave,new T.SpriteMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false}))
  }
  return new T.Sprite(targhe.get(chiave))
}
