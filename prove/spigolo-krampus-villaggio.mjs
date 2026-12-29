// Sul Mac: le foto dello studio del villaggio dei Krampus. È tutto nuovo: «prima» non c'è niente da guardare.
import { spawnSync } from 'node:child_process'
if (process.argv[2] === 'prima') process.exit(0)
process.exit(spawnSync(process.execPath, ['prove/krampus-studio.mjs'], { stdio: 'inherit', env: { ...process.env, USCITE: process.env.USCITE || 'prove/uscite/spigolo' }, timeout: 20 * 60000 }).status ?? 1)
