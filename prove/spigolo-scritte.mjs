// Tutte le scritte del gioco nei sette formati, una per volta, e i fumetti sopra persone vere. Nessuna partita: sono pagine di prova (scritte.html, fumetti-persone.html).
// Uso: PORTA=5424 USCITE=cartella node prove/spigolo-scritte.mjs     SOLO=fumetti|scritte   Esce con 1 se una scritta è tagliata, piccola, fuori dallo schermo o sopra un'altra.
import puppeteer from 'puppeteer-core'
import { mkdirSync, readFileSync } from 'node:fs'
const PORTA = process.env.PORTA ?? 5410, USCITE = process.env.USCITE ?? 'prove/uscite/scritte', T = JSON.parse(readFileSync(new URL('./scritte-raccolte.json', import.meta.url), 'utf8')); mkdirSync(USCITE, { recursive: true })
if (process.argv[2] === 'prima') process.exit(0)
const VISTE = { piedi: [412, 915, 'tocco'], piccolo: [375, 667, 'tocco'], traverso: [915, 412, 'tocco'], corpo: [412, 915, 'corpo'], corpotraverso: [915, 412, 'corpo'], pc: [1280, 800, 'tasti'], largo: [2560, 1080, 'tasti'] }
const lungo = (L, l = (q) => q.length) => [...L].sort((a, b) => l(b) - l(a)), NOME = ['Rinneralm Talabfahrt · 1845 m', 'Bergkristallhütte'], RADIO = lungo(T.radio, (q) => q[1].length), GARA = ['Gara della Saxner', '1:28,4', '12/18', '−1,2 s'], IMPRESA = lungo(T.compiti)[0]
/** nome: [quello che c'è sullo schermo, si fotografa]. Le combinazioni sono quelle che nel gioco capitano insieme. */
const SCENE = {}
T.avvisi.forEach(([t, k], i) => { SCENE[`avviso ${i}`] = { avviso: [t, k], nome: NOME } }); T.radio.forEach((r, i) => { SCENE[`radio ${i}`] = { radio: r, nome: NOME } })
T.righe.forEach((r, i) => { SCENE[`riga ${i}`] = { riga: r } }); T.scelte.forEach((s, i) => { SCENE[`scelta ${i}`] = { riga: T.righe[i % 6], scelte: s } }); T.compiti.forEach((c, i) => { SCENE[`compito ${i}`] = { impresa: c, nome: NOME } })
const lunghi = lungo(T.avvisi, (q) => q[0].length)
Object.assign(SCENE, {
  'foto avviso': { avviso: lunghi[0], nome: NOME }, 'foto radio': { radio: RADIO[0], nome: NOME }, 'foto radioeavviso': { radio: RADIO[0], avviso: ['Attento agli ostacoli', 'occhio'], nome: NOME, impresa: IMPRESA }, 'foto garaeradio': { gara: GARA, radio: RADIO[1], avviso: ['Porta saltata: +3 s', 'occhio'], nome: NOME },
  'foto inauto': { valle: ['Radio Valquieta', 'Notizie dalla valle: impianti fermi per vento'], radio: RADIO[0], avviso: ['Attento agli ostacoli', 'occhio'], nome: NOME },
  'foto conta': { avviso: ['3', 'conta'], nome: NOME, impresa: IMPRESA }, 'foto via': { avviso: ['Via!', 'bene'], gara: GARA, nome: NOME }, 'foto missione': { impresa: IMPRESA, avviso: lunghi.find((q) => q[1] === 'occhio'), nome: NOME },
  'foto riga': { riga: T.righe[0] }, 'foto scelta': { riga: T.righe[0], scelte: lungo(T.scelte, (q) => JSON.stringify(q).length)[0] }, 'foto premio': { premio: ['Traguardo! +50', 'Rinneralm Talabfahrt'] }, 'foto medaglia': { medaglia: { nome: 'Argento', tempo: '1:28,4', porte: '17/18', manca: 'Oro −1,2 s' } }, 'foto capitolo': { cartello: { titolo: 'Senza rovesciare', stelle: 2, monete: 60, capi: ['tuta'], primo: true, capitolo: 1 } },
})
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'default'}`, '--ignore-gpu-blocklist', '--no-sandbox'] })
let difetti = 0, viste = 0; const t0 = Date.now(), no = (t) => { difetti++; console.log('NO  ' + t) }
const pagina = async (u) => { const p = await b.newPage(); p.on('pageerror', (e) => no(`errore: ${e.message}`)); await p.goto(`http://127.0.0.1:${PORTA}/prove/${u}`, { timeout: 180000 }); await p.waitForFunction('window.pronto', { timeout: 180000, polling: 200 }); return p }
if (process.env.SOLO !== 'fumetti') {
  const p = await pagina('scritte.html')
  for (const [v, [w, h, modo]] of Object.entries(VISTE)) {
    await p.setViewport({ width: w, height: h, hasTouch: modo !== 'tasti', isMobile: modo !== 'tasti' }).catch(() => {}); await p.waitForFunction('window.pronto', { timeout: 60000 }); await p.evaluate((m) => window.modo(m), modo)
    const G = await p.evaluate(async (S) => { const fuori = []; for (const [n, q] of S) { window.metti(q); await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0))); const g = window.misura(); if (g.length) fuori.push([n, g, JSON.stringify(q).slice(0, 170)]) } return fuori }, Object.entries(SCENE)); viste += Object.keys(SCENE).length
    const uguali = new Map(); for (const [n, g, q] of G) for (const t of g) { const k = t.replace(/\d+(\.\d+)?/g, '#').replace(/«.*/, ''); (uguali.get(k) ?? uguali.set(k, []).get(k)).push([n, t, q]) }
    for (const L of uguali.values()) { const [n, t, q] = L[0]; no(`${v}: ${t} · ${L.length} volte, per esempio «${n}» ${q}`) }
    for (const n of Object.keys(SCENE).filter((n) => n.startsWith('foto '))) { await p.evaluate((q) => window.metti(q), SCENE[n]); await new Promise((r) => setTimeout(r, 90)); await p.screenshot({ path: `${USCITE}/${v}-${n.slice(5)}.png` }) }
    { // la partenza di una gara, un decimo per volta: radio, numeri e «Via!» uno dopo l'altro
      await p.evaluate(() => { window.partenza = { t: 0, T: 3.6, n: 4, via: false } }); let prima = '', fatti = [], n = 0
      for (let i = 0; i < 120; i++) { const q = await p.evaluate(() => ({ ...window.avanti(0.1), guai: window.misura() })), ora = `${q.radio && 'radio'}${q.radio && q.avviso && ' + '}${q.avviso}`; for (const g of q.guai) if (!fatti.includes(g)) { fatti.push(g); no(`${v} partenza a ${q.t} s: ${g}`) } if (q.radio && /^[123]$/.test(q.avviso)) no(`${v} partenza: radio e ${q.avviso} insieme`); if (ora !== prima) { prima = ora; if (ora) { n++; await p.screenshot({ path: `${USCITE}/${v}-partenza${n}.png` }); if (v === 'piedi') console.log(`    ${q.t} s: ${ora}`) } } }
    }
    console.log(`${v}: ${Object.keys(SCENE).length} scritte, ${uguali.size} tipi di difetto, ${((Date.now() - t0) / 1000).toFixed(0)} s`)
  }
  await p.close()
}
if (process.env.SOLO !== 'scritte') {
  const p = await pagina('fumetti-persone.html'), L = lungo(T.fumetti)[0], C = 'Bel salto! Però la prossima volta guarda chi c’è sotto.'
  const CASI = { // la camera del gioco sta dietro chi scia, a due metri e poco: chi è vicino ha la testa in cima allo schermo
    lontano: { chi: [[0, 0, C]], camera: [0, 2.6, 12], mira: [0, 1.2, 0] }, vicino: { chi: [[0, 0, C]], camera: [0, 1.9, 2.4], mira: [0, 1.1, 0] }, inalto: { chi: [[0, 0, L]], camera: [0, 1.4, 2.2], mira: [0, 0.45, 0] },
    bordo: { bordo: true, chi: [[0, 0, C]], camera: [0, 1.9, 3], mira: [0, 0.8, 0] }, due: { chi: [[-0.7, 0, 'Vai tu, io non ce la faccio.'], [1.5, -1, 'Via dalla strada! Andate a est!']], camera: [0, 2, 4.6], mira: [0.3, 1.1, 0] },
  }
  const corpo = ({ fumetto: f }) => [f[0] + 3, f[1] + 2, f[2] - 3, f[3] - 2] // senza il margine
  const copre = (A, B) => Math.min(A[2], B[2]) > Math.max(A[0], B[0]) + 1 && Math.min(A[3], B[3]) > Math.max(A[1], B[1]) + 1
  for (const [v, [w, h, modo]] of Object.entries(VISTE)) { if (modo === 'corpo') continue
    await p.setViewport({ width: w, height: h })
    for (const [n, q] of Object.entries(CASI)) {
      if (q.bordo) q.chi[0][0] = -1.73 * (w / h) * 0.86 // la testa a un palmo dal bordo sinistro, in ogni formato
      const R = await p.evaluate((q) => window.scena(q), { ...q, w, h }); viste++; await p.screenshot({ path: `${USCITE}/${v}-fumetto-${n}.png` })
      for (const { testa: t, fumetto: f, lettera, vede } of R) {
        const dentro = t[0] > 0 && t[0] < w && t[1] > 0 && t[1] < h; if (dentro !== vede && dentro) no(`${v} ${n}: il fumetto non si vede`); if (!vede) continue
        if (f[0] < 0 || f[1] < 0 || f[2] > w || f[3] > h) no(`${v} ${n}: il fumetto esce ${f.map(Math.round)}`); if (lettera < 12) no( /* vicino 16, da lontano rimpicciolisce: lo ha chiesto la regia */`${v} ${n}: lettere di ${lettera.toFixed(1)} px`)
        for (const o of R) if (copre(f, [o.testa[0] - o.testa[2], o.testa[1] - o.testa[2], o.testa[0] + o.testa[2], o.testa[1] + o.testa[2]])) no(`${v} ${n}: il fumetto copre una faccia`)
      }
      if (R[1]?.vede && R[0].vede && copre(corpo(R[0]), corpo(R[1]))) no(`${v} ${n}: un fumetto copre l'altro`)
    }
    console.log(`${v}: fumetti visti, ${((Date.now() - t0) / 1000).toFixed(0)} s`)
  }
}
await b.close(); console.log(`${viste} schermate, ${difetti} difetti`); process.exit(difetti ? 1 : 0)
