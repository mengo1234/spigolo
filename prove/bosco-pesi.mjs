// Il bosco a pezzi in un turno solo: apre server e gioco, misura, chiude tutto quello che ha aperto.
// MISURA=1920x1080 node <…>/turno-pc.mjs audio --minuti 6 -- node prove/bosco-pesi.mjs [nome]
import { spawn, spawnSync } from 'node:child_process'
import { cpus } from 'node:os'
import { createServer } from 'node:net'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
const libera = () => new Promise((v) => { const s = createServer().listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => v(port)) }) })
const vite = ['node_modules', '../../../node_modules'].map((d) => d + '/vite/bin/vite.js').find(existsSync)
const nome = process.argv[2] ?? 'bosco-pesi', DOVE = 'prove/uscite/fluido'; mkdirSync(DOVE, { recursive: true })
const PORTA = await libera(), SPIA = await libera(), env = { ...process.env, MISURA: process.env.MISURA?.includes('x') ? process.env.MISURA : '1920x1080', PORTA, SPIA, POSTI: process.env.POSTI ?? 'bosco', LIVELLO: 'ultra', SU: 'spento', APRE: 'ultra', GIRI: process.env.GIRI ?? 9 }
if (nome === 'paese-gruppi') Object.assign(env, { PASSI: 'pesi', NASCITE: 1, GIRI: 9, SOLO: 'gr ,ombre vicine,campioni,angoli,un quarto,mio ombre' }) // la classifica del paese
if (env.SOLO && !env.SOLO.includes('mio ombre')) env.SOLO = 'mio ombre,mio passaggio,' + env.SOLO
if (env.SOLO) env.SOLO = env.SOLO.replace(',mio bordi', '') // sulla 890M già misurati: non tolgono niente
// quanto è occupato il PC, per sapere se i ms valgono
const giri = () => cpus().reduce((q, { times: t }) => [q[0] + t.idle, q[1] + t.idle + t.user + t.sys + t.irq], [0, 0]); let prima = giri()
const occupato = () => { const o = giri(), v = 1 - (o[0] - prima[0]) / Math.max(1, o[1] - prima[1]); prima = o; return `${(v * cpus().length).toFixed(1)} processori logici su ${cpus().length}` }
const inizio = Date.now(), FINE = +(process.env.FINE ?? 330) * 1000, figli = []; let fuori = ''
const scrivi = (t) => { fuori += t; process.stdout.write(t) }
const via = (c, a, e = env) => { const f = spawn(c, a, { env: e, stdio: ['ignore', 'pipe', 'pipe'] }); figli.push(f); f.stdout.on('data', (d) => scrivi(String(d))); f.stderr.on('data', (d) => scrivi(String(d))); return f }
const fai = (che, piu = {}) => new Promise((v) => { const t = Date.now(); occupato(); const f = via(process.execPath, ['prove/giro-fluido.mjs', che, nome], { ...env, ...piu }), basta = setTimeout(() => { scrivi(`■ ${che}: fermato, il turno finisce\n`); f.kill() }, Math.max(1000, FINE - (t - inizio))); f.on('exit', (c) => { clearTimeout(basta); scrivi(`■ ${che}: esce ${c} dopo ${((Date.now() - t) / 1000).toFixed(0)} s, PC (gioco compreso): ${occupato()}\n`); v(c) }) })
const chiudi = () => { for (const f of figli) if (f.exitCode === null && f.pid) spawnSync('taskkill', ['/PID', String(f.pid), '/T', '/F']); writeFileSync(`${DOVE}/${nome}.txt`, fuori) }
let esito = 1
try {
  via(process.execPath, [vite, '--config', 'prove/vite45.config.js', '--host', '127.0.0.1', '--port', String(PORTA), '--strictPort'])
  for (let i = 0; i < 60; i++) { try { await fetch(`http://127.0.0.1:${PORTA}/`); break } catch { await new Promise((r) => setTimeout(r, 500)) } }
  const g = via(process.execPath, ['prove/giro-fluido.mjs', 'apri'])
  await new Promise((v, no) => { const o = setInterval(() => { if (/pronta in/.test(fuori)) { clearInterval(o); v() } else if (g.exitCode !== null || Date.now() - inizio > 240000) { clearInterval(o); no(Error('il gioco non si è aperto')) } }, 500) })
  await new Promise((r) => setTimeout(r, 6000))
  esito = 0
  if (nome === 'paese-gruppi') for (const P of (process.env.POSTI ?? 'fermata,centro,parcheggio,bordo').split(',')) { for (const q of ['giro', ...(process.env.FOTO ? ['foto'] : []), 'pesi']) { esito = (await fai(q, { POSTI: P })) || esito; if (/PERSA la scheda/.test(fuori)) throw Error(`scheda persa a ${P}, ${q}: il resto non vale, mi fermo`) } if (P !== 'bordo' && P !== 'parcheggio') await fai('conti', { POSTI: P }) }
  else for (const q of (process.env.PASSI ?? 'pesi,ombre,vista').split(',')) esito ||= await fai(q)
  await fai('chiudi')
} catch (e) { esito = 1; scrivi('■ ' + e.message + '\n') } finally { chiudi() }
process.exit(esito)
