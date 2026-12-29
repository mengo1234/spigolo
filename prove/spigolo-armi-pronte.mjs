// Il tema «armi-pronte» sui Mac: mira, colpi, pompata e cambio arma nel gioco vero, a passo fitto, a piedi, sugli sci e sulla tavola. Prima e dopo.
import { spawnSync } from 'node:child_process'
import { copyFileSync } from 'node:fs'
const v = process.argv[2] ?? 'dopo'; if (v === 'prima') copyFileSync('../prove/armi-foto-pose.js', 'prove/armi-foto-pose.js') // le stesse scene sul gioco di prima
process.exit(spawnSync(process.execPath, ['prove/armi-foto.mjs', `${process.env.USCITE ?? 'prove/uscite/armi/gioco'}/${v}`, 'moto-sci', 'moto-piedi', 'moto-tavola'], { stdio: 'inherit', env: { ...process.env, LATO: '400' } }).status ?? 1)
