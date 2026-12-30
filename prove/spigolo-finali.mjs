// Il giro finale della cabina, da provare sui Mac prima del turno sul PC: ci si avvicina a piedi, si sale, poi le foto di specchio ed edifici (prove/spigolo-cabina.mjs, caso «arriva»).
import { spawnSync } from 'node:child_process'
if (process.argv[2] === 'prima') { console.log('qui non c’è un prima'); process.exit(0) }
process.exit(spawnSync(process.execPath, ['prove/spigolo-cabina.mjs', 'dopo', 'arriva', 'a fette 1', 'moto a fette 1', 'tutto insieme'], { stdio: 'inherit', env: { ...process.env, FINALI: '1' } }).status ?? 1)
