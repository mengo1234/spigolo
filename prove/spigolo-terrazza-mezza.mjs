// La scheda che cade in terrazza anche mezzo minuto dopo l'arrivo: cento secondi fermi lì, su una versione di prima, senza edifici magri (prove/spigolo-cabina.mjs).
import { spawnSync } from 'node:child_process'
if (process.argv[2] === 'prima') { console.log('qui non c’è un prima'); process.exit(0) }
process.exit(spawnSync(process.execPath, ['prove/spigolo-cabina.mjs', 'dopo', 'terrazza intera 1', 'terrazza intera 2', 'terrazza intera 3'], { stdio: 'inherit', env: { ...process.env, MINUTI: '32' } }).status ?? 1)
