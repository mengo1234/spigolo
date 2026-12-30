// Il giro sui Mac della rissa: in partita. node prove/spigolo-rissa.mjs dopo   (server acceso su PORTA)   CHE=foglio: lo studio, SOLO=punti
import { spawnSync } from 'node:child_process'
if (process.argv[2] === 'prima') { console.log('il «prima» c’è già: com-e-oggi.jpg nelle note comuni'); process.exit(0) }
const PARTE = 'fine' // vuoto = tutto
const via = (f, piu = {}) => { console.log('=====', f); return spawnSync(process.execPath, ['prove/' + f, (process.env.USCITE ?? 'prove/uscite/rissa') + '/dopo'], { stdio: 'inherit', timeout: 22 * 60e3, env: { ...process.env, USCITE: (process.env.USCITE ?? 'prove/uscite/rissa') + '/dopo', ...piu } }).status ?? 1 }
process.exit(process.env.CHE === 'foglio' ? via('rissa-foglio.mjs', { FINO: '900' }) : PARTE ? via('rissa-partita.mjs', { LIVELLO: 'alta', PARTE }) : via('rissa-partita.mjs', { LIVELLO: 'alta' }) | via('pugni.mjs'))
