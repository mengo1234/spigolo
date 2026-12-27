// In che ordine si disegnano le cose piene. three.js le mette in fila per materia: un monte può essere colorato tutto e poi coperto dalla casa davanti.
// Qui prima i vicini, a scaglioni di distanza (dentro uno scaglione resta la fila per materia, che fa cambiare meno programmi): quello che sta dietro
// trova la profondità già scritta e la scheda non lo colora. Gli ordini scelti a mano (renderOrder) comandano come prima: l'immagine è la stessa.
export const ORDINE_VICINI = { spento: false } // per le prove: true = la fila di three.js
const NEAR = 0.4, SCAGLIONI = 1.5
/** z di three.js è la profondità dopo la proiezione: 1 - z va come vicino / distanza. Dietro l'occhio o a cavallo: davanti a tutti. */
const scaglione = (z) => { const d = 2 * NEAR / Math.max(1e-7, 1 - z); return z < -1 || z > 1 ? 0 : Math.max(0, Math.round(Math.log2(d / 6) * SCAGLIONI)) }
export function primaIVicini(a, b) {
  if (a.groupOrder !== b.groupOrder) return a.groupOrder - b.groupOrder
  if (a.renderOrder !== b.renderOrder) return a.renderOrder - b.renderOrder
  if (!ORDINE_VICINI.spento) { const d = scaglione(a.z) - scaglione(b.z); if (d) return d }
  if (a.material.id !== b.material.id) return a.material.id - b.material.id
  return a.materialVariant - b.materialVariant || a.z - b.z || a.id - b.id
}
