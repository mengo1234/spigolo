// La strada in sala di posa come la chiamano i Mac, senza il gioco: node prove/spigolo-strade-studio.mjs prima|dopo   (PORTA, USCITE, CHROME, ANGOLO; SOLO=stretta-2m,furto-strattone)
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'
const E = process.env; if (process.argv[2] === 'prima') process.exit(0)
const giri = E.SOLO ? [E.SOLO.split(',')] : [[], ['furto-strattone'], ['furto-aggrappa']]; let ko = 0
for (const g of giri) ko |= spawnSync(process.execPath, ['prove/strada-studio.mjs', join(E.USCITE ?? 'prove/uscite/spigolo', 'strada'), ...g], { stdio: 'inherit', timeout: 600000, env: E }).status ?? 1
process.exit(ko)
