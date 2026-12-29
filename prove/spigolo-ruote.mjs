// Le ruote vere delle auto (src/ruote-vere.js) nello studio dei soli mezzi: PORTA=5410 USCITE=… node prove/spigolo-ruote.mjs prima|dopo. Le viste stanno in prove/ruote-studio.txt.
import { mkdirSync, readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
const versione = process.argv[2], E = process.env, FOTO = `${E.USCITE ?? 'prove/uscite/spigolo'}/ruote-${versione}`; mkdirSync(FOTO, { recursive: true })
const r = spawnSync(process.execPath, ['prove/mezzi-studio.mjs', 'studio', ...readFileSync('prove/ruote-studio.txt', 'utf8').trim().split(/\s+/)], { stdio: 'inherit', timeout: 40 * 60e3, env: { ...E, PORTA: '', FOTO, ANGOLO: E.ANGOLO ?? 'swiftshader' } }); if (r.status || versione === 'prima') process.exit(r.status ?? 1)
// poi le auto parcheggiate nel gioco vero: hanno le ruote da un'altra strada (Macchine.muovi in src/auto.js), che lo studio non prova
const g = spawnSync(process.execPath, ['prove/spigolo-mezzi.mjs', versione, 'auto-suv', 'auto-berlina', 'auto-compatta', 'auto-fuoristrada'], { stdio: 'inherit', timeout: 30 * 60e3, env: E }); process.exit(g.status ?? 1)
