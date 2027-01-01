// Camminata, scivolata, tuffo e scavalcare nel gioco vero, con le foto nel registro: bash strumenti/giro-mac.sh mosse-foto
import { spawnSync } from 'node:child_process'
if (process.argv[2] !== 'prima') process.exit(spawnSync(process.execPath, ['prove/mosse-gioco.mjs', 'prove/uscite/spigolo/mosse'], { stdio: 'inherit', env: { ...process.env, ANGOLO: process.env.ANGOLO ?? 'metal', FOTO_REGISTRO: '1' } }).status ?? 1)
