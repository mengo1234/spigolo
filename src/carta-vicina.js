// Nel mondo aperto ci sono due carte del sole. Quando la seconda è attiva, in luce.js
// «fuori» vale 1 oltre ±.37 dal centro: nessun punto legge più la carta vicina.
// Conserviamo anche i vicini richiesti dal filtro, senza spostare un solo campione.
// Se cambia il programma della luce si torna a disegnare la carta intera.
import { ShaderChunk } from 'three'
import { TELEFONO } from './edifici-livelli.js'

const bordo = 0.13
const filtroNoto = () => ShaderChunk.lights_fragment_begin.includes('c1 > 0.0 ? smoothstep( .27, .37, bordo )') &&
  ShaderChunk.lights_fragment_begin.includes('if ( fuori < 1.0 ) om = getShadow( directionalShadowMap[ 0 ]') &&
  ShaderChunk.shadowmap_pars_fragment.includes('p1 = ( insS / w1 + 1. ) / insM * shadowRadius')

// Il disegnatore di three.js chiama updateMatrices dopo aver preparato la carta,
// prima di pulirla. Al cambio di luce o di misura ripartiamo sempre dal campo intero.
export function limitaCarta(vicina, lontana, prova) {
  if (TELEFONO || !filtroNoto()) return
  const s = vicina.shadow, aggiorna = s.updateMatrices
  s.updateMatrices = function (luce, camera) {
    aggiorna.call(this, luce, camera)
    const m = this.map, c = this.camera
    if (!m) return
    const n = m.width
    // Il filtro centra su un vicino (scarto <= 1), si spinge al massimo di 4/3
    // del raggio e legge anche il punto adiacente. Altri quattro per gli arrotondamenti.
    const margine = Math.ceil(6 + this.radius * 4 / 3), via = Math.floor(bordo * n) - margine
    const usa = !prova.intera && lontana.shadow.intensity > 0 && lontana.visible && lontana.castShadow &&
      vicina.parent && vicina.parent === lontana.parent && camera && lontana.layers.test(camera.layers) &&
      m.depthTexture?.compareFunction != null && n === m.height && n === this.mapSize.x && n === this.mapSize.y &&
      c.isOrthographicCamera && c.zoom === 1 && !c.view?.enabled && c.left === -c.right && c.top === c.right && c.bottom === c.left && via > 0
    m.scissorTest = !!usa
    if (!usa) { m.scissor.set(0, 0, m.width, m.height); return }
    m.scissor.set(via, via, n - 2 * via, n - 2 * via)
    // Non mandare neanche i vertici delle maglie interamente fuori. Due metri
    // in più per il vento e la neve. Matrici, viewport e distanze restano identici.
    const p = this.getFrustum().planes, salto = Math.max(0, 2 * c.right * via / n - 2)
    for (let i = 0; i < 4; i++) p[i].constant -= salto
  }
}
