// I bastoncini di chi scia in pista: piantata, carico, rilascio, richiamo. node prove/misura-bastoni-npc.mjs
// Il puntale è a 1,113 m (per la taglia) dalla presa: mentre tocca la neve deve restare dov'è, senza entrarci né scorrere.
import { Vector3 } from 'three'
import { sciatore } from './figurante-pista.mjs'
import { arcoPista } from './arco-pista.mjs'
import { tecnica } from '../src/tecnica.js'
const M = { destra: 0, sinistra: 1, uovo: 2, puntaS: 11, puntaD: 12, plow: 13, condD: 14, condS: 15, alto: 16, busD: 17, busS: 18 }
const T = [], su = new Vector3(), presa = new Vector3(), dir = new Vector3()
export function discesa(liv, i, hz, secondi = 2 * [10, 4, 2.4][liv]) {
  const { o, n, vai } = sciatore(i, liv), dt = 1 / hz, w = n.maglie[0].morphTargetInfluences, R = { tocchi: 0, piantate: 0, scorre: 0, sotto: 0, manca: 9, svelto: 0, mano: 0, polso: 0 }
  const giu = [null, null], prima = [null, null], mani = [null, null], era = [0, 0]
  for (let f = -hz; f < secondi * hz; f++) {
    const a = arcoPista(liv, Math.max(0, f / hz)); const [c, punta, plow, , altro] = a.mosse; Object.assign(n, a.n); w.fill(0)
    w[M.destra] = Math.max(0, c); w[M.sinistra] = Math.max(0, -c); w[M.puntaS] = Math.max(0, -punta) * tecnica(n).pianta; w[M.puntaD] = Math.max(0, punta) * tecnica(n).pianta; w[M.plow] = plow
    for (const k in altro) if (k in M) w[M[k]] = altro[k]
    vai(dt); if (f < 0) continue
    for (const j of [0, 1]) {
      const m = o.aste.m[j]; presa.setFromMatrixPosition(m); dir.set(0, -1, 0).transformDirection(m); const p = su.copy(presa).addScaledVector(dir, 1.113 * o.k).clone(), W = p.clone().add(n.g.position)
      R.sotto = Math.max(R.sotto, -p.y); const vuole = w[j ? M.puntaD : M.puntaS] > .3; if (vuole) R.manca = Math.min(R.manca, p.y)
      if (p.y < .012) { R.tocchi++; if (giu[j]) R.scorre = Math.max(R.scorre, Math.hypot(W.x - giu[j].x, W.z - giu[j].z)); else { giu[j] = W; R.piantate++ } } else giu[j] = null
      if (prima[j]) { const v = p.distanceTo(prima[j]) * hz; R.svelto = Math.max(R.svelto, v); const vm = presa.distanceTo(mani[j]) * hz; R.mano = Math.max(R.mano, vm); if (f % (hz / 30) === 0) { R.polso = Math.max(R.polso, Math.abs(vm - era[j])); era[j] = vm } }
      prima[j] = p; mani[j] = presa.clone()
    }
  }
  return R
}
if (process.argv[1]?.endsWith('misura-bastoni-npc.mjs')) {
  console.log('| Livello | persona | tecnica | pianta | hz | piantate | puntale più basso nel gesto cm | sotto neve cm | scorre a terra cm | puntale m/s | mano m/s | strappo mano m/s in 1/30 s |\n|' + '---|'.repeat(12))
  for (const liv of [1, 2]) for (const i of [1, 2, 4, 5]) for (const hz of [30, 60, 120]) { const R = discesa(liv, i, hz), t = tecnica({ i, liv, tipo: ['prudente', 'tranquillo', 'esperto'][liv] }); console.log('|', [liv, i, t.nome, t.pianta.toFixed(2), hz, R.piantate, (R.manca * 100).toFixed(1), (R.sotto * 100).toFixed(1), (R.scorre * 100).toFixed(1), R.svelto.toFixed(1), R.mano.toFixed(1), R.polso.toFixed(2)].join(' | '), '|') }
}
