// Tutte le prove senza browser, un gruppo per volta: node prove/tutte-node.mjs 1-8   (gruppo 1 di 8)
// Quelle rosse si rifanno su origin/main: «NUOVO» = l'ha rotta questo ramo (esce con 1), «già rossa» = era rossa anche prima.
import { readdirSync, readFileSync, existsSync, symlinkSync } from 'node:fs'
import { spawn, execFileSync } from 'node:child_process'
import { tmpdir, cpus } from 'node:os'
import { join, resolve } from 'node:path'
const [k, n] = (process.argv[2] || '1-1').split('-').map(Number), qui = resolve('.')
const visto = new Map()
/** Vero se la prova, o un modulo di prove che usa, apre un browser o vuole un server. */
function browser(f) {
  if (visto.has(f)) return visto.get(f)
  visto.set(f, false); const t = readFileSync(f, 'utf8')
  let b = /puppeteer|chromium|process\.env\.(PORTA|CHROME)|127\.0\.0\.1|localhost/.test(t)
  for (const m of t.matchAll(/from\s*['"](\.\/[^'"]+\.m?js)['"]/g)) { const g = join('prove', m[1]); if (!b && existsSync(g)) b = browser(g) }
  visto.set(f, b); return b
}
const prove = readdirSync('prove').filter(f => f.endsWith('.mjs') && f !== 'tutte-node.mjs' && !browser(join('prove', f))).sort().filter((_, i) => i % n === k - 1)
const una = (f, cwd) => new Promise(r => {
  const p = spawn(process.execPath, [join('prove', f)], { cwd }); let t = ''; const u = d => { t = (t + d).slice(-4000) }
  p.stdout.on('data', u); p.stderr.on('data', u); const o = setTimeout(() => { t += '\nFUORI TEMPO'; p.kill('SIGKILL') }, 240000)
  p.on('close', c => { clearTimeout(o); r({ f, c: c ?? 1, t }) })
})
async function gira(l, cwd) { const fuori = [], coda = [...l]; await Promise.all(Array.from({ length: Math.min(4, cpus().length) }, async () => { while (coda.length) fuori.push(await una(coda.shift(), cwd)) })); return fuori }
const rosse = (await gira(prove, qui)).filter(x => x.c)
console.log(`gruppo ${k} di ${n}: ${prove.length} prove, ${rosse.length} rosse`)
let nuove = 0
if (rosse.length) {
  const b = join(tmpdir(), 'spigolo-base-' + process.pid); execFileSync('git', ['worktree', 'add', '--detach', b, 'origin/main'], { stdio: 'ignore' })
  try {
    if (existsSync('node_modules')) symlinkSync(resolve('node_modules'), join(b, 'node_modules'), 'junction')
    const c = await gira(rosse.filter(x => existsSync(join(b, 'prove', x.f))).map(x => x.f), b)
    for (const x of rosse) { const p = c.find(y => y.f === x.f), vecchia = p && p.c; if (!vecchia) nuove++
      console.log(`\n${vecchia ? 'già rossa' : p ? 'NUOVO' : 'NUOVO (prova che su main non c\'è)'} ${x.f}\n${x.t.split('\n').slice(-(vecchia ? 3 : 25)).join('\n')}`) }
  } finally { console.log('copia di main usata per il confronto: ' + b) }
}
console.log(`nuove rosse: ${nuove}`); process.exit(nuove ? 1 : 0)
