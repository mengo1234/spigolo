// Tute, attrezzi e gente viva uniti a main, solo nello studio: node prove/spigolo-nuvola.mjs dopo (lo chiama il giro sui Mac). Fogli di foto e 12 secondi per ogni posto.
import { spawn } from 'node:child_process'
const via = (f, args, env = {}) => new Promise((ok) => { const p = spawn(process.execPath, [`prove/${f}.mjs`, ...args], { stdio: 'inherit', timeout: 25 * 60000, killSignal: 'SIGKILL', env: { ...process.env, ...env } }); p.on('exit', (c) => { console.log(`### ${f} ${args.join(' ')}: uscita ${c}`); ok(c ? 1 : 0) }) })
const esiti = await Promise.all([
  via('spigolo-tute-attrezzi', ['dopo', 'npc', 'tu', 'curva', 'sci-cresta', 'agganciato', 's-cresta', 'm-duna', 'allacciato'], { INSIEME: '2' }),
  via('gente-viva-film', ['spigolo/gente', 'pista', 'scia', 'stubn', 'saxner', 'kalcher'], { SEC: '12', FPS: '6' }),
])
process.exit(esiti.some(Boolean) ? 1 : 0)
