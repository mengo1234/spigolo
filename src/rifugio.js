// Il rifugio che serve, costruito al primo sguardo: i modelli stanno in rifugi-veri.js, gli attrezzi in edile.js.
import * as THREE from 'three'
import { materiali } from './edile.js'
import { disegniAPassi } from './disegni.js'
import { VERI } from './rifugi-veri.js'

/** Ogni rifugio il suo modello; un nome sconosciuto usa la capanna generica dei pendii d'allenamento.
 *  A passi: prima i disegni che mancano, poi un pezzo dell'edificio per volta; l'ultimo passo dà il gruppo finito. */
export function* rifugioAPassi(nome = null) {
  const R = new THREE.Group(), modelli = {}; yield* disegniAPassi()
  const mostra = (k) => { for (const [n, m] of Object.entries(modelli)) m.visible = n === k; R.userData.terra = modelli[k].userData.terra; R.userData.distanza = modelli[k].userData.distanza }
  const monta = function* (nome) { const k = VERI[nome] ? nome : 'capanna'; if (!modelli[k]) R.add((modelli[k] = yield* VERI[k](materiali()))); mostra(k) }
  R.userData.scegli = (nome) => { for (const _ of monta(nome)) void _ }
  yield* monta(nome); return R
}
/** Tutto in una volta. */
export function creaRifugio(nome = null) { const passi = rifugioAPassi(nome); let q = passi.next(); while (!q.done) q = passi.next(); return q.value }
