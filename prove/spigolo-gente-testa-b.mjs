// Per i Mac: strumenti/giro-mac.sh gente-testa-b confronto. Come spigolo-gente-testa.mjs, in ordine contrario. La stessa partita coi bambini in più versioni una dopo l'altra, per capire chi fa cadere la scheda: main, teste vere accese, spente, accese con foto a metà. L'ordine sta in ORDINE: a macchina già carica cade prima.
// node prove/spigolo-gente-testa.mjs dopo   Fuori da GitHub: una volta sola, bambini e pelle a 3, 8 e 15 m.
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { spawnSync } from 'node:child_process'
export const ORDINE = process.env.ORDINE ?? 'mezza,spente,main,accese'
const v = process.argv[2] ?? 'dopo', U = resolve(process.env.USCITE ?? 'prove/uscite/spigolo'), BASE = { BREVE: '1', SPIA: '1' }, COME = { accese: {}, spente: { SPENTI: '1' }, mezza: { FOTO: '1024' }, main: {} }
const fa = (env, cwd = process.cwd()) => { const e = { ...process.env, ...BASE, ...env }; if (cwd !== process.cwd()) delete e.PORTA; return spawnSync(process.execPath, ['prove/spigolo-gente-nuova.mjs', v], { cwd, stdio: 'inherit', env: e, timeout: 660000 }).status }
if (v === 'prima') process.exit(0) // main lo lancia il giro di dopo, al suo posto nell'ordine
if (!process.env.GITHUB_ACTIONS) process.exit(fa({ PARTI: 'bimbi,distanze' }) ? 1 : 0)
let male = 0; for (const n of ORDINE.split(',')) { if (n === 'main' && !existsSync('prima')) continue; console.log('——— ' + n); if (fa({ PARTI: 'bimbi', USCITE: `${U}/${n}`, ...COME[n] }, n === 'main' ? 'prima' : undefined)) male = n === 'accese' ? 1 : male }
process.exit(male)
