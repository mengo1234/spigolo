// Avventura e fiato, prima e dopo, sulla stessa macchina: dice se un rosso è di questo ramo o c'era già.  PORTA=5410 node prove/spigolo-braccia-avvio.mjs prima|dopo
import { spawnSync } from 'node:child_process'
let male = 0
for (const t of process.argv[2] === 'prima' ? ['avventura'] : ['avventura', 'fiato']) { const da = Date.now(), r = spawnSync(process.execPath, [`prove/${t}.mjs`], { encoding: 'utf8', timeout: 1200000, maxBuffer: 1e8 }); const L = ((r.stdout ?? '') + (r.stderr ?? '')).trim().split('\n'); console.log(`== ${process.argv[2]} ${t}: esito ${r.status}, ${((Date.now() - da) / 1000).toFixed(0)} s\n` + (r.status ? L : L.slice(-6)).join('\n').slice(-6000)); if (r.status) male = 1 }
process.exit(male)
