// Quanto si muovono alberi, mughi ed erba col vento, per prove/amalgama.mjs: FAI=/prove/vegetazione-vento.js [METEO=bufera] [FOLATA=…] node prove/amalgama.mjs cartella 05,14
// In un paio di secondi di vento (niente sciatore, macchina ferma) prende dodici fotogrammi. A sinistra il primo, a destra dove il quadro è cambiato: nero = fermo.
import { VENTO } from '/src/vento.js'
import { ARIA_BOSCO } from '/src/alberi.js'
export default async function (M, sc, c) {
  const V = sc.meteoAp.vento, dt = 1 / 30, W = 960; let t = 50; const e = sc.r.domElement, H = Math.round(W * e.height / e.width), scatta = () => (sc.ritrae ? sc.ritrae() : sc.r.render(M.scena, c))
  const f = Object.assign(document.createElement('canvas'), { width: W * 2, height: H }), g = f.getContext('2d', { willReadFrequently: true }), qui = { x: c.position.x, y: c.position.y - 2, z: c.position.z }, min = new Uint8Array(W * H).fill(255), max = new Uint8Array(W * H)
  if (M.cielo) M.cielo.auto = false; for (const o of [sc.meteoAp.m, sc.meteoAp.u && sc.meteoAp.fiocchi]) if (o) o.visible = false
  const passo = () => { t += dt; V.qui = V.meta = 1; V.aggiorna(dt, c, t); V.m.visible = false; M.aggiorna(c, qui, t) }; for (let k = 0; k < 90; k++) passo(); let primo
  for (let n = 0; n < 12; n++) { for (let k = 0; k < 6; k++) passo(); scatta(); g.drawImage(e, 0, 0, W, H); const d = g.getImageData(0, 0, W, H); primo ??= d; for (let i = 0; i < W * H; i++) { const v = d.data[i * 4 + 1]; if (v < min[i]) min[i] = v; if (v > max[i]) max[i] = v } }
  const o = g.createImageData(W, H); let mossi = 0; for (let i = 0; i < W * H; i++) { const v = max[i] - min[i]; if (v > 24) mossi++; o.data[i * 4] = o.data[i * 4 + 1] = o.data[i * 4 + 2] = Math.min(255, v * 2); o.data[i * 4 + 3] = 255 }
  g.putImageData(primo, 0, 0); g.putImageData(o, W, 0); g.fillStyle = '#fff'; g.font = '22px sans-serif'; g.fillText(`brezza ${VENTO.brezza.toFixed(2)}, folata ${VENTO.qui.toFixed(2)}, vento sul bosco ${ARIA_BOSCO.uVento.value}: si muove il ${(100 * mossi / W / H).toFixed(1)}% del quadro`, W + 12, 30)
  window.FOGLIO = f.toDataURL('image/jpeg', 0.92)
}
