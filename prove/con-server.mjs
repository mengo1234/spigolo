// Accende il proprio server di prova, lancia una prova del browser e lo spegne: node prove/con-server.mjs prove/spigolo-animali-colpiti.mjs dopo   (serve su Linux di GitHub: strumenti/giro-nuvola.sh, con ANGOLO=swiftshader)
import { spawn } from 'node:child_process'
import { createServer } from 'vite'
const server = await createServer({ root: process.cwd(), logLevel: 'error', server: { port: +(process.env.PORTA ?? 5480), strictPort: !!process.env.PORTA, host: '127.0.0.1', watch: null, hmr: false } }); await server.listen(); const PORTA = String(server.httpServer.address().port) // senza PORTA prende la prima libera
const f = spawn(process.execPath, process.argv.slice(2), { stdio: 'inherit', env: { ...process.env, SOLO_STUDIO: '1', PORTA } }), c = await new Promise((k) => f.on('exit', (c) => k(c ?? 1)))
await server.close(); process.exit(c)
