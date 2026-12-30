// La scheda che cade in terrazza anche mezzo minuto dopo l'arrivo: prima mezzo minuto alla guida con la vista da dentro, con e senza specchi (prove/spigolo-cabina.mjs).
import { spawnSync } from 'node:child_process'
if (process.argv[2] === 'prima') { console.log('qui non c’è un prima'); process.exit(0) }
process.exit(spawnSync(process.execPath, ['prove/spigolo-cabina.mjs', 'dopo', 'cabina e terrazza 1', 'cabina senza specchi e terrazza 1', 'cabina e terrazza 2', 'cabina senza specchi e terrazza 2'], { stdio: 'inherit', env: { ...process.env, MINUTI: '32' } }).status ?? 1)
