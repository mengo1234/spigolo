// Fogli di foto di tute e attrezzatura. PORTA=5420 CHROME=… USCITE=cartella node prove/spigolo-tute-attrezzi.mjs prima|dopo [npc attrezzi scarponi …]
// Ogni gruppo ha la sua pagina e la sua scheda: si possono lanciare insieme. Il browser è quello del cloud o quello dei Mac.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
const [fase = 'dopo', ...scelti] = process.argv.slice(2), e = process.env, dir = join(e.USCITE ?? 'prove/uscite/tute-attrezzi', fase), LATO = +(e.L ?? 720)
mkdirSync(dir, { recursive: true })
/** Le persone di prova: [numero, che cosa mostra]. Le stesse prima e dopo. */
export const GENTE = [0, 1, 2, 3, 5, 6, 8, 10, 12]
// chi finisce addosso alla camera si scioglie: i ritagli da 30 cm si riprendono da più lontano col campo più stretto
const stretta = ([n, m, az, al, d, c]) => d > .55 ? [n, m, az, al, d, c] : [n, m, az, al, d * 2.6, 2 * Math.atan(Math.tan(c * Math.PI / 360) / 2.6) * 180 / Math.PI]
const G = {}
for (const i of GENTE) G['npc-' + i] = [['davanti', [0, 1.0, 0], 28, 6, 3, 38], ['dietro', [0, 1.0, 0], 205, 10, 3, 38], ['petto', ['Spine2', 0, -.06, .12], 22, 5, 1, 40], ['gambe', [0, .42, .1], 40, 10, 1, 46], ['petto30', ['Spine2', .06, -.02, .15], 34, 4, .42, 42], ['coscia30', ['L_Calf', .06, .02, .07], 50, 12, .5, 42], ['orlo30', ['L_Foot', .04, .12, .03], 62, 14, .46, 42], ['schiena', ['Spine2', 0, -.05, -.12], 200, 12, .9, 42], ['manica30', ['L_Forearm', .03, .0, .05], 60, 12, .5, 42]].map((v) => ({ npc: i, v: stretta(v) }))
// il protagonista guarda −z: si fotografa dall'altra parte
G.tu = [['davanti', [0, 1.0, 0], 208, 6, 3, 38], ['dietro', [0, 1.0, 0], 25, 10, 3, 38], ['petto', [0, 1.18, -.12], 202, 5, 1, 40], ['gambe', [0, .42, -.1], 220, 10, 1, 46], ['petto30', [.05, 1.22, -.16], 204, 6, .42, 40], ['orlo30', [.16, .24, -.06], 242, 14, .46, 42]].map((v) => ({ tu: 1, v }))
const sci = (id) => [['intero', [0, .02, -.1], 215, 28, 2.1, 42], ['punta', [0, .04, -.8], 205, 28, .42, 42], ['puntale', [0, .055, -.22], 212, 30, .34, 40], ['tallone', [0, .07, .21], 32, 26, .36, 40], ['fianco', [.03, .012, -.42], 95, 6, .3, 36], ['coda', [0, .03, .7], 30, 28, .4, 42]].map((v) => ({ pezzi: [[id]], v }))
for (const id of ['cresta', 'laguna', 'viola', 'fuorivia', 'folletto']) G['sci-' + id] = sci(id)
G.freno = [['aperto', [0, .04, .16], 65, 14, .5, 40], ['sotto', [0, .0, .1], 110, -18, .55, 40]].map((v) => ({ pezzi: [['cresta', { aperto: 1 }]], suolo: v[0] === 'sotto' ? null : -.11, v }))
G.agganciato = [['lato', [0, .13, 0], 78, 12, .75, 40], ['puntale', [0, .075, -.17], 212, 22, .34, 40], ['tallone', [0, .08, .18], 38, 18, .36, 40], ['sopra', [0, .1, 0], 190, 62, .7, 40]].map((v) => ({ pezzi: [['cresta'], ['s-cresta', { indossato: false }]], v }))
const scarpa = (id) => [['fuori', [0, .16, 0], 118, 14, .72, 40], ['dentro', [0, .16, 0], 242, 14, .72, 40], ['davanti', [0, .15, -.06], 190, 22, .6, 40], ['dietro', [0, .15, .06], 20, 14, .6, 40], ['fibbie', [.03, .13, -.05], 140, 26, .32, 40], ['suola', [0, .04, 0], 115, -28, .55, 40]].map((v) => ({ pezzi: [[id, { indossato: false }]], suolo: v[0] === 'suola' ? null : id[0] === 's' ? .056 : 0, v }))
for (const id of ['s-cresta', 's-brace', 's-laguna', 's-fuorivia', 's-folletto', 'm-duna', 'm-notte', 'm-gomma', 'm-larice', 'm-ghiaccio']) G[id] = scarpa(id)
G.tavola = [['intera', [0, .02, 0], 215, 32, 2, 42], ['punta', [0, .03, -.62], 205, 26, .55, 42], ['fianco', [.12, .01, .1], 95, 6, .3, 36], ['coda', [0, .03, .6], 30, 26, .5, 42]].map((v) => ({ pezzi: [['t-cresta']], v }))
G.attacco = [['tre-quarti', [0, .11, 0], 140, 24, .62, 40], ['dietro', [0, .12, .06], 25, 18, .6, 40], ['cricchetto', [.05, .1, -.03], 110, 24, .3, 40], ['base', [0, .02, 0], 180, 65, .5, 40]].map((v) => ({ pezzi: [['attacco']], suolo: -.001, v }))
G.allacciato = [['tre-quarti', [0, .13, 0], 140, 20, .72, 40], ['dietro', [0, .14, .06], 25, 14, .7, 40], ['sopra', [0, .1, -.03], 175, 55, .6, 40], ['lato', [0, .12, 0], 90, 8, .7, 40]].map((v) => ({ pezzi: [['attacco'], ['m-duna', { indossato: false, y: .0235 }]], suolo: -.001, v }))
for (const i of [1, 3, 8, 10, 12]) G['curva-' + i] = [['sinistra', [0, .75, 0], 30, 8, 3, 40, { 0: 1 }], ['piedi', [.1, .14, 0], 60, 16, .95, 40, { 0: 1 }], ['piedi2', [-.1, .14, 0], 320, 16, .95, 40, { 1: 1 }]].map((v) => ({ npc: i, v }))
const gruppi = scelti.length ? scelti.flatMap((s) => G[s] ? [s] : Object.keys(G).filter((k) => k.startsWith(s))) : Object.keys(G), INSIEME = +(e.INSIEME ?? 3), conti = {}
const b = await puppeteer.launch({ executablePath: e.CHROME, headless: true, protocolTimeout: 400000, args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-angle=' + (e.ANGOLO ?? 'swiftshader'), '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
let male = 0
const lavora = async () => {
  let p = null
  for (let nome; (nome = gruppi.shift());) {
    if (!p) { p = await b.newPage(); await p.evaluateOnNewDocument(() => { let s = 127; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647 }); p.on('pageerror', (x) => { male++; console.log('ERR', nome, x.message) }); p.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('404') || /^\[(sarto|corp|trame|pantaloni|attrezzi)/.test(m.text())) { male++; console.log(nome, m.text().slice(0, 400)) } }); await p.goto(`http://127.0.0.1:${e.PORTA ?? 5420}/prove/tute-attrezzi.html`); await p.waitForFunction('window.pronto', { timeout: 60000 }) }
    try {
      const file = await p.evaluate(async (L, lato) => {
        for (const q of L) if (typeof q.v[1][0] === 'string') q.osso = q.v[1]
        const F = document.createElement('canvas'), col = Math.min(3, L.length), x = F.getContext('2d'); F.width = col * lato; F.height = Math.ceil(L.length / col) * lato; const conti = {}; let k = 0
        for (const { npc, tu, pezzi, suolo, v, osso } of L) {
          S.via(); S.suolo(suolo === undefined ? 0 : suolo)
          let mira = v[1]; if (npc !== undefined) { const n = await S.npc(npc, { pesi: v[6] ?? {} }); if (osso) mira = S.punto(n, ...osso) } if (tu) await S.tu(); for (const q of pezzi ?? []) await S.pezzo(...q)
          const f = S.foto(S.giro(mira, v[2], v[3], v[4]), mira, v[5], lato, lato, v[4] > 1.5 ? 1.6 : .8), im = await createImageBitmap(await (await fetch('data:image/jpeg;base64,' + f.jpeg)).blob()); x.drawImage(im, k % col * lato, Math.floor(k / col) * lato)
          x.font = '600 20px sans-serif'; x.fillStyle = '#000a'; x.fillText(v[0], k % col * lato + 12, Math.floor(k / col) * lato + 28); conti[v[0]] = [f.tri, f.chiamate]; k++
        }
        const n = L[0].npc === undefined ? null : S.gente.get(L[0].npc)?.corpoVero, maglia = n?.maglie[0]?.geometry, pezzo = L[0].pezzi ? S.pezzi.map((o) => o.geometry.index.count / 3) : null, byte = (g) => Object.values(g.attributes).reduce((s, a) => s + a.array.byteLength, g.index.array.byteLength)
        return { jpeg: F.toDataURL('image/jpeg', .92).split(',')[1], conti, pezzo, maglia: maglia && { tri: (maglia.userData.fasce?.[0]?.[1] ?? maglia.index.count) / 3, tuttiGliIndici: maglia.index.count / 3, vertici: maglia.attributes.position.count, byte: byte(maglia), ferri: n.ferri.map((m) => m.userData.forme.map((g) => g.index.count / 3)), capi: n.spec.capi.map((c) => c.n) } }
      }, G[nome], LATO)
      writeFileSync(join(dir, nome + '.jpg'), Buffer.from(file.jpeg, 'base64')); delete file.jpeg; conti[nome] = file; console.log(nome, JSON.stringify(file.pezzo ?? file.maglia ?? file.conti))
    } catch (x) { male++; console.log('MALE', nome, x.message.slice(0, 600)) }
  }
}
try { await Promise.all(Array.from({ length: Math.min(INSIEME, gruppi.length) }, lavora)) } finally { await b.close() }
writeFileSync(join(dir, `conti-${process.pid}.json`), JSON.stringify(conti, null, 1)); if (male) process.exitCode = 1
