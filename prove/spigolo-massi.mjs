// Il tema «massi» sui Mac: chi prende un masso per aria, di testa, di spalla, di gambe e dall'alto, con gli sci e con la tavola. Prima e dopo.
import { spawnSync } from 'node:child_process'
import { copyFileSync } from 'node:fs'
const v = process.argv[2] ?? 'dopo'; if (v === 'prima') copyFileSync('../prove/sui-massi-scene.js', 'prove/sui-massi-scene.js') // le stesse scene sul gioco di prima
process.exit(spawnSync(process.execPath, ['prove/atterraggi-film.mjs', 'massi', 'masso-sopra', 'masso-tavola', 'masso-gambe', 'masso-tavola-gambe', 'masso-spalla', 'masso-testa'], { stdio: 'inherit', env: { W: '480', H: '400', ...process.env, SCENE_IN_PIU: '/prove/sui-massi-scene.js', CARTELLA: `${process.env.USCITE ?? 'prove/uscite/massi'}/${v}` } }).status ?? 1)
