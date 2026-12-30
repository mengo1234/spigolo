// Il viso di Bomba in un giro solo, per i Mac: il foglio in studio e poi la discesa e il dialogo in partita (foto; i ms del Mac non contano).
// USCITE=cartella node prove/spigolo-viso-bomba.mjs prima|dopo      «prima» non ha niente da fotografare: il viso nuovo lì non c'è
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'
const E = process.env, v = process.argv[2] ?? 'dopo'; if (v === 'prima') { console.log('prima: niente'); process.exit(0) }
const dove = join(E.USCITE ?? 'prove/uscite/spigolo', 'viso-bomba'); let male = 0
for (const [f, arg, porta] of [['viso-bomba', ['studio', 'bomba', E.PARTI_STUDIO ?? 'piccolo,numeri'], '5473'], ['viso-bomba-partita', ['partita', E.PARTI_PARTITA ?? 'discesa,parla,schegge,riga'], '5474']]) { const [dir, ...resto] = arg, q = spawnSync(process.execPath, [`prove/${f}.mjs`, join(dove, dir), ...resto], { stdio: 'inherit', env: { ...E, PORTA: porta } }); console.log(f, q.status === 0 ? 'passa' : 'non passa'); if (q.status) male = 1 }
process.exit(male)
