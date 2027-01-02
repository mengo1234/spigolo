// L'unione dei rami nel gioco vero, prima di main: lancia una dopo l'altra le prove di più chat. Ognuna ha la sua cartella. Stesse variabili delle singole prove (PORTA, USCITE, CHROME, ANGOLO).
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'
if (process.argv[2] === 'prima' && !process.env.PRIMA) process.exit(0)
const E = process.env, esiti = []
for (const t of (E.TEMI ?? 'palle-battaglia tasti-partita impianti').split(' ')) {
  console.log(`== ${t}`); const r = spawnSync(process.execPath, [`prove/spigolo-${t}.mjs`, 'dopo'], { stdio: 'inherit', timeout: 32 * 60e3, env: { ...E, USCITE: join(E.USCITE ?? 'prove/uscite/insieme', t) } })
  esiti.push(`${t}: ${r.status === 0 ? 'verde' : 'ROSSA'}`)
}
console.log('INSIEME', esiti.join(' · ')); process.exit(esiti.some((e) => e.endsWith('ROSSA')) ? 1 : 0)
