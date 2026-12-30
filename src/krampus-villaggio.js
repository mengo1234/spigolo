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
import { tenda } from './krampus-tenda.js'
import { ombraLieve, siVede } from './krampus-villone-ombra.js'
import { vesti } from './krampus-lusso.js'
import { ritratto } from './krampus-ritratto.js'
import { POSTI, CENTRO, quotaPark, nelMondo, versoLocale, nelVillaggio, pavimento } from './krampus-posti.js'
export { POSTI, CENTRO, quotaPark, nelMondo, versoLocale, nelVillaggio, pavimento }

/** Torna appena ha letto la neve, con la sola luce del faro. Il resto viene da sé, un po' per volta: entro SCARICA metri dal centro si chiede il file del villaggio visto da fuori (krampus-lontano.js), poi i pezzi veri, dal più vicino a chi guarda, quando si è a meno di VICINO.
 *  `next()` una volta per fotogramma; il valore finale è il gruppo: userData.distanza(x, z, camera) da chiamare ogni tanto, userData.fuori la promessa della copia, userData.finito di quando c'è tutto: chi chiede una delle due non aspetta che qualcuno si avvicini (studi e misure). Senza il file (o con `solo`) i pezzi si vedono man mano che arrivano. */
const SCARICA = 500, VICINO = 480, INSIEME = 4
export function* villaggio(alt, solo = null) {
  const G = new THREE.Group(), P = [], h = yield* campiona(alt); G.name = 'krampus-villaggio'
  const L = pezzi(suLaGriglia(h)).filter((p) => !solo || solo.includes(p.id)), fatti = new Map()
  const f = L.find((p) => p.id === 'faro'), F = f ? fascio(f, (x, z) => alt(x, z) + quotaPark(x, z)) : null; if (F) { F.visible = false; G.add(F); yield 'fascio' } // la luce che gira: si vede anche da dove il villaggio non si disegna più

  // ───────── I pezzi veri, dopo
  const resta = [...L], mano = []; let fermo = false, dove = null, ultimo = null, fuori = null, premura = false, fine, vista; const tutto = new Promise((ok) => { fine = ok }), copia = new Promise((ok) => { vista = ok }); Object.defineProperties(G.userData, { finito: { get: () => { premura = true; return tutto } }, fuori: { get: () => { premura = true; return copia } } }); G.userData.mancano = () => resta.length + mano.length
  function* monta(p) {
    const g = edificio({ tipo: 'krampus', id: p.id, h }); let q = g.next(); while (!q.done) { yield q.value === 'attesa' ? 'attesa' : p.id; q = g.next() }
    const R = q.value; R.position.set(p.x, p.y, p.z); R.rotation.y = p.giro; R.name = p.id; R.userData.quota = alt; R.updateMatrixWorld(true); if (p.id === 'villone') vesti(R) /* oro, marmi, specchio e stanze dietro i vetri: prima di snellisci */; const m = snellisci(R); let k = m.next(); while (!k.done) { yield 'magre'; k = m.next() }
    R.userData.magre = k.value; if (p.id === 'villone') yield* reggia(R)
    R.userData.aria = R.children.filter((o) => o.geometry?.attributes.pennac || o.geometry?.attributes.vampa); if (fermo) { R.userData.butta?.(); return } G.add(R); P.push(R); fatti.set(p.id, R); if (ultimo) G.userData.distanza(...ultimo); fuori?.togli(p.id)
  }
  function* reggia(R) { // l'ombra in una copia sola, la tenda del balcone, la tela dipinta solo da vicino; oltre FINE il villone vero non costa niente (da lontano c'è già nella copia)
    ombraLieve(R, R.userData.magre); yield 'ombra'; const T = (R.userData.tenda = tenda(R, () => import('./krampus-re.js'))); yield 'tenda'; const quadro = yield* ritratto(R); let acceso = true; R.userData.siVede = (d) => { acceso = siVede(d, acceso); if (acceso) quadro?.(d - 5); T.prepara(d, G.userData.mondo); return acceso }
  }
  /** Chi ospita il villaggio ci mette il mondo (`persone`): senza, dietro la tenda passa solo l'ombra del re. */
  G.userData.mondo = null
  /** Scosta la tenda del balcone. Se il villone vero non è ancora montato, o da qui non si vede, non succede niente. */
  G.userData.tenda = (fermo) => fatti.get('villone')?.userData.tenda?.(fermo)
  function* apri() { // la copia vista da fuori: nemmeno un byte finché chi gioca è lontano
    let B = null, aperto = false; chiedi().then((b) => { B = b }, (e) => console.warn(String(e.message ?? e))).finally(() => { aperto = true }); while (!aperto) yield 'attesa'
    if (B) try { const f = yield* lontano(B, L); if (fermo) { for (const o of [f.G, ...f.copie]) o.traverse((q) => q.geometry?.dispose()); return } fuori = f; G.add(f.G, ...f.copie); f.G.updateMatrixWorld(true); if (ultimo) G.userData.distanza(...ultimo) } catch (e) { console.warn('krampus: il villaggio da lontano non si apre', e) }
  }
  let primo = solo ? null : apri(); if (solo) vista(null)
  const lavora = () => {
    if (fermo) return; const t0 = performance.now(); let aspetta = false
    if (primo) { if (!premura && !(dove && Math.hypot(dove.x - CENTRO.x, dove.z - CENTRO.z) < SCARICA)) return setTimeout(lavora, 250); let q; do q = primo.next(); while (!q.done && q.value !== 'attesa' && performance.now() - t0 < 3); if (q.done) { primo = null; vista(fuori) } return setTimeout(lavora, 12) }
    if (!premura && dove && !mano.length && resta.every((p) => Math.hypot(p.x - dove.x, p.z - dove.z) > VICINO)) return setTimeout(lavora, 250) // chi passa lontano vede già tutto
    while (mano.length < INSIEME && resta.length) { let k = 0; if (dove) resta.forEach((p, i) => { if (Math.hypot(p.x - dove.x, p.z - dove.z) < Math.hypot(resta[k].x - dove.x, resta[k].z - dove.z)) k = i }); const [p] = resta.splice(k, 1), g = monta(p); g.next(); mano.push([p, g]) }
    do { aspetta = true; for (const c of [...mano]) { let q; try { q = c[1].next() } catch (e) { console.error('krampus: il pezzo', c[0].id, 'non si monta', e); q = { done: true } } if (q.done) mano.splice(mano.indexOf(c), 1); if (q.done || q.value !== 'attesa') { aspetta = false; break } } } while (!aspetta && mano.length && performance.now() - t0 < 3)
    if (mano.length || resta.length) setTimeout(lavora, 12); else { congeda(); fine(G) }
  }
  { const o = new THREE.Object3D(); o.name = 'cantiere'; o.userData = { mio: true, butta: () => { fermo = true; congeda(); vista(fuori); fine(G) } }; G.add(o) } // quando il gioco smonta il villaggio chiama `butta` di ognuno: qui ci si ferma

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
      const lungi = Math.hypot(x - R.position.x, z - R.position.z); R.visible = vicino && !via && (!R.userData.siVede || R.userData.siVede(lungi)); if (!R.visible) continue; const spento = spenti.has(R.name); if (spento !== !!R.userData.spento) { R.userData.spento = spento; for (const o of R.userData.aria) spento ? o.layers.disableAll() : o.layers.set(0) } // `visible` dei fumi lo comanda fabbrica.js
      R.userData.distanza(lungi, x, z); if (spento) { R.userData.magre.nascondi(); continue } const [a, b] = versoLocale({ x: R.position.x, z: R.position.z, giro: R.rotation.y }, x, z); R.userData.magre.passo(a, b, !!casa?.letti && R.name !== casa.id)
    }
  }
  setTimeout(lavora, 0)
  return G
}
