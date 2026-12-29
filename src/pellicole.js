// Le foto delle teste nuove sulla scheda grafica. Se la scheda legge il BC7 le comprime un operaio a parte: 5,3 MB invece di 21,3 per ogni foto da 2048, stessa misura.
// Se non lo legge resta la foto intera. Chi non sa nulla di tutto questo riceve comunque una trama di three.js.
import * as THREE from 'three'
const TL = new THREE.TextureLoader(), OPERAI = [], attese = new Map(); let n = 0, spento = typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined'
const operaio = (i) => { if (!OPERAI[i]) { const w = OPERAI[i] = new Worker(new URL('./bc7.worker.js', import.meta.url), { type: 'module' }); w.onmessage = ({ data }) => { attese.get(data.id)?.(data); attese.delete(data.id); riposo() }; w.onerror = () => { spento = true; for (const f of attese.values()) f({ no: 'operaio' }); attese.clear() } } return OPERAI[i] }
let T = 0; const riposo = () => { clearTimeout(T); if (!attese.size) T = setTimeout(() => { if (!attese.size) for (const w of OPERAI.splice(0)) w.terminate() }, 8000) } // finito il lavoro l'operaio va a casa
/** Una foto pronta per il materiale. che: 'colore' | 'rilievo'. */
export async function pellicola(url, che) {
  const veste = (t) => { t.flipY = false; t.anisotropy = 8; t.colorSpace = che === 'colore' ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.name = url.split('/').pop(); return t }
  if (!spento) {
    const id = n++, d = await new Promise((k) => { attese.set(id, k); try { operaio(id % 2).postMessage({ id, url: new URL(url, location.href).href, che }) } catch { attese.delete(id); spento = true; k({}) } })
    if (d.mips) { const m = d.mips, t = veste(new THREE.CompressedTexture(m, m[0].width, m[0].height, THREE.RGBA_BPTC_Format, THREE.UnsignedByteType)); t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true; return t }
    if (d.no === 'bptc') spento = true
  }
  return veste(await TL.loadAsync(url))
}
