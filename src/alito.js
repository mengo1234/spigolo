// Il fiato che si vede al freddo: una nuvoletta piccola davanti alla bocca, quando il petto si sgonfia e quando si parla. Usa le nuvole di neve che ci sono già.
import { Spruzzi, NUVOLA } from './spruzzi.js'
import * as THREE from 'three'
const P = new THREE.Vector3(), Q = new THREE.Vector3()
/** fumo: Nevischio. testa: l'osso o il gruppo della testa, che guarda verso −z. chi: { fiato 0..1, resto } di volto-vivo.js. */
export function alito(fumo, dt, testa, chi, gelo) {
  if (gelo < 0.12) return; const f = chi.fiato; chi.resto = f > 0.12 ? Math.min(2, (chi.resto ?? 0) + dt * (3 + 13 * f) * (0.5 + 0.5 * gelo)) : 0
  if (chi.resto < 1) return; testa.updateWorldMatrix(true, false); testa.localToWorld(P.set(0, -0.105, -0.135)); testa.localToWorld(Q.set(0, -0.135, -0.235)).sub(P).normalize()
  while (chi.resto >= 1) { chi.resto--; const v = 0.35 + 0.55 * f * Math.random(), s = () => (Math.random() - 0.5) * 0.12; Spruzzi.prototype.lancia.call(fumo, P.x, P.y, P.z, Q.x * v + s(), Q.y * v + 0.07 + s() * 0.5, Q.z * v + s(), 0.020 + 0.018 * f, NUVOLA, P.y - 1.5, 0.10 + 0.13 * gelo * (0.4 + 0.6 * f), 1.5) }
}
