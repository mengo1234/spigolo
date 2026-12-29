// Variante della pistola originale per chi pattuglia. La luce di servizio è
// una sola maglia condivisa, senza sorgenti luminose né ombre aggiuntive.
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { Banco, tinto } from './attrezzi.js'

const luci = [], vernici = new WeakMap(), dotazioni = new WeakMap()
function lampada(militare) {
  const B = new Banco(), m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .37, metalness: .48 })
  const guscio = militare ? 0x606348 : 0x354459, bordo = militare ? 0xcaba8c : 0xc84141
  const nero = 0x161b22, acciaio = 0x949eaa, metti = (g, c, ...p) => B.metti(tinto(g, c), m, ...p)
  // Il dorso entra di poco nel rilievo inferiore del fusto. Ai due lati
  // il morsetto è più largo e copre la giunzione del guscio.
  metti(new RoundedBoxGeometry(.029,.024,.047,1,.005),guscio,0,.014,-.091)
  metti(new RoundedBoxGeometry(.034,.009,.039,1,.002),nero,0,.0255,-.091)
  for(const s of [-1,1]) {
    metti(new T.CylinderGeometry(.0031,.0036,.003,8),acciaio,.017*s,.025,-.087,0,0,-s*Math.PI/2)
    metti(new T.BoxGeometry(.0006,.001,.004),nero,.0184*s,.025,-.087,.52)
    for (let i=0;i<3;i++) metti(new T.BoxGeometry(.0015,.008,.0018),nero,.0145*s,.014,-.078-.004*i,.2)
    metti(new T.BoxGeometry(.0014,.004,.012),bordo,.0144*s,.014,-.101)
  }
  // Ghiera con due spallamenti e riflettore incassato. La lente resta spenta.
  const ghiera = (z,h,a,b,c,aperta=true) => metti(new T.CylinderGeometry(a,b,h,16,1,aperta),c,0,.0135,z,-Math.PI/2)
  ghiera(-.117,.012,.0146,.013,nero,false)
  ghiera(-.119,.002,.0148,.0147,bordo)
  ghiera(-.125,.004,.015,.0145,guscio)
  ghiera(-.1275,.001,.014,.015,acciaio)
  ghiera(-.128,.0006,.012,.014,nero)
  const specchio = new T.CylinderGeometry(.012,.008,.004,16,1,true)
  const I=specchio.index.array
  for(let i=0;i<I.length;i+=3) [I[i],I[i+2]]=[I[i+2],I[i]]
  specchio.computeVertexNormals()
  metti(specchio,0xb7c9d2,0,.0135,-.1263,-Math.PI/2)
  ghiera(-.124,.001,.008,.008,0x354860,false)
  ghiera(-.1247,.0007,.003,.003,0xa9d0dc,false)
  const o=B.monta(new T.Group()).children[0].removeFromParent()
  o.castShadow=false; o.userData.condivisa=true; o.name='luce-servizio'
  return o
}

// Riusa usura dei bordi, occlusione e rilievi del gioco. Non si tinge il
// materiale condiviso con il giocatore, né si moltiplicano le varianti al riuso.
function vernice(m, nome, militare) {
  let colori=vernici.get(m)
  if (!colori) { colori=[]; vernici.set(m,colori) }
  if (!colori[+militare]) {
    const v=m.clone()
    v.onBeforeCompile=m.onBeforeCompile; v.customProgramCacheKey=m.customProgramCacheKey
    v.color.setHex(nome==='brunito' ? (militare ? 0x656552 : 0x637084) : (militare ? 0x4c513b : 0x252f41))
    colori[+militare]=v
  }
  return colori[+militare]
}

export function vestePistola(arma, militare, fiamma) {
  let d=dotazioni.get(arma)
  if (!d) {
    d={ materiali:[], militare, fiamma }
    dotazioni.set(arma,d)
    arma.userData.pronto.then(()=>{
      arma.traverse(o=>{ if(o.name==='brunito'||o.name==='polimero') d.materiali.push([o,o.material]) }) // anche il carrello, che ora è un pezzo a parte
      const lod=new T.LOD()
      d.luce=(luci[+d.militare] ??= lampada(d.militare)).clone()
      lod.addLevel(d.luce,0); lod.addLevel(new T.Group(),9,.1)
      arma.add(lod)
      vestePistola(arma,d.militare,d.fiamma)
    },()=>{}) // modello() segnala già l'eventuale errore di rete
  }
  d.militare=militare; d.fiamma=fiamma
  if(!d.luce) return
  d.luce.copy(luci[+militare] ??= lampada(militare))
  for(const [o,m] of d.materiali) o.material=vernice(m,o.name,militare)
  if(fiamma && arma.userData.bocca) fiamma.position.copy(arma.userData.bocca)
}
