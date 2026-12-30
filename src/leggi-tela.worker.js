// Riporta indietro i punti di una tela: se sta sulla scheda grafica l'attesa la fa lui, non chi disegna i fotogrammi.
onmessage = ({ data: { id, foto } }) => {
  try { const { width: w, height: h } = foto, x = new OffscreenCanvas(w, h).getContext('2d', { willReadFrequently: true }); x.drawImage(foto, 0, 0); foto.close(); const d = x.getImageData(0, 0, w, h).data; postMessage({ id, d }, [d.buffer]) } catch (e) { postMessage({ id, errore: String(e) }) }
}
