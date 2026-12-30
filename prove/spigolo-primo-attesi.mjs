// Quanti programmi della scheda main pretende prima del tempo: il metro per il ramo primo-disegno. PORTA la usa il giro dei Mac, qui non serve: programmi-attesi accende il suo server.
import { spawnSync } from 'node:child_process'
const E = process.env, q = spawnSync(process.execPath, ['prove/programmi-attesi.mjs'], { encoding: 'utf8', timeout: 1500000, maxBuffer: 1 << 26, env: { ...E, DOPO: E.DOPO ?? '70' } }); console.log(q.stdout, q.stderr?.slice(-600)); process.exit(/programmi pretesi/.test(q.stdout) ? 0 : 1)
