// Apre una foto della pelle e la comprime per la scheda, fuori dal filo del gioco (bc7.js). Risponde { id, mips } oppure { id, no } se questa scheda non legge il BC7.
import { comprimi } from './bc7.js'
let legge = null
const saLeggere = () => { if (legge === null) try { const g = new OffscreenCanvas(1, 1).getContext('webgl2'); legge = !!g?.getExtension('EXT_texture_compression_bptc'); g?.getExtension('WEBGL_lose_context')?.loseContext() } catch { legge = false } return legge }
self.onmessage = async ({ data: { id, url, che } }) => {
  try {
    if (!saLeggere()) return self.postMessage({ id, no: 'bptc' })
    const r = await fetch(url); if (!r.ok) throw new Error(url + ': ' + r.status)
    const b = await createImageBitmap(await r.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }), c = new OffscreenCanvas(b.width, b.height), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(b, 0, 0)
    const mips = comprimi(x.getImageData(0, 0, b.width, b.height).data, b.width, b.height, che); b.close(); self.postMessage({ id, mips }, mips.map((m) => m.data.buffer))
  } catch (e) { self.postMessage({ id, no: String(e?.message ?? e) }) }
}
