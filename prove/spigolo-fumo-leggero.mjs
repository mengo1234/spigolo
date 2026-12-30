// Il tema «fumo-leggero» sui Mac: le quattro granate nel gioco vero: in mano, in volo, l'effetto.
import { spawnSync } from 'node:child_process'
if (process.argv[2] === 'prima') { console.log('prima: niente da guardare'); process.exit(0) }
process.exit(spawnSync(process.execPath, ['prove/granate-partita.mjs'], { stdio: 'inherit' }).status ?? 1)
