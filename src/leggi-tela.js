// I punti di una tela senza fermare il gioco. getImageData su una tela che sta sulla scheda aspetta tutto quello che la scheda ha da fare: all'avvio, coi programmi in cottura, teneva fermo il quadro anche dieci secondi.
let operaio = null, rotto = false, n = 0
const attese = new Map(), LETTE = new WeakMap()
const molla = (perche) => { console.warn('[tele]', perche); rotto = true; operaio?.terminate(); operaio = null; for (const no of attese.values()) no(null); attese.clear() }
const qui = (im) => im.getContext('2d').getImageData(0, 0, im.width, im.height).data
async function fuori(im) {
  if (rotto || typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined' || typeof createImageBitmap === 'undefined') return null
  try {
    const foto = await createImageBitmap(im, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); if (rotto) return null
    if (!operaio) { operaio = new Worker(new URL('./leggi-tela.worker.js', import.meta.url), { type: 'module' }); operaio.onerror = (e) => molla(e.message || 'operaio fermo'); operaio.onmessage = ({ data }) => { const si = attese.get(data.id); attese.delete(data.id); if (data.errore) console.warn('[tele]', data.errore); si?.(data.d ?? null) } }
    return await new Promise((si) => { attese.set(++n, si); operaio.postMessage({ id: n, foto }, [foto]) })
  } catch (e) { console.warn('[tele]', e); return null }
}
/** Prepara i punti della tela di una texture; poi punti() li dà subito. Se la tela cambia mentre si legge, si rilegge. */
export async function leggi(t) {
  const im = t?.image; if (!im?.getContext) return
  for (let giro = 0; giro < 4 && LETTE.get(im)?.v !== t.version; giro++) { const v = t.version, d = await fuori(im); if (!d) return; LETTE.set(im, { v, w: im.width, h: im.height, d }) }
}
/** I punti: { w, h, d } o null se non è una tela. Senza leggi() prima, si leggono qui e il quadro può fermarsi. */
export function punti(t) { const im = t?.image; if (!im?.getContext) return null; let q = LETTE.get(im); if (!q || q.v !== t.version) { q = { v: t.version, w: im.width, h: im.height, d: qui(im) }; LETTE.set(im, q) } return q }
