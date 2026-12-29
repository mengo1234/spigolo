// La vernice sul PC, tutta nel suo turno: accende il server, fa la prova e spegne quello che ha acceso.
//   node prove/vernice-pc.mjs partita   la partita vera con la diagnosi (6 minuti)   ·   node prove/vernice-pc.mjs misure   striscia sul muro e persone sporche
import { spawn, spawnSync, execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
const P = '5447', V = ['node_modules/vite/bin/vite.js', '../../../node_modules/vite/bin/vite.js'].find(existsSync), U = `http://127.0.0.1:${P}/`, E = { ...process.env, PORTA: P, ANGOLO: 'd3d11', SOLO: '1' }
const s = spawn(process.execPath, [V, '--port', P, '--strictPort', '--host', '127.0.0.1'], { stdio: 'ignore' }); let k = 0
try {
  for (let i = 0; i < 200; i++) { try { if ((await fetch(U)).ok) break } catch {} await new Promise((r) => setTimeout(r, 300)) }
  const fa = (...a) => { k |= spawnSync(process.execPath, a, { stdio: 'inherit', env: E }).status ?? 1 }
  if (process.argv[2] === 'misure') { fa('prove/vernice-peso.mjs', 'muro'); fa('prove/vernice-peso.mjs', 'gente') } else { E.USCITE = 'prove/uscite/pc'; fa('prove/vernice-partita.mjs') }
} finally { try { process.platform === 'win32' ? execFileSync('taskkill', ['/PID', String(s.pid), '/T', '/F'], { stdio: 'ignore' }) : s.kill() } catch {} }
process.exit(k)
