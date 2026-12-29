// I due studi della montagna come li chiamano i Mac, senza il gioco: node prove/spigolo-montagna-studio.mjs prima|dopo      (PORTA, USCITE, CHROME, ANGOLO; SOLO=fune,atterra)
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'
const E = process.env; if (process.argv[2] === 'prima') process.exit(0)
const GIRI = [['montagna-studio.html', 'fune', 'ombra'], ['parapendio-studio.html?pende=0.32', 'partenza', 'fagotto', 'piedi', 'stacco', 'volo', 'sagoma', 'urto'], ['parapendio-studio.html?pende=0.14', 'atterra', 'neve']], solo = E.SOLO?.split(','); let ko = 0
for (const [PAGINA, ...tutti] of GIRI) { const p = tutti.filter((n) => !solo || solo.includes(n)); if (p.length) ko |= spawnSync(process.execPath, ['prove/montagna-studio.mjs', join(E.USCITE ?? 'prove/uscite/spigolo', 'montagna'), ...p], { stdio: 'inherit', timeout: 900000, env: { ...E, PAGINA } }).status ?? 1 }
process.exit(ko)
