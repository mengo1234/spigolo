// Le foto delle teste nuove sulla scheda grafica. Se la scheda legge il BC7 le comprime un operaio a parte: 5,3 MB invece di 21,3 per ogni foto da 2048, stessa misura.
// Se non lo legge resta la foto intera. Chi non sa nulla di tutto questo riceve comunque una trama di three.js.
import * as THREE from 'three'
const TL = new THREE.TextureLoader(), OPERAI = [], attese = new Map(); let n = 0, spento = typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined'
const operaio = (i) => { if (!OPERAI[i]) { const w = OPERAI[i] = new Worker(new URL('./bc7.worker.js', import.meta.url), { type: 'module' }); w.onmessage = ({ data }) => { attese.get(data.id)?.(data); attese.delete(data.id); riposo() }; w.onerror = () => { spento = true; for (const f of attese.values()) f({ no: 'operaio' }); attese.clear() } } return OPERAI[i] }
let T = 0; const riposo = () => { clearTimeout(T); if (!attese.size) T = setTimeout(() => { if (!attese.size) for (const w of OPERAI.splice(0)) w?.terminate() }, 8000) } // finito il lavoro l'operaio va a casa
/** Le misure compresse di una foto, o null se la scheda non legge il BC7. lato: la rimpicciolisce prima. */
async function chiedi(url, che, lato) {
  if (spento) return null; const id = n++, d = await new Promise((k) => { attese.set(id, k); try { operaio(id % 2).postMessage({ id, url: new URL(url, location.href).href, che, lato }) } catch { attese.delete(id); spento = true; k({}) } })
  if (d.no === 'bptc') spento = true; return d.mips ?? null
}
/** Più foto della stessa misura in una trama a strati (sampler2DArray), per chi disegna tante teste con un materiale solo. Torna null se la scheda non legge il BC7: allora si usa la strada di prima. 1,3 MB a foto da 1024, 5,3 da 2048. */
export async function strati(urls, che, lato = 1024) {
  const L = await Promise.all(urls.map((u) => chiedi(u, che, lato))); if (L.some((x) => !x)) return null
  const M = L[0].map((m, k) => { const l = m.data.length, d = new Uint8Array(l * L.length); L.forEach((x, i) => d.set(x[k].data, i * l)); return { data: d, width: m.width, height: m.height } })
  const t = new THREE.CompressedArrayTexture(M, M[0].width, M[0].height, L.length, THREE.RGBA_BPTC_Format, THREE.UnsignedByteType); t.colorSpace = che === 'colore' ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 8; t.generateMipmaps = false; t.needsUpdate = true; return t
}
/** Una foto pronta per il materiale. che: 'colore' | 'rilievo'. */
export async function pellicola(url, che) {
  const veste = (t) => { t.flipY = false; t.anisotropy = 8; t.colorSpace = che === 'colore' ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.name = url.split('/').pop(); return t }
  const m = await chiedi(url, che); if (m) { const t = veste(new THREE.CompressedTexture(m, m[0].width, m[0].height, THREE.RGBA_BPTC_Format, THREE.UnsignedByteType)); t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true; return t }
  return veste(await TL.loadAsync(url))
}
