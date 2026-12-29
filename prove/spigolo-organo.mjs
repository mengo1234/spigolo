// L'Organo di Ghiaccio, come lo chiamano i Mac: nello studio e poi nel gioco vero. node prove/spigolo-organo.mjs prima|dopo (PORTA, USCITE, CHROME, ANGOLO; SOLO=studio o partita)
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'
const E = process.env, USCITE = join(E.USCITE ?? 'prove/uscite/spigolo', 'organo'); if (process.argv[2] === 'prima') process.exit(0)
let ko = 0; const fa = (a, minuti, altro) => { if (spawnSync(process.execPath, a, { stdio: 'inherit', timeout: minuti * 60000, env: { ...E, USCITE, ...altro } }).status) ko++ }
if (E.SOLO !== 'partita') fa(['prove/montagna-studio.mjs', USCITE, 'fuori', 'scia', 'vicino', 'cose', 'notte'], 10, { PAGINA: 'tunnel-studio.html?pende=0.265' })
if (E.SOLO !== 'studio') fa(['prove/tunnel-partita.mjs'], 25)
process.exit(ko ? 1 : 0)
