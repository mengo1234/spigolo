// Il rifugio che serve, costruito al primo sguardo: i modelli stanno in rifugi-veri.js, gli attrezzi in edile.js.
import * as THREE from 'three'
import { materiali } from './edile.js'
import { VERI } from './rifugi-veri.js'

/** Ogni rifugio il suo modello; un nome sconosciuto usa la capanna generica dei pendii d'allenamento. */
export function creaRifugio(nome = null) {
  const R = new THREE.Group(), modelli = {}
  R.userData.scegli = (nome) => {
    const k = VERI[nome] ? nome : 'capanna'
    if (!modelli[k]) R.add((modelli[k] = VERI[k](materiali())))
    for (const [n, m] of Object.entries(modelli)) m.visible = n === k
    R.userData.terra = modelli[k].userData.terra; R.userData.distanza = modelli[k].userData.distanza
  }
  R.userData.scegli(nome)
  return R
}
