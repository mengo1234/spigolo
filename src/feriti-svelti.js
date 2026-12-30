// Chi è ferito mentre il programma delle ferite si prepara ancora (su Windows, minuti). Quello vero il sangue non lo sa disegnare, quello svelto sì (ferite-ossa.js):
// il ferito tiene lo svelto, o ci torna se era già passato al vero, finché non arrivano le ferite, e poi va dritto a quello. Mai pulito e poi sporco di nuovo.
import * as THREE from 'three'
import { disegnabile } from './guardia.js'
import { aStadio, provino, stoffe } from './persone-corpo.js'

const GEMELLE = new WeakMap(), FERITI = new Map(); let geo = null
/** È il momento in cui la gente ha il programma vero ma non ancora le ferite? */
const pulita = (q = aStadio()) => !('CON_FERITE' in q) && !('RIPIEGO' in q)
export const vera = (m) => m?.userData.vera ?? m
/** La stessa stoffa col programma svelto. Quel programma c'è già (è stato il primo di tutti): qui non se ne prepara nessuno di nuovo. */
export function svelta(m) {
  let s = GEMELLE.get(m); if (s) return s; const d = { ...m.defines }; delete d.CON_FERITE; delete d.RIPIEGO
  s = new THREE.MeshStandardMaterial().copy(m); s.defines = { ...d, RIPIEGO: '' }; s.onBeforeCompile = m.onBeforeCompile; s.customProgramCacheKey = m.customProgramCacheKey; s.userData = { ...m.userData, vera: m }
  const o = new THREE.Mesh(geo ??= provino(), s); o.receiveShadow = true; s.userData.prova = o; GEMELLE.set(m, s); m.addEventListener('dispose', () => { s.dispose(); GEMELLE.delete(m) }); return s
}
/** Prima di passare al programma vero: le gemelle di tutte le stoffe in uso, pronte da indossare. */
export async function gemellePronte(tetto = 5000) { const t0 = performance.now(), L = [...stoffe()].map(svelta); while (performance.now() - t0 < tetto && !L.every((s) => disegnabile(s.userData.prova))) await new Promise((f) => setTimeout(f, 50)) }
/** chi: una chiave qualunque con `ferita`; maglie(): i corpi che sono solo suoi. */
export function tieni(chi, maglie) { if (maglie && !('CON_FERITE' in aStadio()) && !FERITI.has(chi)) FERITI.set(chi, maglie) }
/** A ogni quadro; quasi sempre non c'è nessuno. */
export function passaFeriti() {
  for (const [chi, maglie] of FERITI) {
    const si = pulita() && chi.ferita; for (const m of maglie()) if (m) { const v = vera(m.material), s = si ? svelta(v) : v; if (m.material !== s && (s === v || disegnabile(s.userData.prova))) m.material = s }
    if (!chi.ferita || 'CON_FERITE' in aStadio()) FERITI.delete(chi)
  }
}
