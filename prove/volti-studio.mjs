// Le facce di volto-vivo.js disegnate da riga di comando, senza browser: node prove/volti-studio.mjs cartella [persone] [rot]
// Una riga per persona, una colonna per emozione piena; sotto, un ascolto intero fotogramma per fotogramma.
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
const [dove = 'prove/uscite/volti', chi = 'toni,greta,milo,bomba', giro = '0'] = process.argv.splice(2)
const { attore, giocatore, disegna, foglio, cast, MOSSE } = await import('./parlato-studio.mjs'), { BoccaParla } = await import('../src/bocca-parla.js'), { Volto, UMORI } = await import('../src/volto-vivo.js'); mkdirSync(dove, { recursive: true })
const monta = (id) => { const io = id === 'bomba', teste = io ? giocatore('tu') : attore(id), b = new BoccaParla(teste, cast[id]?.voce?.timbro ?? 1, io), V = new Volto(id); V.io.lato = b.lato; return { b, V, base: io ? 'tu' : cast[id].base, tutte: [teste[0], teste[1], ...(b.lingua ? [b.lingua] : [])], v: new Float32Array(9) } }
const posa = (M, s, dt) => { const o = M.V.passo(dt, s); M.v.set(o.w); M.v[MOSSE.guardaX] = -o.occhi.x / 26; M.v[MOSSE.guardaY] = o.occhi.y / 22; M.b.passo(dt, { detto: null, umore: s.umore, viso: M.v, volto: o }); return o }
const foto = (M) => disegna(M.tutte, M.base, { W: 240, H: 280, rot: +giro, dist: 0.5, campo: 24, mira: 1.655, fuori: M.b.uFuori.value })
const L = [], P = chi.split(','), E = ['serio', 'felice', 'sornione', 'arrabbiato', 'seccato', 'triste', 'stupito', 'preoccupato']
for (const id of P) for (const e of E) { const M = monta(id); for (let k = 0; k < 100; k++) { posa(M, { umore: UMORI[e] }, 1 / 60); M.V.batte = 3 } L.push(foto(M)) }
foglio(join(dove, 'emozioni.png'), L, E.length)
const A = [], frasi = [['Ti racconto una cosa bella: hai vinto la gara!', { sorriso: 1 }], ['Purtroppo la baita è chiusa. Mi dispiace tanto.', { triste: 1 }], ['Basta! Sei arrivato di nuovo in ritardo!', { rabbia: 1 }]]
for (const id of P) for (const [testo, umore] of frasi) { const M = monta(id), d = { testo, t: 0, dura: 3 }; for (let k = 0; k < 240; k++) { d.t = k / 60; posa(M, { umore: {}, riga: d.t < d.dura ? { detto: d, umore } : null }, 1 / 60); if (k % 27 === 13) A.push(foto(M)) } }
foglio(join(dove, 'ascolto.png'), A, 9); console.log(E.join(' '), A.length)
