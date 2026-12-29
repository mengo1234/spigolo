// Il villaggio nascosto dei Krampus e il suo campo: qui i pezzi si montano al loro posto. I numeri stanno in krampus-posti.js.
import * as THREE from 'three'
import { Cantiere, materiali } from './edile.js'
import { posa } from './fabbrica.js'
import { tinte } from './krampus-cose.js'
import * as CASE from './krampus-capanne.js'
import * as PARK from './krampus-park.js'
import { POSTI, CENTRO, quotaPark, nelMondo, versoLocale, nelVillaggio, pavimento } from './krampus-posti.js'
export { POSTI, CENTRO, quotaPark, nelMondo, versoLocale, nelVillaggio, pavimento }

const QUALE = { est: 'dente', ovest: 'schiena', sud: 'lingua', tubo: 'costola', pallet: 'bara', seggiolino: 'forca' }
/** Tutti i pezzi: { id, x, z, giro, y, fa(C, K) }. `alt(x, z)` è la neve del gioco senza il campo. */
export function pezzi(alt) {
  const L = [], nudo = (o, y) => (a, b) => { const p = nelMondo(o, a, b); return alt(p.x, p.z) - y }, alza = (o) => (a, b) => { const p = nelMondo(o, a, b); return quotaPark(p.x, p.z) }
  const metti = (id, o, y, fa) => L.push({ id, x: o.x, z: o.z, giro: o.giro ?? 0, y, fa: (C, K) => fa(C, K, nudo(o, y), alza(o)) }), quiete = (o, p) => { const [a, b] = versoLocale(o, p.x, p.z); return { ...p, a, b, giro: p.giro - o.giro } }
  for (const c of POSTI.capanne) metti(c.id, c, pavimento(c, alt), (C, K, s) => CASE[c.id](C, K, c, s))
  for (const r of POSTI.rampe) metti(QUALE[r.id], r, alt(r.x, r.z), (C, K, s, q) => PARK[QUALE[r.id]](C, K, r, s, q))
  const F = POSTI.fuoco, T = POSTI.tavolo, A = POSTI.attrezzi; metti('fuoco', F, alt(F.x, F.z), (C, K, s) => PARK.fuoco(C, K, F.sedute.map((p) => quiete(F, p)), s)); metti('tavolo', T, alt(T.x, T.z), (C, K, s) => PARK.tavolo(C, K, T, s)); metti('attrezzi', A, alt(A.x, A.z), (C, K, s) => PARK.attrezzi(C, K, s))
  for (let k = 0; k < POSTI.spalti.length; k += 2) { const o = { x: POSTI.spalti[k].x, z: POSTI.spalti[k].z, giro: 0 }; metti('spalto' + k / 2, o, alt(o.x, o.z), (C, K, s) => PARK.spalto(C, K, POSTI.spalti.slice(k, k + 2).map((p) => quiete(o, p)), s, 11 + k * 9)) }
  const E = { x: POSTI.entrata.via[0][0], z: POSTI.entrata.via[0][1], giro: 0 }; metti('imbocco', E, alt(E.x, E.z), (C, K, s) => PARK.imbocco(C, K, POSTI.entrata.via.map(([x, z]) => [x - E.x, z - E.z]), s)); return L
}
/** Monta tutto, un pezzo per volta: `next()` finché non è finito; il valore è il gruppo, con userData.distanza(x, z) da chiamare ogni tanto. */
export function* villaggio(alt, solo = null) {
  const G = new THREE.Group(), K = tinte(materiali()), P = []; G.name = 'krampus-villaggio'
  for (const p of pezzi(alt)) { if (solo && !solo.includes(p.id)) continue; const C = new Cantiere(); p.fa(C, K); yield p.id; const R = posa(C, { lato: 0.75, voxel: 0.24, suolo: -60 }); R.position.set(p.x, p.y, p.z); R.rotation.y = p.giro; R.name = p.id; R.userData.quota = alt; R.updateMatrixWorld(true); G.add(R); P.push(R); yield p.id }
  G.userData.distanza = (x, z) => { const d = Math.hypot(x - CENTRO.x, z - CENTRO.z); G.visible = d < 900; if (G.visible) for (const R of P) R.userData.distanza(Math.hypot(x - R.position.x, z - R.position.z), x, z) }; return G
}
