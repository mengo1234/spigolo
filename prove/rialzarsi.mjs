// node prove/rialzarsi.mjs  •  Chi è a terra: si raccoglie sul fianco, preme con le mani, si alza. Senza browser. Pendii, passi di tempo, corpi e cadute diverse.
import { readFile } from 'node:fs/promises'
import { carica, INDICE as I } from '../src/persone-corpo.js'
import { Posa } from '../src/persone-ossa.js'
import { Corpo, AZIONI } from '../src/movimenti.js'
import { spingi } from '../src/cadere.js'
import { rialzati } from '../src/rialzarsi.js'
import { atletiPronti } from '../src/atleta.js'
await atletiPronti.catch((e) => { if (!e.message.includes('BASE_URL')) throw e })
const rete = globalThis.fetch; try { globalThis.fetch = async (f) => new Response(await readFile('public' + f)); await carica() } finally { globalThis.fetch = rete }
const PUNTI = ['Pelvis', 'Head', 'L_Hand', 'R_Hand', 'L_Calf', 'R_Calf', 'L_Foot', 'R_Foot', 'L_Forearm', 'R_Forearm'], U = {}; let male = 0, conta = 0, W = { sotto: 0, salto: 0, mano: 0, scivola: 0 }
for (const dt of [1 / 120, 1 / 60, 1 / 25]) for (const pend of [0, .2, -.2, .35]) for (let seme = 1; seme <= 8; seme++) {
  const c = new Corpo(new Posa({}, seme % 2 ? 1 : .93), seme * 1.37), suolo = c.suolo = (x, z) => -z * pend, attesa = seme === 3 ? 2 : 0; c.x = c.z = c.y = c.giro = 0; for (let i = 0; i < 1 / dt; i++) { AZIONI.sta(c, i * dt, {}); c.quadro(dt, 0) }
  const an = seme * 2.1; spingi(c, { x: Math.sin(an), z: Math.cos(an), forza: 3 }); c.fermi = true; for (let t = 0; t < 5; t += dt) { c.cade.avanti(c, dt, suolo); c.quadro(dt, 0) }
  const m = c.cade.finita(c); c.cade = null; rialzati(c, m, { attesa }); c.fermi = false; const o = { sotto: [0], salto: [0], mano: [0], scivola: [0] }, piu = (k, v, d) => { if (v > o[k][0]) o[k] = [v, d] }; let pr = null, posa = 0
  for (let t = 0, T = c.leva.T, L = c.leva; t < T + .3; t += dt) { AZIONI.sta(c, t, {}); c.quadro(dt, 0); const P = {}
    for (const k of PUNTI) { c.posa.punto(U, k); P[k] = [U.x, U.y, U.z]; const h = U.y - suolo(U.x, U.z); piu('sotto', -h, `${k} ${t.toFixed(2)}/${T.toFixed(2)}`); if (pr) piu('salto', Math.hypot(...P[k].map((x, i) => x - pr[k][i])) / dt, `${k} ${t.toFixed(2)}`); if (m > 0 && t > .9 && t < L.prima) { if (/Hand/.test(k)) { piu('mano', Math.abs(h - .06), k); if (pr) piu('scivola', Math.hypot(P[k][0] - pr[k][0], P[k][2] - pr[k][2]) / dt, k) } if (k === 'Pelvis' && h > .3 || /Calf/.test(k) && h > .24) posa = `${k} ${h.toFixed(2)}` } } pr = P }
  conta++; const e = Object.entries({ sotto: .10, salto: 10 /* resta un ginocchio, per un quadro, quando il piede passa accanto all’anca */, mano: .06, scivola: .08 }).filter(([k, x]) => o[k][0] > x).map(([k]) => `${k} ${o[k][0].toFixed(3)} (${o[k][1]})`); if (posa) e.push('non poggia: ' + posa); if (pr.Head[1] - suolo(pr.Head[0], pr.Head[2]) < 1.2) e.push('non in piedi'); for (const k in W) W[k] = Math.max(W[k], o[k][0]); if (e.length) { male++; console.log('NO', `seme ${seme} pend ${pend} dt ${dt.toFixed(3)} ${m > 0 ? 'prono' : 'supino'}`, e.join(', ')) }
}
console.log(conta, 'prove · peggiori:', JSON.stringify(W, (k, v) => typeof v === 'number' ? +v.toFixed(3) : v), male ? `· ${male} da sistemare` : '· tutto giusto'); process.exit(male ? 1 : 0)
