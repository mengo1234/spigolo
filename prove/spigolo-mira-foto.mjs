// Solo la mira nel gioco vero, con le foto nel registro: bash strumenti/giro-mac.sh mira-foto
import { spawnSync } from 'node:child_process'
if (process.argv[2] !== 'prima') process.exit(spawnSync(process.execPath, ['prove/mira-partita.mjs', 'prove/uscite/spigolo/mira'], { stdio: 'inherit', env: { ...process.env, ANGOLO: process.env.ANGOLO ?? 'metal', FOTO_REGISTRO: '1' } }).status ?? 1)
