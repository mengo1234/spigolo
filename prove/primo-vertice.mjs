// node prove/primo-vertice.mjs [hash di prima]   Il vertice che decide i valori «flat» è il primo (src/primo-vertice.js): la riga c'è e si rimette da sola dopo una caduta, e i triangoli misti sono girati nel verso giusto.
// Con l'hash cuce le stesse persone anche col codice di allora: ogni triangolo dev'essere lo stesso, e il suo primo vertice deve portare i numeri che prima portava l'ultimo.
import { registerHooks } from 'node:module'
import { readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
registerHooks({ load(url, c, poi) { const m = poi(url, c); if (url.endsWith('/persone-corpo.js')) m.source = String(m.source).replace(/export (const|async function|function) caricaTrame/, 'export const caricaTrame = async () => {}; $1 trameVere'); return m } })
let no = 0; const dico = (ok, che) => { if (!ok) no++; console.log((ok ? 'ok ' : 'NO ') + che) }; globalThis.fetch = async (f) => new Response(await readFile('public/' + String(f).split('?')[0].replace(/^\//, '')))
const { primoVertice, primoDavanti } = await import('../src/primo-vertice.js')
{ const messi = [], sente = {}, e = { FIRST_VERTEX_CONVENTION_WEBGL: 7, provokingVertexWEBGL: (x) => messi.push(x) }, r = (c) => ({ getContext: () => ({ getExtension: (n) => (n === 'WEBGL_provoking_vertex' ? c : null) }), domElement: { addEventListener: (n, f) => { sente[n] = f } } }); dico(primoVertice(r(e)) && messi.join() === '7', 'si chiede il primo vertice'); sente.webglcontextrestored(); dico(messi.join() === '7,7', 'si richiede quando la scheda torna'); dico(primoVertice(r(null)) === false, 'dove non c\'è non succede niente') }
{ const Q = new Uint8Array(16); Q[8] = 46; Q[0] = Q[4] = Q[12] = 45; const I = new Uint16Array([0, 1, 2, 0, 1, 3]), n = primoDavanti(I, Q); dico(n === 1 && I.join() === '2,0,1,0,1,3', 'gira solo il triangolo misto, senza rovesciarlo') }
const TIPI = ['sciatore', 'sciatrice', 'piumino', 'montanaro', 'dirndl', 'anni80', 'nonno', 'bambina', 'maestro'], prendi = async (D) => { const K = await import(new URL('persone-corpo.js', D)), { vesti } = await import(new URL('persone-guardaroba.js', D)); await K.caricaCorpi(); return (t, i, l) => K.cuci([{ ...vesti(t, i, { cappello: true }), riga: 5 }], l) }
const qui = await prendi(new URL('../src/', import.meta.url)); let prima = null; const allora = process.argv[2]
if (allora) { const D = resolve('prove/uscite/allora-' + allora); mkdirSync(D, { recursive: true }); execFileSync('git', ['archive', '--format=tar', '-o', D + '/src.tar', allora, 'src']); execFileSync('tar', ['-xf', 'src.tar'], { cwd: D }); prima = await prendi(pathToFileURL(D + '/src/')) }
let tri = 0, misti = 0, storti = 0, altri = 0; for (const t of TIPI) for (const i of [7, 21]) for (const l of [0, 1, 2, 3]) { const g = qui(t, i, l), C = g.attributes.chi.array, I = g.index.array, F = (v) => C[v * 4] + ',' + C[v * 4 + 1] + ',' + (C[v * 4 + 2] > 254 ? 255 : C[v * 4 + 2] % 16) + ',' + C[v * 4 + 3], p = prima?.(t, i, l), J = p?.index.array, B = p?.attributes.chi.array
  if (p && J.length !== I.length) { storti++; continue } for (let k = 0; k < I.length; k += 3) { tri++; const f = [F(I[k]), F(I[k + 1]), F(I[k + 2])]; if (f[0] !== f[1] || f[0] !== f[2]) { misti++; if (!f.every((x) => /^4[56],/.test(x))) altri++ } if (p) { const a = I[k], b = I[k + 1], c = I[k + 2], x = J[k], y = J[k + 1], z = J[k + 2], gira = a === x && b === y && c === z || a === z && b === x && c === y; if (!gira || [0, 1, 2, 3].some((q) => C[a * 4 + q] !== B[z * 4 + q])) storti++ } } g.dispose(); p?.dispose() }
dico(altri === 0, `${tri} triangoli cuciti, ${misti} misti, solo sul cappuccio`); if (prima) dico(storti === 0, `ogni triangolo porta davanti i numeri che prima portava in fondo (${storti} no)`)
console.log(no ? no + ' NO' : 'TUTTO BENE'); process.exit(no ? 1 : 0)
