// Portafucile e baule della montagna. Un solo stampo per tipo, il coperchio
// ha il perno sul lato a monte. Le armi sono quelle effettivamente indossate.
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { tavola } from './scorza.js'
import { fondi, metti, scatola, tinto, tubo } from './oggetti.js'

const ferro = 0x344452, acciaio = 0x9caab1, oro = 0xffc138, buio = 0x17232b
const smusso = (w,h,d,col,p,r) => tinto(metti(new RoundedBoxGeometry(w,h,d,1,r),p),col)
const assi = [0x966041,0xaa7450,0x915836,0xa66b3e,0x885230]
const vite = (x,y,z) => tubo([x,y,z],[x,y,z+.009],.012,acciaio,6)
let parete, baule

function muro() {
  const parti = [smusso(1.48,.78,.085,ferro,[0,0,.038],.028)]
  for(let i=0;i<5;i++) parti.push(tavola(1.39,.132,.029,assi[i],[0,(i-2)*.137,.092],31+i,false))
  for(const s of [-1,1]) {
    parti.push(scatola(.054,.76,.045,buio,[s*.68,0,.114]))
    for(const y of [-.3,.3]) parti.push(vite(s*.68,y,.136))
    // Ganci con manicotto e fine corsa.
    const x = s*.34
    parti.push(scatola(.049,.18,.025,ferro,[x,-.075,.122]),vite(x,-.027,.135),
      tubo([x,-.134,.129],[x,-.134,.355],.016,acciaio,8),
      tubo([x,-.134,.35],[x,-.043,.35],.017,oro,8))
    parti.push(scatola(.096,.028,.021,oro,[s*.55,.29,.12]))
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

export function costruisciScorta(muroFisso) {
  const g = new T.Group()
  g.add((muroFisso ? (parete ??= muro()) : (baule ??= cassa())).clone())
  g.name = muroFisso ? 'Armeria a muro' : 'Cassa sorpresa'
  return g
}

const APPOGGI = {
  biathlon:[-.17955,-.10513], neve:[.06362,-.0392],
  doppietta:[-.08762,-.13295], caccia:[-.23107,-.08171],
}

/** I figli condividono geometria e materiali col modello di Armi. Il gruppo
 * originale resta libero per la schiena e le mani del giocatore. */
export function esposizione(originale,id) {
  const v = new T.Group(), g = new T.Group()
  for (const o of originale.children) if (o.isMesh) g.add(o.clone(false))
  const box = new T.Box3().setFromObject(g)
  g.position.copy(box.getCenter(new T.Vector3())).negate()
  v.add(g); v.rotation.y = -Math.PI / 2
  // Incidenza e quota ricavate dalle due sezioni della mesh in x=±34 cm.
  // Evitiamo di rileggere decine di migliaia di triangoli sul telefono.
  if (id) {
    const [a,y] = APPOGGI[id] ?? [0,0]
    v.rotation.order='ZYX'; v.rotation.z=a
    v.userData.quota=y
  }
  return v
}

// Targhetta in scena, leggibile anche prima di entrare nel raggio del tasto.
const targhe = new Map()
export function cartellino(nome, costo) {
  const chiave = nome + costo
  if (!targhe.has(chiave)) {
    const tela = document.createElement('canvas'); tela.width = 768; tela.height = 144
    const c = tela.getContext('2d')
    c.fillStyle = '#152539'; c.beginPath(); c.roundRect(2,2,764,140,35); c.fill()
    c.strokeStyle = '#e8b44e'; c.lineWidth = 6; c.stroke()
    c.textAlign = 'center'; c.textBaseline = 'middle'
    c.fillStyle = '#fff'; c.font = 'bold 55px system-ui'; c.fillText(nome,297,69,538)
    c.fillStyle = '#ffc031'; c.beginPath(); c.arc(603,72,24,0,Math.PI*2); c.fill()
    c.fillStyle = '#fff0b0'; c.font = 'bold 70px system-ui'; c.fillText(costo,686,71)
    const t = new T.CanvasTexture(tela); t.colorSpace = T.SRGBColorSpace
    targhe.set(chiave,new T.SpriteMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false}))
  }
  return new T.Sprite(targhe.get(chiave))
}
