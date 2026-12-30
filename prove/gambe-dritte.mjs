// Le cosce non si avvitano: camminando e voltandosi a lungo, la parte davanti del calzone resta davanti (le righe del fianco restano sul fianco).
// Si misura di quanti gradi la coscia e lo stinco sono girati attorno al proprio asse, rispetto a una gamba posata da capo nello stesso punto.
import { carica, INDICE as I } from '../src/persone-corpo.js'
import { readFile } from 'node:fs/promises'
import { vesti } from '../src/persone-guardaroba.js'
import { Posa } from '../src/persone-ossa.js'
import { Corpo, AZIONI } from '../src/movimenti.js'
import { calza } from '../src/scarpe-passo.js'
const rete = globalThis.fetch; globalThis.fetch = async (f) => new Response(await readFile('public' + f)); await carica(); globalThis.fetch = rete
const G = 180 / Math.PI, ruota = (q, i, v) => { const [x, y, z] = v, a = q[i * 4], b = q[i * 4 + 1], c = q[i * 4 + 2], w = q[i * 4 + 3], X = 2 * (b * z - c * y), Y = 2 * (c * x - a * z), Z = 2 * (a * y - b * x); return [x + w * X + b * Z - c * Y, y + w * Y + c * X - a * Z, z + w * Z + a * Y - b * X] }
/** Quanto il davanti dell'osso è voltato attorno al suo asse rispetto al davanti del bacino, in gradi: + in fuori. */
const torta = (P, osso, s) => { const asse = ruota(P.R, osso, [0, -1, 0]), f = ruota(P.R, osso, [0, 0, 1]), b = ruota(P.R, I.Pelvis, [0, 0, 1]), su = (v) => { const k = v[0] * asse[0] + v[1] * asse[1] + v[2] * asse[2]; return v.map((x, i) => x - k * asse[i]) }, u = su(f), v = su(b), c = [v[1] * u[2] - v[2] * u[1], v[2] * u[0] - v[0] * u[2], v[0] * u[1] - v[1] * u[0]]; return -s * Math.atan2(c[0] * asse[0] + c[1] * asse[1] + c[2] * asse[2], u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) * G }
let male = 0
for (const [tipo, seme] of [['nonno', 4], ['sciatrice', 51], ['montanaro', 13], ['bambino', 5], ['bambina', 8]]) {
  const s = vesti(tipo, seme), c = new Corpo(new Posa(s.forma, s.scala), seme), T = []; calza(c, s, {}); let peggio = 0
  for (let f = 0, t = 0; f < 60 * 120; f++) { t += 1 / 60; const cammina = f % 600 < 420, g = Math.sin(t * .7) * 2.2 + t * .3; c.fermi = false
    if (cammina) { c.vx = Math.sin(c.giro) * 1.2; c.vz = Math.cos(c.giro) * 1.2; c.x += c.vx / 60; c.z += c.vz / 60 } else c.vx = c.vz = 0
    c.giro += Math.atan2(Math.sin(g - c.giro), Math.cos(g - c.giro)) * .03; c.va = cammina ? 1 : 0; AZIONI[cammina ? 'cammina' : 'sta']?.(c, t, { v: 1.2 }) ?? AZIONI.sta(c, t, {}); c.quadro(1 / 60, 0)
    if (f % 600 === 590) { const q = [torta(c.posa, I.L_Thigh, 1), torta(c.posa, I.R_Thigh, -1), torta(c.posa, I.L_Calf, 1), torta(c.posa, I.R_Calf, -1)]; T.push(q.map(Math.round).join('/')); peggio = Math.max(peggio, ...q.map(Math.abs)) } }
  const ok = peggio < 40; if (!ok) male++; console.log(ok ? 'ok ' : 'NO ', `${tipo}: ferma dopo aver camminato, gambe voltate al massimo di ${peggio.toFixed(0)}° dal bacino`, '·', T.join(' '))
}
console.log(male ? male + ' da sistemare' : 'tutto bene'); process.exit(male ? 1 : 0)
