// I tre secondi di sciata: la discesa vera (prove/corpo-moto.js, fisica del gioco) registrata osso per osso, poi la tela che la segue.
// Si simula attorno al bacino: la strada fatta diventa peso apparente (gravità meno accelerazione) e aria contro. ARIA: quanta se ne sente (m/s al massimo).
import * as T from 'three'
import { tu, adesso, giri, tutte, versoOssa } from './scena.mjs'
const { Moto, SCENE } = await import('../../prove/corpo-moto.js') // dopo scena.mjs, che prepara Node al gioco
export function registra(nome = 'sci-curve', secondi = 3) {
  const M = new Moto(tu, nome), F = []; while (M.t < SCENE[nome].da - 1e-6) M.passo()
  for (let f = 0; f < secondi * 60; f++) { M.passo(); const b = tu.atleta.B.Pelvis.getWorldPosition(new T.Vector3()), R = adesso(); F.push({ b, R, giri: giri(), t: M.t, ossa: f ? null : tutte.map((x) => ({ q: x.quaternion.clone(), p: x.position.clone() })), g: tu.gruppo.matrixWorld.clone() }) }
  const li = F.map((_, i) => { const p = new T.Vector3(); let n = 0; for (let k = -4; k <= 4; k++) { p.add(F[Math.min(F.length - 1, Math.max(0, i + k))].b); n++ } return p.divideScalar(n) }), dt = 1 / 60
  F.forEach((q, i) => { const a = li[Math.max(0, i - 1)], c = li[Math.min(li.length - 1, i + 1)], o = li[i]; q.vel = c.clone().sub(a).divideScalar(dt * (Math.min(li.length - 1, i + 1) - Math.max(0, i - 1))); q.acc = i && i < li.length - 1 ? c.clone().add(a).addScaledVector(o, -2).divideScalar(dt * dt).clampLength(0, 14) : new T.Vector3(); const m = new T.Matrix4().makeTranslation(-q.b.x, -q.b.y, -q.b.z); q.R = q.R.map((x) => m.clone().multiply(x)); q.R.giri = q.giri })
  return F
}
