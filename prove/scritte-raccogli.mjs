// Raccoglie dal codice tutte le frasi che il gioco scrive sullo schermo, anche dai rami che devono ancora arrivare su main.
// Uso: node prove/scritte-raccogli.mjs [ramo ...]     scrive prove/scritte-raccolte.json, che prove/spigolo-scritte.mjs mostra una per una
import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
const git = (...a) => execFileSync('git', a, { encoding: 'utf8', maxBuffer: 1 << 28 }), rami = process.argv.slice(2).length ? process.argv.slice(2) : ['HEAD']
const avvisi = new Map(), radio = new Map(), righe = new Map(), scelte = new Map(), compiti = new Set(), fumetti = new Set()
/** Al posto di un pezzo calcolato, il caso lungo che può capitare davvero. */
const riempi = (t) => t.replace(/\$\{((?:[^{}]|\{[^{}]*\})*)\}/g, (_, e) => /nome|titolo|Nome|luogo|dove/.test(e) ? 'Rinneralm Talabfahrt' : /segno/.test(e) ? '' : /\?/.test(e) ? (e.match(/'([^']*)'/g) ?? ['']).map((q) => q.slice(1, -1)).sort((a, b) => b.length - a.length)[0] : '128').replace(/\\'/g, '’')
const FRASE = /'((?:[^'\\\n]|\\.)*)'|`((?:[^`\\]|\\.)*)`|"((?:[^"\\\n]|\\.)*)"/g, frasi = (s) => [...s.matchAll(FRASE)].map((m) => riempi(m[1] ?? m[2] ?? m[3])).filter((t) => /\p{L}|\d/u.test(t))
/** Gli argomenti di una chiamata, divisi alle virgole di primo livello. */
function argomenti(s, i) { const A = ['']; let l = 0, q = null; for (; i < s.length; i++) { const c = s[i]; if (q) { if (c === '\\') { A[A.length - 1] += c + s[++i]; continue } if (c === q) q = null } else if ('\'"`'.includes(c)) q = c; else if ('([{'.includes(c)) l++; else if (')]}'.includes(c)) { if (!l) break; l-- } else if (c === ',' && !l) { A.push(''); continue } A[A.length - 1] += c } return A }
// ogni file una volta sola, anche se è uguale in dieci rami, e tutti con una chiamata sola a git
const file = new Set(); for (const r of rami) for (const q of git('ls-tree', '-r', r, 'src').split('\n')) { const m = q.match(/^\d+ blob (\w+)\tsrc\/[^/]+\.js$/); if (m) file.add(m[1]) }
const tutti = execFileSync('git', ['cat-file', '--batch'], { input: [...file].join('\n') + '\n', maxBuffer: 1 << 29 }), testi = []; for (let i = 0; i < tutti.length;) { const j = tutti.indexOf(10, i), n = +tutti.toString('utf8', i, j).split(' ')[2]; testi.push(tutti.toString('utf8', j + 1, j + 1 + n)); i = j + n + 2 }
for (const s of testi) {
  for (const m of s.matchAll(/\bavviso\(/g)) { const [t, tipo = ''] = argomenti(s, m.index + m[0].length), T = tipo.match(/'(\w*)'/g)?.map((q) => q.slice(1, -1)).filter((q) => ['info', 'bene', 'occhio', 'male', 'caduta', 'lieve', 'conta'].includes(q))[0] ?? ''; if (T === 'conta') continue; for (const q of frasi(t.replace(/^[^?'`]*\?/, ''))) if (q.length > 3) avvisi.set(q, T) }
  for (const m of s.matchAll(/(?:const PERCHE|const MOTIVI)\s*=\s*\{/g)) for (const q of frasi(argomenti(s, m.index + m[0].length).join(','))) avvisi.set(q, 'caduta')
  for (const m of s.matchAll(/\.radio\(/g)) { const [chi = '', t] = argomenti(s, m.index + m[0].length); if (t) for (const q of frasi(t)) if (q.length > 6) radio.set(q, chi.match(/'(\w+)'/)?.[1] ?? 'fumagalli') }
  for (const m of s.matchAll(/\[(?:\d+|'\w+'), '(\w+)', '((?:[^'\\]|\\.)+)'\]/g)) if (/radio: \[/.test(s.slice(Math.max(0, m.index - 400), m.index))) radio.set(riempi(m[2]), m[1])
  for (const m of s.matchAll(/\['([a-z]\w+)', '((?:[^'\\]|\\.){12,})'/g)) righe.set(riempi(m[2]), m[1])
  for (const m of s.matchAll(/scelte: \[(\[.*?\])\]/g)) { const L = [...m[1].matchAll(/\['(\w+)', '((?:[^'\\]|\\.)+)'/g)].map((q) => [q[1], riempi(q[2])]); if (L.length) scelte.set(JSON.stringify(L), L) }
  for (const m of s.matchAll(/compito\(\)[^\n]*/g)) for (const q of m[0].matchAll(/testo: ([^\n]*?)(?:, k:|, tono| \})/g)) for (const t of frasi(q[1])) if (t.length > 3) compiti.add(t)
  for (const m of s.matchAll(/\b(?:dice|parla|sgrida)\(/g)) { const A = argomenti(s, m.index + m[0].length); for (const q of frasi(A[1] ?? '')) if (/ /.test(q)) fumetti.add(q) }
}
const piu = (M, n, l = (q) => (Array.isArray(q) ? q[1] : q).length) => [...M].sort((a, b) => l(b) - l(a)).slice(0, n)
const tutto = { avvisi: [...avvisi].sort(), radio: [...radio].map(([t, c]) => [c, t]), righe: piu(righe, 40, (q) => q[0].length).map(([t, c]) => [c, t]), scelte: [...scelte.values()], compiti: [...compiti], fumetti: piu(fumetti, 30) }
writeFileSync(new URL('./scritte-raccolte.json', import.meta.url), JSON.stringify(tutto, null, 1) + '\n'); console.log(rami.join(' '), Object.entries(tutto).map(([k, v]) => `${k} ${v.length}`).join(' · '))
