// Il giro sui Mac del corpo a piedi con ogni arma: bash strumenti/giro-mac.sh armi-partita. «prima» si salta: qui si guarda solo com'è adesso.
import { spawnSync } from 'node:child_process'
if (process.argv[2] === 'prima') process.exit(0)
const nomi = process.env.ARMI?.split(',') ?? ['cecchino', 'caccia', 'doppietta', 'biathlon', 'pompa', 'mitraglietta', 'pistola', 'neve', 'vernice']
process.exit(spawnSync(process.execPath, ['prove/spigolo-unito.mjs', 'dopo', ...nomi.map((n) => 'posa-' + n)], { stdio: 'inherit' }).status ?? 1)
