// I carabinieri a piedi nel gioco vero, con le foto nel registro: bash strumenti/giro-mac.sh agenti-piede
import { spawnSync } from 'node:child_process'
if (process.argv[2] !== 'prima') process.exit(spawnSync(process.execPath, ['prove/agenti-piede-gioco.mjs', 'prove/uscite/spigolo/agenti-piede'], { stdio: 'inherit', env: { ...process.env, ANGOLO: process.env.ANGOLO ?? 'metal', FOTO_REGISTRO: '1' } }).status ?? 1)
