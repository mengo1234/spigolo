// Le carrozzerie nello studio dei soli mezzi: USCITE=… node prove/spigolo-carrozzerie.mjs prima|dopo. Le viste stanno in prove/carrozzerie-studio.txt (mezzo:vista+opzione,…).
import { mkdirSync, readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
const versione = process.argv[2], E = process.env, FOTO = `${E.USCITE ?? 'prove/uscite/spigolo'}/carrozzerie-${versione}`; mkdirSync(FOTO, { recursive: true }); if (versione === 'prima') process.exit(0)
const r = spawnSync(process.execPath, ['prove/mezzi-studio.mjs', 'studio', ...readFileSync('prove/carrozzerie-studio.txt', 'utf8').trim().split(/\s+/)], { stdio: 'inherit', timeout: 40 * 60e3, env: { ...E, PORTA: '', FOTO, ANGOLO: E.ANGOLO ?? 'swiftshader' } }); process.exit(r.status ?? 1)
