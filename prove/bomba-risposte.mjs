// Le risposte brevi di Bomba. node prove/bomba-risposte.mjs
import { Risponde, RISPOSTE } from '../src/bomba-risposte.js'
import { FRASI } from '../src/frasi.js'
import { readFileSync } from 'node:fs'
let no = 0; const prova = (n, ok, nota = '') => { if (!ok) no++; console.log(ok ? '✓' : '✗ NO', n, nota) }, L = Object.values(RISPOSTE).flat(), R = new Risponde(), motivi = readFileSync('src/bomba-risposte.js', 'utf8').match(/MOTIVI = \{(.*)\}/)[1].match(/\w+(?=:)/g)
prova('sono almeno venti, tutte diverse e brevi', L.length >= 20 && new Set(L.map((q) => q.testo)).size === L.length && L.every((q) => q.testo.length < 70), L.length + ' risposte'); prova('umore e forza ci sono sempre', L.every((q) => ['felice', 'sornione', 'arrabbiato', 'seccato', 'triste', 'stupito', 'serio', 'preoccupato'].includes(q.u) && ['piano', 'normale', 'alta', 'grido'].includes(q.f)))
prova('i motivi esistono in frasi.js', motivi.every((m) => FRASI[m]), motivi.filter((m) => !FRASI[m]).join(' ')); prova('mai origine o lingua', !L.some((q) => /crucc|tedesc|italian|terron|stranier/i.test(q.testo)))
let prima = null, uguali = 0, dette = 0; for (let t = 0; t < 4000; t += 10) { const q = R.risposta('male', { t }); if (q) { dette++; if (q === prima) uguali++; prima = q } } prova('non ripete la stessa', dette > 0 && !uguali)
let brutte = 0, detteB = 0; for (let i = 0; i < 400; i++) for (const m of ['male', 'liteApre', 'sentieroSaluto', 'urtato']) { const q = new Risponde().risposta(m, { a: 'bimbo', t: 99 }); if (q) { detteB++; if (!RISPOSTE.bimbo.includes(q) && !RISPOSTE.colpaMia.includes(q)) brutte++ } } prova('con un bambino è sempre gentile', detteB > 100 && !brutte)
{ const Q = new Risponde(() => 0); Q.risposta('sentieroSaluto', { t: 100 }); prova('non ribatte a raffica, ma a chi lo urta sì', !Q.risposta('sentieroSaluto', { t: 103 }) && !!Q.risposta('scusa', { t: 104 })) } console.log(no ? no + ' NON passate' : 'Tutte passate'); process.exit(no ? 1 : 0)
