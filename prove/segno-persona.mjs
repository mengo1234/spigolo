// Il segno sopra le persone si stacca dalla neve chiara e dalla notte, e si distingue anche senza colori. node prove/segno-persona.mjs
import { readFileSync } from 'node:fs'
import { SEGNI, SCURO, FUORI, DENTRO, LARGO, ALTO, segnoDi, disegnaSegno } from '../src/segno-persona.js'
let n = 0, guai = 0; const vero = (c, che) => { n++; if (!c) { guai++; console.log('NO', che) } }
const lum = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)).reduce((a, v, i) => a + v * [.2126, .7152, .0722][i], 0), con = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05) }
for (const neve of ['#ffffff', '#eef4fb', '#c9d8ea', '#8fa3bd']) vero(con(SCURO, neve) >= 4.5, `bordo sulla neve ${neve}`)
for (const notte of ['#05070c', '#0f151f', '#1a2740', '#33415c']) for (const { colore } of Object.values(SEGNI)) vero(con(colore, notte) >= 3, `${colore} sulla notte ${notte}`) // 3: è un segno, non un testo (WCAG 1.4.11), e fra colore e notte c'è il bordo, che sotto deve fare 4,5
const css = readFileSync(new URL('../src/segnavia.css', import.meta.url), 'utf8'), dentro = (P, x, y) => { let d = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) d = !d; return d }
for (const [k, { colore, forme }] of Object.entries(SEGNI)) { vero(con(SCURO, colore) >= 4.5, `${k}: figura sul colore`); vero(css.includes(colore), `${k}: colore di segnavia.css`); for (const f of forme) for (const [x, y] of f) vero(dentro(DENTRO, x, y), `${k}: ${x},${y} esce dalla lastra`) }
for (const [x, y] of DENTRO) vero(dentro(FUORI, x, y), 'orlo'); for (const [x, y] of FUORI) vero(x >= 0 && y >= 0 && x <= LARGO && y <= ALTO, 'tela')
// Senza colori: quanto della lastra cambia fra un segno e l'altro
const K = Object.keys(SEGNI), mappa = (k) => { const L = []; for (let y = 0; y < ALTO; y += 4) for (let x = 0; x < LARGO; x += 4) if (dentro(DENTRO, x, y)) L.push(SEGNI[k].forme.some((f) => dentro(f, x, y))); return L }
for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) { const A = mappa(K[i]), B = mappa(K[j]), d = A.filter((v, q) => v !== B[q]).length / A.length; vero(d > .15, `${K[i]} e ${K[j]} si somigliano: ${d.toFixed(2)}`) }
vero(['scorta', 'fianco', 'raggiungi'].every((t) => segnoDi(t) === 'insieme') && ['pedina', 'caccia', 'gara', 'passaggio'].every((t) => segnoDi(t) === 'segui') && segnoDi('scorta', true) === 'guarda', 'quale segno')
let pieni = 0; const tela = { getContext: () => ({ beginPath() {}, moveTo() {}, lineTo() {}, closePath() {}, fill() { pieni++ } }) }; disegnaSegno('insieme', tela); vero(pieni === 2 + SEGNI.insieme.forme.length && tela.width === LARGO && tela.height === ALTO, 'disegno')
console.log(guai ? `${guai} guai su ${n}` : `tutto ok: ${n} controlli`); process.exit(guai ? 1 : 0)
