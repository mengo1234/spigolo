// Il tema «fumo-leggero» sui Mac: incendiaria e fumogena lanciate nel gioco vero, le fiamme contate e in foto, quanto costa la nube.
import { spawnSync } from 'node:child_process'
if (process.argv[2] === 'prima') { console.log('prima: niente da guardare'); process.exit(0) }
process.exit(spawnSync(process.execPath, ['prove/granate-partita.mjs', 'incendiaria', 'fumogena'], { stdio: 'inherit' }).status ?? 1)
