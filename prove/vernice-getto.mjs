// Il getto resta un filo unito attaccato alla bocca, da fermi e in corsa, anche con pochi quadri al secondo. node prove/vernice-getto.mjs
import * as THREE from 'three'
import { VerniceInGioco } from '../src/vernice-gioco.js'
let male = 0
// come nel gioco: vernice.passo, poi arma con la bocca della posa di prima, poi la posa nuova
for (const [vs, fps] of [[0, 90], [0, 30], [8, 60], [14.6, 60], [14.6, 22], [22, 30]]) {
  const quota = (x, z) => 0.25 * z, G = new VerniceInGioco({ mondo: { scena: new THREE.Scene() }, gente: { lista: [] }, quota, dice() {} }); G.crea()
  const dt = 1 / fps, d = { x: 0, z: 0, y: 0, v: vs, rotta: 0 }; let posa = { z: 0, y: 1 }, R = [], S = [], B = [], L = [], X = []
  for (let i = 0; i * dt < 3; i++) { d.z -= vs * dt; d.y = 0.25 * d.z; G.passo(dt, d); G.getto({ bocca: { x: 0, y: posa.y, z: posa.z }, dir: { x: 0, y: -0.05, z: -1 }, dt, quanta: 1, vx: 0, vz: -vs }); posa = { z: d.z, y: 1 + d.y }
    if (i * dt < 1.5) continue; const V = G.V, g = V.volo.filter((q) => q.getto && !q.figlia), n = g.map((q) => posa.z - q.z).sort((a, b) => a - b); B.push(n[0]); // quanto del getto nei primi 5 metri è filo unito
    let c = 0; for (const q of g) { const e = q.dopo ?? (q === V.ultima ? V.foce : null); if (e && posa.z - q.z < 5) c += Math.abs(q.z - e.z) } R.push(Math.min(1, c / 5)); S.push(n.filter((x) => x < 5).length); L.push(n.at(-1)); X.push(V.volo.length) }
  const m = (a) => (a.reduce((x, y) => x + y, 0) / a.length).toFixed(2), va = +m(R) > 0.7 && Math.max(...B) < 0.35; if (!va) male++; console.log(`${va ? 'ok ' : 'NO '} ${vs} m/s ${fps} fps · filo unito nei primi 5 m ${m(R)} · palle ${m(S)} · primo distacco dalla bocca ${m(B)} (max ${Math.max(...B).toFixed(2)}) · arriva a ${m(L)} · in volo ${m(X)} (max ${Math.max(...X)})`)
}
process.exit(male ? 1 : 0)
