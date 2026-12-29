// Posizione e dimensioni dello sci che passa dal piede alla fisica.
// Le istanze di corpi-pista scalano la lunghezza con P.scala e la sezione
// con k. Le due maglie indipendenti di corpo-vero hanno già la loro misura.
import { Matrix4, Mesh, Quaternion, Vector3 } from 'three'
import { geometriaGente, geometriaPista, materiaGente, sceltaGente } from './attrezzi-gente.js'
import { COLORI_DIVISA } from './corpo-vero.js'
import { misura } from './sfuse.js'

export const sciDi = n => n.servizio ? COLORI_DIVISA.sci : sceltaGente((n.i ?? 0) * 5 + 2, n.stoffa?.bimbo ?? n.bimbo).sci

const AVANTI = .03 // dal riferimento dell'attacco all'origine dello stampo (+z)
function matrice(n, i, o, sci, caduta, h) {
  const m = new Matrix4(), k = o?.k ?? (n.stoffa?.bimbo || n.bimbo ? .73 : 1)
  const scala = new Vector3(k, k, o?.P?.scala ?? k)
  if (sci) {
    sci.updateWorldMatrix(true, false)
    if (sci.isInstancedMesh) {
      sci.getMatrixAt(i, m)
      m.premultiply(sci.matrixWorld)
    } else m.copy(sci.matrixWorld)
    // Dopo lo sgancio le istanze scomparse sono matrici nulle.
    if (Math.abs(m.determinant()) > 1e-8) {
      if (!caduta) return m
      scala.setFromMatrixScale(m)
    }
  }
  const p = new Vector3(), q = new Quaternion(), corpo = caduta ?? n.azione?.cede
  if (corpo?.dovSci) {
    // Nel volo il passo fisico precede il disegno. Prendi l'attacco
    // attuale in coordinate mondo e applica lo stesso avanzamento del rig.
    corpo.dovSci(i, p, q)
    q.normalize()
  } else {
    // Sagoma ancora senza ossa, ad esempio in attesa del modello vicino.
    // Due appoggi distinti sulla tangente locale, in direzione di discesa.
    const a = n.yaw ?? 0, dx = Math.sin(a), dz = Math.cos(a), lato = (i ? -1 : 1) * .12 * k
    p.set(n.x + lato * dz, 0, n.z - lato * dx)
    p.y = h(p.x, p.z)
    const su = new Vector3(h(p.x - .3, p.z) - h(p.x + .3, p.z), .6, h(p.x, p.z - .3) - h(p.x, p.z + .3)).normalize()
    const fianco = new Vector3().crossVectors(su, new Vector3(dx, 0, dz)).normalize()
    q.setFromRotationMatrix(m.makeBasis(fianco, su, new Vector3().crossVectors(fianco, su)))
  }
  p.add(new Vector3(0, 0, AVANTI * scala.z).applyQuaternion(q))
  return m.compose(p, q, scala)
}

export function lanciaSci(U, n, i, v, caduta = null) {
  const o = n.corpoVero ?? n.ossuto, sci = Array.isArray(o?.sci) ? o.sci[i] : o?.sci
  const g = sci?.geometry ?? (n.servizio
    ? geometriaGente(COLORI_DIVISA.sci, 'vicino', COLORI_DIVISA.tinte, true)
    : geometriaPista(sciDi(n), 'vicino'))
  const m = matrice(n, i, o, sci, caduta, U.h)
  const pezzo = new Mesh(g, sci?.material ?? materiaGente())
  pezzo.castShadow = pezzo.receiveShadow = true
  pezzo.frustumCulled = false
  pezzo.userData.condivisa = true
  U.M.scena.add(pezzo)
  const s = U.M.persone.sfuse.lancia('sci0', m, v, null, { o: pezzo, scatola: misura(pezzo) })
  if (s) s.preda = { di: n, paio: true } // si possono raccogliere: refurtiva.js
  return s
}
