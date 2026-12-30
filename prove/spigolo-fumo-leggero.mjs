// Il tema «fumo-leggero» sui Mac: la macchia dell'incendiaria in studio, da davanti e dall'alto, per guardare il piede delle fiamme.
import { spawnSync } from 'node:child_process'
if (process.argv[2] === 'prima') { console.log('prima: niente da guardare'); process.exit(0) }
process.exit(spawnSync(process.execPath, ['prove/armi-studio.mjs', 'fuoco'], { stdio: 'inherit' }).status ?? 1)
