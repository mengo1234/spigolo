// Il pugno va sulla lamina, il polso si trova a partire dal pugno.
// La quota viene dalla stessa sezione usata per generare la tavola.
import { Matrix4, Quaternion, Vector3 } from 'three'
import { flette, taglio } from './attrezzi-forme.js'

const V = () => new Vector3()
const x = V(), y = V(), z = V(), base = new Matrix4()
// Chiudi di mani.js intorno a una lamina spessa 10 mm, con il pollice
// sul dorso. Si calcolano una sola volta fuori dal ciclo di disegno.
// prove/prese-tavola.mjs verifica i tre profili con i raggi del guanto.
const bordo = [22,45.4,29.2, 23.8,47.4,30.4, 18.3,41.1,26.6, -7.8,23.6,68, 2,0,-2,-4, 50,14,-10,4.1,1.9]
const girata = [28.3,52.6,33.6, 30,54.6,34.8, 24,47.7,30.6, -4.5,16.9,68, 2,0,-2,-4, 20,24,-15.2,-2.9,-7.5]
const dietro = [16.8,39.4,25.5, 18.3,41.1,26.6, 13.3,35.3,23.1, -9.8,29.6,39.9, 2,0,-2,-4, 80,4,-8,6.8,-3.4]

export function presaLamina(forma, f, F, j, q, centro, switchato) {
  const lato = j ? 1 : -1, verso = switchato ? -1 : 1
  const [dx,dz] = f.presa.p
  // Sulle code a rondine si prende il fianco. Al centro mancherebbe il bordo.
  const estremita = Math.abs(dz) > 0.5
  const lunghezza = dz * verso < 0 ? forma.avanti : forma.dietro
  const s = estremita ? Math.sign(dz) * lunghezza * 0.89 : dz
  const fianco = Math.sign(dx) * F
  const sezione = taglio(forma, s * verso)
  const altezza = sezione.y + sezione.sp * 0.5 - forma.ponte * flette(forma, s * verso)
  const p = V().set(fianco * sezione.w, altezza, s).applyQuaternion(q).add(centro)
  // +x sul dorso della destra, +y dalla parte del pollice, +z al polso.
  const pendenza = (taglio(forma, (s + .005) * verso).w - taglio(forma, (s - .005) * verso).w) * 100
  x.set(fianco, 0, -pendenza).multiplyScalar(lato).normalize()
  z.set(0, 1, 0)
  y.crossVectors(z, x)
  const mano = new Quaternion().setFromRotationMatrix(base.makeBasis(x, y, z)).premultiply(q)
  const rollio = f.presa.inarca ? .28 : (estremita || dx < 0 ? -.35 : 0)
  mano.multiply(new Quaternion().setFromAxisAngle(y.set(0,1,0), rollio * lato))
  const dita = rollio > 0 ? dietro : rollio < 0 ? girata : bordo
  const polo = V().set(0,0,.3).applyQuaternion(mano)
  return { k: f.w, presa: dita, p, q: mano, polo, sci: true }
}

// Il piano del gomito si conserva mentre il braccio attraversa la verticale.
// Al contatto conta soltanto la direzione del polso che stringe la lamina.
export function guidaPresa(tu, j, t, F, dt) {
  const braccio = tu.atleta?.braccia[j]
  if (!braccio || !dt) return
  const spalla = tu.atleta.W[j ? 'R_UpperArm' : 'L_UpperArm'].p
  x.copy(spalla).lerp(braccio.polso, .5)
  y.subVectors(braccio.gomito, x)
  t.polo.addScaledVector(y, 20 * (1 - t.k))
  t.polo.x -= F * 2 * t.k * (1 - t.k)
  t.da = tu.guanti[j].mano.quaternion.clone()
  t.j = j
}

// L'orientamento della mano libera segue il braccio. Durante la presa
// automatica evita il cambio di verso dei quaternioni a mezzo giro.
export function accompagnaPresa(tu, t, dt) {
  if (!t.da || t.k >= 1) return
  const j = t.j, g = tu.guanti[j]
  const { polso, gomito } = tu.atleta.braccia[j]
  const q = t.da.rotateTowards(t.k > .45 ? t.q : g.mano.quaternion, 21 * dt)
  tu.punti.manine[j].copy(tu.dita.metti(j, polso, q))
  z.set(0,0,-1).applyQuaternion(q)
  x.subVectors(polso,gomito).normalize()
  g.polso.quaternion.setFromUnitVectors(z,x).multiply(q)
}
