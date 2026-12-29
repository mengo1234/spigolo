// Il tema «armi-pronte» sui Mac: le ricariche nel gioco vero, a strisce. Il prima si è già visto nei fogli: qui solo il dopo.
import { spawnSync } from 'node:child_process'
if (process.argv[2] === 'prima') { console.log('prima: niente da guardare'); process.exit(0) }
const armi = ['pompa', 'mitraglietta', 'vernice']
process.exit(spawnSync(process.execPath, ['prove/armi-foto.mjs', process.env.USCITE ?? 'prove/uscite/armi/gioco', ...armi.map((a) => `striscia-${a}`)], { stdio: 'inherit', env: { ...process.env, LATO: '480' } }).status ?? 1)
