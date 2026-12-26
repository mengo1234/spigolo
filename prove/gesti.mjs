// I gesti degli oggetti con il riconoscimento vero: un attore davanti alla finta fotocamera tira, beve, ruggisce,
// e poi fa quello che NON deve contare (spinte coi bastoni, curve, mani al cielo). node prove/gesti.mjs (server acceso)
import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 1800000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] })
const p = await b.newPage(); p.setDefaultNavigationTimeout(150000); await p.setViewport({ width: 412, height: 915, deviceScaleFactor: 0.5 })
let n = 0; p.on('pageerror', (e) => { if (n++ < 3) console.log('ERR', e.stack.split('\n').slice(0, 4).join(' | ')) })
// LENTO=5: senza una scheda grafica vera il PC non fa in tempo a leggere il corpo; allora tutta la pagina vive cinque volte più piano (orologio,
// attese, fotogrammi) e fra una lettura e l'altra passa, per lei, un quinto del tempo. I movimenti e i controlli restano gli stessi.
const LENTO = +(process.env.LENTO ?? 1)
if (LENTO > 1) await p.evaluateOnNewDocument((k) => {
  const P = performance, ora = P.now.bind(P), aspetta = window.setTimeout.bind(window), ripeti = window.setInterval.bind(window), quadro = window.requestAnimationFrame.bind(window)
  P.now = () => ora() / k; window.setTimeout = (f, ms = 0, ...r) => aspetta(f, ms * k, ...r); window.setInterval = (f, ms = 0, ...r) => ripeti(f, ms * k, ...r); window.requestAnimationFrame = (f) => quadro((t) => f(t / k))
  delete window.MediaStreamTrackProcessor // la via diretta porta l'ora vera scritta nelle immagini: qui serve quella della pagina
}, LENTO)
const dormi = (ms) => new Promise((r) => setTimeout(r, ms))
await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/`); await p.waitForFunction("document.body.dataset.vivo", { timeout: 90000 }); await dormi(1000)
await p.addScriptTag({ type: 'module', url: '/prove/attore.js' }); await p.waitForFunction('window.attore')
await p.evaluate(() => { attore.posa(attore.POSE.dritto) }); p.evaluate(() => __s.avvia(__s.LEZIONI.find((l) => l.id === 'spigolo')))
await p.waitForFunction("window.__s && __s.S?.passo === 'sci'", { timeout: 90000 }); await p.evaluate(() => attore.posa({}))
await p.waitForFunction("window.__s && __s.S?.fase === 'scia'", { timeout: 90000 }); await dormi(1500)
if (LENTO > 1) await p.evaluate(() => { __s.scena.disegna = () => {} }) // al rallentatore il paesaggio non si disegna: qui conta chi sta davanti alla fotocamera, e senza scheda grafica il disegno si prenderebbe tutto il tempo
await p.evaluate(async () => {
  const { Gesti } = await import('/src/gesti.js'), { BRACCIA } = await import('/src/sciatore.js'), righe = [], elenco = [], G = new Gesti()
  let cerca = 'lancio', visti = [], letture = 0, ultima = null, serie = [], buco = 0, quando = 0
  const ascolta = () => { const S = __s.S; if (S) { S.durata = 1e9; if (S.fase === 'pausa') document.getElementById('riprendi').click(); const m = S.m; if (m && m.t !== ultima) { ultima = m.t; letture++; const ora = performance.now(); buco = Math.max(buco, ora - quando); quando = ora; serie.push([Math.round(m.t), +m.manoD.alta.toFixed(2), +m.manoS.alta.toFixed(2)]); const g = G.leggi(m, cerca); if (g) visti.push(g) } } requestAnimationFrame(ascolta) }; ascolta()
  const dormi = (ms) => new Promise((r) => setTimeout(r, ms)), brac = (o) => ({ ...BRACCIA, ...o }), sp = (v) => [-v[0], v[1], v[2]], solo = (l, a, b) => brac(l === 'D' ? { sopraD: a, sottoD: b } : { sopraS: sp(a), sottoS: sp(b) })
  const prova = async (nome, che, atteso, fai, volte = 4) => { cerca = che; G.azzera(); let ok = 0; const note = []; let scarti = 0; for (let i = 0; i < volte; i++) { visti = []; serie = []; buco = 0; const da = performance.now(); quando = da; await fai(i); await dormi(500); buco = Math.max(buco, performance.now() - quando)
    if (buco > 260 && scarti < 14) { scarti++; i--; attore.posa({}); await dormi(1500); G.azzera(); continue } // il PC si è piantato: la prova non vale, si rifà
    const n = visti.length; if (atteso ? n === 1 : n === 0) ok++; else note.push(`${n}: ${serie.filter((_, k) => k % 3 === 0).slice(-22).map((q) => q.slice(1).join('/')).join(' ')}`); attore.posa({}); await dormi(700) } righe.push([ok >= volte - (atteso ? 1 : 0), `${nome} · ${ok}/${volte}${scarti ? ` (rifatte ${scarti}: PC fermo)` : ''}`, note.slice(0, 1).join('')]) }
  const lancio = (l) => async () => { attore.posa({ braccia: solo(l, [0.75, 0.4, -0.35], [0.1, 0.97, -0.2]) }); await dormi(520); attore.subito({ braccia: solo(l, [0.6, 0.35, 0.5], [0.05, 0.6, 0.8]) }); await dormi(70); attore.subito({ braccia: solo(l, [0.3, 0.0, 0.95], [0, -0.1, 1]) }); await dormi(70); attore.subito({ braccia: solo(l, [0.12, -0.6, 0.8], [0, -0.65, 0.75]) }) }
  elenco.push(['gesti', () => prova('tira con la destra', 'lancio', true, lancio('D'))]); elenco.push(['gesti', () => prova('tira con la sinistra', 'lancio', true, lancio('S'))])
  elenco.push(['gesti', () => prova('beve (mano alla bocca)', 'sorso', true, async () => { attore.posa({ braccia: solo('D', [0.5, -0.22, 0.84], [-0.62, 0.74, -0.25]) }); await dormi(900) })])
  elenco.push(['gesti', () => prova('ruggisce (braccia larghe in alto)', 'ruggito', true, async () => { attore.posa({ braccia: { sopraS: [-0.95, 0.2, 0.1], sottoS: [-0.45, 0.88, 0.1], sopraD: [0.95, 0.2, 0.1], sottoD: [0.45, 0.88, 0.1] } }); await dormi(900) })])
  const spinta = async () => { for (let k = 0; k < 2; k++) { attore.posa({ bustoAvanti: 12, braccia: { sopraS: [-0.3, -0.2, 0.93], sottoS: [0, 0.5, 0.86], sopraD: [0.3, -0.2, 0.93], sottoD: [0, 0.5, 0.86] } }); await dormi(420); attore.posa({ bustoAvanti: 40, braccia: { sopraS: [-0.2, -0.85, -0.5], sottoS: [0, -0.7, -0.7], sopraD: [0.2, -0.85, -0.5], sottoD: [0, -0.7, -0.7] } }); await dormi(380) } }
  const curve = async () => { for (const s of [1, -1, 1]) { attore.posa({ spigolo: 28 * s, angolazione: 18 * s, giroSpalle: 12 * s }); await dormi(480) } }
  const pianta = async () => { for (const l of ['D', 'S']) { attore.posa({ braccia: solo(l, [0.25, -0.5, 0.83], [0, 0.25, 0.97]) }); await dormi(260); attore.posa({}); await dormi(260) } }
  for (const c of ['lancio', 'sorso', 'ruggito']) { elenco.push(['gesti', () => prova(`spinte coi bastoni ≠ ${c}`, c, false, spinta, 3)]); elenco.push(['gesti', () => prova(`curve ≠ ${c}`, c, false, curve, 3)]) }
  elenco.push(['gesti', () => prova('puntare un bastone ≠ lancio', 'lancio', false, pianta, 3)])
  elenco.push(['gesti', () => prova('mani al cielo (pausa) ≠ lancio', 'lancio', false, async () => { attore.posa({ braccia: { sopraS: [-0.25, 0.97, 0.05], sottoS: [-0.05, 1, 0], sopraD: [0.25, 0.97, 0.05], sottoD: [0.05, 1, 0] } }); await dormi(700) }, 3)])
  elenco.push(['gesti', () => prova('aggiustarsi la maschera e riabbassare piano ≠ lancio', 'lancio', false, async () => { attore.posa({ braccia: solo('D', [0.4, -0.5, 0.75], [-0.4, 0.9, 0.1]) }); await dormi(700); for (let k = 1; k <= 8; k++) { const u = k / 8; attore.posa({ braccia: solo('D', [0.4 - 0.2 * u, -0.5 - 0.3 * u, 0.75 - 0.25 * u], [-0.4 + 0.4 * u, 0.9 - 1.1 * u, 0.1 + 0.85 * u]) }); await dormi(110) } }, 3)])
  // ── i cenni: saluto con la mano, piegarsi a destra e a sinistra, e tutto quello che non deve contare
  const { Cenni } = await import('/src/gesti.js'), K = new Cenni(); let scelta = false, sentiti = [], suo = null, buchi = 0, prima2 = 0
  const orecchio = setInterval(() => { const m = __s.S?.m; if (!m || m.t === suo) return; suo = m.t; const ora = performance.now(); if (prima2) buchi = Math.max(buchi, ora - prima2); prima2 = ora; for (const e of K.leggi(m, { scelta, vicino: true })) if (e.giu) sentiti.push(e.che) }, 8)
  const cenno = async (nome, sc, atteso, fai, volte = 3) => { scelta = sc; let ok = 0, scarti = 0; const note = []; for (let i = 0; i < volte; i++) { attore.posa(attore.POSE.dritto); await dormi(700); sentiti = []; buchi = 0; prima2 = 0; await fai(i); await dormi(300); if (buchi > 260 && scarti < 12) { scarti++; i--; continue } const v = sentiti.join(); if (v === atteso) ok++; else note.push(v || 'niente') } righe.push([ok >= volte - (atteso ? 1 : 0), `${nome} · ${ok}/${volte}${scarti ? ` (${scarti} rifatte)` : ''}`, note.join(' | ')]) }
  const D = attore.POSE.dritto, dritta = D.braccia, alzata = (l, x) => (l === 'D' ? { ...dritta, sopraD: [0.62, 0.42, 0.5], sottoD: [x, 0.9, 0.15] } : { ...dritta, sopraS: [-0.62, 0.42, 0.5], sottoS: [-x, 0.9, 0.15] })
  const saluta = (l) => async () => { for (let k = 0; k < 6; k++) { attore.posa({ ...D, braccia: alzata(l, k % 2 ? 0.75 : -0.75) }); await dormi(290) } }
  elenco.push(['cenni', () => cenno('saluta con la destra', false, 'parla', saluta('D'))]); elenco.push(['cenni', () => cenno('saluta con la sinistra', false, 'parla', saluta('S'))])
  const piegato = (s, b) => async () => { attore.posa(b ? { ...D, bustoLato: 0, spigolo: 0, angolazione: -26 * s } : { ...D, spigolo: 20 * s, angolazione: 0 }); await dormi(1500) }
  elenco.push(['cenni', () => cenno('si piega a destra = sì', true, 'si', piegato(1))]); elenco.push(['cenni', () => cenno('si piega a sinistra = no', true, 'no', piegato(-1))])
  elenco.push(['cenni', () => cenno('solo il busto a destra = sì', true, 'si', piegato(1, true))]); elenco.push(['cenni', () => cenno('solo il busto a sinistra = no', true, 'no', piegato(-1, true))])
  elenco.push(['cenni', () => cenno('piegato senza scelta aperta ≠', false, '', piegato(1), 2)])
  elenco.push(['cenni', () => cenno('ondeggia appena ≠', true, '', async () => { for (const s of [1, -1, 1]) { attore.posa({ ...D, spigolo: 5 * s, angolazione: 2 * s }); await dormi(600) } }, 2)])
  elenco.push(['cenni', () => cenno('dondolio veloce ≠', true, '', async () => { for (const s of [1, -1, 1, -1]) { attore.posa({ ...D, spigolo: 16 * s }); await dormi(330) } }, 2)])
  elenco.push(['cenni', () => cenno('una mano ferma in alto ≠ saluto', false, '', async () => { attore.posa({ ...D, braccia: alzata('D', 0) }); await dormi(1600) }, 2)])
  elenco.push(['cenni', () => cenno('mani al cielo ≠ saluto', false, '', async () => { attore.posa({ ...D, braccia: { sopraS: [-0.25, 0.97, 0.05], sottoS: [-0.05, 1, 0], sopraD: [0.25, 0.97, 0.05], sottoD: [0.05, 1, 0] } }); await dormi(900) }, 2)])
  elenco.push(['cenni', () => cenno('curve ≠ saluto', false, '', curve, 2)]); elenco.push(['cenni', () => cenno('spinte ≠ saluto', false, '', spinta, 2)]); elenco.push(['cenni', () => cenno('lancio ≠ saluto', false, '', lancio('D'), 2)])
  void orecchio; window.__prove = { quali: elenco.map((q) => q[0]), corri: async (i) => { righe.length = 0; const da = letture; await elenco[i][1](); return { righe, letture: letture - da } } }
})
// una alla volta: si vede subito che cosa va, e SOLO=gesti o SOLO=cenni ne fa una metà (due server, due metà insieme)
let no = 0, letture = 0; const quali = await p.evaluate(() => window.__prove.quali)
for (let i = 0; i < quali.length; i++) if (!process.env.SOLO || process.env.SOLO === quali[i]) { const r = await p.evaluate((i) => window.__prove.corri(i), i); letture += r.letture; for (const [ok, t, nota] of r.righe) { if (!ok) no++; console.log(ok ? 'ok ' : 'NO ', t, nota) } }
console.log(`${letture} letture del corpo · ${no ? `DA SISTEMARE: ${no}` : 'TUTTO BENE'}`)
await b.close(); process.exit(no ? 1 : 0)
