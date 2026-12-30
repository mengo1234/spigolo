// Rilegge i punti di una tela fuori dal filo del gioco (tele-lette.js): qui aspettare la scheda non ferma nessuno.
onmessage = ({ data: { id, b } }) => {
  try { const c = new OffscreenCanvas(b.width, b.height), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(b, 0, 0); b.close(); const d = x.getImageData(0, 0, c.width, c.height).data; postMessage({ id, d }, [d.buffer]) } catch (e) { postMessage({ id, no: String(e?.message ?? e) }) }
}
