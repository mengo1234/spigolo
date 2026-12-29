// Una vasca di oggetti tutti uguali ha un posto per ognuno di quelli presi, anche se in quel momento non si vede: il casco fine di chi è lontano,
// il boccale di chi l'ha posato. Prima i posti vuoti avevano misura zero ma la scheda ne calcolava lo stesso tutti i vertici, per l'occhio e per le ombre.
// Qui i pieni stanno in fila all'inizio, nello stesso ordine di prima (l'immagine è la stessa anche col vetro), e si disegnano solo loro.
// Chi usa la maglia non se ne accorge: setMatrixAt e getMatrixAt prendono ancora il numero del posto.
import * as THREE from 'three'
export const PIENE = { spento: false, tutte: new Set() } // per le prove: confronto() rimette i posti vuoti
const { setMatrixAt, getMatrixAt } = THREE.InstancedMesh.prototype
const vuota = (e) => !(e[0] || e[1] || e[2] || e[4] || e[5] || e[6])
export function soloPiene(o) {
  const n = o.instanceMatrix.count, posto = new Int16Array(n).fill(-1), chi = new Int16Array(n), a = o.instanceMatrix.array; o.count = 0
  o.setMatrixAt = (i, m) => {
    let k = posto[i]
    if (vuota(m.elements)) {
      if (k < 0) return; a.copyWithin(k * 16, (k + 1) * 16, o.count * 16); chi.copyWithin(k, k + 1, o.count); posto[i] = -1; o.count--; for (; k < o.count; k++) posto[chi[k]] = k; o.userData.segue?.(chi, o.count); return
    }
    if (k < 0) { // al suo posto nella fila, spostando avanti quelli dopo
      k = o.count; while (k > 0 && chi[k - 1] > i) k--; a.copyWithin((k + 1) * 16, k * 16, o.count * 16); chi.copyWithin(k + 1, k, o.count); chi[k] = i; o.count++; for (let j = k; j < o.count; j++) posto[chi[j]] = j; o.userData.segue?.(chi, o.count) // chi ha un numero suo per ogni posto lo rimette in fila
    }
    setMatrixAt.call(o, k, m)
  }
  o.getMatrixAt = (i, m) => { if (posto[i] < 0) return m.makeScale(0, 0, 0); getMatrixAt.call(o, posto[i], m); return m }
  o.userData.presi = 0; PIENE.tutte.add(o); o.addEventListener('dispose', () => PIENE.tutte.delete(o)); return o
}
/** Per le prove: i posti vuoti tornano a pesare come una volta (istanze di misura zero in coda). Rende la funzione che rimette a posto. */
export function confronto() {
  const L = []; for (const o of PIENE.tutte) { const era = o.count, n = Math.max(era, o.userData.presi); if (n === era) continue; o.instanceMatrix.array.fill(0, era * 16, n * 16); o.instanceMatrix.needsUpdate = true; o.count = n; L.push([o, era]) }
  return () => { for (const [o, era] of L) o.count = era }
}
