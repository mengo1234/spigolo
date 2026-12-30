// Il passaggio fra vicini e medi prima e dopo, nello studio: SECCA=1 node <…>/turno-pc.mjs audio --minuti 3 -- node prove/bosco-passaggi.mjs
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync } from 'node:fs'
import { createServer } from 'node:net'
const PORTA = await new Promise((v) => { const s = createServer().listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => v(port)) }) }), vite = ['node_modules', '../../../node_modules'].map((d) => d + '/vite/bin/vite.js').find(existsSync)
mkdirSync('prove/uscite/fluido', { recursive: true }); const s = spawn(process.execPath, [vite, '--config', 'prove/vite45.config.js', '--port', String(PORTA), '--strictPort'], { stdio: 'ignore' }); let esito = 0
try {
  for (let i = 0; i < 60; i++) { try { await fetch(`http://127.0.0.1:${PORTA}/`); break } catch { await new Promise((r) => setTimeout(r, 300)) } }
  for (const TIPO of (process.env.TIPI ?? '0,2;3,4').split(';')) for (const INTERO of ['1', '']) { console.log(`■ specie ${TIPO} ${INTERO ? 'prima' : 'dopo'}`); esito ||= spawnSync(process.execPath, ['prove/alberi-passaggi.mjs', `prove/uscite/fluido/passaggi-${TIPO}-${INTERO ? 'prima' : 'dopo'}.jpg`], { stdio: 'inherit', timeout: 60000, env: { ...process.env, PORTA, INTERO, TIPO, LIVELLO: 'ultra', DA: '70', FINO: '14' } }).status ?? 1 }
} finally { spawnSync('taskkill', ['/PID', String(s.pid), '/T', '/F']) }
process.exit(esito)
