// Dentro l'Organo di Ghiaccio nel gioco vero, come lo chiamano i Mac: si mira, si spara contro la parete, e da fuori gli arredi nascosti non si disegnano. node prove/spigolo-ghiaccio-duro.mjs dopo (PORTA, USCITE, CHROME, ANGOLO)
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'
const E = process.env; if (process.argv[2] === 'prima') process.exit(0)
let ko = 0; for (const SOLO of ['mira', 'arredi']) if (spawnSync(process.execPath, ['prove/tunnel-partita.mjs'], { stdio: 'inherit', timeout: 15 * 60000, env: { ...E, SOLO, USCITE: join(E.USCITE ?? 'prove/uscite/spigolo', 'ghiaccio-duro') } }).status) ko++
process.exit(ko ? 1 : 0)
