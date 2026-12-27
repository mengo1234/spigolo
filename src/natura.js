// Quanta natura si disegna: un numero solo per ogni cosa, così i livelli di qualità li spostano senza toccare altro.
// Si cambiano con regolaNatura(mondo, { alberiMedi: 70, ... }) anche mentre si scia.
export const NATURA = {
  alberiVicini: 22,    // metri: fin qui gli alberi ramo per ramo (con ombra)
  alberiMedi: 42,      // metri: fin qui gli stessi alberi con un quarto delle facce, poi un cartello con la loro foto
  alberiLontani: 1000, // metri: dove finiscono i cartelli
  sottobosco: 70,      // metri: alberelli, cespugli, ceppi, tronchi caduti e ciuffi d'erba sui dossi ventati (0 = niente)
  massi: 330,          // metri: fin dove si seminano i massi
  massiFacce: 11,      // quanto sono scolpiti i massi vicini (5 sui telefoni deboli); vale se cambiato prima di costruire il mondo
  affioramenti: 700,   // metri: fin dove si vedono gli affioramenti scolpiti (src/rocce.js)
  massiVicini: 70,     // metri: fin qui i massi scolpiti (con ombra), poi quelli a grana grossa
  contatti: 1,         // 0–1: conche, cumuli e ombra al piede di tronchi, massi e pali (0 = la mappa non si disegna)
  vento: 1,            // 0–1: quanto ondeggiano le chiome
  cascate: 1,          // 0–1: quanto spesso la neve cade dai rami vicino a chi scia
  neveFine: 1,         // 0–1: increspature, sastrugi e grana della neve vicino a chi guarda (0 = solo le forme grandi)
}
export const NEVE_FINE = { value: 1 }
export function regolaNatura(mondo, valori = {}) {
  Object.assign(NATURA, valori); NEVE_FINE.value = NATURA.neveFine; mondo?.boschi?.distanze(); mondo?.mughi?.regola(); mondo?.paesaggio?.regolaMassi?.(); mondo?.contatti?.regola()
}
