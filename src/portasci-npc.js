// Le quattro coppie della cabinovia. In marcia ogni coppia viaggia sulla sua
// anta. In stazione, la stessa maglia passa dal pettine alla spalla.
import { BufferGeometry, InstancedMesh, Matrix4, Quaternion, Vector3 } from 'three'
import { materialeGente, officina } from './folla.js'
import { PresaPaio } from './presa-portasci.js'
import { antaAperta } from './veicoli.js'

const fuori = new Vector3(), su = new Vector3()
const spalla = officina.euler(.22, -.04, 0)
const m = new Matrix4(), a = new Matrix4(), attacco = new Matrix4()
const da = new Vector3(), aMano = new Vector3(), delta = new Vector3()
const q = new Quaternion(), dest = new Quaternion(), scala = new Vector3(), finale = new Vector3()

// I denti sono a 14,5 cm uno dall'altro. Due vani liberi su ciascuna anta.
// I primi due posti servono la stessa anta, gli altri due l'opposta.
// In uscita si libera prima il vano più vicino al passaggio.
export const VANI = [-.3775, .3775, -.2325, .2325]

function coppia(g, i, gruppo) {
  // La maglia dell'operaio ha gli sci in coda, separati dal corpo. Copiamo una
  // volta sola solo quei vertici, conservando l'atlante, i fianchi e gli attacchi.
  const da = g.userData.zone.findIndex(z => z >> 6 === officina.PARTE.sci)
  const sci = new BufferGeometry()
  for (const [nome, v] of Object.entries(g.attributes)) {
    const d = new v.constructor(v.array.slice(da * v.itemSize), v.itemSize, v.normalized)
    sci.setAttribute(nome, d)
  }
  sci.setIndex(Array.from(g.index.array.filter(n => n >= da), n => n - da))
  sci.applyQuaternion(spalla.clone().invert())
  sci.computeBoundingBox()
  const centro = sci.boundingBox.getCenter(new Vector3())
  const altezza = centro.z - sci.boundingBox.min.z
  sci.translate(-centro.x, -centro.y, -centro.z)
  const z = VANI[i]
  const su = new Matrix4().makeRotationZ(-.09).setPosition(1.055, -3.4, z)
    .multiply(new Matrix4().makeRotationX(-Math.PI / 2)).multiply(new Matrix4().makeTranslation(0, 0, altezza))
  const o = new InstancedMesh(sci, materialeGente, 26) // 24 veicoli e due file in stazione
  o.userData.inAria = true
  o.frustumCulled = false
  o.receiveShadow = true
  o.count = 0
  o.visible = false
  gruppo.add(o)
  return { o, presa: new PresaPaio(g), anta: z > 0 ? 1 : 0, su, da, centro: centro.applyQuaternion(spalla) }
}

function infila(c, cabina, apertura) {
  return m.multiplyMatrices(cabina, antaAperta(a, c.anta, apertura)).multiply(c.su)
}

export class Portasci {
  constructor(gruppo, maglie) {
    this.coppie = maglie.map((g, i) => coppia(g, i, gruppo))
  }
  inizia() {
    for (const c of this.coppie) { c.o.count = 0; c.presa.libera() }
  }
  pieni(cabina, apertura) {
    for (const c of this.coppie) c.o.setMatrixAt(c.o.count++, infila(c, cabina, apertura))
  }
  scambio(i, persona, cabina, k, peso) {
    const c = this.coppie[i]
    infila(c, cabina, 1)
    if (k > 0) {
      // La traslazione degli sci nella camminata si ricava dal fotogramma
      // interpolato reale. L'altezza della spalla varia a ogni appoggio.
      persona.getVertexPosition(c.da, delta).sub(aMano.fromBufferAttribute(persona.geometry.attributes.position, c.da))
      persona.updateMatrix()
      attacco.makeRotationFromQuaternion(spalla).setPosition(delta.add(c.centro)).premultiply(persona.matrix)
      m.decompose(da, q, scala)
      attacco.decompose(aMano, dest, finale)
      // Prima la coda esce in verticale dal pettine, poi gli sci si
      // allontanano dal vetro. Soltanto allora possono ruotare sul fianco.
      const alza = Math.min(1, k / .16)
      const porta = Math.max(0, (k - .14) / .86)
      const gira = Math.max(0, (k - .31) / .69)
      const arco = Math.sin(porta * Math.PI)
      da.lerp(aMano, porta).addScaledVector(fuori.setFromMatrixColumn(cabina, 0), .22 * arco)
      da.addScaledVector(su.setFromMatrixColumn(cabina, 1), (.435 * alza * (2 - alza) + .18 * arco) * (1 - porta))
      m.compose(da, q.slerp(dest, gira), scala.lerp(finale, k))
    }
    c.presa.segui(persona, m, k, peso, attacco)
    c.o.setMatrixAt(c.o.count++, m)
  }
  fine() {
    for (const { o } of this.coppie) {
      o.visible = o.count > 0
      if (o.visible) o.instanceMatrix.needsUpdate = true
    }
  }
}
