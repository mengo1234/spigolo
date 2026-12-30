// Il tema «granate-ritocchi» sui Mac: accecante e incendiaria nel gioco vero, col fuoco dentro la conca e il lampo che accende la neve.
import { spawnSync } from 'node:child_process'
if (process.argv[2] === 'prima') { console.log('prima: niente da guardare'); process.exit(0) }
let male = 0; for (const [f, ...chi] of [['armi-studio', 'fuoco'], ['granate-partita', 'incendiaria', 'appiccicosa']]) male = (spawnSync(process.execPath, [`prove/${f}.mjs`, ...chi], { stdio: 'inherit' }).status ?? 1) || male // il fuoco da solo e su un mezzo, prima e dopo; poi le due prese in partita
process.exit(male)
