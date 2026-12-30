// I punti di una tela dipinta, per chi ne copia i colori sui vertici (gente-media.js).
// Le tele stanno sulla scheda: getImageData aspetta che la scheda finisca tutto quello che ha in coda, e il gioco sta fermo. Arrivando in paese, sui Mac, una persona sola è costata undici secondi.
//   await leggi(tela, …)   le fa rileggere da un operaio, senza fermare niente: prima di cucire
//   punti(trama)           i punti già letti { w, h, d }. Se nessuno li aveva chiesti, o la tela è cambiata, li rilegge lì per lì come prima
const LETTE = new WeakMap(), CORSO = new WeakMap(), attese = new Map(); let operaio, n = 0
const tela = (t) => (t?.image?.getContext ? t.image : null)
export function punti(t) {
  const im = tela(t); if (!im) return null; let q = LETTE.get(im)
  if (!q || q.v !== t.version) { q = { v: t.version, w: im.width, h: im.height, d: im.getContext('2d').getImageData(0, 0, im.width, im.height).data }; LETTE.set(im, q) } return q
}
/** L'operaio non parte, o si ferma: chi aspettava rilegge da sé. */
const molla = () => { operaio?.terminate(); operaio = null; for (const si of attese.values()) si(null); attese.clear() }
function chiama() {
  if (operaio !== undefined) return operaio; if (typeof Worker === 'undefined' || typeof createImageBitmap === 'undefined' || typeof OffscreenCanvas === 'undefined') return (operaio = null)
  try { operaio = new Worker(new URL('./tele-lette.worker.js', import.meta.url), { type: 'module' }); operaio.onerror = molla; operaio.onmessage = ({ data }) => { attese.get(data.id)?.(data.d ?? null); attese.delete(data.id) } } catch { operaio = null }
  return operaio
}
async function una(t, im) {
  const v = t.version, w = im.width, h = im.height, b = await createImageBitmap(im), O = chiama(); if (!O) return b.close() // la copia si prende subito: chi ridipinge dopo cambia la versione
  const d = await new Promise((si) => { const id = n++; attese.set(id, si); O.postMessage({ id, b }, [b]) }); if (d) LETTE.set(im, { v, w, h, d })
}
export function leggi(...trame) {
  return Promise.all([...new Set(trame)].map((t) => {
    const im = tela(t); if (!im || LETTE.get(im)?.v === t.version || !chiama()) return null; const gia = CORSO.get(im); if (gia?.v === t.version) return gia.p
    const p = una(t, im).catch(() => {}).finally(() => { if (CORSO.get(im)?.p === p) CORSO.delete(im) }); CORSO.set(im, { v: t.version, p }); return p
  }))
}
