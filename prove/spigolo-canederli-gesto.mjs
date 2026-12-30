// Bomba mangia i canederli, nel gioco vero e a passo fisso: una striscia di quadri vicini e la distanza fra il cucchiaio e il boccone che si stacca.
// node prove/spigolo-canederli-gesto.mjs   accende da sé il server su una porta libera (PORTA=… per usarne uno già acceso); su Linux: ANGOLO=swiftshader CHROME=…   Le foto in USCITE (prove/uscite/nuvola)
import { spawn, spawnSync, execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { createServer } from 'node:net'
import { join, resolve } from 'node:path'
if (process.argv[2] === 'prima') { console.log('prima: niente'); process.exit(0) }
const E = process.env, libera = () => new Promise((si, no) => { const q = createServer(); q.once('error', no); q.listen(0, '127.0.0.1', () => { const { port } = q.address(); q.close(() => si(String(port))) }) }), PORTA = E.PORTA ?? await libera(), dove = E.USCITE ?? 'prove/uscite/nuvola', comune = resolve(execFileSync('git', ['rev-parse', '--git-common-dir'], { encoding: 'utf8' }).trim()), v = [resolve('node_modules/vite'), join(comune, '../node_modules/vite')].find(existsSync)
const s = E.PORTA ? null : spawn(process.execPath, [join(v, 'bin/vite.js'), '--port', PORTA, '--strictPort', '--host', '127.0.0.1'], { stdio: 'ignore' }), ferma = (che) => { console.log(che); s?.kill(); process.exit(1) }
let su = false; for (let i = 0; i < 120 && !su; i++) { if (s && s.exitCode !== null) ferma('il server non è partito'); try { su = (await fetch(`http://127.0.0.1:${PORTA}/`)).ok } catch {} if (!su) await new Promise((r) => setTimeout(r, 1000)) } if (!su) ferma('il server non risponde')
const r = spawnSync(process.execPath, ['prove/mani.mjs', dove, 'boccone1,boccone2'], { stdio: 'inherit', env: { ...E, PORTA, LARGO: E.LARGO ?? '480', ALTO: E.ALTO ?? '380' } }); s?.kill(); process.exit(r.status ?? 1)
