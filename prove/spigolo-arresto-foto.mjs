// L'arresto nel gioco vero, vicino alle cose, con le foto nel registro: bash strumenti/giro-mac.sh arresto-foto
import { spawnSync } from 'node:child_process'
if (process.argv[2] !== 'prima') process.exit(spawnSync(process.execPath, ['prove/arresto-gioco.mjs', 'prove/uscite/spigolo/arresto'], { stdio: 'inherit', env: { ...process.env, ANGOLO: process.env.ANGOLO ?? 'metal', FOTO_REGISTRO: '1' } }).status ?? 1)
