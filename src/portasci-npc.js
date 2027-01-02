// Le quattro coppie della cabinovia. In marcia ogni coppia viaggia sulla sua
// anta. In stazione, la stessa maglia passa dal pettine alla spalla.
import { BufferGeometry, InstancedMesh, Matrix4, Mesh, Quaternion, Vector3 } from 'three'
import { materialeGente, modellata, officina } from './folla.js'
import { PresaPaio } from './presa-portasci.js'
import { ORDINE_CABINA } from './chi-sale.js'
import { antaAperta, POSTI_CABINA } from './veicoli.js'
import { materiaGente } from './attrezzi-gente.js'
import { qualita } from './qualita.js'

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
  const o = new InstancedMesh(sci, materialeGente, 26) // 24 veicoli e una presa per ciascun senso
  o.userData.inAria = true
  o.frustumCulled = false
  o.receiveShadow = true
  o.count = 0
  o.visible = false
  gruppo.add(o)
  return { o, giacca: POSTI_CABINA[i].giacca, vicini: {}, posa: new Matrix4(), presa: new PresaPaio(g), anta: z > 0 ? 1 : 0, su, da, capo: capo(g), centro: centro.applyQuaternion(spalla) }
}

/** Quattro punti del capo, agli estremi: a metà c'è il centro della testa in qualunque posa. */
function capo(g) {
  const z = g.userData.zone, pos = g.attributes.position, { viso, casco, berretto } = officina.PARTE, e = []
  for (const asse of ['getX', 'getZ']) {
    let a = -1, b = -1
    for (let i = 0; i < z.length; i++) if ([viso, casco, berretto].includes(z[i] >> 6)) {
      if (a < 0 || pos[asse](i) < pos[asse](a)) a = i
      if (b < 0 || pos[asse](i) > pos[asse](b)) b = i
    }
    e.push(a, b)
  }
  return e
}

// Mentre ruotano verso la spalla gli sci passano accanto al capo: se l'asse del
// paio gli arriva più vicino di LARGO, il paio si scosta di quanto manca.
const LARGO = .27, testa = new Vector3(), punto = new Vector3(), lungo = new Vector3(), spallaVia = new Vector3(), testaVia = new Vector3()
function scosta(c, persona, porta) {
  const k = Math.min(1, porta / .2) * Math.min(1, (1 - porta) / .3)
  if (k <= 0) return
  testa.set(0, 0, 0)
  for (const i of c.capo) testa.add(persona.getVertexPosition(i, punto))
  testa.multiplyScalar(1 / c.capo.length).applyMatrix4(persona.matrix)
  lungo.setFromMatrixColumn(m, 2).normalize()
  punto.setFromMatrixPosition(m).sub(testa)
  punto.addScaledVector(lungo, -punto.dot(lungo))
  // sempre dalla parte della spalla che li porta: verso il lato più vicino, a metà strada cambierebbe verso di colpo
  spallaVia.setFromMatrixColumn(persona.matrix, 0).multiplyScalar(-1)
  spallaVia.addScaledVector(lungo, -spallaVia.dot(lungo))
  if (spallaVia.length() < .2) return
  spallaVia.normalize()
  const s = punto.dot(spallaVia), h2 = Math.max(0, punto.lengthSq() - s * s) / (LARGO * LARGO)
  if (h2 >= 1) return
  const w = (1 - h2) * (1 - h2), manca = Math.max(0, LARGO - s)
  m.setPosition(testaVia.setFromMatrixPosition(m).addScaledVector(spallaVia, k * k * (3 - 2 * k) * w * manca))
}

function infila(c, cabina, apertura) {
  return m.multiplyMatrices(cabina, antaAperta(a, c.anta, apertura)).multiply(c.su)
}

// L'altezza della spalla viene dal fotogramma interpolato reale, sia durante
// la rotazione dell'attrezzo sia quando il passeggero si è già allontanato.
function sullaSpalla(c, persona) {
  persona.getVertexPosition(c.da, delta).sub(aMano.fromBufferAttribute(persona.geometry.attributes.position, c.da))
  persona.updateMatrix()
  return attacco.makeRotationFromQuaternion(spalla).setPosition(delta.add(c.centro)).premultiply(persona.matrix)
}

// Fra due cabine consecutive la stessa giacca può ricomparire una seconda
// volta. Chi porta gli sci in spalla conserva il proprio guanto immobile,
// separato dai vertici che la persona alla porta sta muovendo con la presa.
function liberaSpalla({ con, senza }) {
  const g = new BufferGeometry()
  for (const [k, a] of Object.entries(con.attributes)) g.setAttribute(k, a)
  g.setIndex(senza.index)
  g.morphAttributes = con.morphAttributes
  g.morphTargetsRelative = con.morphTargetsRelative
  g.boundingSphere = con.boundingSphere
  g.boundingBox = con.boundingBox
  return g
}

const PROFILI = {
  leggera: { raggio: 1.8, limite: 1, livello: 'compatto' },
  media: { raggio: 2.8, limite: 2, livello: 'compatto' },
  alta: { raggio: 3.8, limite: 4, livello: 'compatto' },
  ultra: { raggio: 4.8, limite: 4, livello: 'vicino' },
}

// Un incarico per stampo, fuori dal ciclo di disegno. Finché l'operaio
// non ha consegnato si continua a vedere il paio della folla.
function prepara(c, livello) {
  const v = c.vicini[livello] = {}
  v.pronto = modellata('portasci', c.giacca, livello).then(g => {
    g.morphAttributes = {} // L'operaio consegna anche i due elenchi vuoti delle pose.
    const o = new Mesh(g, materiaGente())
    o.matrixAutoUpdate = false
    o.receiveShadow = true
    o.visible = false
    o.userData.inAria = true
    c.o.parent.add(o)
    v.o = o
  }).catch(e => console.warn('[imbarco]', e))
  return v
}

export class Portasci {
  constructor(gruppo, maglie) {
    this.coppie = maglie.map((g, i) => coppia(g, i, gruppo))
    // Stesso stampo degli sci e stessa istanza di disegno, ma la manica
    // di chi usa l'altra banchina può trovarsi in una posa diversa.
    for (const i of ORDINE_CABINA.slice(0, 2)) {
      const c = this.coppie[i]
      c.ritorno = { giacca: c.giacca, presa: new PresaPaio(maglie[i]) }
    }
  }
  inizia(occhio) {
    this.occhio = occhio
    this.profilo = PROFILI[qualita.nome]
    for (const c of this.coppie) {
      c.o.count = 0
      c.presa.libera()
      c.ritorno?.presa.libera()
      c.d2 = Infinity
      if (c.primo) c.primo.visible = false
    }
  }
  candidato(c, matrice, persona) {
    if (!this.occhio) return
    const d2 = delta.setFromMatrixPosition(matrice).distanceToSquared(this.occhio)
    if (d2 >= c.d2) return
    c.d2 = d2
    c.posa.copy(matrice)
    c.persona = persona
    c.indice = c.o.count
  }
  inSpalla(i, persona) {
    if (!this.occhio || persona.position.distanceToSquared(this.occhio) > 100) return
    const c = this.coppie[i]
    this.candidato(c, sullaSpalla(c, persona), persona)
  }
  pieni(cabina, apertura, squadra = ORDINE_CABINA.length) {
    // Gli stessi posti e gli stessi vani di chi sale e scende in stazione.
    for (let j = 0; j < squadra; j++) {
      const c = this.coppie[ORDINE_CABINA[j]]
      infila(c, cabina, apertura)
      this.candidato(c, m)
      c.o.setMatrixAt(c.o.count++, m)
    }
  }
  scambio(i, persona, cabina, k, peso, ritorno = false) {
    const c = this.coppie[i]
    infila(c, cabina, 1)
    if (k > 0) {
      sullaSpalla(c, persona)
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
      scosta(c, persona, porta)
    }
    const presa = ritorno ? c.ritorno.presa : c.presa
    presa.segui(persona, m, k, peso, attacco)
    this.candidato(c, m)
    c.o.setMatrixAt(c.o.count++, m)
  }
  fine() {
    const { raggio, limite, livello } = this.profilo
    for (const c of this.coppie) {
      if (c.d2 > (raggio + 3) ** 2) continue
      const { o } = c.vicini[livello] ?? prepara(c, livello)
      if (!o || c.d2 > raggio * raggio) continue
      // I posti sono quattro. Il confronto non alloca né riordina le paia.
      let davanti = 0
      for (const altro of this.coppie) {
        if (altro.d2 < c.d2 || (altro.d2 === c.d2 && altro.giacca < c.giacca)) davanti++
      }
      if (davanti >= limite) continue
      c.primo = o
      o.matrix.copy(c.posa)
      o.matrixWorldNeedsUpdate = true
      o.visible = true
      if (c.persona) {
        const abito = c.persona.userData
        c.spalla = abito.spalla ??= liberaSpalla(abito)
        c.persona.geometry = c.spalla
      } else {
        // Si sostituisce un solo esemplare, le altre cabine restano leggere.
        if (c.indice < --c.o.count) {
          c.o.getMatrixAt(c.o.count, a)
          c.o.setMatrixAt(c.indice, a)
        }
      }
    }
    for (const { o } of this.coppie) {
      o.visible = o.count > 0
      if (o.visible) o.instanceMatrix.needsUpdate = true
    }
  }
}
