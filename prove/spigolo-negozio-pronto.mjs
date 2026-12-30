// La prova del negozio (negozio.mjs: stanza, reparti, una compera) sui Mac, prima e dopo sulla stessa macchina.
import { spawnSync } from 'node:child_process'
const E = process.env, v = process.argv[2] ?? 'dopo', t = Date.now(), r = spawnSync(process.execPath, ['prove/negozio.mjs', `${E.USCITE ?? 'prove/uscite'}/negozio-${v}`], { stdio: 'inherit', timeout: 20 * 60e3 })
console.log(v, r.status === 0 ? 'verde' : 'ROSSA', Math.round((Date.now() - t) / 1000), 's'); process.exit(r.status ?? 1)
