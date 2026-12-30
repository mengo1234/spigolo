// node prove/krampus-nomi.mjs      Ogni attrezzo di krampus-cose.js usato in un file del villaggio è anche importato lì (un nome mancante ferma tutto il montaggio).
import { readFileSync, readdirSync } from 'node:fs'
const T = Object.fromEntries(readdirSync('src').filter((f) => f.startsWith('krampus') && f.endsWith('.js')).map((f) => [f, readFileSync('src/' + f, 'utf8')])), nomi = (t) => [...t.matchAll(/export (?:const|function|class) (\w+)/g)].map((m) => m[1]), male = []
const tutti = new Set(Object.values(T).flatMap(nomi))
for (const [f, t] of Object.entries(T)) {
  const nudo = t.replace(/^\s*(\/\/|\*|\/\*).*$/gm, '').replace(/\/\*\*?[^]*?\*\//g, '').replace(/\/\/ .*$/gm, '').replace(/'(?:[^'\\\n]|\\.)*'/g, "''").replace(/([{,]\s*)(?:async\s+)?\*?\w+\([^()]*\)\s*\{/g, '$1{') // «, nome(…) {» è un metodo, non una chiamata
  for (const n of tutti) if (new RegExp(`(^|[^.\\w$])${n}\\(`).test(nudo) && !new RegExp(`(function|class|const|let|var|import)[^;\\n]*\\b${n}\\b|[{,(]\\s*${n}\\s*[,})=]|^\\s*${n}\\(.*\\{`, 'm').test(nudo)) male.push(`${f}: ${n}`)
}
for (const m of male) console.log('NO ', m); console.log(male.length ? male.length + ' nomi mancanti' : 'tutto bene'); process.exit(male.length ? 1 : 0)
