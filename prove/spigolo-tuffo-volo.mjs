// Il giro Mac del tuffo dall'alto: strisce ogni decimo in partita, camera del gioco e di fianco. Nella versione di prima il tuffo non c'è: si salta.
import { spawnSync } from 'node:child_process'
if (process.argv[2] === 'prima') process.exit(0)
const U = process.env.USCITE ?? 'prove/uscite/tuffo'
process.exit(spawnSync(process.execPath, ['prove/atterraggi-film.mjs', 'tuffo', ...(process.env.SOLO?.split(',') ?? ['bordo-fonda', 'bordo-roccia', 'salto-grande', 'sci-testa', 'sci-apre', 'tavola-testa'])], { stdio: 'inherit', env: { W: '640', H: '480', ...process.env, SCENE_IN_PIU: '/prove/tuffo-scene.js', CARTELLA: `${U}/gioco` } }).status ?? 1)
