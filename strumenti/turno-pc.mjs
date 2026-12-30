// Un solo browser alla volta sul PC condiviso, e solo se c'è memoria: node strumenti/turno-pc.mjs <chi> [--minuti 10] -- <comando> [argomenti]
// Aspetta il turno finché arriva (ORE_ATTESA per mettere un limite), lancia il comando, lo ferma se supera i minuti e lascia sempre il turno. Codice 75: turno o memoria non arrivati.
import { spawn, execFileSync } from 'node:child_process'
import { mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { cpus, freemem, tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
const A = process.argv.slice(2), k = A.indexOf('--'), chi = A[0], m = A.indexOf('--minuti'), minuti = m > 0 && m < k ? +A[m + 1] : 10, comando = A.slice(k + 1), SECCA = !!process.env.SECCA, SERVE = +(process.env.GB_LIBERI ?? (SECCA ? 2 : 6)) * 2 ** 30
if (SECCA && minuti > 3) { console.error('Prova secca: al massimo --minuti 3, e solo studio o una cosa sola. Il gioco intero va nella fila normale.'); process.exit(2) }
if (k < 1 || !comando.length || !(minuti > 0)) { console.error('Uso: turno-pc.mjs <chi> [--minuti 10] -- <comando>'); process.exit(2) }
const qui = fileURLToPath(new URL('..', import.meta.url)), comune = resolve(qui, execFileSync('git', ['rev-parse', '--git-common-dir'], { cwd: qui, encoding: 'utf8' }).trim()), GIOCO = join(comune, 'turno-pc'), T = SECCA ? join(comune, 'turno-pc-secca') : GIOCO, dorme = (s) => new Promise((r) => setTimeout(r, s * 1000))
const vivo = (p) => { try { process.kill(p, 0); return true } catch (e) { return e.code === 'EPERM' } }, padrone = () => { try { return JSON.parse(readFileSync(join(T, 'chi.json'), 'utf8')) } catch { return null } }
// SECCA=1: corsia a parte per foto dello studio e prove corte (3 minuti al massimo, 2 GB liberi), insieme a una partita. Se chi gioca misura i ms (MISURA=1) la corsia veloce aspetta che finisca.
// Fila: passa chi è arrivato prima; ogni minuto chiesto vale tre minuti d'attesa, così le prove corte non restano dietro a quelle lunghe. PRIMA=1 passa davanti.
const FILA = join(comune, SECCA ? 'coda-pc-secca' : 'coda-pc'), posto = join(FILA, `${process.pid}.json`), via = () => rmSync(posto, { force: true })
mkdirSync(FILA, { recursive: true }); writeFileSync(posto, JSON.stringify({ chi, pid: process.pid, peso: process.env.PRIMA ? 0 : Date.now() + minuti * 180e3 })); process.on('exit', via)
const davanti = () => { const f = []; for (const n of readdirSync(FILA)) try { const p = JSON.parse(readFileSync(join(FILA, n), 'utf8')); if (vivo(p.pid)) f.push(p); else rmSync(join(FILA, n), { force: true }) } catch {} f.sort((a, b) => a.peso - b.peso || a.pid - b.pid); return f.slice(0, Math.max(0, f.findIndex((p) => p.pid === process.pid))) }
const misurano = () => { try { const q = JSON.parse(readFileSync(join(GIOCO, 'chi.json'), 'utf8')); return q.misura && vivo(q.pid) ? q.chi : null } catch { return null } }
let mio = false; const lascia = () => { if (mio) { mio = false; rmSync(T, { recursive: true, force: true }) } }; process.on('exit', lascia)
const fine = Date.now() + (+process.env.ORE_ATTESA || Infinity) * 3600e3; let detto = 0
for (;;) {
  const f = davanti(), M = SECCA && misurano(); if (!f.length && !M) try { mkdirSync(T); mio = true; writeFileSync(join(T, 'chi.json'), JSON.stringify({ chi, pid: process.pid, misura: !!process.env.MISURA })) } catch (e) { if (!['EEXIST', 'EPERM', 'EACCES', 'EBUSY'].includes(e.code)) throw e } // Windows dà EPERM se chi lo aveva lo sta lasciando proprio ora
  if (mio && freemem() >= SERVE) break
  const p = mio ? null : padrone(); let perche = M ? `${M} sta misurando i ms` : mio ? `memoria libera ${(freemem() / 2 ** 30).toFixed(1)} GB, ne servono ${SERVE / 2 ** 30}` : `lo sta usando ${p?.chi ?? 'nessuno'}, davanti a me ${f.map((x) => x.chi).join(', ') || 'nessuno'}`
  if (p && !vivo(p.pid)) { const via = `${T}-vecchio-${process.pid}`; try { renameSync(T, via); rmSync(via, { recursive: true, force: true }) } catch {} continue } // chi l'aveva è morto senza lasciarlo
  lascia(); if (Date.now() > fine) { console.error('Turno non arrivato:', perche); process.exit(75) }
  if (Date.now() - detto > 60e3) { detto = Date.now(); console.log('Aspetto il turno:', perche) } await dorme(f.length ? 3 : .4) // PRIMA=1: la prova che serve per pubblicare, solo la regia
}
// MISURA=1: tenendo il turno (così nessuna prova secca nuova parte) aspetta che finisca quella secca già in corso e che si chiudano i Chrome di prova lanciati fuori turno; dopo 4 minuti parte lo stesso e lo scrive.
const estranei = () => { try { const q = JSON.parse(readFileSync(join(comune, 'turno-pc-secca', 'chi.json'), 'utf8')); if (vivo(q.pid)) return `prova secca ${q.chi}` } catch {} if (process.platform === 'win32') try { const n = +execFileSync('powershell', ['-NoProfile', '-Command', "@(Get-CimInstance Win32_Process -Filter \"Name='chrome.exe'\" | Where-Object { $_.CommandLine -match 'puppeteer|--enable-automation|--remote-debugging-port' -and $_.CommandLine -notmatch '--type=' }).Count"], { encoding: 'utf8' }); if (n > 0) return `${n} Chrome di prova fuori turno` } catch {} return null }
// Anche il processore deve essere quasi libero: prove Node, find e antivirus gonfiano i ms quanto un altro browser. Durante la misura si segna quanta memoria è rimasta e quanto era pieno il processore.
const conta = () => cpus().reduce((a, { times: t }) => { const tot = t.user + t.nice + t.sys + t.irq + t.idle; return [a[0] + tot - t.idle, a[1] + tot] }, [0, 0]), pieno = (a, b) => Math.round(100 * (b[0] - a[0]) / Math.max(1, b[1] - a[1])), occupato = async () => { const a = conta(); await dorme(3); const p = pieno(a, conta()); return p > 25 ? `processore al ${p}%` : null }
if (process.env.MISURA) for (const da = Date.now(); ;) { const e = estranei() ?? await occupato(); if (!e) break; if (Date.now() - da > 240e3) { console.log(`MISURA SPORCA: parto con ${e}`); break } console.log('Prima di misurare aspetto:', e); await dorme(8) }
// Chi viene fermato lascia il profilo del suo Chrome fra i temporanei, circa 130 MB l'uno. Alla fine si tolgono solo quelli nati durante questa prova e che nessun Chrome acceso sta usando.
const inizio = Date.now(), profili = () => { if (process.platform !== 'win32') return; try { const usati = execFileSync('powershell', ['-NoProfile', '-Command', "Get-CimInstance Win32_Process -Filter \"Name='chrome.exe'\" | ForEach-Object { $_.CommandLine }"], { encoding: 'utf8', maxBuffer: 2 ** 26 }); for (const n of readdirSync(tmpdir())) if (n.startsWith('puppeteer_dev_chrome_profile-') && !usati.includes(n)) try { const p = join(tmpdir(), n), t = statSync(p).birthtimeMs; if (t >= inizio && t < Date.now() - 1e4) rmSync(p, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }) } catch {} /* uno bloccato non ferma gli altri */ } catch {} }
via(); const f = spawn(comando[0], comando.slice(1), { stdio: 'inherit' }), ferma = () => { if (f.exitCode === null) { if (process.platform === 'win32') try { execFileSync('taskkill', ['/PID', String(f.pid), '/T', '/F'], { stdio: 'ignore' }) } catch {} else f.kill() } }
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => { ferma(); process.exit(130) })
let ram = freemem(), cpu = 0, prima = conta(); const spia = process.env.MISURA && setInterval(() => { const ora = conta(); cpu = Math.max(cpu, pieno(prima, ora)); prima = ora; ram = Math.min(ram, freemem()) }, 5000)
let tardi = false; const o = setTimeout(() => { tardi = true; console.error(`Fermato dopo ${minuti} minuti`); ferma() }, minuti * 60e3)
f.on('error', (e) => { console.error(e.message); process.exit(1) }); f.on('close', async (c) => { clearTimeout(o); if (spia) { clearInterval(spia); console.log(`Durante la misura: memoria libera minima ${(ram / 2 ** 30).toFixed(1)} GB, processore al massimo ${cpu}%, gioco compreso${ram < 1.5 * 2 ** 30 || cpu > 85 ? ' — MISURA SPORCA' : ''}`) } lascia(); await dorme(2); profili(); process.exit(tardi ? 124 : c ?? 1) })
