// Millisecondi della versione unita contro main, negli stessi posti e sulla stessa macchina: main, unita, unita, main (così il calore pesa uguale).
//   node prove/unito-ms.mjs <cartella di main> [secondi]     dentro turno-pc.mjs: apre una finestra a schermo intero. POSTI, LIVELLO, MISURA come prove/giro-fluido.mjs
import { spawn } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
const [, , main, secondi = '8'] = process.argv; if (!main || !existsSync(`${main}/src/main.js`)) { console.error('Manca la cartella di main'); process.exit(2) }
const VITE = ['node_modules', '../../../node_modules'].map((q) => `${q}/vite/bin/vite.js`).find(existsSync), E = { ...process.env, LIVELLO: process.env.LIVELLO ?? 'ultra', MISURA: process.env.MISURA ?? '1920x1080', POSTI: process.env.POSTI ?? 'saxner,bosco,paese,terrazza,stazione,festa,lago,cadute,dialogo,veloce' }
const dormi = (ms) => new Promise((r) => setTimeout(r, ms)), fatti = { main: [], unita: [] }, figli = new Set(), via = (f) => { figli.delete(f); f.kill() }; process.on('exit', () => figli.forEach((f) => f.kill()))
const lancia = (a, env, cwd = '.') => { const f = spawn(process.execPath, a, { cwd, env, stdio: ['ignore', 'pipe', 'pipe'] }); figli.add(f); f.testo = ''; for (const q of [f.stdout, f.stderr]) q.on('data', (t) => { f.testo += t }); f.fine = new Promise((r) => f.on('close', (c) => { figli.delete(f); r(c) })); return f }
let n = 0; for (const chi of ['main', 'unita', 'unita', 'main']) {
  const PORTA = String(5491 + n), SPIA = String(9391 + n), env = { ...E, PORTA, SPIA }, nome = `unito-${chi}-${++n}`, radice = chi === 'main' ? main : process.cwd()
  const vite = lancia([VITE, radice, '--port', PORTA, '--strictPort', '--host', '127.0.0.1'], env); for (let i = 0; i < 60 && !await fetch(`http://127.0.0.1:${PORTA}/`).then((r) => r.ok, () => false); i++) await dormi(500)
  const apri = lancia(['prove/giro-fluido.mjs', 'apri'], env); for (let i = 0; i < 300 && !/pronta in/.test(apri.testo) && apri.exitCode === null; i++) await dormi(1000)
  if (!/pronta in/.test(apri.testo)) { console.error(nome, 'non si apre:', apri.testo.slice(-600)); via(vite); via(apri); continue }
  const giro = lancia(['prove/giro-fluido.mjs', 'giro', nome, secondi], env), c = await giro.fine; console.log(`■ ${nome} (${c})\n${giro.testo}`)
  await lancia(['prove/giro-fluido.mjs', 'chiudi'], env).fine; via(apri); via(vite)
  for (const r of giro.testo.split('\n')) { const m = r.match(/^(\S+)\s+fps\s+([\d.]+) · 1%\s+([\d.]+) · max\s+([\d.]+) ms · cpu\s+([\d.]+) \((\d+)\) · scheda\s+([\d.]+) \((\d+)\)/); if (m) fatti[chi].push([m[1], +m[2], +m[3], +m[4], +m[5], +m[7]]) }
  await dormi(4000)
}
const media = (chi, p, i) => { const v = fatti[chi].filter((q) => q[0] === p).map((q) => q[i]); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN }, da = (p, i) => `${media('main', p, i).toFixed(1)} → ${media('unita', p, i).toFixed(1)}`, righe = [...new Set(fatti.unita.map((q) => q[0]))].map((p) => `| ${p} | ${[1, 2, 4, 5].map((i) => da(p, i)).join(' | ')} |`)
const T = `${E.LIVELLO}, ${E.MISURA}, medie di due giri (main → unita)\n| Posto | fps | 1% peggiore | processore ms | scheda ms |\n|---|---|---|---|---|\n${righe.join('\n')}`; console.log(T); writeFileSync('prove/uscite/unito-ms.md', T); process.exit(0)
