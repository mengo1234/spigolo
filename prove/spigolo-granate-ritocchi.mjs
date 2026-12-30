// Il tema «granate-ritocchi» sui Mac: accecante e incendiaria nel gioco vero, col fuoco dentro la conca e il lampo che accende la neve.
import { spawnSync } from 'node:child_process'
if (process.argv[2] === 'prima') { console.log('prima: niente da guardare'); process.exit(0) }
process.exit(spawnSync(process.execPath, ['prove/granate-partita.mjs', 'accecante', 'incendiaria'], { stdio: 'inherit' }).status ?? 1)
