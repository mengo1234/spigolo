// Il giro sui Mac della rissa: il foglio intero, otto colpi da due lati e il male che resta. node prove/spigolo-rissa.mjs dopo   (server acceso su PORTA)
import { spawnSync } from 'node:child_process'
const SOLO = 'schiena' // vuoto = tutto il foglio; altrimenti solo le strisce da rifare
if (process.argv[2] === 'prima') { console.log('il «prima» c’è già: com-e-oggi.jpg nelle note comuni'); process.exit(0) }
process.exit(spawnSync(process.execPath, ['prove/rissa-foglio.mjs', (process.env.USCITE ?? 'prove/uscite/rissa') + '/dopo'], { stdio: 'inherit', env: { ...process.env, FINO: '900', SOLO } }).status ?? 1)
