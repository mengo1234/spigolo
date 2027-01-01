// Il rifugio che serve, costruito al primo sguardo: i modelli stanno in rifugi-veri.js, gli attrezzi in edile.js, chi li monta in fabbrica.js.
import * as THREE from 'three'
import { edificio } from './fabbrica.js'
import { disegniAPassi } from './disegni.js'
import { StubnViva, NOME } from './stubn-viva.js'
import { NegozioMerce } from './negozio-merce.js'
import { NegozioStanza } from './negozio-stanza.js'

/** Ogni rifugio il suo modello; un nome sconosciuto usa la capanna generica dei pendii d'allenamento.
 *  A passi: prima i disegni che mancano, poi una maglia per volta; l'ultimo passo dà il gruppo finito. `next(true)`: tutto adesso. */
export function* rifugioAPassi(nome = null, subito = false) {
  const R = new THREE.Group(), modelli = {}
  const mostra = (k) => { for (const [n, m] of Object.entries(modelli)) m.visible = n === k; R.userData.terra = modelli[k].userData.terra; R.userData.distanza = (...a) => { modelli[k].userData.quota = R.userData.quota; modelli[k].userData.distanza(...a) } }
  const monta = function* (nome, subito) { const k = nome ?? 'capanna'; if (!modelli[k]) R.add((modelli[k] = yield* edificio({ tipo: 'rifugio', nome: k }, subito))); mostra(k) }
  R.userData.scegli = (nome) => { for (const _ of monta(nome, true)) void _ }
  for (const _ of disegniAPassi()) subito = (yield) || subito
  yield* monta(nome, subito)
  if (nome === NOME) { const viva = new StubnViva(R), merce = new NegozioMerce(R), stanza = new NegozioStanza(R), pezzi = R.userData.distanza; R.userData.distanza = (d, x, z) => { pezzi(d, x, z); viva.distanza(d); stanza.distanza(d, x, z); merce.distanza(d, stanza.dietro) } } // da vicino, dietro ai vetri, la stanza vera
  return R
}
/** Tutto in una volta. */
export function creaRifugio(nome = null) { const passi = rifugioAPassi(nome, true); let q = passi.next(true); while (!q.done) q = passi.next(true); return q.value }
