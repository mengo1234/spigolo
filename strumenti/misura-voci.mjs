// node strumenti/misura-voci.mjs [json] · ogni battuta incisa misurata sul file che si sente: livello, picco, silenzi in testa e in coda, ritmo, doppioni.
// Decodifica i pacchetti Opus con ffmpeg, più file insieme. Non ascolta: dice dove andare ad ascoltare.
import { spawn } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
const indice = JSON.parse(readFileSync('src/battute-incise.json')), copione = JSON.parse(readFileSync('prove/testi-voce.json')), SR = 24000, dB = x => 20 * Math.log10(x + 1e-9)
const per = new Map(); for (const r of copione) (per.get(r.pacco) ?? per.set(r.pacco, []).get(r.pacco)).push(r)
const tagli = new Map(); for (const t of [...Object.values(indice.frasi).flat(), ...Object.values(indice.scene).flat(2)]) (tagli.get(t[0]) ?? tagli.set(t[0], []).get(t[0])).push(t)
const pcm = nome => new Promise((ok, no) => { const p = spawn('ffmpeg', ['-loglevel', 'error', '-threads', '1', '-i', `public/voci/${nome}.ogg`, '-ac', '1', '-ar', String(SR), '-f', 'f32le', 'pipe:1']), b = []; p.stdout.on('data', x => b.push(x)); p.on('error', no); p.on('close', c => { if (c) return no(Error(nome)); const q = Buffer.concat(b); ok(new Float32Array(q.buffer.slice(q.byteOffset, q.byteOffset + (q.length & ~3)))) }) })
const righe = [], coda = [...tagli.keys()]
await Promise.all(Array.from({ length: 8 }, async () => { while (coda.length) {
  const nome = coda.shift(), y = await pcm(nome), T = tagli.get(nome).sort((a, b) => a[1] - b[1]), R = per.get(nome) ?? []
  T.forEach(([, da, dura], i) => {
    const a = y.subarray(Math.round(da * SR), Math.round((da + dura) * SR)), f = 240, e = []; let p = 0, piatti = 0
    for (let j = 0; j + f <= a.length; j += f) { let s = 0; for (let k = j; k < j + f; k++) { const x = Math.abs(a[k]); s += x * x; if (x > p) p = x; if (x > .98) piatti++ } e.push(Math.sqrt(s / f)) }
    const m = Math.max(...e), vivi = e.map((x, j) => x > m * .05 ? j : -1).filter(j => j >= 0), forti = e.filter(x => x > m * .1), testo = R[i]?.testo ?? ''; let buco = 0; for (let j = 1; j < vivi.length; j++) buco = Math.max(buco, vivi[j] - vivi[j - 1])
    righe.push({ pacco: nome, da, id: R[i]?.id, chi: R[i]?.personaggio, voce: R[i]?.voce, umore: R[i]?.umore, chiave: R[i]?.chiave, testo, dura, livello: +dB(Math.sqrt(forti.reduce((s, x) => s + x * x, 0) / forti.length)).toFixed(1), picco: +dB(p).toFixed(1), piatti, testa: vivi[0] / 100, coda: (e.length - 1 - vivi.at(-1)) / 100, buco: buco / 100, lettere_s: +(testo.replace(/[^\p{L}\d]/gu, '').length / (dura - vivi[0] / 100)).toFixed(1) })
  })
} }))
const ord = k => righe.map(r => r[k]).sort((a, b) => a - b), q = (k, p) => ord(k)[Math.floor(p * (righe.length - 1))]
console.log(righe.length + ' battute in ' + tagli.size + ' pacchetti, ' + Math.round(righe.reduce((s, r) => s + r.dura, 0) / 60) + ' minuti'); for (const k of ['livello', 'picco', 'dura', 'testa', 'coda', 'buco', 'lettere_s']) console.log(k.padEnd(10), 'min', q(k, 0), ' 5%', q(k, .05), ' metà', q(k, .5), ' 95%', q(k, .95), ' max', q(k, 1))
const L = q('livello', .5), male = { 'troppo piano o forte (3 dB)': r => Math.abs(r.livello - L) > 3, 'saturate': r => r.piatti > 2, 'partono tardi (>120 ms)': r => r.testa > .12, 'coda muta (>250 ms)': r => r.coda > .25, 'buco interno (>600 ms)': r => r.buco > .6, 'troppo in fretta (>19 lettere/s)': r => r.lettere_s > 19 && r.testo.length > 12, 'troppo lente (<8 lettere/s)': r => r.lettere_s < 8 && r.testo.length > 12 }
for (const [k, f] of Object.entries(male)) { const l = righe.filter(f); console.log('· ' + k + ': ' + l.length + '  ' + l.slice(0, 5).map(r => `${r.pacco}@${r.da} «${r.testo.slice(0, 34)}»`).join(' | ')) }
const uguali = new Map(); for (const r of righe) { const k = r.voce; (uguali.get(k) ?? uguali.set(k, new Set()).get(k)).add(r.chi) }; for (const [v, s] of [...uguali].sort()) console.log('timbro', v, s.size, 'personaggi:', [...s].slice(0, 14).join(', '))
if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify(righe))
