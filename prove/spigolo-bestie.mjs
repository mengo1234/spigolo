// Mammut e yeti come li chiamano i Mac: qualche foto nello studio e poi accanto a chi scia, nel gioco vero: node prove/spigolo-bestie.mjs prima|dopo      (PORTA, USCITE, CHROME, ANGOLO)
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'
const E = process.env; if (process.argv[2] === 'prima') process.exit(0)
const USCITE = join(E.USCITE ?? 'prove/uscite/spigolo', 'bestie'), va = (f, a, env, timeout) => spawnSync(process.execPath, [f, ...a], { stdio: 'inherit', timeout, env: { ...E, ...env } }).status ? 1 : 0; let ko = 0
if (E.SOLO !== 'partita') for (const [PAGINA, ...pezzi] of [['mammut-studio.html', 'secca', 'cucciolo'], ['yeti-studio.html', 'secca']]) ko += va('prove/montagna-studio.mjs', [USCITE, ...pezzi], { PAGINA }, 600000)
ko += va('prove/tunnel-partita.mjs', [], { SOLO: 'mammut', USCITE }, 1500000); process.exit(ko ? 1 : 0)
