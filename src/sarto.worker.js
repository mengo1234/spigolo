// Il sarto: taglia i vestiti e cuce i corpi della gente lontano dal filo principale. Usa lo stesso codice di chi li cucirebbe qui, quindi vengono uguali.
import { carica, caricaCorpi, cartella, cassetti, cuciPiano, pronto, quanti } from './persone-corpo.js'
import { FOLTO } from './chiome.js'
import { fasceDi } from './ordine-triangoli.js'
import { involucro } from './gusci.js'
import { affilaLontane, conLontane } from './fasce-lontane.js'
import { caricaForme, cuciViso } from './visi-cuce.js'
import { chiomaPronta } from './chioma-donna.js'

const PASSI = { corpi: () => caricaCorpi().then(() => true), vestiti: () => carica({ capi: [] }).then(() => cassetti.vestiti), scoperti: () => carica().then(() => cassetti.scoperti) }
/** Una maglia. La foggia di un capo è una funzione e non passa: qui si annotano i punti com'erano prima, e la dà chi ha chiesto. */
async function cuce({ persone, livello, folto, lontane }) {
  FOLTO.k = folto; const fogge = [], P = persone.map((p) => ({ ...p, capi: p.capi.map((c) => (c.foggiato ? { ...c, foggia: null } : c)) }))
  P.forEach((p, a) => p.capi.forEach((c, b) => { if (c.foggiato) { const punti = []; c.foggia = (q) => { punti.push(q[0], q[1], q[2]) }; fogge.push({ a, b, punti, c }) } }))
  // Finché non è arrivata la pelle scoperta non ci si ferma a metà: lei ricuce teste e mani, e il corpo uscirebbe mezzo di prima e mezzo di dopo, col collo e i polsi rotti.
  const f = cuciPiano(P, livello); let r, t0 = performance.now(); do { r = f.next(); if (pronto() && performance.now() - t0 > 12) { await respiro(); await teste(); t0 = performance.now() } } while (!r.done)
  let v = 0; for (const p of P) for (const c of p.capi) { const g = fogge.find((q) => q.c === c); if (g) g.da = v; v += quanti(c, livello) }
  const g = lontane ? conLontane(r.value, livello) : r.value, A = g.attributes, m = { pos: A.position.array, nor: A.normal.array, chi: A.chi.array, uv: A.uvp.array, oss: A.ossa4.array, pes: A.pesi4.array, idx: g.index.array }
  const porta = Object.values(m).map((q) => q.buffer); m.fasce = fasceDi(g)
  return [{ m, fogge: fogge.map(({ a, b, da, punti }) => ({ a, b, da, punti: new Float64Array(punti) })) }, porta]
}
/** La testa da vicino di una persona (visi-vicini.js). */
async function viso_(come) { const F = await caricaForme(), g = cuciViso(F, come); let r; do r = g.next(); while (!r.done); return [r.value, [r.value.pos.buffer, r.value.nor.buffer]] }
// Una testa sono 35 millesimi, un corpo da vicino più di un secondo: chi guarda da vicino vede la testa, quindi le teste passano davanti a tutto, anche a metà di un corpo. Il resto va in ordine d'arrivo, uno alla volta.
const visi = [], coda = [], canale = new MessageChannel(); let lavora = false, sveglia = null
canale.port1.onmessage = () => sveglia?.()
const respiro = () => new Promise((si) => { sveglia = si; canale.port2.postMessage(0) })
const teste = async () => { while (visi.length) await fa(visi.shift()) }
onmessage = async ({ data }) => {
  if (data.dove) { cartella(data.dove); return }
  if (data.viso) { const k = visi.findIndex((q) => q.chioma); visi.splice(k < 0 ? visi.length : k, 0, data) } else (data.chioma ? visi : coda).push(data) // le chiome da vicino dopo le teste e prima dei corpi
  if (lavora) return; lavora = true
  while (visi.length || coda.length) { await teste(); if (coda.length) await fa(coda.shift()) } lavora = false
}
/** La chioma da vicino (chiome-vicine.js): conti puri. */
const chioma_ = (come) => { const z = chiomaPronta(come); return [z, [z.p, z.a, z.t, z.u, z.e, z.idx].map((q) => q.buffer)] }
async function fa({ id, passo, lavoro, forma, viso, chioma }) {
  try {
    if (lavoro?.lontane) await affilaLontane()
    if (lavoro || viso) await caricaCorpi() // il filo principale può averli già e chiedere una maglia prima che siano arrivati qui: senza aspettare il lavoro tornava di là
    const [esito, porta] = chioma ? chioma_(chioma) : viso ? await viso_(viso) : passo ? [await PASSI[passo](), []] : forma ? [involucro(forma.T, forma.come), []] : await cuce(lavoro); postMessage({ id, esito }, porta) } catch (e) { postMessage({ id, errore: String(e?.stack ?? e) }) }
}
