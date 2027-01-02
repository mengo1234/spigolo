// Il giro della chat palle di neve: il tuo gesto a piedi e sugli sci, l'albero che ferma la palla, la battaglia. node prove/spigolo-palle-di-neve.mjs prima|dopo
import { spawnSync } from 'node:child_process'
const prima = process.argv[2] === 'prima'; let male = 0
for (const [f, CASO] of prima ? [] : [['gesto', 'piedi'], ['gesto', 'sci'], ['battaglia', 'albero'], ['battaglia', 'muro'], ['battaglia', 'fretta'], ['battaglia', 'mosso'], ['battaglia', 'battaglia']]) if (spawnSync(process.execPath, [`prove/spigolo-palle-${f}.mjs`], { stdio: 'inherit', timeout: 9 * 60e3, env: { ...process.env, CASO } }).status) male++
if (spawnSync(process.execPath, ['prove/spigolo-palle-neve.mjs', process.argv[2]], { stdio: 'inherit', timeout: 15 * 60e3, env: { ...process.env, GITHUB_ACTIONS: '', CASI: 'viso,veloce,vendetta' } }).status && !prima) male++
process.exit(male ? 1 : 0)
