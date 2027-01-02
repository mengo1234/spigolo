// Il giro sui Mac di lancio, premi e raccolta, nel gioco vero: bash strumenti/giro-mac.sh zaino. «prima» si salta: prima a piedi il braccio non si muoveva.
import { spawnSync } from 'node:child_process'
if (process.argv[2] === 'prima') process.exit(0)
const modi = process.env.MODI?.split(',') ?? ['piedi', 'sci', 'tavola', 'goofy']
process.exit(spawnSync(process.execPath, ['prove/spigolo-unito.mjs', 'dopo', ...(process.env.TAPPE?.split(',') ?? [...modi.map((n) => 'posa-lancio-' + n), 'posa-cambio-piedi', 'posa-cambio-sci', 'posa-cambio-tavola', 'posa-raccolta-piedi', 'posa-raccolta-sci', 'posa-zaino-piedi', 'posa-zaino-sci', 'posa-zaino-tavola', 'posa-zaino-goofy'])], { stdio: 'inherit' }).status ?? 1)
