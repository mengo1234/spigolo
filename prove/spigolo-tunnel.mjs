// I tunnel di ghiaccio nello studio, come li chiamano i Mac, senza il gioco: node prove/spigolo-tunnel.mjs prima|dopo      (PORTA, USCITE, CHROME, ANGOLO; SOLO=fuori,scia)
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'
const E = process.env; if (process.argv[2] === 'prima') process.exit(0)
const pezzi = E.SOLO?.split(',') ?? ['fuori', 'scia', 'vicino', 'cose', 'notte']
process.exit(spawnSync(process.execPath, ['prove/montagna-studio.mjs', join(E.USCITE ?? 'prove/uscite/spigolo', 'tunnel'), ...pezzi], { stdio: 'inherit', timeout: 900000, env: { ...E, PAGINA: 'tunnel-studio.html?pende=0.265' } }).status ?? 1)
