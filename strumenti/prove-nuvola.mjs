// Lo usa .github/workflows/spigolo-nuvola.yml: node strumenti/prove-nuvola.mjs prove una-copia folla-corta · node strumenti/prove-nuvola.mjs riassunto <cartella>
// Una prova rossa si rifà sul codice di main: se è rossa anche lì si segna «già rossa su main» e non conta. Esiti in prove/uscite/nuvola/esiti.json.
import { execFileSync, spawnSync } from 'node:child_process'
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
const [, , che, ...L] = process.argv
if (che === 'prove') {
  const esiti = [], prova = (t, cwd) => { const da = Date.now(), r = spawnSync(process.execPath, ['--expose-gc', `prove/${t}.mjs`], { cwd, encoding: 'utf8', timeout: 480000, maxBuffer: 1 << 28 }), testo = `${r.stdout ?? ''}${r.stderr ?? ''}`; return { ok: r.status === 0, s: Math.round((Date.now() - da) / 1000), testo: r.error?.code === 'ETIMEDOUT' ? testo + '\noltre 8 minuti' : testo } }
  let main = null; const suMain = () => { if (!main) { execFileSync('git', ['fetch', '-q', '--depth', '1', 'origin', 'main']); execFileSync('git', ['worktree', 'add', '-q', '--detach', '.main', 'FETCH_HEAD']); main = '.main' } return main }
  const scrivi = () => { mkdirSync('prove/uscite/nuvola', { recursive: true }); writeFileSync('prove/uscite/nuvola/esiti.json', JSON.stringify([...esiti, ...L.slice(esiti.length).map((t) => ({ t, esito: 'NON FATTA', s: 0, dice: '' }))])) }; scrivi() // se il lavoro scade, si vede quali mancano
  for (const t of L) {
    const r = prova(t, '.'); let esito = r.ok ? 'verde' : 'ROSSA'
    if (!r.ok) { const m = suMain(); if (!existsSync(join(m, 'prove', `${t}.mjs`))) esito = 'ROSSA, su main non c’è'; else if (!prova(t, m).ok) esito = 'già rossa su main' }
    console.log(`\n===== ${t}: ${esito}, ${r.s} s\n${r.testo.trim().split('\n').slice(r.ok ? -4 : -40).join('\n').slice(-6000)}`)
    esiti.push({ t, esito, s: r.s, dice: r.testo.trim().split('\n').filter((q) => /Error|NO |ROSS|oltre/.test(q)).at(0)?.slice(0, 160) ?? '' })
    scrivi()
  }
  process.exit(esiti.some((e) => e.esito.startsWith('ROSSA')) ? 1 : 0)
} else {
  const lavori = JSON.parse(process.env.LAVORI ?? '[]'), E = []; if (existsSync(L[0])) for (const d of readdirSync(L[0])) { const f = join(L[0], d, 'esiti.json'); if (existsSync(f)) E.push(...JSON.parse(readFileSync(f, 'utf8'))) }
  const rosse = E.filter((e) => e.esito.startsWith('ROSSA')), vecchie = E.filter((e) => e.esito.startsWith('già')), mancano = E.filter((e) => e.esito === 'NON FATTA'), attesi = lavori.filter((q) => /prove-\d/.test(q.name) && q.conclusion && q.conclusion !== 'success').map((q) => q.name), R = [`RIASSUNTO: ${E.filter((e) => e.esito === 'verde').length} verdi, ${rosse.length} ROSSE, ${vecchie.length} già rosse su main${mancano.length ? `, ${mancano.length} NON FATTE` : ''}`, ...rosse.map((e) => `ROSSA ${e.t} (${e.esito}): ${e.dice}`), ...mancano.map((e) => `NON FATTA ${e.t}: il lavoro si è fermato prima`), ...(attesi.length && !rosse.length && !mancano.length ? attesi.map((n) => `lavoro ${n}: NON PASSA prima delle prove, guarda il giro`) : []), ...vecchie.map((e) => `già rossa su main: ${e.t}`), ...lavori.filter((q) => q.conclusion && q.conclusion !== 'success' && !/prove-\d/.test(q.name)).map((q) => `lavoro ${q.name}: ${q.conclusion === 'cancelled' ? 'annullato' : 'NON PASSA'}`), ...lavori.filter((q) => /costruzione/.test(q.name) && q.conclusion === 'success').map(() => 'costruzione: verde')]
  console.log(R.map((r) => '▪ ' + r).join('\n')); if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, R.map((r) => '- ' + r).join('\n') + '\n')
}
