// Il villaggio nascosto dei Krampus e il suo campo: qui i pezzi si montano al loro posto. I numeri stanno in krampus-posti.js, le forme in krampus-officina.js.
import * as THREE from 'three'
import { edificio, congeda } from './fabbrica.js'
import { DENTRO } from './lumi.js'
import { snellisci, STANZE } from './krampus-maglie.js'
import { pezzi, suLaGriglia, campiona } from './krampus-officina.js'
import { fascio } from './krampus-fascio.js'
import { LUCE } from './luce.js'
import { tenda } from './krampus-tenda.js'
import { ombraLieve, siVede } from './krampus-villone-ombra.js'
import { vesti } from './krampus-lusso.js'
import { ritratto } from './krampus-ritratto.js'
import { POSTI, CENTRO, quotaPark, nelMondo, versoLocale, nelVillaggio, pavimento } from './krampus-posti.js'
export { POSTI, CENTRO, quotaPark, nelMondo, versoLocale, nelVillaggio, pavimento }

/** Monta tutto un pezzo per volta mentre si scia: i conti li fa il lavoratore. `next()` una volta per fotogramma; il valore finale è il gruppo, con userData.distanza(x, z) da chiamare ogni tanto. */
export function* villaggio(alt, solo = null) {
  const G = new THREE.Group(), P = [], h = yield* campiona(alt); G.name = 'krampus-villaggio'
  // il lavoratore ha sempre in mano i prossimi due pezzi: mentre qui si monta uno, gli altri si preparano
  const L = pezzi(suLaGriglia(h)).filter((p) => !solo || solo.includes(p.id)), via = L.map(() => null), avvia = (k) => { if (k < L.length && !via[k]) { via[k] = edificio({ tipo: 'krampus', id: L[k].id, h }); via[k].next() } }
  for (const [n, p] of L.entries()) { for (let k = 0; k < 3; k++) avvia(n + k); const g = via[n]; via[n] = true; let q = g.next(); while (!q.done) { yield q.value === 'attesa' ? 'attesa' : p.id; q = g.next() } const R = q.value; R.position.set(p.x, p.y, p.z); R.rotation.y = p.giro; R.name = p.id; R.userData.quota = alt; R.updateMatrixWorld(true); if (p.id === 'villone') vesti(R) /* oro, marmi, specchio e stanze dietro i vetri */; const m = snellisci(R); let k = m.next(); while (!k.done) { yield 'magre'; k = m.next() } R.userData.magre = k.value; G.add(R); P.push(R); yield p.id } congeda()
  const f = L.find((p) => p.id === 'faro'), F = f ? fascio(f, (x, z) => alt(x, z) + quotaPark(x, z)) : null; if (F) { F.visible = false; G.add(F); yield 'fascio' } // la luce che gira: si vede anche da dove il villaggio non si disegna più
  const re = P.find((R) => R.name === 'villone'); if (re) { ombraLieve(re, re.userData.magre); yield 'ombra' } // la sua ombra la fa una copia sola, e da lontano una sagoma
  if (re) { G.userData.tenda = re.userData.tenda = tenda(re); yield 'tenda' } // la tenda del balcone: G.userData.tenda() la scosta per tre secondi
  const quadro = re ? yield* ritratto(re) : null // la tela dipinta, solo da vicino
  let in_ = false, acceso = true
  G.userData.distanza = (x, z) => { const casa = STANZE.find((c) => { const [a, b] = versoLocale(c, x, z); return Math.abs(a) < (c.w ?? c.r * 1.6) / 2 && Math.abs(b) < (c.d ?? c.r * 1.6) / 2 }), qui = !!casa; if (qui !== in_) { in_ = qui; DENTRO.k = qui ? 1 : 0 } // sotto il tetto stufa e lanterne contano anche di giorno
    const d = Math.hypot(x - CENTRO.x, z - CENTRO.z), notte = !!F && LUCE.uGiorno.value.w > 0.03, vicino = d < 900; if (F) F.visible = notte; G.visible = vicino || notte; for (const R of P) R.visible = vicino; if (vicino) for (const R of P) { if (R === re) { const q = Math.hypot(x - R.position.x, z - R.position.z); re.visible = acceso = siVede(q, acceso); if (!acceso) continue; quadro?.(q - 5) } /* oltre FINE il villone non costa niente: chi lo vuole più in là lo mette nella copia fusa del villaggio */ R.userData.distanza(Math.hypot(x - R.position.x, z - R.position.z), x, z); const [a, b] = versoLocale({ x: R.position.x, z: R.position.z, giro: R.rotation.y }, x, z); R.userData.magre.passo(a, b, !!casa?.letti && R.name !== casa.id) } }; return G
}
