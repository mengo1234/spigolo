// Solo la prova del tocco, sui Mac: la stessa di prove/comandi.mjs
import { spawnSync } from 'node:child_process'
process.exit(spawnSync(process.execPath, ['prove/comandi.mjs', 'tocco'], { stdio: 'inherit', env: { ...process.env, FOTO: process.env.USCITE } }).status ?? 1)
