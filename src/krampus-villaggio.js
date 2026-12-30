// Il villaggio nascosto dei Krampus e il suo campo: qui i pezzi si montano al loro posto. I numeri stanno in krampus-posti.js, le forme in krampus-officina.js.
import * as THREE from 'three'
import { edificio, congeda } from './fabbrica.js'
import { DENTRO } from './lumi.js'
import { snellisci, fuso, fusiAltri, intero, VISTA, FORME, NIENTE, STANZE } from './krampus-maglie.js'
import { pezzi, suLaGriglia, campiona } from './krampus-officina.js'
import { fascio } from './krampus-fascio.js'
import { LUCE } from './luce.js'
import { coperto } from './krampus-distanza.js'
import { POSTI, CENTRO, quotaPark, nelMondo, versoLocale, nelVillaggio, pavimento } from './krampus-posti.js'
export { POSTI, CENTRO, quotaPark, nelMondo, versoLocale, nelVillaggio, pavimento }

/** Monta tutto un pezzo per volta mentre si scia: i conti li fa il lavoratore. `next()` una volta per fotogramma; il valore finale è il gruppo, con userData.distanza(x, z) da chiamare ogni tanto. */
export function* villaggio(alt, solo = null) {
  const G = new THREE.Group(), P = [], h = yield* campiona(alt); G.name = 'krampus-villaggio'
  // il lavoratore ha sempre in mano i prossimi due pezzi: mentre qui si monta uno, gli altri si preparano
  const L = pezzi(suLaGriglia(h)).filter((p) => !solo || solo.includes(p.id)), via = L.map(() => null), avvia = (k) => { if (k < L.length && !via[k]) { via[k] = edificio({ tipo: 'krampus', id: L[k].id, h }); via[k].next() } }
  for (const [n, p] of L.entries()) { for (let k = 0; k < 3; k++) avvia(n + k); const g = via[n]; via[n] = true; let q = g.next(); while (!q.done) { yield q.value === 'attesa' ? 'attesa' : p.id; q = g.next() } const R = q.value; R.position.set(p.x, p.y, p.z); R.rotation.y = p.giro; R.name = p.id; R.userData.quota = alt; R.updateMatrixWorld(true); const m = snellisci(R); let k = m.next(); while (!k.done) { yield 'magre'; k = m.next() } R.userData.magre = k.value; G.add(R); P.push(R); yield p.id } congeda()
  const f = L.find((p) => p.id === 'faro'), F = f ? fascio(f, (x, z) => alt(x, z) + quotaPark(x, z)) : null; if (F) { F.visible = false; G.add(F); yield 'fascio' } // la luce che gira: si vede anche da dove il villaggio non si disegna più
  // le copie fuse: una per il paese, una per la fila di salti, una per ogni altro posto. Da fuori si vede quella, uguale alle copie leggere di quella distanza
  const POSTO = (R) => R.position.x > 180 && R.position.x < 275 && R.position.z > 1292 ? 'paese' : R.position.x > 300 ? 'varco' : R.position.z < 1290 ? 'nord' : 'sud', mucchi = Map.groupBy ? Map.groupBy(P, POSTO) : P.reduce((M, R) => (M.set(POSTO(R), [...(M.get(POSTO(R)) ?? []), R]), M), new Map()), FUSI = []
  for (const tutti of mucchi.values()) { const L = tutti.filter((R) => R.name !== 'serra') /* quando brucia si consuma vertice per vertice (krampus-rogo.js): resta da sola */; if (L.length < 2) continue; const f = yield* fuso(L.map((R) => ({ R, magre: R.userData.magre }))); if (f) { const A = yield* fusiAltri(L.map((R) => ({ R, magre: R.userData.magre }))); FUSI.push({ ...f, L, A, acceso: false }); G.add(f.m, ...A.L); for (const R of L) R.userData.fuso = FUSI.at(-1) } } G.userData.fusi = FUSI
  const UNO = solo ? null : yield* intero(P.map((R) => ({ R, magre: R.userData.magre }))); if (UNO) { UNO.onBeforeRender = P[0].children.find((o) => o.userData.tipo === 'muratura')?.onBeforeRender ?? UNO.onBeforeRender; G.add(UNO) }
  // dove guardare per sapere se c'è un dosso davanti: tutti i pezzi, dalla cima. Il margine copre anche le ombre e la strada fatta fra un controllo e l'altro
  const ORLI = [...L].sort((a, b) => (b.id === 'faro') - (a.id === 'faro')) /* il faro è il più alto: di solito basta lui a dire che si vede */, nascosto = (occhio) => ORLI.every((p) => coperto(alt, occhio, p, p.id === 'faro' ? 24 : 12))
  let in_ = false
  /** (x, z) di chi guarda; con la camera si spegne anche quello che è dietro un dosso e l'ombra di quello che è alle spalle. */
  G.userData.distanza = (x, z, occhio = null) => { const casa = STANZE.find((c) => { const [a, b] = versoLocale(c, x, z); return Math.abs(a) < (c.w ?? c.r * 1.6) / 2 && Math.abs(b) < (c.d ?? c.r * 1.6) / 2 }), qui = !!casa; if (qui !== in_) { in_ = qui; DENTRO.k = qui ? 1 : 0 } // sotto il tetto stufa e lanterne contano anche di giorno
    const d = Math.hypot(x - CENTRO.x, z - CENTRO.z), notte = !!F && LUCE.uGiorno.value.w > 0.03; let vicino = d < 900; if (vicino && occhio && d > 90 && nascosto(occhio.position)) vicino = false; VISTA.occhio = occhio
    const lontano = vicino && FORME.fusi && !!UNO && P.every((R) => Math.hypot(x - R.position.x, z - R.position.z) > NIENTE + (UNO.visible ? 0 : 6)) /* da ogni pezzo: i salti stanno lontani dal paese */ && !P.some((R) => R.userData.magre.toccato()); if (UNO) UNO.visible = lontano
    if (F) F.visible = notte; G.visible = vicino || notte; for (const R of P) R.visible = vicino && !lontano
    for (const f of FUSI) { const b = f.box; f.lungi = Math.hypot(Math.max(b.min.x - x, 0, x - b.max.x), Math.max(b.min.z - z, 0, z - b.max.z)); const prima = f.acceso; f.acceso = vicino && FORME.fusi && f.lungi > (prima ? 28 : 30) && !f.L.some((R) => R.userData.magre.toccato()); f.m.visible = f.acceso && !lontano; if (f.acceso !== prima) f.A.spegni(f.acceso); if (f.acceso) f.da(f.lungi); for (const o of f.A.L) o.visible = f.acceso && (o.userData.aria ? f.lungi < 300 : f.lungi < NIENTE && !lontano) }
    if (vicino && !lontano) for (const R of P) { R.userData.distanza(Math.hypot(x - R.position.x, z - R.position.z), x, z); if (R.userData.fuso?.acceso) { R.userData.magre.nascondi(); continue } const [a, b] = versoLocale({ x: R.position.x, z: R.position.z, giro: R.rotation.y }, x, z); R.userData.magre.passo(a, b, !!casa?.letti && R.name !== casa.id) } }; return G
}
