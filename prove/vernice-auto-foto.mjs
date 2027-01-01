// Avvia la pagina dello studio e fotografa la scena delle auto e della rete, poi chiude tutto. SECCA=1 node …/turno-pc.mjs autobus-vernice --minuti 3 -- node prove/vernice-auto-foto.mjs <cartella>
import { spawn } from 'node:child_process'
const PORTA = '5447', S = spawn(process.execPath, [process.env.VITE ?? 'C:/Progetti/Spigolo/node_modules/vite/bin/vite.js', '--port', PORTA, '--strictPort', '--host', '127.0.0.1'], { stdio: 'ignore' }); let k = 1
try { for (let i = 0; i < 60; i++) { if (await fetch(`http://127.0.0.1:${PORTA}/prove/vernice-studio.html`).then((r) => r.ok, () => false)) break; await new Promise((r) => setTimeout(r, 500)) }
  k = await new Promise((r) => spawn(process.execPath, ['prove/vernice-studio.mjs', process.argv[2], ...(process.argv.length > 3 ? process.argv.slice(3) : ['auto'])], { stdio: 'inherit', env: { ...process.env, PORTA } }).on('close', r)) } finally { S.kill() } process.exit(k ?? 1)
