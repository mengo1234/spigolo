// Bomba mangia i canederli, nel gioco vero e a passo fisso: una striscia di quadri vicini e la distanza fra il cucchiaio e il boccone che si stacca.
// node prove/spigolo-canederli-gesto.mjs   accende da sé il server; su Linux: ANGOLO=swiftshader CHROME=…   Le foto in USCITE (prove/uscite/nuvola)
import { spawn, spawnSync, execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join, resolve } from 'node:path'
if (process.argv[2] === 'prima') { console.log('prima: niente'); process.exit(0) }
const E = process.env, PORTA = E.PORTA ?? '5437', dove = E.USCITE ?? 'prove/uscite/nuvola', comune = resolve(execFileSync('git', ['rev-parse', '--git-common-dir'], { encoding: 'utf8' }).trim()), v = [resolve('node_modules/vite'), join(comune, '../node_modules/vite')].find(existsSync)
let s = null; try { await fetch(`http://127.0.0.1:${PORTA}/`) } catch { s = spawn(process.execPath, [join(v, 'bin/vite.js'), '--port', PORTA, '--strictPort', '--host', '127.0.0.1'], { stdio: 'ignore' }); for (let i = 0; i < 120; i++) { try { if ((await fetch(`http://127.0.0.1:${PORTA}/`)).ok) break } catch {} await new Promise((r) => setTimeout(r, 1000)) } }
const r = spawnSync(process.execPath, ['prove/mani.mjs', dove, 'boccone1,boccone2'], { stdio: 'inherit', env: { ...E, PORTA, LARGO: E.LARGO ?? '480', ALTO: E.ALTO ?? '380' } }); s?.kill(); process.exit(r.status ?? 1)
