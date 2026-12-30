// La spalla che cede quando le vai addosso: una persona sola con gli sci, contatto vero, camera davanti e scatti fitti. Usa la pagina di spigolo-prossimita.mjs.
//   PORTA=5410 USCITE=cartella node prove/spigolo-sci-in-spalla.mjs prima|dopo      (server acceso). Lascia spalla-<versione>-<scena>-NN.jpg e prossimita-<versione>.json
import { spawnSync } from 'node:child_process'
process.exit(spawnSync(process.execPath, ['prove/spigolo-prossimita.mjs', process.argv[2] ?? 'dopo', '^spalla'], { stdio: 'inherit', env: process.env }).status ?? 1)
