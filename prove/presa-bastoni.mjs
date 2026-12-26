// node prove/presa-bastoni.mjs — controllo nello spazio dello sciatore prima di colloca().
import { tu, posaIdeale } from './giocatore-nodo.mjs'
import { sequenze, azione } from './pose-bastoni.mjs'
import { Vector3, Line3 } from 'three'
import assert from 'node:assert/strict'
const { PRESE } = await import('../src/prese.js')
const { Anima } = await import('../src/anima.js')
const { POLSO } = await import('../src/mani-addosso.js')
const V = (...v) => new Vector3(...v)
const deg = 180 / Math.PI
const misura = !!process.env.MISURA
const verifica = (ok, messaggio) => { if (!misura) assert(ok, messaggio) }

// Distanza minima del palmo e di ciascun dito dalla tornitura del manico, in mm.
// La pelle è già deformata da tutte le ossa, il peso maggiore identifica il dito.
function presa(i) {
  const g = tu.guanti[i].vera, bastone = tu.bastoni[i]
  tu.gruppo.updateMatrixWorld(true)
  g.scheletro.update()
  const M = bastone.matrixWorld.clone().invert().multiply(g.maglia.matrixWorld)
  const {skinIndex:j, skinWeight:p, position} = g.maglia.geometry.attributes
  const d = Array(6).fill(Infinity), v = V()
  for (let k=0; k<position.count; k++) {
    g.maglia.getVertexPosition(k,v).applyMatrix4(M)
    if (Math.abs(v.y) > .055) continue
    let m = 0
    for (let w=1; w<4; w++) if (p.getComponent(k,w)>p.getComponent(k,m)) m=w
    const a = Math.ceil(j.getComponent(k,m)/3)
    if (a < 6) d[a] = Math.min(d[a],PRESE.bastone.forma(v.x,v.y,v.z)*1000)
  }
  console.log('Guanto', i, 'palmo e dita (mm)', d.map(x=>x.toFixed(2)).join(' '))
  verifica(d.every(x=>Math.abs(x)<1), 'contatto fuori tolleranza')
}

for (const lod of [1,0]) {
  tu.dita.dettaglio(lod)
  tu.applica(posaIdeale(0))
  presa(0)
  presa(1)
}
// Distanza continua dal segmento dell'asta ai due assi della gamba,
// poi controllo dei vertici pesati dei pantaloni nel punto più sfavorevole.
const asse = new Line3(), punto = V(), vicino = V()
function gamba(i) {
  asse.set(tu.bastoni[i].position,tu.punti.punte[i])
  const l = tu.atleta.gambe[i]
  let d = Infinity
  for (let j=0; j<=40; j++) {
    if (j<=20) punto.lerpVectors(l.anca,l.ginocchio,j/20)
    else punto.lerpVectors(l.ginocchio,l.caviglia,(j-20)/20)
    asse.closestPointToPoint(punto,true,vicino)
    d = Math.min(d,vicino.distanceTo(punto))
  }
  return d
}
function tuta(meno, intera=false) {
  tu.applica(meno.p)
  tu.gruppo.updateMatrixWorld(true)
  const m = tu.atleta.maglia, v = V()
  m.skeleton.update()
  asse.set(tu.bastoni[meno.i].position,tu.punti.punte[meno.i])
  let d = Infinity
  for (let n=0; n<m.geometry.attributes.position.count; n++) {
    m.getVertexPosition(n,v).applyMatrix4(m.matrixWorld)
    if (!intera && v.y>tu.atleta.gambe[meno.i].anca.y+.05) continue
    asse.closestPointToPoint(v,true,vicino)
    d = Math.min(d,vicino.distanceTo(v))
  }
  return d
}
for (const nome in sequenze) {
  let meno = {d:Infinity}
  const passi = azione(Anima, posaIdeale, nome, nome==='pattino' ? 120 : 60)
  const prima = {}, max = {}, tocca = [0,0]
  function nota(k,v) {
    assert(Number.isFinite(v), nome+' '+k)
    max[k] = Math.max(max[k] ?? -Infinity, v)
  }
  for (const p of passi) {
    tu.applica(p)
    for (let i=0; i<2; i++) {
      const A = tu.atleta, b = A.braccia[i], g = tu.guanti[i], l = i?'R':'L', mano = g.mano, asta = tu.bastoni[i]
      const v = b.polso.clone().sub(b.gomito), o = b.gomito.clone().sub(A.W[l+'_UpperArm'].p)
      const dir = k => { const [x,y,z] = p.braccia[k+(i?'D':'S')]; return V(x,y,-z).normalize() }
      // Misura diretta, anche al primo fotogramma dopo il cambio di azione.
      assert(v.distanceTo(dir('sotto').multiplyScalar(A.lun.av))<1e-6)
      assert(o.distanceTo(dir('sopra').multiplyScalar(A.lun.om))<1e-6)
      const polso = POLSO.clone().setX((i?1:-1)*POLSO.x).applyQuaternion(mano.quaternion).add(mano.position)
      assert(polso.distanceTo(b.polso)<1e-6)
      assert(asta.position.distanceTo(V().setFromMatrixPosition(tu.dita.dove(i,'bastone')))<1e-6)
      assert(asta.quaternion.angleTo(mano.quaternion)<1e-6)
      const d = gamba(i)
      if (d<meno.d) meno = {d,i,p}
      nota('polso', V(0,0,-1).applyQuaternion(mano.quaternion).angleTo(v)*deg)
      nota('sotto', -tu.punti.punte[i].y*1000)
      if (Math.max(p.spinge??0,p.punta?.[i]??0)>.74 && Math.abs(tu.punti.punte[i].y-.03)<.001) tocca[i]++
      for (const [k,q] of Object.entries({guanto:mano.quaternion, omero:A.W[l+'_UpperArm'].D, avambraccio:A.W[l+'_Forearm'].D})) {
        if (prima[k+i]) nota(k,q.angleTo(prima[k+i])*deg)
        prima[k+i] = q.clone()
      }
    }
  }
  console.log(nome, passi.length, Object.entries(max).map(([k,v])=>k+' '+v.toFixed(2)).join(', '),'appoggi',tocca)
  verifica(max.polso < 35.1 && max.sotto < -26, nome+' limiti del polso e della neve')
  const salto = {spinta:17, uovo:8, curve:25, pattino:20, salto:41, disteso:4}[nome]
  verifica(Math.max(max.guanto, max.omero, max.avambraccio) < salto, nome+' discontinuità')
  if (['pattino','spinta','curve'].includes(nome)) verifica(Math.max(...tocca)>=3, nome+' manca appoggio')
  if (nome==='uovo') {
    const v = tu.punti.punte[1].clone().sub(tu.bastoni[1].position)
    verifica(v.x>.13 && v.z>.90 && tu.guanti[1].mano.position.x>.054, 'pugni o puntali incrociati')
    presa(0)
    presa(1)
    const distanza = Math.min(...[39,43,48,51,60].map(j=>tuta({p:passi[j],i:1},true)))
    console.log('Giacca e pantaloni nella raccolta', Math.round(distanza*1000), 'mm')
    verifica(distanza>.018, 'asta contro la giacca')
  }
  const bordo = tuta(meno)
  console.log('Asse della gamba e tessuto',nome,Math.round(meno.d*1000),Math.round(bordo*1000),'mm')
  verifica(meno.d>.105 && bordo>.014, nome+' asta sulla gamba')
}
