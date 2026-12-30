// La mira dentro l'Organo di Ghiaccio, nel gioco vero, come la chiamano i Mac. node prove/spigolo-mira-tunnel.mjs dopo (PORTA, USCITE, CHROME, ANGOLO)
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'
const E = process.env; if (process.argv[2] === 'prima') process.exit(0)
process.exit(spawnSync(process.execPath, ['prove/tunnel-partita.mjs'], { stdio: 'inherit', timeout: 20 * 60000, env: { ...E, SOLO: 'mira', USCITE: join(E.USCITE ?? 'prove/uscite/spigolo', 'mira-tunnel') } }).status ? 1 : 0)
