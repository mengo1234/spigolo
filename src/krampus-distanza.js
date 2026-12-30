// Parlando si sta a un braccio e mezzo: chi si è avvicinato per rubare il berretto o per spingere, finito il gesto torna indietro di un passo guardandoti sempre in faccia.
export const PARLA = 1.35
/** K: le mosse (krampus-mosse.js). tu: { x, z } dove le mosse. libero(x, z): se lì c'è posto. Vero mentre indietreggia. */
export function scosta(K, tu, libero = () => true) {
  if (K.fa || K.R || K.stare !== 'piedi' || K.meta && !K.meta.scosta) return false
  const c = K.c, dx = c.x - tu.x, dz = c.z - tu.z, l = Math.hypot(dx, dz) || .01, manca = PARLA - l; if (manca < (K.meta?.scosta ? .02 : .15)) return false
  const u = Math.min(.40, manca) / l, x = c.x + dx * u, z = c.z + dz * u; if (!libero(x, z)) return false // sotto i 45 cm le mosse camminano all'indietro invece di girarsi
  K.meta = { x, z, v: .7, giro: Math.atan2(-dx, -dz), entro: .05, scosta: true }; return true
}
/** Chi se ne va a metà discorso lo chiude. D: il dialogo coi Krampus, d: { x, z } chi gioca. */
export function congeda(D, d, metri = 9) { if (D.finito) return false; const L = Object.values(D.persone); if (!L.length || L.some((k) => Math.hypot(k.x - d.x, k.z - d.z) < metri)) return false; D.chiudi(); return true }
