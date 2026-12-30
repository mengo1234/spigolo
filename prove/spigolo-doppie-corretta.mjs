// Il tema «doppie-corretta» sui Mac: chi disegna con due immagini di tipo diverso nello stesso posto.
import { spawnSync } from 'node:child_process'
if (process.argv[2] === 'prima') { console.log('prima: niente da guardare'); process.exit(0) }
process.exit(spawnSync(process.execPath, ['prove/immagini-doppie.mjs'], { stdio: 'inherit', env: { GIRI: '3', ...process.env } }).status ?? 1)
