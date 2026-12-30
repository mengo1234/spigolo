// prove/negozio.mjs intera su due versioni, ognuna col suo codice, e in fondo gli errori diversi parola per parola. Apre un browser. PORTA=5410 USCITE=cartella node prove/spigolo-negozio-passi.mjs prima|dopo
import { spawn } from 'node:child_process'
import { createInterface } from 'node:readline'
const versione = process.argv[2] ?? 'dopo', q = spawn(process.execPath, ['prove/negozio.mjs', `${process.env.USCITE ?? 'prove/uscite'}/negozio-${versione}`], { stdio: ['ignore', 'pipe', 'inherit'] }), visti = new Map()
createInterface({ input: q.stdout }).on('line', (l) => { console.log(l); if (l.startsWith('NO ')) visti.set(l, (visti.get(l) ?? 0) + 1) })
q.on('close', (c) => { console.log(`== ${versione}: esce ${c}, errori diversi ${visti.size}`); for (const [l, n] of visti) console.log(`== ${versione} ×${n} ${l}`); process.exit(c ?? 1) })
