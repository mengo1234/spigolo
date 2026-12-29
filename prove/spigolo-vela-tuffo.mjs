// Il giro Mac della vela aperta nel tuffo: strisce in partita, camera del gioco e di fianco. Prima non c'era: si salta.
import { spawnSync } from 'node:child_process'
if (process.argv[2] === 'prima') process.exit(0)
const U = process.env.USCITE ?? 'prove/uscite/vela-tuffo'
process.exit(spawnSync(process.execPath, ['prove/atterraggi-film.mjs', 'vela', ...(process.env.SOLO?.split(',') ?? ['vela-pancia', 'vela-testa', 'vela-tardi'])], { stdio: 'inherit', env: { W: '640', H: '480', ...process.env, SCENE_IN_PIU: '/prove/vela-tuffo-scene.js', CARTELLA: `${U}/gioco` } }).status ?? 1)
