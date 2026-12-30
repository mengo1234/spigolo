// Il tabellone luminoso degli impianti dice la verità anche quando tira vento. Sta nella tela comune di tutte le stampe (sostanze.js), che è grande:
// si ridisegna solo il suo riquadro e solo quello si manda alla scheda, quando un impianto cambia stato.
import * as THREE from 'three'
import { tipografia } from './sostanze.js'
import { dipingiLed } from './cartelli.js'
let tela = null, mappa = null
export function aggiornaLed(r, impianti) {
  const T = tipografia(), z = T.zone.get('ledImpianti'); if (!z || !r?.properties?.get(T.mappa).__webglTexture) return false // non c'è, o non è ancora sulla scheda: si riprova al prossimo cambio
  const grande = T.mappa.image, L = grande.width, A = grande.height, x0 = Math.round(z.u0 * L) - 1, y0 = Math.round((1 - z.v1) * A) - 1, w = Math.round((z.u1 - z.u0) * L) + 2, h = Math.round((z.v1 - z.v0) * A) + 2
  if (!tela) { tela = document.createElement('canvas'); tela.width = w; tela.height = h; mappa = new THREE.CanvasTexture(tela); mappa.colorSpace = THREE.SRGBColorSpace; mappa.generateMipmaps = false; mappa.minFilter = THREE.LinearFilter }
  const c = tela.getContext('2d'); c.save(); c.scale(w / 320, h / 280); dipingiLed(impianti)(c); c.restore(); grande.getContext('2d').drawImage(tela, x0, y0) // anche nella copia di casa: se la tela grande risale intera resta giusta
  if (r.properties.get(T.mappa).__webglTexture.stretta) { T.mappa.needsUpdate = true; return true } // sul telefono è stretta (strizza.js) e un riquadro da solo non ci si copia: risale tutta, e cambia di rado
  mappa.needsUpdate = true; r.copyTextureToTexture(mappa, T.mappa, null, new THREE.Vector2(x0, A - y0 - h)); return true
}
