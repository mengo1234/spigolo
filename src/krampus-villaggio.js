// Il villaggio nascosto dei Krampus e il suo campo: qui i pezzi si montano al loro posto. I numeri stanno in krampus-posti.js, le forme in krampus-officina.js.
import * as THREE from 'three'
import { edificio } from './fabbrica.js'
import { DENTRO } from './lumi.js'
import { snellisci } from './krampus-maglie.js'
import { pezzi, suLaGriglia, X0, Z0, NX, NZ } from './krampus-officina.js'
import { POSTI, CENTRO, quotaPark, nelMondo, versoLocale, nelVillaggio, pavimento } from './krampus-posti.js'
export { POSTI, CENTRO, quotaPark, nelMondo, versoLocale, nelVillaggio, pavimento }

const STANZE = [...POSTI.capanne, ...POSTI.altre.filter((c) => c.dentro)]
const FOGLI = { piazza: 2.4, sentieri: 2.4, varco: 1.8, imbocco: 1.8 }
/** Monta tutto un pezzo per volta mentre si scia: i conti li fa il lavoratore. `next()` una volta per fotogramma; il valore finale è il gruppo, con userData.distanza(x, z) da chiamare ogni tanto. */
export function* villaggio(alt, solo = null) {
  const G = new THREE.Group(), P = [], h = new Float32Array(NX * NZ); G.name = 'krampus-villaggio'; for (let j = 0; j < NZ; j++) { for (let i = 0; i < NX; i++) h[j * NX + i] = alt(X0 + i, Z0 + j); if (j % 4 === 3) yield 'neve' }
  for (const p of pezzi(suLaGriglia(h))) { if (solo && !solo.includes(p.id)) continue; const g = edificio({ tipo: 'krampus', id: p.id, h }); let q = g.next(); while (!q.done) { yield p.id; q = g.next() } const R = q.value; R.position.set(p.x, p.y, p.z); R.rotation.y = p.giro; R.name = p.id; R.userData.quota = alt; R.updateMatrixWorld(true); const m = snellisci(R, FOGLI[p.id], STANZE.find((c) => c.id === p.id)); let k = m.next(); while (!k.done) { yield 'magre'; k = m.next() } R.userData.magre = k.value; G.add(R); P.push(R); yield p.id }
  let in_ = false
  G.userData.distanza = (x, z) => { const casa = STANZE.find((c) => { const [a, b] = versoLocale(c, x, z); return Math.abs(a) < (c.w ?? c.r * 1.6) / 2 && Math.abs(b) < (c.d ?? c.r * 1.6) / 2 }), qui = !!casa; if (qui !== in_) { in_ = qui; DENTRO.k = qui ? 1 : 0 } // sotto il tetto stufa e lanterne contano anche di giorno
    const d = Math.hypot(x - CENTRO.x, z - CENTRO.z); G.visible = d < 900; if (G.visible) for (const R of P) { R.userData.distanza(Math.hypot(x - R.position.x, z - R.position.z), x, z); const [a, b] = versoLocale({ x: R.position.x, z: R.position.z, giro: R.rotation.y }, x, z); R.userData.magre.passo(a, b, !!casa?.letti && R.name !== casa.id) } }; return G
}
