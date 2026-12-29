// Salti veri in partita, filmati di fianco e dalla camera del gioco (server acceso). node prove/trick-gioco.mjs [sci-grab sci-giro tavola-method tavola-indy]
import { spawnSync } from 'node:child_process'
const voglio = process.argv.slice(2).filter((a) => /^(sci|tavola)-/.test(a)), L = voglio.length ? voglio : ['sci-grab', 'sci-giro', 'tavola-indy', 'tavola-method'] /* la prima in tavola la perde mentre si prepara il materiale */
process.exit(spawnSync(process.execPath, ['prove/atterraggi-film.mjs', 'trick-gioco', ...L], { stdio: 'inherit', env: { ...process.env, SCENE_IN_PIU: '/prove/trick-gioco-scene.js', CARTELLA: process.env.USCITE ? `${process.env.USCITE}/gioco` : '' } }).status ?? 1)
