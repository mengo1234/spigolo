// Sul Mac: le foto dello studio del villaggio dei Krampus. È tutto nuovo: «prima» non c'è niente da guardare.
import { spawnSync } from 'node:child_process'
if (process.argv[2] === 'prima') process.exit(0)
const env = { ...process.env, USCITE: process.env.USCITE || 'prove/uscite/spigolo' }, fai = (f, minuti) => spawnSync(process.execPath, [f], { stdio: 'inherit', env, timeout: minuti * 60000 }).status ?? 1
const male = [['prove/mucche-studio.mjs', 6], ['prove/krampus-studio.mjs', 20]].map(([f, m]) => fai(f, m)) // le mucche per prime: se il villaggio si ferma, loro ci sono già
process.exit(male.some(Boolean) ? 1 : 0)
