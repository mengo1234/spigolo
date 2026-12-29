// Il giro Mac dei trick: le strisce di ogni trick nella pagina di prova; con GIOCO=1 anche un salto vero in partita (prove/trick-gioco.mjs).
import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
const U = process.env.USCITE ?? 'prove/uscite/spigolo-trick', via = (f, e = {}) => spawnSync(process.execPath, [f, ...process.argv.slice(2)], { stdio: 'inherit', env: { ...process.env, ...e } }).status
let male = via('prove/trick-studio.mjs', { USCITE: `${U}/studio` })
male ||= via('prove/trick-studio.mjs', { USCITE: `${U}/vicino`, VISTE: 'vicino,vicino3', TEMPI: '1,1.2,1.4,1.6', LARGO: '420' })
if (!male && existsSync('prove/trick-gioco.mjs')) male = via('prove/trick-gioco.mjs')
// Una volta sola, chiesto dalla regia: il controllo dei carabinieri con lo sballo, e se l'immagine è a fuoco. Non cambia l'esito dei trick, si legge a parte.
if (existsSync('prove/spigolo-sballo-prova.mjs')) console.log('sballo e fermo: uscita', via('prove/spigolo-sballo-prova.mjs', { USCITE: `${U}/sballo`, SOLO: 'scena' }))
process.exit(male ?? 1)
