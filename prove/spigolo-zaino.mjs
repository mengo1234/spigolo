// Il giro sui Mac di lancio e premi, nel gioco vero: bash strumenti/giro-mac.sh zaino. «prima» si salta: prima a piedi il braccio non si muoveva.
import { spawnSync } from 'node:child_process'
if (process.argv[2] === 'prima') process.exit(0)
const modi = process.env.MODI?.split(',') ?? ['piedi', 'sci', 'tavola']
process.exit(spawnSync(process.execPath, ['prove/spigolo-unito.mjs', 'dopo', ...modi.map((n) => 'posa-lancio-' + n)], { stdio: 'inherit' }).status ?? 1)
