// Il sarto: taglia i vestiti e cuce i corpi della gente lontano dal filo principale. Usa lo stesso codice di chi li cucirebbe qui, quindi vengono uguali.
import { carica, caricaCorpi, cartella, cassetti, cuciPiano, quanti } from './persone-corpo.js'
import { FOLTO } from './chiome.js'
import { fasceDi } from './ordine-triangoli.js'
import { involucro } from './gusci.js'
import { caricaForme, cuciViso } from './visi-cuce.js'

const PASSI = { corpi: () => caricaCorpi().then(() => true), vestiti: () => carica({ capi: [] }).then(() => cassetti.vestiti), scoperti: () => carica().then(() => cassetti.scoperti) }
/** Una maglia. La foggia di un capo è una funzione e non passa: qui si annotano i punti com'erano prima, e la dà chi ha chiesto. */
function cuce({ persone, livello, folto }) {
  FOLTO.k = folto; const fogge = [], P = persone.map((p) => ({ ...p, capi: p.capi.map((c) => (c.foggiato ? { ...c, foggia: null } : c)) }))
  P.forEach((p, a) => p.capi.forEach((c, b) => { if (c.foggiato) { const punti = []; c.foggia = (q) => { punti.push(q[0], q[1], q[2]) }; fogge.push({ a, b, punti, c }) } }))
  const f = cuciPiano(P, livello); let r; do r = f.next(); while (!r.done)
  let v = 0; for (const p of P) for (const c of p.capi) { const g = fogge.find((q) => q.c === c); if (g) g.da = v; v += quanti(c, livello) }
  const g = r.value, A = g.attributes, m = { pos: A.position.array, nor: A.normal.array, chi: A.chi.array, uv: A.uvp.array, oss: A.ossa4.array, pes: A.pesi4.array, idx: g.index.array }
  const porta = Object.values(m).map((q) => q.buffer); m.fasce = fasceDi(g)
  return [{ m, fogge: fogge.map(({ a, b, da, punti }) => ({ a, b, da, punti: new Float64Array(punti) })) }, porta]
}
/** La testa da vicino di una persona (visi-vicini.js). */
async function viso_(come) { const F = await caricaForme(), g = cuciViso(F, come); let r; do r = g.next(); while (!r.done); return [r.value, [r.value.pos.buffer, r.value.nor.buffer]] }
onmessage = async ({ data: { id, passo, lavoro, forma, dove, viso } }) => {
  if (dove) return cartella(dove)
  try {
    if (lavoro || viso) await caricaCorpi() // il filo principale può averli già e chiedere una maglia prima che siano arrivati qui: senza aspettare il lavoro tornava di là
    const [esito, porta] = viso ? await viso_(viso) : passo ? [await PASSI[passo](), []] : forma ? [involucro(forma.T, forma.come), []] : cuce(lavoro); postMessage({ id, esito }, porta) } catch (e) { postMessage({ id, errore: String(e?.stack ?? e) }) }
}
