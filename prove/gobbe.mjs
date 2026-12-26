// Le gobbe della pista: crescono con le ore, restano di misura giusta, spariscono fuori pista e alle stazioni, e gli sci toccano la neve disegnata.
//   node prove/gobbe.mjs
import { Gobbe, PASSO, rovina } from '../src/gobbe.js'
let male = 0; const dico = (ok, s) => { console.log(ok ? 'ok ' : 'NO ', s); if (!ok) male++ }
const pendio = (g) => ({ min: [-400, -400], piste: { vicina: (x, z, p) => { p.margine = 15 - Math.abs(x); return p } }, lontanoDaStazioni: (x, z) => Math.max(0, Math.min(1, (z + 300) / 40)), grezza: (x, z) => z * g })
const misura = (g) => { const G = new Gobbe(pendio(g)); let mi = 9, ma = -9, q = 0, n = 0, ripida = 0; for (let x = -11; x <= 11; x += 0.5) for (let z = -100; z < 100; z += 0.5) { const h = G.piena(x, z); mi = Math.min(mi, h); ma = Math.max(ma, h); q += h * h; n++; ripida = Math.max(ripida, Math.abs(G.piena(x, z + 0.5) - h) / 0.5) } return { giu: +mi.toFixed(2), su: +ma.toFixed(2), media: +Math.sqrt(q / n).toFixed(3), ripida: +ripida.toFixed(2) } }
const ore = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17], r = ore.map(rovina); dico(r.every((v, i) => !i || v >= r[i - 1]) && r[0] === 0 && r[8] === 1 && rovina(20) === 0, `ora per ora: ${ore.map((o, i) => `${o}→${r[i].toFixed(2)}`).join(' ')}, di sera 0`)
const piano = misura(0.05), rosso = misura(0.22), nero = misura(0.4); console.log({ piano, rosso, nero })
dico(piano.su < 0.4 && piano.media < rosso.media && rosso.media < nero.media, 'sul piano mucchietti, sul ripido gobbe')
dico(nero.su > 0.16 && nero.su < 0.56 && nero.ripida < 0.95, `le più alte ${nero.su} m, fianco ${nero.ripida}`)
const G = new Gobbe(pendio(0.3)); let fuori = 0, stazione = 0; for (let i = 0; i < 400; i++) { fuori = Math.max(fuori, Math.abs(G.piena(18 + i % 40, i - 200))); stazione = Math.max(stazione, Math.abs(G.piena(i % 11, -330 + i % 20))) } dico(fuori === 0 && stazione === 0, 'fuori pista e davanti alle stazioni niente')
let s = 0; const v = [0, 0, 0]; for (let i = 0; i < 300; i++) { const x = -400 + PASSO * (312 + i % 16), z = -400 + PASSO * (200 + i); G.dati(x, z, v, 0); s = Math.max(s, Math.abs(G.piena(x + 1e-7, z + 1e-7) - v[0])) } dico(s < 1e-4, `sci e neve disegnata alla stessa quota (${s.toExponential(1)} m)`)
G.k = null; G.aggiorna(16, 0.016); const subito = G.k; G.aggiorna(9, 0.1); dico(subito === 1 && G.k > 0.95, 'se l’ora salta la neve cambia piano')
G.spiana(0, 0, 5); dico(Math.abs(G.piena(1, 1)) < 1e-6, 'pedane e partenze restano piane')
{ const lista = [['Nera', 'nera', 0.45], ['Rossa ripida', 'rossa', 0.36], ['Rossa dolce', 'rossa', 0.12], ['Collegamento A-B', 'blu', 0.08]].map(([n, c, g], i) => ({ n, c, g, w: 34, p: [[-300 + i * 200, -380], [-300 + i * 200, 380]] })), g_ = (x) => lista[Math.max(0, Math.min(3, Math.round((x + 300) / 200)))].g
  const celle = new Map(); lista.forEach((p, i) => { const s = { ax: p.p[0][0], az: -380, tx: 0, tz: 1, L: 760, w: 34, i }; for (let cx = -7; cx < 7; cx++) for (let cz = -7; cz < 7; cz++) { const k = cx * 4096 + cz; if (!celle.has(k)) celle.set(k, []); celle.get(k).push(s) } })
  const N = new Gobbe({ min: [-400, -400], max: [400, 400], piste: { lista, celle, vicina: (x, z, p) => { p.margine = 17 - Math.min(...lista.map((q) => Math.abs(x - q.p[0][0]))); return p } }, lontanoDaStazioni: () => 1, grezza: (x, z) => z * g_(x) })
  const alte = lista.map((q) => { let s = 0, n = 0; for (let x = -10; x <= 10; x += 0.7) for (let z = -200; z < 200; z += 0.7) { s += N.piena(q.p[0][0] + x, z) ** 2; n++ } return +Math.sqrt(s / n).toFixed(3) }); dico(alte[0] > alte[1] && alte[1] > alte[2] * 1.15 && alte[2] > alte[3] * 2, `ogni pista le sue: ${lista.map((q, i) => q.n + ' ' + alte[i]).join(', ')}`) }
console.log(male ? `${male} da sistemare` : 'tutto giusto'); process.exit(male ? 1 : 0)
