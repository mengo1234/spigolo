// Porta il proprio ramo su main, uno alla volta e solo se le prove passano. Dalla propria copia, tutto già registrato:
//   node strumenti/su-main.mjs <tema> <prova[:argomento]> [altre prove Node del pezzo]     es. node strumenti/su-main.mjs lago lago protetti-urti
//   PROVA=1 davanti: fa tutto tranne la spinta su main.
// Aspetta il turno, unisce origin/main nel ramo, controlla, costruisce, lancia le prove e spinge. Mai push forzati. Non pubblica il sito: quello lo fa la regia.
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdirSync, rmSync, writeFileSync, readFileSync, readdirSync, existsSync } from 'node:fs'
import { join, resolve } from 'node:path'
const [tema, ...prove] = process.argv.slice(2); const dico = (s) => console.log('· ' + s), pausa = (s) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, s * 1000)
if (!tema || !prove.length) { console.log('uso: node strumenti/su-main.mjs <tema> <prova> [altre]'); process.exit(2) }
const git = (...a) => execFileSync('git', a, { encoding: 'utf8', maxBuffer: 1 << 28 }).trim(), prova = (...a) => spawnSync('git', a, { encoding: 'utf8', timeout: 60000 })
const ramo = git('branch', '--show-current'); if (!ramo || ramo === 'main') { dico('serve il proprio ramo, non main'); process.exit(2) }
if (git('status', '--porcelain')) { dico('ci sono cambi non registrati: prima il commit'); process.exit(2) }
const comune = resolve(git('rev-parse', '--git-common-dir')), T = join(comune, 'turno-main'), chi = join(T, 'chi.json')
const vivo = (p) => { try { process.kill(p, 0); return true } catch (e) { return e.code === 'EPERM' } }
let mio = false; const lascia = () => { if (mio) { mio = false; rmSync(T, { recursive: true, force: true }) } }
process.on('exit', lascia); for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => process.exit(130))
for (let t0 = Date.now(), detto = 0; !mio;) {
  try { mkdirSync(T); mio = true; writeFileSync(chi, JSON.stringify({ chi: tema, pid: process.pid })) } catch (e) {
    if (!['EEXIST', 'EPERM', 'EACCES', 'EBUSY'].includes(e.code)) throw e
    let c = null; try { c = JSON.parse(readFileSync(chi, 'utf8')) } catch {}
    if (c && !vivo(c.pid)) { rmSync(T, { recursive: true, force: true }); continue }
    if (Date.now() - t0 > 90 * 60000) { dico('dopo novanta minuti il turno è ancora di ' + c?.chi); process.exit(4) }
    if (Date.now() > detto) { dico('main è di ' + (c?.chi ?? 'un\'altra chat') + ', aspetto'); detto = Date.now() + 5 * 60000 } pausa(10)
  }
}
const prendi = () => { for (let i = 0; i < 6; i++) { if (prova('fetch', '-q', 'origin', 'main').status === 0) return; pausa(5) } dico('la rete non risponde'); process.exit(5) }
const NOME = ['-c', 'user.name=mengo1234', '-c', 'user.email=104265848+mengo1234@users.noreply.github.com']
const fallo = (nome, c, a, minuti) => { const r = spawnSync(c, a, { encoding: 'utf8', timeout: minuti * 60000, maxBuffer: 1 << 28 }); if (r.status === 0) { dico('ok ' + nome); return } console.log(((r.stdout ?? '') + (r.stderr ?? '')).split('\n').slice(-30).join('\n')); dico('NON PASSA: ' + nome + '. Main non è cambiato'); process.exit(1) }
for (let giro = 0; giro < 4; giro++) {
  prendi()
  const m = spawnSync('git', [...NOME, 'merge', '--no-edit', '-m', 'Unione di main in ' + ramo, '-m', 'Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>', 'origin/main'], { encoding: 'utf8' })
  if (m.status) { const f = git('diff', '--name-only', '--diff-filter=U'); prova('merge', '--abort'); dico('conflitto con main, rimesso com\'era. Unisci a mano tenendo entrambi i lavori, poi rilancia:\n' + (f || m.stderr)); process.exit(3) }
  const cambia = git('diff', '--name-only', 'origin/main', 'HEAD').split('\n').filter(Boolean); if (!cambia.length) { dico('main ha già tutto'); process.exit(0) }
  const voci = cambia.filter((f) => /storia26/.test(f)); if (voci.length) { dico('dentro ci sono le voci della storia, che Fabio non ha ancora ascoltato: toglile da questo ramo\n' + voci.slice(0, 5).join('\n')); process.exit(1) }
  dico(cambia.length + ' file cambiano rispetto a main')
  for (const f of readdirSync('src').filter((f) => f.endsWith('.js'))) { const t = readFileSync(join('src', f), 'utf8'); if (/^(<<<<<<<|>>>>>>>) /m.test(t)) { dico('unione lasciata a metà in src/' + f); process.exit(1) } }
  const vite = [resolve('node_modules/vite/bin/vite.js'), join(comune, '../node_modules/vite/bin/vite.js')].find(existsSync); if (!vite) { dico('manca vite: npm ci'); process.exit(2) }
  fallo('costruzione', process.execPath, [vite, 'build'], 5)
  const tutte = [...new Set([...prove, ...(existsSync('prove/protetti-urti.mjs') ? ['protetti-urti'] : [])])]
  for (const p of tutte) { const [n, a] = p.split(':'); if (!existsSync(`prove/${n}.mjs`)) { dico('manca prove/' + n + '.mjs'); process.exit(2) } fallo('prova ' + p, process.execPath, [`prove/${n}.mjs`, ...(a ? [a] : [])], 10) }
  if (git('status', '--porcelain', '--untracked-files=no')) { dico('le prove hanno cambiato dei file: guarda git status, poi rilancia'); process.exit(1) }
  if (process.env.PROVA) { dico('PROVA=1: mi fermo prima della spinta'); process.exit(0) }
  const base = git('rev-parse', 'origin/main'); let andata = false
  for (let i = 0; i < 6 && !andata; i++) { const r = prova('push', '-q', 'origin', 'HEAD:refs/heads/main'); andata = r.status === 0; if (!andata) { prendi(); if (git('rev-parse', 'origin/main') === git('rev-parse', 'HEAD')) andata = true; else if (git('rev-parse', 'origin/main') !== base) break; else pausa(5) } }
  if (andata) { prova('push', '-q', 'origin', 'HEAD:refs/heads/' + ramo); dico(`${tema} è su main: ${git('rev-parse', '--short', 'HEAD')}`); process.exit(0) }
  dico('main è cambiato nel frattempo, ricomincio')
}
dico('non ci sono riuscito in quattro giri'); process.exit(1)
