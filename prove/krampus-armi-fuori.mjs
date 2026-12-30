// Le armi dei Krampus modellate dal lavoratore: le stesse della pagina, numero per numero, e nessun passo lungo mentre si gioca.
// node prove/krampus-armi-fuori.mjs            solo Node: impacchetta e spacchetta, e la strada di riserva
// node prove/krampus-armi-fuori.mjs pagina     anche in Chrome, col lavoratore vero e i tempi di ogni passo (con turno-pc.mjs)
import assert from 'node:assert/strict'
import { CARTA, QUANTI, forme, imballa, prepara, pronta, oggetto } from '../src/krampus-armi.js'
const uguali = (a, b, chi) => { assert.deepEqual(Object.keys(b), Object.keys(a), chi); for (const n in a) { const A = a[n], B = b[n]; assert.deepEqual(Object.keys(B.attributes), Object.keys(A.attributes), chi + n); for (const k in A.attributes) { const p = A.attributes[k], q = B.attributes[k]; assert.equal(q.itemSize, p.itemSize); assert.equal(q.normalized, p.normalized); assert.equal(q.array.constructor, p.array.constructor); assert.ok(Buffer.from(p.array.buffer, p.array.byteOffset, p.array.byteLength).equals(Buffer.from(q.array.buffer, q.array.byteOffset, q.array.byteLength)), `${chi} ${n} ${k}`) } assert.deepEqual(B.index && [...B.index.array], A.index && [...A.index.array], chi + n) } }
// due moduli gemelli, ognuno con la sua scorta: uno fa le forme da spedire, l'altro quelle da confrontare
const SPEDISCE = await import('../src/krampus-armi.js?spedisce'), VERE = await import('../src/krampus-armi.js?vere')
assert.equal(pronta('mazza', 0), false)
{ // senza lavoratori fa come prima: una per passo, e alla fine ci sono tutte
  let n = 0; for (const fatto of prepara(['palla'])) { assert.equal(fatto, true); n++ } assert.equal(n, Math.min(CARTA.palla.varianti, QUANTI.palla) * 2); assert.ok(pronta('palla', 0) && pronta('palla', 5)); console.log('riserva senza lavoratore: giusta') }
{ // un lavoratore finto, che risponde quando vuole lui e con le forme passate davvero da un filo all'altro
  const banco = []; let vivi = 0; globalThis.Worker = class { constructor() { vivi++ } postMessage(L) { for (const q of L) banco.push([this, q]) } terminate() { vivi-- } }
  const g = prepara(['mazza', 'catena', 'fucile']), attese = []; let q = g.next(); assert.equal(q.value, false); assert.equal(g.next().value, false); assert.equal(banco.length, 12, 'ogni forma si chiede una volta sola'); assert.equal(pronta('mazza', 1), false)
  for (const [w, [id, v, f]] of banco) { const [dati, via] = imballa(SPEDISCE.forme(id, v, f)); w.onmessage({ data: { q: [id, v, f], dati: structuredClone(dati, { transfer: via }) } }); q = g.next(); assert.equal(q.value, true); attese.push([id, v, f]) }
  assert.equal(g.next().done, true); assert.equal(vivi, 0, 'il lavoratore va a casa'); for (const [id, v, f] of attese) uguali(VERE.forme(id, v, f), forme(id, v, f), id + v); assert.ok(pronta('fucile', 1)); oggetto('catena', 1).stendi(); console.log('dal lavoratore:', attese.length, 'forme uguali numero per numero')
  const r = prepara(['corno']); r.next(); banco.at(-1)[0].onmessage({ data: { q: ['corno', 0, 1], errore: 'rotto apposta' } }); const era = console.warn; console.warn = () => {}; for (const _ of r); console.warn = era; assert.ok(pronta('corno', 0)); assert.equal(vivi, 0); console.log('lavoratore rotto: le finisce la pagina'); delete globalThis.Worker }
if (process.argv[2] === 'pagina') {
  const { default: puppeteer } = await import('puppeteer-core'), { createServer } = await import('vite'), E = process.env, porta = +(E.PORTA_STUDIO ?? 5497)
  const server = await createServer({ appType: 'custom', server: { port: porta, strictPort: true, host: '127.0.0.1', hmr: false, watch: null }, logLevel: 'error' }); await server.listen()
  const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--no-sandbox'] }), guai = []
  try {
    const p = await b.newPage(); p.on('pageerror', (e) => guai.push(e.message)); p.on('console', (m) => { if (/armi dei Krampus|error/i.test(m.text())) guai.push(m.text()) })
    await p.goto(`http://127.0.0.1:${porta}/src/krampus-armi.js`, { waitUntil: 'domcontentloaded' }); const R = await p.evaluate(async () => {
      const A = await import('/src/krampus-armi.js?fuori'), P = await import('/src/krampus-armi.js?pagina'), quadro = () => new Promise((r) => setTimeout(r, 16)), firma = (F) => { let h = 0, n = 0; for (const g of Object.values(F)) for (const q of [...Object.values(g.attributes), g.index].filter(Boolean)) { const u = new Uint8Array(q.array.buffer, q.array.byteOffset, q.array.byteLength); n += u.length; for (let i = 0; i < u.length; i++) h = (Math.imul(h, 31) + u[i]) | 0 } return h + ':' + n }
      const passi = [], t0 = performance.now(), g = A.prepara(); let arrivi = 0; for (;;) { const t = performance.now(), q = g.next(); passi.push(performance.now() - t); if (q.done) break; if (q.value) arrivi++; await quadro() } const tutto = performance.now() - t0
      const prima = [], h = P.prepara, W = window.Worker; window.Worker = undefined; for (const g2 = h(); ;) { const t = performance.now(), q = g2.next(); prima.push(performance.now() - t); if (q.done) break } window.Worker = W
      const diverse = []; for (const id in A.CARTA) for (let v = 0; v < Math.min(A.CARTA[id].varianti, A.QUANTI[id]); v++) for (const f of [0.4, 1]) if (firma(A.forme(id, v, f)) !== firma(P.forme(id, v, f))) diverse.push(id + v + '/' + f)
      return { arrivi, 'passo più lungo ms': +Math.max(...passi).toFixed(2), 'tutte pronte dopo ms': Math.round(tutto), 'prima: passo più lungo ms': +Math.max(...prima).toFixed(1), 'prima: tutto ms': Math.round(prima.reduce((a, q) => a + q, 0)), diverse } })
    console.log(JSON.stringify(R)); assert.equal(R.diverse.length, 0); assert.ok(R['passo più lungo ms'] < 20, 'un passo nella pagina è lungo') } finally { await b.close(); await server.close() }
  assert.deepEqual(guai, [])
}
console.log('tutto giusto'); process.exit(0)
