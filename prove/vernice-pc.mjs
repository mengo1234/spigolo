// La vernice sul PC, tutta nel suo turno: accende il server, fa la prova e spegne quello che ha acceso.
//   node prove/vernice-pc.mjs partita [arma,scia,paese]   la partita vera, senza argomento salta la scia, già vista
//   node prove/vernice-pc.mjs studio giacca muro   solo quelle foto, in prove/uscite/pc/vernice (SECCA=1 col turno)
//   node prove/vernice-pc.mjs misure   striscia sul muro e persone sporche (MISURA=1 col turno)
import { spawn, spawnSync, execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { createServer } from 'node:net'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
const P = await new Promise((r) => { const q = createServer().listen(0, '127.0.0.1', () => { const { port } = q.address(); q.close(() => r(String(port))) }) }), V = ['node_modules/vite/dist/node/index.js', '../../../node_modules/vite/dist/node/index.js'].find(existsSync), U = `http://127.0.0.1:${P}/`, E = { ...process.env, PORTA: P, ANGOLO: 'd3d11', SOLO: '1' }
// una porta libera, e nessun controllo sui file: chi scrive mentre si prova non ricarica la pagina
const s = spawn(process.execPath, ['--input-type=module', '-e', `import { createServer } from ${JSON.stringify(pathToFileURL(resolve(V)).href)}; await (await createServer({ server: { port: ${P}, strictPort: true, host: '127.0.0.1', watch: null, hmr: false } })).listen()`], { stdio: ['ignore', 'ignore', 'inherit'] }); let k = 0
try {
  for (let i = 0; i < 200; i++) { try { if ((await fetch(U)).ok) break } catch {} await new Promise((r) => setTimeout(r, 300)) }
  const fa = (...a) => { k |= spawnSync(process.execPath, a, { stdio: 'inherit', env: E }).status ?? 1 }
  if (process.argv[2] === 'misure') { fa('prove/vernice-peso.mjs', 'muro'); fa('prove/vernice-peso.mjs', 'gente') } else if (process.argv[2] === 'studio') fa('prove/vernice-studio.mjs', 'prove/uscite/pc/vernice', ...process.argv.slice(3))
  else { E.USCITE = 'prove/uscite/pc'; E.TAPPE = process.argv[3] ?? 'arma,paese'; fa('prove/vernice-partita.mjs') }
} finally { try { process.platform === 'win32' ? execFileSync('taskkill', ['/PID', String(s.pid), '/T', '/F'], { stdio: 'ignore' }) : s.kill() } catch {} }
process.exit(k)
