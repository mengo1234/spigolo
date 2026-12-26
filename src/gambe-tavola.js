// La posizione della suola rimane un vincolo. Si pilota il ginocchio usando
// la direzione presa dallo scarpone, anche quando si alza il naso della tavola.
import { Vector3, BufferGeometry, Uint8BufferAttribute } from 'three'
import { limita } from './corpo.js'

const asse = new Vector3(), d = new Vector3(), lato = new Vector3(), avanti = new Vector3()

export function guidaGinocchia(o, piedi, fissi, peso, atleta) {
  if (!peso) return
  const tib = atleta?.lun?.tib ?? 0.43, cos = atleta?.lun?.cos ?? 0.44
  asse.crossVectors(o.fr, o.su).normalize()
  for (let i = 0; i < 2; i++) {
    // Piano ortogonale alla congiungente caviglia-anca. Il ginocchio
    // può muoversi sulla circonferenza di raggio r su questo piano.
    const anca = atleta?.legame?.[i ? 'R_Thigh' : 'L_Thigh']?.p.x ?? (i ? 0.095 : -0.095)
    d.copy(o.a).addScaledVector(asse, anca).addScaledVector(o.su, 0.02).sub(piedi[i])
    const l = Math.max(0.01, d.length())
    d.multiplyScalar(1 / l)
    const centro = (tib * tib + l * l - cos * cos) / (2 * l), r = Math.sqrt(Math.max(0.0025, tib * tib - centro * centro))
    lato.set(1, 0, 0).applyQuaternion(fissi[i])
    const x = lato.dot(d)
    lato.addScaledVector(d, -x)
    const n = lato.length()
    if (n < 0.01) continue
    lato.multiplyScalar(1 / n)
    avanti.crossVectors(d, lato)
    // Il ginocchio segue la punta. Una parte dello scarto laterale resta
    // sulla tibia, il resto lo assorbe la coscia.
    const u = limita((0.24 * l - centro) * x / (r * n), -0.85, 0.85)
    avanti.multiplyScalar(Math.sqrt(1 - u * u)).addScaledVector(lato, u)
    o.gi[i].normalize().lerp(avanti, peso * Math.min(1, 2 * n)).normalize()
  }
}

// La cinghia fascia già la tomaia fino all'altezza del collo del piede.
// Il soffietto piega sopra la cinghia. Si riusano tutti gli attributi dello
// stampo, salvo i due pesi, senza cambiare la scarpa di altri personaggi.
const montati = new WeakMap()

export function gambaleAllacciato(g) {
  if (montati.has(g)) return montati.get(g)
  const forma = new BufferGeometry()
  forma.setIndex(g.index)
  for (const [k, a] of Object.entries(g.attributes)) forma.setAttribute(k, a)
  forma.morphAttributes = g.morphAttributes
  forma.morphTargetsRelative = g.morphTargetsRelative
  const p = g.attributes.position, pesi = new Uint8BufferAttribute(new Uint8Array(4 * p.count), 4, true)
  for (let i = 0; i < p.count; i++) {
    const t = limita((p.getY(i) - 0.189) / 0.088, 0, 1)
    const w = Math.min(g.attributes.skinWeight.getY(i), t * t * (3 - 2 * t))
    pesi.setXY(i, 1 - w, w)
  }
  forma.setAttribute('skinWeight', pesi)
  montati.set(g, forma)
  montati.set(forma, forma)
  return forma
}

const su = new Vector3(0, 1, 0), snodo = new Vector3(0, 0.137, 0.018), direzione = new Vector3()

export function piegaGambale(osso, tibia, perno) {
  // Lo spoiler trattiene all'indietro, il collare consente meno torsione
  // della gamba. Manteniamo il perno della piega vicino alla linguetta.
  direzione.set(limita(tibia.x, -0.24, 0.24), Math.max(tibia.y, 0.64), limita(tibia.z, -0.76, -0.02)).normalize()
  osso.quaternion.setFromUnitVectors(su, direzione)
  osso.position.copy(perno).sub(snodo).applyQuaternion(osso.quaternion).add(snodo)
}
