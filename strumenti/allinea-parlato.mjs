// Prepara i tempi dei suoni di ogni voce incisa: node strumenti/allinea-parlato.mjs [cartella di lavoro] [--nuove]
//   --nuove: solo i pacchetti incisi, tagliati o riscritti dopo l'ultima volta, col modello già imparato (strumenti/allinea-modello.npz): un minuto o due.
//   senza: impara da capo su tutte le voci, da fare quando cambia il cast (una decina di minuti). --controlla: dice solo che cosa è rimasto indietro, codice 1 se c'è qualcosa.
// Legge i testi di prove/testi-voce.json e i tagli di src/battute-incise.json, impara dai soli file di public/voci come suona ogni lettera
// (nessun modello da scaricare: serve ffmpeg, Python con numpy e scipy) e scrive src/visemi-dati.js. Si rilancia dopo ogni nuova incisione.
import { existsSync, readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fonemi, scrivi } from '../src/visemi.js'
const vuole = (x) => process.argv.includes(x), dove = process.argv.slice(2).find((x) => !x.startsWith('--')) ?? join(tmpdir(), 'spigolo-parlato'); mkdirSync(dove, { recursive: true })
const indice = JSON.parse(readFileSync('src/battute-incise.json')), testi = JSON.parse(readFileSync('prove/testi-voce.json')), tagli = {}, righe = {}
for (const L of Object.values(indice.frasi)) for (const t of L) (tagli[t[0]] ??= new Map()).set(t[1], t)
for (const L of Object.values(indice.scene)) for (const c of L) for (const t of c) (tagli[t[0]] ??= new Map()).set(t[1], t)
for (const r of testi) (righe[r.pacco] ??= []).push(r)
// Le voci della gente comune (strumenti/pacchi-gente.py) hanno un indice e un file di tempi loro, che il gioco carica a parte.
const GENTE = 'src/voci-gente-indice.json', gente = (k) => k.startsWith('gente-')
if (existsSync(GENTE)) { const { testi: T, voci } = JSON.parse(readFileSync(GENTE)), lingua = new Map(JSON.parse(readFileSync('strumenti/battute-gente.json')).map((q) => [q.chiave, q.lingua]))
  for (const [voce, L] of Object.entries(voci)) for (const [i, n, da, dura] of L) { const k = `gente-${voce}-${n}`; (tagli[k] ??= new Map()).set(da / 1000, [k, da / 1000, dura / 1000]); (righe[k] ??= []).push({ testo: T[i], lingua: lingua.get(voce + '/' + T[i]) ?? 'it' }) } }
const FATTI = 'strumenti/allinea-fatti.json', MODELLO = 'strumenti/allinea-modello.npz', fatti = existsSync(FATTI) ? JSON.parse(readFileSync(FATTI)) : {}, firme = {}
for (const [pacco, M] of Object.entries(tagli)) { const ogg = `public/voci/${pacco}.ogg`; if (!existsSync(ogg)) { console.warn(pacco, 'manca la registrazione: saltato'); delete tagli[pacco]; continue } firme[pacco] = createHash('sha1').update(readFileSync(ogg)).update(JSON.stringify([...M.keys()].sort((a, b) => a - b))).update(JSON.stringify((righe[pacco] ?? []).map((r) => [r.parti?.map((p) => p.testo) ?? r.leggi ?? r.testo, r.lingua]))).digest('hex').slice(0, 10) }
const indietro = Object.keys(firme).filter((k) => firme[k] !== fatti[k]), via = Object.keys(fatti).filter((k) => !firme[k])
if (vuole('--controlla')) { console.log(indietro.length ? `${indietro.length} pacchetti da rifare: ${indietro.slice(0, 12).join(', ')}` : 'tempi dei suoni a posto', via.length ? `· ${via.length} tolti` : ''); process.exit(indietro.length ? 1 : 0) }
const nuove = vuole('--nuove') && existsSync(MODELLO); if (nuove && !indietro.length && !via.length) { console.log('niente di nuovo'); process.exit() }
const lavoro = []
for (const [pacco, M] of Object.entries(tagli)) {
  if (nuove && !indietro.includes(pacco)) continue
  const T = [...M.values()].sort((a, b) => a[1] - b[1]), R = righe[pacco] ?? []; if (T.length !== R.length) { console.warn(pacco, 'testi e tagli non combaciano: saltato'); delete firme[pacco]; continue }
  T.forEach((t, i) => { const r = R[i], detto = r.parti ? r.parti.map((p) => p.testo ?? r.testo).join(' ') : r.leggi ?? r.testo; const P = fonemi(detto, r.lingua ?? 'it'); lavoro.push({ pacco, da: t[1], dura: t[2], parole: P.map((w) => w.map(([s]) => s).join('')), forti: P.map((w) => w.map(([, f]) => f)), pause: P.map((w) => w.pausa ?? 0) }) })
}
if (vuole('--rifinisci')) { writeFileSync(join(dove, 'lavoro.json'), JSON.stringify(lavoro)); execFileSync('python', ['strumenti/allinea-parlato.py', dove, '--rifinisci'], { stdio: 'inherit' }) } // il modello ha già detto la sua: si rifanno solo i confini nell'onda
else if (!vuole('--gia') && lavoro.length) {
  for (const f of ['tratti.npy', 'inizi.npy']) rmSync(join(dove, f), { force: true }) // sono delle voci di prima
  writeFileSync(join(dove, 'lavoro.json'), JSON.stringify(lavoro)); execFileSync('python', ['strumenti/allinea-parlato.py', dove, ...(nuove ? ['--modello', MODELLO] : [])], { stdio: 'inherit' })
  if (!nuove) copyFileSync(join(dove, 'modello-9.npz'), MODELLO)
} // --gia: i tempi ci sono, si riscrivono solo i dati
const esito = lavoro.length ? JSON.parse(readFileSync(join(dove, 'tempi.json'))) : [], dati = {}
if (nuove) for (const f of ['dati', 'gente']) if (existsSync(`src/visemi-${f}.js`)) for (const [k, r] of Object.entries((await import(`../src/visemi-${f}.js`)).default)) if (firme[k] && !indietro.includes(k)) dati[k] = [r]
lavoro.forEach((q, i) => { const e = esito[i]; if (!e) return; const forti = q.forti.flat(); let n = 0; const L = e.map(([s, b]) => ({ s, b, forte: s === '_' ? 0 : forti[n++] })); (dati[q.pacco] ??= []).push(Math.round(q.da * 1000).toString(36) + ':' + scrivi(L)) })
for (const f of ['dati', 'gente']) writeFileSync(`src/visemi-${f}.js`, '// Scritto da strumenti/allinea-parlato.mjs: non si modifica a mano. Per ogni pacchetto di voci, i suoni di ogni taglio coi loro tempi (src/visemi.js, leggi).\nexport default {\n' + Object.keys(dati).filter((k) => gente(k) === (f === 'gente')).sort().map((k) => `${JSON.stringify(k)}:${JSON.stringify(dati[k].join(' '))}`).join(',\n') + '\n}\n')
writeFileSync(FATTI, JSON.stringify(firme, Object.keys(firme).sort(), 0).replaceAll(',', ',\n') + '\n')
console.log('tagli guardati', lavoro.length, 'allineati', esito.filter(Boolean).length, 'pacchetti in tutto', Object.keys(dati).length)
