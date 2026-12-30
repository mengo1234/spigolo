// node prove/festa-passi.mjs   La festa montata a passi è la stessa di quella montata in un colpo, e nessun passo è lungo. Node, senza disegno.
import './giornata-banco.mjs'
const { terrazza } = await import('../src/terrazza.js'), T = {}
for (let g = 0; g < 3; g++) for (const [n, W, D] of [["Ratschingser Stub'n", 15.5, 12.5], ['Saxnerhütte', 11, 8], ['Kalcheralm', 11, 8]]) { const t = performance.now(); terrazza(n, W, D, () => -.18); (T[n] ??= []).push(Math.round(performance.now() - t)) }
console.log(T)
