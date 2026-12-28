// Prepara i tempi dei suoni di ogni voce incisa: node strumenti/allinea-parlato.mjs [cartella di lavoro]
// Legge i testi di prove/testi-voce.json e i tagli di src/battute-incise.json, impara dai soli file di public/voci come suona ogni lettera
// (nessun modello da scaricare: serve ffmpeg, Python con numpy e scipy) e scrive src/visemi-dati.js. Si rilancia dopo ogni nuova incisione.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fonemi, scrivi } from '../src/visemi.js'
const dove = process.argv[2] ?? join(tmpdir(), 'spigolo-parlato'); mkdirSync(dove, { recursive: true })
const indice = JSON.parse(readFileSync('src/battute-incise.json')), testi = JSON.parse(readFileSync('prove/testi-voce.json')), tagli = {}, righe = {}
for (const L of Object.values(indice.frasi)) for (const t of L) (tagli[t[0]] ??= new Map()).set(t[1], t)
for (const L of Object.values(indice.scene)) for (const c of L) for (const t of c) (tagli[t[0]] ??= new Map()).set(t[1], t)
for (const r of testi) (righe[r.pacco] ??= []).push(r)
const lavoro = []
for (const [pacco, M] of Object.entries(tagli)) {
  const T = [...M.values()].sort((a, b) => a[1] - b[1]), R = righe[pacco] ?? []; if (T.length !== R.length) { console.warn(pacco, 'testi e tagli non combaciano: saltato'); continue }
  T.forEach((t, i) => { const r = R[i], detto = r.parti ? r.parti.map((p) => p.testo ?? r.testo).join(' ') : r.leggi ?? r.testo; lavoro.push({ pacco, da: t[1], dura: t[2], parole: fonemi(detto, r.lingua ?? 'it').map((w) => w.map(([s]) => s).join('')), forti: fonemi(detto, r.lingua ?? 'it').map((w) => w.map(([, f]) => f)) }) })
}
writeFileSync(join(dove, 'lavoro.json'), JSON.stringify(lavoro))
if (!process.argv.includes('--gia')) execFileSync('python', ['strumenti/allinea-parlato.py', dove], { stdio: 'inherit' }) // --gia: i tempi ci sono, si riscrivono solo i dati
const esito = JSON.parse(readFileSync(join(dove, 'tempi.json'))), dati = {}
lavoro.forEach((q, i) => { const e = esito[i]; if (!e) return; const forti = q.forti.flat(); let n = 0; const L = e.map(([s, b]) => ({ s, b, forte: s === '_' ? 0 : forti[n++] })); (dati[q.pacco] ??= []).push(Math.round(q.da * 1000).toString(36) + ':' + scrivi(L)) })
writeFileSync('src/visemi-dati.js', '// Scritto da strumenti/allinea-parlato.mjs: non si modifica a mano. Per ogni pacchetto di voci, i suoni di ogni taglio coi loro tempi (src/visemi.js, leggi).\nexport default {\n' + Object.keys(dati).sort().map((k) => `${JSON.stringify(k)}:${JSON.stringify(dati[k].join(' '))}`).join(',\n') + '\n}\n')
console.log('tagli', lavoro.length, 'allineati', Object.values(dati).flat().length)
