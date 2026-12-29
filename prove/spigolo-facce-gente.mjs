// Lo stesso di dialogo-studio.mjs, chiamato come lo chiamano i Mac: node prove/spigolo-facce-gente.mjs prima|dopo
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'
const E = process.env, v = process.argv[2] ?? 'dopo'; if (v === 'prima') process.exit(0)
process.exit(spawnSync(process.execPath, ['prove/dialogo-studio.mjs', join(E.USCITE ?? 'prove/uscite/spigolo', 'facce-gente-' + v), E.PARTI ?? 'gente,tagli,bocche'], { stdio: 'inherit', env: { ...E, PORTA: '5437' } }).status ?? 1)
