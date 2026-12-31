// I tre punti della classifica del paese visti nel gioco, prima di occupare il PC: una foto per punto, che cosa c'è attorno, e un giro corto dei pesi per vedere che il banco arrivi in fondo (i ms dei Mac non contano).
//   PORTA=5410 USCITE=cartella node prove/spigolo-paese-fluido.mjs dopo      col gioco già servito · POSTI=fermata,centro,parcheggio
import { spawn, spawnSync } from 'node:child_process'
import { copyFileSync, mkdirSync, readdirSync } from 'node:fs'
if (process.argv[2] === 'prima' && !process.env.PRIMA) { console.log('qui non c’è un prima'); process.exit(0) }
const E = process.env, U = E.USCITE ?? 'prove/uscite/spigolo'; mkdirSync(U, { recursive: true })
const env = { ...E, PORTA: E.PORTA ?? '5410', SPIA: E.SPIA ?? '9379', LIVELLO: 'ultra', APRE: 'ultra', SU: 'spento', MISURA: E.MISURA ?? '1280x720', NASCITE: '1', GIRI: '1', SOLO: 'gr ,ombre vicine,campioni' }
const G = spawn(process.execPath, ['prove/giro-fluido.mjs', 'apri'], { stdio: ['ignore', 'pipe', 'inherit'], env }); let male = 0
try {
  await new Promise((si, no) => { G.stdout.on('data', (d) => { const t = String(d); if (!/^·/.test(t)) process.stdout.write(t.slice(0, 600)); if (/pronta in/.test(t)) si() }); G.on('exit', () => no(Error('il gioco non è partito'))) })
  for (const P of (E.POSTI ?? 'fermata,incrocio').split(',')) for (const che of (E.CHE ?? 'foto').split(',')) { const r = spawnSync(process.execPath, ['prove/giro-fluido.mjs', che, 'paese-prova'], { env: { ...env, POSTI: P }, encoding: 'utf8', timeout: +(E.MINUTI ?? 8) * 60e3, maxBuffer: 1 << 28 }); console.log(`■ ${P} ${che}: esce ${r.status}\n` + (r.stdout + r.stderr).split('\n').filter((l) => !/warn/.test(l)).slice(-60).join('\n').slice(0, 9000)); if (r.status !== 0) male = 1 }
  for (const f of readdirSync('prove/uscite/fluido').filter((f) => f.startsWith('paese-prova'))) copyFileSync('prove/uscite/fluido/' + f, `${U}/${f}`)
} catch (e) { male = 1; console.log('ERR', e.stack) } finally { G.kill(); setTimeout(() => process.exit(male), 1000) }
