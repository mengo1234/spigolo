// La vernice in sala di posa come la chiamano i Mac, senza il gioco: node prove/spigolo-vernice.mjs prima|dopo   (PORTA, USCITE, CHROME, ANGOLO; SOLO=volo,neve,muro,giacca,tuta,partita: di suo fa solo le scene cambiate per ultime)
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'
const E = process.env; if (process.argv[2] === 'prima') process.exit(0)
let ko = 0; for (const g of (E.SOLO ?? 'fermo,ripido,scia,velocita').split(',')) ko |= g === 'partita' ? spawnSync(process.execPath, ['prove/vernice-partita.mjs'], { stdio: 'inherit', timeout: 900000, env: E }).status ?? 1 : spawnSync(process.execPath, ['prove/vernice-studio.mjs', join(E.USCITE ?? 'prove/uscite/spigolo', 'vernice'), g], { stdio: 'inherit', timeout: 420000, env: E }).status ?? 1 // una scena per volta: se una si ferma le altre arrivano
process.exit(ko)
