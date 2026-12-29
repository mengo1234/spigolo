// node prove/varchi-skipass.mjs
// Con STAZIONI=1 costruisce anche quattro partenze intere, compresa la fusione.
import assert from 'node:assert/strict'
import * as T from 'three'
import { metti, NOMI } from '../src/qualita.js'
import { seduto, POSTI_CABINA } from '../src/veicoli.js'
import { allaPorta } from '../src/imbarco-npc.js'
import { finisciCassa, varchiOvovia, varchiSeggiovia } from '../src/varchi-skipass.js'
import { aperturaVarchi, cancelliNastro } from '../src/cancelli-nastro.js'

const V = T.Vector3, xc = -2.5, zc = 9.4, xo = -6.72, zo = 10.4
const vicino = (x,y) => { if (!(Math.abs(x-y)<.000005)) assert.fail(x+' invece di '+y) }
const base = new T.MeshBasicMaterial()
function banco() {
  const parti = [], numeri = [], piedi = []
  return {
    parti, numeri, piedi, triangoli:0, dentro:m=>m, suolo:(x,z)=>.03*x+.008*z,
    cartelli:q=>numeri.push(...q), piede:(...p)=>piedi.push(p),
    minuto(pezzi) {
      for (const [g,x=0,y=0,z=0,a=0,b=0,c=0] of pezzi) {
        const m = new T.Mesh(g,base)
        m.position.set(x,y,z); m.rotation.set(a,b,c); m.updateMatrixWorld()
        assert(g.attributes.position.array.every(Number.isFinite))
        assert(g.attributes.normal.array.every(Number.isFinite))
        this.triangoli += (g.index?.count ?? g.attributes.position.count)/3
        parti.push(m)
      }
    },
    prova(x,y,z,dx,dy,dz) {
      const dir = new V(dx,dy,dz), r = new T.Raycaster(new V(x,y,z).addScaledVector(dir,.52),dir.negate()), k = r.intersectObjects(parti,false)[0]
      return k ? .52-k.distance : null
    },
    sonda(x,y,z,dx,dy,dz) {
      const origine = new V(x,y,z), dir = new V(dx,dy,dz)
      const r = new T.Raycaster(origine.clone().addScaledVector(dir,.52),dir.negate())
      const hits = r.intersectObjects(parti,false)
      assert(hits.length,`Raggio a vuoto in ${x} ${y} ${z}`)
      return .52-hits[0].distance
    },
  }
}

function antenna(C,x,y,z,cabina) {
  // Centro del pannello incassato e cornice che gli gira attorno, più sporgente sui due lati.
  const h = cabina ? .816 : .57, s = cabina ? .11 : .16, e = cabina ? 1.08 : 1.28
  const b = cabina ? 1.11 : .74, r = cabina ? .026 : .0175
  for (const l of [-1,1]) {
    vicino(C.sonda(x,y+(cabina?1.0:.57),z+(cabina?.9:.42),l,0,0),r)
    let cornice = 0
    for (let d=s-.1;d<e+.1;d+=.004) { const q = C.prova(x,y+h,z+d,l,0,0); if (q!==null && Math.abs(q-r-.009)<.0005) cornice++ }
    assert(cornice>=2,'La cornice sporge di 9 mm sul pannello')
  }
  // Nessun tubo deve nascondere la fascia di conferma sul display.
  const a = cabina ? .10 : .38, v = cabina ? .133 : .073
  const co = Math.cos(a), si = Math.sin(a)
  const u = x+(cabina ? .124 : 0), t = cabina ? 1.404 : y+1.2, f = z+(cabina ? -.045 : .07)
  vicino(C.sonda(u-.02,t+co*v,f-si*v,0,si,co),.14)
  if (cabina) vicino(C.sonda(u,t-co*.104,f+si*.104,0,si,co),.1485)
}

function meccanismo(C,n) {
  const {appoggi,z,spalla} = C.battenti
  assert.equal(appoggi.length,n+1)
  assert.equal(C.piedi.length,n+1)
  for (let i=0;i<n;i++) {
    vicino((appoggi[i][0]+appoggi[i+1][0])*.5,xc+seduto(n,i)*1.03)
    assert.equal(C.numeri[i][0],i)
    vicino(C.numeri[i][1],appoggi[i][0])
  }
  const imp = {}, o = cancelliNastro(C.battenti,imp), g = o.geometry
  const punti = g.attributes.position, perAnta = punti.count/(2*n)
  assert(Number.isInteger(perAnta))
  assert(g.morphTargetsRelative && g.morphAttributes.normal.length===2)
  o.onBeforeRender()
  assert.deepEqual(o.morphTargetInfluences,[0,0])
  const mossa = new T.BufferAttribute(new Float32Array(4),4)
  const mosse = new T.BufferAttribute(new Float32Array(8),4)
  const fila = {visible:false,geometry:{attributes:{mossa}}}
  const fig = imp.vivi = {gente:[{count:2}],mosse,filaVicina:{o:fila}}
  const p = new V(), q = new V(), norm = new V(), scarto = new V()
  mosse.setY(0,z+2)
  let prec = 0
  for (let i=0;i<=200;i++) {
    const d = .51-i*.015
    mosse.setY(1,z+d)
    const k = aperturaVarchi(fig,z)
    if (d>=.5||d<=-2.46) vicino(k,0)
    if (d<=.215&&d>=-1.85) vicino(k,1)
    assert(Math.abs(k-prec)<.08)
    prec = k
    o.onBeforeRender()
    const [u,v] = o.morphTargetInfluences
    vicino((1+u)**2+v*v,1)
    // Estrazione della fila vicina e reinserimento nella maglia base.
    fila.visible = true; fig.gente[0].count = 1; mossa.setY(0,z+d)
    o.onBeforeShadow()
    vicino(o.morphTargetInfluences[0],u); vicino(o.morphTargetInfluences[1],v)
    fila.visible = false
    vicino(aperturaVarchi(fig,z),0)
    fig.gente[0].count = 2
    // Tutti i vertici in chiusura, piena apertura e 15 angoli intermedi.
    if (i%4 || k===1 && i!==20 || k===0 && i!==0) continue
    for (let j=0;j<punti.count;j++) {
      const a = Math.floor(j/perAnta), posto = a>>1, l = (a&1) ? -1 : 1
      const x = appoggi[posto+(a&1)][0]+l*spalla
      const centro = xc+seduto(n,posto)*1.03
      q.fromBufferAttribute(punti,j); o.getVertexPosition(j,p)
      vicino(p.y,q.y)
      vicino(Math.hypot(p.x-x,p.z-z),Math.hypot(q.x-x,q.z-z))
      assert((centro-p.x)*l>=-.000005,'Le ante si attraversano')
      if (k===1) {
        assert((centro-p.x)*l>.166,'Passaggio stretto')
        assert(p.z<=z+.017,'Apertura contro la fila')
      }
      norm.fromBufferAttribute(g.attributes.normal,j)
      norm.addScaledVector(scarto.fromBufferAttribute(g.morphAttributes.normal[0],j),u)
      norm.addScaledVector(scarto.fromBufferAttribute(g.morphAttributes.normal[1],j),v)
      vicino(norm.length(),1)
    }
  }
  // Anticipo di 20 cm e ritardo massimo di .66 × 1.5 s in figuranti.js.
  // Al passaggio dell'asse di ciascun passeggero l'apertura dev'essere piena.
  for (const ritardo of [0,.1,.16,.24,.42,.5,.55,.66]) for (const scarto of [-.2,.2]) {
    const t = (.5+scarto)/1.05+ritardo*1.5
    mosse.setY(1,z+.5-t*1.05)
    vicino(aperturaVarchi(fig,z),1)
  }
  return C.triangoli+g.index.count/3
}

for (const livello of NOMI) {
  metti(livello)
  const C = banco()
  varchiOvovia(C,xo,zo)
  for (let i=0;i<4;i++) antenna(C,xo+(i-1.5)*1.14,.17,zo,true)
  const costi = [C.triangoli]
  for (const n of [4,6,8]) {
    const A = banco()
    varchiSeggiovia(A,xc,zc,n)
    for (const [x,y] of A.battenti.appoggi) antenna(A,x,y,zc,false)
    finisciCassa(A,.9,0,zc+.4)
    costi.push(meccanismo(A,n))
  }
  const budget = livello==='alta'||livello==='ultra' ? [11600,17000,23800,30600] : [7300,9600,13300,17100]
  costi.forEach((v,i)=>assert(v>0&&v<=budget[i],livello+' '+v))
  console.log(livello,'triangoli accessi cabinovia, 4, 6, 8 posti',costi)
}
const passaggi = new Set()
for (let j=0;j<4;j++) for (let i=0;i<1100;i++) {
  const posto = POSTI_CABINA[[3,1,2,0][j]]
  const {x,z} = allaPorta(posto,j,true,i/60,.9)
  if (z<zo-.48 || z>zo+1.44) continue
  assert(x>xo-.57 && x<xo+1.71,'Passaggio nei ferri estesi')
  passaggi.add(j)
}
assert.deepEqual([...passaggi],[2,3])
if (process.env.STAZIONI) {
  const {stazione} = await import('../src/stazioni.js')
  const {atletiPronti} = await import('../src/atleta.js')
  await atletiPronti.catch(e=>{ if (!e.message.includes('BASE_URL')) throw e })
  globalThis.Worker = class { postMessage() {} }
  const ctx = new Proxy({measureText:()=>({width:200})},{get:(o,k)=>o[k]??(()=>{})})
  globalThis.document = {createElement:()=>({getContext:()=>ctx})}
  metti(process.env.LIVELLO??'ultra')
  for (const [nome,posti] of [['Enzian',8],['Rinneralm',6],['Malga Calice',4],['Racines-Giovo',8]]) {
    const cabina = nome==='Racines-Giovo', imp = {nome,posti,tipo:cabina?'cabinovia':'seggiovia'}
    const s = stazione(imp,'valle')
    let tri = 0, maglie = 0, ante = 0
    s.traverse(o=>{
      if (!o.isMesh) return
      tri += (o.geometry.index?.count??o.geometry.attributes.position.count)/3
      maglie++
      if (o.name==='Cancelletti del nastro') {
        ante++
        assert(o.parent.parent.isLOD)
        assert(o.parent.parent.levels[0].object===o.parent)
        o.onBeforeRender()
        assert.deepEqual(o.morphTargetInfluences,[0,0])
      }
    })
    assert.equal(ante,cabina?0:1)
    console.log(nome,tri,'triangoli',maglie,'maglie')
  }
}
