// La fila dei cancelletti forma una sola maglia. Ogni anta ha il suo
// perno e gira rigidamente. L'istante lo dà la fila che arriva al nastro.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { gomiti } from './veicoli.js'
import { qualita } from './qualita.js'

const S = (a,b,x) => {
  const t = Math.max(0,Math.min(1,(x-a)/(b-a)))
  return t*t*(3-2*t)
}

// La prima fila si ferma mezzo metro prima del varco. Il passaggio
// resta libero anche per l'ultimo della fila, che può partire 1 s dopo.
// Quando il sarto estrae la fila vicina, questa esce dalla maglia base.
const passo = d => S(.5,.215,d)*(1-S(-1.85,-2.46,d))
export function aperturaVarchi(fig,z) {
  const gruppo = fig?.gente?.[0], tu = fig?.imp?.tuoZ
  // Per chi gioca si aprono prima: le punte degli sci stanno un metro avanti.
  let k = tu === undefined ? 0 : S(1.75,1.2,tu-z)*(1-S(-1.5,-2.2,tu-z))
  if (!gruppo || !fig.mosse) return k
  for (let i=0;i<gruppo.count;i++) k = Math.max(k,passo(fig.mosse.getY(i)-z))
  const vicina = fig.filaVicina?.o
  if (vicina?.visible) k = Math.max(k,passo(vicina.geometry.attributes.mossa.getY(0)-z))
  return k
}

const colora = (g,tinta) => {
  g.deleteAttribute('uv')
  const dati = new Float32Array(g.attributes.position.count*3), c = new THREE.Color(tinta)
  for (let i=0;i<dati.length;i+=3) c.toArray(dati,i)
  return g.setAttribute('color',new THREE.BufferAttribute(dati,3))
}

// Due soli coefficienti per l'intera fila, cos(a)-1 e sin(a). La stessa
// rotazione sulle normali mantiene il riflesso allineato al ferro.
function rotazione(g,nome,x,z,lato) {
  const a = g.attributes[nome], cos = new Float32Array(a.count*3), sin = new Float32Array(a.count*3)
  for (let i=0;i<a.count;i++) {
    const u = a.getX(i)-x, v = a.getZ(i)-z
    cos[i*3] = u
    cos[i*3+2] = v
    sin[i*3] = lato*v
    sin[i*3+2] = -lato*u
  }
  g.morphAttributes[nome] = [new THREE.BufferAttribute(cos,3),new THREE.BufferAttribute(sin,3)]
}
export function cancelliNastro({appoggi,z,spalla}, imp) {
  const p = appoggi[1][0]-appoggi[0][0], dx = p/2-spalla-.026
  const l = Math.hypot(dx,.05), a = Math.atan2(.05,dx), quanti = appoggi.length-1
  const fine = qualita.nome==='ultra'||qualita.nome==='alta'
  const tubo = gomiti([[0,.92,0],[l,.92,0],[l,.40,0],[0,.40,0]],.016,.098,fine?8:6)
  const parti = [
    colora(tubo,0xc6cdd1),
    colora(new THREE.CylinderGeometry(.026,.026,.334,fine?12:8).translate(l,.66,0),0xc72219),
  ]
  if (fine) for (const finecorsa of [.491,.829]) {
    const g = new THREE.CylinderGeometry(.024,.024,.014,8).translate(l,finecorsa,0)
    parti.push(colora(g,0x2a3036))
  }
  const modello = mergeGeometries(parti), ante = []
  for (let i=0;i<quanti;i++) for (const lato of [1,-1]) {
    const [u,y] = appoggi[lato===1?i:i+1], x = u+spalla*lato
    const g = modello.clone().rotateY(lato===1?a:Math.PI-a).translate(x,y,z)
    rotazione(g,'position',x,z,lato)
    rotazione(g,'normal',0,0,lato)
    ante.push(g)
  }
  const forma = mergeGeometries(ante)
  forma.morphTargetsRelative = true
  const m = new THREE.Mesh(forma,new THREE.MeshStandardMaterial({vertexColors:true,metalness:.34,roughness:.48}))
  m.name = 'Cancelletti del nastro'
  m.receiveShadow = m.castShadow = true
  m.onBeforeShadow = m.onBeforeRender = () => {
    const angolo = (Math.PI*.5-a)*aperturaVarchi(imp.vivi,z)
    m.morphTargetInfluences[0] = Math.cos(angolo)-1
    m.morphTargetInfluences[1] = Math.sin(angolo)
  }
  return m
}
