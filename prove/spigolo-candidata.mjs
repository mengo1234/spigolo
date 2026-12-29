// La versione da pubblicare, prima di mandarla online: una partita sola con tutti i lavori insieme (spigolo-unito.mjs), solo la versione nuova.
//   bash strumenti/giro-mac.sh candidata tutto        dal ramo claude/spigolo-candidata; «tutto» aggiunge comandi, salite, avventura, fiato e costruzione
import { spawnSync } from 'node:child_process'
if (process.argv[2] === 'prima') { console.log('prima: si salta, conta solo la versione nuova'); process.exit(0) }
const r = spawnSync(process.execPath, ['prove/spigolo-unito.mjs', 'dopo', ...process.argv.slice(3)], { stdio: 'inherit', timeout: 100 * 60000, killSignal: 'SIGKILL' })
process.exit(r.status ?? 1)
