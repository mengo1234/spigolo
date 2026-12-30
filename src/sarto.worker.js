// Il sarto: taglia i vestiti e cuce i corpi della gente lontano dal filo principale. Usa lo stesso codice di chi li cucirebbe qui, quindi vengono uguali.
import { carica, caricaCorpi, cartella, cassetti, cuciPiano, quanti } from './persone-corpo.js'
import { FOLTO } from './chiome.js'
import { fasceDi } from './ordine-triangoli.js'
import { involucro } from './gusci.js'
import { affilaLontane, conLontane } from './fasce-lontane.js'

const PASSI = { corpi: () => caricaCorpi().then(() => true), vestiti: () => carica({ capi: [] }).then(() => cassetti.vestiti), scoperti: () => carica().then(() => cassetti.scoperti) }
/** Una maglia. La foggia di un capo è una funzione e non passa: qui si annotano i punti com'erano prima, e la dà chi ha chiesto. */
function cuce({ persone, livello, folto, lontane }) {
  FOLTO.k = folto; const fogge = [], P = persone.map((p) => ({ ...p, capi: p.capi.map((c) => (c.foggiato ? { ...c, foggia: null } : c)) }))
  P.forEach((p, a) => p.capi.forEach((c, b) => { if (c.foggiato) { const punti = []; c.foggia = (q) => { punti.push(q[0], q[1], q[2]) }; fogge.push({ a, b, punti, c }) } }))
  const f = cuciPiano(P, livello); let r; do r = f.next(); while (!r.done)
  let v = 0; for (const p of P) for (const c of p.capi) { const g = fogge.find((q) => q.c === c); if (g) g.da = v; v += quanti(c, livello) }
  const g = lontane ? conLontane(r.value, livello) : r.value, A = g.attributes, m = { pos: A.position.array, nor: A.normal.array, chi: A.chi.array, uv: A.uvp.array, oss: A.ossa4.array, pes: A.pesi4.array, idx: g.index.array }
  const porta = Object.values(m).map((q) => q.buffer); m.fasce = fasceDi(g)
  return [{ m, fogge: fogge.map(({ a, b, da, punti }) => ({ a, b, da, punti: new Float64Array(punti) })) }, porta]
}
onmessage = async ({ data: { id, passo, lavoro, forma, dove } }) => {
  if (dove) return cartella(dove)
  try {
    if (lavoro?.lontane) await affilaLontane()
    if (lavoro) await caricaCorpi() // il filo principale può averli già e chiedere una maglia prima che siano arrivati qui: senza aspettare il lavoro tornava di là
    const [esito, porta] = passo ? [await PASSI[passo](), []] : forma ? [involucro(forma.T, forma.come), []] : cuce(lavoro); postMessage({ id, esito }, porta) } catch (e) { postMessage({ id, errore: String(e?.stack ?? e) }) }
}
