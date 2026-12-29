// L'officina: consegna all'operaio (folla.worker.js) le figure da costruire. Se qualcosa non va le fa chi chiede, come prima.
import * as THREE from 'three'
import { chiModella } from './folla.js'

let operaio = null, n = 0
const attese = new Map()
const molla = (perche) => { console.warn('[officina]', perche); for (const [, no] of attese.values()) no(perche); attese.clear(); chiModella(null) }
export function apriOfficina() {
  if (operaio) return
  try {
    operaio = new Worker(new URL('./folla.worker.js', import.meta.url), { type: 'module' })
    operaio.onerror = (e) => molla(e.message || 'operaio fermo')
    operaio.onmessage = ({ data: d }) => {
      const [si, no] = attese.get(d.id) ?? []; attese.delete(d.id); if (!si) return
      if (d.errore) return no(d.errore)
      const g = new THREE.BufferGeometry(), V = (v, k = 3) => new THREE.BufferAttribute(v, k)
      for (const [nome, k, v] of d.a) g.setAttribute(nome, V(v, k))
      g.setIndex(V(d.i, 1)); g.userData.zone = d.zone; g.morphTargetsRelative = true
      g.morphAttributes.position = d.pos.map((v) => V(v)); g.morphAttributes.normal = d.nor.map((v) => V(v)); si(g)
    }
    chiModella((serie, corpo, lod) => new Promise((si, no) => { const id = ++n; attese.set(id, [si, no]); operaio.postMessage({ id, serie, corpo, lod }) }))
  } catch (e) { molla(e) }
}
