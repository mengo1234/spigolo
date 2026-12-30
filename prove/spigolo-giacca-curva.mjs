// Il giro Mac della giacca di chi gioca: in curva accucciati e seduti in seggiovia, da vicino e con la camera del gioco.
import { spawnSync } from 'node:child_process'
if (process.argv[2] === 'prima') process.exit(0)
const U = process.env.USCITE ?? 'prove/uscite/giacca'
process.exit(spawnSync(process.execPath, ['prove/atterraggi-film.mjs', 'giacca', 'giacca-curva', 'giacca-seduto'], { stdio: 'inherit', env: { W: '960', H: '720', ...process.env, SCENE_IN_PIU: '/prove/giacca-scene.js', CARTELLA: `${U}/gioco` } }).status ?? 1)
