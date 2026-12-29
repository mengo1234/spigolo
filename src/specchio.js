// Lo specchio: la tua sagoma letta dalla fotocamera, con la parte da correggere in rosso.
import { P } from './corpo.js'
const OSSA = [['busto', P.spallaS, P.spallaD], ['busto', P.spallaS, P.ancaS], ['busto', P.spallaD, P.ancaD], ['busto', P.ancaS, P.ancaD], ['mani', P.spallaS, P.gomitoS], ['mani', P.gomitoS, P.polsoS], ['mani', P.spallaD, P.gomitoD], ['mani', P.gomitoD, P.polsoD], ['gambaS', P.ancaS, P.ginocchioS], ['gambaS', P.ginocchioS, P.cavigliaS], ['gambaD', P.ancaD, P.ginocchioD], ['gambaD', P.ginocchioD, P.cavigliaD], ['gambaS', P.talloneS, P.puntaS], ['gambaD', P.talloneD, P.puntaD]]

export function disegnaSpecchio(tela, video, corpo, { parte = null, bene = false, video: mostraVideo = true, riempi = false, specchia = true } = {}) {
  const dpr = Math.min(devicePixelRatio, 2), w = tela.clientWidth, h = tela.clientHeight; if (!w) return
  if (tela.width !== Math.round(w * dpr)) { tela.width = Math.round(w * dpr); tela.height = Math.round(h * dpr) }
  const x = tela.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h)
  const a = corpo?.aspetto ?? ((video?.videoWidth / video?.videoHeight) || 16 / 9)
  // Nel riquadro piccolo segue la persona; a tutto schermo mostra l'inquadratura intera.
  let sc = riempi ? Math.min(w / a, h) : h, ox = w / 2
  if (!riempi && corpo) ox = w / 2 - ((corpo.img[P.ancaS].x + corpo.img[P.ancaD].x) / 2) * sc * (specchia ? 1 : -1)
  const X = (q) => ox + q.x * sc * (specchia ? 1 : -1), Y = (q) => h / 2 - q.y * sc
  if (mostraVideo && video?.readyState >= 2) { x.save(); if (specchia) { x.translate(ox, 0); x.scale(-1, 1); x.translate(-ox, 0) } x.drawImage(video, ox - sc * a / 2, h / 2 - sc / 2, sc * a, sc); x.restore(); x.fillStyle = 'rgba(8,26,48,.34)'; x.fillRect(0, 0, w, h) }
  if (!corpo) return
  const p = corpo.img, sp = Math.max(3, Math.min(w, h) * (riempi ? 0.013 : 0.03)); x.lineCap = 'round'
  const acceso = (o) => parte && (parte === o || (parte === 'gambe' && o.startsWith('gamba')) || parte === 'tutto')
  for (const pass of [0, 1]) for (const [o, i, j] of OSSA) {
    if (Math.min(p[i].v, p[j].v) < 0.35) continue
    x.strokeStyle = pass ? (acceso(o) ? (bene ? '#2fd37a' : '#ff3b2f') : '#fff') : 'rgba(6,20,38,.55)'; x.lineWidth = pass ? sp * (acceso(o) ? 1.6 : 1) : sp * 2
    x.beginPath(); x.moveTo(X(p[i]), Y(p[i])); x.lineTo(X(p[j]), Y(p[j])); x.stroke()
  }
  x.fillStyle = '#fff'; x.beginPath(); x.arc(X(p[P.naso]), Y(p[P.naso]), sp * 2.6, 0, 7); x.fill()
}
