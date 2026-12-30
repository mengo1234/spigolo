// Il villaggio nascosto dei Krampus e il suo campo: qui i pezzi si montano al loro posto. I numeri stanno in krampus-posti.js, le forme in krampus-officina.js.
import * as THREE from 'three'
import { edificio, congeda } from './fabbrica.js'
import { DENTRO } from './lumi.js'
import { snellisci, VISTA, STANZE } from './krampus-maglie.js'
import { chiedi, lontano } from './krampus-lontano.js'
import { pezzi, suLaGriglia, campiona } from './krampus-officina.js'
import { fascio } from './krampus-fascio.js'
import { LUCE } from './luce.js'
import { coperto } from './krampus-distanza.js'
import { POSTI, CENTRO, quotaPark, nelMondo, versoLocale, nelVillaggio, pavimento } from './krampus-posti.js'
export { POSTI, CENTRO, quotaPark, nelMondo, versoLocale, nelVillaggio, pavimento }

/** Prima il villaggio visto da fuori, da un file già pronto (krampus-lontano.js): qualche decimo di secondo. Poi, da sé, i pezzi veri: un po' ogni quadro, dal più vicino a chi guarda, e solo quando si è a meno di VICINO.
 *  `next()` una volta per fotogramma; il valore finale è il gruppo: userData.distanza(x, z, camera) da chiamare ogni tanto, userData.finito è la promessa di quando c'è tutto. Senza il file (o con `solo`) i pezzi si vedono man mano che arrivano. */
const VICINO = 480, INSIEME = 4
export function* villaggio(alt, solo = null) {
  let B = null, aperto = !!solo; if (!solo) chiedi().then((b) => { B = b }, (e) => console.warn(String(e.message ?? e))).finally(() => { aperto = true })
  const G = new THREE.Group(), P = [], h = yield* campiona(alt); G.name = 'krampus-villaggio'
  const L = pezzi(suLaGriglia(h)).filter((p) => !solo || solo.includes(p.id)), fatti = new Map(); while (!aperto) yield 'attesa'
  let fuori = null; if (B) try { fuori = yield* lontano(B, L); G.add(fuori.G, ...fuori.copie) } catch (e) { console.warn('krampus: il villaggio da lontano non si apre', e) }
  const f = L.find((p) => p.id === 'faro'), F = f ? fascio(f, (x, z) => alt(x, z) + quotaPark(x, z)) : null; if (F) { F.visible = false; G.add(F); yield 'fascio' } // la luce che gira: si vede anche da dove il villaggio non si disegna più

  // ───────── I pezzi veri, dopo
  const resta = [...L], mano = []; let fermo = false, dove = null, ultimo = null, fine; G.userData.finito = new Promise((ok) => { fine = ok }); G.userData.mancano = () => resta.length + mano.length
  function* monta(p) {
    const g = edificio({ tipo: 'krampus', id: p.id, h }); let q = g.next(); while (!q.done) { yield q.value === 'attesa' ? 'attesa' : p.id; q = g.next() }
    const R = q.value; R.position.set(p.x, p.y, p.z); R.rotation.y = p.giro; R.name = p.id; R.userData.quota = alt; R.updateMatrixWorld(true); const m = snellisci(R); let k = m.next(); while (!k.done) { yield 'magre'; k = m.next() }
    R.userData.magre = k.value; R.userData.aria = R.children.filter((o) => o.geometry?.attributes.pennac || o.geometry?.attributes.vampa); if (fermo) { R.userData.butta?.(); return } G.add(R); P.push(R); fatti.set(p.id, R); if (ultimo) G.userData.distanza(...ultimo); fuori?.togli(p.id)
  }
  const lavora = () => {
    if (fermo) return; const t0 = performance.now(); let aspetta = false
    if (fuori && dove && !mano.length && resta.every((p) => Math.hypot(p.x - dove.x, p.z - dove.z) > VICINO)) return setTimeout(lavora, 250) // chi passa lontano vede già tutto
    while (mano.length < INSIEME && resta.length) { let k = 0; if (dove) resta.forEach((p, i) => { if (Math.hypot(p.x - dove.x, p.z - dove.z) < Math.hypot(resta[k].x - dove.x, resta[k].z - dove.z)) k = i }); const [p] = resta.splice(k, 1), g = monta(p); g.next(); mano.push([p, g]) }
    do { aspetta = true; for (const c of [...mano]) { let q; try { q = c[1].next() } catch (e) { console.error('krampus: il pezzo', c[0].id, 'non si monta', e); q = { done: true } } if (q.done) mano.splice(mano.indexOf(c), 1); if (q.done || q.value !== 'attesa') { aspetta = false; break } } } while (!aspetta && mano.length && performance.now() - t0 < 3)
    if (mano.length || resta.length) setTimeout(lavora, 12); else { congeda(); fine(G) }
  }
  { const o = new THREE.Object3D(); o.name = 'cantiere'; o.userData = { mio: true, butta: () => { fermo = true; congeda(); fine(G) } }; G.add(o) } // quando il gioco smonta il villaggio chiama `butta` di ognuno: qui ci si ferma

  // dove guardare per sapere se c'è un dosso davanti: tutti i pezzi, dalla cima. Il margine copre anche le ombre e la strada fatta fra un controllo e l'altro
  const ORLI = [...L].sort((a, b) => (b.id === 'faro') - (a.id === 'faro')) /* il faro è il più alto: di solito basta lui a dire che si vede */, nascosto = (occhio) => ORLI.every((p) => coperto(alt, occhio, p, p.id === 'faro' ? 24 : 12))
  let in_ = false; const NESSUNO = new Set(), rotto = (id) => !!fatti.get(id)?.userData.magre.toccato(), vero = (id) => fatti.has(id)
  /** (x, z) di chi guarda; con la camera si spegne anche quello che è dietro un dosso e l'ombra di quello che è alle spalle. */
  G.userData.distanza = (x, z, occhio = null) => {
    dove = { x, z }; ultimo = [x, z, occhio]; VISTA.occhio = occhio
    const casa = STANZE.find((c) => { const [a, b] = versoLocale(c, x, z); return Math.abs(a) < (c.w ?? c.r * 1.6) / 2 && Math.abs(b) < (c.d ?? c.r * 1.6) / 2 }), qui = !!casa; if (qui !== in_) { in_ = qui; DENTRO.k = qui ? 1 : 0 } // sotto il tetto stufa e lanterne contano anche di giorno
    const d = Math.hypot(x - CENTRO.x, z - CENTRO.z), notte = !!F && LUCE.uGiorno.value.w > 0.03, vicino = d < 900 && !(occhio && d > 90 && nascosto(occhio.position)); if (F) F.visible = notte; G.visible = vicino || notte
    const spenti = fuori?.passo(x, z, vicino, rotto, vero) ?? NESSUNO, via = spenti.size >= L.length && !!fuori?.via
    for (const R of P) {
      R.visible = vicino && !via; if (!R.visible) continue; const spento = spenti.has(R.name); if (spento !== !!R.userData.spento) { R.userData.spento = spento; for (const o of R.userData.aria) spento ? o.layers.disableAll() : o.layers.set(0) } // `visible` dei fumi lo comanda fabbrica.js
      R.userData.distanza(Math.hypot(x - R.position.x, z - R.position.z), x, z); if (spento) { R.userData.magre.nascondi(); continue } const [a, b] = versoLocale({ x: R.position.x, z: R.position.z, giro: R.rotation.y }, x, z); R.userData.magre.passo(a, b, !!casa?.letti && R.name !== casa.id)
    }
  }
  setTimeout(lavora, 0); if (!fuori) while (resta.length || mano.length) yield 'attesa'
  return G
}
