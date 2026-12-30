// Quali programmi della scheda nascono DOPO il caricamento, e chi li chiede: dieci minuti di gioco senza leve (discese, terrazza, dal giorno alla sera).
//   PORTA=5410 USCITE=cartella node prove/spigolo-programmi.mjs dopo      TEMPO=0.1 per provare lo script in fretta
// «A META DISEGNO» = il disegno era già cominciato e aspetta fermo la cottura; «guardia» e «preparato» = in disparte. In USCITE: programmi.jsonl (tutto) e il riassunto nel testo.
import puppeteer from 'puppeteer-core'
import { spawn } from 'node:child_process'
import { mkdirSync, readFileSync, rmSync } from 'node:fs'
import { spiaScheda } from './scheda-spia.mjs'
if (process.argv[2] === 'prima') { console.log('qui non c’è un prima'); process.exit(0) }
const E = process.env, U = E.USCITE ?? 'prove/uscite/spigolo', FILE = `${U}/programmi.jsonl`, K = +(E.TEMPO ?? 1), dormi = (ms) => new Promise((f) => setTimeout(f, ms)); mkdirSync(U, { recursive: true }); rmSync(FILE, { force: true })
const env = { ...E, PORTA: E.PORTA ?? '5410', SPIA: E.SPIA ?? '9377', APRE: 'ultra', LIVELLO: 'ultra', SU: 'spento', MISURA: E.MISURA ?? '1920x1080', APERTURA: E.APERTURA ?? '1200' }
const G = spawn(process.execPath, ['prove/giro-fluido.mjs', 'apri'], { stdio: ['ignore', 'pipe', 'inherit'], env }); let b = null, male = 0
try {
  await new Promise((si, no) => { G.stdout.on('data', (d) => { const t = String(d); if (!/^·/.test(t)) process.stdout.write(t.slice(0, 600)); if (/pronta in/.test(t)) si() }); G.on('exit', () => no(Error('il gioco non è partito'))) })
  b = await puppeteer.connect({ browserURL: `http://127.0.0.1:${env.SPIA}`, defaultViewport: null, protocolTimeout: 1200000 }); const p = (await b.pages()).find((q) => q.url().includes(':' + env.PORTA))
  await spiaScheda(p, b, FILE, () => null); await p.evaluate(() => { __giro.regola('ultra', 'spento'); __s.scena.dimensiona() })
  const dove = (l) => p.evaluate((l) => { globalThis.__leva45 = l }, l), conto = () => p.evaluate(() => [__s.scena.r.info.programs.length, __programmi45.length, __s.scena.r.info.render.frame])
  const tratto = async (nome, posto, sec, dopo) => { // lo spostamento non è gioco vero: i primi dieci secondi si contano a parte
    const a = await conto(); await dove('arrivo · ' + nome); if (posto) await p.evaluate((q) => __giro.vai(q), posto); if (dopo) await dopo(); await dormi(10000 * K); const m = await conto(); await dove(nome); return { nome, a, m, fine: async () => { const z = await conto(); console.log('▪', nome, JSON.stringify({ programmi: z[0], arrivando: m[1] - a[1], in_corsa: z[1] - m[1], quadri: z[2] - m[2], secondi: sec })) } } }
  for (const [nome, posto, sec] of [['discesa Rinner', 'veloce', 90], ['discesa Saxner', 'saxner', 90], ['discesa in valle', 'valle', 90]]) { const t = await tratto(nome, posto, sec); await dormi(sec * 1000 * K); await t.fine() }
  { const t = await tratto('terrazza', 'terrazza', 90, () => p.evaluate(() => { const S = __s.S; S.giro.vai(268, -1322, 0); S.d.v = 0 })); await dormi(90000 * K); console.log('  dove', JSON.stringify(await p.evaluate(() => [__s.S.d.x, __s.S.d.z].map(Math.round)))); await t.fine() }
  for (const [nome, posto] of [['dal giorno alla sera, terrazza', 'terrazza'], ['dal giorno alla sera, Saxner', 'saxner']]) { // dalle 15 alle 21 a passi di cinque minuti, senza salti
    const t = await tratto(nome, posto, 110, () => p.evaluate((q) => { if (q === 'terrazza') { __s.S.giro.vai(268, -1322, 0); __s.S.d.v = 0 } __s.scena.ap.cielo.ora(15, 0) }, posto)); for (let h = 15; h <= 21.001; h += 1 / 12) { await p.evaluate((h) => __s.scena.ap.cielo.ora(h, 0), h); await dormi(1500 * K) } await t.fine() }
} catch (e) { male = 1; console.log('ERR', e.stack) } finally { try { await b?.close() } catch {} G.kill() }
let L = []; try { L = readFileSync(FILE, 'utf8').trim().split('\n').map((q) => JSON.parse(q)) } catch {}
const nati = L.filter((q) => q.che === 'programma nato'), corsa = nati.filter((q) => !/^arrivo/.test(q.leva ?? '')), gruppi = new Map(); for (const q of corsa) { const k = [q.come, q.leva, q.tipo ?? q.nome].join(' · '); gruppi.set(k, [...(gruppi.get(k) ?? []), q]) }
console.log(`▪ nati dopo il caricamento: ${nati.length}, di cui in corsa ${corsa.length}; a metà disegno ${nati.filter((q) => q.come === 'A META DISEGNO').length}; schede perse ${L.filter((q) => q.che === 'contesto perso').length}`)
for (const [k, v] of [...gruppi].sort((a, b) => b[1].length - a[1].length)) console.log('▪', v.length, k)
for (const q of nati.filter((q) => q.come === 'A META DISEGNO')) console.log('▪ A META', q.leva, '|', q.tipo, '|', JSON.stringify(q.diverso).slice(0, 700), '| chi', q.chi.slice(0, 500))
for (const q of L.filter((q) => q.che === 'pagina ferma')) console.log('▪ FERMA', q.ms, 'ms', q.in, '|', q.programma?.tipo ?? '-', '|', q.programma?.leva ?? '', '|', q.chi.slice(0, 300))
if (!nati.length && !male) console.log('▪ nessun programma nato')
setTimeout(() => process.exit(male), 1000)
